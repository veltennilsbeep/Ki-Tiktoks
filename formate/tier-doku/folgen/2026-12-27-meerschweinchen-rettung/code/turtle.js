// Tier-Doku Rettungs-Reihe #6 – Griechische Landschildkröte (HQ-Modell), +z = vorne, Boden y = 0. Panzer ~0,19 m lang, ~0,075 m hoch.
// Panzer als hohe Kuppel mit einzelnen, erhabenen Schildern (Wirbel-, Rippen-, Randschilder: gelb-ocker mit dunklem Kern, durch die Outline sauber getrennt),
// gelber Bauchpanzer mit dunklen Flecken, Kopf mit Hornschnabel und Unterkiefer (öffnet beim Fressen), Elefantenbeine mit Schuppen und Krallen, kurzer Schwanz.
import * as THREE from 'three';
import { mat, add as add0, group, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const PI = Math.PI;
const E = (r = 24, s = 16) => new THREE.SphereGeometry(1, r, s);
const UP = new THREE.Vector3(0, 1, 0);
const scaleTex = (base, dark, light, seed = 5, n = 1400, sz = 7) => { const t = canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
  for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, s = sz * (0.6 + r() * 0.8); g.fillStyle = r() < 0.5 ? dark : light; g.beginPath(); g.ellipse(x, y, s, s * 0.8, r() * 3, 0, 7); g.fill(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t; };
// Schild-Textur: ocker mit dunklem Kern und Wachstumsringen
const scuteTex = (seed) => canvasTex(128, 128, (g, w, h) => { const r = rng(seed); g.fillStyle = '#d9a845'; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 4; k++) { g.strokeStyle = `rgba(120,78,28,${0.18 + k * 0.05})`; g.lineWidth = 2; g.beginPath(); g.ellipse(w / 2, h / 2, w * (0.46 - k * 0.09), h * (0.46 - k * 0.09), 0, 0, 7); g.stroke(); }
  g.fillStyle = '#5a3a1c'; g.beginPath(); g.ellipse(w / 2 + (r() - 0.5) * 8, h / 2 + (r() - 0.5) * 8, w * 0.17, h * 0.15, r(), 0, 7); g.fill();
  for (let i = 0; i < 60; i++) { g.fillStyle = r() < 0.5 ? 'rgba(90,58,28,0.25)' : 'rgba(250,215,130,0.3)'; g.fillRect(r() * w, r() * h, 2, 2); } });

export const SH = { a: 0.074, b: 0.062, c: 0.094, cy: 0.03 };   // Panzer-Ellipsoid (Halbachsen x/y/z, Mitte y)

export function makeTurtle() {
  const G = { group: 'turt' };
  const shellM = mat('#4a3018'), plastM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: scaleTex('#e2c57a', 'rgba(70,45,20,0.55)', 'rgba(250,230,170,0.4)', 9, 60, 14) });
  const skinM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: scaleTex('#b8a77c', 'rgba(120,104,70,0.35)', 'rgba(222,210,172,0.4)', 13, 3200, 3.2) });
  const legM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: scaleTex('#ab9866', 'rgba(100,84,52,0.45)', 'rgba(214,200,156,0.45)', 17, 900, 8) });
  const beakM = mat('#6e6250'), eyeM = mat('#120e0a'), hi = new THREE.MeshBasicMaterial({ color: '#ffffff' }), nailM = mat('#4a4030'), lidM = mat('#9c8a60'), mouthM = mat('#c98a7a');
  const scM = [0, 1, 2, 3, 4, 5].map(k => new THREE.MeshLambertMaterial({ color: '#ffffff', map: scuteTex(40 + k) }));
  const root = new THREE.Group();
  const body = group(root, [0, 0, 0]);
  const shell = group(body, [0, SH.cy - 0.004, 0]);
  const { a, b, c } = SH;
  // Panzer: eine Kuppel, Schilder als Voronoi-Muster in Polar-Koordinaten (r = Winkel vom Scheitel, phi = Richtung),
  // Fugen in der Geometrie leicht eingedrückt (jedes Schild wölbt sich), Farbe/Rillen aus derselben Zerlegung.
  const seeds = [];
  for (const r of [-0.74, -0.37, 0, 0.37, 0.74]) seeds.push([0, r, 0]);                                         // Wirbelschilder (u, v, Art)
  for (const sx of [-1, 1]) for (const ph of [0.42, 1.18, 1.96, 2.72]) seeds.push([sx * 0.64 * Math.sin(ph), 0.64 * Math.cos(ph), 1]);   // Rippenschilder
  for (let k = 0; k < 24; k++) { const ph = (k + 0.5) / 24 * PI * 2; seeds.push([0.97 * Math.sin(ph), 0.97 * Math.cos(ph), 2]); }   // Randschilder
  const cell = (u, v) => { let d1 = 9, d2 = 9, i1 = 0; for (let i = 0; i < seeds.length; i++) { const s = seeds[i], w = s[2] === 2 ? 1.6 : 1, dx = (u - s[0]) * w, dy = (v - s[1]) * (s[2] === 0 ? 1.15 : 1), d = Math.hypot(dx, dy); if (d < d1) { d2 = d1; d1 = d; i1 = i; } else if (d < d2) d2 = d; } return { d1, d2, i1 }; };
  const shellTex = canvasTex(1024, 1024, (g, W, H) => { const img = g.createImageData(W, H), D = img.data, r = rng(77);
    const blot = seeds.map(() => [(r() - 0.5) * 0.08, (r() - 0.5) * 0.08, 0.35 + r() * 0.2]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W * 2 - 1, v = y / H * 2 - 1, { d1, d2, i1 } = cell(u, v), e = d2 - d1, k = (y * W + x) * 4;
      let R = 217, Gc = 168, B = 69; const rel = d1 / (d1 + d2 + 1e-6), ring = Math.sin(rel * 46) > 0.55 ? 0.86 : 1;
      R *= ring; Gc *= ring; B *= ring;
      const s = seeds[i1], bl = blot[i1], dc = Math.hypot(u - s[0] - bl[0], v - s[1] - bl[1]);
      if (rel < bl[2] * 0.55 && dc < 0.09 * (s[2] === 2 ? 0.45 : 1)) { R = 92; Gc = 58; B = 28; }                    // dunkler Kern (Areola)
      
      if (e < 0.014) { R = 58; Gc = 36; B = 18; }                                                                          // Fuge
      else if (e < 0.03) { const t = (e - 0.014) / 0.016; R = 58 + (R - 58) * t; Gc = 36 + (Gc - 36) * t; B = 18 + (B - 18) * t; }
      D[k] = R; D[k + 1] = Gc; D[k + 2] = B; D[k + 3] = 255; }
    g.putImageData(img, 0, 0); });
  { const geo = new THREE.SphereGeometry(1, 96, 40, 0, PI * 2, 0, PI / 2 + 0.08), P = geo.attributes.position, UV = geo.attributes.uv, v3 = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) { v3.fromBufferAttribute(P, i); const th = Math.acos(Math.max(-1, Math.min(1, v3.y))), ph = Math.atan2(v3.x, v3.z), rr = th / (PI / 2);
      const uu = rr * Math.sin(ph), vv = rr * Math.cos(ph); UV.setXY(i, (uu + 1) / 2, 1 - (vv + 1) / 2);
      const { d1, d2 } = cell(uu, vv), e = Math.min(1, (d2 - d1) / 0.12), bump = 1 + 0.045 * Math.sqrt(e) * (rr < 0.9 ? 1 : 0.5);
      P.setXYZ(i, v3.x * a * bump, Math.max(-0.006, v3.y) * b * bump, v3.z * c * bump); }
    geo.computeVertexNormals(); shellTex.anisotropy = 8;
    add(shell, geo, new THREE.MeshLambertMaterial({ color: '#ffffff', map: shellTex }), [0, 0, 0], 0, 1, G); }
  // Bauchpanzer
  add(shell, E(28, 10), plastM, [0, -0.01, 0.002], 0, [a * 0.86, 0.011, c * 0.9], G);
  // Kopf + Hals (Hals-Gruppe fährt beim Einziehen nach hinten)
  const neckB = group(body, [0, 0.026, c * 0.82]);
  const neck = group(neckB, [0, 0, 0]);
  add(neck, new THREE.CylinderGeometry(0.014, 0.017, 0.05, 14).rotateX(PI / 2), skinM, [0, 0, 0.012], 0, 1, G);
  add(neck, E(16, 12), skinM, [0, 0.002, 0.0], 0, [0.019, 0.017, 0.02], G);
  const head = group(neck, [0, 0.008, 0.042]);
  add(head, E(28, 20), skinM, [0, 0.001, -0.002], 0, [0.0165, 0.0145, 0.024], G);
  add(head, E(20, 14), skinM, [0, -0.0015, 0.016], 0, [0.0125, 0.0105, 0.013], G);
  add(head, new THREE.ConeGeometry(1, 1, 16).rotateX(PI / 2 + 0.5), beakM, [0, -0.0062, 0.0255], [0, 0, 0], [0.0068, 0.0055, 0.0075], { group: 'turtB' });   // Hakenschnabel   // Hornschnabel oben
  for (const sx of [-1, 1]) add(head, E(8, 6), eyeM, [sx * 0.0026, 0.0012, 0.0285], 0, [0.0007, 0.0007, 0.0005], { group: 'turtN', cast: false });      // Nasenlöcher
  const jaw = group(head, [0, -0.0075, 0.003]);
  add(jaw, E(18, 12), skinM, [0, -0.002, 0.008], 0, [0.0125, 0.0055, 0.018], G);
  add(jaw, E(12, 8), beakM, [0, -0.0005, 0.019], 0, [0.0065, 0.003, 0.0055], { group: 'turtB' });
  add(head, E(12, 8), mouthM, [0, -0.0085, 0.014], 0, [0.009, 0.002, 0.011], { group: 'turtM', cast: false });
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.0122, 0.0045, 0.009], [0, sx * 1.0, 0]);
    add(e, new THREE.SphereGeometry(0.0062, 14, 10), mat('#3a2a18'), [0, 0, 0], 0, [1, 1, 0.7], G);
    add(e, new THREE.SphereGeometry(0.0052, 14, 10), eyeM, [0, 0, 0.0018], 0, [1, 1, 0.8], G);
    add(e, new THREE.SphereGeometry(0.0016, 8, 6), hi, [sx * -0.001, 0.002, 0.0055], 0, 1, { ...G, cast: false });
    const lid = add(e, new THREE.SphereGeometry(0.0066, 14, 10, 0, PI * 2, 0, PI / 2), lidM, [0, 0, 0.0005], [-0.2, 0, 0], [1, 1, 0.9], G); lid.visible = false; return { e, lid }; });
  // Löwenzahnblatt im Maul
  const leaf = group(head, [0, -0.01, 0.034]);
  { const s = new THREE.Shape(); s.moveTo(0, 0); for (let k = 0; k <= 8; k++) { const u = k / 8, wv = 0.008 * Math.sin(PI * u) * (k % 2 ? 1.4 : 0.8); s.lineTo(wv, u * 0.05); } for (let k = 8; k >= 0; k--) { const u = k / 8, wv = 0.008 * Math.sin(PI * u) * (k % 2 ? 0.8 : 1.4); s.lineTo(-wv, u * 0.05); }
    add(leaf, new THREE.ShapeGeometry(s), new THREE.MeshLambertMaterial({ color: '#6fae3e', side: THREE.DoubleSide }), [0.006, 0, 0], [PI / 2 - 0.2, 0, -0.9], 1, { group: 'turtL', cast: false }); }
  leaf.visible = false;
  // Beine: dicke Säulen mit groben Schuppen, je 4–5 Krallen; Gruppen sitzen unter dem Panzerrand
  const mkLeg = (sx, sz, front) => { const L = group(body, [sx * a * 0.72, 0.022, sz * c * 0.55]);
    const up = group(L, [0, 0, 0]);
    add(up, new THREE.CylinderGeometry(front ? 0.0105 : 0.012, front ? 0.0135 : 0.0145, 0.03, 14).translate(0, -0.012, 0), legM, [0, 0, 0], 0, [1, 1, front ? 0.8 : 1], G);
    add(up, E(14, 10), legM, [0, -0.0255, sz * 0.003], 0, [front ? 0.014 : 0.0155, 0.0065, front ? 0.016 : 0.015], G);
    if (front) for (let k = 0; k < 4; k++) add(up, E(8, 6), mat('#b8a372'), [((k % 2) - 0.5) * 0.009, -0.003 - Math.floor(k / 2) * 0.0075, 0.0095], [0, 0, 0.3], [0.0045, 0.0035, 0.0016], { group: 'turtP', cast: false });   // große Vorderbein-Schuppen
    for (let k = 0; k < (front ? 5 : 4); k++) { const ang = (k - (front ? 2 : 1.5)) * 0.32; add(up, new THREE.ConeGeometry(0.0022, 0.007, 6).rotateX(PI / 2), nailM, [Math.sin(ang) * 0.014, -0.031, sz * 0.004 + Math.cos(ang) * 0.016 * (sz > 0 ? 1 : -1)], [0, 0, 0], 1, { group: 'turtK', cast: false }); }
    L.userData = { sx, sz, front, up, base: L.position.clone() }; return L; };
  const legs = [mkLeg(-1, 1, true), mkLeg(1, 1, true), mkLeg(-1, -1, false), mkLeg(1, -1, false)];
  const tail = group(body, [0, 0.022, -c * 0.92]);
  add(tail, new THREE.ConeGeometry(0.007, 0.024, 10).rotateX(-PI / 2), skinM, [0, 0, -0.008], 0, 1, G);
  add(tail, new THREE.ConeGeometry(0.0035, 0.007, 6).rotateX(-PI / 2), beakM, [0, 0, -0.022], 0, 1, { group: 'turtB', cast: false });   // Hornnagel
  root.userData = { body, shell, neckB, neck, head, jaw, eyes, leaf, legs, tail };
  return root;
}

