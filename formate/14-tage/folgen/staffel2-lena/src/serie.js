// Gemeinsamer Unterbau für die Folgen ab F8 (aus video_f6.js herausgezogen): Engine, Licht-Modi, Hook (Tag-1-Daniel), Helfer,
// Kommentar-Karte, Regler, Abstimmung, Untertitel (captionSoft) und Bild-Schleife. Jede Folge: const K = await initSerie(n); … K.finish(SH, {...}).
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { createDaniel, pose, TAG1 } from './daniel.js';
import { buildZimmer } from './zimmer.js';
import { T, M, box, cyl, sphere, rng } from './tex.js';
import * as HUD from './hud.js';

export const L = {
  NIGHT: { skyTop: 0x0a1028, skyHor: 0x1a2448, fog: 0x0a1028, fogD: 0.0, key: [0x9ab4ff, 0.45, [0.3, 0.9, 0.5]], hemi: [0x7a8ed0, 0x3a2a3a, 1.0], fill: 0.18, rim: [0x8ab0ff, 0.6], env: 0.35, clouds: false, stars: false, vig: 0.3, bloom: 0.32, exp: 1.12, sat: 1.18, con: 1.06 },
  DAYROOM: { skyTop: 0x3f86e8, skyHor: 0xcfe9ff, fog: 0xdcecff, fogD: 0.0015, key: [0xfff1dc, 1.6, [-0.15, 0.85, -0.55]], hemi: [0xf2f6ff, 0xc8b49a, 1.15], fill: 0.4, rim: [0xfff0d0, 0.4], env: 0.8, clouds: true, stars: false, vig: 0.14, bloom: 0.16, exp: 1.0, sat: 1.15, con: 1.05 },
  STUDIO: { skyTop: 0x4fa3f0, skyHor: 0xcfe9ff, fog: 0xdcecff, fogD: 0.0, key: [0xfff1dc, 2.4, [-0.3, 0.7, 0.9]], hemi: [0xeaf2ff, 0x9a8a78, 1.15], fill: 0.55, rim: [0xffffff, 0.9], env: 0.8, clouds: false, stars: false, vig: 0.08, bloom: 0.08, exp: 1.0, sat: 1.12, con: 1.05 },
  PHOTO: { skyTop: 0x5aa0f0, skyHor: 0xd8ecff, fog: 0xdcecff, fogD: 0.002, key: [0xffe8c8, 2.6, [-0.5, 0.6, 0.8]], hemi: [0xeaf2ff, 0xa89880, 1.1], fill: 0.4, rim: [0xfff0d0, 0.5], env: 0.8, clouds: true, stars: false, vig: 0.1, bloom: 0.12, exp: 1.02, sat: 1.0, con: 1.0 },
  SHOP: { skyTop: 0x4f96ee, skyHor: 0xd2eaff, fog: 0xdcecff, fogD: 0.0025, key: [0xfff4e6, 1.5, [0.3, 0.75, 0.8]], hemi: [0xfff6f0, 0x9a8a88, 0.9], fill: 0.32, rim: [0xfff0e0, 0.45], env: 0.6, clouds: true, stars: false, vig: 0.18, bloom: 0.07, exp: 0.86, sat: 1.12, con: 1.08 },
  STREET: { skyTop: 0x3f8ae8, skyHor: 0xcfe8ff, fog: 0xd8ecff, fogD: 0.004, key: [0xfff1dc, 2.7, [-0.45, 0.75, 0.55]], hemi: [0xd8ecff, 0xb8a890, 1.1], fill: 0.35, rim: [0xcfe0ff, 0.5], env: 0.8, clouds: true, stars: false, vig: 0.15, bloom: 0.16, exp: 1.0, sat: 1.12, con: 1.06 },
  BATH: { skyTop: 0x9ac8e8, skyHor: 0xe8f4ff, fog: 0xe8f4ff, fogD: 0.0, key: [0xfff4e4, 0.55, [-0.2, 0.9, 0.4]], hemi: [0xf4f8ff, 0xb8ac98, 0.75], fill: 0.25, rim: [0xffffff, 0.4], env: 0.5, clouds: false, stars: false, vig: 0.22, bloom: 0.08, exp: 0.95, sat: 1.15, con: 1.06 },
};
L.EVENING = { ...L.NIGHT, hemi: [0x8a94d0, 0x4a3a3a, 1.15], fill: 0.25, exp: 1.18, vig: 0.26 };
L.DUSK = { skyTop: 0x3a4a8a, skyHor: 0xffa070, fog: 0xe0a080, fogD: 0.0035, key: [0xffa060, 2.0, [0.9, 0.22, -0.45]], hemi: [0xb8a8d8, 0x6a4a40, 1.0], fill: 0.3, rim: [0xffc890, 0.7], env: 0.5, clouds: true, stars: false, vig: 0.22, bloom: 0.3, exp: 1.0, sat: 1.12, con: 1.05 };

