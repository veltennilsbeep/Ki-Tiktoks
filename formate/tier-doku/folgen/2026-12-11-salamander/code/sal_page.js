import * as THREE from 'three';
import { createEngine, OUT_W, OUT_H, lerp, smooth, clamp01, easeOutBack } from './engine.js';
import { buildWorld, poseSal, TER, KISTE, GY } from './salamander.js';
import { stateAt, DURATION, SHOTS, focusPos, END_T, POLL_T, toNew, headPos } from './sal_timeline.js';

const P = new URLSearchParams(location.search);
const E = createEngine({ ss: parseFloat(P.get('ss') || '2'), linePx: 5 });
const { scene, camera } = E;
camera.far = 420; camera.near = 0.01;
const O = buildWorld(scene);
const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const LDIR = new THREE.Vector3(-22, 52, -44).normalize(), LU = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), LDIR).normalize(), LV = new THREE.Vector3().crossVectors(LDIR, LU).normalize();
const SKY = new THREE.Color('#bfe0f0'), SKYW = new THREE.Color('#d7e2ec');

export function baseState() { return { cam: { pos: [3, 5, 6], target: [0, 0, 0], fov: 44 }, labels: [], sub: '', time: 0 }; }
const vis = (m, k) => { m.visible = k > 0.03; return m.visible; };
const sy = (m, k) => { m.visible = k > 0.02; m.scale.y = Math.max(0.001, smooth(k)); };
const inTer = p => p[0] > TER.x0 && p[0] < TER.x1 && p[2] > TER.z0 && p[2] < TER.z1 && p[1] > 0.8 && p[1] < 1.33;

