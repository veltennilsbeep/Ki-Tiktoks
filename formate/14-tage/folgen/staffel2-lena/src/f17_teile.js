// Staffel 2 Lena F17 (Finale 2) – eigene Bauteile, unabhängig von der Aula:
//   mascara(d)            – Wimperntusche-Spuren + Tränen auf Lenas Wangen (U.setMascara(k 0…1, t))
//   blush(d)              – Erröten (U.setBlush(k 0…1)): Wangen-Flecken + Gesicht/Ohren ins Rote
//   chatUI(x, s, k, o)    – Handy-Chat wie F15 phoneUI, aber Kontakt frei (Noah 🥔)
//   buildKlasse(E, X)     – kleines Mathe-Klassenzimmer nur für die Polaroids (Tafel, Tische, Stühle, Fenster mit Jalousien)
//   punchGlass(), shards() – Punsch-Glas + Scherben/Spritzer am Boden
import * as THREE from 'three';
import { M, box, cyl, sphere, T } from './tex.js';
import { SK, taperTube } from './lena_look.js';
import { panel, txt, rr, F } from './hud.js';
const V = (...a) => new THREE.Vector3(...a);
const ease = k => { k = Math.max(0, Math.min(1, k)); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };

// ---------- Wimperntusche + Tränen ----------
export function mascara(d) { const U = d.userData, H = U.head; const g = new THREE.Group(); g.name = 'Mascara'; H.add(g);
  const mm = new THREE.MeshStandardMaterial({ color: 0x14101a, roughness: 0.35, transparent: true, opacity: 0.88, polygonOffset: true, polygonOffsetFactor: -3 });
  const on = (x, y, dz = 0.0045) => V(x, y, SK(x, y) + dz);
  const streaks = [];
  for (const s of [-1, 1]) {   // je Auge zwei Spuren: eine lange (Mitte), eine kürzere (außen)
    for (const [x0, len, wob, r0] of [[0.054, 0.085, 0.006, 0.0042], [0.072, 0.055, -0.004, 0.0032]]) {
      const pts = []; for (let i = 0; i <= 8; i++) { const f = i / 8; const x = s * (x0 + wob * Math.sin(f * 3.1) + 0.006 * f); const y = 0.163 - len * f; pts.push(on(x, y)); }
      const m = taperTube(pts, r0, sI => (sI < 0.08 ? 0.6 + sI * 5 : 1 - 0.55 * sI) * (1 + 0.35 * Math.max(0, sI - 0.85) / 0.15), 40, 8); m.material = mm; g.add(m);
      const idx = m.geometry.index.count; m.userData.n = idx; streaks.push(m);
      // Tropfen am Ende (wächst mit)
      const drop = new THREE.Mesh(new THREE.SphereGeometry(r0 * 1.5, 10, 8), mm); drop.scale.set(1, 1.35, 0.6); g.add(drop); m.userData.drop = drop; m.userData.pts = pts; } }
  // Schmierer unter den Augen (verlaufener Lidstrich)
  for (const s of [-1, 1]) { const sm = new THREE.Mesh(new THREE.CircleGeometry(0.022, 24), new THREE.MeshStandardMaterial({ color: 0x241a2a, transparent: true, opacity: 0.3, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    const p = on(s * 0.06, 0.16, 0.006); sm.position.copy(p); sm.lookAt(p.clone().add(p.clone().sub(V(0, 0.16, 0)).normalize())); sm.scale.set(1.3, 0.45, 1); g.add(sm); streaks.push({ smear: sm }); }
  // Tränen (glänzend, laufen die Spur herunter)
  const tm = new THREE.MeshPhysicalMaterial({ color: 0xdff0ff, roughness: 0.02, transmission: 0.2, clearcoat: 1, metalness: 0.0, transparent: true, opacity: 0.85 });
  const tears = [0, 1].map(i => { const t = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 12, 10), tm); t.scale.set(0.85, 1.3, 0.6); g.add(t); return t; });
  U.setMascara = (k = 1, t = 0, tearsOn = true) => { g.visible = k > 0;
    streaks.forEach((m, j) => { if (m.smear) { m.smear.material.opacity = 0.32 * Math.min(1, k * 2); return; }
      const f = Math.min(1, k * (j % 2 ? 1.15 : 1)); const n = Math.max(0, Math.floor(m.userData.n * f / 6) * 6); m.geometry.setDrawRange(0, n); m.visible = n > 0;
      const cur = new THREE.CatmullRomCurve3(m.userData.pts); m.userData.drop.position.copy(cur.getPoint(Math.max(0.02, f * 0.98))); m.userData.drop.visible = f > 0.05; m.userData.drop.scale.setScalar(0.6 + 0.6 * f); });
    tears.forEach((tr, i) => { const st = streaks[i * 2]; const cur = new THREE.CatmullRomCurve3(st.userData.pts); const ph = ((t * 0.45 + i * 0.5) % 1); tr.visible = tearsOn && k > 0.2; tr.position.copy(cur.getPoint(Math.min(0.98, ph * Math.max(0.3, k)))).add(V(0, 0, 0.002)); }); };
  U.setMascara(0); return g; }

// ---------- Erröten ----------
export function blush(d) { const U = d.userData, H = U.head;
  // Haut-Materialien = direkte Meshes am Kopf (Schädel, Nase, Ohren) ohne Augen/Brauen/Haare
  const mats = new Set(); H.children.forEach(c => { if (c.isMesh && c.material?.emissive && !c.material.transparent) mats.add(c.material); });
  const base = new Map(); mats.forEach(m => base.set(m, m.emissive.clone())); const RED = new THREE.Color(0xff1830);
  const g = new THREE.Group(); H.add(g); const on = (x, y, dz) => V(x, y, SK(x, y) + dz);
  const gc = document.createElement('canvas'); gc.width = gc.height = 128; { const x = gc.getContext('2d'); const rg = x.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.55, 'rgba(255,255,255,0.6)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = rg; x.fillRect(0, 0, 128, 128); }
  const gt = new THREE.CanvasTexture(gc);
  const cm = new THREE.MeshStandardMaterial({ color: 0xe02a40, alphaMap: gt, transparent: true, opacity: 0, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const s of [-1, 1]) for (const [r, op] of [[0.05, 0.85]]) { const c = new THREE.Mesh(new THREE.CircleGeometry(r, 28), cm.clone()); c.material.userData.op = op; const p = on(s * 0.083, 0.125, 0.009); c.position.copy(p); c.lookAt(p.clone().add(p.clone().sub(V(0, 0.16, 0)).normalize())); c.scale.set(1.3, 0.85, 1); g.add(c); }
  U.setBlush = (k = 0) => { g.children.forEach(c => { c.material.opacity = c.material.userData.op * k; }); mats.forEach(m => m.emissive.copy(base.get(m)).lerp(RED, 0.3 * k)); };
  U.setBlush(0); return g; }

// ---------- Handy-Chat (Kontakt frei) ----------
export function chatUI(x, s, k, o = {}) { if (k <= 0) return; const a = ease(Math.min(1, k / 0.25)); x.save(); x.scale(s, s); x.globalAlpha = a; x.translate(540, (o.y ?? 790) + (1 - a) * 60); const sc = (o.sc ?? 0.9) * (0.92 + 0.08 * a); x.scale(sc, sc);
  const w = 640, h = 1000, X = -w / 2, Y = -h / 2; x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = 40; rr(x, X - 18, Y - 18, w + 36, h + 36, 70); x.fillStyle = '#121218'; x.fill(); x.shadowColor = 'transparent';
  rr(x, X, Y, w, h, 54); const g = x.createLinearGradient(0, Y, 0, Y + h); g.addColorStop(0, '#231f35'); g.addColorStop(1, '#16141f'); x.fillStyle = g; x.fill(); x.save(); rr(x, X, Y, w, h, 54); x.clip();
  txt(x, o.uhr ?? '21:47', X + 60, Y + 52, { px: 28, col: '#e9e6f2' }); txt(x, o.akku ?? '🔋 61 %', X + w - 60, Y + 52, { px: 26, align: 'right', col: '#e9e6f2' });
  x.fillStyle = '#2c2842'; x.fillRect(X, Y + 74, w, 112); x.fillStyle = o.avCol ?? '#6ac06a'; x.beginPath(); x.arc(X + 90, Y + 130, 36, 0, 7); x.fill(); txt(x, o.av ?? 'N', X + 90, Y + 143, { px: 38, align: 'center', col: '#fff' });
  txt(x, o.name ?? 'noah 🥔', X + 145, Y + 125, { px: 36, col: '#fff' }); txt(x, o.status ?? 'schreibt …', X + 145, Y + 162, { px: 24, w: 'bold', col: '#8ad0a0' }); txt(x, '‹', X + 32, Y + 145, { px: 54, col: '#c8c4dc' });
  let yb = Y + h - 150; const msgs = (o.msgs || []).slice().reverse();
  for (const m of msgs) { const mk = m.k ?? 1; if (mk <= 0) continue; const px = m.big ? 60 : 34, lh = m.big ? 70 : 46; x.font = m.big ? `${px}px "Noto Color Emoji"` : F('bold', px); const lines = []; let cur = ''; for (const wd of m.text.split(' ')) { const tt = cur ? cur + ' ' + wd : wd; if (x.measureText(tt).width > 420) { lines.push(cur); cur = wd; } else cur = tt; } lines.push(cur);
    const bw = Math.max(...lines.map(l => x.measureText(l).width)) + 56, bh = lines.length * lh + 40 + (m.me ? 26 : 0); const bx = m.me ? X + w - 30 - bw : X + 30; const pop = mk < 1 ? 0.6 + 0.4 * ease(mk / 0.6) + 0.06 * Math.sin(mk * 12) * (1 - mk) : 1;
    x.save(); x.translate(bx + (m.me ? bw : 0), yb); x.scale(pop, pop); x.globalAlpha = Math.min(1, mk * 3); rr(x, m.me ? -bw : 0, -bh, bw, bh, 30); x.fillStyle = m.me ? '#e86a9a' : '#3a3654'; x.fill();
    lines.forEach((l, j) => { if (m.big) { x.font = `${px}px "Noto Color Emoji"`; x.fillStyle = '#fff'; x.textAlign = 'left'; x.fillText(l, (m.me ? -bw : 0) + 28, -bh + 72 + j * lh); } else txt(x, l, (m.me ? -bw : 0) + 28, -bh + 56 + j * lh, { px, col: '#fff' }); });
    if (m.me) txt(x, m.st ?? '✓✓ gesehen', -24, -16, { px: 20, w: 'bold', align: 'right', col: '#bfe8ff' }); x.restore(); yb -= bh + 24; }
  rr(x, X + 24, Y + h - 112, w - 130, 80, 40); x.fillStyle = '#2c2842'; x.fill(); txt(x, 'Nachricht …', X + 56, Y + h - 60, { px: 28, w: 'bold', col: '#77748c' });
  x.save(); x.translate(X + w - 62, Y + h - 72); x.fillStyle = '#e86a9a'; x.beginPath(); x.arc(0, 0, 40, 0, 7); x.fill(); txt(x, '➤', 2, 14, { px: 40, align: 'center', col: '#fff' }); x.restore();
  x.restore(); x.restore(); }
// Benachrichtigung oben (Banner)
export function notifBanner(x, s, k, name, text, o = {}) { if (k <= 0) return; const a = ease(Math.min(1, k / 0.2)); x.save(); x.scale(s, s); x.translate(540, (o.y ?? 260) - (1 - a) * 120); x.globalAlpha = a;
  x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 30; rr(x, -470, -80, 940, 160, 40); x.fillStyle = 'rgba(30,28,44,0.94)'; x.fill(); x.shadowColor = 'transparent';
  x.fillStyle = '#6ac06a'; x.beginPath(); x.arc(-385, 0, 44, 0, 7); x.fill(); txt(x, 'N', -385, 15, { px: 44, align: 'center', col: '#fff' });
  txt(x, name, -320, -18, { px: 38, col: '#fff' }); txt(x, text, -320, 32, { px: 30, w: 'bold', col: '#c8c4dc' }); txt(x, 'jetzt', 440, -18, { px: 24, w: 'bold', align: 'right', col: '#8a88a0' }); x.restore(); }

// ---------- Mathe-Klassenzimmer (nur für Polaroid-Fotos, geschlossener Raum) ----------
function chalkTex() { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#2a4a3a'; x.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,255,255,${0.02 + Math.random() * 0.03})`; x.fillRect(Math.random() * 1024, Math.random() * 512, 120 + Math.random() * 200, 20 + Math.random() * 40); }
  x.fillStyle = 'rgba(245,245,235,0.92)'; x.font = 'bold 64px "Comic Relief", Poppins'; x.fillText('MATHE', 60, 100); x.font = 'bold 48px "Comic Relief", Poppins'; x.fillText('x² + 2x − 8 = 0', 60, 200); x.fillText('f(x) = 3x + 1', 60, 290); x.fillText('Hausaufgabe: S. 112', 520, 420);
  x.strokeStyle = 'rgba(245,245,235,0.8)'; x.lineWidth = 5; x.beginPath(); x.moveTo(620, 320); x.lineTo(620, 80); x.moveTo(560, 260); x.lineTo(960, 260); x.stroke(); x.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40; const px = 600 + u * 340, py = 300 - 220 * (u - 0.5) ** 2 * 3.2 - 20; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export function buildKlasse(E, X = 2000) { const root = new THREE.Group(); root.position.set(X, 0, 0); E.scene.add(root);
  const wall = M({ map: T.plaster(0xe8e0c8, 3), roughness: 0.9 }), floor = M({ map: T.planks(0x9a7a52, 5, 5), roughness: 0.8 });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), floor); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; root.add(fl);
  root.add(box(10, 3.2, 0.1, wall, 0, 1.6, -2.2)); root.add(box(0.1, 3.2, 10, wall, -3.2, 1.6, 0)); root.add(box(0.1, 3.2, 10, wall, 3.2, 1.6, 0)); root.add(box(10, 3.2, 0.1, wall, 0, 1.6, 4.5)); root.add(box(10, 0.1, 10, M({ color: 0xf4f2ea }), 0, 3.2, 0));
  const tafel = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.3), new THREE.MeshStandardMaterial({ map: chalkTex(), roughness: 0.85 })); tafel.position.set(0, 1.6, -2.14); root.add(tafel);
  root.add(box(3.15, 0.08, 0.06, M({ color: 0x8a6a42 }), 0, 0.92, -2.12)); root.add(box(3.15, 1.45, 0.02, M({ color: 0x8a6a42 }), 0, 1.6, -2.16));
  // Fenster rechts mit geschlossenen Jalousien (kein Blick nach draußen)
  for (const z of [-1.2, 0.6, 2.4]) { root.add(box(0.04, 1.4, 1.3, M({ color: 0xf4f4f0 }), 3.14, 1.65, z)); for (let i = 0; i < 18; i++) root.add(box(0.02, 0.06, 1.24, M({ color: 0xd8d4c8, roughness: 0.6 }), 3.11, 1.0 + i * 0.075, z)); }
  root.add(box(0.08, 0.6, 6, M({ color: 0xd0d0d0, roughness: 0.4, metalness: 0.5 }), 3.1, 0.5, 0.6));   // Heizkörper
  // Poster links
  root.add(box(0.02, 0.8, 0.6, M({ color: 0x5ab0ff }), -3.14, 1.7, -0.5)); root.add(box(0.02, 0.6, 0.9, M({ color: 0xffd43b }), -3.14, 1.7, 1.0));
  const deskM = M({ color: 0xc8a878, roughness: 0.6 }), legM = M({ color: 0x4a4a52, metalness: 0.6, roughness: 0.4 }), seatM = M({ color: 0x3a6ad0, roughness: 0.5 });
  const desk = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.add(box(1.3, 0.04, 0.6, deskM, 0, 0.74, 0)); for (const [a, b] of [[-0.6, -0.26], [0.6, -0.26], [-0.6, 0.26], [0.6, 0.26]]) g.add(cyl(0.018, 0.018, 0.72, legM, a, 0.36, b, 8)); root.add(g); return g; };
  const chair = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.add(box(0.42, 0.03, 0.4, seatM, 0, 0.46, 0)); g.add(box(0.42, 0.32, 0.03, seatM, 0, 0.7, 0.2)); for (const [a, b] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) g.add(cyl(0.012, 0.012, 0.46, legM, a, 0.23, b, 6)); root.add(g); return g; };
  for (const [x, z] of [[-1.6, 0.2], [1.6, 0.2], [-1.6, 1.6], [1.6, 1.6], [0, 1.6]]) { desk(x, z); chair(x - 0.32, z + 0.5); chair(x + 0.32, z + 0.5); }
  desk(0, 0.2); const c1 = chair(-0.32, 0.7), c2 = chair(0.32, 0.7);
  // Hefte + Chipstüte auf dem Tisch
  root.add(box(0.21, 0.01, 0.3, M({ color: 0x3a8ad0 }), -0.35, 0.765, 0.15)); root.add(box(0.21, 0.01, 0.3, M({ color: 0xd04a4a }), 0.32, 0.765, 0.12));
  const lamp = new THREE.PointLight(0xfff2dc, 6, 8, 1.6); lamp.position.set(0, 2.9, 1.0); root.add(lamp); for (const z of [-0.5, 1.5]) root.add(box(1.2, 0.04, 0.2, new THREE.MeshBasicMaterial({ color: 0xfffaf0 }), 0, 3.14, z));
  return { root, X, seats: [V(X - 0.32, 0, 0.7), V(X + 0.32, 0, 0.7)] }; }

