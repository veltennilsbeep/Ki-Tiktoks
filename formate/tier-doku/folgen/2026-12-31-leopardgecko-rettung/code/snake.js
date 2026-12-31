// Tier-Doku #22 – Kornnatter (HQ): biegsamer Körper als Röhre, deren Mittellinie jedes Bild neu berechnet wird.
// Körper folgt einer Bahn (Kopf vorne, Körper läuft auf derselben Spur hinterher = echtes Schlängeln),
// kann sich einrollen (Spirale), den Vorderkörper aufrichten, liegt in Erde/Wasser. Kopf separat (Augen, Zunge).
// Länge 1,0 m, Radius max 1,7 cm. Muster: orange Grundfarbe, rote Sättel mit schwarzem Rand, Bauch schwarz-weiß kariert.
import * as THREE from 'three';
import { mat, add as add0, group, canvasTex } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, rot, scl, opts);
const PI = Math.PI;
export const SN = { L: 1.0, R: 0.017, N: 150, M: 14 };

// Textur: x = Körperlänge (Kopf → Schwanz), y = Umfang (0,25 = Rücken, 0,75 = Bauch)
function bodyTex(shed = false) {
  return canvasTex(2048, 128, (g, W, H) => {
    if (shed) { g.fillStyle = '#efe8dc'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(150,140,120,0.35)'; g.lineWidth = 1.5;
      for (let x = 0; x < W; x += 9) for (let y = 0; y < H; y += 9) { g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x + 4, y); g.lineTo(x + 8, y + 4); g.stroke(); } return; }
    const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#e98a48'); grd.addColorStop(0.25, '#f09a54'); grd.addColorStop(0.5, '#e98a48'); grd.addColorStop(0.62, '#f3d9b0'); grd.addColorStop(0.88, '#f3d9b0'); grd.addColorStop(1, '#e98a48');
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
    // Bauch: schwarz-weißes Schachbrett
    for (let x = 0; x < W; x += 22) for (let k = 0; k < 2; k++) { if (((x / 22) + k) % 2) continue; g.fillStyle = 'rgba(30,28,34,0.75)'; g.fillRect(x, H * (0.64 + k * 0.12), 22, H * 0.11); }
    // Sättel auf dem Rücken
    const n = 38;
    for (let i = 0; i < n; i++) { const x = 60 + i * (W - 90) / n, w = 30 - i * 0.25, y = H * 0.25;
      g.fillStyle = '#26181a'; g.beginPath(); g.ellipse(x, y, w * 0.62, H * 0.2, 0, 0, 7); g.fill();
      g.fillStyle = '#c83a2a'; g.beginPath(); g.ellipse(x, y, w * 0.5, H * 0.165, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,170,120,0.35)'; g.beginPath(); g.ellipse(x - w * 0.12, y - H * 0.05, w * 0.18, H * 0.04, 0, 0, 7); g.fill();
      // Seitenflecken
      for (const sy of [0.02, 0.48]) { const yy = H * sy + (sy < 0.1 ? 6 : 0), xx = x + w * 0.9; g.fillStyle = '#2a1a1a'; g.beginPath(); g.ellipse(xx, yy, w * 0.32, H * 0.07, 0, 0, 7); g.fill();
        g.fillStyle = '#c84a32'; g.beginPath(); g.ellipse(xx, yy, w * 0.24, H * 0.05, 0, 0, 7); g.fill(); } }
    // feine Schuppenstruktur
    g.strokeStyle = 'rgba(90,40,20,0.07)'; g.lineWidth = 1; for (let x = 0; x < W; x += 7) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 3, H); g.stroke(); }
  });
}
const radiusAt = v => { const R = SN.R; if (v < 0.04) return R * (0.62 + 0.38 * (v / 0.04)); if (v < 0.6) return R; const u = (v - 0.6) / 0.4; return R * Math.max(0.06, 1 - u * u * 0.94 - u * 0.0); };

