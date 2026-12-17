// Tier-Doku – neues Intro (Lootbox-Reveal) + Outro (rotes Telefon) – Test 17.12. (Nils: „Tiere retten“-Reihe)
// ?part=intro | outro   ·   Stills: TD.frameAt(t)
import * as THREE from 'three';
import { createEngine, OUT_W, OUT_H, lerp, smooth, clamp01, easeOutBack, mat, add as add0, group, canvasTex, rng } from './engine.js';
import { makeCarton, makeFerret, poseFerret, makeCornSnake, poseCornSnake } from './poll3d.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, rot, scl, opts);
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
const PI = Math.PI;
const P = new URLSearchParams(location.search);
const PART = P.get('part') || 'intro';
const QW = parseInt(P.get('w') || '0');
const SS = QW ? QW / OUT_W : parseFloat(P.get('ss') || '1');
const E = createEngine({ ss: SS, linePx: 5 });
const { scene, camera } = E;
const R = (t, a, b) => smooth((t - a) / (b - a));
const U = (t, a, b) => clamp01((t - a) / (b - a));
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const INK = '#1a1a21';
const amb = new THREE.AmbientLight('#ffffff', 0.6 * PI); scene.add(amb);
const hemi = new THREE.HemisphereLight('#ffffff', '#e8e4dc', 0.14 * PI); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff4e2', 0.4 * PI); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 10; sun.shadow.blurSamples = 12; sun.shadow.bias = -0.0006;
Object.assign(sun.shadow.camera, { left: -1.5, right: 1.5, top: 1.5, bottom: -1.5, near: 1, far: 40 });
scene.add(sun, sun.target);

