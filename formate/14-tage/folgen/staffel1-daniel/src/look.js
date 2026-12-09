// Look-Prüfung: Schlüssel-Einstellungen aus dem Skript von Folge 1 + Tag-14-Vergleich + Beispiel Folge 3
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { createDaniel, pose, TAG1, GEPFLEGT } from './daniel.js';
import { buildZimmer } from './zimmer.js';
import { T, M, box, cyl, sphere } from './tex.js';
import * as HUD from './hud.js';

const E = await createEngine(); const { W, H } = E; const s = W / 1080;
await document.fonts.load('bold 60px "Comic Relief"').catch(() => {}); await document.fonts.load('40px "Noto Color Emoji"').catch(() => {});
const out = document.createElement('canvas'); out.id = 'out'; out.width = W; out.height = H; document.body.appendChild(out); const ox = out.getContext('2d');
const V = (...a) => new THREE.Vector3(...a);

// ---------- Licht ----------
const NIGHT = { skyTop: 0x0a1028, skyHor: 0x1a2448, fog: 0x0a1028, fogD: 0.0, key: [0x9ab4ff, 0.45, [0.3, 0.9, 0.5]], hemi: [0x7a8ed0, 0x3a2a3a, 1.0], fill: 0.18, rim: [0x8ab0ff, 0.6], env: 0.35, clouds: false, stars: false, vig: 0.3, bloom: 0.32, exp: 1.12, sat: 1.18, con: 1.06 };
const DAYROOM = { skyTop: 0x3f86e8, skyHor: 0xcfe9ff, fog: 0xdcecff, fogD: 0.0015, key: [0xfff1dc, 2.0, [-0.15, 0.85, 0.55]], hemi: [0xf2f6ff, 0xc8b49a, 1.25], fill: 0.4, rim: [0xfff0d0, 0.4], env: 0.85, clouds: true, stars: false, vig: 0.14, bloom: 0.14, exp: 1.0, sat: 1.15, con: 1.05 };
const STUDIO = { skyTop: 0x4fa3f0, skyHor: 0xcfe9ff, fog: 0xdcecff, fogD: 0.0, key: [0xfff1dc, 2.4, [-0.3, 0.7, 0.9]], hemi: [0xeaf2ff, 0x9a8a78, 1.15], fill: 0.55, rim: [0xffffff, 0.9], env: 0.8, clouds: false, stars: false, vig: 0.08, bloom: 0.08, exp: 1.0, sat: 1.12, con: 1.05 };
const PHOTO = { skyTop: 0x5aa0f0, skyHor: 0xd8ecff, fog: 0xdcecff, fogD: 0.002, key: [0xffe8c8, 2.6, [-0.5, 0.6, 0.8]], hemi: [0xeaf2ff, 0xa89880, 1.1], fill: 0.4, rim: [0xfff0d0, 0.5], env: 0.8, clouds: true, stars: false, vig: 0.1, bloom: 0.12, exp: 1.02, sat: 1.0, con: 1.0 };