// ---------- Punsch-Glas + Scherben ----------
export function punchGlass() { const g = new THREE.Group(); const gm = new THREE.MeshPhysicalMaterial({ color: 0xf4f8ff, roughness: 0.03, transmission: 0.0, transparent: true, opacity: 0.38, clearcoat: 1, side: THREE.DoubleSide });
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.11, 20, 1, true), gm)).children.at(-1).position.y = 0.055;
  g.add(cyl(0.03, 0.03, 0.004, gm, 0, 0.002, 0, 20)); const pm = new THREE.MeshStandardMaterial({ color: 0xd8203a, roughness: 0.15, transparent: true, opacity: 0.85 }); g.add(cyl(0.033, 0.029, 0.075, pm, 0, 0.042, 0, 20));
  g.add(sphere(0.009, M({ color: 0xffe04a }), 0.018, 0.085, 0.01, 8)); return g; }
export function shards(n = 14, seed = 3) { const g = new THREE.Group(); const gm = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transparent: true, opacity: 0.6, clearcoat: 1, side: THREE.DoubleSide });
  let r = seed; const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
  for (let i = 0; i < n; i++) { const sh = new THREE.Mesh(new THREE.TetrahedronGeometry(0.012 + rnd() * 0.016), gm); sh.scale.y = 0.25; const a = rnd() * 6.28, d = 0.03 + rnd() * 0.22; sh.position.set(Math.cos(a) * d, 0.004, Math.sin(a) * d); sh.rotation.set(rnd(), rnd() * 6, rnd()); g.add(sh); sh.userData.a = a; sh.userData.d = d; }
  const sp = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), new THREE.MeshStandardMaterial({ color: 0xc0182e, roughness: 0.08, transparent: true, opacity: 0.8, polygonOffset: true, polygonOffsetFactor: -2 })); sp.rotation.x = -Math.PI / 2; sp.position.y = 0.002; sp.scale.set(1.3, 0.8, 1); g.add(sp); g.userData.splash = sp;
  g.userData.set = (k) => { g.children.forEach(c => { if (c === sp) { sp.scale.set(1.3 * Math.min(1, k * 2), 0.8 * Math.min(1, k * 2), 1); return; } const f = Math.min(1, k * 1.6); c.position.set(Math.cos(c.userData.a) * c.userData.d * f, 0.004 + Math.sin(f * Math.PI) * 0.05, Math.sin(c.userData.a) * c.userData.d * f); }); };
  return g; }