// ======================================================================= INTRO
// Haustür bei Dämmerung, Karton mit Luftlöchern auf der Fußmatte (vom mysteriösen Unbekannten abgestellt)
const IN = {};
// Wortzeiten (intro_a startet bei A0, intro_b bei B0)
const A0 = 0.15, B0 = 3.8, BURST = 3.75, ROLL = [2.55, 3.75], INTRO_END = 5.5;
const WA = [['Ihr', 0, 0.151], ['habt', 0.174, 0.337], ['kommentiert.', 0.372, 0.964], ['Und', 1.068, 1.254], ['das', 1.312, 1.463], ['gerettete', 1.509, 1.939], ['Tier', 1.985, 2.194], ['ist …', 2.252, 2.786]].map(([w, a, b]) => [w, a + A0, b + A0]);
const WB = [['Ein', 0, 0.186], ['Frettchen!', 0.255, 1.022]].map(([w, a, b]) => [w, a + B0, b + B0]);
function buildIntro() {
  scene.background = new THREE.Color('#2c3150');
  // Veranda-Fliesen, Stufe, Hauswand, Tür, Lampe, Pflanze
  const tileT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8a8580'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = ['#b9b2a8', '#aaa398', '#c2bbb0'][(i + j * 2) % 3]; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } }, [6, 4]);
  add(scene, new THREE.PlaneGeometry(6, 4).rotateX(-PI / 2), mat('#ffffff', { map: tileT }), [0, 0, 0.6], [0, 0, 0], 1, { cast: false, group: 'tiles' });
  add(scene, boxB(6, 0.17, 1.2), mat('#9a948c'), [0, -0.17, 3.2], [0, 0, 0], 1, { cast: false, group: 'step' });
  const plT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e9dcc6'; g.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 500; i++) { g.fillStyle = r() < 0.5 ? 'rgba(180,160,130,0.12)' : 'rgba(255,255,255,0.25)'; g.fillRect(r() * w, r() * h, 3, 3); } }, [3, 2]);
  const wallM = mat('#ffffff', { map: plT });
  // Wand mit Türloch
  { const s = new THREE.Shape(); s.moveTo(-3, 0); s.lineTo(3, 0); s.lineTo(3, 3.2); s.lineTo(-3, 3.2); s.closePath(); const hp = new THREE.Path(); hp.moveTo(-0.5, 0); hp.lineTo(-0.5, 2.15); hp.lineTo(0.5, 2.15); hp.lineTo(0.5, 0); hp.closePath(); s.holes.push(hp);
    add(scene, new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false }), wallM, [0, 0, -1.4], [0, 0, 0], 1, { group: 'wall' }); }
  const doorT = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#2f6a5a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#24564a'; g.lineWidth = 8; g.strokeRect(16, 16, w - 32, 100); g.strokeRect(16, 136, w - 32, 104); g.fillStyle = '#ffd98a'; g.fillRect(40, 34, 48, 64); g.fillStyle = '#2f6a5a'; g.fillRect(62, 34, 4, 64); g.fillRect(40, 64, 48, 4); });
  IN.doorM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: doorT, emissive: '#ffffff', emissiveMap: canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffcf70'; g.fillRect(40, 34, 48, 64); }), emissiveIntensity: 0.9 });
  add(scene, boxB(0.98, 2.13, 0.05), IN.doorM, [0, 0.002, -1.32], [0, 0, 0], 1, { group: 'door' });
  add(scene, new THREE.SphereGeometry(0.03, 12, 8), mat('#d9b04a'), [0.38, 1.0, -1.28], [0, 0, 0], 1, { group: 'knob' });
  for (const [x, w, h] of [[-0.53, 0.08, 2.2], [0.53, 0.08, 2.2]]) add(scene, boxB(w, h, 0.08), mat('#f4efe6'), [x, 0, -1.11], [0, 0, 0], 1, { group: 'frame' });
  add(scene, boxB(1.14, 0.08, 0.08), mat('#f4efe6'), [0, 2.18, -1.11], [0, 0, 0], 1, { group: 'frame' });
  add(scene, boxB(1.3, 0.06, 0.4), mat('#a8a29a'), [0, 0, -0.95], [0, 0, 0], 1, { group: 'sill', cast: false });
  // Wandlampe (warm) + Hausnummer + Briefkasten
  IN.lampM = new THREE.MeshLambertMaterial({ color: '#fff0c0', emissive: '#ffcf70', emissiveIntensity: 1.0 });
  add(scene, boxB(0.16, 0.26, 0.12), mat('#2a2e34'), [0.85, 1.75, -1.05], [0, 0, 0], 1, { group: 'lamp' });
  add(scene, boxB(0.12, 0.2, 0.1), IN.lampM, [0.85, 1.78, -1.03], [0, 0, 0], 1, { group: 'lampG', cast: false });
  add(scene, boxB(0.24, 0.24, 0.02), mat('#ffffff', { map: canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#2a3a5a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.font = '800 40px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('7', w / 2, h / 2 + 2); }) }), [-0.85, 1.6, -1.09], [0, 0, 0], 1, { group: 'nr' });
  add(scene, boxB(0.32, 0.4, 0.14), mat('#c0392b'), [-0.9, 0.95, -1.03], [0, 0, 0], 1, { group: 'mail' });
  // Pflanzkübel links + rechts
  for (const [x, z, k] of [[-1.15, -0.75, 0], [1.2, -0.75, 1]]) { add(scene, new THREE.CylinderGeometry(0.22, 0.17, 0.42, 16).translate(0, 0.21, 0), mat('#3a3f48'), [x, 0, z], [0, 0, 0], 1, { group: 'kuebel' + k });
    for (let l = 0; l < 7; l++) { const a = l * 0.9; add(scene, new THREE.SphereGeometry(1, 12, 8), mat(['#4f8f4a', '#5f9f55'][l % 2]), [x + Math.cos(a) * 0.14, 0.6 + (l % 3) * 0.12, z + Math.sin(a) * 0.14], [0.3, a, 0.5], [0.2, 0.035, 0.12], { group: 'kl' + k }); } }
  // Fußmatte
  const matT = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#7a5a3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5a3e24'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#4a321c'; g.font = '800 34px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HALLO', w / 2, h / 2 + 2); });
  add(scene, boxB(0.9, 0.012, 0.55), [mat('#6a4a30'), mat('#6a4a30'), mat('#ffffff', { map: matT }), mat('#6a4a30'), mat('#6a4a30'), mat('#6a4a30')], [0, 0.003, -0.35], [0, 0, 0], 1, { group: 'mat', cast: false });
  // Karton mit Luftlöchern + Stülpdeckel
  const W = 0.44, D = 0.32, H = 0.26;
  IN.box = group(scene, [0, 0.016, -0.35]); IN.body = group(IN.box);
  const cb = mat('#c99a63'), cb2 = mat('#b5864f');
  add(IN.body, boxB(W, 0.008, D), cb2, [0, 0, 0], [0, 0, 0], 1, { group: 'box' });
  for (const s of [-1, 1]) { add(IN.body, boxB(W, H, 0.008), cb, [0, 0, s * (D / 2 - 0.004)], [0, 0, 0], 1, { group: 'box' }); add(IN.body, boxB(0.008, H, D - 0.016), cb, [s * (W / 2 - 0.004), 0, 0], [0, 0, 0], 1, { group: 'box' }); }
  // Aufschrift vorne
  add(IN.body, new THREE.PlaneGeometry(0.34, 0.064), new THREE.MeshLambertMaterial({ map: canvasTex(512, 96, (g, w, h) => { g.fillStyle = '#c99a63'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b8342a'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#b8342a'; g.font = '800 40px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('VORSICHT: LEBENDE TIERE', w / 2, h / 2 + 2); }), transparent: false }), [0, 0.07, D / 2 + 0.0045], [0, 0, 0], 1, { group: 'boxTxt', cast: false });
  // Luftlöcher: dunkel, leuchten beim Trommelwirbel
  IN.holeM = new THREE.MeshBasicMaterial({ color: '#2a1a0e' }); IN.holes = [];
  for (const [x, y] of [[-0.12, 0.17], [-0.04, 0.19], [0.04, 0.17], [0.12, 0.19]]) IN.holes.push(add(IN.body, new THREE.CircleGeometry(0.013, 16), IN.holeM, [x, y, D / 2 + 0.0045], [0, 0, 0], 1, { group: 'hole', cast: false }));
  for (const s of [-1, 1]) for (const [z, y] of [[-0.07, 0.17], [0.0, 0.19], [0.07, 0.17]]) IN.holes.push(add(IN.body, new THREE.CircleGeometry(0.013, 16), IN.holeM, [s * (W / 2 + 0.0005), y, z], [0, s * PI / 2, 0], 1, { group: 'hole', cast: false }));
  // Klebeband-Kreuz auf dem Deckel
  IN.lid = group(IN.box, [0, H - 0.03, 0]);
  add(IN.lid, boxB(W + 0.02, 0.006, D + 0.02), cb, [0, 0.042, 0], [0, 0, 0], 1, { group: 'lid' });
  for (const s of [-1, 1]) { add(IN.lid, boxB(W + 0.02, 0.048, 0.006), cb2, [0, 0, s * (D / 2 + 0.007)], [0, 0, 0], 1, { group: 'lid' }); add(IN.lid, boxB(0.006, 0.048, D + 0.008), cb2, [s * (W / 2 + 0.007), 0, 0], [0, 0, 0], 1, { group: 'lid' }); }
  add(IN.lid, boxB(0.06, 0.002, D + 0.022), mat('#e6d3a6'), [0, 0.048, 0], [0, 0, 0], 1, { group: 'tape', cast: false });
  // Lichtspalt zwischen Deckel und Karton
  IN.seamM = new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  IN.seam = add(IN.box, boxB(W + 0.03, 0.02, D + 0.03), IN.seamM, [0, H - 0.035, 0], [0, 0, 0], 1, { group: 'seam', cast: false, noPass: true });
  // Frettchen im Karton (steigt auf, Pfoten auf dem Rand)
  IN.fWrap = group(IN.box, [0, -0.2, 0.0]); IN.fer = makeFerret(); IN.fer.scale.setScalar(2.1); IN.fWrap.add(IN.fer);
  // Lichtstrahlen hinter dem Karton (additiv, drehen sich)
  const rayT = canvasTex(512, 512, (g, w, h) => { const c = w / 2; for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; g.fillStyle = i % 2 ? 'rgba(255,230,140,0.55)' : 'rgba(255,255,220,0.35)'; g.beginPath(); g.moveTo(c, c); g.arc(c, c, c, a, a + PI / 18); g.closePath(); g.fill(); }
    const gr = g.createRadialGradient(c, c, 0, c, c, c); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  IN.rayM = new THREE.MeshBasicMaterial({ map: rayT, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  IN.rays = add(scene, new THREE.PlaneGeometry(2.6, 2.6), IN.rayM, [0, 0.45, -0.75], [0, 0, 0], 1, { group: 'rays', cast: false, noPass: true });
  // Konfetti
  IN.conf = []; const r = rng(11), cols = ['#ff5a7a', '#ffd23a', '#4fc3f7', '#7ed957', '#b388ff', '#ff9f43', '#ffffff'];
  for (let k = 0; k < 140; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.018, 0.011), new THREE.MeshBasicMaterial({ color: cols[k % cols.length], side: THREE.DoubleSide }));
    m.userData = { v: [(r() - 0.5) * 1.6, 1.6 + r() * 1.6, (r() - 0.5) * 1.0 + 0.35], s: [r() * 9, r() * 9, r() * 9], o: [(r() - 0.5) * 0.3, 0.25, (r() - 0.5) * 0.2], d: r() * 0.08 }; m.userData.noPass = true; m.visible = false; scene.add(m); IN.conf.push(m); }
  // Funkeln (kleine Sterne)
  IN.spark = []; for (let k = 0; k < 16; k++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.012, 0), new THREE.MeshBasicMaterial({ color: '#fff6c0' })); m.userData.noPass = true; m.visible = false; scene.add(m); IN.spark.push(m); }
}
function applyIntro(t) {
  const roll = U(t, ROLL[0], BURST), pre = U(t, 0.3, ROLL[0]) * 0.35;   // Spannung: leicht → stark
  const a = t < BURST ? Math.max(pre, 0.35 + roll * 0.65) * (t > 0.3 ? 1 : 0) : 0;
  const f1 = Math.sin(t * 47), f2 = Math.sin(t * 61 + 1), f3 = Math.sin(t * 29 + 2);
  // Rappeln: kurze Stöße (stärker im Wirbel), Aufblähen
  const kick = t < ROLL[0] ? Math.max(0, Math.sin(t * 7.5)) ** 6 : 1;
  const sh = a * kick;
  const swell = t < BURST ? (0.02 + 0.08 * roll * roll) * (0.6 + 0.4 * Math.sin(t * 22)) * (t > 0.3 ? 1 : 0) : 0;
  IN.box.position.set(f1 * 0.008 * sh, 0.016 + Math.max(0, f2) * 0.01 * sh, -0.35 + f3 * 0.004 * sh);
  IN.box.rotation.set(f2 * 0.04 * sh, 0, f1 * 0.05 * sh);
  IN.body.scale.set(1 + swell, 1 + swell * 0.6, 1 + swell);
  // Deckel hüpft, dann fliegt er weg
  if (t < BURST) { IN.lid.position.set(0, 0.23 + Math.max(0, Math.sin(t * 31)) * 0.02 * sh + swell * 0.15, 0); IN.lid.rotation.set(f3 * 0.06 * sh, 0, f2 * 0.08 * sh); }
  else { const u = t - BURST; IN.lid.position.set(-0.35 * u, 0.23 + 3.2 * u - 2.5 * u * u, 0.35 * u); IN.lid.rotation.set(-5 * u, 0.6 * u, 7 * u); }
  IN.lid.visible = t < BURST + 0.9;
  const glow = t < BURST ? 0.15 * U(t, 1.0, ROLL[0]) + 0.85 * roll * roll : Math.max(0, 1 - (t - BURST) / 0.4);
  IN.holeM.color.set('#2a1a0e').lerp(new THREE.Color('#ffe9a0'), glow * (0.75 + 0.25 * Math.sin(t * 40)));
  IN.seamM.opacity = t < BURST ? glow * 0.8 : 0;
  // Frettchen
  const rise = t < BURST ? 0 : easeOutBack(clamp01((t - BURST - 0.05) / 0.45));
  IN.fWrap.visible = t >= BURST; IN.fWrap.position.y = -0.45 + 0.47 * rise;
  poseFerret(IN.fer, { tf: t, headY: Math.sin(t * 1.6) * 0.35 * clamp01(t - BURST - 0.6), headX: -0.1 + Math.sin(t * 2.3) * 0.06, headZ: Math.sin(t * 1.2) * 0.15, up: clamp01((t - BURST) * 2) * 0.6 });
  // Pfote winkt
  const wave = clamp01((t - BURST - 0.7) * 3); IN.fer.userData.arms[1].rotation.x = lerp(IN.fer.userData.arms[1].rotation.x, -2.4 + Math.sin(t * 12) * 0.35, wave);
  // Drehen wie eine Vitrine (pendelt ±35°)
  if (t >= BURST) IN.box.rotation.y = Math.sin((t - BURST - 0.5) * 1.3) * 0.6 * clamp01((t - BURST - 0.5) * 2);
  // Strahlen + Konfetti + Funkeln
  IN.rays.visible = t >= BURST; IN.rayM.opacity = 0.9 * clamp01((t - BURST) / 0.2); IN.rays.rotation.z = t * 0.5; IN.rays.scale.setScalar(0.6 + 0.4 * easeOutBack(clamp01((t - BURST) / 0.4)));
  IN.conf.forEach((m, k) => { const u = t - BURST - m.userData.d; m.visible = u > 0 && u < 2.5; if (!m.visible) return; const [vx, vy, vz] = m.userData.v, [ox, oy, oz] = m.userData.o; const drag = 1 - Math.exp(-u * 2.2);
    m.position.set(ox + vx * drag / 2.2, 0.27 + oy + vy * drag / 2.2 - 0.55 * u * u + 0.0, -0.35 + oz + vz * drag / 2.2); const [a1, a2, a3] = m.userData.s; m.rotation.set(a1 * u + k, a2 * u, a3 * u); });
  IN.spark.forEach((m, k) => { const u = t - BURST - 0.3 - k * 0.07; m.visible = u > 0; if (!m.visible) return; const ph = (u * 1.3) % 1, a = k * 2.4; m.position.set(Math.cos(a) * (0.22 + 0.05 * (k % 3)), 0.35 + Math.sin(a) * 0.18, -0.25); m.scale.setScalar(Math.sin(ph * PI) * 1.2 + 0.001); m.rotation.y = u * 3; });
  // Kamera: langsame Fahrt auf den Karton, Wackeln im Wirbel, nach dem Knall leicht zurück + höher
  const push = smooth(U(t, 0, BURST));
  let cp = [lerp(0.25, 0.08, push), lerp(0.95, 0.62, push), lerp(1.85, 0.95, push)], ct = [0, lerp(0.2, 0.17, push), -0.35];
  if (t >= BURST) { const b = smooth(U(t, BURST, BURST + 0.6)); cp = [lerp(0.08, 0.0, b), lerp(0.62, 0.55, b), lerp(0.95, 1.15, b)]; ct = [0, lerp(0.17, 0.33, b), -0.35]; }
  const cs = sh * 0.004 + (t >= BURST && t < BURST + 0.25 ? (1 - (t - BURST) / 0.25) * 0.02 : 0);
  cp = [cp[0] + Math.sin(t * 53) * cs, cp[1] + Math.sin(t * 41) * cs, cp[2]];
  camera.fov = 40; camera.near = 0.02; camera.far = 60; camera.position.set(...cp); camera.updateProjectionMatrix(); camera.lookAt(...ct);
  sun.position.set(2, 4, 3); sun.target.position.set(0, 0, -0.35); sun.intensity = 0.22 * PI; sun.color.set('#ffd9a8');
  amb.intensity = 0.62 * PI;
  const Gr = E.post.uniforms.grade.value, GA = E.post.uniforms.gradeAdd.value;
  const fl = t >= BURST ? Math.max(0, 1 - (t - BURST) / 0.25) : 0;
  Gr.set(0.92 + 0.1 * roll, 0.9 + 0.08 * roll, 0.98); GA.set(0.02 + fl * 0.8, 0.01 + fl * 0.8, 0.02 + fl * 0.75);
}
// Kommentare (PLATZHALTER – fürs echte Video die echten Top-Kommentare einsetzen)
const COMMENTS = [['lena_tierlieb', 'FRETTCHEN!! Bitte rettet es', 412], ['maxi.08', 'Frettchen, die sind so süß', 287], ['jonas_k', 'Team Frettchen, ganz klar', 198]];
function heart(g, x, y, s, c) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = c; g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(-12, -4, -6, -14, 0, -6); g.bezierCurveTo(6, -14, 12, -4, 0, 6); g.fill(); g.restore(); }
function drawIntro(g, t) {
  // Kommentar-Karten ploppen oben auf (während „Ihr habt kommentiert …“)
  if (t < BURST) COMMENTS.forEach(([n, txt, lk], k) => { const ta = 0.35 + k * 0.42; const u = clamp01((t - ta) / 0.3); if (u <= 0) return; const out = clamp01((t - (BURST - 0.25)) / 0.2);
    const s = (0.84 + 0.16 * easeOutBack(u)) * (1 - out * 0.3), y = 190 + k * 150, x = OUT_W / 2 + (k - 1) * 26;
    g.save(); g.globalAlpha = Math.min(1, u / 0.25) * (1 - out); g.translate(x, y); g.scale(s, s); g.rotate((k - 1) * -0.015);
    g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(-440, -58, 880, 116, 30); g.fill(); g.stroke();
    g.fillStyle = ['#ff8fab', '#7fc4ee', '#a6e06a'][k]; g.beginPath(); g.arc(-375, 0, 36, 0, 7); g.fill(); g.lineWidth = 5; g.stroke();
    g.fillStyle = '#ffffff'; g.font = '800 34px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n[0].toUpperCase(), -375, 2);
    g.textAlign = 'left'; g.fillStyle = '#8a8a96'; g.font = '700 27px Poppins'; g.fillText('@' + n, -320, -22);
    g.fillStyle = INK; g.font = '800 36px Poppins'; g.fillText(txt, -320, 20);
    heart(g, 365, -12, 2.0, '#fe2c55'); g.fillStyle = '#8a8a96'; g.font = '700 24px Poppins'; g.textAlign = 'center'; g.fillText(String(lk + Math.round(Math.max(0, t - ta) * 40)), 365, 32);
    g.restore(); });
  // Name des Tiers: groß, golden, federt rein, Glanz läuft durch, Sterne
  if (t >= BURST + 0.1) { const u = t - BURST - 0.1, k = easeOutBack(clamp01(u / 0.4)), y = 330;
    g.save(); g.translate(OUT_W / 2, y); g.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k); g.rotate(Math.sin(u * 3) * 0.02);
    g.font = '800 150px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = 34; g.strokeStyle = INK; g.strokeText('FRETTCHEN', 0, 0);
    const gr = g.createLinearGradient(0, -70, 0, 70); gr.addColorStop(0, '#fff3a0'); gr.addColorStop(0.5, '#ffc531'); gr.addColorStop(1, '#ff9a1f'); g.fillStyle = gr; g.fillText('FRETTCHEN', 0, 0);
    // Glanz-Streifen
    g.save(); g.globalCompositeOperation = 'source-atop'; const sx = -700 + ((u * 900) % 1600); const sg = g.createLinearGradient(sx - 60, 0, sx + 60, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.85)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sg; g.fillRect(-700, -90, 1400, 180); g.restore();
    g.restore();
    const b = easeOutBack(clamp01((u - 0.25) / 0.35));
    if (b > 0) { g.save(); g.translate(OUT_W / 2, y - 125); g.scale(b, b); g.fillStyle = '#7ed957'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.roundRect(-190, -40, 380, 80, 40); g.fill(); g.stroke();
      g.fillStyle = '#ffffff'; g.font = '800 46px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = INK; g.strokeText('GERETTET!', 0, 3); g.fillText('GERETTET!', 0, 3); g.restore(); }
    for (let i = 0; i < 3; i++) { const sk = easeOutBack(clamp01((u - 0.35 - i * 0.12) / 0.3)); if (sk <= 0) continue; star(g, OUT_W / 2 + (i - 1) * 110, y + 120, 34 * sk, u * 2 + i); } }
  // Untertitel (ein Wort, unteres Drittel) – nicht während der Name groß steht
  const W = t < B0 ? WA : WB; let w = '', wt = 0;
  for (let i = 0; i < W.length; i++) { const [x, a, b] = W[i], nx = W[i + 1]; const end = nx ? Math.min(nx[1], Math.max(b, a + 0.2) + 0.08) : b + 0.35; if (t >= a - 0.02 && t < end) { w = x.replace(/[.,!?]/g, ''); wt = a; } }
  if (w && t < BURST) sub(g, w, t - wt);
}
function star(g, x, y, r, rot) { g.save(); g.translate(x, y); g.rotate(Math.sin(rot) * 0.2); g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, a = -PI / 2 + i * PI / 5; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fillStyle = '#ffd23a'; g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = 'round'; g.fill(); g.stroke(); g.restore(); }
function outlined(g, text, x, y, size, fill, stroke = INK, weight = 800) { g.font = `${weight} ${size}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * 0.22; g.strokeStyle = stroke; g.strokeText(text, x, y); g.fillStyle = fill; g.fillText(text, x, y); }
function sub(g, w, u) { const sc = 1 - 0.16 * Math.exp(-13 * u) * Math.cos(17 * u), rot = 1.0 * Math.exp(-11 * u) * Math.sin(19 * u) * PI / 180;
  g.save(); g.globalAlpha = Math.min(1, u / 0.07); g.translate(OUT_W / 2, OUT_H * 0.72); g.rotate(rot); g.scale(sc, sc); outlined(g, w, 0, 0, 72, '#ffffff'); g.restore(); g.globalAlpha = 1; }

// ======================================================================= OUTRO
// Schreibtisch am Abend, rotes Wählscheiben-Telefon klingelt, wird abgenommen, Sprechblase mit den zwei Tieren
const OU = {};
const V0 = 0.55;   // Stimme startet
const WO = [['Das', 0, 0.174], ['Telefon', 0.221, 0.569], ['klingelt', 0.615, 0.906], ['erneut.', 0.952, 1.37], ['Du', 1.591, 1.73], ['kannst', 1.788, 2.043], ['nur', 2.101, 2.299], ['ein', 2.345, 2.426], ['Tier', 2.473, 2.67], ['retten.', 2.717, 3.065], ['Frettchen', 3.216, 3.657], ['oder', 3.738, 3.959], ['Kornnatter?', 4.017, 4.621], ['Welches', 4.807, 5.108], ['rettest', 5.155, 5.422], ['du?', 5.445, 5.724], ['Schreib', 5.828, 6.084], ['es', 6.13, 6.188], ['in', 6.235, 6.281], ['die', 6.316, 6.397], ['Kommentare!', 6.432, 7.291]].map(([w, a, b]) => [w, a + V0, b + V0]);
const RINGS = [[0.0, 0.55], [0.8, 1.35], [1.6, 2.0]];
const PICK = 2.05, BUB = 2.35, OPT_A = WO[10][1], OPT_B = WO[12][1], OUTRO_END = WO[WO.length - 1][2] + 0.3;
function buildOutro() {
  scene.background = new THREE.Color('#1e2440');
  // Raum: Tapete, Fenster mit Nacht-Stadt, Vorhänge, Schreibtisch, Lampe
  const wpT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#2f4a48'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.beginPath(); g.ellipse(16 + i * 32 + (j % 2) * 16, 16 + j * 32, 6, 10, 0, 0, 7); g.fill(); } }, [5, 3]);
  { const s = new THREE.Shape(); s.moveTo(-3, -1); s.lineTo(3, -1); s.lineTo(3, 2.6); s.lineTo(-3, 2.6); s.closePath(); const hp = new THREE.Path(); hp.moveTo(0.55, 0.25); hp.lineTo(0.55, 1.55); hp.lineTo(1.65, 1.55); hp.lineTo(1.65, 0.25); hp.closePath(); s.holes.push(hp);
    add(scene, new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false }), mat('#ffffff', { map: wpT }), [0, 0, -1.2], [0, 0, 0], 1, { group: 'wall' }); }
  // Nacht-Stadt hinter dem Fenster
  const cityT = canvasTex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#141a38'); gr.addColorStop(1, '#3a3a6a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rng(3);
    g.fillStyle = '#f4f0d8'; g.beginPath(); g.arc(400, 50, 22, 0, 7); g.fill(); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(r() * w, r() * h * 0.4, 2, 2); }
    let x = 0; while (x < w) { const bw = 30 + r() * 50, bh = 60 + r() * 140; g.fillStyle = ['#0f1428', '#161c36', '#1b2140'][Math.floor(r() * 3)]; g.fillRect(x, h - bh, bw, bh); for (let yy = h - bh + 8; yy < h - 6; yy += 14) for (let xx = x + 5; xx < x + bw - 6; xx += 11) if (r() < 0.35) { g.fillStyle = '#ffd27a'; g.fillRect(xx, yy, 5, 7); } x += bw + 2; } });
  add(scene, new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshBasicMaterial({ map: cityT }), [1.1, 0.9, -3.0], [0, 0, 0], 1, { group: 'city', cast: false });
  for (const [x, w] of [[0.55, 0.05], [1.65, 0.05]]) add(scene, boxB(w, 1.3, 0.06), mat('#e9e6e0'), [x, 0.25, -1.02], [0, 0, 0], 1, { group: 'winF' });
  for (const y of [0.25, 0.88, 1.52]) add(scene, boxB(1.15, 0.05, 0.06), mat('#e9e6e0'), [1.1, y, -1.02], [0, 0, 0], 1, { group: 'winF' });
  add(scene, boxB(0.05, 1.3, 0.05), mat('#e9e6e0'), [1.1, 0.25, -1.02], [0, 0, 0], 1, { group: 'winF' });
  for (const x of [0.42, 1.78]) add(scene, boxB(0.24, 1.9, 0.06), mat('#8a3a3a'), [x, -0.15, -0.94], [0, 0, 0], 1, { group: 'curt' + x });
  // Bild links an der Wand
  add(scene, boxB(0.5, 0.62, 0.03), mat('#3a2a1e'), [-0.9, 0.7, -0.99], [0, 0, 0], 1, { group: 'pic' });
  add(scene, boxB(0.42, 0.54, 0.01), new THREE.MeshLambertMaterial({ map: canvasTex(128, 160, (g, w, h) => { g.fillStyle = '#e9dcc6'; g.fillRect(0, 0, w, h); g.fillStyle = '#c98a4e'; g.beginPath(); g.ellipse(64, 95, 34, 22, 0, 0, 7); g.fill(); g.beginPath(); g.arc(64, 62, 20, 0, 7); g.fill(); g.fillStyle = '#c98a4e'; g.beginPath(); g.ellipse(50, 44, 7, 12, -0.3, 0, 7); g.ellipse(78, 44, 7, 12, 0.3, 0, 7); g.fill(); g.fillStyle = '#1a1a21'; g.fillRect(56, 58, 4, 4); g.fillRect(68, 58, 4, 4); }) }), [-0.9, 0.74, -0.97], [0, 0, 0], 1, { group: 'picI', cast: false });
  // Schreibtisch
  const woodT = canvasTex(256, 128, (g, w, h) => { for (let i = 0; i < 6; i++) { g.fillStyle = ['#7a4e30', '#6e4428', '#845636'][i % 3]; g.fillRect(0, i * h / 6, w, h / 6); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, i * h / 6, w, 2); } }, [2, 1]);
  add(scene, boxB(2.6, 0.05, 1.2), mat('#ffffff', { map: woodT }), [0, -0.05, -0.35], [0, 0, 0], 1, { group: 'desk' });
  add(scene, boxB(2.6, 0.9, 0.05), mat('#5a3a24'), [0, -0.95, 0.23], [0, 0, 0], 1, { group: 'deskF', cast: false });
  // Schreibtischlampe rechts
  OU.lampM = new THREE.MeshLambertMaterial({ color: '#fff0c0', emissive: '#ffcf70', emissiveIntensity: 1.0 });
  { const L = group(scene, [0.62, 0, -0.62]); add(L, new THREE.CylinderGeometry(0.08, 0.09, 0.02, 20).translate(0, 0.01, 0), mat('#2a3a30'), [0, 0, 0], [0, 0, 0], 1, { group: 'dl' });
    add(L, new THREE.CylinderGeometry(0.008, 0.008, 0.42, 8).translate(0, 0.21, 0), mat('#2a3a30'), [0, 0.02, 0], [0, 0, -0.25], 1, { group: 'dl' });
    add(L, new THREE.ConeGeometry(0.09, 0.11, 20, 1, true).translate(0, -0.055, 0), new THREE.MeshLambertMaterial({ color: '#2f6a4a', side: THREE.DoubleSide }), [-0.1, 0.43, 0], [0, 0, 0.6], 1, { group: 'dlS' });
    add(L, new THREE.SphereGeometry(0.03, 12, 8), OU.lampM, [-0.13, 0.38, 0], [0, 0, 0], 1, { group: 'dlB', cast: false }); }
  // Notizblock + Stift + Tasse
  add(scene, boxB(0.2, 0.012, 0.26), mat('#f2e8c8'), [-0.5, 0.0, -0.3], [0, 0.25, 0], 1, { group: 'note' });
  add(scene, new THREE.CylinderGeometry(0.005, 0.005, 0.17, 8).rotateZ(PI / 2), mat('#3a6aa8'), [-0.45, 0.018, -0.22], [0, 0.6, 0], 1, { group: 'pen' });
  add(scene, new THREE.CylinderGeometry(0.045, 0.04, 0.1, 18).translate(0, 0.05, 0), mat('#e9e6e0'), [-0.62, 0.0, -0.62], [0, 0, 0], 1, { group: 'mug' });
  add(scene, new THREE.TorusGeometry(0.03, 0.008, 8, 14), mat('#e9e6e0'), [-0.575, 0.055, -0.62], [0, 0, PI / 2], 1, { group: 'mug' });
  // ---------- rotes Wählscheiben-Telefon ----------
  const red = mat('#e0342c'), red2 = mat('#c22a24'), cream = mat('#f4ead2'), metal = mat('#c9ccd2'), black = mat('#1a1a21');
  OU.phone = group(scene, [0, 0.0, -0.3]); OU.base = group(OU.phone);
  add(OU.base, new THREE.CylinderGeometry(0.155, 0.165, 0.025, 40).translate(0, 0.0125, 0), red2, [0, 0, 0], [0, 0, 0], 1, { group: 'phoneB' });
  add(OU.base, new THREE.SphereGeometry(1, 40, 20, 0, PI * 2, 0, PI / 2), red, [0, 0.02, 0], [0, 0, 0], [0.15, 0.12, 0.14], { group: 'phone' });
  // Wählscheibe auf der schrägen Front (Elevation 38°)
  { const e = 0.66, py = 0.02 + 0.12 * Math.sin(e), pz = 0.14 * Math.cos(e);
  OU.dial = group(OU.base, [0, py + 0.004, pz + 0.006], [-(PI / 2 - e) - 0.12, 0, 0]);
  add(OU.dial, new THREE.CylinderGeometry(0.066, 0.068, 0.014, 40).rotateX(PI / 2), cream, [0, 0, 0.0], [0, 0, 0], 1, { group: 'dialBase' });
  OU.dialRot = group(OU.dial, [0, 0, 0.008]);
  { const ds = new THREE.Shape(); ds.absarc(0, 0, 0.062, 0, PI * 2, false); const ih = new THREE.Path(); ih.absarc(0, 0, 0.026, 0, PI * 2, true); ds.holes.push(ih); for (let i = 0; i < 10; i++) { const a = PI / 2 + 0.45 + i * 0.47; const h = new THREE.Path(); h.absarc(Math.cos(a) * 0.044, Math.sin(a) * 0.044, 0.0105, 0, PI * 2, true); ds.holes.push(h); }
    add(OU.dialRot, new THREE.ExtrudeGeometry(ds, { depth: 0.005, bevelEnabled: false, curveSegments: 20 }), mat('#f0efe8'), [0, 0, 0], [0, 0, 0], 1, { group: 'dialRing' });
    add(OU.dial, new THREE.CylinderGeometry(0.024, 0.024, 0.012, 28).rotateX(PI / 2), mat('#ffffff', { map: canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#fff8e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#c22a24'; g.font = '800 15px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SOS', w / 2, h / 2 - 8); g.font = '700 11px Poppins'; g.fillText('TIERE', w / 2, h / 2 + 9); }) }), [0, 0, 0.012], [0, 0, 0], 1, { group: 'dialC' });
    for (let i = 0; i < 10; i++) { const a = PI / 2 + 0.45 + i * 0.47; add(OU.dial, new THREE.CircleGeometry(0.004, 10), black, [Math.cos(a) * 0.044, Math.sin(a) * 0.044, 0.0075], [0, 0, 0], 1, { group: 'dialN', cast: false, noPass: true }); }
    add(OU.dial, boxB(0.006, 0.02, 0.01), metal, [0.05, -0.042, 0.012], [0, 0, 0.7], 1, { group: 'dialStop' }); } }
  // Gabel (zwei Zinken) oben
  for (const s of [-1, 1]) add(OU.base, boxB(0.03, 0.05, 0.04), red2, [s * 0.1, 0.1, -0.04], [0, 0, 0], 1, { group: 'fork' + s });
  // Hörer
  OU.hand = group(OU.phone, [0, 0.172, -0.04]); OU.handIn = group(OU.hand);
  add(OU.handIn, new THREE.CylinderGeometry(0.02, 0.02, 0.2, 14).rotateZ(PI / 2), red, [0, 0.01, 0], [0, 0, 0], 1, { group: 'hand' });
  for (const s of [-1, 1]) { add(OU.handIn, new THREE.CylinderGeometry(0.042, 0.032, 0.045, 20), red, [s * 0.115, -0.005, 0], [0, 0, 0], 1, { group: 'hand' }); add(OU.handIn, new THREE.CylinderGeometry(0.03, 0.03, 0.004, 20), red2, [s * 0.115, -0.029, 0], [0, 0, 0], 1, { group: 'handC', cast: false }); }
  // Spiralkabel (wird jedes Bild neu gebogen)
  OU.cordM = red2; OU.cord = new THREE.Mesh(new THREE.BufferGeometry(), red2); OU.cord.castShadow = true; OU.cord.userData.lineGroup = 'cord'; scene.add(OU.cord);
  // ---------- Sprechblase (3D, weiß, Kontur) mit zwei Feldern + Tieren ----------
  OU.bub = group(scene, [0, 0.52, -0.35]);
  { const w = 0.62, h = 0.5, r = 0.08; const s = new THREE.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r);
    s.lineTo(w / 2 + 0.12, h / 2 + 0.06); s.lineTo(w / 2 - 0.12, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    add(OU.bub, new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3 }), new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide }), [0, 0, -0.02], [0, 0, 0], [-1, 1, 1], { group: 'bub', cast: false });
    const gridT = (col) => canvasTex(128, 128, (g, W, H) => { g.fillStyle = col; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, H); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(W, i * 32); g.stroke(); } });
    OU.panels = [['#7fc4ee', -1], ['#f4b6cc', 1]].map(([c, sx]) => add(OU.bub, new THREE.PlaneGeometry(0.27, 0.3), mat('#ffffff', { map: gridT(c) }), [sx * 0.15, -0.06, 0.008], [0, 0, 0], 1, { group: 'panel' + sx, cast: false })); }
  // Tiere: Frettchen im Mini-Karton links, Kornnatter rechts
  OU.cartA = makeCarton(OU.bub, [-0.15, -0.205, 0.03]); OU.cartA.scale.setScalar(0.8);
  OU.fWrap = group(OU.cartA); OU.fer = makeFerret(); OU.fWrap.add(OU.fer);
  OU.sWrap = group(OU.bub, [0.15, -0.205, 0.04], [0, 1.256 + 0.2, 0]); OU.snake = makeCornSnake(); OU.sWrap.add(OU.snake); OU.sWrap.scale.setScalar(0.75);
}
function cordGeo(a, b, t) {   // Spiralkabel von a nach b
  const pts = []; const n = 160, A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(); const up = new THREE.Vector3(0, 1, 0), sag = Math.max(0, 0.25 - L * 0.4);
  const dn = d.clone().normalize(), s1 = new THREE.Vector3().crossVectors(dn, up).normalize(); if (s1.lengthSq() < 0.01) s1.set(1, 0, 0); const s2 = new THREE.Vector3().crossVectors(s1, dn).normalize();
  const turns = 22; for (let i = 0; i <= n; i++) { const u = i / n, p = A.clone().addScaledVector(d, u); p.y -= Math.sin(u * PI) * sag; const ang = u * turns * PI * 2; p.addScaledVector(s1, Math.cos(ang) * 0.009).addScaledVector(s2, Math.sin(ang) * 0.009); pts.push(p); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.0032, 6, false);
}
function applyOutro(t) {
  const ringOn = RINGS.find(([a, b]) => t >= a && t < b) ? 1 : 0;
  const r = ringOn * (0.6 + 0.4 * Math.abs(Math.sin(t * 6)));
  // Vibrieren
  OU.phone.position.set(Math.sin(t * 90) * 0.004 * r, Math.abs(Math.sin(t * 70)) * 0.004 * r, -0.3 + Math.sin(t * 77) * 0.003 * r); OU.phone.rotation.set(0, Math.sin(t * 83) * 0.03 * r, Math.sin(t * 97) * 0.025 * r);
  // Hörer hüpft beim Klingeln, wird bei PICK abgenommen (nach oben rechts aus dem Bild)
  const pk = smooth(U(t, PICK, PICK + 0.45));
  OU.hand.position.set(-pk * 0.5, 0.172 + Math.abs(Math.sin(t * 55)) * 0.012 * r + pk * 0.85, -0.04 - pk * 0.35);
  OU.hand.rotation.set(-pk * 0.4, 0, Math.sin(t * 60) * 0.05 * r - pk * 0.9);
  OU.dialRot.rotation.z = 0;
  // Kabel: von der Telefon-Rückseite links zum Hörer-Ende links
  OU.phone.updateMatrixWorld(true); OU.handIn.updateMatrixWorld(true);
  const a = new THREE.Vector3(-0.13, 0.04, -0.09).applyMatrix4(OU.phone.matrixWorld), b = new THREE.Vector3(-0.115, -0.02, 0).applyMatrix4(OU.handIn.matrixWorld);
  OU.cord.geometry.dispose(); OU.cord.geometry = cordGeo([a.x, a.y, a.z], [b.x, b.y, b.z], t);
  // Sprechblase wächst aus der Richtung des Hörers
  const bk = easeOutBack(clamp01((t - BUB) / 0.45));
  OU.bub.visible = t >= BUB; OU.bub.scale.setScalar(Math.max(0.001, bk)); OU.bub.position.set(0.02 - (1 - bk) * 0.2, 0.52 + (1 - bk) * 0.15, -0.35);
  const pa = easeOutBack(clamp01((t - OPT_A + 0.05) / 0.35)), pb = easeOutBack(clamp01((t - OPT_B + 0.05) / 0.35));
  OU.cartA.visible = pa > 0.01; OU.cartA.scale.setScalar(0.8 * Math.max(0.001, pa)); OU.fWrap.position.set(0, -0.12 + 0.12 * pa, -0.005);
  OU.cartA.userData.flaps.forEach((f, k) => { f.rotation.x = -(1.9 + 0.08 * Math.sin(t * 2 + k)) * clamp01((t - OPT_A) / 0.25); });
  poseFerret(OU.fer, { tf: t, headY: Math.sin(t * 1.4) * 0.4, headX: -0.08 + Math.sin(t * 2.2) * 0.07, headZ: Math.sin(t * 1.0) * 0.14, up: UD(t, OPT_A, OPT_A + 0.15, OPT_A + 0.6, OPT_A + 0.8) });
  OU.sWrap.visible = pb > 0.01; OU.sWrap.scale.setScalar(0.75 * Math.max(0.001, pb));
  poseCornSnake(OU.snake, { tf: t, up: Math.max(UD(t, OPT_B, OPT_B + 0.15, OPT_B + 0.6, OPT_B + 0.8), 0.3) });
  // Kamera: nah aufs klingelnde Telefon, dann zurück/hoch für die Sprechblase
  const zo = smooth(U(t, PICK - 0.1, BUB + 0.5));
  const cp = [lerp(0.1, 0.0, zo) + Math.sin(t * 0.7) * 0.01, lerp(0.42, 0.55, zo), lerp(0.62, 1.25, zo)], ct = [0, lerp(0.1, 0.36, zo), lerp(-0.3, -0.33, zo)];
  const cs = r * 0.0025; camera.fov = 42; camera.near = 0.02; camera.far = 60; camera.position.set(cp[0] + Math.sin(t * 50) * cs, cp[1] + Math.sin(t * 43) * cs, cp[2]); camera.updateProjectionMatrix(); camera.lookAt(...ct);
  sun.position.set(-1.5, 3, 2.5); sun.target.position.set(0, 0, -0.3); sun.intensity = 0.26 * PI; sun.color.set('#ffd9a8');
  amb.intensity = 0.58 * PI;
  const Gr = E.post.uniforms.grade.value, GA = E.post.uniforms.gradeAdd.value; Gr.set(0.95, 0.93, 1.0); GA.set(0.01, 0.0, 0.02);
}
function drawOutro(g, t) {
  // Klingel-Striche am Telefon
  if (RINGS.find(([a, b]) => t >= a && t < b)) { const p = new THREE.Vector3(0, 0.22, -0.3).project(camera); const x = (p.x * 0.5 + 0.5) * OUT_W, y = (1 - (p.y * 0.5 + 0.5)) * OUT_H;
    g.save(); g.strokeStyle = INK; g.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const ph = (t * 3 + i * 0.33) % 1; g.globalAlpha = 1 - ph; g.lineWidth = 12; g.beginPath(); g.arc(x, y, 150 + ph * 120 + i * 0, s > 0 ? -0.5 : PI - 0.5 + 0.0, s > 0 ? 0.5 : PI + 0.5); g.stroke(); g.strokeStyle = '#ffd23a'; g.lineWidth = 6; g.stroke(); g.strokeStyle = INK; } g.restore();
    const k = 1 + 0.06 * Math.sin(t * 30); g.save(); g.translate(OUT_W / 2, 330); g.scale(k, k); g.rotate(Math.sin(t * 25) * 0.04); outlined(g, 'RING RING!', 0, 0, 110, '#ff4b4b'); g.restore(); }
  // Text in/um die Sprechblase
  const proj = v => { const p = new THREE.Vector3(...v).project(camera); return [(p.x * 0.5 + 0.5) * OUT_W, (1 - (p.y * 0.5 + 0.5)) * OUT_H]; };
  if (t >= BUB) { const bk = clamp01((t - BUB - 0.1) / 0.3); const [x, y] = proj([0.0, 0.52 + 0.19, -0.33]);
    g.save(); g.globalAlpha = bk; outlined(g, 'Nur EIN Tier', x, y - 30, 64 * (0.84 + 0.16 * easeOutBack(bk)), '#ffffff'); outlined(g, 'kann gerettet werden!', x, y + 40, 50 * (0.84 + 0.16 * easeOutBack(bk)), '#ffc531'); g.restore();
    for (const [nm, tt, xx] of [['FRETTCHEN', OPT_A, -0.15], ['KORNNATTER', OPT_B, 0.15]]) { const k = easeOutBack(clamp01((t - tt) / 0.3)); if (k <= 0) continue; const [nx, ny] = proj([xx, 0.52 + 0.075, -0.32]);
      g.save(); g.translate(nx, ny); g.scale(k, k); outlined(g, nm, 0, 0, nm.length > 9 ? 50 : 56, '#ffffff'); g.restore(); }
    const ok = easeOutBack(clamp01((t - WO[11][1]) / 0.3)); if (ok > 0) { const [ox, oy] = proj([0, 0.52 - 0.06, -0.3]); g.save(); g.translate(ox, oy); g.scale(ok, ok); g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.fill(); g.stroke(); outlined(g, 'oder', 0, 2, 40, INK, '#ffffff'); g.restore(); }
    const ck = easeOutBack(clamp01((t - WO[16][1]) / 0.35)); if (ck > 0) { const y2 = OUT_H * 0.86, k = ck * (1 + 0.04 * Math.sin(t * 8)); g.save(); g.translate(OUT_W / 2, y2); g.scale(k, k); g.fillStyle = '#fe2c55'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.roundRect(-400, -70, 800, 140, 70); g.fill(); g.stroke();
      outlined(g, 'Welches rettest du?', 0, 2, 64, '#ffffff'); g.restore(); } }
  let w = '', wt = 0; for (let i = 0; i < WO.length; i++) { const [x, a, b] = WO[i], nx = WO[i + 1]; const end = nx ? Math.min(nx[1], Math.max(b, a + 0.2) + 0.08) : b + 0.3; if (t >= a - 0.02 && t < end) { w = x.replace(/[.,!?]/g, ''); wt = a; } }
  if (w && t < WO[16][1]) sub(g, w, t - wt);
}

// ======================================================================= Render-Schnittstelle
await document.fonts.load('800 80px Poppins'); await document.fonts.load('700 80px Poppins');
if (PART === 'intro') buildIntro(); else buildOutro();
const DUR = PART === 'intro' ? INTRO_END : OUTRO_END;
const OW = QW || OUT_W, OH = Math.round(OW * 16 / 9), OS = OW / OUT_W;
const out = document.createElement('canvas'); out.width = OW; out.height = OH; document.body.appendChild(out);
const og = out.getContext('2d'); og.imageSmoothingEnabled = true; og.imageSmoothingQuality = 'high';
function compose(t, frame = 0) {
  if (PART === 'intro') applyIntro(t); else applyOutro(t);
  E.render(frame);
  og.setTransform(1, 0, 0, 1, 0, 0); og.drawImage(E.renderer.domElement, 0, 0, OW, OH);
  og.setTransform(OS, 0, 0, OS, 0, 0); if (PART === 'intro') drawIntro(og, t); else drawOutro(og, t); og.setTransform(1, 0, 0, 1, 0, 0);
}
window.NFRAMES = Math.round(DUR * 30);
window.renderFrame = n => compose(n / 30, n);
window.TD = { frameAt: (t, f = 0, type = 'image/jpeg', q = 0.9) => { compose(t, f); return out.toDataURL(type, q); }, DUR };
await document.fonts.load('800 80px Poppins'); await document.fonts.load('700 80px Poppins');
window.__ready = true; window.ready = true;