// ---------- Welt ----------
const Z = buildZimmer(E);
const dBed = createDaniel(TAG1); E.scene.add(dBed);
const dMain = createDaniel(TAG1); E.scene.add(dMain);
const d14 = createDaniel(GEPFLEGT); E.scene.add(d14);
const F3 = { ...TAG1, stink: 0.35, fliegen: 0, haarFett: 0.35, flecken: 0.5, oberteil: 'nackt', headset: false };
const dF3 = createDaniel(F3); E.scene.add(dF3);
// Abi-Foto: junger Daniel vor Backsteinwand (Foto-Set bei x = 60)
const YOUNG = { ...GEPFLEGT, bauch: 0, frisur: 'mittelscheitel', oberteil: 'tshirt', brille: 'alt', pickel: 0.15, augenringe: 0, muede: 0.1, monobraue: 0.4, headset: false };
const dYoung = createDaniel(YOUNG); E.scene.add(dYoung);
const photo = new THREE.Group(); photo.position.set(60, 0, 0); E.scene.add(photo);
{ const wall = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), M({ map: T.bricks(0xa8503a, 4, 3) })); wall.position.set(0, 2.5, -1.2); photo.add(wall); const gr = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), M({ map: T.gravel(0x9a948a, 4) })); gr.rotation.x = -Math.PI / 2; photo.add(gr); }
const hat = new THREE.Group(); hat.add(box(0.36, 0.02, 0.36, M({ color: 0x15151a, roughness: 0.6 }), 0, 0, 0), cyl(0.15, 0.15, 0.08, M({ color: 0x15151a }), 0, -0.04, 0, 20)); const tassel = cyl(0.006, 0.006, 0.14, M({ color: 0xf0c02a }), 0.16, -0.06, 0.1, 6); hat.add(tassel); hat.rotation.set(-0.15, 0.6, 0.08); hat.position.set(0, 0.35, 0); dYoung.userData.head.add(hat);
// Abstimmungs-Set (bei x = 200)
const vote = new THREE.Group(); vote.position.set(200, 0, 0); E.scene.add(vote);
const vbg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6.0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(HUD.voteBackground()), toneMapped: false })); vbg.material.map.colorSpace = THREE.SRGBColorSpace; vbg.position.set(0, 1.1, -1.2); vote.add(vbg);
const vfloor = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.ShadowMaterial({ opacity: 0.35 })); vfloor.rotation.x = -Math.PI / 2; vfloor.receiveShadow = true; vote.add(vfloor);
const dVL = createDaniel(TAG1), dVR = createDaniel(TAG1); vote.add(dVL, dVR);
const chrome = new THREE.MeshStandardMaterial({ color: 0xdadfe6, metalness: 0.9, roughness: 0.2 });
const shower = new THREE.Group(); shower.add(cyl(0.015, 0.018, 0.18, chrome, 0, -0.06, 0, 10)); const sh2 = cyl(0.06, 0.05, 0.03, chrome, 0, 0.05, 0.03, 20); sh2.rotation.x = 1.2; shower.add(sh2);
const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, -0.15, 0), V(0.05, -0.4, 0.05), V(-0.05, -0.7, 0.1), V(0.1, -0.9, 0.1)]), 20, 0.008, 6), chrome); shower.add(hose);
const bag = new THREE.Group(); const bagM = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.25, metalness: 0.1 }); const bb = sphere(0.17, bagM, 0, -0.22, 0, 20); bb.scale.set(1, 1.25, 0.95); bag.add(bb, cyl(0.02, 0.05, 0.08, bagM, 0, -0.02, 0, 10)); for (const sx of [-1, 1]) { const ear = sphere(0.03, bagM, sx * 0.03, 0.03, 0, 8); ear.scale.set(0.6, 1.4, 0.6); bag.add(ear); }