// Stand nach Folge 7 (F7 „NEU“): Haare, Zähne, Haut, Brille gemacht
export const NACH7 = { ...TAG1, stink: 0, fliegen: 0, haarFett: 0, fettHaut: 0, pickel: 0, flecken: 0.5, naegel: 0, frisur: 'mittelscheitel', monobraue: 0, headset: false, zaehne: 0, brille: 'boston', augen: 'schoen' };   // Brille + Augen wie Ende F7 (Nils 13.12.)
export { TAG1 };
// Nebenfigur (Frau/Mann) als Variante der Daniel-Figur
export const NEBEN = { ...TAG1, pickel: 0, fettHaut: 0, augenringe: 0, blass: 0.1, muede: 0, haarFett: 0, frisur: 'buzz', bart: 0, monobraue: 0, bauchhaare: 0, rueckenhaare: 0, bauch: 0.15, doppelkinn: 0, buckel: 0, fliegen: 0, stink: 0, zaehne: 0, naegel: 0, flecken: 0, oberteil: 'tshirt', hose: 'jeans', schuhe: 'sneaker', headset: false, brille: 'keine', hautfarbe: 0.2 };
export function addBun(d, col = 0x5a3a22) { const hm = new THREE.MeshStandardMaterial({ color: col, roughness: 0.75 }); d.userData.head.add(sphere(0.075, hm, 0, 0.3, -0.12, 18)); d.userData.head.add(sphere(0.05, hm, 0, 0.36, -0.15, 14));
  for (const sx of [-1, 1]) { const fr = sphere(0.03, hm, sx * 0.1, 0.3, 0.09, 10); fr.scale.set(1.4, 0.7, 1); d.userData.head.add(fr); d.userData.head.add(sphere(0.012, M({ color: 0xf0c02a, metalness: 0.8, roughness: 0.25 }), sx * 0.162, 0.105, 0.0, 8)); } }