// p: { x, y, z, rot, show, tf, seed,
//      walk (0..1, diagonaler Gang, Kopf nickt), retract (0..1, Kopf/Beine in den Panzer), out (Kopf weit raus, 0..1), look, lookUp,
//      eat (beißt rhythmisch nach unten), leaf (Blatt im Maul), drink (Kopf taucht ab), bask (Beine seitlich gestreckt, Kopf nach vorn-oben, Augen halb zu),
//      dig (Hinterbeine scharren, Panzer kippt nach vorne), sink (0..1, sinkt in die Erde), sleep (Augen zu), squint, startle (zuckt zurück), pitch, roll }
export function poseTurtle(S, p) {
  const u = S.userData, tf = p.tf || 0, sd = p.seed || 0;
  S.visible = p.show !== 0; if (!S.visible) return;
  const walk = p.walk || 0, ret = Math.min(1, (p.retract || 0) + (p.startle || 0) * 0.8), bask = p.bask || 0, dig = p.dig || 0, eat = p.eat || 0, drink = p.drink || 0, out = p.out || 0;
  S.position.set(p.x, (p.y || 0) - (p.sink || 0) * 0.05, p.z); S.rotation.set(0, p.rot || 0, 0);
  const ph = (tf * 1.6 + sd) % 1;
  // Körper: beim Gehen leichtes Wiegen, beim Einziehen sinkt der Panzer auf den Boden, beim Graben kippt er nach vorne
  const lift = (1 - ret) * (1 - bask * 0.25);
  u.body.position.set(0, -0.012 + lift * 0.012 + walk * Math.abs(Math.sin(PI * ph * 2)) * 0.0025, 0);
  u.body.rotation.set((p.pitch || 0) - dig * (0.12 + 0.03 * Math.sin(tf * 9)) + walk * Math.sin(PI * ph * 2) * 0.02, 0, (p.roll || 0) + walk * Math.sin(PI * ph * 2 + 1) * 0.035);
  // Hals/Kopf
  const ext = (1 - ret) * (0.75 + out * 0.35 + bask * 0.25) - dig * 0.2;
  u.neckB.position.set(0, 0.026 - ret * 0.004, SH.c * 0.82 - (1 - ext) * 0.05);
  u.neck.scale.setScalar(0.85 + 0.15 * (1 - ret));
  const bite = eat * Math.max(0, Math.sin(tf * 5.5 + sd)), dip = drink * (0.6 + 0.2 * Math.sin(tf * 2));
  u.neck.rotation.set(0.15 + bite * 0.55 + dip * 0.7 - (p.lookUp || 0) * 0.5 - bask * 0.35 + walk * Math.sin(PI * ph * 4) * 0.05, (p.look || 0) * 0.8 + Math.sin(tf * 0.7 + sd) * 0.1 * (1 - walk) * (1 - ret), 0);
  u.head.rotation.set(-0.1 + bite * 0.25 + dip * 0.3, 0, 0);
  u.jaw.rotation.set(Math.max(0, eat * Math.sin(tf * 11 + sd)) * 0.35 + (p.leaf ? 0.12 : 0) + drink * 0.15 * Math.max(0, Math.sin(tf * 6)), 0, 0);
  u.leaf.visible = !!p.leaf; if (p.leaf) u.leaf.scale.setScalar(Math.max(0.2, typeof p.leaf === 'number' ? p.leaf : 1));
  // Augen: Blinzeln, halb zu beim Sonnen, zu beim Schlafen
  const blink = ((tf + sd * 3) % 3.7) < 0.12 ? 1 : 0, sq = Math.max(p.squint || 0, bask * 0.6, p.sleep ? 1 : 0, blink, ret > 0.7 ? 1 : 0);
  for (const e of u.eyes) { e.lid.visible = sq > 0.05; e.lid.rotation.x = -0.2 + (1 - sq) * -1.2; }
  // Beine
  for (const L of u.legs) { const d = L.userData, diag = (d.sx * d.sz > 0) ? 0 : 0.5, q = (ph + diag) % 1, sw = Math.sin(q * PI * 2);
    const ins = ret * 0.85;
    let px = d.base.x * (1 - ins * 0.35) + d.sx * bask * 0.008, pz = d.base.z * (1 - ins * 0.25) + walk * sw * 0.014 * (d.front ? 1 : 0.8), py = d.base.y + walk * Math.max(0, Math.cos(q * PI * 2)) * 0.006;
    let rx = -walk * sw * 0.35, rz = d.sx * bask * 0.35;
    if (!d.front && dig) { const dq = Math.sin(tf * 9 + (d.sx > 0 ? PI : 0)); rx += dig * (0.4 + dq * 0.5); pz += dig * dq * 0.01; py += dig * 0.004; }
    L.position.set(px, py, pz); L.rotation.set(rx, 0, rz); L.scale.set(1, 1 - ins, 1); L.visible = ins < 0.97; }
  u.tail.rotation.set(0, Math.sin(tf * 2 + sd) * 0.15 * walk, 0); u.tail.scale.setScalar(1 - ret * 0.6);
}
