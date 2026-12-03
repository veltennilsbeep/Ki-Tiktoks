// Eigene Frisuren im Block-Avatar-Stil: Haarkappe + geformte Strähnen
import * as THREE from 'three';

const S = 0.36;
const C = new THREE.Vector3(0, 0.62 * S, 0); // Kopfmitte im Kopf-Pivot
const P = (x, y, z) => new THREE.Vector3(x * S, 0.62 * S + y * S, z * S);

function hairTexture(color) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
  const col = new THREE.Color(color);
  const g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, `#${col.clone().multiplyScalar(0.7).getHexString()}`); g.addColorStop(1, `#${col.clone().multiplyScalar(1.08).getHexString()}`);
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++) { const px = r() * 256; x.strokeStyle = r() < 0.5 ? `rgba(0,0,0,${0.06 + r() * 0.1})` : `rgba(255,255,255,${0.04 + r() * 0.08})`; x.lineWidth = 1 + r() * 2.5; x.beginPath(); x.moveTo(px, 0); x.bezierCurveTo(px + r() * 8 - 4, 90, px + r() * 8 - 4, 170, px + r() * 6 - 3, 256); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function hairMat(color) {
  return new THREE.MeshStandardMaterial({ color: 0xffffff, map: hairTexture(color), roughness: 0.5, metalness: 0, envMapIntensity: 0.45 });
}

/** Strähne: abgeflachter, spitz zulaufender Schlauch entlang einer Kurve */
function strand(pts, w0, w1, thick = 0.45, segs = 14, ring = 8) {
  const curve = new THREE.CatmullRomCurve3(pts);
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs, p = curve.getPoint(u), T = curve.getTangent(u).normalize();
    const out = p.clone().sub(C); let N = out.sub(T.clone().multiplyScalar(T.dot(out))); if (N.lengthSq() < 1e-8) N.set(0, 1, 0); N.normalize();
    const B = new THREE.Vector3().crossVectors(T, N).normalize();
    let w = THREE.MathUtils.lerp(w0, w1, u) * S; if (i === segs) w *= 0.25;
    const bulge = Math.sin(Math.min(1, u * 3) * Math.PI / 2); // runder Ansatz
    for (let j = 0; j <= ring; j++) {
      const a = j / ring * Math.PI * 2;
      const v = p.clone().addScaledVector(B, Math.cos(a) * w).addScaledVector(N, Math.sin(a) * w * thick * (0.6 + 0.4 * bulge));
      pos.push(v.x, v.y, v.z); uv.push(j / ring, u);
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < ring; j++) { const a = i * (ring + 1) + j, b = a + ring + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** Haarkappe: abgerundeter Würfel (Superellipsoid) über dem Kopf; unter dem Haaransatz eingezogen */
function cap(hairline, size = [0.7, 0.66, 0.7]) {
  const g = new THREE.SphereGeometry(1, 128, 96); const p = g.attributes.position; const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const n = 4;
    const k = Math.pow(Math.abs(v.x) ** n + Math.abs(v.y) ** n + Math.abs(v.z) ** n, 1 / n); v.divideScalar(k);
    const ang = Math.atan2(v.x, v.z); // 0 = vorne
    const line = hairline(ang);
    let sc = 1; if (v.y < line) sc = Math.max(0.55, 1 - (line - v.y) * 3.5);
    p.setXYZ(i, v.x * size[0] * S * sc + C.x, v.y * size[1] * S * sc + C.y + 0.02 * S, v.z * size[2] * S * sc + C.z);
  }
  g.computeVertexNormals(); return g;
}
// Haaransatz: vorne hoch, hinten tief
const line = (front, side, back) => a => { const f = (Math.cos(a) + 1) / 2; const s = Math.abs(Math.sin(a)); return front * f * (1 - s) + side * s + back * (1 - f) * (1 - s); };

const rnd = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const STYLES = {
  // Strubbeliger Pony
  fringe(add) {
    add(cap(line(0.46, 0.05, -0.55)));
    for (let i = 0; i < 7; i++) { const x = -0.52 + i * 0.175, tilt = (i % 2 ? 0.08 : -0.05);
      add(strand([P(x * 0.6, 0.66, -0.1), P(x * 0.9, 0.66, 0.35), P(x + tilt, 0.52, 0.7), P(x + tilt * 2, 0.32, 0.76)], 0.24, 0.1, 0.5)); }
    [-1, 1].forEach(sd => { for (let k = 0; k < 2; k++) add(strand([P(sd * 0.55, 0.5, 0.15 - k * 0.35), P(sd * 0.72, 0.25, 0.2 - k * 0.35), P(sd * 0.74, -0.05, 0.25 - k * 0.38)], 0.22, 0.08, 0.45)); });
    for (let i = 0; i < 3; i++) add(strand([P(-0.3 + i * 0.3, 0.7, 0.2), P(-0.28 + i * 0.3, 0.76, -0.2), P(-0.3 + i * 0.32, 0.6, -0.62)], 0.26, 0.1, 0.4));
  },
  // Stachelfrisur
  spiky(add) {
    add(cap(line(0.5, 0.08, -0.45)));
    const r = rnd(5);
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * Math.PI * 2, ring = i % 2 ? 0.35 : 0.15;
      const base = P(Math.sin(a) * ring, 0.68, Math.cos(a) * ring * 0.9 + 0.05);
      const dir = new THREE.Vector3(Math.sin(a) * 0.5, 0.75 + r() * 0.25, Math.cos(a) * 0.55 + 0.3).normalize();
      add(strand([base, base.clone().addScaledVector(dir, 0.25 * S), base.clone().addScaledVector(dir, 0.55 * S)], 0.26, 0.03, 0.8, 8));
    }
    for (let i = 0; i < 5; i++) { const x = -0.42 + i * 0.21; add(strand([P(x, 0.62, 0.35), P(x * 1.1, 0.62, 0.68), P(x * 1.2, 0.5, 0.82)], 0.2, 0.03, 0.7, 8)); }
  },
  // Lange glatte Haare mit Mittelscheitel
  long(add) {
    add(cap(line(0.46, -0.2, -0.7), [0.71, 0.67, 0.72]));
    [-1, 1].forEach(sd => {
      for (let k = 0; k < 4; k++) { const z = 0.35 - k * 0.32;
        add(strand([P(sd * 0.06, 0.7, z * 0.5), P(sd * 0.55, 0.62, z), P(sd * 0.74, 0.1, z * 1.05), P(sd * (0.76 + k * 0.02), -0.6, z * 1.1), P(sd * (0.8 + k * 0.03), -1.35, z * 1.1 - 0.05)], 0.3, 0.16, 0.42, 18)); }
      add(strand([P(sd * 0.05, 0.7, 0.1), P(sd * 0.3, 0.62, 0.62), P(sd * 0.52, 0.35, 0.74)], 0.26, 0.12, 0.45));
    });
    for (let i = 0; i < 6; i++) { const x = -0.55 + i * 0.22;
      add(strand([P(x * 0.3, 0.66, -0.3), P(x, 0.45, -0.74), P(x * 1.05, -0.4, -0.8), P(x * 1.1, -1.45, -0.78)], 0.3, 0.16, 0.42, 18)); }
  },
  // Locken
  curly(add, mat) {
    add(cap(line(0.44, 0.0, -0.5), [0.72, 0.7, 0.72]));
    const r = rnd(17);
    const ball = new THREE.IcosahedronGeometry(1, 2);
    for (let i = 0; i < 70; i++) {
      const u = r() * 2 - 1, a = r() * Math.PI * 2; const dir = new THREE.Vector3(Math.sqrt(1 - u * u) * Math.sin(a), Math.abs(u) * 0.9 + 0.1, Math.sqrt(1 - u * u) * Math.cos(a)).normalize();
      const ang = Math.atan2(dir.x, dir.z); if (dir.y * 0.7 < line(0.4, -0.05, -0.55)(ang) - 0.05) continue;
      const k = Math.pow(Math.abs(dir.x) ** 4 + Math.abs(dir.y) ** 4 + Math.abs(dir.z) ** 4, 0.25);
      const p = P(dir.x / k * 0.72, dir.y / k * 0.7, dir.z / k * 0.72); const rad = (0.15 + r() * 0.08) * S;
      const m = new THREE.Mesh(ball, mat); m.position.copy(p); m.scale.setScalar(rad); m.castShadow = true; add(m);
    }
  },
  // Pferdeschwanz
  ponytail(add, mat) {
    add(cap(line(0.48, -0.1, -0.35)));
    [-1, 1].forEach(sd => add(strand([P(sd * 0.1, 0.7, 0.2), P(sd * 0.45, 0.6, 0.62), P(sd * 0.66, 0.2, 0.72), P(sd * 0.7, -0.15, 0.66)], 0.22, 0.08, 0.45)));
    for (let i = 0; i < 4; i++) add(strand([P(-0.3 + i * 0.2, 0.7, 0.0), P(-0.25 + i * 0.17, 0.6, -0.5), P(0, 0.35, -0.76)], 0.24, 0.1, 0.4));
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.14 * S, 0.05 * S, 8, 16), new THREE.MeshStandardMaterial({ color: TIE.c, roughness: 0.5 }));
    tie.position.copy(P(0, 0.35, -0.8)); add(tie);
    add(strand([P(0, 0.38, -0.78), P(0, 0.42, -1.0), P(0, 0.0, -1.08), P(0.04, -0.6, -0.98), P(0.08, -1.0, -0.88)], 0.3, 0.1, 0.6, 18));
  },
  // Seitenscheitel mit großer Tolle
  // Dutt (Oma): glatt nach hinten gekämmt, runder Knoten hinten oben
  bun(add, mat) {
    add(cap(line(0.5, -0.05, -0.45), [0.7, 0.66, 0.71]));
    for (let i = 0; i < 7; i++) { const x = -0.48 + i * 0.16; add(strand([P(x * 0.9, 0.5, 0.62), P(x, 0.72, 0.15), P(x * 0.6, 0.62, -0.5), P(x * 0.25, 0.45, -0.78)], 0.22, 0.12, 0.4, 16)); }
    [-1, 1].forEach(sd => add(strand([P(sd * 0.62, 0.42, 0.35), P(sd * 0.74, 0.25, -0.1), P(sd * 0.5, 0.3, -0.62)], 0.2, 0.1, 0.4)));
    const knot = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), mat); knot.scale.set(0.34 * S, 0.3 * S, 0.3 * S); knot.position.copy(P(0, 0.55, -0.88)); knot.castShadow = true; add(knot);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.2 * S, 0.04 * S, 8, 18), new THREE.MeshStandardMaterial({ color: 0x8a5a9a, roughness: 0.5 })); tie.position.copy(P(0, 0.52, -0.66)); add(tie);
  },
  // Neu (Simon-Folge): kahl mit einer einzelnen Locke oben (Baby)
  curl(add) {
    const pts = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * Math.PI * 1.7; const rr = 0.05 + i * 0.012; pts.push(P(Math.sin(a) * rr * 0.6, 0.72 + i * 0.02 + Math.cos(a) * rr * 0.5, 0.05 + Math.cos(a) * rr)); }
    add(strand(pts, 0.18, 0.06, 0.7, 28, 8));
  },
  swoop(add) {
    add(cap(line(0.5, 0.0, -0.5)));
    for (let i = 0; i < 6; i++) { const z = 0.45 - i * 0.12;
      add(strand([P(-0.42, 0.68, z - 0.35), P(-0.05, 0.76 - i * 0.02, z), P(0.42, 0.66, z + 0.18), P(0.7, 0.42, z + 0.12)], 0.28, 0.1, 0.5, 16)); }
    for (let i = 0; i < 3; i++) add(strand([P(-0.5, 0.62, 0.2 - i * 0.3), P(-0.72, 0.3, 0.22 - i * 0.3), P(-0.74, 0.0, 0.25 - i * 0.3)], 0.22, 0.08, 0.4));
    for (let i = 0; i < 4; i++) { const x = -0.5 + i * 0.33; add(strand([P(x * 0.5, 0.68, -0.2), P(x, 0.45, -0.72), P(x, 0.0, -0.74)], 0.26, 0.12, 0.4)); }
  },
};
export const HAIR_STYLES = Object.keys(STYLES);

const TIE = { c: 0xd8345f };
export function createHair(style, color, tie) {
  TIE.c = tie ?? 0xd8345f;
  const g = new THREE.Group(); const mat = hairMat(color);
  const add = (geo) => { const m = geo.isObject3D ? geo : new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; g.add(m); };
  STYLES[style](add, mat);
  return g;
}
