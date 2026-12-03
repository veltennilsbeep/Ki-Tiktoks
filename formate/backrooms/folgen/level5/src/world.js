// Level 5 „Terror Hotel“: Hotelflur mit Rezeption, Zimmer 507 + Bad, Wäscheschacht, Heizungsraum mit drei Gängen.
import * as THREE from 'three';
import { load, ph, set3, textTex, waterNormal, rng } from './tex.js';

// ---------- Geometrie-Helfer mit Welt-UVs ----------
function boxUV(geo, w, h, d, tile) {
  const uv = geo.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / tile, uv.getY(k) * dims[f][1] / tile); }
  uv.needsUpdate = true; return geo;
}
export function box(parent, w, h, d, x, y, z, mat, tile = 1, o = {}) {
  const m = new THREE.Mesh(boxUV(new THREE.BoxGeometry(w, h, d), w, h, d, tile), mat);
  m.position.set(x, y, z); m.castShadow = o.cast ?? true; m.receiveShadow = true; if (o.ry) m.rotation.y = o.ry; parent.add(m); return m;
}
export function plane(parent, w, h, mat, tile, pos, rot, o = {}) {
  const g = new THREE.PlaneGeometry(w, h); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tile + (o.ou || 0), uv.getY(i) * h / tile + (o.ov || 0));
  const m = new THREE.Mesh(g, mat); m.position.copy(pos); m.rotation.set(...rot); m.receiveShadow = true; parent.add(m); return m;
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cyl = (parent, r1, r2, h, x, y, z, mat, seg = 24, rx = 0, rz = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };

// ---------- Materialien ----------
export function materials() {
  const M = {};
  M.wall = set3('wall_col', 'wall_nor', 'wall_rough', { envMapIntensity: 0.25 });
  M.carpet = set3('carpet_col', 'carpet_nor', 'carpet_rough', { envMapIntensity: 0.15 });
  M.wood = ph('dark_wood', { m: { envMapIntensity: 0.6 } });
  M.woodDark = ph('dark_wood', { m: { color: 0x6b5a50, envMapIntensity: 0.5 } });
  M.plaster = ph('white_plaster_02', { m: { color: 0xf2e8d6 } });
  M.marble = ph('marble_01', { m: { envMapIntensity: 0.9, roughness: 0.6 } });
  M.concrete = ph('concrete_wall_003', { m: { color: 0x7c766e } });
  M.concFloor = ph('concrete_floor_01', { m: { color: 0x847e76 } });
  M.concShaft = ph('concrete_wall_003', { m: { color: 0x6e6862 } });
  M.rust = ph('rusty_metal_02', { metal: true, m: { envMapIntensity: 0.6 } });
  M.plate = ph('metal_plate', { metal: true, m: { envMapIntensity: 0.7 } });
  M.brass = new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 1, roughness: 0.3, envMapIntensity: 1.2 });
  M.brassDark = new THREE.MeshStandardMaterial({ color: 0x8a6a2a, metalness: 1, roughness: 0.42, envMapIntensity: 1.0 });
  M.steel = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, metalness: 1, roughness: 0.35, envMapIntensity: 1.0 });
  M.black = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.9 });
  M.shade = new THREE.MeshStandardMaterial({ color: 0xffe2b0, emissive: 0xffb45a, emissiveIntensity: 2.2, roughness: 0.8, side: THREE.DoubleSide });
  M.bulb = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffc070, emissiveIntensity: 6 });
  M.fabric = new THREE.MeshStandardMaterial({ color: 0x5e1b22, roughness: 0.9, normalMap: load('carpet_nor', false), normalScale: new THREE.Vector2(0.4, 0.4) });
  M.linen = new THREE.MeshStandardMaterial({ color: 0xe8e0d0, roughness: 0.95, normalMap: load('white_plaster_02_nor', false), normalScale: new THREE.Vector2(0.3, 0.3) });
  M.tile = ph('marble_01', { m: { color: 0xe8e4dc, roughness: 0.4, envMapIntensity: 1 } });
  M.water = new THREE.MeshPhysicalMaterial({ color: 0x140a08, roughness: 0.03, metalness: 0.1, transparent: true, opacity: 0.72, normalMap: waterNormal(), normalScale: new THREE.Vector2(0.35, 0.35), envMapIntensity: 0.9, depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.02 });
  M.waterDeep = new THREE.MeshPhysicalMaterial({ color: 0x0a0d08, roughness: 0.02, transparent: true, opacity: 0.9, normalMap: waterNormal(), normalScale: new THREE.Vector2(0.6, 0.6), envMapIntensity: 0.12, depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.03 });
  return M;
}

// ---------- Wand mit Holzvertäfelung, Leisten ----------
function paneledWall(g, M, len, H, pos, ry, { tile = 1.4 } = {}) {
  // Wand-Gruppe in lokalen Koordinaten: x entlang der Wand, Innenseite = +z
  const w = new THREE.Group(); w.position.copy(pos); w.rotation.y = ry; g.add(w);
  plane(w, len, H - 1.05, M.wall, tile, V(0, 1.05 + (H - 1.05) / 2, 0), [0, 0, 0]);
  box(w, len, 1.05, 0.04, 0, 0.525, 0.02, M.wood, 1.2, { cast: false });
  box(w, len, 0.07, 0.07, 0, 1.06, 0.04, M.woodDark, 1, { cast: false }); // Handlauf-Leiste
  box(w, len, 0.16, 0.03, 0, 0.08, 0.055, M.woodDark, 1, { cast: false });   // Fußleiste
  box(w, len, 0.14, 0.14, 0, H - 0.07, 0.07, M.plaster, 1, { cast: false }); // Stuckleiste
  // Paneel-Rahmen in der Vertäfelung
  for (let x = -len / 2 + 0.6; x < len / 2 - 0.3; x += 1.2) { box(w, 0.9, 0.025, 0.02, x, 0.85, 0.05, M.woodDark, 1, { cast: false }); box(w, 0.9, 0.025, 0.02, x, 0.25, 0.05, M.woodDark, 1, { cast: false }); }
  return w;
}

function sconce(g, M, x, y, z, ry) {
  const s = new THREE.Group(); s.position.set(x, y, z); s.rotation.y = ry; g.add(s);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 20), M.brass); plate.rotation.x = Math.PI / 2; s.add(plate);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 8), M.brass); arm.rotation.x = Math.PI / 2; arm.position.z = 0.1; s.add(arm);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 0.17, 24, 1, true), M.shade); shade.position.set(0, 0.06, 0.2); s.add(shade);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), M.bulb); b.position.set(0, 0.04, 0.2); s.add(b);
  return s;
}