function makeTube(material, group_) {
  const { N, M } = SN; const pos = new Float32Array((N + 1) * (M + 1) * 3), uv = new Float32Array((N + 1) * (M + 1) * 2), idx = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const k = i * (M + 1) + j; uv[k * 2] = i / N; uv[k * 2 + 1] = 1 - j / M; }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(pos.length), 3));
  const m = new THREE.Mesh(g, material); m.castShadow = true; m.receiveShadow = true; m.userData.lineGroup = group_; m.frustumCulled = false; return m;
}
const _t = new THREE.Vector3(), _s = new THREE.Vector3(), _n = new THREE.Vector3(), _Y = new THREE.Vector3(0, 1, 0);
// Röhre entlang der Punktliste P (P[0] = Kopfende) aufbauen
function fillTube(mesh, P, rad = radiusAt, flat = 1) {
  const { N, M } = SN, pos = mesh.geometry.attributes.position.array;
  let prevS = null;
  for (let i = 0; i <= N; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)];
    _t.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    _s.crossVectors(_t, _Y); if (_s.lengthSq() < 1e-6) _s.copy(prevS || new THREE.Vector3(1, 0, 0)); _s.normalize(); prevS = _s.clone();
    _n.crossVectors(_s, _t).normalize();
    const r = rad(i / N), c = P[i];
    for (let j = 0; j <= M; j++) { const th = j / M * PI * 2, cs = Math.cos(th), sn = Math.sin(th), k = (i * (M + 1) + j) * 3;
      const rr = r * (sn < 0 ? 1 - 0.28 * flat * (-sn) : 1);       // Bauch etwas flacher
      const ws = cs * r * 1.08, wn = sn * rr;
      pos[k] = c[0] + _s.x * ws + _n.x * wn; pos[k + 1] = c[1] + _s.y * ws + _n.y * wn; pos[k + 2] = c[2] + _s.z * ws + _n.z * wn; }
  }
  mesh.geometry.attributes.position.needsUpdate = true; mesh.geometry.computeVertexNormals(); mesh.geometry.computeBoundingSphere();
}