export function apply(s) {
  const t = s.time, tf = s.tf, cp = s.cam.pos;
  // Einzug
  O.tbox.visible = !!s.tbox; O.tboxLid.rotation.x = -1.9 * smooth(s.tboxLid);
  O.heat.visible = s.heat > 0.02; O.heat.scale.setScalar(pop(s.heat)); O.heatBulb.material.emissive.set(s.heat > 0.5 ? '#ff3b1a' : '#000000');
  O.lThermBar.scale.y = s.lTherm * 0.34; O.cThermBar.scale.y = s.cTherm * 0.34 + 0.02;
  // Terrarium
  O.tBase.visible = s.tBase > 0.02; O.tBase.scale.set(pop(s.tBase), 1, pop(s.tBase)); O.tFloor.visible = O.tBase.visible; O.tFloor.scale.set(pop(s.tBase), 1, pop(s.tBase));
  O.tEdges.forEach((m, k) => sy(m, s.tEdges[k]));
  const camIn = inTer(cp);
  O.tShine.forEach((g, k) => { g.visible = !camIn && s.tEdges[k] > 0.5 && (s.cam.dist || 1) > 0.5; g.scale.y = Math.max(0.001, smooth(s.tEdges[k])); });
  O.tTopRim.forEach(m => { m.visible = s.tTop > 0.02; m.scale.x = Math.max(0.001, smooth(s.tTop)); });
  O.tLid.visible = s.tLid > 0.02; O.tLid.userData.y0 ??= O.tLid.position.y; O.tLid.position.y = O.tLid.userData.y0 + (1 - smooth(s.tLid)) * 0.35;
  O.tSoil.visible = s.tSoil > 0.01; O.tSoil.scale.y = Math.max(0.001, 0.07 * smooth(s.tSoil));
  O.leaves.forEach((m, k) => { const u = s.leaves[k]; m.visible = u > 0.03; const sc = pop(u); m.scale.set(m.userData.s[0] * sc, 1, m.userData.s[1] * sc); });
  O.moss.forEach((m, k) => { const u = s.moss[k]; m.visible = u > 0.03; const sc = pop(u); m.scale.set(m.userData.s[0] * sc, m.userData.s[1] * sc, m.userData.s[2] * sc); });
  O.bark.visible = s.bark > 0.02; O.bark.scale.setScalar(pop(s.bark));
  O.stone.visible = s.stone > 0.02; O.stone.scale.set(0.09 * pop(s.stone), 0.025 * pop(s.stone), 0.07 * pop(s.stone));
  O.roots.forEach((g, k) => { g.visible = s.roots[k] > 0.02; g.scale.setScalar(pop(s.roots[k])); });
  O.deep.visible = s.deep > 0.02; O.deep.scale.setScalar(pop(s.deep));
  O.dish.visible = s.dish > 0.02; O.dish.scale.setScalar(pop(s.dish)); O.dish.position.y = 0.895 + 0.012;
  O.dishW.visible = s.dishW > 0.02; O.dishW.scale.y = Math.max(0.001, 0.012 * s.dishW);
  O.exitStone.visible = s.exitStone > 0.02; O.exitStone.scale.set(0.04 * pop(s.exitStone), 0.028 * pop(s.exitStone), 0.035 * pop(s.exitStone));
  O.fWorm.visible = !!s.fWorm; O.fWorm.children.forEach((c, k) => { c.position.z = Math.sin(tf * 9 + k * 0.8) * 0.006; c.position.x = k * 0.011 - 0.04 + Math.sin(tf * 3) * 0.004; });
  // Futterkiste
  O.kBase.visible = s.kBase > 0.02; O.kBase.scale.set(pop(s.kBase), 1, pop(s.kBase));
  O.kWalls.forEach((m, k) => sy(m, s.kWalls[k]));
  O.kSoil.visible = s.kSoil > 0.01; O.kSoil.scale.y = Math.max(0.001, 0.16 * smooth(s.kSoil));
  O.kLeaves.forEach(m => { m.visible = s.kLeaves > 0.03; });
  O.worms.forEach((g, k) => { g.visible = s.worms[k] > 0.03; g.scale.setScalar(pop(s.worms[k])); g.children.forEach((c, j) => { c.position.z = Math.sin(tf * 7 + j * 0.9 + k) * 0.005; }); g.position.x = g.userData.base.x + Math.sin(tf * 0.8 + k) * 0.01; });
  O.asseln.forEach((m, k) => { m.visible = s.asseln[k] > 0.03; const sc = pop(s.asseln[k]); m.scale.set(0.012 * sc, 0.006 * sc, 0.018 * sc); m.position.z = m.userData.base.z + Math.sin(tf * 1.2 + k * 2) * 0.015; });
  // Winterbox + Kühlschrank
  O.wbox.visible = s.wb > 0.02; O.wbox.position.set(...s.wbPos); O.wbBase.scale.set(pop(s.wb), 1, pop(s.wb));
  O.wbWalls.forEach(m => sy(m, s.wbWalls)); O.wbMoss.forEach(m => { m.visible = s.wbMoss > 0.03; }); O.wbLid.visible = false && s.wbLid > 0.02; O.wbLid.position.y = 0.134 + (1 - smooth(s.wbLid)) * 0.15;
  O.fDoor.rotation.y = -1.9 * smooth(s.fDoor);
  // Salamander
  poseSal(O.sal, s.a);
  // Schnee (Winter-Totale)
  const sn = s.snow;
  O.snowMats.forEach(m => m.color.copy(sn ? m.userData.cs : m.userData.c0));
  O.groundM.map = sn ? O.snowTex : O.lawnTex;
  scene.background.copy(sn ? SKYW : SKY);
  // Licht: Sonne folgt der Kamera (Schattenkarte), im Haus nur Grundlicht
  const ct = s.cam.target;
  const half = [0.3, 0.6, 1, 1.6, 3, 4.5, 6, 9, 13, 20, 30, 45].find(h => h >= (s.cam.dist || 3) * 1.1) || 45;
  { const texel = 2 * half / 2048, d = LDIR, a = LU, b = LV;
    const pu = Math.round((ct[0] * a.x + ct[1] * a.y + ct[2] * a.z) / texel) * texel, pv = Math.round((ct[0] * b.x + ct[1] * b.y + ct[2] * b.z) / texel) * texel;
    const pd = ct[0] * d.x + ct[1] * d.y + ct[2] * d.z;
    const c = new THREE.Vector3().addScaledVector(a, pu).addScaledVector(b, pv).addScaledVector(d, pd);
    O.sun.position.copy(c).addScaledVector(d, 90); O.sun.target.position.copy(c); }
  Object.assign(O.sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 30, far: 160 }); O.sun.shadow.camera.updateProjectionMatrix();
  // innen: Sonne aus (Schatten des Hauses würde alles abdunkeln), Grundlicht etwas höher
  const inside = cp[1] < GY - 0.05 || (cp[0] > -3.8 && cp[0] < 3.8 && cp[2] > -4.3 && cp[2] < 1.1 && cp[1] < 5.3);
  O.sun.intensity = inside ? 0.0 : 0.42 * Math.PI; O.amb.intensity = (inside ? 0.86 : 0.62) * Math.PI;
  O.shell.visible = !inside; O.shellRoof.visible = true;
  if (sn) { E.post.uniforms.grade.value.set(0.95, 0.98, 1.04); E.post.uniforms.gradeAdd.value.set(0.0, 0.005, 0.02); }
  else if (cp[1] < GY) { E.post.uniforms.grade.value.set(0.97, 0.99, 1.02); E.post.uniforms.gradeAdd.value.set(0.0, 0.0, 0.01); }       // Keller: leicht kühl
  else { E.post.uniforms.grade.value.set(1.02, 1.0, 0.96); E.post.uniforms.gradeAdd.value.set(0.015, 0.006, -0.008); }                     // Wohnzimmer/außen: warm
  const cd = s.cam.dist || 1;
  camera.position.set(...cp); camera.fov = s.cam.fov; camera.near = cd < 0.6 ? 0.005 : cd < 3 ? 0.02 : cd > 12 ? 0.4 : 0.1; camera.updateProjectionMatrix(); camera.lookAt(...s.cam.target);
}

