// Lenas neue Haare (Nils 21.12.: „sauber programmieren“, am Ende Dutt). Ersetzt frisur 'lang' (Röhren-Spaghetti).
// Aufbau: Kappe (Oberkopf, folgt der Schädelform) + breite, überlappende Strähnen-Bahnen mit Dicke, runden Kanten und Strähnen-Textur,
// die über den Kopf laufen und frei fallen; vorne zwei Gesichtssträhnen (Pony seitlich). Stil 'dutt': glatt nach hinten, runder Dutt mit Wicklung.
// Benutzung: Figur mit frisur: 'ohne' anlegen, addLena(d, { haare: false, ... }), dann addHaare(d, { stil: 'offen' | 'dutt', farbe }).
// Kopf-Koordinaten wie daniel.js: Schädel = Ellipsoid um (0, 0,16, 0) mit Radien 0,16 / 0,1696 / 0,16, Augen bei (±0,06 | 0,185 | 0,178).
import * as THREE from 'three';

const V = (...a) => new THREE.Vector3(...a);
const C0 = V(0, 0.16, 0), RX = 0.16, RY = 0.1696;
// Punkt auf der Schädeloberfläche in Richtung (theta: 0 = vorne/+z, π = hinten; elev: Höhe in rad) + Abstand gap
function onSkull(theta, elev, gap = 0) {
  const d = V(Math.sin(theta) * Math.cos(elev), Math.sin(elev), Math.cos(theta) * Math.cos(elev));
  const t = 1 / Math.sqrt((d.x / RX) ** 2 + (d.y / RY) ** 2 + (d.z / RX) ** 2); return C0.clone().addScaledVector(d, t + gap);
}
// Außen-Normale für Haar-Punkte: über der Kopfmitte vom Schädelzentrum aus, darunter waagerecht von der Achse
const outN = p => V(p.x, Math.max(0, p.y - 0.16) * 0.9, p.z).normalize();