export function makeSnakeHQ() {
  const root = new THREE.Group(); const G = { group: 'snake' };
  const tex = bodyTex(); const skin = new THREE.MeshLambertMaterial({ color: '#ffffff', map: tex });
  const body = makeTube(skin, 'snake'); root.add(body);
  // Kopf: lokal +z = vorne
  const head = group(root, [0, 0, 0]);
  // Kopf als verformte Kugel: hinten breit (Kiefer), vorne schmale runde Schnauze, oben flach; Muster von oben projiziert
  const HL = 0.021, HW = 0.0165, HH = 0.0118;
  const hT = canvasTex(512, 512, (g, W, H) => { g.fillStyle = '#ef9452'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#f6e2c0'; g.fillRect(0, 0, 40, 40);                                   // Bauch/Kinn-Bereich (UV-Ecke)
    // Speerspitze zwischen den Augen (hinten breit, zur Schnauze spitz) mit dunklem Rand
    const sp = (c, grow) => { g.fillStyle = c; g.beginPath(); g.moveTo(W * 0.5, H * (0.36 - grow)); g.quadraticCurveTo(W * (0.66 + grow), H * 0.62, W * (0.62 + grow), H * (0.95 + grow)); g.lineTo(W * (0.38 - grow), H * (0.95 + grow)); g.quadraticCurveTo(W * (0.34 - grow), H * 0.62, W * 0.5, H * (0.36 - grow)); g.fill(); };
    sp('#2a1a1a', 0.025); sp('#cf3e2a', 0); g.fillStyle = '#f3a462'; g.beginPath(); g.ellipse(W * 0.5, H * 0.7, W * 0.045, H * 0.12, 0, 0, 7); g.fill();
    // Band über die Schnauze vor den Augen
    g.fillStyle = '#2a1a1a'; g.fillRect(W * 0.2, H * 0.205, W * 0.6, H * 0.075); g.fillStyle = '#cf3e2a'; g.fillRect(W * 0.22, H * 0.215, W * 0.56, H * 0.055);
    // Streifen hinter den Augen (Seiten)
    for (const x of [0.05, 0.83]) { g.fillStyle = '#2a1a1a'; g.fillRect(W * x, H * 0.45, W * 0.12, H * 0.5); g.fillStyle = '#cf3e2a'; g.fillRect(W * (x + 0.015), H * 0.47, W * 0.09, H * 0.46); } });
  const hg = new THREE.SphereGeometry(1, 40, 28); { const p = hg.attributes.position, uv = hg.attributes.uv;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const zz = z;   // z ∈ [−1, 1], +1 = Schnauze
      const wf = 1.0 - 0.38 * Math.max(0, zz) ** 1.6 + 0.06 * Math.max(0, -zz);                       // vorne schmal
      const hf = (y > 0 ? 0.78 - 0.18 * Math.max(0, zz) : 0.62) ;                                     // oben flach, vorne niedriger
      x *= HW * wf; y *= HH * hf; z = zz * HL + 0.012; p.setXYZ(i, x, y, z);
      if (y < -HH * 0.12) uv.setXY(i, 0.04, 0.96); else uv.setXY(i, 0.5 + x / (2 * HW), 1 - (0.5 - (z - 0.012) / (2 * HL))); }
    hg.computeVertexNormals(); }
  const headM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: hT }), eyeIris = mat('#f0a030'), pupil = new THREE.MeshBasicMaterial({ color: '#0c0a0c' }), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), tongueM = mat('#c42a3a');
  add(head, hg, headM, [0, 0, 0], [0, 0, 0], 1, G);
  // Nasenlöcher (klein, dunkelbraun)
  for (const sx of [-1, 1]) add(head, new THREE.SphereGeometry(0.0007, 8, 6), mat('#5a2a1a'), [sx * 0.0042, 0.0042, 0.0318], [0, 0, 0], 1, { ...G, cast: false });
  // Augen: seitlich, leicht nach vorne, runde Pupille, Glanzpunkt
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.0118, 0.0052, 0.0185], [0, sx * 0.85, 0]);
    add(e, new THREE.SphereGeometry(0.0043, 18, 14), eyeIris, [0, 0, 0.0004], [0, 0, 0], 1, G);
    const pu = add(e, new THREE.SphereGeometry(0.0026, 14, 10), pupil, [0, 0, 0.0029], [0, 0, 0], [1, 1, 0.5], { ...G, cast: false });
    add(e, new THREE.SphereGeometry(0.001, 8, 6), white, [-sx * 0.0007, 0.0016, 0.0044], [0, 0, 0], 1, { ...G, cast: false });
    const milk = add(e, new THREE.SphereGeometry(0.0049, 16, 12), new THREE.MeshLambertMaterial({ color: '#b8cde0', transparent: true, opacity: 0.0 }), [0, 0, 0.0006], [0, 0, 0], 1, { ...G, cast: false });
    e.userData = { pu, milk }; return e; });
  const tongue = group(head, [0, -0.0025, 0.03]); tongue.scale.setScalar(0.75);
  for (const sx of [-1, 1]) { const f = new THREE.CylinderGeometry(0.0009, 0.0011, 0.014, 5); f.rotateX(PI / 2); f.translate(0, 0, 0.007); add(tongue, f, tongueM, [sx * 0.001, 0, 0.012], [0, sx * 0.38, 0], 1, { group: 'snakeT', cast: false }); }
  const tb = new THREE.CylinderGeometry(0.0013, 0.0015, 0.014, 6); tb.rotateX(PI / 2); tb.translate(0, 0, 0.006); add(tongue, tb, tongueM, [0, 0, 0], [0, 0, 0], 1, { group: 'snakeT', cast: false });
  root.userData = { body, head, eyes, tongue, skin };
  return root;
}
// Haut nach der Häutung (statisch, gleiche Röhre)
export function makeShed(P) { const m = makeTube(new THREE.MeshLambertMaterial({ color: '#ffffff', map: bodyTex(true), transparent: true, opacity: 0.9, side: THREE.DoubleSide }), 'shed');
  fillTube(m, P, v => radiusAt(v) * 0.98, 1.6); m.castShadow = false; return m; }