function chandelier(g, M, x, y, z) {
  const c = new THREE.Group(); c.position.set(x, y, z); g.add(c);
  cyl(c, 0.01, 0.01, 0.6, 0, 0.3, 0, M.brass, 8);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.02, 8, 40), M.brass); ring.rotation.x = Math.PI / 2; c.add(ring);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.1, 16, 1, true), M.shade); sh.position.set(Math.cos(a) * 0.4, 0.06, Math.sin(a) * 0.4); c.add(sh); }
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), M.brass); ball.position.y = -0.05; c.add(ball);
  return c;
}

function roomDoor(g, M, number, x, z, ry, open = 0) {
  // Tür in einer Wand; lokale +z zeigt in den Flur
  const d = new THREE.Group(); d.position.set(x, 0, z); d.rotation.y = ry; g.add(d);
  box(d, 0.11, 2.36, 0.1, -0.555, 1.18, 0.02, M.woodDark, 1); box(d, 0.11, 2.36, 0.1, 0.555, 1.18, 0.02, M.woodDark, 1); box(d, 1.22, 0.14, 0.1, 0, 2.29, 0.02, M.woodDark, 1); // Rahmen
  const hinge = new THREE.Group(); hinge.position.set(-0.5, 0, 0.04); d.add(hinge); hinge.rotation.y = -open * 1.3;
  const leaf = box(hinge, 1.0, 2.2, 0.05, 0.5, 1.1, 0, M.wood, 1.1);
  for (const yy of [0.55, 1.55]) box(hinge, 0.72, 0.75, 0.015, 0.5, yy, 0.032, M.woodDark, 1, { cast: false });
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), M.brass); knob.position.set(0.88, 1.02, 0.07); hinge.add(knob);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.01), M.brass); plate.position.set(0.88, 1.02, 0.03); hinge.add(plate);
  const num = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.12), new THREE.MeshStandardMaterial({ map: textTex(256, 110, (c, w, h) => { c.fillStyle = '#3a2410'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d8b050'; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = '#e8c060'; c.font = 'bold 74px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(number), w / 2, h / 2 + 4); }), metalness: 0.3, roughness: 0.4 }));
  num.position.set(0.5, 1.72, 0.035); hinge.add(num);
  const peep = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 12), M.brass); peep.rotation.x = Math.PI / 2; peep.position.set(0.5, 1.5, 0.035); hinge.add(peep);
  d.userData = { hinge, knob };
  return d;
}

// ============================ HOTELFLUR ============================
export function buildHall(M) {
  const g = new THREE.Group(); g.name = 'hall';
  const W = 3.2, H = 3.2, L = 44;
  plane(g, W, L, M.carpet, 1.0, V(0, 0, L / 2), [-Math.PI / 2, 0, 0]);
  plane(g, W, L, M.plaster, 1.6, V(0, H, L / 2), [Math.PI / 2, 0, 0]);
  // Kassetten-Decke: Unterzüge
  for (let z = 2; z < L; z += 4) box(g, W, 0.14, 0.22, 0, H - 0.07, z, M.plaster, 1, { cast: false });
  // Linke Wand (x=-1.6) mit Öffnung für Seitengang bei z 2.2..3.8
  paneledWall(g, M, 2.2, H, V(-W / 2, 0, 1.1), Math.PI / 2);
  paneledWall(g, M, L - 3.8, H, V(-W / 2, 0, 3.8 + (L - 3.8) / 2), Math.PI / 2);
  box(g, 0.2, H - 2.6, 1.6, -W / 2 - 0.1, 2.6 + (H - 2.6) / 2, 3.0, M.plaster, 1); // Sturz
  // Rechte Wand (x=+1.6) mit Öffnung zur Lobby z 4..9.5
  paneledWall(g, M, 4, H, V(W / 2, 0, 2), -Math.PI / 2);
  paneledWall(g, M, L - 9.5, H, V(W / 2, 0, 9.5 + (L - 9.5) / 2), -Math.PI / 2);
  // Stirnwände
  const front = new THREE.Group(); g.add(front);
  paneledWall(front, M, 0.9, H, V(-1.15, 0, 0), 0); paneledWall(front, M, 0.9, H, V(1.15, 0, 0), 0);
  plane(front, 1.4, H - 2.4, M.wall, 1.4, V(0, 2.4 + (H - 2.4) / 2, 0.001), [0, 0, 0]);
  paneledWall(g, M, W, H, V(0, 0, L), Math.PI);
  // Fahrstuhl: Messing-Art-déco-Rahmen, zwei Schiebetüren, Kabine dahinter
  const el = new THREE.Group(); g.add(el);
  box(el, 1.7, 0.12, 0.16, 0, 2.44, 0.06, M.brass, 1); for (const s of [-1, 1]) box(el, 0.12, 2.44, 0.16, s * 0.79, 1.22, 0.06, M.brass, 1);
  const fan = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32, 0, Math.PI), M.brassDark); fan.position.set(0, 2.5, 0.03); el.add(fan);
  for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; const r = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.4, 0.01), M.brass); r.position.set(Math.cos(a) * 0.2, 2.5 + Math.sin(a) * 0.2, 0.04); r.rotation.z = a - Math.PI / 2; el.add(r); }
  const ind = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.12), new THREE.MeshStandardMaterial({ map: textTex(256, 90, (c, w, h) => { c.fillStyle = '#120804'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff6a2a'; c.font = 'bold 70px "Courier New"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('5', w / 2, h / 2 + 4); }), emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0 }));
  ind.material.emissiveMap = ind.material.map; ind.material.emissiveIntensity = 1.4; ind.position.set(0, 2.86, 0.03); el.add(ind);
  const doors = []; for (const s of [-1, 1]) { const dd = box(el, 0.72, 2.36, 0.04, s * 0.36, 1.18, -0.03, M.brass, 1); for (const yy of [0.6, 1.2, 1.8]) box(dd, 0.6, 0.02, 0.012, 0, yy - 1.18, 0.026, M.brassDark, 1, { cast: false }); doors.push(dd); }
  // Kabine
  const car = new THREE.Group(); car.position.z = -1.35; el.add(car);
  box(car, 1.8, 0.05, 2.6, 0, 0, 0, M.plate, 1); box(car, 1.8, 0.05, 2.6, 0, 2.6, 0, M.steel, 1);
  box(car, 0.05, 2.6, 2.6, -0.9, 1.3, 0, M.steel, 1.2); box(car, 0.05, 2.6, 2.6, 0.9, 1.3, 0, M.steel, 1.2); box(car, 1.8, 2.6, 0.05, 0, 1.3, -1.3, M.steel, 1.2);
  const cl = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.6), M.bulb); cl.material = M.shade; cl.rotation.x = Math.PI / 2; cl.position.y = 2.57; car.add(cl);
  g.userData.elevatorDoors = doors;
  // Seitengang links (dunkel): kurzes Stück
  const side = new THREE.Group(); g.add(side);
  plane(side, 6, 1.6, M.carpet, 1, V(-W / 2 - 3, 0, 3.0), [-Math.PI / 2, 0, 0]);
  plane(side, 6, 1.6, M.plaster, 1.6, V(-W / 2 - 3, 2.6, 3.0), [Math.PI / 2, 0, 0]);
  paneledWall(side, M, 6, 2.6, V(-W / 2 - 3, 0, 2.2), 0); paneledWall(side, M, 6, 2.6, V(-W / 2 - 3, 0, 3.8), Math.PI);
  // Lobby/Rezeption rechts
  const lob = new THREE.Group(); g.add(lob);
  const LX0 = W / 2, LX1 = 8, LZ0 = 3, LZ1 = 10.5, LH = 3.6;
  plane(lob, LX1 - LX0, LZ1 - LZ0, M.carpet, 1.0, V((LX0 + LX1) / 2, 0.002, (LZ0 + LZ1) / 2), [-Math.PI / 2, 0, 0]);
  plane(lob, LX1 - LX0, LZ1 - LZ0, M.plaster, 1.6, V((LX0 + LX1) / 2, LH, (LZ0 + LZ1) / 2), [Math.PI / 2, 0, 0]);
  paneledWall(lob, M, LX1 - LX0, LH, V((LX0 + LX1) / 2, 0, LZ0), 0); paneledWall(lob, M, LX1 - LX0, LH, V((LX0 + LX1) / 2, 0, LZ1), Math.PI);
  paneledWall(lob, M, LZ1 - LZ0, LH, V(LX1, 0, (LZ0 + LZ1) / 2), -Math.PI / 2);
  box(lob, 0.2, LH - H, LZ1 - LZ0, LX0, H + (LH - H) / 2, (LZ0 + LZ1) / 2, M.plaster, 1);
  for (const z of [4, 9.5]) box(lob, 0.3, H, 0.3, LX0, H / 2, z, M.woodDark, 1);
  // Rezeptionstresen
  box(lob, 0.7, 1.08, 4.2, 6.3, 0.54, 6.75, M.wood, 1); box(lob, 0.82, 0.05, 4.32, 6.3, 1.105, 6.75, M.marble, 1.5);
  for (let z = 5.0; z < 8.6; z += 0.7) box(lob, 0.02, 0.8, 0.5, 5.94, 0.5, z, M.woodDark, 1, { cast: false });
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.brass); bell.position.set(6.1, 1.13, 5.6); lob.add(bell);
  // Schlüsselbrett
  box(lob, 0.05, 1.0, 1.6, LX1 - 0.04, 1.75, 8.7, M.woodDark, 1);
  const r = rng(5); for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) { if (r() < 0.25) continue; const k = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.12, 0.05), M.brass); k.position.set(LX1 - 0.08, 2.1 - i * 0.22, 8.05 + j * 0.25); lob.add(k); }
  // Hausordnung im Goldrahmen hinter dem Tresen
  const rules = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.3), new THREE.MeshStandardMaterial({ roughness: 0.7, map: textTex(600, 780, (c, w, h) => {
    c.fillStyle = '#efe4c8'; c.fillRect(0, 0, w, h); const gr = c.createRadialGradient(w / 2, h / 2, 80, w / 2, h / 2, 520); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(90,60,20,0.35)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#6a1018'; c.lineWidth = 6; c.strokeRect(24, 24, w - 48, h - 48); c.lineWidth = 2; c.strokeRect(36, 36, w - 72, h - 72);
    c.fillStyle = '#5a0c14'; c.textAlign = 'center'; c.font = 'bold 64px Georgia'; c.fillText('HAUSORDNUNG', w / 2, 120);
    c.font = 'italic 26px Georgia'; c.fillStyle = '#3a2a1a'; c.fillText('— Grand Hotel · Etage 5 —', w / 2, 165);
    c.fillStyle = '#1e1610'; c.font = 'bold 40px Georgia';
    const L = [['I.', 'Antworte keiner', 'Stimme im Flur.'], ['II.', 'Wenn die Musik aufhört,', 'geh in ein Zimmer.'], ['III.', 'Öffne keine Tür,', 'an die geklopft wird.']];
    L.forEach(([n, a, b], i) => { const y = 262 + i * 150; c.fillStyle = '#6a1018'; c.fillText(n, w / 2, y); c.fillStyle = '#1e1610'; c.fillText(a, w / 2, y + 50); c.fillText(b, w / 2, y + 96); });
    c.font = 'italic 24px Georgia'; c.fillStyle = '#5a4a3a'; c.fillText('Die Direktion', w / 2, h - 52);
  }) }));
  rules.position.set(LX1 - 0.06, 1.95, 5.4); rules.rotation.y = -Math.PI / 2; lob.add(rules);
  const fr = new THREE.Group(); fr.position.copy(rules.position); fr.rotation.y = -Math.PI / 2; lob.add(fr);
  box(fr, 1.12, 0.07, 0.05, 0, 0.68, 0, M.brass, 1); box(fr, 1.12, 0.07, 0.05, 0, -0.68, 0, M.brass, 1); box(fr, 0.07, 1.43, 0.05, -0.53, 0, 0, M.brass, 1); box(fr, 0.07, 1.43, 0.05, 0.53, 0, 0, M.brass, 1);
  chandelier(lob, M, 4.8, LH - 0.7, 6.8);
  // Sessel in der Lobby
  for (const [x, z, ry] of [[3.0, 9.6, Math.PI], [4.2, 9.6, Math.PI]]) { const a = new THREE.Group(); a.position.set(x, 0, z); a.rotation.y = ry; lob.add(a); box(a, 0.8, 0.42, 0.75, 0, 0.21, 0, M.fabric, 1); box(a, 0.8, 0.6, 0.15, 0, 0.7, -0.32, M.fabric, 1); box(a, 0.14, 0.25, 0.75, -0.36, 0.5, 0, M.fabric, 1); box(a, 0.14, 0.25, 0.75, 0.36, 0.5, 0, M.fabric, 1); }
  // Grammophon auf Beistelltisch (Musikquelle)
  const gram = new THREE.Group(); gram.position.set(2.35, 0, 10.05); lob.add(gram);
  box(gram, 0.6, 0.05, 0.5, 0, 0.75, 0, M.wood, 1); for (const [x, z] of [[-0.25, -0.2], [0.25, -0.2], [-0.25, 0.2], [0.25, 0.2]]) box(gram, 0.04, 0.75, 0.04, x, 0.375, z, M.woodDark, 1);
  box(gram, 0.38, 0.16, 0.38, 0, 0.855, 0, M.wood, 1);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.008, 40), new THREE.MeshStandardMaterial({ color: 0x080808, roughness: 0.25, metalness: 0.3 })); disc.position.set(0, 0.94, 0); gram.add(disc);
  const lbl = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.01, 24), new THREE.MeshStandardMaterial({ color: 0x8a1a1a, roughness: 0.6 })); lbl.position.set(0, 0.946, 0); gram.add(lbl);
  const tone = new THREE.Group(); tone.position.set(0.16, 0.97, -0.12); gram.add(tone);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 8), M.brass); arm.rotation.z = Math.PI / 2; arm.position.x = -0.1; tone.add(arm);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.03, 12), M.brass); head.position.set(-0.2, -0.015, 0); tone.add(head);
  tone.rotation.y = -0.6;
  const hornG = new THREE.LatheGeometry(Array.from({ length: 16 }, (_, i) => new THREE.Vector2(0.015 + Math.pow(i / 15, 2.6) * 0.24, i / 15 * 0.48)), 40);
  const horn = new THREE.Mesh(hornG, new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 1, roughness: 0.3, envMapIntensity: 1.2, side: THREE.DoubleSide })); horn.position.set(-0.1, 0.98, 0.1); horn.rotation.set(0.35, 0, 0.75); gram.add(horn);
  // Zimmertüren
  const doorsOut = {}; let n = 501;
  for (let z = 13; z < L - 2; z += 4) {
    doorsOut[n] = roomDoor(g, M, n, -W / 2 + 0.01, z, Math.PI / 2); n++;
    if (z === 29) { doorsOut[507] = roomDoor(g, M, 507, W / 2 - 0.01, z + 1, -Math.PI / 2, 0); continue; }
    doorsOut[n] = roomDoor(g, M, n, W / 2 - 0.01, z + 1, -Math.PI / 2); n++;
  }
  // Licht-Ankerpunkte (Wandleuchten)
  const lamps = [];
  for (let z = 1.8; z < L; z += 4) { if (z > 3.8 && z < 9.6) { sconce(g, M, -W / 2 + 0.02, 2.05, z, Math.PI / 2); lamps.push([-W / 2 + 0.3, 2.1, z]); continue; } sconce(g, M, -W / 2 + 0.02, 2.05, z, Math.PI / 2); sconce(g, M, W / 2 - 0.02, 2.05, z, -Math.PI / 2); lamps.push([0, 2.2, z]); }
  // Deckenpendel im Flur
  for (const z of [2, 10, 18, 26, 34, 42]) { const pl = new THREE.Group(); pl.position.set(0, H, z); g.add(pl); cyl(pl, 0.008, 0.008, 0.5, 0, -0.25, 0, M.brass, 6); const gl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), M.shade); gl.position.y = -0.6; pl.add(gl); }
  // Konsolentisch + Vase (Details)
  for (const z of [11, 19, 27, 35]) { box(g, 0.4, 0.05, 1.1, -W / 2 + 0.22, 0.8, z, M.wood, 1); for (const dz of [-0.45, 0.45]) box(g, 0.04, 0.8, 0.04, -W / 2 + 0.35, 0.4, z + dz, M.woodDark, 1); cyl(g, 0.06, 0.09, 0.3, -W / 2 + 0.22, 0.98, z, M.brass, 20); }
  // Bilderrahmen
  for (const z of [15, 23, 31, 39]) { const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), new THREE.MeshStandardMaterial({ map: textTex(140, 180, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a3420'); gr.addColorStop(1, '#5a4a2a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(220,200,150,0.25)'; c.beginPath(); c.ellipse(w / 2, h * 0.42, 26, 34, 0, 0, 7); c.fill(); }), roughness: 0.6 })); pic.position.set(W / 2 - 0.03, 1.9, z + 2); pic.rotation.y = -Math.PI / 2; g.add(pic); const f2 = new THREE.Group(); f2.position.copy(pic.position); f2.rotation.y = -Math.PI / 2; g.add(f2); box(f2, 0.8, 0.05, 0.04, 0, 0.47, 0, M.brass, 1); box(f2, 0.8, 0.05, 0.04, 0, -0.47, 0, M.brass, 1); box(f2, 0.05, 0.99, 0.04, -0.38, 0, 0, M.brass, 1); box(f2, 0.05, 0.99, 0.04, 0.38, 0, 0, M.brass, 1); }
  // Rohrbruch-Stelle (links, z=22): aufgebrochene Vertäfelung, Messingrohr, Pfütze
  const burst = new THREE.Group(); burst.position.set(-W / 2 + 0.02, 0, 22); g.add(burst);
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.55), M.black); hole.position.set(0.03, 0.7, 0); hole.rotation.y = Math.PI / 2; burst.add(hole);
  const pipe = cyl(burst, 0.05, 0.05, 1.2, 0.08, 0.7, 0, M.brassDark, 16, Math.PI / 2, 0);
  const shards = []; for (let i = 0; i < 6; i++) { const s = box(burst, 0.02, 0.15 + r() * 0.15, 0.1 + r() * 0.12, 0.05 + r() * 0.3, 0.02, -0.3 + r() * 0.6, M.wood, 1); s.rotation.set(r() * 0.5, r() * 3, 1.3 + r() * 0.3); s.visible = false; shards.push(s); }
  const spray = new THREE.Group(); spray.position.set(0.12, 0.72, 0); burst.add(spray);
  const sprayMat = new THREE.MeshPhysicalMaterial({ color: 0xb8c4bc, roughness: 0.05, transparent: true, opacity: 0.16, envMapIntensity: 0.9, depthWrite: false, clearcoat: 1, side: THREE.DoubleSide });
  const dropMat = new THREE.MeshPhysicalMaterial({ color: 0xe8f0ea, roughness: 0.02, transparent: true, opacity: 0.6, envMapIntensity: 2.5, depthWrite: false });
  for (let i = 0; i < 26; i++) { const len = 0.5 + r() * 1.0; const s = new THREE.Mesh(new THREE.CylinderGeometry(0.002 + r() * 0.004, 0.012 + r() * 0.03, len, 8, 1, true), sprayMat); const a = (r() - 0.5) * 0.7, b = (r() - 0.5) * 0.5; s.position.set(Math.cos(b) * len / 2, Math.sin(a) * len / 2 - 0.05, Math.sin(b) * len / 2); s.rotation.set(0, -b, -Math.PI / 2 + a); spray.add(s); }
  for (let i = 0; i < 60; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.006 + r() * 0.01, 6, 4), dropMat); const a = (r() - 0.5) * 0.9, b = (r() - 0.5) * 0.8, l = 0.2 + r() * 1.3; d.position.set(Math.cos(b) * l, Math.sin(a) * l - l * l * 0.15, Math.sin(b) * l); spray.add(d); }
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 48), M.water); puddle.rotation.x = -Math.PI / 2; puddle.position.set(-0.55, 0.012, 22.2); puddle.scale.set(1.25, 1.9, 1); puddle.renderOrder = 3; g.add(puddle);
  const wetCarpet = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false, roughness: 0.2 })); wetCarpet.rotation.x = -Math.PI / 2; wetCarpet.position.set(-0.5, 0.008, 22.2); wetCarpet.scale.set(1.4, 2.2, 1); g.add(wetCarpet);
  g.userData = { ...g.userData, gram: { disc, tone, group: gram }, lamps, doors: doorsOut, burst: { group: burst, spray, shards, puddle, wetCarpet, pipe }, W, H, L, elevatorDoors: doors };
  return g;
}

