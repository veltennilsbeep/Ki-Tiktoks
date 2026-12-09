// Level 33 – Tag 3: Food-Court im Erdgeschoss der Mall, Küche dahinter, Kühlraum rechts.
// Koordinaten: Halle x -8..8, z -5..11, Decke 4.2. Theken an der Rückwand z=-5 (Mitte: Durchgang mit Schwingtüren zur Küche).
// Küche x -4..4, z -11..-5. Kühlraum hinter der rechten Wand x=8 (Tür bei z=2), Raum x 8..11.5, z 0..4.5.
// Eingang vorne Mitte (z=11, x -2..2) in einen Mall-Gang (z 11..19) mit Läden. Rundum geschlossen – keine Weltkante.
import * as THREE from 'three';
import { ph, set3, textTex, rng } from './tex.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const box = (w, h, d, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; return o; };
function wbox(w, h, d, m, x, y, z, rep = 1) {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); const [a, b] = ax > 0.5 ? [d, h] : ay > 0.5 ? [w, d] : [w, h]; uv.setXY(i, uv.getX(i) * a / rep, uv.getY(i) * b / rep); }
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o;
}
const cyl = (r1, r2, h, m, x, y, z, seg = 20) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const emis = (c, k = 3) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: c, emissiveIntensity: k, roughness: 0.5 });
const std = (c, r = 0.6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });

export const XW = 8, ZF = 11, ZB = -5, CEIL = 4.2;
export const TABLES = []; for (const x of [-5.6, -2.6, 2.6, 5.6]) for (const z of [-1.6, 1.6, 4.8, 8.0]) TABLES.push([x, z]);
export const GT = [2.6, 1.6]; // Tisch des grünen Kollegen

export function materials() {
  const M = {};
  M.floor = ph('marble_01'); M.floor.color = new THREE.Color(0xd8d2c4); M.floor.roughness = 0.6;
  M.wall = ph('painted_plaster_wall'); M.wall.color = new THREE.Color(0xd9cdb0);
  M.stucco = ph('white_stucco'); M.stucco.color = new THREE.Color(0xc8c0b0);
  M.tile = ph('anti_skid_tiles'); M.tile.color = new THREE.Color(0x9a9488);
  M.ktile = ph('white_plaster_02'); M.ktile.color = new THREE.Color(0xd8d8d0);
  M.concrete = ph('concrete_wall_001'); M.concrete.color = new THREE.Color(0x8a8a88);
  M.wood = ph('wood_table_001');
  M.dwood = ph('dark_wood');
  M.metal = ph('metal_plate', { metal: true }); M.metal.color = new THREE.Color(0xb8bcc0);
  M.carpet = set3('carpet_01_color', 'carpet_01_normal', 'carpet_01_roughness'); M.carpet.color = new THREE.Color(0x6a5a48);
  M.steel = new THREE.MeshStandardMaterial({ color: 0xa8aeb4, metalness: 0.9, roughness: 0.28, envMapIntensity: 1.2 });
  M.bsteel = new THREE.MeshStandardMaterial({ color: 0x6a7078, metalness: 0.85, roughness: 0.45 });
  M.dark = std(0x0e0f11, 0.6, 0.2); M.black = std(0x050505, 0.95);
  M.panel = emis(0xf4f8ff, 2.4); M.warm = emis(0xffb070, 2.0); M.ice = emis(0x9fd8ff, 2.2); M.burner = emis(0xff6a1a, 3.0);
  M.chairs = [std(0xd0402c, 0.45), std(0xe8a020, 0.45), std(0x2a7fb0, 0.45), std(0x3e9a58, 0.45)];
  M.tray = std(0x8a2a22, 0.35); M.paper = std(0xf0ead8, 0.8); M.bun = std(0xc0782c, 0.55); M.patty = std(0x4a2a18, 0.7); M.salad = std(0x5aa040, 0.6);
  M.fries = std(0xf0c040, 0.55); M.cup = std(0xe8e4dc, 0.35); M.lid = std(0x202020, 0.4); M.plate = new THREE.MeshPhysicalMaterial({ color: 0xf4f2ec, roughness: 0.2, clearcoat: 0.6 });
  M.noodle = std(0xe8c878, 0.5); M.sauce = std(0xb0301c, 0.4); M.pizza = std(0xd89030, 0.55);
  M.glass = new THREE.MeshPhysicalMaterial({ color: 0x8fa8b8, roughness: 0.08, metalness: 0, transmission: 0, transparent: true, opacity: 0.28, envMapIntensity: 1.2 });
  M.frost = new THREE.MeshStandardMaterial({ color: 0xdff2ff, roughness: 0.9, transparent: true, opacity: 0.55 });
  M.plant = std(0x2f6a2a, 0.7); M.pot = std(0x5a4636, 0.8); M.rubber = std(0x2a2a2a, 0.9);
  M.cloth = ph('cotton_jersey'); M.cloth.color = new THREE.Color(0xf2f0ea);
  return M;
}