// ---------- Bahnen ----------
// Bahn = Liste von Punkten; Hilfsfunktionen für Bogenlänge
export function prepPath(pts) { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2])); return { pts, c, len: c[c.length - 1] }; }
export function pathAt(P, s) {
  const { pts, c } = P;
  if (s <= 0) { const a = pts[0], b = pts[1], d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1; return [a[0] + (b[0] - a[0]) / d * s, a[1], a[2] + (b[2] - a[2]) / d * s]; }
  if (s >= P.len) { const a = pts[pts.length - 2], b = pts[pts.length - 1], d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1, e = s - P.len; return [b[0] + (b[0] - a[0]) / d * e, b[1] + (b[1] - a[1]) / d * e, b[2] + (b[2] - a[2]) / d * e]; }
  let i = 1; while (c[i] < s) i++; const u = (s - c[i - 1]) / (c[i] - c[i - 1]), a = pts[i - 1], b = pts[i];
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
}
// Mittellinie auf einer Bahn: Kopf bei Bogenlänge s, Wellen seitlich (feste Spur in der Welt), amp in m
export function lineOnPath(P, s, { amp = 0.028, wl = 0.26, ampHead = 0.25 } = {}) {
  const { N, L } = SN, out = [];
  for (let i = 0; i <= N; i++) { const v = i / N, q = s - v * L, c = pathAt(P, q), d = pathAt(P, q + 0.01);
    const tx = d[0] - c[0], tz = d[2] - c[2], tl = Math.hypot(tx, tz) || 1; const a = amp * Math.sin(2 * PI * q / wl) * (ampHead + (1 - ampHead) * Math.min(1, v * 5)) * (1 - 0.5 * Math.max(0, (v - 0.7) / 0.3));
    out.push([c[0] - tz / tl * a, c[1], c[2] + tx / tl * a]); }
  return out;
}
// eingerollt: Spirale um (cx, cz), Kopf liegt oben drauf, Blickrichtung ang
export function lineCoil(cx, y, cz, ang = 0, { r0 = 0.14, r1 = 0.045, turns = 2.3, headOut = 0.12 } = {}) {
  const { N } = SN, out = [];
  for (let i = 0; i <= N; i++) { const v = i / N;
    if (v < headOut) { const u = v / headOut; const a0 = ang + PI * 2 * turns; const rr = r1 + (1 - u) * 0.0; const px = cx + Math.cos(a0) * r1, pz = cz + Math.sin(a0) * r1;
      // Hals legt sich über die Windungen nach außen
      const dx = Math.cos(a0 + 1.2), dz = Math.sin(a0 + 1.2); out.push([px + dx * (1 - u) * 0.16, y + SN.R * 2.0 * (1 - u * 0.4) + SN.R, pz + dz * (1 - u) * 0.16]); continue; }
    const u = (v - headOut) / (1 - headOut), a = ang + PI * 2 * turns * (1 - u), r = r1 + (r0 - r1) * u;
    out.push([cx + Math.cos(a) * r, y + SN.R * (1 + 1.1 * Math.max(0, 1 - u * 1.6)), cz + Math.sin(a) * r]); }
  return out;
}
export const mixLines = (A, B, k) => k <= 0 ? A : k >= 1 ? B : A.map((p, i) => [p[0] + (B[i][0] - p[0]) * k, p[1] + (B[i][1] - p[1]) * k, p[2] + (B[i][2] - p[2]) * k]);
// Vorderkörper aufrichten (h in m, Anteil der Länge)
export function raise(P, h, frac = 0.22, lean = 0.0) {
  if (h <= 0) return P; const { N } = SN; return P.map((p, i) => { const v = i / N; if (v > frac) return p; const u = 1 - v / frac, k = u * u * (3 - 2 * u); return [p[0], p[1] + h * k, p[2]]; });
}

// ---------- Pose ----------
// p: { line (Punkte, Kopf zuerst), tf, tongue 0..1, look (Kopf seitlich), lift (Kopf hoch), milk 0..1 (Häutung), mouth 0..1, show }
export function poseSnake(S, p) {
  const u = S.userData; S.visible = p.show !== 0; if (!S.visible) return;
  const P = p.line; fillTube(u.body, P);
  const a = P[0], b = P[2]; const f = new THREE.Vector3(a[0] - b[0], a[1] - b[1], a[2] - b[2]).normalize();
  const yaw = Math.atan2(f.x, f.z), pitch = -Math.asin(Math.max(-1, Math.min(1, f.y)));
  u.head.position.set(a[0] + f.x * 0.004, a[1] + f.y * 0.004, a[2] + f.z * 0.004);
  u.head.rotation.set(0, 0, 0, 'YXZ'); u.head.rotation.order = 'YXZ';
  u.head.rotation.y = yaw + (p.look || 0); u.head.rotation.x = pitch - (p.lift || 0); u.head.rotation.z = Math.sin((p.tf || 0) * 0.9) * 0.04;
  const tf = p.tf || 0; const fl = (p.tongue ?? 1) * Math.max(0, Math.sin(tf * 6.0)) * (Math.sin(tf * 1.7 + (p.seed || 0)) > -0.1 ? 1 : 0);
  u.tongue.visible = fl > 0.06; u.tongue.scale.set(0.75, 0.75, 0.75 * Math.max(0.001, fl)); u.tongue.rotation.x = Math.sin(tf * 34) * 0.18;
  u.eyes.forEach(e => { e.userData.milk.material.opacity = 0.62 * (p.milk || 0); e.userData.milk.visible = (p.milk || 0) > 0.02; });
  u.skin.color.setRGB(1 - 0.18 * (p.milk || 0), 1 - 0.12 * (p.milk || 0), 1 - 0.05 * (p.milk || 0));
}