// ---------- Helfer ----------
const all = [dBed, dMain, d14, dF3, dYoung];
function hideAll() { all.forEach(d => d.visible = false); Z.laptop.visible = false; }
function place(d, p, ry = 0, ps = {}, face = 'neutral', t = 1.3) { d.visible = true; d.position.set(...p); d.rotation.set(0, ry, 0); d.userData.setFace(face); pose(d, ps); d.userData.update(t); d.updateMatrixWorld(true); return d; }
function proj(v) { const p = v.clone().project(E.cam); if (p.z > 1) return null; return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
const wpos = (o, l = [0, 0, 0]) => { o.updateMatrixWorld(true); return o.localToWorld(V(...l)); };
const cam = (pos, tgt, fov = 46, shadow) => ({ pos: V(...pos), target: V(...tgt), fov, shadow });
let snap = null; // Bild für das Polaroid
function render(c, mode) { const m = E.setMode('inside', mode); E.render(c, m); E.cam.updateMatrixWorld(); return m; }
function compose(c, mode, draw) { render(c, mode); ox.clearRect(0, 0, W, H); ox.drawImage(E.renderer.domElement, 0, 0); if (draw) draw(ox); }
const hud1 = { tag: 1, tage: 14, catfish: 100, ringe: {} };

function bedScene() {
  hideAll(); Z.set({ licht: 'nacht' }); const bed = Z.A.bed; const bl = bed.userData.blanket; bl.scale.set(1, 1, 0.3); bl.position.z = 0.82;
  const d = place(dBed, [-1.66, 0.64, 0.0], 0, { lie: true, laptopLie: true }, 'neutral'); d.rotation.set(-Math.PI / 2 + 0.12, 0, 0); d.userData.head.rotation.x = 0.55; d.updateMatrixWorld(true); d.userData.update(1.3);
  const belly = wpos(d.userData.torso, [0, 0.24, 0.42]); Z.laptop.visible = true; Z.laptop.position.copy(belly); Z.laptop.rotation.set(-0.1, Math.PI, 0); Z.laptop.userData.lid.rotation.x = -0.35; Z.laptop.userData.light.intensity = 1.8;
  return d;
}

window.VIEWS = [
  { name: 'f1_0003_reveal', f() { const d = bedScene(); compose(cam([-0.55, 2.2, 0.55], [-1.62, 0.6, -1.05], 54, 5), NIGHT, x => { HUD.drawHUD(x, s, hud1); HUD.caption(x, s, W, H, [['das', 0], ['ist', 0], ['daniel.', 'gelb']]); }); } },
  { name: 'f1_0006_gesicht', f() { const d = bedScene(); const h = wpos(d.userData.head, [0, 0.17, 0]); compose(cam([h.x + 0.4, h.y + 0.9, h.z + 0.85], [h.x, h.y + 0.08, h.z + 0.05], 40, 3), NIGHT, x => { HUD.drawHUD(x, s, hud1); HUD.caption(x, s, W, H, [['daniel', 0], ['ist', 0], ['26.', 'gelb']]); }); } },
  { name: 'f1_0008_chat', f() { const d = bedScene(); compose(cam([-0.45, 2.35, 1.05], [-1.62, 0.62, -0.85], 54, 5), NIGHT, x => { x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, 0, W, H); HUD.drawHUD(x, s, hud1); HUD.chatCard(x, s, W, H, [{ text: 'kanns kaum erwarten dich endlich zu sehen 🥺' }], 1, { y: 620 }); HUD.caption(x, s, W, H, [['eine', 0], ['freundin.', 'gelb']], 1, 0.74); }); } },
  { name: 'f1_0013_ticket', f() { hideAll(); Z.set({ licht: 'nacht' }); place(dMain, [0.6, 0, 0.1], -0.4, {}, 'shock'); compose(cam([0.2, 1.5, 1.85], [0.5, 1.2, 0], 48, 5), NIGHT, x => { x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(0, 0, W, H); HUD.drawHUD(x, s, hud1); HUD.ticket(x, s, W, H, 1); HUD.caption(x, s, W, H, [['sie', 0], ['hat', 0], ['gebucht.', 'gelb']], 1, 0.74); }); } },
  { name: 'f1_0016_polaroid', f() { hideAll(); place(dYoung, [60, 0, 0], 0.15, { present: true }, 'grin'); render(cam([60.1, 1.62, 2.6], [60.05, 1.6, 0], 40, 4), PHOTO); snap = document.createElement('canvas'); snap.width = W; snap.height = H; snap.getContext('2d').drawImage(E.renderer.domElement, 0, 0);
    hideAll(); compose(cam([60.1, 1.45, 2.2], [60.05, 1.25, 0], 40, 4), PHOTO, x => { // Hintergrund: Karopapier
      x.fillStyle = '#f4f1e6'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(90,130,200,0.35)'; x.lineWidth = 2 * s; for (let i = 0; i < W; i += 36 * s) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let j = 0; j < H; j += 36 * s) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }
      HUD.drawHUD(x, s, hud1); HUD.polaroid(x, s, W, H, snap, 'dani abi 2018 :)', 1, { y: 900 }); HUD.caption(x, s, W, H, [['nur', 0], ['dieses', 'rot'], ['foto.', 'rot']], 1, 0.8); }); } },
  { name: 'f1_0019_heute', f() { hideAll(); Z.set({ licht: 'nacht' }); const d = place(dMain, [0.15, 0, 0.35], -0.25, {}, 'neutral', 2.1); compose(cam([-0.15, 1.05, 3.55], [0.12, 0.92, 0.3], 50, 5), NIGHT, x => { HUD.drawHUD(x, s, hud1);
      const fly = d.userData.fx.userData.flies[2]; HUD.arrowLabel(x, s, 'UNTERMIETER', proj(wpos(fly)), [250, 560]); const toe = wpos(d.userData.feet[1], [0.03, 0, 0.19]); HUD.arrowLabel(x, s, 'KRALLEN', proj(toe), [250, 1540]);
      HUD.caption(x, s, W, H, [['daniel', 0], ['heute.', 'rot']], 1, 0.6); }); } },
  { name: 'f1_0027_zimmer', f() { hideAll(); Z.set({ licht: 'nacht' }); compose(cam([0.55, 1.75, 1.9], [-0.75, 0.75, -1.3], 64, 6), NIGHT, x => { HUD.drawHUD(x, s, hud1);
      HUD.arrowLabel(x, s, 'SEIT 2022', proj(Z.A.rollladen), [760, 560]); HUD.arrowLabel(x, s, 'PFAND: 53 €', proj(Z.A.pfand), [780, 1500]); HUD.arrowLabel(x, s, 'SCHIMMEL', proj(Z.A.schimmel), [220, 560]);
      HUD.caption(x, s, W, H, [['seit', 0], ['2022.', 'rot']], 1, 0.68); }); } },
  { name: 'f1_0030_kakerlake', f() { hideAll(); Z.set({ licht: 'nacht' }); const p = wpos(Z.roach); compose(cam([p.x + 0.35, p.y + 0.3, p.z + 0.55], [p.x, p.y + 0.03, p.z], 38, 1.5), NIGHT, x => { HUD.drawHUD(x, s, hud1); HUD.arrowLabel(x, s, 'MITARBEITER DES MONATS', proj(p.clone().add(V(0, 0.05, 0))), [540, 620]); HUD.caption(x, s, W, H, [['sein', 0], ['mitbewohner.', 'gelb']], 1, 0.72); }); } },
  { name: 'f1_0049_alarm', f() { hideAll(); Z.set({ licht: 'nacht' }); Z.A.chair.rotation.y = Math.PI + 0.35; const c = Z.A.chair.position; const d = place(dMain, [c.x - 0.02, 0, c.z - 0.05], Math.PI + 0.35, { sit: true, seatH: 0.62, typing: true }, 'angst'); const h = wpos(d.userData.head, [0, 0.17, 0]);
      compose(cam([h.x - 0.55, h.y + 0.05, h.z - 1.55], [h.x, h.y - 0.1, h.z], 44, 3), NIGHT, x => { HUD.drawHUD(x, s, { ...hud1, alarm: 0.07, pop: { catfish: 0.5 } }); x.fillStyle = 'rgba(255,40,40,0.16)'; x.fillRect(0, 0, W, H); HUD.caption(x, s, W, H, [['hundert', 'rot'], ['prozent.', 'rot']], 1, 0.68); }); } },
  { name: 'f1_0057_abstimmung', f() { hideAll(); dVL.position.set(-0.5, 0, 0); dVR.position.set(0.5, 0, 0); [dVL, dVR].forEach((d, i) => { d.visible = true; d.rotation.y = i ? -0.18 : 0.18; d.userData.setFace(i ? 'angst' : 'grin'); pose(d, { hold: true }); d.userData.update(1.1 + i); });
      dVL.userData.hands[0].add(shower); shower.position.set(0, -0.05, 0.03); shower.rotation.set(-1.2, 0, 0); dVR.userData.hands[0].add(bag); bag.position.set(0, -0.06, 0.02);
      compose(cam([200, 1.0, 7.8], [200, 1.0, 0], 33, 3), STUDIO, x => { HUD.voteOverlay(x, s, W, H, [{ wort: 'DUSCHEN', zeile: '19 Tage. Die Fliegen zahlen Miete.' }, { wort: 'AUFRÄUMEN', zeile: '212 Flaschen. Die Kakerlake hat Kinder.' }], { bonus: '🪳 BONUS: Gib der Kakerlake einen Namen!' }); }); } },
  { name: 'f3_beispiel_ergebnis', f() { hideAll(); Z.set({ licht: 'lampe', muell: 1, name: 'Günther' }); const d = place(dF3, [-0.1, 0, 0.5], Math.PI - 0.35, {}, 'neutral', 1.6); compose(cam([0.35, 1.3, 2.3], [-0.1, 1.1, 0.4], 46, 5), { ...DAYROOM, key: [0xfff1dc, 0.6, [0.3, 0.8, 0.6]], exp: 1.05, clouds: false }, x => {
      HUD.drawHUD(x, s, { tag: 3, tage: 12, catfish: 90, ringe: { hygiene: 0.4 }, pop: { ring: 'hygiene', k: 0.45 } }); HUD.comment(x, s, W, H, 'crimsonkev', 'DUSCHEN!!! der arme mitbewohner 😭', 1, { y: 470, tag: '· Folge 1' });
      HUD.arrowLabel(x, s, 'TEPPICH', proj(wpos(d.userData.torso, [0, 0.35, -0.2])), [300, 1260]); HUD.caption(x, s, W, H, [['rückenhaare.', 'rot']], 1, 0.75); }); } },
  { name: 'tag14_ziel', f() { hideAll(); Z.set({ licht: 'tag', muell: 0, schimmel: 0, rollladen: 1, kakerlake: false, bettAlt: 0 }); place(d14, [0.1, 0, 0.3], -0.15, {}, 'grin'); compose(cam([0.25, 1.35, 2.9], [0.05, 1.1, 0], 46, 5), DAYROOM, x => { HUD.drawHUD(x, s, { tag: 14, tage: 0, catfish: 0, ringe: { hygiene: 1, zimmer: 1, haut: 1, haare: 1, fitness: 1, style: 1 } }); HUD.fixStamp(x, s, W, H, 'FIX', 0.5); HUD.caption(x, s, W, H, [['bereit', 0], ['für', 0], ['lea.', 'gruen']], 1, 0.72); }); } },
];
window.renderView = async (i) => { Z.A.bed.userData.blanket.scale.set(1, 1, 1); Z.A.bed.userData.blanket.position.z = 0.25; Z.A.chair.rotation.y = 0.5; window.VIEWS[i].f(); };
window.ready = true;
