// Eigene Frisuren im Block-Avatar-Stil: Haarkappe + geformte Strähnen
import * as THREE from 'three';

const S = 0.36;
let LOD = 1; // 1 = volle Auflösung (Hauptfiguren), kleiner = Statisten
const C = new THREE.Vector3(0, 0.62 * S, 0); // Kopfmitte im Kopf-Pivot
const P = (x, y, z) => new THREE.Vector3(x * S, 0.62 * S + y * S, z * S);

function hairTexture(color, gel = false) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d');
  const col = new THREE.Color(color); const hx = k => `#${col.clone().multiplyScalar(k).getHexString()}`;
  // Verlauf: Ansatz (unten im Canvas = Strähnen-Anfang) dunkler, Spitzen heller
  const g = x.createLinearGradient(0, 512, 0, 0);
  g.addColorStop(0, hx(0.62)); g.addColorStop(0.45, hx(0.95)); g.addColorStop(1, hx(1.12));
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  // feine Haarlinien in zwei Ebenen
  for (let i = 0; i < 900; i++) { const px = r() * 512; const dark = r() < 0.55; x.strokeStyle = dark ? `rgba(0,0,0,${0.05 + r() * 0.12})` : `rgba(255,255,255,${0.03 + r() * 0.09})`; x.lineWidth = 0.6 + r() * 1.8;
    x.beginPath(); x.moveTo(px, 512); x.bezierCurveTo(px + r() * 10 - 5, 340, px + r() * 10 - 5, 170, px + r() * 8 - 4, 0); x.stroke(); }
  // Glanzband (Gel stärker)
  const hb = x.createLinearGradient(0, 0, 0, 512); const a = gel ? 0.3 : 0.14;
  hb.addColorStop(0.25, 'rgba(255,255,255,0)'); hb.addColorStop(0.38, `rgba(255,255,255,${a})`); hb.addColorStop(0.5, 'rgba(255,255,255,0)');
  x.fillStyle = hb; x.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function hairMat(color, gel = false) {
  return new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: hairTexture(color, gel), roughness: gel ? 0.32 : 0.48, metalness: 0, envMapIntensity: gel ? 0.9 : 0.55,
    sheen: 0.6, sheenRoughness: 0.4, sheenColor: new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.5), clearcoat: gel ? 0.45 : 0.12, clearcoatRoughness: 0.35 });
}
// Punkt auf der Haarkappen-Oberfläche in Richtung (x,y,z) (Kopf-Einheiten), lift = Abstand nach außen (Anteil)
const CAPS = [0.71, 0.67, 0.71];
function onHead(x, y, z, lift = 0.05) {
  const d = new THREE.Vector3(x, y, z).normalize(); const k = Math.pow(Math.abs(d.x) ** 4 + Math.abs(d.y) ** 4 + Math.abs(d.z) ** 4, 0.25);
  return new THREE.Vector3(d.x / k * CAPS[0] * S, d.y / k * CAPS[1] * S, d.z / k * CAPS[2] * S).multiplyScalar(1 + lift).add(C);
}
/** Büschel entlang Richtungen pts=[[x,y,z,lift],…] */
const tuft = (pts, w0, w1, th = 0.45, segs = 16) => strand(pts.map(([x, y, z, l]) => onHead(x, y, z, l)), w0, w1, th, segs, 10);