// ============================ ZIMMER 507 + BAD ============================
export function buildRoom(M) {
  // Lokale Koordinaten: Tür zum Flur an Wand z=0 (x=0), Raum erstreckt sich nach +z. Bad rechts (x>2.2).
  const g = new THREE.Group(); g.name = 'room';
  const W = 4.4, D = 5.4, H = 3.0;
  plane(g, W, D, M.carpet, 1.0, V(0, 0, D / 2), [-Math.PI / 2, 0, 0]);
  plane(g, W, D, M.plaster, 1.6, V(0, H, D / 2), [Math.PI / 2, 0, 0]);
  // Türwand (z=0): zwei Segmente + Sturz; Türöffnung x -0.6..0.6
  const doorWall = new THREE.Group(); g.add(doorWall);
  paneledWall(doorWall, M, 1.6, H, V(-1.4, 0, 0), 0); paneledWall(doorWall, M, 1.6, H, V(1.4, 0, 0), 0);
  plane(doorWall, 1.2, H - 2.36, M.wall, 1.4, V(0, 2.36 + (H - 2.36) / 2, 0.001), [0, 0, 0]);
  const door = roomDoor(doorWall, M, 507, 0, 0, Math.PI, 0); door.rotation.y = 0; door.position.z = 0.0;
  // Wand ohne Tür (Part 2): Tapete deckt die Öffnung
  const sealed = paneledWall(g, M, 1.25, H, V(0, 0, 0.03), 0); sealed.visible = false;
  paneledWall(g, M, W, H, V(0, 0, D), Math.PI);
  paneledWall(g, M, D, H, V(-W / 2, 0, D / 2), Math.PI / 2);
  // rechte Wand mit Badtür bei z 1.0..2.0
  paneledWall(g, M, 0.9, H, V(W / 2, 0, 0.45), -Math.PI / 2); paneledWall(g, M, D - 2.0, H, V(W / 2, 0, 2.0 + (D - 2.0) / 2), -Math.PI / 2);
  plane(g, 1.1, H - 2.2, M.wall, 1.4, V(W / 2 - 0.001, 2.2 + (H - 2.2) / 2, 1.45), [0, -Math.PI / 2, 0]);
  box(g, 0.08, 2.24, 1.14, W / 2, 1.12, 1.45, M.woodDark, 1, { cast: false });
  const bdoor = new THREE.Group(); bdoor.position.set(W / 2 - 0.02, 0, 0.95); g.add(bdoor); bdoor.rotation.y = 0.9;
  box(bdoor, 0.05, 2.15, 1.0, 0, 1.075, 0.5, M.wood, 1.1);
  // Bett, Nachttische, Lampe, Schrank, Sessel, Vorhänge
  const bed = new THREE.Group(); bed.position.set(-0.6, 0, 4.1); g.add(bed);
  box(bed, 1.9, 0.45, 2.1, 0, 0.225, 0, M.woodDark, 1); box(bed, 1.85, 0.2, 2.0, 0, 0.55, 0.0, M.linen, 1); box(bed, 2.0, 1.3, 0.1, 0, 0.65, 1.07, M.wood, 1);
  box(bed, 1.9, 0.08, 1.2, 0, 0.67, -0.35, M.fabric, 1); for (const x of [-0.45, 0.45]) { const pl = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.45, 6, 12), M.linen); pl.rotation.z = Math.PI / 2; pl.position.set(x, 0.74, 0.75); pl.scale.z = 1.6; bed.add(pl); }
  for (const x of [-1.85, 0.65]) { box(g, 0.5, 0.55, 0.45, x, 0.275, 4.95, M.wood, 1); const lp = new THREE.Group(); lp.position.set(x, 0.55, 4.95); g.add(lp); cyl(lp, 0.08, 0.1, 0.3, 0, 0.15, 0, M.brass, 16); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.25, 24, 1, true), M.shade); sh.position.y = 0.42; lp.add(sh); }
  const ward = box(g, 1.2, 2.3, 0.6, -1.85, 1.15, 1.4, M.wood, 1.1, { ry: Math.PI / 2 });
  box(g, 0.02, 2.1, 0.02, -1.54, 1.15, 1.4, M.woodDark, 1, { cast: false });
  const chair = new THREE.Group(); chair.position.set(1.4, 0, 3.4); chair.rotation.y = -2.4; g.add(chair); box(chair, 0.75, 0.42, 0.7, 0, 0.21, 0, M.fabric, 1); box(chair, 0.75, 0.6, 0.14, 0, 0.7, -0.3, M.fabric, 1);
  const curt = new THREE.MeshStandardMaterial({ color: 0x4a0e14, roughness: 0.92, side: THREE.DoubleSide });
  for (let i = 0; i < 2; i++) { const cg = new THREE.PlaneGeometry(1.0, 2.6, 24, 1); const p = cg.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getX(k) * 18) * 0.04); cg.computeVertexNormals(); const cm = new THREE.Mesh(cg, curt); cm.position.set(-W / 2 + 0.06, 1.4, 2.9 + i * 1.0); cm.rotation.y = Math.PI / 2; g.add(cm); }
  const lamps = [[0.65, 0.95, 4.95], [-1.85, 0.95, 4.95], [0, 2.6, 2.5]];
  // ---- Bad (x 2.2..4.8, z 0.4..3.4)
  const bath = new THREE.Group(); bath.position.set(W / 2, 0, 0); g.add(bath);
  const BW = 2.6, BD = 3.0;
  plane(bath, BW, BD, M.tile, 0.6, V(BW / 2, 0.001, 0.4 + BD / 2), [-Math.PI / 2, 0, 0]);
  plane(bath, BW, BD, M.plaster, 1.6, V(BW / 2, H, 0.4 + BD / 2), [Math.PI / 2, 0, 0]);
  plane(bath, BW, H, M.tile, 0.6, V(BW / 2, H / 2, 0.4), [0, 0, 0]);
  plane(bath, BW, H, M.tile, 0.6, V(BW / 2, H / 2, 0.4 + BD), [0, Math.PI, 0]);
  plane(bath, BD, H, M.tile, 0.6, V(BW, H / 2, 0.4 + BD / 2), [0, -Math.PI / 2, 0]);
  // Waschbecken + Spiegel + Wanne
  box(bath, 0.6, 0.15, 0.45, 1.3, 0.85, 3.15, M.marble, 1); cyl(bath, 0.07, 0.07, 0.7, 1.3, 0.42, 3.2, M.marble, 16);
  box(bath, 0.7, 0.9, 0.03, 1.3, 1.65, 3.38, new THREE.MeshStandardMaterial({ color: 0x8a9090, metalness: 1, roughness: 0.08, envMapIntensity: 1.6 }), 1);
  box(bath, 0.8, 0.55, 1.6, 2.15, 0.275, 1.3, M.linen, 1);
  // Wäscheschacht-Klappe in der Rückwand (x=BW) auf Höhe 0.6..1.3
  const hatchFrame = new THREE.Group(); hatchFrame.position.set(BW - 0.01, 0.95, 2.6); hatchFrame.rotation.y = -Math.PI / 2; bath.add(hatchFrame);
  box(hatchFrame, 0.8, 0.06, 0.05, 0, 0.37, 0, M.brass, 1); box(hatchFrame, 0.8, 0.06, 0.05, 0, -0.37, 0, M.brass, 1); box(hatchFrame, 0.06, 0.8, 0.05, -0.37, 0, 0, M.brass, 1); box(hatchFrame, 0.06, 0.8, 0.05, 0.37, 0, 0, M.brass, 1);
  const holeB = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), M.black); holeB.position.z = -0.005; hatchFrame.add(holeB);
  const flapPiv = new THREE.Group(); flapPiv.position.set(0, 0.34, 0.02); hatchFrame.add(flapPiv);
  const flap = box(flapPiv, 0.68, 0.68, 0.03, 0, -0.34, 0, M.brassDark, 1); const lbl = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.08), new THREE.MeshStandardMaterial({ map: textTex(256, 52, (c, w, h) => { c.fillStyle = '#2a1a0a'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8c060'; c.font = 'bold 34px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WÄSCHE', w / 2, h / 2 + 2); }) })); lbl.position.set(0, -0.2, 0.02); flapPiv.add(lbl);
  const bl = sconce(bath, M, 1.3, 2.3, 3.36, Math.PI);
  lamps.push([W / 2 + 1.3, 2.3, 3.0]);
  g.userData = { lamps, door, doorWall, sealed, bdoor, hatch: flapPiv, W, D, H };
  return g;
}

// ============================ WÄSCHESCHACHT ============================
export function buildShaft(M) {
  // Quadratischer Schacht, Oberkante y=0 (Klappe), unten y=-13. Leiter an Wand z=-0.7. Wartungstür bei y=-7.6 an Wand x=+0.75.
  const g = new THREE.Group(); g.name = 'shaft';
  const S = 1.5, top = 0.8, bot = -14, Hh = top - bot, cy = (top + bot) / 2;
  plane(g, S, Hh, M.concShaft, 1.2, V(0, cy, -S / 2), [0, 0, 0]);
  plane(g, S, -0.25 - bot, M.concShaft, 1.2, V(0, (bot - 0.25) / 2, S / 2), [0, Math.PI, 0]);
  plane(g, S, top - 0.45, M.concShaft, 1.2, V(0, (top + 0.45) / 2, S / 2), [0, Math.PI, 0]);
  for (const sx of [-1, 1]) plane(g, 0.4, 0.7, M.concShaft, 1.2, V(sx * 0.55, 0.1, S / 2), [0, Math.PI, 0]);
  plane(g, S, Hh, M.concShaft, 1.2, V(-S / 2, cy, 0), [0, Math.PI / 2, 0]);
  // Wand +x mit Öffnung für Wartungstür y -8.8..-6.6
  plane(g, S, top - (-6.3), M.concShaft, 1.2, V(S / 2, (top + -6.3) / 2, 0), [0, -Math.PI / 2, 0]);
  plane(g, S, -8.8 - bot, M.concShaft, 1.2, V(S / 2, (-8.8 + bot) / 2, 0), [0, -Math.PI / 2, 0]);
  for (const z of [-0.55, 0.55]) plane(g, 0.4, 2.5, M.concShaft, 1.2, V(S / 2, -7.55, z), [0, -Math.PI / 2, 0]);
  plane(g, S, S, M.black, 1, V(0, bot, 0), [-Math.PI / 2, 0, 0]);
  plane(g, S, S, M.concShaft, 1.2, V(0, top, 0), [Math.PI / 2, 0, 0]);
  // Wartungstür (offenbar) + Raum dahinter
  const mdoor = new THREE.Group(); mdoor.position.set(S / 2, -8.8, -0.35); g.add(mdoor);
  const mleaf = box(mdoor, 0.05, 2.5, 0.7, 0.03, 1.25, 0.35, M.rust, 1); mdoor.userData.leaf = mleaf;
  const mroom = new THREE.Group(); mroom.position.set(S / 2, -8.8, 0); g.add(mroom);
  plane(mroom, 2.6, 2.4, M.concFloor, 1, V(1.3, 0, 0), [-Math.PI / 2, 0, 0]); plane(mroom, 2.4, 2.7, M.concShaft, 1.2, V(2.6, 1.35, 0), [0, -Math.PI / 2, 0]);
  plane(mroom, 2.6, 2.7, M.concShaft, 1.2, V(1.3, 1.35, -1.2), [0, 0, 0]); plane(mroom, 2.6, 2.7, M.concShaft, 1.2, V(1.3, 1.35, 1.2), [0, Math.PI, 0]); plane(mroom, 2.6, 2.4, M.concShaft, 1.2, V(1.3, 2.7, 0), [Math.PI / 2, 0, 0]);
  for (const z of [-0.8, 0.8]) cyl(mroom, 0.06, 0.06, 2.6, 1.3, 2.4, z, M.rust, 12, 0, Math.PI / 2);
  const mb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), M.bulb); mb.position.set(1.8, 2.55, 0); mroom.add(mb);
  // Leiter
  const ladder = new THREE.Group(); ladder.position.set(0, 0, -S / 2 + 0.16); g.add(ladder);
  for (const x of [-0.22, 0.22]) cyl(ladder, 0.022, 0.022, Hh - 0.4, x, cy, 0, M.rust, 10);
  const rungs = []; for (let y = top - 0.25; y > bot + 0.3; y -= 0.3) { const rr = cyl(ladder, 0.016, 0.016, 0.44, 0, y, 0, M.rust, 10, 0, Math.PI / 2); rungs.push(rr); }
  for (let y = top - 1; y > bot; y -= 2.2) { box(ladder, 0.05, 0.05, 0.16, -0.22, y, -0.08, M.rust, 1); box(ladder, 0.05, 0.05, 0.16, 0.22, y, -0.08, M.rust, 1); }
  // Klappe oben (in der Wand -x? Nein: Klappe ist in Wand +z oben) – Öffnung oben an z=+S/2
  const topHatch = new THREE.Group(); topHatch.position.set(0, 0.1, S / 2 - 0.02); g.add(topHatch);
  const flapP = new THREE.Group(); flapP.position.set(0, 0.35, 0.0); topHatch.add(flapP); const tflap = box(flapP, 0.7, 0.7, 0.03, 0, -0.35, 0.02, M.rust, 1); 
  const thLight = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.5, 0.9) })); thLight.rotation.y = Math.PI; thLight.position.set(0, 0, 1.6); topHatch.add(thLight);
  for (const [w2, h2, x2, y2, z2] of [[0.7, 0.02, 0, -0.35, 0.8], [0.7, 0.02, 0, 0.35, 0.8], [0.02, 0.7, -0.35, 0, 0.8], [0.02, 0.7, 0.35, 0, 0.8]]) { const tun = box(topHatch, w2 === 0.02 ? 0.02 : 0.7, h2 === 0.02 ? 0.02 : 0.7, 1.6, x2, y2, z2, M.concShaft, 1); }
  // Rohre, Kabel, Käfiglampen
  for (const [x, z, r0] of [[0.55, 0.5, 0.05], [-0.55, 0.55, 0.035], [0.6, -0.2, 0.025]]) cyl(g, r0, r0, Hh, x, cy, z, M.rust, 12);
  const lamps = [];
  for (let y = -1.5; y > bot; y -= 3.4) { const cg = new THREE.Group(); cg.position.set(-S / 2 + 0.08, y, 0.3); g.add(cg); const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), M.bulb); cg.add(b); for (let i = 0; i < 4; i++) { const w2 = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.004, 4, 16, Math.PI), M.rust); w2.rotation.set(0, i * Math.PI / 4, 0); cg.add(w2); } lamps.push([-S / 2 + 0.3, y, 0.3]); }
  g.userData = { lamps, rungs, mdoor, topHatch, thLight, flap: flapP, S, top, bot };
  return g;
}