export function sign(text, col, w, h = w / 4, opt = {}) {
  const lines = text.split('\n');
  const t = textTex(1024, Math.round(1024 * h / w), (c, W, H) => {
    c.fillStyle = opt.bg || '#0b0806'; c.fillRect(0, 0, W, H);
    if (opt.frame) { c.strokeStyle = col; c.lineWidth = 10; c.shadowColor = col; c.shadowBlur = 20; c.strokeRect(18, 18, W - 36, H - 36); }
    const fs = Math.round(Math.min(H * (opt.fs || 0.56) / lines.length * (lines.length > 1 ? 1.15 : 1), W * 1.6 / Math.max(...lines.map(l => l.length)))); let fs2 = fs; c.font = `bold ${fs2}px Arial`; while (fs2 > 10 && Math.max(...lines.map(l => c.measureText(l).width)) > W * 0.88) { fs2 -= 2; c.font = `bold ${fs2}px Arial`; }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = col; c.shadowBlur = 24; c.fillStyle = opt.fg || col;
    lines.forEach((l, i) => c.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * fs2 * 1.12 + 4));
  });
  const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: opt.k ?? 1.8, color: 0x000000 });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.userData.mat = m; return o;
}

// weicher Dampf-/Nebel-Sprite (radialer Verlauf)
let STEAM = null;
export function steamTex() {
  if (STEAM) return STEAM;
  STEAM = textTex(128, 128, (c, W, H) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.5, 'rgba(255,255,255,0.18)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
  return STEAM;
}

// Essen auf einem Tablett (lokal, Ursprung = Tablett-Mitte auf der Tischplatte)
function trayFood(M, kind, R) {
  const g = new THREE.Group();
  g.add(box(0.46, 0.02, 0.34, M.tray, 0, 0.01, 0));
  g.add(box(0.4, 0.004, 0.28, M.paper, 0, 0.022, 0));
  if (kind === 0) { // Burger + Pommes + Becher
    g.add(cyl(0.065, 0.07, 0.035, M.bun, -0.08, 0.045, 0.02)); g.add(cyl(0.07, 0.07, 0.02, M.patty, -0.08, 0.07, 0.02)); g.add(cyl(0.072, 0.072, 0.008, M.salad, -0.08, 0.084, 0.02));
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 8, 0, 6.3, 0, 1.4), M.bun); top.position.set(-0.08, 0.088, 0.02); top.scale.y = 0.6; top.castShadow = true; g.add(top);
    g.add(box(0.07, 0.08, 0.045, M.sauce, 0.07, 0.065, 0.07)); for (let i = 0; i < 7; i++) { const f = box(0.008, 0.06, 0.008, M.fries, 0.05 + R() * 0.04, 0.11, 0.06 + R() * 0.02); f.rotation.z = (R() - 0.5) * 0.5; g.add(f); }
    g.add(cyl(0.035, 0.028, 0.13, M.cup, 0.1, 0.087, -0.08)); g.add(cyl(0.037, 0.037, 0.01, M.lid, 0.1, 0.155, -0.08));
  } else if (kind === 1) { // Nudeln im Teller
    g.add(cyl(0.12, 0.08, 0.035, M.plate, 0, 0.04, 0)); g.add(cyl(0.085, 0.085, 0.025, M.noodle, 0, 0.055, 0)); g.add(cyl(0.04, 0.05, 0.015, M.sauce, 0.01, 0.07, -0.01));
    g.add(cyl(0.03, 0.025, 0.1, M.cup, 0.17, 0.072, -0.1));
  } else { // Pizza-Stück auf Teller
    g.add(cyl(0.12, 0.1, 0.02, M.plate, -0.02, 0.032, 0)); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.015, 3, 1, false, 0, 1.1), M.pizza); p.position.set(-0.05, 0.05, -0.02); g.add(p);
    g.add(cyl(0.035, 0.028, 0.13, M.cup, 0.14, 0.087, 0.07)); g.add(cyl(0.037, 0.037, 0.01, M.lid, 0.14, 0.155, 0.07));
  }
  return g;
}

