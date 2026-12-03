// Level 4 – Abandoned Office: langer Büroflur mit Fahrstuhl, Anrufbeantworter, schwarzen Fenstern, hellem Fallen-Fenster,
// Treppenhaustür (verschwindet), Toilette mit Kabinen (A, „office“); Großraumbüro mit eingestürztem Boden + Stahlträger (B, „pit“).
// Finale-Fahrstuhl mit Spiegel-Stahltüren am Ende des Flurs (A, z = +26).
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { load, textTex, rng } from './tex.js';
import { box, plane, std, elevator, setDoors, door } from './world_base.js';
export { setDoors };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI;

function ph(name, o = {}) { return std({ map: load(name + '_diff'), normalMap: load(name + '_nor', false), roughnessMap: load(name + '_rough', false), ...o }); }
function tileTex() {
  const t = textTex(512, 512, (c, w, h) => { const r = rng(5); c.fillStyle = '#9aa29e'; c.fillRect(0, 0, w, h); const n = 8, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 225 + Math.floor(r() * 14); c.fillStyle = `rgb(${v - 4},${v},${v - 2})`; c.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(i * s + 3, j * s + 3, s - 6, 4); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export function materials() {
  const M = {};
  M.carpet = std({ map: load('Backrooms_Carpet_01_Tintable'), normalMap: load('Backrooms_Carpet_01_Normal', false), roughnessMap: load('Backrooms_Carpet_01_Roughness', false), color: 0x7c8590, envMapIntensity: 0.12 });
  M.wall = ph('painted_plaster_wall', { color: 0xc8d2cc, envMapIntensity: 0.2 });
  M.wall2 = ph('plastered_wall_04', { color: 0xc4ccc6, envMapIntensity: 0.2 });
  M.ceil = std({ map: load('Backrooms_Ceiling_01_Color'), normalMap: load('Backrooms_Ceiling_01_Normal', false), color: 0xd8d8d2, envMapIntensity: 0.1 });
  M.panel = std({ map: load('Backrooms_Ceiling_03_Color'), emissiveMap: load('Backrooms_Ceiling_03_Emissive'), emissive: 0xf2f8ff, emissiveIntensity: 2.4 });
  M.panelOff = std({ map: load('Backrooms_Ceiling_03_Color'), color: 0x8a8f94 });
  M.base = std({ color: 0x2c2e31, roughness: 0.6, envMapIntensity: 0.3 });
  M.trim = std({ color: 0xc9cbc8, roughness: 0.5, envMapIntensity: 0.5 });
  M.alu = std({ color: 0xa8adb2, metalness: 0.85, roughness: 0.35, envMapIntensity: 0.9 });
  M.steel = M.alu;
  M.black = std({ color: 0x0a0a0a, roughness: 0.9 });
  M.wood = ph('dark_wood', { color: 0xc8b8a8 });
  M.tube = std({ color: 0xffffff, emissive: 0xf4f8ff, emissiveIntensity: 4 });
  M.glass = new THREE.MeshPhysicalMaterial({ color: 0x050608, roughness: 0.04, metalness: 0.1, envMapIntensity: 1.6, clearcoat: 1, clearcoatRoughness: 0.02 });
  M.daylight = std({ color: 0x000000, emissive: 0xeaf4ff, emissiveIntensity: 6 });
  M.doorMetal = ph('metal_plate', { color: 0x8c9496, metalness: 0.2, envMapIntensity: 0.4 });
  M.concrete = ph('concrete_floor_01', { color: 0x9a9892 });
  M.concreteDark = ph('concrete_floor_01', { color: 0x55534f });
  M.rust = ph('rusty_metal_02', { metalness: 0.6, envMapIntensity: 0.5 });
  M.tile = std({ map: tileTex(), roughness: 0.25, envMapIntensity: 0.6 });
  M.stall = std({ color: 0x9aa6aa, roughness: 0.45, envMapIntensity: 0.5, normalMap: load('metal_plate_nor', false), normalScale: new THREE.Vector2(0.2, 0.2) });
  M.ceramic = new THREE.MeshPhysicalMaterial({ color: 0xf4f4f0, roughness: 0.15, clearcoat: 1, envMapIntensity: 0.7 });
  M.fabric = std({ color: 0x5b6674, roughness: 0.95, normalMap: load('Backrooms_Carpet_01_Normal', false), normalScale: new THREE.Vector2(0.5, 0.5) });
  M.plastic = std({ color: 0x1d1f22, roughness: 0.45, envMapIntensity: 0.5 });
  M.beige = std({ color: 0xcfc7b4, roughness: 0.5, envMapIntensity: 0.4 });
  return M;
}

// ---------- Bausteine ----------
function ceilingLights(g, M, x0, x1, z0, z1, H, stepX = 2.4, stepZ = 2.4, skip = () => false) {
  const lamps = [], panels = [];
  plane(g, x1 - x0, z1 - z0, M.ceil, 1.2, V((x0 + x1) / 2, H, (z0 + z1) / 2), [PI / 2, 0, 0]);
  for (let x = x0 + stepX / 2; x < x1 - 0.1; x += stepX) for (let z = z0 + stepZ / 2; z < z1 - 0.1; z += stepZ) { if (skip(x, z)) continue; const p = box(g, 0.6, 0.02, 1.2, x, H - 0.012, z, M.panel, 1.2, { cast: false }); panels.push(p); lamps.push([x, H - 0.3, z]); }
  return { lamps, panels };
}
// Wand (Innenseite = lokale +z) mit Sockelleiste; holes = [[x0,x1,y0,y1]] Öffnungen
function wallH(g, M, len, H, pos, ry, holes = [], mat = M.wall) {
  const w = new THREE.Group(); w.position.copy(pos); w.rotation.y = ry; g.add(w);
  const xs = [-len / 2]; holes.forEach(h => xs.push(h[0], h[1])); xs.push(len / 2);
  for (let i = 0; i < xs.length; i += 2) { const a = xs[i], b = xs[i + 1]; if (b - a > 0.01) { plane(w, b - a, H, mat, 1.2, V((a + b) / 2, H / 2, 0), [0, 0, 0], { ou: a / 1.2 }); box(w, b - a, 0.1, 0.02, (a + b) / 2, 0.05, 0.01, M.base, 1, { cast: false }); } }
  for (const [a, b, y0, y1] of holes) { if (y0 > 0.01) { plane(w, b - a, y0, mat, 1.2, V((a + b) / 2, y0 / 2, 0), [0, 0, 0], { ou: a / 1.2 }); box(w, b - a, 0.1, 0.02, (a + b) / 2, 0.05, 0.01, M.base, 1, { cast: false }); } if (y1 < H - 0.01) plane(w, b - a, H - y1, mat, 1.2, V((a + b) / 2, (H + y1) / 2, 0), [0, 0, 0], { ou: a / 1.2, ov: y1 / 1.2 }); }
  return w;
}
// Fenster in der Wand (lokal: Wand bei z=0, Innenseite +z). kind: 'black' | 'day' | 'mirror'
function windowUnit(g, M, x, z, ry, kind, W = 1.3, Hh = 1.35, y0 = 0.95, res = 512) {
  const u = new THREE.Group(); u.position.set(x, 0, z); u.rotation.y = ry; g.add(u);
  const fr = 0.05;
  box(u, W + 2 * fr, fr, 0.1, 0, y0 - fr / 2, 0.02, M.alu, 1); box(u, W + 2 * fr, fr, 0.1, 0, y0 + Hh + fr / 2, 0.02, M.alu, 1);
  for (const s of [-1, 1]) box(u, fr, Hh, 0.1, s * (W / 2 + fr / 2), y0 + Hh / 2, 0.02, M.alu, 1);
  box(u, W + 0.2, 0.04, 0.18, 0, y0 - 0.07, 0.07, M.trim, 1); // Fensterbank
  box(u, 0.03, Hh, 0.05, 0, y0 + Hh / 2, 0.0, M.alu, 1); // Mittelsprosse
  let glass;
  if (kind === 'mirror') {
    glass = new Reflector(new THREE.PlaneGeometry(W, Hh), { textureWidth: res, textureHeight: Math.round(res * Hh / W), color: 0xa0a6ae, clipBias: 0.003 });
    glass.position.set(0, y0 + Hh / 2, -0.02); u.add(glass);
  } else if (kind === 'day') {
    glass = new THREE.Mesh(new THREE.PlaneGeometry(W, Hh), M.daylight); glass.position.set(0, y0 + Hh / 2, -0.03); u.add(glass);
    // Lamellen-Silhouetten (Jalousie halb oben)
    for (let i = 0; i < 9; i++) box(u, W - 0.02, 0.012, 0.02, 0, y0 + Hh - 0.04 - i * 0.055, 0.0, M.plastic, 1, { cast: false });
  } else { glass = new THREE.Mesh(new THREE.PlaneGeometry(W, Hh), M.glass); glass.position.set(0, y0 + Hh / 2, -0.02); u.add(glass); }
  // Wandnische dahinter (schwarz), damit nichts durchscheint
  box(u, W + 0.1, Hh + 0.1, 0.05, 0, y0 + Hh / 2, -0.1, M.black, 1, { cast: false });
  u.userData = { glass, kind }; return u;
}
function cardTex(col) {
  return textTex(512, 256, (c, w, h) => { c.fillStyle = '#efe9d6'; c.fillRect(0, 0, w, h); c.fillStyle = col; c.fillRect(0, 0, w, 26); c.fillRect(0, h - 26, w, 26); c.fillRect(0, 0, 18, h); c.fillRect(w - 18, 0, 18, h);
    c.fillStyle = '#333'; c.font = 'bold 28px Arial'; c.textAlign = 'left'; c.fillText('STEMPELKARTE', 34, 64); c.font = '20px Arial'; c.fillText('NAME: ________', 34, 94);
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(34, 112 + i * 22); c.lineTo(w - 34, 112 + i * 22); c.stroke(); }
    c.save(); c.translate(w / 2 + 10, 176); c.rotate(-0.12); c.strokeStyle = 'rgba(190,20,30,0.9)'; c.lineWidth = 6; c.strokeRect(-150, -38, 300, 70); c.fillStyle = 'rgba(190,20,30,0.92)'; c.font = 'bold 50px Arial'; c.textAlign = 'center'; c.fillText('FEIERABEND', 0, 16); c.restore(); });
}
export function stampCard(col) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.095), std({ map: cardTex(col), roughness: 0.85, side: THREE.DoubleSide })); m.rotation.x = -PI / 2; m.castShadow = true; return m; }