// ============================ HEIZUNGSRAUM ============================
export function buildBoiler(M) {
  // Raum x -7..7, z 0..12. Eingang (Wartungsflur) bei z=0. Drei Gänge an der Rückwand z=12: links x=-4.5, Mitte x=0 (Lastenaufzug), rechts x=4.5 (nasser Gang nach +z).
  const g = new THREE.Group(); g.name = 'boiler';
  const W = 14, D = 12, H = 5;
  plane(g, W, D, M.concFloor, 2, V(0, 0, D / 2), [-Math.PI / 2, 0, 0]);
  plane(g, W, D, M.concrete, 2, V(0, H, D / 2), [Math.PI / 2, 0, 0]);
  plane(g, W, H, M.concrete, 2, V(0, H / 2, 0), [0, 0, 0]);
  plane(g, D, H, M.concrete, 2, V(-W / 2, H / 2, D / 2), [0, Math.PI / 2, 0]);
  plane(g, D, H, M.concrete, 2, V(W / 2, H / 2, D / 2), [0, -Math.PI / 2, 0]);
  // Rückwand mit drei Öffnungen (je 1.8 breit, 2.6 hoch)
  const ops = [-4.5, 0, 4.5]; let xs = -W / 2;
  for (const ox of ops) { const a = ox - 0.9; if (a > xs) plane(g, a - xs, H, M.concrete, 2, V((xs + a) / 2, H / 2, D), [0, Math.PI, 0]); plane(g, 1.8, H - 2.6, M.concrete, 2, V(ox, 2.6 + (H - 2.6) / 2, D), [0, Math.PI, 0]); xs = ox + 0.9; }
  plane(g, W / 2 - xs, H, M.concrete, 2, V((xs + W / 2) / 2, H / 2, D), [0, Math.PI, 0]);
  for (const ox of ops) { box(g, 0.12, 2.6, 0.2, ox - 0.96, 1.3, D, M.rust, 1); box(g, 0.12, 2.6, 0.2, ox + 0.96, 1.3, D, M.rust, 1); box(g, 2.04, 0.12, 0.2, ox, 2.66, D, M.rust, 1); }
  // Kessel
  for (const [x, z] of [[-4.5, 4.5], [4.2, 4.0], [-6.0, 8.8]]) { const k = new THREE.Group(); k.position.set(x, 0, z); g.add(k); cyl(k, 1.0, 1.0, 2.6, 0, 1.6, 0, M.rust, 32); cyl(k, 1.05, 1.05, 0.12, 0, 0.3, 0, M.plate, 32); cyl(k, 0.4, 0.5, 0.6, 0, 3.2, 0, M.rust, 20); cyl(k, 0.12, 0.12, 2.0, 0, 4.4, 0, M.rust, 12); const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 24), M.brass); gauge.rotation.x = Math.PI / 2; gauge.position.set(0, 2.0, 1.02); k.add(gauge); const face = new THREE.Mesh(new THREE.CircleGeometry(0.1, 24), new THREE.MeshBasicMaterial({ color: 0xf0e8d0 })); face.position.set(0, 2.0, 1.045); k.add(face); }
  // Rohre an der Decke
  const r = rng(9);
  for (let i = 0; i < 7; i++) { const z = 1 + i * 1.6; cyl(g, 0.08 + r() * 0.06, 0.08 + r() * 0.06, W, 0, H - 0.4 - r() * 0.6, z, i % 2 ? M.rust : M.plate, 16, 0, Math.PI / 2); }
  for (let i = 0; i < 4; i++) cyl(g, 0.06, 0.06, D, -W / 2 + 0.3 + i * 0.2, 3.2 + i * 0.3, D / 2, M.rust, 12, Math.PI / 2, 0);
  // Linker Gang: warmes Licht, Hotel-Teppich, Tür offen
  const left = new THREE.Group(); left.position.set(-4.5, 0, D); g.add(left);
  plane(left, 1.8, 8, M.carpet, 1, V(0, 0.002, 4), [-Math.PI / 2, 0, 0]); plane(left, 8, 2.6, M.wall, 1.4, V(-0.9, 1.3, 4), [0, Math.PI / 2, 0]); plane(left, 8, 2.6, M.wall, 1.4, V(0.9, 1.3, 4), [0, -Math.PI / 2, 0]); plane(left, 1.8, 8, M.plaster, 1.6, V(0, 2.6, 4), [Math.PI / 2, 0, 0]);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.6), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.6, 0.9) })); glow.position.set(0, 1.3, 7.9); glow.rotation.y = Math.PI; left.add(glow);
  const exitSign = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.22), new THREE.MeshBasicMaterial({ map: textTex(256, 80, (c, w, h) => { c.fillStyle = '#0a3a12'; c.fillRect(0, 0, w, h); c.fillStyle = '#7dff9a'; c.font = 'bold 54px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AUSGANG', w / 2, h / 2 + 2); }) })); exitSign.position.set(0, 2.85, -0.11); exitSign.rotation.y = Math.PI; left.add(exitSign);
  // Mitte: Lastenaufzug mit Scherengitter, Kabine hell
  const mid = new THREE.Group(); mid.position.set(0, 0, D); g.add(mid);
  plane(mid, 1.8, 2.0, M.plate, 1, V(0, 0.01, 1), [-Math.PI / 2, 0, 0]); plane(mid, 2.0, 2.6, M.plate, 1, V(-0.9, 1.3, 1), [0, Math.PI / 2, 0]); plane(mid, 2.0, 2.6, M.plate, 1, V(0.9, 1.3, 1), [0, -Math.PI / 2, 0]); plane(mid, 1.8, 2.6, M.plate, 1, V(0, 1.3, 2), [0, Math.PI, 0]); plane(mid, 1.8, 2.0, M.plate, 1, V(0, 2.6, 1), [Math.PI / 2, 0, 0]);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.3), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 2.4, 2.1) })); fl.rotation.x = Math.PI / 2; fl.position.set(0, 2.58, 1); mid.add(fl);
  const gates = []; for (const s of [-1, 1]) { const gt = new THREE.Group(); gt.position.set(s * 0.9, 0, -0.06); mid.add(gt); for (let i = 0; i < 7; i++) { const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.015, 2.5, 0.015), M.brassDark); b1.position.set(-s * i * 0.07, 1.27, 0); gt.add(b1); } gates.push(gt); }
  const fdoors = []; for (const s of [-1, 1]) { const d = box(mid, 0.9, 2.55, 0.05, s * 0.45, 1.29, -0.12, M.plate, 1); d.userData.s = s; fdoors.push(d); }
  // Rechts: nasser, dunkler Gang (abgesenkt), führt 14 m nach +z zu einem Fahrstuhl
  const right = new THREE.Group(); right.position.set(4.5, 0, D); g.add(right);
  const RL = 9;
  plane(right, 1.8, RL, M.concFloor, 1.5, V(0, -0.4, RL / 2), [-Math.PI / 2, 0, 0]);
  plane(right, RL, 3.0, M.concrete, 1.5, V(-0.9, 1.1, RL / 2), [0, Math.PI / 2, 0]); plane(right, RL, 3.0, M.concrete, 1.5, V(0.9, 1.1, RL / 2), [0, -Math.PI / 2, 0]); plane(right, 1.8, RL, M.concrete, 1.5, V(0, 2.6, RL / 2), [Math.PI / 2, 0, 0]);
  box(right, 1.8, 0.4, 0.2, 0, -0.2, 0.1, M.concrete, 1); // Stufe runter
  const wr = new THREE.Mesh(new THREE.PlaneGeometry(1.8, RL), M.waterDeep); wr.rotation.x = -Math.PI / 2; wr.position.set(0, -0.12, RL / 2); wr.renderOrder = 3; right.add(wr);
  for (let i = 0; i < 4; i++) cyl(right, 0.05, 0.05, RL, -0.75 + (i % 2) * 1.5, 2.2 - i * 0.15, RL / 2, M.rust, 10, Math.PI / 2, 0);
  const drips = []; for (let i = 0; i < 10; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), M.water); d.position.set(-0.75 + (i % 2) * 1.5, 2.1, 1 + i * 1.2); right.add(d); drips.push(d); }
  // Ende des Gangs: Fahrstuhl (Stahl) mit Anzeige
  const fe = new THREE.Group(); fe.position.set(0, -0.4, RL); right.add(fe);
  for (const sd of [-1, 1]) plane(fe, 0.25, 3.0, M.concrete, 1.5, V(sd * 0.775, 1.5, 0), [0, Math.PI, 0]); plane(fe, 1.3, 0.55, M.concrete, 1.5, V(0, 2.725, 0), [0, Math.PI, 0]);
  const feDoors = []; for (const sd of [-1, 1]) { const d = box(fe, 0.62, 2.2, 0.05, sd * 0.31, 1.35, -0.06, M.steel, 1); feDoors.push(d); }
  const fcar = new THREE.Group(); fcar.position.set(0, 0.25, 0.75); fe.add(fcar); box(fcar, 1.5, 0.05, 1.5, 0, 0, 0, M.plate, 1); box(fcar, 1.5, 0.05, 1.5, 0, 2.4, 0, M.steel, 1); box(fcar, 0.05, 2.4, 1.5, -0.75, 1.2, 0, M.steel, 1); box(fcar, 0.05, 2.4, 1.5, 0.75, 1.2, 0, M.steel, 1); box(fcar, 1.5, 2.4, 0.05, 0, 1.2, 0.75, M.steel, 1);
  const fcl = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.3, 2.1) })); fcl.rotation.x = Math.PI / 2; fcl.position.y = 2.37; fcar.add(fcl);
  const disp = textTex(256, 90, (c, w, h) => { c.fillStyle = '#120804'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff5a20'; c.font = 'bold 70px "Courier New"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('--', w / 2, h / 2 + 4); });
  const dm = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.14), new THREE.MeshStandardMaterial({ map: disp, emissiveMap: disp, emissive: 0xffffff, emissiveIntensity: 1.5, color: 0x111111 })); dm.position.set(0, 2.75, -0.08); dm.rotation.y = Math.PI; fe.add(dm);
  const fel = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(2, 0.6, 0.3) })); fel.position.set(0, 2.55, -0.08); fel.rotation.y = Math.PI; fe.add(fel);
  const lamps = [[-4.5, 2.2, D + 4], [0, 2.3, D + 1], [-4, 3.8, 3], [3.5, 3.8, 6], [4.5, 1.8, D + 2], [4.5, 1.8, D + RL - 1], [0, 3.5, 9], [-2, 3.5, 6]];
  g.userData = { lamps, fdoors, gates, water: wr, drips, disp, dispMesh: dm, glow, D, W, RL, feDoors, fcar };
  return g;
}