// ---------- 2D overlay ----------
function project(v) { const p = new THREE.Vector3(...v).project(camera); return [(p.x * 0.5 + 0.5) * OUT_W, (1 - (p.y * 0.5 + 0.5)) * OUT_H, p.z]; }
function outlined(g, text, x, y, size, fill, stroke, weight = 800) {
  g.font = `${weight} ${size}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = size * 0.22; g.strokeStyle = stroke; g.strokeText(text, x, y);
  g.fillStyle = fill; g.fillText(text, x, y);
}
function plusButton(g, x, y, k, t) {
  const r = 62 * easeOutBack(k) * (1 + 0.05 * Math.sin(t * 6)); if (r <= 0) return;
  g.save(); g.fillStyle = '#fe2c55'; g.strokeStyle = '#1a1a21'; g.lineWidth = 12;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.lineWidth = r * 0.2;
  g.beginPath(); g.moveTo(x - r * 0.45, y); g.lineTo(x + r * 0.45, y); g.moveTo(x, y - r * 0.45); g.lineTo(x, y + r * 0.45); g.stroke(); g.restore();
}
const INK = '#1a1a21';
function blob(g, x, y, rx, ry, fill, rot = 0, lw = 9) { g.save(); g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = lw; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); }
// Axolotl (eigene, einfache Zeichnung): rosa, Kiemenbüschel, Lächeln
function drawAxolotl(g, x, y, s, tf) {
  g.save(); g.translate(x, y); g.scale(s, s); const w = Math.sin(tf * 3) * 0.06;
  // Schwanz mit Saum
  g.save(); g.rotate(w); blob(g, -150, 40, 130, 42, '#ffc3d6', 0.15); g.restore();
  // Beine
  for (const [lx, ly] of [[-90, 95], [-20, 100], [70, 95], [120, 90]]) blob(g, lx, ly, 24, 34, '#ff9fbf', 0.3);
  blob(g, -20, 40, 120, 70, '#ffb3cc');                     // Körper
  // Kiemen (3 je Seite)
  for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const a = -1.2 + k * 0.45 + Math.sin(tf * 4 + k) * 0.06;
    g.save(); g.translate(110 + sd * 0, -20); g.rotate(sd < 0 ? Math.PI - a : a); blob(g, 70, 0, 52, 15, '#ff6f9c', 0, 8);
    for (let j = 0; j < 3; j++) blob(g, 40 + j * 22, -14, 9, 9, '#ff8fb3', 0, 6); g.restore(); }
  blob(g, 110, -10, 100, 82, '#ffb3cc');                    // Kopf
  blob(g, 70, -30, 15, 17, INK, 0, 4); blob(g, 150, -30, 15, 17, INK, 0, 4);
  g.fillStyle = '#fff'; g.beginPath(); g.arc(75, -36, 5, 0, 7); g.arc(155, -36, 5, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(110, 5, 40, 0.25, Math.PI - 0.25); g.stroke();
  blob(g, 55, 15, 14, 9, '#ff7fa6', 0, 0.01); blob(g, 165, 15, 14, 9, '#ff7fa6', 0, 0.01);
  g.restore();
}
// Leopardgecko (eigene, einfache Zeichnung): gelb mit Punkten, dicker Schwanz, große Augen
function drawGecko(g, x, y, s, tf) {
  g.save(); g.translate(x, y); g.scale(s, s); const w = Math.sin(tf * 2.4) * 0.05;
  g.save(); g.rotate(w); blob(g, 150, 50, 110, 46, '#f7d264', -0.15); for (const [sx, sy] of [[120, 40], [170, 55], [215, 62]]) blob(g, sx, sy, 10, 9, '#3a3330', 0, 4); g.restore();
  for (const [lx, ly] of [[-90, 92], [-20, 100], [60, 98], [110, 92]]) blob(g, lx, ly, 22, 32, '#f2c14e', -0.3);
  blob(g, 10, 40, 125, 62, '#f7d264');
  for (const [sx, sy] of [[-40, 20], [0, 45], [40, 15], [70, 45], [-70, 50], [20, 5]]) blob(g, sx, sy, 11, 10, '#3a3330', 0, 4);
  blob(g, -130, -5, 88, 70, '#f7d264');                     // Kopf (links, schaut nach links)
  for (const ex of [-170, -100]) { blob(g, ex, -25, 24, 26, '#2f2a28', 0, 5); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex - 6, -33, 7, 0, 7); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(-135, 10, 42, 0.3, Math.PI - 0.3); g.stroke();
  for (const [sx, sy] of [[-120, -55], [-150, -48]]) blob(g, sx, sy, 8, 7, '#3a3330', 0, 3);
  g.restore();
}
function drawPoll(g, s) {
  const k = easeOutBack(clamp01(s.pollIn)), tf = s.tf, T = s.pollT;
  const H = OUT_H, W2 = OUT_W / 2;
  // zwei Farbflächen schieben von links/rechts herein
  g.save(); g.fillStyle = '#4fc9bd'; g.fillRect(-W2 * (1 - k), 0, W2, H); g.fillStyle = '#ff9f43'; g.fillRect(W2 + W2 * (1 - k), 0, W2, H);
  g.fillStyle = INK; g.fillRect(W2 - 6, 0, 12, H); g.restore();
  const pa = s.pollA, pb = s.pollB;
  drawAxolotl(g, W2 * 0.5 - W2 * (1 - k) - 25, 930, 1.12 * (1 + 0.08 * pa), tf);
  drawGecko(g, W2 * 1.5 + W2 * (1 - k) + 30, 940, 1.08 * (1 + 0.08 * pb), tf);
  outlined(g, 'AXOLOTL', W2 * 0.5 - W2 * (1 - k), 1170, 76 * (1 + 0.1 * pa), '#ffffff', INK);
  outlined(g, 'LEOPARD-', W2 * 1.5 + W2 * (1 - k), 1150, 66 * (1 + 0.1 * pb), '#ffffff', INK); outlined(g, 'GECKO', W2 * 1.5 + W2 * (1 - k), 1225, 66 * (1 + 0.1 * pb), '#ffffff', INK);
  // Kopf: Frage
  const q = clamp01((T - 0.1) / 0.35), qs = 0.84 + 0.16 * easeOutBack(q);
  g.save(); g.globalAlpha = q; outlined(g, 'Welches Tier', OUT_W / 2, 260, 96 * qs, '#ffffff', INK); outlined(g, 'als nächstes?', OUT_W / 2, 375, 96 * qs, '#ffc531', INK); g.restore();
  // ODER in der Mitte
  const o = clamp01((T - 0.5) / 0.3); if (o > 0) { g.save(); g.globalAlpha = o; g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.arc(W2, 700, 78 * easeOutBack(o), 0, 7); g.fill(); g.stroke(); outlined(g, 'oder', W2, 700, 52, INK, '#ffffff'); g.restore(); }
  // Kommentar-Blase
  if (s.pollC > 0) { const c = easeOutBack(s.pollC), x = OUT_W / 2, y = 1560; g.save(); g.translate(x, y); g.scale(c, c);
    g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.roundRect(-380, -80, 760, 160, 50); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-60, 78); g.lineTo(-110, 150); g.lineTo(10, 78); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(-58, 66, 66, 14);
    g.font = '800 64px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText('Schreib es mir!', 0, 2); g.restore(); }
}
export function drawOverlay(g, s) {
  const tf = s.tf;
  if (s.poll) { drawPoll(g, s); }
  if (s.noLamp > 0) { const p = project([0.9, 3.05 + 0.4, -1.9]); if (p[2] < 1) { const r = 140 * easeOutBack(s.noLamp);
    g.save(); g.lineCap = 'round'; for (const [w, c] of [[44, INK], [26, '#ff4b4b']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(p[0] - r, p[1] - r); g.lineTo(p[0] + r, p[1] + r); g.moveTo(p[0] + r, p[1] - r); g.lineTo(p[0] - r, p[1] + r); g.stroke(); } g.restore(); } }
  if (s.noDeep > 0) { const p = project([0.55, 0.96, -3.77]); if (p[2] < 1) { const r = 150 * easeOutBack(s.noDeep);
    g.save(); g.lineCap = 'round'; for (const [w, c] of [[44, INK], [26, '#ff4b4b']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(p[0] - r, p[1] - r); g.lineTo(p[0] + r, p[1] + r); g.moveTo(p[0] + r, p[1] - r); g.lineTo(p[0] - r, p[1] + r); g.stroke(); } g.restore(); } }
  if (s.spray) { g.save(); for (let k = 0; k < 26; k++) { const u = ((tf * 0.8 + k * 0.137) % 1), x = 120 + ((k * 211) % 840), y = 120 + u * 1500; g.globalAlpha = Math.sin(u * Math.PI) * 0.9;
      g.fillStyle = '#bfe8ff'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y - 22); g.quadraticCurveTo(x + 14, y, x, y + 12); g.quadraticCurveTo(x - 14, y, x, y - 22); g.fill(); g.stroke(); } g.restore(); g.globalAlpha = 1; }
  if (s.zzz) { const p = project(headPos(s.a)); if (p[2] < 1) for (let k = 0; k < 3; k++) { const u = (tf * 0.5 + k / 3) % 1; g.globalAlpha = Math.sin(u * Math.PI); outlined(g, 'z', p[0] + 30 + u * 70, p[1] - 50 - u * 170, 54 + u * 36, '#ffffff', INK); } g.globalAlpha = 1; }
  if (s.title > 0) {
    const u = s.titleK ?? 1, k = 1 - 0.16 * Math.exp(-13 * u) * Math.cos(17 * u);
    g.save(); g.globalAlpha = s.title; g.translate(OUT_W / 2, 380); g.scale(k, k); g.translate(-OUT_W / 2, -380);
    outlined(g, 'Dein Salamander braucht', OUT_W / 2, 250, 64, '#ffffff', INK);
    outlined(g, 'KEINE', OUT_W / 2, 380, 160, '#ff4b4b', INK);
    outlined(g, 'Wärmelampe', OUT_W / 2, 520, 100, '#ffc531', INK);
    g.restore(); g.globalAlpha = 1;
  }
  s.labels.forEach(L => {
    const [x, y] = L.screen; g.globalAlpha = L.alpha ?? 1; const sc2 = L.scale ?? 1;
    outlined(g, L.text, x, y, 64 * sc2, L.color || '#ffc531', INK);
    if (L.sub) outlined(g, L.sub, x, y + 64 * sc2, 42 * sc2, L.color || '#ffc531', INK, 700);
    g.globalAlpha = 1;
  });
  if (s.endCard > 0) {
    g.globalAlpha = s.endCard; const k = 0.9 + 0.1 * s.endCard;
    [['Folg mir', '#ffffff'], ['für mehr', '#ffffff'], ['glitschige Bewohner', '#ffc531']].forEach(([txt, cc], i) => outlined(g, txt, OUT_W / 2, OUT_H * 0.11 + i * 112 * k, (i === 2 ? 80 : 100) * k, cc, INK));
    g.globalAlpha = 1;
    plusButton(g, OUT_W / 2, OUT_H * 0.11 + 3 * 112 + 30, clamp01((s.tf - toNew(END_T) - 0.28) / 0.45), s.tf);
  }
  if (s.sub) {   // Untertitel: subtiles Aufploppen (Nils 09.12.)
    const u = s.subU, sc3 = 1 - 0.16 * Math.exp(-13 * u) * Math.cos(17 * u), rot = 1.0 * Math.exp(-11 * u) * Math.sin(19 * u) * Math.PI / 180;
    g.save(); g.globalAlpha = Math.min(1, u / 0.07); g.translate(OUT_W / 2, OUT_H * 0.7); g.rotate(rot); g.scale(sc3, sc3);
    outlined(g, s.sub, 0, 0, 72, '#ffffff', INK); g.restore(); g.globalAlpha = 1;
  }
}

const out = document.createElement('canvas'); out.width = OUT_W; out.height = OUT_H;
const og = out.getContext('2d'); og.imageSmoothingEnabled = true; og.imageSmoothingQuality = 'high';
export function renderState(s, frame = 0, type = 'image/png', q) {
  apply(s); E.render(frame);
  og.drawImage(E.renderer.domElement, 0, 0, OUT_W, OUT_H);
  drawOverlay(og, s);
  return out.toDataURL(type, q);
}
const words = await (await fetch('words.json')).json();
const words2 = await (await fetch('words_cut.json')).json();
const KN = []; words.forEach((w, i) => { KN.push([words2[i][1], w[1]], [words2[i][2], w[2]]); });
KN.sort((a, b) => a[0] - b[0]);
const TAIL = DURATION - words[words.length - 1][2];
const NEW_DURATION = Math.round((words2[words2.length - 1][2] + TAIL) * 1000) / 1000;
export function toOld(t) {
  if (t <= KN[0][0]) return t * KN[0][1] / Math.max(1e-6, KN[0][0]);
  const last = KN[KN.length - 1]; if (t >= last[0]) return last[1] + (t - last[0]);
  let lo = 0, hi = KN.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (KN[m][0] <= t) lo = m; else hi = m; }
  const [a0, b0] = KN[lo], [a1, b1] = KN[hi]; return a1 > a0 ? b0 + (b1 - b0) * (t - a0) / (a1 - a0) : b0;
}
export function frameAt(t, frame, type = 'image/jpeg', q = 0.92) { return renderState(stateAt(toOld(t), baseState(), words), frame, type, q); }
function oldAt(t) { return renderState(stateAt(t, baseState(), words), 0, 'image/jpeg', 0.9); }
window.TD = { baseState, renderState, apply, O, E, frameAt, oldAt, DURATION: NEW_DURATION, OLD_DURATION: DURATION, toOld, stateAt, words, SHOTS, focusPos };
await document.fonts.load('800 80px Poppins'); await document.fonts.load('700 80px Poppins');
window.__ready = true;