// ---------- Strähnen-Textur ----------
function hairTex(col, o = {}) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d');
  const base = new THREE.Color(col), dark = base.clone().multiplyScalar(0.62), light = base.clone().lerp(new THREE.Color(0xfff2d0), 0.38);
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#' + dark.getHexString()); g.addColorStop(0.14, '#' + base.getHexString()); g.addColorStop(1, '#' + base.clone().multiplyScalar(0.92).getHexString());
  x.fillStyle = g; x.fillRect(0, 0, 256, 512);
  let sd = o.seed ?? 3; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let i = 0; i < 520; i++) { const u = r() * 256, w = 0.6 + r() * 1.6, lt = r() < 0.5; x.strokeStyle = `rgba(${lt ? '255,246,220' : '70,40,10'},${0.06 + r() * 0.14})`; x.lineWidth = w;
    x.beginPath(); x.moveTo(u, 0); const wob = (r() - 0.5) * 10; x.bezierCurveTo(u + wob, 170, u - wob, 340, u + wob * 0.5, 512); x.stroke(); }
  // Glanzband (dezent, wie Licht auf glattem Haar)
  if (o.glanz !== false) { const gb = x.createLinearGradient(0, 120, 0, 230); gb.addColorStop(0, 'rgba(255,248,225,0)'); gb.addColorStop(0.5, `rgba(${Math.round(light.r * 255)},${Math.round(light.g * 255)},${Math.round(light.b * 255)},0.28)`); gb.addColorStop(1, 'rgba(255,248,225,0)');
    x.fillStyle = gb; x.fillRect(0, 120, 256, 110); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function hairMat(col, o = {}) { return new THREE.MeshStandardMaterial({ map: hairTex(col, o), roughness: 0.5, metalness: 0.0, envMapIntensity: 0.6, side: THREE.DoubleSide }); }

// ---------- Bahn mit Dicke (geschlossener Körper: außen, innen, Ränder) ----------
// curve: Punkte der Mittellinie; width(s), thick(s); n0/n1 Segmente
function lockGeo(pts, width, thick, o = {}) {
  const cur = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); const NS = o.ns ?? 28, NW = o.nw ?? 8;
  const pos = [], uv = [], idx = []; const P = [], N = [], B = [];
  for (let i = 0; i <= NS; i++) { const s = i / NS; const p = cur.getPoint(s), T = cur.getTangent(s); let n = (o.normal ? o.normal(p, s) : outN(p)); n = n.sub(T.clone().multiplyScalar(n.dot(T))).normalize(); const b = V().crossVectors(T, n).normalize(); P.push(p); N.push(n); B.push(b); }
  const ring = (side) => { // side +1 außen, −1 innen
    for (let i = 0; i <= NS; i++) { const s = i / NS, w = width(s), th = thick(s);
      for (let j = 0; j <= NW; j++) { const q = j / NW - 0.5; const round = Math.sqrt(Math.max(0, 1 - (2 * q) ** 2)); // runde Kanten
        const p = P[i].clone().addScaledVector(B[i], q * w).addScaledVector(N[i], side * th * 0.5 * (0.25 + 0.75 * round) + (o.bulge ?? 0.003) * round);
        if (o.curl) p.addScaledVector(N[i], o.curl(s, q));
        pos.push(p.x, p.y, p.z); uv.push((o.u0 ?? 0) + (q + 0.5) * (o.uw ?? 0.25), 1 - s); } } };
  ring(1); ring(-1); const G = (NS + 1) * (NW + 1);
  for (let i = 0; i < NS; i++) for (let j = 0; j < NW; j++) { const a = i * (NW + 1) + j, b = a + NW + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1); idx.push(G + a, G + a + 1, G + b, G + b, G + a + 1, G + b + 1); }
  // Ränder (links/rechts/oben/unten) schließen
  for (let i = 0; i < NS; i++) { for (const j of [0, NW]) { const a = i * (NW + 1) + j, b = a + NW + 1; if (j === 0) idx.push(a, G + a, b, b, G + a, G + b); else idx.push(a, b, G + a, b, G + b, G + a); } }
  for (const i of [0, NS]) for (let j = 0; j < NW; j++) { const a = i * (NW + 1) + j; if (i === 0) idx.push(a, a + 1, G + a, a + 1, G + a + 1, G + a); else idx.push(a, G + a, a + 1, a + 1, G + a, G + a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------- Kappe (Oberkopf) ----------
function capGeo(gap, hair, pole = null, lowGap = 0) { // hair(theta) = Höhe (elev) der Haarlinie; pole = Richtung, von der die Strähnen ausgehen (Dutt)
  const NU = 72, NV = 22, pos = [], uv = [], idx = [];
  for (let i = 0; i <= NU; i++) { const th = i / NU * Math.PI * 2; const e0 = hair(th);
    for (let j = 0; j <= NV; j++) { const v = j / NV; const elev = Math.PI / 2 - (Math.PI / 2 - e0) * v; const p = onSkull(th, elev, gap * (0.6 + 0.4 * Math.sin(v * Math.PI / 2 + 0.6)) + lowGap * smooth(0.2, -0.45, elev));
      pos.push(p.x, p.y, p.z);
      if (pole) { const dir = p.clone().sub(C0).normalize(); const ang = Math.acos(Math.max(-1, Math.min(1, dir.dot(pole)))); const ref = V(0, -1, 0).sub(pole.clone().multiplyScalar(-pole.y)).normalize(), ref2 = V().crossVectors(pole, ref);
        const pr = dir.clone().sub(pole.clone().multiplyScalar(dir.dot(pole))); const az = Math.atan2(pr.dot(ref2), pr.dot(ref)); uv.push((az / Math.PI + 1) * 3, Math.min(1, ang / 2.2)); }
      else uv.push(i / NU * 4, v * 0.45); } }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

export function addHaare(d, o = {}) {
  const U = d.userData, H = U.head; const stil = o.stil ?? 'offen'; const col = o.farbe ?? 0xd6a24a;
  const G = new THREE.Group(); G.name = 'Haare_' + stil; H.add(G); U.haare = G; U.hairBack = U.hairBack || new THREE.Group();
  const mat = hairMat(col), matCap = hairMat(col, { glanz: true, seed: 9 });
  const add = (geo, m = mat) => { const me = new THREE.Mesh(geo, m); me.castShadow = true; me.receiveShadow = true; G.add(me); return me; };
  if (stil === 'offen') {
    // Haarlinie: vorne hoch (Stirn frei), an den Seiten über den Ohren tiefer, hinten im Nacken
    const line = th => { const f = Math.cos(th); return 0.62 * smooth(0.3, 0.95, f) + 0.2 - 0.6 * smooth(-0.1, -1, f); };
    add(capGeo(0.007, line), matCap);
    // Strähnen-Bahnen rundherum (Gesicht frei): Start am Oberkopf unter der Kappe, über die Kopfform, dann frei fallend
    const NL = 13, A0 = 0.95, A1 = Math.PI * 2 - 0.95;
    for (let k = 0; k < NL; k++) { const th = A0 + (A1 - A0) * k / (NL - 1); const back = -Math.cos(th); // 1 hinten, ~−0,6 vorne-seitlich
      const gap = 0.006 + (k % 2) * 0.006; const yEnd = -0.03 - 0.1 * smooth(-0.6, 0.9, back) + 0.012 * Math.sin(k * 2.3);
      const e = onSkull(th, 0.0, gap + 0.008); const out = V(e.x, 0, e.z).normalize();
      const pts = [onSkull(th, 1.15, gap - 0.004), onSkull(th, 0.75, gap), onSkull(th, 0.32, gap + 0.004), e,
        V(e.x, 0.06, e.z).addScaledVector(out, 0.012), V(e.x, yEnd + 0.04, e.z).addScaledVector(out, 0.018), V(e.x, yEnd, e.z).addScaledVector(out, 0.006)];
      add(lockGeo(pts, s => 0.05 + 0.055 * smooth(0, 0.35, s) - 0.035 * smooth(0.82, 1, s), s => 0.016 * (1 - 0.6 * smooth(0.85, 1, s)), { u0: k * 0.31, uw: 0.3, curl: (s, q) => 0.006 * smooth(0.8, 1, s) * (1 - 4 * q * q) }));
    }
    // Gesichtssträhnen vorne (seitlicher Pony): vom Scheitel über die Stirn-Ecke an der Schläfe vorbei bis zur Wange
    for (const sx of [-1, 1]) { const T0 = sx * 0.12, pts = [onSkull(T0, 1.2, 0.008), onSkull(sx * 0.45, 0.85, 0.012), onSkull(sx * 0.78, 0.5, 0.014), onSkull(sx * 0.92, 0.12, 0.016), onSkull(sx * 0.95, -0.32, 0.02)];
      pts[4].y = 0.02; const fl = add(lockGeo(pts, s => 0.045 + 0.02 * smooth(0, 0.4, s) - 0.03 * smooth(0.8, 1, s), s => 0.014 * (1 - 0.5 * smooth(0.85, 1, s)), { u0: sx > 0 ? 0.2 : 0.7, uw: 0.2 })); fl.userData.vorne = true; }
    // Scheitel (leicht seitlich) als feine dunklere Linie auf der Kappe
    const part = new THREE.Mesh(lockGeo([onSkull(-0.08, 1.28, 0.0085), onSkull(-0.1, 1.05, 0.0085), onSkull(-0.12, 0.92, 0.0085)], () => 0.004, () => 0.0005, { bulge: 0 }), new THREE.MeshStandardMaterial({ color: new THREE.Color(col).multiplyScalar(0.55), roughness: 0.8 }));
    G.add(part);
  } else if (stil === 'dutt') {
    // glatt nach hinten gekämmt: Kappe bis in den Nacken und hinter die Ohren, Strähnen-Textur läuft sternförmig zum Dutt
    const BUN = V(0, 0.285, -0.155); const pole = BUN.clone().sub(C0).normalize();
    const line = th => { const f = Math.cos(th); return -0.05 + 0.85 * smooth(0.3, 0.95, f) - 0.45 * smooth(0.1, -0.5, f) - 0.3 * smooth(-0.4, -1, f); };
    add(capGeo(0.0065, line, pole, 0.02), hairMat(col, { glanz: false, seed: 5 }));
    // Dutt: Kern + drei Windungen + Haargummi
    const bunG = new THREE.Group(); bunG.position.copy(BUN); bunG.rotation.x = -0.55; G.add(bunG);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.058, 32, 20), mat); core.scale.set(1, 0.82, 1); core.position.z = -0.03; core.castShadow = true; bunG.add(core);
    for (let i = 0; i < 3; i++) { const tr = new THREE.Mesh(new THREE.TorusGeometry(0.046 - i * 0.012, 0.02 - i * 0.003, 14, 40), mat); tr.position.z = -0.022 - i * 0.017; tr.rotation.z = i * 0.9; tr.scale.set(1, 1, 0.9); tr.castShadow = true; bunG.add(tr); }
    const el = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.0055, 8, 32), new THREE.MeshStandardMaterial({ color: o.gummi ?? 0x2a1a2a, roughness: 0.5 })); el.position.z = -0.004; bunG.add(el);
    // zwei lockere Strähnen vorne an den Schläfen (wellig, zur Spitze dünner)
    for (const sx of [-1, 1]) { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; const p = onSkull(sx * (0.97 + 0.04 * t), 0.5 - 0.85 * t, 0.012 + 0.012 * t); p.x += sx * 0.005 * Math.sin(t * 6); p.z += 0.003 * Math.cos(t * 6); pts.push(p); }
      const cur = new THREE.CatmullRomCurve3(pts); const tg = new THREE.TubeGeometry(cur, 40, 0.0032, 8, false); const pa = tg.attributes.position;
      for (let i = 0; i < pa.count; i++) { const seg = Math.floor(i / 9) / 40; const c = cur.getPoint(seg); const v = V(pa.getX(i), pa.getY(i), pa.getZ(i)); const f = 1 - 0.6 * seg; v.sub(c).multiplyScalar(f).add(c); pa.setXYZ(i, v.x, v.y, v.z); }
      tg.computeVertexNormals(); add(tg, new THREE.MeshStandardMaterial({ color: new THREE.Color(col).multiplyScalar(0.95), roughness: 0.5 })).userData.vorne = true; }
  }
  // Kapuze auf: alles außer den Gesichtssträhnen ausblenden (sonst sticht das Haar durch die Kapuze)
  if (U.setHood && !U._setHoodAlt) { U._setHoodAlt = U.setHood; U.setHood = up => { U._setHoodAlt(up); G.children.forEach(m => { m.visible = !up || !!m.userData.vorne; }); };
    U.setHood(U.hoodUp ? U.hoodUp.visible : false); }
  return G;
}