/** Strähne: abgeflachter, spitz zulaufender Schlauch entlang einer Kurve */
function strand(pts, w0, w1, thick = 0.45, segs = 14, ring = 8) {
  segs = Math.max(4, Math.round(segs * LOD)); ring = Math.max(4, Math.round(ring * Math.sqrt(LOD)));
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
  const g = new THREE.SphereGeometry(1, Math.round(128 * LOD), Math.round(96 * LOD)); const p = g.attributes.position; const v = new THREE.Vector3();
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
  // Verwuschelt (Jonas): tiefer Pony, Büschel in verschiedene Richtungen, Volumen oben, Spitzen stehen leicht ab
  messy(add) {
    add(cap(line(0.42, 0.0, -0.55), [0.71, 0.67, 0.71]));
    const r = rnd(31);
    // Pony: 11 Büschel, unregelmäßig lang, Spitzen zeigen abwechselnd nach links/rechts
    for (let i = 0; i < 11; i++) { const x = -0.56 + i * 0.112, sw = (i % 2 ? 1 : -1) * (0.06 + r() * 0.1) + (r() - 0.5) * 0.05, len = 0.44 + r() * 0.1;
      add(tuft([[x * 0.4, 0.95, -0.05, 0.1], [x * 0.8, 0.8, 0.5, 0.14], [x + sw * 0.5, 0.6, 0.85, 0.12], [x + sw, len, 0.95, 0.1 + r() * 0.06]], 0.2 + r() * 0.06, 0.05, 0.5)); }
    // Oberkopf: Büschel vom Wirbel aus, stehen ab
    for (let i = 0; i < 22; i++) { const a = r() * Math.PI * 2, rr = 0.15 + r() * 0.35; const rx = Math.sin(a) * rr, rz = Math.cos(a) * rr - 0.12;
      const ta = a + (r() - 0.5) * 0.8, tl = 0.35 + r() * 0.35;
      add(tuft([[rx * 0.5, 1, rz * 0.5 - 0.1, 0.08], [rx + Math.sin(ta) * 0.2, 0.95, rz + Math.cos(ta) * 0.2, 0.2 + r() * 0.08], [rx + Math.sin(ta) * tl, 0.8 - r() * 0.15, rz + Math.cos(ta) * tl, 0.26 + r() * 0.12]], 0.2 + r() * 0.08, 0.03, 0.55, 12)); }
    // Seiten: über die Ohren
    [-1, 1].forEach(sd => { for (let k = 0; k < 6; k++) { const z = 0.45 - k * 0.2;
      add(tuft([[sd * 0.5, 0.75, z * 0.8, 0.08], [sd * 0.95, 0.4, z, 0.1], [sd * 1, 0.05 + r() * 0.08, z + (r() - 0.5) * 0.15, 0.12 + r() * 0.05]], 0.2, 0.05, 0.45)); } });
    // Hinterkopf: fallen nach unten, Spitzen stehen am Nacken leicht ab
    for (let i = 0; i < 10; i++) { const x = -0.62 + i * 0.138;
      add(tuft([[x * 0.5, 0.9, -0.5, 0.08], [x, 0.4, -1, 0.1], [x * 1.05 + (r() - 0.5) * 0.1, -0.1 - r() * 0.12, -1, 0.14 + r() * 0.06]], 0.22, 0.06, 0.45)); }
    // feine Einzelsträhnen obendrauf (Flyaways)
    for (let i = 0; i < 12; i++) { const a = r() * Math.PI * 2, rr = r() * 0.5;
      add(tuft([[Math.sin(a) * rr, 1, Math.cos(a) * rr, 0.22], [Math.sin(a) * (rr + 0.25), 0.9, Math.cos(a) * (rr + 0.25), 0.34 + r() * 0.1]], 0.08, 0.02, 0.6, 8)); }
  },
  // Zurückgegelt mit Geheimratsecken (Chef): hoher Haaransatz, Stirn-Ecken frei, glänzend, Seiten kurz
  slick(add) {
    const recede = a => { const f = (Math.cos(a) + 1) / 2, s = Math.abs(Math.sin(a)); return 0.66 * f * (1 - s) + 0.28 * s - 0.45 * (1 - f) * (1 - s) + 0.5 * Math.exp(-(((Math.abs(a) - 0.6) / 0.26) ** 2)); };
    add(cap(recede, [0.7, 0.665, 0.7]));
    // gekämmte Bahnen von vorne nach hinten (vorne leichte Tolle)
    for (let i = 0; i < 15; i++) { const x = -0.42 + i * 0.06, edge = Math.abs(x) > 0.25;
      add(tuft([[x * 0.9, edge ? 0.95 : 0.78, edge ? 0.3 : 0.6, 0.05], [x, 0.98, 0.2, edge ? 0.06 : 0.12], [x * 1.1, 1, -0.25, 0.08], [x * 1.15, 0.55, -0.9, 0.05], [x * 1.1, 0.15, -1, 0.04]], 0.16, 0.1, 0.32, 22)); }
    [-1, 1].forEach(sd => { for (let k = 0; k < 5; k++) { const y = 0.62 - k * 0.12;
      add(tuft([[sd * 0.8, y + 0.05, 0.45, 0.03], [sd * 1, y, 0.0, 0.04], [sd * 0.95, y - 0.05, -0.55, 0.035], [sd * 0.6, y - 0.08, -0.95, 0.03]], 0.17, 0.1, 0.3, 18)); } });
  },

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
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.14 * S, 0.05 * S, 8, 16), new THREE.MeshStandardMaterial({ color: 0xd8345f, roughness: 0.5 }));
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
  swoop(add) {
    add(cap(line(0.5, 0.0, -0.5)));
    for (let i = 0; i < 6; i++) { const z = 0.45 - i * 0.12;
      add(strand([P(-0.42, 0.68, z - 0.35), P(-0.05, 0.76 - i * 0.02, z), P(0.42, 0.66, z + 0.18), P(0.7, 0.42, z + 0.12)], 0.28, 0.1, 0.5, 16)); }
    for (let i = 0; i < 3; i++) add(strand([P(-0.5, 0.62, 0.2 - i * 0.3), P(-0.72, 0.3, 0.22 - i * 0.3), P(-0.74, 0.0, 0.25 - i * 0.3)], 0.22, 0.08, 0.4));
    for (let i = 0; i < 4; i++) { const x = -0.5 + i * 0.33; add(strand([P(x * 0.5, 0.68, -0.2), P(x, 0.45, -0.72), P(x, 0.0, -0.74)], 0.26, 0.12, 0.4)); }
  },
};
export const HAIR_STYLES = Object.keys(STYLES);

export function createHair(style, color, lod = 1) {
  LOD = lod;
  const g = new THREE.Group(); const mat = hairMat(color, style === 'slick');
  const add = (geo) => { const m = geo.isObject3D ? geo : new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; g.add(m); };
  STYLES[style](add, mat); LOD = 1;
  return g;
}
