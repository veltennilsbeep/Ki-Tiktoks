// Zahnarztpraxis „Praxis Lächeln“ (frei erfunden) + Straße davor. Liegt bei x = ZX = 250.
// Behandlungsraum lokal: x −2,6 … 2,6, z −2,4 … 2,4, Höhe 2,8. Große Fenster vorne (z = +2,4) mit Blick auf die Straße.
// Behandlungsstuhl in der Mitte (A.chair, Fuß nach +x), Kopf des Patienten bei ca. (−0,55, 0,95, 0). Schränke + Waschbecken an der Rückwand,
// Röntgen-Leuchtkasten links, Wartebereich hinter der Glastür (rechts). Außen: Praxisgebäude mit Schild, Gehweg, Fahrbahn, Häuserzeile gegenüber, Ring + Hügel.
import * as THREE from 'three';
import { T, M, box, cyl, sphere, rng, gable } from './tex.js';
import { facade, tree, car, lamp, asphalt, paving, signTex, plant, bottle, stripes } from './friseur.js';

export const ZX = 250;
const RW = 2.6, RD = 2.4, RH = 2.8;
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function ctex(c, rx = 1, ry = 1) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
function floorTex() { const [c, x] = cv(512, 512); const r = rng(21); x.fillStyle = '#b8c8cc'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,40,60' : '255,255,255'},${r() * 0.06})`; x.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); }
  for (let k = 0; k < 3000; k++) { x.fillStyle = `rgba(60,90,100,${r() * 0.08})`; x.fillRect(r() * 512, r() * 512, 2, 2); } x.strokeStyle = 'rgba(120,150,160,0.7)'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, 512); x.stroke(); x.beginPath(); x.moveTo(0, i * 128); x.lineTo(512, i * 128); x.stroke(); } return ctex(c, 5, 5); }