export async function initSerie(n, opt = {}) {
  const TL = await (await fetch(opt.tl ?? `/f${n}/plan/timeline.json`)).json(); const SN = TL.sentences; const DUR = TL.duration; const FPS = 30;
  const E = await createEngine(); const { W, H } = E; const s = W / 1080;
  await document.fonts.load('bold 60px "Comic Relief"').catch(() => {}); await document.fonts.load('40px "Noto Color Emoji"').catch(() => {}); await document.fonts.load('bold 60px Poppins').catch(() => {});
  const out = document.createElement('canvas'); out.id = 'out'; out.width = W; out.height = H; document.body.prepend(out); const ox = out.getContext('2d');
  const V = (...a) => new THREE.Vector3(...a);
  const ease = k => { k = Math.max(0, Math.min(1, k)); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const Z = buildZimmer(E, opt);
  const d1 = createDaniel(TAG1); E.scene.add(d1);
  const persons = [d1]; const onHide = []; const props = [];
  const person = (st) => { const d = createDaniel(st); E.scene.add(d); persons.push(d); return d; };
  const prop = (o) => { props.push(o); return o; };
  // Glitzer
  const sparks = new THREE.Group(); E.scene.add(sparks); { const sm = new THREE.MeshBasicMaterial({ color: 0xfff6c0 }); for (let i = 0; i < 14; i++) { const st = new THREE.Group(); st.add(box(0.06, 0.012, 0.012, sm), box(0.012, 0.06, 0.012, sm)); st.userData.o = [Math.cos(i * 2.4) * 0.3, (i % 5) * 0.08 - 0.1, Math.sin(i * 2.4) * 0.12 + 0.15, i * 0.37]; sparks.add(st); } }
  function hideAll() { persons.forEach(d => { d.visible = false; d.position.set(0, -50, 0); d.userData.setMouthOpen(0); d.userData.eyes?.forEach(e => e.scale.setScalar(1)); d.scale.setScalar(1); }); props.forEach(o => o.parent && o.parent.remove(o)); sparks.visible = false; onHide.forEach(f => f()); }
  function place(d, p, ry = 0, ps = {}, face = 'neutral', t = 0) { d.visible = true; d.position.set(...p); d.rotation.order = 'XYZ'; d.rotation.set(0, ry, 0); d.userData.setFace(face); pose(d, ps); d.userData.update(t); d.updateMatrixWorld(true); return d; }
  function proj(v) { const p = v.clone().project(E.cam); if (p.z > 1) return null; return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
  const wpos = (o, l = [0, 0, 0]) => { o.updateMatrixWorld(true); return o.localToWorld(V(...l)); };
  const L3 = (a, b, k) => V(...a).lerp(V(...b), ease(k));
  const cam = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => ({ pos: L3(p0, p1, k), target: L3(t0, t1, k), fov, shadow });
  const camAt = (X) => (p0, p1, t0, t1, k, fov = 46, shadow = 5) => cam([X + p0[0], p0[1], p0[2]], [X + p1[0], p1[1], p1[2]], [X + t0[0], t0[1], t0[2]], [X + t1[0], t1[1], t1[2]], k, fov, shadow);
  let zState = ''; function room(st) { const full = { muell: 1, schimmel: 1, rollladen: 0, kakerlake: true, licht: 'nacht', bettAlt: 1, ...st }; const key = JSON.stringify(full); if (key !== zState) { Z.set(full); zState = key; } }
  const CLEAN = (licht = 'tag') => room({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: licht === 'tag' ? 1 : 0.2, licht });
  const S = i => SN[i].start; const Wt = (word, k = 0) => { let c = 0; for (const se of SN) for (const w of se.words) if (w.w.toLowerCase().replace(/[^a-zäöüß-]/g, '') === word) { if (c === k) return w.start; c++; } return 0; };
  const since = (t, t0, d = 0.25) => clamp((t - t0) / d);
  const head = (d, y = 0.17) => wpos(d.userData.head, [0, y, 0]);
  const mouthP = d => wpos(d.userData.head, [0, 0.08, 0.16]);
  const ROACH0 = { p: V(-1.0, 0.32, 0.5), ry: 0.7 }; const PIL = V(-1.68, 0.66, -1.62);
  function roachAt(p, ry) { Z.roach.position.copy(p); Z.roach.rotation.y = ry; }
  const ROOMSTAND = [0.15, 0, 0.35];
  const shake = (t, t0, amp = 0.04) => { const e = Math.max(0, 1 - (t - t0) / 0.6); return e > 0 && t >= t0 ? V(Math.sin(t * 61) * amp * e, Math.sin(t * 47 + 1) * amp * e, 0) : V(0, 0, 0); };
  const glitter = (d, t, y = 0.1) => { sparks.visible = true; const h = head(d, y); sparks.position.copy(h); sparks.children.forEach(st => { const [ox2, oy, oz, ph] = st.userData.o; const f = (t * 0.7 + ph) % 1; st.position.set(ox2 * (1 + f * 0.3), oy + f * 0.2, oz); st.scale.setScalar(Math.sin(f * Math.PI) * 1.2); st.rotation.z = f * 3; }); };
  function karo(x) { x.fillStyle = '#f4f1e6'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(90,130,200,0.35)'; x.lineWidth = 2 * s; for (let i = 0; i < W; i += 36 * s) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let j = 0; j < H; j += 36 * s) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); } }
  function glint(x, p, k, size = 60) { if (!p || k <= 0) return; x.save(); x.translate(p[0], p[1]); x.rotate(k * 1.2); const r = size * s * (0.6 + 0.4 * Math.sin(k * 9)); x.fillStyle = 'rgba(255,255,240,0.95)'; x.shadowColor = '#fff'; x.shadowBlur = 20 * s; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, rr = i % 2 ? r * 0.18 : r; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.closePath(); x.fill(); x.restore(); }
  function counter(x, label, val, k, y = 520) { if (k <= 0) return; x.save(); x.scale(s, s); x.globalAlpha = Math.min(1, k * 4); x.translate(540, y); const sc = 0.85 + 0.15 * ease(k * 3); x.scale(sc, sc); x.fillStyle = 'rgba(14,16,24,0.85)'; x.beginPath(); x.roundRect(-250, -70, 500, 140, 28); x.fill();
    x.font = 'bold 44px Poppins'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText(label, 0, -10); x.font = 'bold 64px Poppins'; x.fillStyle = HUD.COL.rot; x.fillText(val, 0, 52); x.restore(); }
  // Fotos: „dani abi 2018“ (Hook, Satz 3)
  let snap = null; { const dY = createDaniel({ ...TAG1, bauch: 0, frisur: 'mittelscheitel', oberteil: 'tshirt', pickel: 0.15, augenringe: 0, muede: 0.1, monobraue: 0.4, headset: false, haarFett: 0, fettHaut: 0, stink: 0, fliegen: 0, naegel: 0, flecken: 0, doppelkinn: 0, buckel: 0, bart: 0 }); E.scene.add(dY);
    const ph = new THREE.Group(); ph.position.set(60, 0, 0); E.scene.add(ph); const wall = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), M({ map: T.bricks(0xa8503a, 4, 3) })); wall.position.set(0, 2.5, -1.2); ph.add(wall); const gr = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), M({ map: T.gravel(0x9a948a, 4) })); gr.rotation.x = -Math.PI / 2; ph.add(gr);
    const hat = new THREE.Group(); hat.add(box(0.36, 0.02, 0.36, M({ color: 0x15151a, roughness: 0.6 }), 0, 0, 0), cyl(0.15, 0.15, 0.08, M({ color: 0x15151a }), 0, -0.04, 0, 20), cyl(0.006, 0.006, 0.14, M({ color: 0xf0c02a }), 0.16, -0.06, 0.1, 6)); hat.rotation.set(-0.15, 0.6, 0.08); hat.position.set(0, 0.35, 0); dY.userData.head.add(hat);
    d1.visible = false; Z.root.visible = false; place(dY, [60, 0, 0], 0.15, { present: true }, 'grin'); const m = E.setMode('inside', L.PHOTO); E.render({ pos: V(60.1, 1.62, 2.6), target: V(60.05, 1.6, 0), fov: 40, shadow: 4 }, m);
    snap = document.createElement('canvas'); snap.width = W; snap.height = H; snap.getContext('2d').drawImage(E.renderer.domElement, 0, 0); dY.visible = false; Z.root.visible = true; }
  const shot = (c, mode) => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const m = E.setMode('inside', mode); E.render(c, m); cv.getContext('2d').drawImage(E.renderer.domElement, 0, 0); zState = ''; return cv; };
  const tag1 = (t) => x => HUD.badge(x, s, 'TAG 1', since(t, 0, 0.2), HUD.COL.rot);
  const tagN = (label, t0) => (t) => x => HUD.badge(x, s, label, since(t, t0, 0.2), HUD.COL.gruen);
  // Hook (Sätze 0–4) wie in F5/F6; tage = Resttage (Zug-Panel)
  function hook(tage, o = {}) { const SH = [];
    SH[0] = [(k, t) => { hideAll(); room({}); roachAt(ROACH0.p, ROACH0.ry); place(d1, ROOMSTAND, -0.2, {}, 'neutral', t); return { c: cam([-0.1, 1.15, 3.4], [-0.05, 1.15, 2.9], [0.12, 1.0, 0.3], [0.12, 1.05, 0.3], k, 50, 5), mode: L.NIGHT, draw: tag1(t) }; }];
    SH[1] = [(k, t) => { hideAll(); room({}); place(d1, ROOMSTAND, 0.5, {}, 'smug', t); return { c: cam([1.2, 1.25, 2.0], [1.1, 1.2, 1.85], [0.15, 1.05, 0.35], [0.15, 1.05, 0.35], k, 46, 4), mode: L.NIGHT, draw: x => { tag1(t)(x); HUD.arrowLabel(x, s, 'STINKT', proj(V(0.55, 1.2, 0.45)), [760, 560], since(t, Wt(o.w1 || 'stinkt'), 0.25)); } }; },
      (k, t) => { hideAll(); room({}); const d = place(d1, ROOMSTAND, -0.25, {}, 'neutral', t); const h = head(d, 0.2); const fly = d.userData.fx.userData.flies[1]; return { c: cam([h.x - 0.25, h.y + 0.1, h.z + 1.4], [h.x - 0.2, h.y + 0.08, h.z + 1.2], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: L.NIGHT, draw: x => { tag1(t)(x); HUD.arrowLabel(x, s, o.flyLabel || 'UNTERMIETER', proj(wpos(fly)), [300, 560], since(t, Wt(o.w2 || 'fliegen'), 0.25)); } }; }];
    SH[2] = [(k, t) => { hideAll(); room({}); const d = place(d1, ROOMSTAND, -0.2, {}, 'angst', t); const h = head(d); return { c: cam([h.x - 0.2, h.y, h.z + 1.5], [h.x - 0.15, h.y, h.z + 1.25], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3), mode: L.NIGHT, draw: x => { if (tage > 0) HUD.trainPanel(x, s, tage, clamp((t - S(2) + 0.05) / 1.9), { y: 420 }); else heutePanel(x, clamp((t - S(2) + 0.05) / 1.9)); } }; }];
    SH[3] = [(k, t) => { hideAll(); return { c: { pos: V(60.1, 1.62, 2.6), target: V(60.05, 1.6, 0), fov: 40, shadow: 3 }, mode: L.PHOTO, draw: x => { karo(x); HUD.polaroid(x, s, W, H, snap, 'dani abi 2018 :)', since(t, S(3) - 0.05, 0.4), { y: 860, rot: -0.06 + 0.03 * k }); } }; }];
    SH[4] = [(k, t) => { hideAll(); room({}); const d = place(d1, ROOMSTAND, 0.0, {}, o.face4 || 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.9], [h.x, h.y - 0.02, h.z + 1.15], [h.x, h.y - 0.12, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: L.NIGHT }; }];
    return SH; }
  function heutePanel(x, k) { if (k <= 0 || k >= 1) return; const a = Math.min(1, k / 0.15) * Math.min(1, (1 - k) / 0.15); x.save(); x.scale(s, s); x.globalAlpha = a; x.fillStyle = 'rgba(14,16,24,0.88)'; x.beginPath(); x.roundRect(90, 305, 900, 230, 34); x.fill(); HUD.leaAvatar(x, 160, 369, 34);
    x.font = 'bold 44px Poppins'; x.fillStyle = '#fff'; x.textAlign = 'left'; x.fillText('LEA KOMMT', 214, 385); x.textAlign = 'right'; x.font = 'bold 72px Poppins'; x.fillStyle = HUD.COL.gelb; x.fillText('HEUTE!', 954, 392); x.font = 'bold 36px Poppins'; x.fillStyle = HUD.COL.pink; x.textAlign = 'center'; x.fillText('🚆 ZUG 14:12 · GLEIS 3', 540, 480); x.restore(); }
  // Kommentar-Karte
  const KOMM = (t, k0, user, text, likes, tag = '') => x => { x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, 0, W, H); HUD.comment(x, s, W, H, user, text, since(t, k0, 0.35), { y: 520, tag, likes, antwort: true }); };
  // Abstimmung (x = −300)
  function voteSet(st, propL, propR, cols = ['#8a4ad0', '#d0823a']) { const g = new THREE.Group(); g.position.set(-300, 0, 0); E.scene.add(g);
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6.0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(HUD.voteBackground(cols)), toneMapped: false })); bg.material.map.colorSpace = THREE.SRGBColorSpace; bg.position.set(0, 1.1, -1.2); g.add(bg);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.ShadowMaterial({ opacity: 0.35 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
    const Ld = createDaniel(st), Rd = createDaniel(st); g.add(Ld, Rd); Ld.position.set(-0.5, 0, 0); Rd.position.set(0.5, 0, 0); Ld.rotation.y = 0.18; Rd.rotation.y = -0.18; Ld.userData.setFace('grin'); Rd.userData.setFace('angst'); pose(Ld, { hold: true }); pose(Rd, { hold: true });
    if (propL) Ld.userData.hands[0].add(propL); if (propR) Rd.userData.hands[0].add(propR); return { g, L: Ld, R: Rd }; }
  const voteShots = (VS, VOPTS, iQ, iC, o = {}) => { const v = (k, t, p0, p1) => { hideAll(); [VS.L, VS.R].forEach((d, i) => d.userData.update(t + i)); return { c: cam(p0, p1, [-300, 1.0, 0], [-300, 1.0, 0], k, 33, 3), mode: L.STUDIO, draw: x => HUD.voteOverlay(x, s, W, H, VOPTS, { t, ...o }) }; };
    return { [iQ]: [(k, t) => v(k, t, [-300, 1.0, 8.4], [-300, 1.0, 7.8])], [iC]: [(k, t) => v(k, t, [-300, 1.0, 7.8], [-300, 1.0, 7.4])] }; };
  // Untertitel + Bildschleife
  function finish(SH, o = {}) {
    const NUM = { eins: '1', zwei: '2', drei: '3', vier: '4', fünf: '5', sechs: '6', sieben: '7', acht: '8', neun: '9', zehn: '10', elf: '11', zwölf: '12', dreizehn: '13', vierzehn: '14', fünfzehn: '15', zwanzig: '20', achtzehn: '18', fünfzig: '50', ...(o.NUM || {}) };
    const KEY = { daniel: 'gelb', stinkt: 'rot', fliegen: 'rot', problem: 'rot', 'discord-freundin': 'lila', lea: 'pink', wirklich: 'rot', helfen: 'gruen', kommentiert: 'gelb', probleme: 'rot', verbesserung: 'gelb', '1': 'gruen', '2': 'gruen', '3': 'gruen', ergebnis: 'gelb', rest: 'rot', wort: 'gelb', knapp: 'gelb', verloren: 'rot', ...(o.KEY || {}) };
    const CAPS = [];
    SN.forEach((se, si) => { const ws = se.words; let g = [];
      const flush = (endT) => { if (!g.length) return; CAPS.push({ t0: g[0].start, t1: endT, si, words: g.map(w => { let raw = w.w.toLowerCase(); const core = raw.replace(/[^a-zäöüß0-9-]/g, ''); const disp = NUM[core] ? raw.replace(core, NUM[core]) : raw; const key = NUM[core] || core; return [disp, KEY[key] || 0]; }) }); g = []; };
      ws.forEach((w) => { if (g.length && (g.length >= 3 || /[,.:?!]$/.test(g[g.length - 1].w) || w.w.length > 13)) flush(w.start); g.push(w); });
      flush(si + 1 < SN.length ? Math.min(se.end + 0.35, SN[si + 1].start) : DUR); });
    const CAPY = o.CAPY || {};
    function shotAt(t) { for (let i = 0; i < SN.length; i++) { const a = i === 0 ? 0 : S(i) - 0.04, b = i + 1 < SN.length ? S(i + 1) - 0.04 : DUR + 1; if (t >= a && t < b) { const nn = SH[i].length; const j = Math.min(nn - 1, Math.floor((t - a) / (b - a) * nn)); const sa = a + (b - a) * j / nn, sb = a + (b - a) * (j + 1) / nn; return { i, j, k: (t - sa) / (sb - sa) }; } } return { i: SN.length - 1, j: 0, k: 1 }; }
    window.renderFrame = (fr) => { const t = fr / FPS; const { i, j, k } = shotAt(t); roachAt(ROACH0.p, ROACH0.ry); const r = SH[i][j](clamp(k), t);
      const m = E.setMode('inside', r.mode); E.render(r.c, m); E.cam.updateMatrixWorld(); ox.clearRect(0, 0, W, H); ox.drawImage(E.renderer.domElement, 0, 0); if (r.draw) r.draw(ox);
      const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (c) HUD.captionSoft(ox, s, W, H, c.words, t - c.t0, CAPY[c.si] ?? (o.capY ?? 0.72));
      return { i, j }; };
    window.FRAMES = Math.round(DUR * FPS);
    window.VIEWS = []; SN.forEach((se, i) => { const a = i === 0 ? 0 : S(i) - 0.04, b = i + 1 < SN.length ? S(i + 1) - 0.04 : DUR; SH[i].forEach((_, j) => { const tm = a + (b - a) * (j + 0.6) / SH[i].length; window.VIEWS.push({ name: `s${String(i).padStart(2, '0')}_${j}`, t: tm }); }); });
    window.renderView = async (q) => { window.renderFrame(Math.round(window.VIEWS[q].t * FPS)); };
    const miss = SN.map((_, i) => SH[i] ? null : i).filter(x => x !== null); if (miss.length) console.log('FEHLENDE SHOTS', miss.join(','));
    window.ready = true; }
  return { THREE, E, W, H, s, ox, SN, DUR, FPS, V, ease, clamp, Z, d1, persons, person, prop, onHide, hideAll, place, proj, wpos, L3, cam, camAt, room, CLEAN, S, Wt, since, head, mouthP, ROACH0, PIL, roachAt, ROOMSTAND, shake, glitter, karo, glint, counter, snap, shot, tag1, tagN, hook, KOMM, voteSet, voteShots, finish, HUD, createDaniel, pose, M, box, cyl, sphere, rng, T, sparks };
}

// Mama (ab F10): ältere Frau, Dutt grau-braun, Strickjacke
export const MAMA = { ...NEBEN, bauch: 0.55, doppelkinn: 0.15, hautfarbe: 0.05, oberteil: 'tshirt', frisur: 'buzz', brille: 'neu' };
export function addMama(d) { addBun(d, 0x8a7a70); const cm = M({ color: 0xb85a6a, roughness: 0.9 }); const g = new THREE.Group(); g.add(box(0.46, 0.5, 0.33, cm, 0, 0.25, -0.01, 0.08)); g.add(box(0.06, 0.48, 0.01, M({ color: 0x8a3a4a }), 0, 0.25, 0.165)); d.userData.torso.add(g); return d; }
export function apron(d, col = 0xf4f0e6) { const ap = box(0.38, 0.55, 0.02, M({ color: col, roughness: 0.8 }), 0, 0.05, 0.2, 0.01); d.userData.torso.add(ap); return ap; }
// Stand nach F9 (Outfit + Haare)
export const NACH9 = { ...NACH7, oberteil: 'hemd', hose: 'jeans', schuhe: 'sneaker', flecken: 0, bart: 0, rueckenhaare: 0, bauchhaare: 0 };