function answeringMachine(M) {
  const g = new THREE.Group();
  box(g, 0.26, 0.06, 0.2, 0, 0.03, 0, M.plastic, 1); box(g, 0.24, 0.02, 0.06, 0, 0.065, -0.06, M.plastic, 1);
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.025), std({ color: 0x001000, emissive: 0x30ff60, emissiveIntensity: 1.5 })); lcd.rotation.x = -PI / 2; lcd.position.set(-0.06, 0.0615, 0.04); g.add(lcd);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 8), std({ color: 0x200000, emissive: 0xff2010, emissiveIntensity: 3 })); led.position.set(0.08, 0.062, 0.05); g.add(led);
  for (let i = 0; i < 6; i++) box(g, 0.022, 0.006, 0.016, 0.0 + (i % 3) * 0.03, 0.062, 0.03 + Math.floor(i / 3) * 0.025, M.beige, 1, { cast: false });
  const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.13, 0.02, -0.05), V(-0.25, 0.005, -0.1), V(-0.3, 0.005, -0.22), V(-0.32, 0.15, -0.26)]), 20, 0.004, 5), M.plastic); g.add(cable);
  g.userData = { led }; return g;
}
function wallClock(M) {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.018, 12, 40), M.plastic); g.add(rim);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.155, 40), std({ roughness: 0.4, map: textTex(256, 256, (c, w, h) => { c.fillStyle = '#f4f2ec'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 26px Arial'; for (let i = 1; i <= 12; i++) { const a = i / 12 * PI * 2; c.fillText(String(i), 128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); } for (let i = 0; i < 60; i++) { const a = i / 60 * PI * 2; c.fillRect(128 + Math.sin(a) * 118 - 1, 128 - Math.cos(a) * 118 - 1, i % 5 ? 2 : 5, i % 5 ? 2 : 5); } }) }));
  face.position.z = -0.005; g.add(face);
  const hand = (len, wid, col, z) => { const p = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(wid, len, 0.004), std({ color: col, roughness: 0.5 })); m.position.y = len / 2 - 0.02; p.add(m); p.position.z = z; g.add(p); return p; };
  const hH = hand(0.08, 0.012, 0x111111, 0.002), hM = hand(0.12, 0.008, 0x111111, 0.006), hS = hand(0.13, 0.004, 0xc01818, 0.01);
  g.userData = { hH, hM, hS }; return g;
}
export function setClock(c, secLeft) { // Uhr zeigt 11:59:xx -> 12:00
  const s = 60 - secLeft; c.userData.hS.rotation.z = -s / 60 * PI * 2; c.userData.hM.rotation.z = -(59 + s / 60) / 60 * PI * 2; c.userData.hH.rotation.z = -(11 + 59 / 60) / 12 * PI * 2;
}
function officeChair(g, M, x, z, ry, tilt = 0) {
  const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.set(0, ry, tilt); g.add(c);
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; const leg = box(c, 0.3, 0.03, 0.04, Math.cos(a) * 0.15, 0.06, Math.sin(a) * 0.15, M.plastic, 1); leg.rotation.y = -a; }
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.38, 12), M.alu); post.position.y = 0.26; c.add(post);
  box(c, 0.48, 0.07, 0.46, 0, 0.47, 0, M.fabric, 1); box(c, 0.46, 0.55, 0.06, 0, 0.8, -0.22, M.fabric, 1); return c;
}
function partition(g, M, x, z, ry, len = 1.6, h = 1.4) { const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = ry; g.add(p); box(p, len, h, 0.06, 0, h / 2, 0, M.fabric, 1); box(p, len + 0.02, 0.03, 0.07, 0, h, 0, M.alu, 1); return p; }
function sign(text, w, h, bg = '#e8e8e2', fg = '#202326', size = 64) {
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), std({ roughness: 0.5, map: textTex(512, Math.round(512 * h / w), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = fg; c.font = `bold ${size}px Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2 + 4); }) }));
}

// ============================ A: FLUR + TOILETTE ============================
export const CW = 1.4, CH = 3.0, Z0 = -26, Z1 = 26;
export function buildOffice(M) {
  const g = new THREE.Group(); g.name = 'office';
  plane(g, 2 * CW, Z1 - Z0, M.carpet, 1.4, V(0, 0, (Z0 + Z1) / 2), [-PI / 2, 0, 0]);
  const { lamps, panels } = ceilingLights(g, M, -CW, CW, Z0, Z1, CH, 2.8, 2.6);
  // Linke Wand (x=-CW, Innenseite +x): Fahrstuhl bei z=0, Toilettentür bei z=-20
  wallH(g, M, Z1 - Z0, CH, V(-CW, 0, (Z0 + Z1) / 2), PI / 2, [[-1.1, 1.1, 0, 2.6], [19.45, 20.55, 0, 2.25]]);
  // Rechte Wand (x=+CW, Innenseite -x): Tag-Fenster z=-5, Spiegel-Fenster z=-12, Treppenhaus-Tür z=-14.4, schwarze Fenster
  const R = (zc, w, y0, y1) => [zc - w / 2, zc + w / 2, y0, y1];
  const winZ = [-5, -9, -12, -17.5, -22, 5, 9, 13, 17, 21];
  const holesR = winZ.map(z => R(z, 1.4, 0.9, 2.35)).concat([R(-14.4, 1.1, 0, 2.25)]).sort((a, b) => a[0] - b[0]);
  wallH(g, M, Z1 - Z0, CH, V(CW, 0, (Z0 + Z1) / 2), -PI / 2, holesR.map(([a, b, y0, y1]) => [(a - (Z0 + Z1) / 2), (b - (Z0 + Z1) / 2), y0, y1]));
  const wins = {};
  for (const z of winZ) wins[z] = windowUnit(g, M, CW, z, -PI / 2, z === -5 ? 'day' : z === -12 ? 'mirror' : 'black', 1.3, 1.35, 0.95);
  // Stirnwände
  wallH(g, M, 2 * CW, CH, V(0, 0, Z0), 0, [], M.wall);
  wallH(g, M, 2 * CW, CH, V(0, 0, Z1), PI, [[-0.95, 0.95, 0, 2.55]], M.wall);
  // Fahrstuhl Ankunft (linke Wand, z=0) und Finale (Stirnwand z=Z1)
  const elA = elevator(g, M, -CW, 0, PI / 2, '4');
  const elF = elevator(g, M, 0, Z1, PI, '4');
  // Finale-Türen spiegeln (Reflector auf jedem Flügel)
  elF.userData.doors.forEach(d => { const r = new Reflector(new THREE.PlaneGeometry(0.86, 2.2), { textureWidth: 384, textureHeight: 980, color: 0x8a9096, clipBias: 0.003 }); r.position.set(0, 1.17, 0.02); d.add(r); d.userData.mirror = r; });
  // Ersatzwand für den Finale-Fahrstuhl („verschwindet, wenn ihr ihn nicht anseht“)
  const fWall = new THREE.Group(); g.add(fWall); plane(fWall, 2.8, CH, M.wall, 1.2, V(0, CH / 2, Z1 - 0.15), [0, PI, 0]); box(fWall, 2.8, 0.1, 0.02, 0, 0.05, Z1 - 0.16, M.base, 1, { cast: false }); fWall.visible = false;
  // Treppenhaus-Tür (rechte Wand z=-14.4) + Schild; Ersatzwand (wenn die Tür „weg“ ist)
  const stair = door(g, M, CW, -14.4, -PI / 2, M.doorMetal, 1.0);
  const stSign = sign('TREPPENHAUS', 0.62, 0.15, '#2f7d4a', '#ffffff', 58); stSign.position.set(CW - 0.012, 2.42, -14.4); stSign.rotation.y = -PI / 2; g.add(stSign);
  const stWall = new THREE.Group(); g.add(stWall); plane(stWall, 1.3, CH, M.wall, 1.2, V(CW - 0.004, CH / 2, -14.4), [0, -PI / 2, 0], { ou: 9.0 }); box(stWall, 0.02, 0.1, 1.3, CW - 0.012, 0.05, -14.4, M.base, 1, { cast: false }); stWall.visible = false;
  // Toilettentür (offen) + Schild
  const wcDoor = door(g, M, -CW, -20, PI / 2, M.doorMetal, 1.0); wcDoor.userData.hinge.rotation.y = 1.5;
  const wcSign = sign('WC', 0.22, 0.22, '#1d4f8f', '#ffffff', 220); wcSign.position.set(-CW + 0.012, 1.6, -19.2); wcSign.rotation.y = PI / 2; g.add(wcSign);
  // Anrufbeantworter auf dem Teppich (links neben dem Fahrstuhl), Wanddose
  const am = answeringMachine(M); am.position.set(-CW + 0.33, 0, 1.75); am.rotation.y = PI / 2 + 0.35; g.add(am);
  box(g, 0.02, 0.1, 0.07, -CW + 0.01, 0.18, 1.45, M.beige, 1, { cast: false });
  // Wanduhr (rechte Wand, gegenüber dem Fahrstuhl)
  const clock = wallClock(M); clock.position.set(CW - 0.04, 2.08, 0.2); clock.rotation.y = -PI / 2; g.add(clock);
  // Details: Feuerlöscher, Notausgang-Leuchte, Steckdosen, Kabelkanal, umgekippter Stuhl, Papiere, Aktenkarton, Wasserspender (Mandelwasser)
  const ext = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.5, 20), std({ color: 0xb01414, roughness: 0.35, envMapIntensity: 0.6 })); ext.position.set(CW - 0.12, 0.85, -7.2); g.add(ext);
  for (const z of [-24, -10, 3.2, 11, 19]) { box(g, 0.02, 0.08, 0.07, -CW + 0.011, 0.32, z, M.beige, 1, { cast: false }); }
  officeChair(g, M, 0.6, 7.5, 2.1, 1.45); officeChair(g, M, -0.7, -24.3, 0.6);
  const r = rng(12);
  for (let i = 0; i < 26; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.297), std({ color: 0xf2f0ea, roughness: 0.9, side: THREE.DoubleSide })); p.rotation.set(-PI / 2, 0, r() * 6); p.position.set((r() - 0.5) * 2.2, 0.004 + i * 0.0003, -25 + r() * 50); g.add(p); }
  const cooler = new THREE.Group(); cooler.position.set(-CW + 0.25, 0, 7.8); g.add(cooler); box(cooler, 0.32, 1.0, 0.32, 0, 0.5, 0, M.beige, 1);
  const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.42, 24), new THREE.MeshPhysicalMaterial({ color: 0xe8f2ff, transmission: 0.6, roughness: 0.1, thickness: 0.1, transparent: true, opacity: 0.6 })); bottle.position.y = 1.22; cooler.add(bottle);
  box(g, 0.45, 0.32, 0.35, CW - 0.3, 0.16, 15.0, std({ color: 0xa47a4a, roughness: 0.95 }), 1);
  // ---------- Toilette: x -6..-CW, z -23..-17 ----------
  const T = { x0: -6.0, x1: -CW, z0: -23.2, z1: -16.8 };
  plane(g, T.x1 - T.x0, T.z1 - T.z0, M.tile, 1.6, V((T.x0 + T.x1) / 2, 0.002, (T.z0 + T.z1) / 2), [-PI / 2, 0, 0]);
  const wcL = ceilingLights(g, M, T.x0, T.x1, T.z0, T.z1, CH, 2.3, 3.2);
  const tw = (len, pos, ry, holes = []) => wallH(g, M, len, CH, pos, ry, holes, M.tile);
  tw(T.x1 - T.x0, V((T.x0 + T.x1) / 2, 0, T.z0), 0); tw(T.x1 - T.x0, V((T.x0 + T.x1) / 2, 0, T.z1), PI);
  tw(T.z1 - T.z0, V(T.x0, 0, (T.z0 + T.z1) / 2), PI / 2);
  // Rückseite der Flurwand im WC (gefliest, mit Türloch)
  tw(T.z1 - T.z0, V(T.x1 - 0.01, 0, (T.z0 + T.z1) / 2), -PI / 2, [[(-20 - 0.55) - (T.z0 + T.z1) / 2, (-20 + 0.55) - (T.z0 + T.z1) / 2, 0, 2.25]]);
  // Kabinen an der Wand x=-6: Mitten z -21.9, -20.75, -19.6; Front bei x=-4.45
  const stalls = [];
  const SX = -4.45, SD = 1.55, SW = 1.15, sz = [-21.95, -20.8, -19.65];
  for (const z of [sz[0] - SW / 2, ...sz.map(z => z + SW / 2)]) box(g, SD, 2.0, 0.03, T.x0 + SD / 2, 1.15, z, M.stall, 1);
  sz.forEach((z, i) => {
    for (const s of [-1, 1]) box(g, 0.04, 2.0, 0.12, SX, 1.15, z + s * (SW / 2 - 0.06), M.stall, 1);
    const hinge = new THREE.Group(); hinge.position.set(SX, 0, z - SW / 2 + 0.12); g.add(hinge);
    const leaf = box(hinge, 0.03, 1.85, SW - 0.24, 0, 1.12, (SW - 0.24) / 2, M.stall, 1);
    const latch = box(hinge, 0.04, 0.03, 0.06, -0.03, 1.05, SW - 0.3, M.alu, 1);
    const ind = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.02), std({ color: 0x111111, emissive: i === 1 ? 0xd01010 : 0x10a030, emissiveIntensity: 1.2 })); ind.rotation.y = PI / 2; ind.position.set(0.02, 1.05, SW - 0.3); hinge.add(ind);
    const wc = new THREE.Group(); wc.position.set(T.x0 + 0.35, 0, z); g.add(wc);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.4, 24), M.ceramic); bowl.position.set(0.18, 0.2, 0); bowl.scale.z = 0.8; wc.add(bowl);
    box(wc, 0.18, 0.45, 0.42, -0.05, 0.75, 0, M.ceramic, 1);
    const seat = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.03, 8, 24), M.ceramic); seat.rotation.x = PI / 2; seat.scale.y = 0.85; seat.position.set(0.18, 0.42, 0); wc.add(seat);
    const rollH = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.1, 16), std({ color: 0xf4f4f0 })); rollH.rotation.x = PI / 2; rollH.position.set(0.55, 0.7, SW / 2 - 0.12); wc.add(rollH);
    stalls.push({ hinge, z, latch });
  });
  box(g, 0.04, 0.05, 3 * SW + 0.06, SX, 2.17, -20.8, M.stall, 1); // Kopfschiene
  // Waschbecken + Spiegel (Wand z=-16.8)
  for (const x of [-3.2, -2.2]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.42), M.ceramic); s.position.set(x, 0.82, -17.05); g.add(s); const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 8), M.alu); tap.position.set(x, 0.98, -16.9); g.add(tap); }
  const mir = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), std({ color: 0x8c9398, metalness: 1, roughness: 0.05, envMapIntensity: 1.6 })); mir.position.set(-2.7, 1.55, -16.83); mir.rotation.y = PI; g.add(mir);
  g.userData = { lamps: lamps.concat(wcL.lamps), panels: panels.concat(wcL.panels), elA, elF, fWall, wins, stair, stSign, stWall, wcDoor, am, clock, stalls, T, SX };
  return g;
}

// ============================ B: GROSSRAUMBÜRO MIT EINGESTÜRZTEM BODEN ============================
export function buildPit(M) {
  const g = new THREE.Group(); g.name = 'pit';
  const W = 14, D = 16, H = 2.8, HZ0 = 5.0, HZ1 = 11.0, LV = 3.4;
  const lampsAll = [], panelsAll = [], fills = [];
  for (let k = 0; k < 3; k++) {
    const f = new THREE.Group(); f.position.y = -k * LV; g.add(f);
    // Boden mit Loch (bei k<2), gezackte Betonkante
    plane(f, W, HZ0, M.carpet, 1.4, V(0, 0, HZ0 / 2), [-PI / 2, 0, 0]); plane(f, W, D - HZ1, M.carpet, 1.4, V(0, 0, (HZ1 + D) / 2), [-PI / 2, 0, 0]);
    if (k === 2) plane(f, W, HZ1 - HZ0, M.carpet, 1.4, V(0, 0, (HZ0 + HZ1) / 2), [-PI / 2, 0, 0]);
    const rr = rng(40 + k);
    for (const [ze, s] of [[HZ0, 1], [HZ1, -1]]) { if (k === 2) break; for (let x = -W / 2 + 0.25; x < W / 2; x += 0.5) { const d = 0.15 + rr() * 0.5; box(f, 0.5, 0.32, d, x, -0.16, ze + s * d / 2 - s * 0.01, M.concrete, 0.8, { cast: false }); if (rr() > 0.6) { const rb = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3 + rr() * 0.4, 6), M.rust); rb.rotation.x = PI / 2 + (rr() - 0.5) * 0.6; rb.position.set(x + (rr() - 0.5) * 0.3, -0.2, ze + s * (d + 0.1)); f.add(rb); } } }
    // Decke (Unterseite des Stockwerks darüber) mit Loch
    const cl = ceilingLights(f, M, -W / 2, W / 2, 0, HZ0, H, 2.8, 2.5); const cl2 = ceilingLights(f, M, -W / 2, W / 2, HZ1, D, H, 2.8, 2.5);
    if (k > 0) { panelsAll.push(...cl.panels, ...cl2.panels); for (const [x, z] of [[-3, 2.5], [3, 13.5], [2.5, 2.0]]) { const pl = new THREE.PointLight(0xdfe8ff, 7 / k, 10, 2); pl.position.set(x, H - 0.4, z); pl.userData.base = 7 / k; f.add(pl); fills.push(pl); } }
    else { for (const [x, z] of [[-4, 2.5], [3, 2.5], [-3, 13.5], [4, 13.5]]) { const pl = new THREE.PointLight(0xeef4ff, 5, 9, 2); pl.position.set(x, H - 0.4, z); pl.userData.base = 5; f.add(pl); fills.push(pl); }
      cl.lamps.concat(cl2.lamps).forEach(l => lampsAll.push(l)); panelsAll.push(...cl.panels, ...cl2.panels); }
    // Wände
    wallH(f, M, W, H, V(0, 0, 0), 0, k === 0 ? [[-0.55, 0.55, 0, 2.25]] : [], M.wall2);
    wallH(f, M, W, H, V(0, 0, D), PI, k === 0 ? [[-0.55, 0.55, 0, 2.25]] : [], M.wall2);
    wallH(f, M, D, H, V(-W / 2, 0, D / 2), PI / 2, [], M.wall2); wallH(f, M, D, H, V(W / 2, 0, D / 2), -PI / 2, [], M.wall2);
    // Zwischendecke (Betonband) im Lochbereich
    if (k > 0) for (const s of [-1, 1]) box(f, W, LV - H, 0.02, 0, H + (LV - H) / 2, s > 0 ? HZ1 : HZ0, M.concreteDark, 1, { cast: false });
    // Möbelreste
    const r2 = rng(70 + k);
    partition(f, M, -4.5, 2.6, 0.2, 1.8); partition(f, M, 3.8, 13.4, -0.3, 1.8); partition(f, M, -5.5, 13.0, PI / 2, 1.6);
    officeChair(f, M, 2.5, 2.2, r2() * 6, 0); officeChair(f, M, -2.4, 14.2, r2() * 6, 1.5); officeChair(f, M, 5.6, 3.8, r2() * 6, 0);
    for (let i = 0; i < 14; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.297), std({ color: 0xf2f0ea, roughness: 0.9, side: THREE.DoubleSide })); p.rotation.set(-PI / 2, 0, r2() * 6); const zz = r2() > 0.5 ? r2() * (HZ0 - 0.4) : HZ1 + 0.4 + r2() * (D - HZ1 - 0.5); p.position.set((r2() - 0.5) * (W - 1), 0.004 + i * 0.0003, zz); f.add(p); }
    // herabhängende Kabel und Deckenplatten über dem Loch
    for (let i = 0; i < 6; i++) { const x = -5 + i * 2 + r2(); const len = 0.6 + r2() * 1.2; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, len, 5), M.plastic); c.position.set(x, H - len / 2, HZ0 + 0.3 + r2() * 5.4); c.rotation.z = (r2() - 0.5) * 0.3; f.add(c); }
    if (k === 0) { const tile = box(f, 0.6, 0.02, 0.6, -2.1, H - 0.35, HZ0 + 0.4, M.ceil, 1); tile.rotation.x = 0.9; }
  }
  // Boden des untersten Stockwerks: schwarz in der Tiefe (Nebel)
  // Stahlträger (I-Profil) bei x=0, über das Loch
  const beam = new THREE.Group(); beam.position.set(0.4, -0.02, 0); g.add(beam);
  const L = HZ1 - HZ0 + 1.6, zc = (HZ0 + HZ1) / 2;
  box(beam, 0.2, 0.02, L, 0, 0, zc, M.rust, 0.6); box(beam, 0.02, 0.26, L, 0, -0.14, zc, M.rust, 0.6); box(beam, 0.2, 0.02, L, 0, -0.28, zc, M.rust, 0.6);
  for (let z = HZ0 - 0.6; z < HZ1 + 0.8; z += 0.5) for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 8), M.rust); b.position.set(s * 0.07, 0.012, z); beam.add(b); }
  g.userData = { lamps: lampsAll, panels: panelsAll, fills, beam, HZ0, HZ1, W, D, LV };
  return g;
}