function table(M, x, z, R, k) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  g.add(wbox(0.95, 0.04, 0.95, M.wood, 0, 0.75, 0, 0.9)); g.add(cyl(0.04, 0.04, 0.72, M.steel, 0, 0.37, 0)); g.add(cyl(0.26, 0.28, 0.025, M.bsteel, 0, 0.012, 0));
  const chairs = [];
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2; const c = new THREE.Group(); const cm = M.chairs[(k + i) % 4];
    c.add(box(0.42, 0.04, 0.42, cm, 0, 0.45, 0)); c.add(box(0.42, 0.42, 0.04, cm, 0, 0.68, -0.2));
    for (const [lx, lz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) c.add(cyl(0.012, 0.012, 0.45, M.steel, lx, 0.225, lz, 8));
    // Stuhl schaut zum Tisch: Lehne außen
    c.position.set(Math.sin(a) * 0.72, 0, Math.cos(a) * 0.72); c.rotation.y = a + Math.PI + (R() - 0.5) * 0.25; g.add(c); chairs.push(c);
  }
  return { g, chairs };
}

export function buildFoodcourt(M) {
  const G = new THREE.Group(); const R = rng(331); const U = G.userData; const lamps = [];
  // ---------- Halle ----------
  G.add(wbox(2 * XW, 0.2, ZF - ZB, M.floor, 0, -0.1, (ZF + ZB) / 2, 1.2));
  // Fugen-Raster (dunkle Linien) für Terrazzo-Platten
  const jm = std(0x6a645a, 0.8); for (let x = -XW + 1.6; x < XW; x += 1.6) G.add(box(0.012, 0.003, ZF - ZB, jm, x, 0.0015, (ZF + ZB) / 2)); for (let z = ZB + 1.6; z < ZF; z += 1.6) G.add(box(2 * XW, 0.003, 0.012, jm, 0, 0.0016, z));
  // Decke: Rasterdecke mit Lichtpaneelen
  const ceilM = set3('ceiling_02_color', 'ceiling_02_normal', 'ceiling_02_roughness'); ceilM.map.repeat.set(1, 1);
  G.add(wbox(2 * XW, 0.12, ZF - ZB, ceilM, 0, CEIL + 0.06, (ZF + ZB) / 2, 1.2));
  for (let x = -6; x <= 6; x += 3) for (let z = -3; z <= 9; z += 3) { G.add(box(1.2, 0.03, 0.6, M.panel, x, CEIL - 0.02, z)); lamps.push([x, CEIL - 0.3, z, 'panel']); }
  // Wände
  const wallH = CEIL;
  G.add(wbox(0.2, wallH, ZF - ZB, M.wall, -XW - 0.1, wallH / 2, (ZF + ZB) / 2, 2));
  // rechte Wand mit Kühlraum-Öffnung (z 1.45..2.55)
  G.add(wbox(0.2, wallH, 1.45 - ZB, M.wall, XW + 0.1, wallH / 2, (ZB + 1.45) / 2, 2)); G.add(wbox(0.2, wallH, ZF - 2.55, M.wall, XW + 0.1, wallH / 2, (ZF + 2.55) / 2, 2)); G.add(wbox(0.2, wallH - 2.2, 1.1, M.wall, XW + 0.1, 2.2 + (wallH - 2.2) / 2, 2.0, 2));
  // vordere Wand mit Eingang (x -2..2)
  G.add(wbox(XW - 2, wallH, 0.2, M.wall, -(XW + 2) / 2, wallH / 2, ZF + 0.1, 2)); G.add(wbox(XW - 2, wallH, 0.2, M.wall, (XW + 2) / 2, wallH / 2, ZF + 0.1, 2)); G.add(wbox(4, wallH - 3.0, 0.2, M.wall, 0, 3.0 + (wallH - 3.0) / 2, ZF + 0.1, 2));
  // Sockelleisten
  const skirt = std(0x4a4036, 0.6); G.add(box(0.03, 0.12, ZF - ZB, skirt, -XW + 0.015, 0.06, (ZF + ZB) / 2)); G.add(box(0.03, 0.12, ZF - 2.55, skirt, XW - 0.015, 0.06, (ZF + 2.55) / 2)); G.add(box(0.03, 0.12, 6.45, skirt, XW - 0.015, 0.06, (ZB + 1.45) / 2));
  // Schild über dem Eingang
  const fc = sign('FOOD COURT', '#ffd36a', 3.0, 0.55); fc.position.set(0, 3.45, ZF - 0.02); fc.rotation.y = Math.PI; G.add(fc);
  // Säulen
  for (const [x, z] of [[-4.1, 3.2], [4.1, 3.2], [-4.1, 9.0], [4.1, 9.0]]) { G.add(wbox(0.6, CEIL, 0.6, M.stucco, x, CEIL / 2, z, 1.5)); G.add(box(0.64, 0.12, 0.64, skirt, x, 0.06, z)); }
  // Pflanzen-Kübel + Mülleimer-Stationen an den Wänden
  const plant = (x, z) => { G.add(box(0.6, 0.55, 0.6, M.pot, x, 0.275, z)); for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.22 + R() * 0.1, 10, 8), M.plant); l.position.set(x + (R() - 0.5) * 0.35, 0.75 + R() * 0.55, z + (R() - 0.5) * 0.35); l.scale.y = 1.5; l.castShadow = true; G.add(l); } };
  for (const [x, z, ry] of [[-7.6, 3.2, Math.PI / 2], [7.6, -0.6, -Math.PI / 2]]) { const b = box(0.8, 1.1, 0.5, M.dwood, x, 0.55, z, ry); G.add(b); G.add(box(0.5, 0.06, 0.02, M.black, x + Math.sin(ry) * 0.26, 0.9, z + Math.cos(ry) * 0.26, ry)); }
  // Linke Wand: geschlossene Läden mit Rollgittern + Leuchtschilder
  for (const [z, name, col] of [[-1.2, 'KEBAP', '#ff8a3a'], [5.6, 'SUSHI', '#7ad8ff']]) {
    G.add(wbox(0.05, 2.6, 3.4, M.metal, -XW + 0.04, 1.3, z, 0.8)); for (let y = 0.15; y < 2.6; y += 0.12) G.add(box(0.07, 0.015, 3.4, M.bsteel, -XW + 0.06, y, z));
    const s = sign(name, col, 2.4, 0.5); s.position.set(-XW + 0.06, 3.1, z); s.rotation.y = Math.PI / 2; G.add(s);
  }
  // Rechte Wand: Getränke-Automat + Uhr
  G.add(box(0.8, 1.9, 0.9, std(0xb82020, 0.4, 0.2), XW - 0.45, 0.95, 7.6)); const vm = box(0.02, 1.2, 0.6, M.ice, XW - 0.9, 1.15, 7.6); vm.material = emis(0xcfefff, 1.4); G.add(vm);
  const clock = sign('13:13', '#ff3a2a', 0.9, 0.3, { k: 2.2 }); clock.position.set(XW - 0.02, 3.2, 6.0); clock.rotation.y = -Math.PI / 2; G.add(clock);

  // ---------- Theken an der Rückwand ----------
  // Rückwand mit Türöffnung x -0.8..0.8 (bis 2.3 m)
  G.add(wbox(XW - 0.8, wallH, 0.2, M.stucco, -(XW + 0.8) / 2, wallH / 2, ZB - 0.1, 2)); G.add(wbox(XW - 0.8, wallH, 0.2, M.stucco, (XW + 0.8) / 2, wallH / 2, ZB - 0.1, 2)); G.add(wbox(1.6, wallH - 2.3, 0.2, M.stucco, 0, 2.3 + (wallH - 2.3) / 2, ZB - 0.1, 2));
  const stalls = [[-5.0, 'BURGER', '#ff5a3a'], [5.0, 'NUDELN', '#ffb43a']];
  for (const [x, name, col] of stalls) {
    G.add(wbox(3.8, 1.05, 0.7, M.dwood, x, 0.525, ZB + 0.55, 1)); G.add(box(3.9, 0.05, 0.8, M.steel, x, 1.075, ZB + 0.55));
    const s = sign(name, col, 3.2, 0.7); s.position.set(x, 3.3, ZB + 0.03); G.add(s);
    // Menü-Tafeln
    for (let i = -1; i <= 1; i++) { const mn = sign(['MENÜ 1\n4,90', 'MENÜ 2\n5,90', 'MENÜ 3\n6,90'][i + 1], '#fff2d0', 1.0, 0.6, { k: 1.2, bg: '#1a1410', fs: 0.5 }); mn.position.set(x + i * 1.1, 2.35, ZB + 0.03); G.add(mn); }
    // Wärmelampen + Essen hinter Glas
    for (let i = -1; i <= 1; i++) { G.add(box(0.5, 0.06, 0.3, M.warm, x + i * 1.1, 1.65, ZB + 0.45)); lamps.push([x + i * 1.1, 1.5, ZB + 0.6, 'warm']); G.add(box(0.5, 0.1, 0.3, M.fries, x + i * 1.1, 1.15, ZB + 0.45)); }
    const gl = box(3.6, 0.4, 0.02, M.glass, x, 1.3, ZB + 0.9); gl.castShadow = false; G.add(gl);
  }
  // Mitte: Ausgabe-Theken links/rechts vom Küchendurchgang + Regel-Tafel
  for (const sx of [-1, 1]) { G.add(wbox(1.35, 1.05, 0.7, M.dwood, sx * 1.6, 0.525, ZB + 0.55, 1)); G.add(box(1.45, 0.05, 0.8, M.steel, sx * 1.6, 1.075, ZB + 0.55)); }
  const rule = sign('ISS NICHTS,\nDAS NOCH\nWARM IST.', '#ffe9a0', 2.6, 1.15, { frame: 1, k: 0, fs: 0.62 }); rule.position.set(0, 3.15, ZB + 0.04); G.add(rule); U.rule = rule;
  // Küchenglocke auf der rechten Ausgabe
  const bell = new THREE.Group(); bell.position.set(1.25, 1.1, ZB + 0.6);
  bell.add(cyl(0.07, 0.07, 0.015, M.bsteel, 0, 0.007, 0)); const dome = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 10, 0, 6.3, 0, 1.57), M.steel); dome.position.y = 0.015; dome.castShadow = true; bell.add(dome); bell.add(cyl(0.008, 0.008, 0.03, M.steel, 0, 0.09, 0, 8));
  G.add(bell); U.bell = bell; U.bellDome = dome;
  // Schwingtüren (Scharniere bei x=±0.8, z=ZB-0.1)
  const doors = [];
  for (const sx of [-1, 1]) {
    const hinge = new THREE.Group(); hinge.position.set(sx * 0.8, 0, ZB - 0.1);
    const d = wbox(0.78, 1.9, 0.05, M.steel, -sx * 0.4, 1.15, 0, 0.8); hinge.add(d);
    const win = new THREE.Mesh(new THREE.CircleGeometry(0.13, 24), M.glass); win.position.set(-sx * 0.4, 1.6, 0.03); hinge.add(win); const win2 = win.clone(); win2.position.z = -0.03; win2.rotation.y = Math.PI; hinge.add(win2);
    G.add(hinge); doors.push([hinge, sx]);
  }
  U.setDoors = k => doors.forEach(([h, sx]) => { h.rotation.y = sx * k * 1.25; });

  // ---------- Tische mit Tabletts + Dampf ----------
  const steamM = new THREE.SpriteMaterial({ map: steamTex(), transparent: true, depthWrite: false, opacity: 0.0 });
  const steam = []; U.trays = []; U.tables = [];
  TABLES.forEach(([x, z], k) => {
    const t = table(M, x, z, R, k); G.add(t.g); U.tables.push(t);
    const isG = x === GT[0] && z === GT[1];
    const tr = trayFood(M, isG ? 0 : k % 3, R); tr.position.set(x + (R() - 0.5) * 0.15, 0.77, z + (isG ? -0.18 : (R() - 0.5) * 0.15)); tr.rotation.y = (R() - 0.5) * 0.6; G.add(tr); U.trays.push(tr);
    if (!isG && k % 4 === 1) { const tr2 = trayFood(M, (k + 1) % 3, R); tr2.position.set(x + 0.2, 0.77, z + 0.25); tr2.rotation.y = 0.4; G.add(tr2); }
    for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(steamM.clone()); s.userData = { base: tr.position.clone().add(new THREE.Vector3(-0.05 + R() * 0.1, 0.1, -0.05 + R() * 0.1)), ph: R(), sp: 0.7 + R() * 0.5, k: 1 }; s.renderOrder = 6; G.add(s); steam.push(s); }
  });
  // ---------- Küche ----------
  const KX = 4, KZ0 = -11;
  G.add(wbox(2 * KX, 0.2, ZB - KZ0, M.tile, 0, -0.1, (ZB + KZ0) / 2, 0.6));
  G.add(wbox(0.2, CEIL, ZB - KZ0, M.ktile, -KX - 0.1, CEIL / 2, (ZB + KZ0) / 2, 1)); G.add(wbox(0.2, CEIL, ZB - KZ0, M.ktile, KX + 0.1, CEIL / 2, (ZB + KZ0) / 2, 1)); G.add(wbox(2 * KX, CEIL, 0.2, M.ktile, 0, CEIL / 2, KZ0 - 0.1, 1));
  G.add(wbox(2 * KX, 0.12, ZB - KZ0, M.concrete, 0, CEIL + 0.06, (ZB + KZ0) / 2, 2));
  // Fliesen-Fugen an den Wänden (Raster)
  const fm = std(0x9a9a94, 0.8); for (let y = 0.3; y < 2.4; y += 0.3) { G.add(box(2 * KX, 0.008, 0.005, fm, 0, y, KZ0 + 0.003)); G.add(box(0.005, 0.008, ZB - KZ0, fm, -KX + 0.003, y, (ZB + KZ0) / 2)); G.add(box(0.005, 0.008, ZB - KZ0, fm, KX - 0.003, y, (ZB + KZ0) / 2)); }
  // Herd-Insel (z -8.5) mit Brennern, Töpfen, Dunstabzug
  const isl = wbox(4.6, 0.9, 1.1, M.steel, 0, 0.45, -8.5, 0.8); G.add(isl); G.add(box(4.7, 0.04, 1.2, M.bsteel, 0, 0.92, -8.5));
  for (let i = 0; i < 6; i++) { const x = -1.9 + i * 0.76; for (const dz of [-0.25, 0.25]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 24), M.burner); r.rotation.x = Math.PI / 2; r.position.set(x, 0.945, -8.5 + dz); G.add(r); } for (let j = 0; j < 3; j++) G.add(box(0.1, 0.1, 0.02, M.dark, x + (j - 1) * 0.12, 0.6, -7.94)); }
  const pots = [];
  for (const [x, dz, r, h] of [[-1.9, -0.25, 0.16, 0.22], [-1.14, 0.25, 0.13, 0.16], [0.38, -0.25, 0.18, 0.28], [1.14, 0.25, 0.14, 0.18], [1.9, -0.25, 0.15, 0.2]]) {
    const p = new THREE.Group(); p.position.set(x, 0.94, -8.5 + dz); const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.95, h, 24, 1, true), M.steel); body.position.y = h / 2; body.castShadow = true; p.add(body); p.add(cyl(r * 0.95, r * 0.95, 0.01, M.bsteel, 0, 0.005, 0)); p.add(box(0.18, 0.02, 0.03, M.black, r + 0.08, h * 0.8, 0));
    const lid = cyl(r * 1.02, r * 1.02, 0.015, M.steel, 0, h + 0.01, 0); p.add(lid); G.add(p); pots.push(p);
    for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(steamM.clone()); s.userData = { base: new THREE.Vector3(x, 0.94 + h + 0.05, -8.5 + dz), ph: R(), sp: 0.9, k: 1.6 }; s.renderOrder = 6; G.add(s); steam.push(s); }
  }
  U.pots = pots; U.fallPot = pots[4]; U.fallPot0 = pots[4].position.clone();
  const hood = wbox(4.8, 0.5, 1.4, M.bsteel, 0, 3.0, -8.5, 1); G.add(hood); for (let i = -2; i <= 2; i++) { G.add(box(0.5, 0.03, 0.3, M.warm, i * 0.9, 2.74, -8.5)); }
  lamps.push([-1.2, 2.4, -8.5, 'kwarm'], [1.2, 2.4, -8.5, 'kwarm']);
  // Arbeitsflächen an den Wänden, Regale, Pfannen
  G.add(wbox(7.6, 0.9, 0.7, M.steel, 0, 0.45, KZ0 + 0.4, 0.8)); G.add(box(7.6, 0.04, 0.75, M.bsteel, 0, 0.92, KZ0 + 0.4));
  for (let i = 0; i < 6; i++) { const x = -3.2 + i * 1.3; G.add(box(1.0, 0.03, 0.4, M.steel, x, 1.7, KZ0 + 0.25)); G.add(box(1.0, 0.03, 0.4, M.steel, x, 2.2, KZ0 + 0.25)); for (let j = 0; j < 3; j++) G.add(cyl(0.08, 0.08, 0.14, j % 2 ? M.cup : M.steel, x - 0.3 + j * 0.3, 1.79, KZ0 + 0.25)); }
  for (const sx of [-1, 1]) { G.add(wbox(0.7, 0.9, 4.0, M.steel, sx * (KX - 0.4), 0.45, -7.4, 0.8)); G.add(box(0.75, 0.04, 4.0, M.bsteel, sx * (KX - 0.4), 0.92, -7.4)); for (let i = 0; i < 4; i++) { const pan = new THREE.Group(); pan.add(cyl(0.14, 0.12, 0.04, M.dark, 0, 0, 0)); pan.add(box(0.03, 0.02, 0.3, M.dark, 0, 0, 0.22)); pan.rotation.x = Math.PI / 2; pan.position.set(sx * (KX - 0.05), 1.8, -9.0 + i * 0.5); G.add(pan); } }
  G.add(box(7.6, 0.03, 0.6, M.panel, 0, CEIL - 0.02, -6.0)); lamps.push([0, CEIL - 0.4, -6.0, 'kpanel']);
  U.kLights = [[0, 2.3, -8.5], [0, 3.5, -6.0]];

  // ---------- Kühlraum (hinter rechter Wand) ----------
  const CX0 = XW + 0.2, CX1 = 11.6, CZ0 = -0.2, CZ1 = 4.6;
  const cfloor = ph('metal_plate'); cfloor.color = new THREE.Color(0x9fb4c4);
  G.add(wbox(CX1 - CX0, 0.2, CZ1 - CZ0, cfloor, (CX0 + CX1) / 2, -0.1, (CZ0 + CZ1) / 2, 1));
  const cw = ph('white_plaster_02'); cw.color = new THREE.Color(0xc4d8e6);
  G.add(wbox(0.2, 3.0, CZ1 - CZ0, cw, CX1 + 0.1, 1.5, (CZ0 + CZ1) / 2, 1)); G.add(wbox(CX1 - CX0, 3.0, 0.2, cw, (CX0 + CX1) / 2, 1.5, CZ0 - 0.1, 1)); G.add(wbox(CX1 - CX0, 3.0, 0.2, cw, (CX0 + CX1) / 2, 1.5, CZ1 + 0.1, 1));
  G.add(wbox(CX1 - CX0, 0.12, CZ1 - CZ0, cw, (CX0 + CX1) / 2, 3.06, (CZ0 + CZ1) / 2, 1));
  // Innenseite der Tür-Wand
  G.add(wbox(0.05, 3.0, 1.45 - CZ0, cw, CX0 + 0.03, 1.5, (CZ0 + 1.45) / 2, 1)); G.add(wbox(0.05, 3.0, CZ1 - 2.55, cw, CX0 + 0.03, 1.5, (2.55 + CZ1) / 2, 1)); G.add(wbox(0.05, 0.8, 1.1, cw, CX0 + 0.03, 2.6, 2.0, 1));
  // Regale mit Kisten, Fleisch-Haken, Eis
  for (const z of [CZ0 + 0.35, CZ1 - 0.35]) for (let y = 0.4; y < 2.6; y += 0.6) { G.add(box(CX1 - CX0 - 0.4, 0.03, 0.5, M.steel, (CX0 + CX1) / 2 + 0.1, y, z)); for (let i = 0; i < 5; i++) { const c = box(0.4, 0.28, 0.35, i % 2 ? std(0xd8d0c0, 0.8) : std(0x4a7aa0, 0.6), CX0 + 0.6 + i * 0.6, y + 0.16, z); G.add(c); G.add(box(0.42, 0.02, 0.37, M.frost, CX0 + 0.6 + i * 0.6, y + 0.31, z)); } }
  for (let y = 0.4; y < 2.6; y += 0.6) G.add(box(0.5, 0.03, CZ1 - CZ0 - 1.4, M.steel, CX1 - 0.3, y, (CZ0 + CZ1) / 2));
  G.add(box(CX1 - CX0, 0.02, CZ1 - CZ0, M.frost, (CX0 + CX1) / 2, 2.99, (CZ0 + CZ1) / 2));
  const cpanel = box(1.4, 0.03, 0.4, M.ice, (CX0 + CX1) / 2, 2.98, (CZ0 + CZ1) / 2); G.add(cpanel); U.coldLight = [(CX0 + CX1) / 2, 2.6, (CZ0 + CZ1) / 2]; lamps.push([(CX0 + CX1) / 2, 2.6, (CZ0 + CZ1) / 2, 'ice'], [CX0 + 0.8, 2.6, 1.0, 'ice'], [CX0 + 0.8, 2.6, 3.4, 'ice']);
  // Streifenvorhang innen
  for (let i = 0; i < 9; i++) { const s = box(0.004, 2.0, 0.11, new THREE.MeshPhysicalMaterial({ color: 0xcfe6f0, transparent: true, opacity: 0.25, roughness: 0.15 }), CX0 + 0.12, 1.2, 1.5 + i * 0.12); s.castShadow = false; G.add(s); }
  // Kühlraum-Tür (Scharnier bei z=1.45, öffnet nach außen in die Halle)
  const ch = new THREE.Group(); ch.position.set(XW + 0.0, 0, 1.45);
  const cd = wbox(0.12, 2.15, 1.08, M.steel, 0, 1.08, 0.55, 0.8); ch.add(cd); ch.add(box(0.06, 0.06, 0.4, M.black, -0.1, 1.1, 0.9));
  const port = new THREE.Mesh(new THREE.CircleGeometry(0.15, 24), new THREE.MeshStandardMaterial({ color: 0xa8c4d4, roughness: 0.3, transparent: true, opacity: 0.3 })); port.position.set(-0.065, 1.6, 0.55); port.rotation.y = -Math.PI / 2; ch.add(port); const port2 = port.clone(); port2.position.x = 0.065; port2.rotation.y = Math.PI / 2; ch.add(port2);
  G.add(ch); U.setCold = k => { ch.rotation.y = k * 1.5; };
  const cs = sign('KÜHLRAUM\n-18 °C', '#bfe8ff', 1.1, 0.45, { k: 1.6, fs: 0.6 }); cs.position.set(XW - 0.02, 2.55, 2.0); cs.rotation.y = -Math.PI / 2; G.add(cs);
  // Funkgerät (liegt später auf den Küchenfliesen)
  U.radio = new THREE.Group(); G.add(U.radio); U.radio.visible = false;
  new GLTFLoader().load('./assets/models/vintage_radio_transceiver/vintage_radio_transceiver_1k.gltf', g => { g.scene.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); g.scene.scale.setScalar(0.9); U.radio.add(g.scene); U.radioReady = true; });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), emis(0x40ff60, 4)); led.position.set(0.05, 0.08, 0.1); U.radio.add(led); U.radioLed = led;
  // Gabel (fällt)
  U.fork = new THREE.Group(); U.fork.scale.setScalar(1.4); U.fork.add(box(0.012, 0.004, 0.16, M.steel, 0, 0, 0)); for (let i = -1; i <= 1; i++) U.fork.add(box(0.003, 0.003, 0.05, M.steel, i * 0.005, 0, 0.1)); G.add(U.fork);

  // ---------- Mall-Gang vor dem Eingang ----------
  const GZ1 = 19;
  G.add(wbox(8, 0.2, GZ1 - ZF, M.floor, 0, -0.1, (ZF + GZ1) / 2, 1.2)); G.add(wbox(8, 0.12, GZ1 - ZF, ceilM, 0, 3.06, (ZF + GZ1) / 2, 1.2));
  G.add(wbox(0.2, 3.0, GZ1 - ZF, M.wall, -4.1, 1.5, (ZF + GZ1) / 2, 2)); G.add(wbox(0.2, 3.0, GZ1 - ZF, M.wall, 4.1, 1.5, (ZF + GZ1) / 2, 2)); G.add(wbox(8.4, 3.0, 0.2, M.wall, 0, 1.5, GZ1 + 0.1, 2));
  G.add(box(8, 1.2, 0.2, M.wall, 0, 3.6, ZF + 0.3));
  for (const [x, z, ry, name, col] of [[-4.0, 15, Math.PI / 2, 'SCHUHE', '#ff7ab0'], [4.0, 14.2, -Math.PI / 2, 'OPTIK', '#8affc8'], [0, 18.95, Math.PI, 'SPIELWAREN', '#ffd04a']]) {
    const sh = wbox(3.0, 2.4, 0.05, M.metal, x, 1.2, z, 0.8); sh.rotation.y = ry; G.add(sh);
    const s = sign(name, col, 2.4, 0.45); s.position.set(x + Math.sin(ry) * 0.05, 2.65, z + Math.cos(ry) * 0.05); s.rotation.y = ry; G.add(s);
  }
  for (const z of [13, 16.5]) { G.add(box(1.2, 0.03, 0.5, M.panel, 0, 3.0, z)); lamps.push([0, 2.7, z, 'panel']); }
  G.add(box(1.8, 0.45, 0.5, M.dwood, 2.8, 0.225, 17.2)); // Bank im Gang

  U.steam = steam; U.lamps = lamps;
  return G;
}

// Dampf animieren: k = Gesamtstärke (0..1), cold = Atem-/Kältenebel anderswo
export function animSteam(U, t, k = 1) {
  for (const s of U.steam) {
    const d = s.userData; const u = ((t * d.sp * 0.55 + d.ph) % 1 + 1) % 1;
    s.position.set(d.base.x + Math.sin(t * 1.3 + d.ph * 9) * 0.04 * u, d.base.y + u * 0.5 * d.k, d.base.z + Math.cos(t * 1.1 + d.ph * 7) * 0.04 * u);
    const sc = (0.05 + u * 0.18) * d.k; s.scale.set(sc, sc * 1.5, sc); s.material.opacity = k * 0.24 * Math.sin(u * Math.PI) * (d.op ?? 1);
  }
}