function wallTex() { const [c, x] = cv(512, 512); const r = rng(5); x.fillStyle = '#cfe2de'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(0,40,40,${r() * 0.025})`; x.fillRect(r() * 512, r() * 512, 2, 2); } x.fillStyle = '#5ec2b8'; x.fillRect(0, 300, 512, 18); return ctex(c, 3, 1); }
function toothPoster() { const [c, x] = cv(512, 720); x.fillStyle = '#f4fbfa'; x.fillRect(0, 0, 512, 720); x.fillStyle = '#1f8a82'; x.font = 'bold 52px Poppins'; x.textAlign = 'center'; x.fillText('DEIN ZAHN', 256, 70);
  x.fillStyle = '#ffffff'; x.strokeStyle = '#1f8a82'; x.lineWidth = 8; x.beginPath(); x.moveTo(146, 180); x.quadraticCurveTo(256, 120, 366, 180); x.quadraticCurveTo(400, 300, 350, 400); x.lineTo(320, 600); x.quadraticCurveTo(300, 640, 280, 600); x.lineTo(256, 470); x.lineTo(232, 600); x.quadraticCurveTo(212, 640, 192, 600); x.lineTo(162, 400); x.quadraticCurveTo(112, 300, 146, 180); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#f4b8b0'; x.beginPath(); x.ellipse(256, 300, 60, 90, 0, 0, 7); x.fill(); x.font = 'bold 26px Poppins'; x.fillStyle = '#333'; x.textAlign = 'left'; x.fillText('Schmelz', 380, 210); x.fillText('Nerv', 380, 320); x.fillText('Wurzel', 360, 560);
  x.font = 'bold 34px Poppins'; x.textAlign = 'center'; x.fillStyle = '#1f8a82'; x.fillText('2× TÄGLICH PUTZEN!', 256, 690); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function xrayTex() { const [c, x] = cv(512, 256); x.fillStyle = '#0c1418'; x.fillRect(0, 0, 512, 256); x.fillStyle = 'rgba(220,240,255,0.85)'; for (let i = 0; i < 14; i++) { const px = 40 + i * 31, w = 24; x.beginPath(); x.roundRect(px, 70, w, 50, 8); x.fill(); x.beginPath(); x.roundRect(px, 136, w, 50, 8); x.fill(); }
  x.fillStyle = '#0c1418'; x.fillRect(40 + 8 * 31, 70, 24, 50); x.fillStyle = 'rgba(255,80,80,0.9)'; x.font = 'bold 30px Poppins'; x.fillText('?!', 40 + 8 * 31, 60); x.fillStyle = 'rgba(200,220,240,0.6)'; x.font = '20px Poppins'; x.fillText('PATIENT: D.', 20, 236); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function clockTex() { const [c, x] = cv(256, 256); x.fillStyle = '#fff'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.strokeStyle = '#222'; x.lineWidth = 10; x.stroke(); x.fillStyle = '#222'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.fillRect(128 + Math.sin(a) * 98 - 4, 128 - Math.cos(a) * 98 - 10, 8, 20); }
  x.lineWidth = 9; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + 50, 128 - 30); x.stroke(); x.lineWidth = 6; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 - 10, 40); x.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// --- Requisiten (exportiert für das Video) ---
export function gasMask() { const g = new THREE.Group(); const rub = M({ color: 0x3a4a3a, roughness: 0.7 }), glass = new THREE.MeshStandardMaterial({ color: 0x9ac8d8, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.55 });
  const face = sphere(0.17, rub, 0, 0.14, 0.06, 20); face.scale.set(1.05, 1.1, 0.75); g.add(face);
  for (const s of [-1, 1]) { const ey = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 20), glass); ey.rotation.x = Math.PI / 2; ey.position.set(s * 0.06, 0.19, 0.18); g.add(ey); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.01, 8, 20), M({ color: 0x1a1a1a })); rim.position.set(s * 0.06, 0.19, 0.19); g.add(rim); }
  const filt = cyl(0.055, 0.06, 0.09, M({ color: 0x5a6a4a, roughness: 0.5 }), 0, 0.06, 0.22, 18); filt.rotation.x = Math.PI / 2 - 0.4; g.add(filt); for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.006, 6, 18), M({ color: 0x2a2a2a })); r.position.set(0, 0.06 - i * 0.012, 0.21 + i * 0.03); r.rotation.x = -0.4; g.add(r); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
export function sunglasses() { const g = new THREE.Group(); const fm = M({ color: 0x111111, roughness: 0.3 }), lm = new THREE.MeshStandardMaterial({ color: 0x101018, roughness: 0.05, metalness: 0.8 });
  for (const s of [-1, 1]) { const l = box(0.075, 0.048, 0.008, lm, s * 0.06, 0.185, 0.185, 0.015); g.add(l); const arm = box(0.006, 0.008, 0.17, fm, s * 0.11, 0.19, 0.1); g.add(arm); } g.add(box(0.04, 0.01, 0.01, fm, 0, 0.2, 0.188)); return g; }
export function mouthMask() { const g = new THREE.Group(); const m = M({ color: 0x8ad0f0, roughness: 0.8 }); const p = sphere(0.16, m, 0, 0.09, 0.06, 18); p.scale.set(0.95, 0.55, 0.75); g.add(p); for (const s of [-1, 1]) g.add(box(0.005, 0.005, 0.16, M({ color: 0xffffff }), s * 0.14, 0.13, 0.0)); return g; }
export function labCoat(d) { const cm = M({ color: 0xf6f8fa, roughness: 0.75 }); const g = new THREE.Group(); const b = box(0.42, 0.62, 0.3, cm, 0, 0.2, 0.0, 0.08); g.add(b); g.add(box(0.03, 0.5, 0.01, M({ color: 0xdfe6ea }), 0, 0.2, 0.155));
  for (let i = 0; i < 4; i++) g.add(sphere(0.008, M({ color: 0xc0c8cc }), 0.03, 0.38 - i * 0.12, 0.157, 8)); g.add(box(0.1, 0.07, 0.01, M({ color: 0xffffff }), -0.12, 0.33, 0.156)); const pen = cyl(0.006, 0.006, 0.09, M({ color: 0x2a6ad0 }), -0.1, 0.37, 0.16, 6); g.add(pen);
  const tag = box(0.08, 0.03, 0.005, M({ color: 0x5ec2b8 }), 0.12, 0.36, 0.157); g.add(tag); d.userData.torso.add(g); return g; }
export function floss() { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, emissive: 0xffffff, emissiveIntensity: 0.15 }); const L = cyl(0.0018, 0.0018, 0.34, m, 0, 0, 0, 5); L.rotation.z = Math.PI / 2; g.add(L); return g; }
export function pizzaBit() { const g = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.05, 0.012); sh.lineTo(0.0, 0.03); sh.closePath(); const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: false });
  g.add(new THREE.Mesh(geo, M({ color: 0xe8b860, roughness: 0.6 }))); g.add(sphere(0.007, M({ color: 0xb82a1a, roughness: 0.4 }), 0.018, 0.013, 0.01, 8)); const mold = sphere(0.006, M({ color: 0x6a9a4a }), 0.032, 0.008, 0.009, 8); g.add(mold); return g; }
export function uvLamp() { const g = new THREE.Group(); const w = M({ color: 0xf2f4f6, roughness: 0.3, metalness: 0.2 }); g.add(box(0.14, 0.06, 0.06, w, 0, 0, 0, 0.02)); const glow = new THREE.MeshStandardMaterial({ color: 0x4060ff, emissive: 0x3a6aff, emissiveIntensity: 0 }); const pan = box(0.12, 0.035, 0.012, glow, 0, 0, 0.032, 0.006); g.add(pan); g.userData.glow = glow;
  g.add(cyl(0.012, 0.012, 0.45, w, 0, 0.24, -0.02, 10)); return g; }
function dentalChair() { const g = new THREE.Group(); const up = M({ color: 0x2aa89c, roughness: 0.35 }), base = M({ color: 0xf2f4f6, roughness: 0.25, metalness: 0.1 }), chrome = M({ color: 0xd8dce2, metalness: 0.9, roughness: 0.2 });
  g.add(box(0.7, 0.06, 0.5, base, 0.1, 0.03, 0, 0.02)); g.add(cyl(0.1, 0.12, 0.4, base, 0, 0.25, 0, 18)); // Fuß + Säule
  g.add(box(0.55, 0.1, 0.56, up, 0, 0.5, 0, 0.04)); // Sitz (Blick +x)
  const back = new THREE.Group(); back.position.set(-0.26, 0.52, 0); back.rotation.z = 0.95; g.add(back); back.add(box(0.1, 0.72, 0.52, up, -0.04, 0.36, 0, 0.04)); back.add(box(0.08, 0.2, 0.26, up, -0.04, 0.82, 0, 0.04));
  const leg = new THREE.Group(); leg.position.set(0.26, 0.5, 0); leg.rotation.z = 0.15; g.add(leg); leg.add(box(0.62, 0.08, 0.5, up, 0.31, 0, 0, 0.035));
  for (const s of [-1, 1]) g.add(box(0.35, 0.05, 0.07, up, 0.02, 0.68, s * 0.31, 0.02), box(0.03, 0.16, 0.03, chrome, 0.02, 0.6, s * 0.31));
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return g; }

export function buildZahnarzt(E) {
  const root = new THREE.Group(); root.name = 'Zahnarzt'; root.position.set(ZX, 0, 0); E.scene.add(root); const r = rng(77); const A = {};
  const noCast = []; const add = (o, cast = true) => { root.add(o); if (!cast) noCast.push(o); return o; };
  // --- Raum ---
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(RW * 2, RD * 2), M({ map: floorTex(), roughness: 0.25, envMapIntensity: 0.6 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; add(fl);
  const wallM = M({ map: wallTex(), roughness: 0.85 });
  const wall = (w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallM); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; add(m, false); };
  wall(RW * 2, RH, 0, RH / 2, -RD, 0); wall(RD * 2, RH, -RW, RH / 2, 0, Math.PI / 2);
  // rechte Wand: Glaswand mit Tür zum Wartezimmer
  const frameM = M({ color: 0xf2f4f6, roughness: 0.3 }); const glassM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, roughness: 0.03, depthWrite: false, envMapIntensity: 0.6 });
  for (const z of [-RD, -0.8, 0.4, RD]) add(box(0.08, RH, 0.08, frameM, RW, RH / 2, z), false); add(box(0.08, 0.1, RD * 2, frameM, RW, 2.2, 0), false); add(box(0.08, 0.6, RD * 2, frameM, RW, RH - 0.3, 0), false);
  for (const [a, b] of [[-RD, -0.8], [0.4, RD]]) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(b - a, 2.15), glassM); gl.rotation.y = -Math.PI / 2; gl.position.set(RW, 1.1, (a + b) / 2); add(gl, false); }
  const doorG = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.1), glassM); doorG.rotation.y = -Math.PI / 2; doorG.position.set(RW, 1.05, -0.2); add(doorG, false); add(box(0.06, 0.3, 0.03, M({ color: 0xb0b8bc, metalness: 0.8, roughness: 0.2 }), RW - 0.04, 1.05, 0.25), false);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(RW * 2, RD * 2), M({ color: 0xf6f8f8 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = RH; add(ceil, false);
  for (const z of [-1.2, 0.6]) { add(box(1.2, 0.04, 0.6, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf4fbff, emissiveIntensity: 0.8 }), 0, RH - 0.02, z), false); const pt = new THREE.PointLight(0xf4f8ff, 1.1, 6, 1.4); pt.position.set(0, RH - 0.3, z); root.add(pt); }
  // Fensterfront (z = +RD): Brüstung, drei große Fenster, Lamellen
  add(box(RW * 2, 0.9, 0.2, wallM, 0, 0.45, RD), false); add(box(RW * 2, 0.5, 0.2, wallM, 0, RH - 0.25, RD), false); for (const x of [-RW, -0.9, 0.9, RW]) add(box(0.22, RH, 0.2, wallM, x, RH / 2, RD), false);
  add(box(RW * 2, 0.04, 0.3, M({ color: 0xffffff, roughness: 0.3 }), 0, 0.92, RD - 0.05), false);
  for (const [a, b] of [[-RW + 0.11, -1.01], [-0.79, 0.79], [1.01, RW - 0.11]]) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(b - a, RH - 1.4), glassM); gl.position.set((a + b) / 2, 0.9 + (RH - 1.4) / 2, RD); add(gl, false); add(box(b - a, 0.04, 0.05, frameM, (a + b) / 2, 1.6, RD - 0.02), false);
    for (let i = 0; i < 6; i++) add(box(b - a, 0.02, 0.06, M({ color: 0xf4f4f0, roughness: 0.5 }), (a + b) / 2, RH - 0.52 - i * 0.05, RD - 0.12), false); }
  const pf = plant(0.9); pf.position.set(-1.8, 0.94, RD - 0.15); add(pf); const pf2 = plant(0.8); pf2.position.set(1.9, 0.94, RD - 0.15); add(pf2);
  // Behandlungsstuhl
  const ch = dentalChair(); ch.position.set(0, 0, 0); add(ch); A.chair = ch;
  // Lampe an Deckenarm über dem Kopf
  const lampArm = new THREE.Group(); add(lampArm); const lm = M({ color: 0xf2f4f6, roughness: 0.3, metalness: 0.2 });
  lampArm.add(cyl(0.03, 0.03, 0.9, lm, -0.3, RH - 0.45, -0.3, 10)); const la = box(0.06, 0.06, 0.7, lm, -0.3, RH - 0.9, 0.0); lampArm.add(la); lampArm.add(cyl(0.025, 0.025, 0.3, lm, -0.3, RH - 1.05, 0.33, 8));
  const head = new THREE.Group(); head.position.set(-0.3, 1.62, 0.32); head.rotation.x = 0.9; lampArm.add(head); head.add(box(0.36, 0.08, 0.16, lm, 0, 0, 0, 0.04)); const lightM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6e0, emissiveIntensity: 1.6 }); head.add(box(0.3, 0.01, 0.12, lightM, 0, -0.045, 0, 0.004)); A.lampLight = lightM;
  const spot = new THREE.SpotLight(0xfff6e8, 3, 3, 0.5, 0.6, 1.2); spot.position.set(ZX - 0.3, 1.58, 0.3); spot.target.position.set(ZX - 0.55, 0.95, 0); E.scene.add(spot, spot.target); A.spot = spot;
  // Instrumententablett am Schwenkarm
  const tray = new THREE.Group(); tray.position.set(0.35, 1.02, 0.55); add(tray); tray.add(box(0.5, 0.03, 0.34, lm, 0, 0, 0, 0.01)); tray.add(cyl(0.03, 0.03, 1.0, lm, 0.15, -0.5, 0, 10));
  const steel = M({ color: 0xd0d4da, metalness: 0.9, roughness: 0.2 }); for (let i = 0; i < 6; i++) { const ins = cyl(0.006, 0.006, 0.16, steel, -0.18 + i * 0.07, 0.025, 0, 6); ins.rotation.x = Math.PI / 2; tray.add(ins); const tip = sphere(i === 0 ? 0.014 : 0.005, i === 0 ? M({ color: 0xc8d8e8, metalness: 1, roughness: 0.02 }) : steel, -0.18 + i * 0.07, 0.025, 0.085, 8); tray.add(tip); }
  tray.add(box(0.08, 0.04, 0.06, M({ color: 0x5ec2b8 }), 0.18, 0.035, -0.1, 0.01));
  // Speibecken + Becher
  const sp = new THREE.Group(); sp.position.set(-0.4, 0, -0.75); add(sp); sp.add(cyl(0.05, 0.05, 0.85, lm, 0, 0.43, 0, 12)); const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.15, 22, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M({ color: 0xffffff, roughness: 0.1, side: THREE.DoubleSide })); bowl.scale.y = 0.5; bowl.position.y = 0.92; sp.add(bowl); sp.add(cyl(0.03, 0.025, 0.08, M({ color: 0x8ad0f0, roughness: 0.4 }), 0.12, 0.96, 0, 12));
  // Schränke + Arbeitsplatte + Waschbecken an der Rückwand
  add(box(4.4, 0.85, 0.55, M({ color: 0xf4f6f6, roughness: 0.35 }), 0.2, 0.43, -RD + 0.28)); add(box(4.5, 0.05, 0.6, M({ color: 0x5ec2b8, roughness: 0.25 }), 0.2, 0.88, -RD + 0.3));
  for (let i = 0; i < 8; i++) add(box(0.5, 0.75, 0.01, M({ color: 0xffffff, roughness: 0.3 }), -1.75 + i * 0.55, 0.45, -RD + 0.56), false); for (let i = 0; i < 8; i++) add(box(0.12, 0.02, 0.02, steel, -1.75 + i * 0.55, 0.7, -RD + 0.58), false);
  add(box(4.4, 0.6, 0.35, M({ color: 0xf4f6f6, roughness: 0.35 }), 0.2, 2.15, -RD + 0.18)); const sink = cyl(0.18, 0.15, 0.05, M({ color: 0xffffff, roughness: 0.1 }), 1.3, 0.9, -RD + 0.3, 20); add(sink); add(cyl(0.012, 0.012, 0.25, steel, 1.3, 1.02, -RD + 0.08, 8));
  const cols = [0x5ec2b8, 0xe8e8e8, 0x2a8ad0, 0xf0c02a, 0xe84a8a]; for (let i = 0; i < 9; i++) { const b = bottle(cols[i % 5], 0.1 + r() * 0.08, 0.025); b.position.set(-1.6 + i * 0.22, 0.9, -RD + 0.18); add(b); }
  for (let i = 0; i < 3; i++) add(box(0.22, 0.12, 0.18, M({ color: [0x8ad0f0, 0xf4f4f0, 0x5ec2b8][i] }), 0.3 + i * 0.26, 0.97, -RD + 0.25, 0.01));
  // Gebiss-Modell auf der Platte
  const jaw = new THREE.Group(); jaw.position.set(-0.6, 0.93, -RD + 0.3); add(jaw); const gum = M({ color: 0xe88a8a, roughness: 0.4 }), tw = M({ color: 0xffffff, roughness: 0.2 }); jaw.add(box(0.2, 0.04, 0.12, gum, 0, 0.02, 0, 0.02)); for (let i = 0; i < 8; i++) jaw.add(box(0.02, 0.03, 0.025, tw, -0.08 + i * 0.023, 0.055, 0.04, 0.006)); jaw.add(box(0.2, 0.04, 0.12, gum, 0, 0.12, -0.02, 0.02)); jaw.children[jaw.children.length - 1].rotation.x = -0.4;
  // Poster, Röntgen-Leuchtkasten, Uhr, Diplom
  const po = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.87), new THREE.MeshStandardMaterial({ map: toothPoster(), roughness: 0.8 })); po.position.set(-RW + 0.02, 1.65, -0.9); po.rotation.y = Math.PI / 2; add(po, false);
  add(box(0.04, 0.5, 0.95, M({ color: 0xe8eef0 }), -RW + 0.03, 1.6, 0.55), false); const xr = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.42), new THREE.MeshStandardMaterial({ map: xrayTex(), emissive: 0xffffff, emissiveMap: xrayTex(), emissiveIntensity: 0.9 })); xr.position.set(-RW + 0.06, 1.6, 0.55); xr.rotation.y = Math.PI / 2; add(xr, false); A.xray = xr;
  const ck = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.5 })); ck.position.set(-1.2, 2.3, -RD + 0.37); add(ck, false);
  const dip = box(0.4, 0.3, 0.02, M({ color: 0x3a2a1a }), 1.6, 1.65, -RD + 0.01); add(dip, false); add(box(0.34, 0.24, 0.01, M({ color: 0xf8f2e0 }), 1.6, 1.65, -RD + 0.025), false);
  // Rollhocker für den Zahnarzt
  const stool = new THREE.Group(); stool.position.set(-1.5, 0, 1.3); add(stool); stool.add(cyl(0.2, 0.2, 0.08, M({ color: 0x2aa89c, roughness: 0.4 }), 0, 0.55, 0, 20), cyl(0.03, 0.03, 0.5, steel, 0, 0.28, 0, 8)); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const l = box(0.25, 0.02, 0.03, steel, Math.cos(a) * 0.12, 0.04, Math.sin(a) * 0.12); l.rotation.y = -a; stool.add(l); }
  // --- Wartezimmer hinter der Glaswand (x = RW … RW + 3) ---
  const wr = new THREE.Group(); wr.position.set(RW, 0, 0); add(wr);
  const wfl = new THREE.Mesh(new THREE.PlaneGeometry(3.2, RD * 2), M({ map: floorTex(), roughness: 0.3 })); wfl.rotation.x = -Math.PI / 2; wfl.position.x = 1.6; wr.add(wfl);
  for (const [w, x, z, ry] of [[3.2, 1.6, -RD, 0], [RD * 2, 3.2, 0, -Math.PI / 2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, RH), wallM); m.position.set(x, RH / 2, z); m.rotation.y = ry; wr.add(m); }
  const wc = new THREE.Mesh(new THREE.PlaneGeometry(3.2, RD * 2), M({ color: 0xf6f8f8 })); wc.rotation.x = Math.PI / 2; wc.position.set(1.6, RH, 0); wr.add(wc);
  for (let i = 0; i < 5; i++) { const c = new THREE.Group(); c.position.set(2.9, 0, -1.8 + i * 0.75); c.rotation.y = -Math.PI / 2; wr.add(c); c.add(box(0.48, 0.06, 0.45, M({ color: 0x2aa89c, roughness: 0.4 }), 0, 0.46, 0, 0.02), box(0.48, 0.45, 0.06, M({ color: 0x2aa89c, roughness: 0.4 }), 0, 0.72, -0.2, 0.02), box(0.04, 0.44, 0.04, steel, -0.2, 0.22, 0), box(0.04, 0.44, 0.04, steel, 0.2, 0.22, 0)); }
  const aq = new THREE.Group(); aq.position.set(1.2, 0, -RD + 0.35); wr.add(aq); aq.add(box(1.0, 0.75, 0.45, M({ color: 0x3a3a40 }), 0, 0.38, 0)); aq.add(box(0.96, 0.5, 0.4, new THREE.MeshStandardMaterial({ color: 0x4ab0d8, transparent: true, opacity: 0.55, roughness: 0.05, emissive: 0x2a80a0, emissiveIntensity: 0.4 }), 0, 1.0, 0)); for (let i = 0; i < 5; i++) aq.add(sphere(0.03, M({ color: [0xff8a2a, 0xf0d02a, 0xff4a6a][i % 3] }), -0.35 + i * 0.17, 0.95 + (i % 2) * 0.12, 0.05, 8));
  const wp = plant(1.1); wp.position.set(2.85, 0, RD - 0.4); wr.add(wp); const mag = box(0.5, 0.42, 0.5, M({ color: 0xf4f4f0 }), 2.4, 0.21, 1.9); wr.add(mag); for (let i = 0; i < 3; i++) wr.add(box(0.2, 0.01, 0.27, M({ color: [0xe84a4a, 0x2a8ad0, 0xf0c02a][i] }), 2.4 + (i - 1) * 0.06, 0.43 + i * 0.012, 1.9));
  wr.add(box(3.2, 0.9, 0.2, wallM, 1.6, 0.45, RD), box(3.2, 0.5, 0.2, wallM, 1.6, RH - 0.25, RD)); const wgl = new THREE.Mesh(new THREE.PlaneGeometry(3.0, RH - 1.4), glassM); wgl.position.set(1.6, 0.9 + (RH - 1.4) / 2, RD); wr.add(wgl);
  const wpt = new THREE.PointLight(0xf4f8ff, 0.8, 5, 1.4); wpt.position.set(1.6, RH - 0.3, 0); wr.add(wpt);
  noCast.forEach(o => o.traverse(m => { if (m.isMesh) m.castShadow = false; }));
  // --- Draußen: Praxisgebäude (Front bei z = RD) ---
  const bld = new THREE.Group(); bld.position.set(1.4, 0, RD); add(bld); const BW = 9.0;
  const facM = M({ color: 0xf2f0ea, roughness: 0.9 }); bld.add(box(BW, 10.5 - RH, 0.3, facM, 0, RH + (10.5 - RH) / 2, -0.12)); // Obergeschosse; das Erdgeschoss bilden Praxis- und Wartezimmer-Front
  bld.add(box(0.6, RH, 0.3, facM, -BW / 2 + 0.3, RH / 2, -0.12)); bld.add(box(0.3, RH, 0.3, facM, BW / 2 - 0.15, RH / 2, -0.12));
  for (let fy = 4.2; fy < 10; fy += 2.7) for (const fx of [-3.2, -1.6, 0, 1.6, 3.2]) { bld.add(box(0.9, 1.3, 0.06, M({ color: 0x8ab0c8, roughness: 0.15, metalness: 0.4 }), fx, fy, 0.06)); bld.add(box(1.04, 0.08, 0.14, M({ color: 0xf4f2ea }), fx, fy - 0.7, 0.1)); }
  const roofS = gable(BW + 0.6, 2.4, 8.4, M({ map: T.roof(0x5a6a7a, 3, 2) })); roofS.position.set(0, 10.5, -4.1); bld.add(roofS); bld.add(box(BW, 10.5 - RH, 8, facM, 0, RH + (10.5 - RH) / 2, -4.4));
  const sign = box(4.2, 0.6, 0.14, M({ map: signTex('PRAXIS LÄCHELN', '#1f8a82', '#ffffff', 1024, 150, 96) }), -1.4, 3.15, 0.2); bld.add(sign); A.sign = sign;
  const toothSign = new THREE.Group(); toothSign.position.set(2.6, 3.1, 0.5); bld.add(toothSign); const ts = sphere(0.35, M({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.25, roughness: 0.3 }), 0, 0, 0, 18); ts.scale.set(1, 0.9, 0.5); toothSign.add(ts); for (const s of [-1, 1]) { const rt = cyl(0.12, 0.05, 0.45, M({ color: 0xffffff, roughness: 0.3 }), s * 0.15, -0.35, 0, 10); toothSign.add(rt); } toothSign.add(box(0.05, 0.05, 0.5, steel, 0, 0.1, -0.25));
  // Eingang rechts neben dem Wartezimmer
  bld.add(box(1.2, 2.3, 0.08, M({ color: 0x1f8a82, roughness: 0.4 }), 3.3, 1.15, 0.1)); bld.add(box(1.0, 1.8, 0.02, glassM, 3.3, 1.2, 0.15)); bld.add(box(0.6, 0.4, 0.02, M({ map: signTex('ZAHNARZT', '#ffffff', '#1f8a82', 512, 200, 80) }), 2.25, 1.5, 0.14));
  bld.add(box(1.6, 0.12, 1.0, M({ color: 0xb8b2a6 }), 3.3, 0.18, 0.5));
  const fcols = [0xf0d8a8, 0xd8b8a0, 0xc8d8e0, 0xe8c8c0, 0xd0e0c0, 0xf0e0c8, 0xc8c0d8];
  const shops = [{ name: 'APOTHEKE', bg: '#d8342a', fg: '#ffffff' }, null, { name: 'EISCAFÉ', bg: '#f4e8c8', fg: '#c84a8a', awning: stripes('#e84a8a', '#f4f0e6') }, { name: 'BÜCHER', bg: '#2a4a8a', fg: '#ffffff' }, null, { name: 'OPTIKER', bg: '#1a1a1a', fg: '#ffffff' }];
  let xr2 = 1.4 + BW / 2 + 0.05, xl = 1.4 - BW / 2 - 0.05; let si = 0;
  for (let i = 0; i < 6; i++) { const w = 5 + r() * 2.5, h = 9 + r() * 4; const fr = facade(w, h, fcols[i % fcols.length], r, shops[si++ % shops.length]); fr.position.set(xr2 + w / 2, 0, RD); add(fr); xr2 += w + 0.05; }
  for (let i = 0; i < 6; i++) { const w = 5 + r() * 2.5, h = 9 + r() * 4; const fr = facade(w, h, fcols[(i + 3) % fcols.length], r, shops[si++ % shops.length]); fr.position.set(xl - w / 2, 0, RD); add(fr); xl -= w + 0.05; }
  const ground = (w, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; add(m); return m; };
  ground(110, 3.0, M({ map: paving(), roughness: 0.85 }), 0, 0.12, RD + 1.5); add(box(110, 0.14, 0.18, M({ color: 0xa8a49a }), 0, 0.06, RD + 3.05));
  ground(110, 7.0, M({ map: asphalt(), roughness: 0.9 }), 0, 0.0, RD + 6.6); for (let i = -27; i < 27; i++) add(box(1.6, 0.01, 0.12, M({ color: 0xf4f4f0 }), i * 4, 0.012, RD + 6.6));
  for (let i = 0; i < 6; i++) add(box(0.5, 0.01, 3.2, M({ color: 0xf4f4f0 }), 8 + i * 0.9, 0.013, RD + 6.6)); // Zebrastreifen
  add(box(110, 0.14, 0.18, M({ color: 0xa8a49a }), 0, 0.06, RD + 10.15)); ground(110, 3.0, M({ map: paving(), roughness: 0.85 }), 0, 0.12, RD + 11.6);
  let xo = -55; let k = 0; while (xo < 55) { const w = 5.5 + r() * 2.5, h = 8 + r() * 6; const fr = facade(w, h, fcols[(k + 2) % fcols.length], r, k % 4 === 1 ? shops[(k >> 2) % 4] : null); fr.rotation.y = Math.PI; fr.position.set(xo + w / 2, 0, RD + 13.1); add(fr); xo += w + 0.05; k++; }
  for (let i = -6; i <= 6; i++) { const t1 = tree(r, 5 + r()); t1.position.set(i * 8 + 7, 0.1, RD + 2.6); add(t1); const t2 = tree(r, 5 + r()); t2.position.set(i * 8 - 1, 0.1, RD + 10.6); add(t2); const l = lamp(); l.position.set(i * 8 + 5.5, 0.1, RD + 2.75); add(l); }
  const carCols = [0xd8342a, 0x2a6ad0, 0xf0f0f0, 0x2a2a2a, 0x3a8a3a, 0xf0c02a, 0x8a8a90];
  for (let i = -6; i <= 6; i++) { if (i === 0 || i === 1) continue; const c = car(carCols[(i + 13) % carCols.length]); c.position.set(i * 6.5 + 1, 0, RD + 4.0); add(c); }
  for (let i = -5; i <= 5; i++) { const c = car(carCols[(i + 20) % carCols.length]); c.rotation.y = Math.PI; c.position.set(i * 7.3 - 2, 0, RD + 9.2); add(c); }
  ground(220, 240, M({ map: T.grass(0x6aae4a, 40) }), 0, -0.02, 0);
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; const R = 62 + r() * 12; const w = 8 + r() * 6, h = 10 + r() * 14; const b = box(w, h, 8, M({ color: fcols[i % fcols.length], roughness: 0.95 }), Math.cos(a) * R, h / 2, Math.sin(a) * R); b.rotation.y = -a; add(b); }
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; const R = 100 + r() * 12; const h = sphere(30 + r() * 15, M({ color: 0x5e9a48, roughness: 1 }), Math.cos(a) * R, -10, Math.sin(a) * R, 16); h.scale.set(1.6, 0.9, 1); h.castShadow = false; add(h); }
  root.updateMatrixWorld(true);
  const Z = { root, A, RW, RD, RH };
  Z.uv = (on) => { A.spot.color.set(on ? 0x5a7aff : 0xfff6e8); A.spot.intensity = on ? 8 : 3; A.lampLight.emissive.set(on ? 0x6a8aff : 0xfff6e0); };
  return Z;
}
