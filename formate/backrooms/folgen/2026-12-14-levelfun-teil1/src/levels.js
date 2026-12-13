// Mini-Levels für die Roulette-Vitrinen (einmal in Render-Targets gerendert).
import * as THREE from 'three';
import * as T from './tex.js';
import { box, plane, floorRect, ceilRect, wallX, wallZ } from './geo.js';

const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
const tx = (t, r) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(r, r); return c; };
function room(g, W, D, H, mf, mw, mc) { floorRect(g, -W / 2, W / 2, 0, D, mf); ceilRect(g, -W / 2, W / 2, 0, D, mc, H); wallZ(g, 0, D, -W / 2, 0, H, mw, 1); wallZ(g, 0, D, W / 2, 0, H, mw, -1); wallX(g, -W / 2, W / 2, D, 0, H, mw, -1); wallX(g, -W / 2, W / 2, 0, 0, H, mw, 1); }
const glow = (r, g2, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g2, b) });

function L0() {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x8f7d3a); s.fog = new THREE.FogExp2(0xa8944a, 0.07);
  const g = new THREE.Group(); s.add(g); const wall = std({ map: tx(T.wallpaper(), 1.2) }), carpet = std({ map: T.plain({ base: [150, 128, 78], seed: 5, amp: 0.25 }) }), ceil = std({ map: tx(T.tiles({ n: 2, base: [214, 204, 170], grout: [150, 140, 110], seed: 8 }).map, 1) });
  room(g, 14, 22, 2.8, carpet, wall, ceil);
  for (let x = -6; x <= 6; x += 2.4) for (let z = 1.5; z < 22; z += 2.4) box(g, 1.1, 0.02, 1.1, x, 2.79, z, glow(1.6, 1.5, 1.2));
  box(g, 5, 2.8, 0.15, -4, 1.4, 6, wall); box(g, 0.15, 2.8, 5, 2.2, 1.4, 9, wall); box(g, 4, 2.8, 0.15, 4.5, 1.4, 13, wall); box(g, 0.15, 2.8, 4, -2.5, 1.4, 14, wall);
  [[0, 2.5, 3], [-3, 2.5, 9], [3, 2.5, 11], [0, 2.5, 16]].forEach(([x, y, z]) => { const l = new THREE.PointLight(0xffe7a8, 14, 14, 1.4); l.position.set(x, y, z); s.add(l); });
  s.add(new THREE.HemisphereLight(0xfff0c0, 0x5a4a18, 0.6));
  return { s, cam: [0.6, 1.5, 0.4], tgt: [-0.5, 1.3, 10] };
}
function L1() {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x58606a); s.fog = new THREE.FogExp2(0x5a626c, 0.06);
  const g = new THREE.Group(); s.add(g); const c = std({ map: T.plain({ base: [150, 150, 146], seed: 3, amp: 0.3 }) }), cd = std({ map: T.plain({ base: [96, 96, 94], seed: 9, amp: 0.3 }) });
  room(g, 20, 26, 3.6, c, c, cd);
  for (let x = -8; x <= 8; x += 4) for (let z = 3; z < 26; z += 4.5) box(g, 0.5, 3.6, 0.5, x + 1, 1.8, z, c);
  box(g, 0.12, 0.01, 24, -1.2, 0.006, 13, std({ color: 0xd8b02a }));
  for (let x = -6; x <= 6; x += 3) for (let z = 2.5; z < 26; z += 5) box(g, 1.4, 0.05, 0.12, x, 3.55, z, glow(1.6, 1.7, 1.8));
  const pud = std({ color: 0x3a3f46, roughness: 0.05, metalness: 0.4 }); for (const [x, z, r] of [[0.5, 4, 0.8], [-2, 8, 1.2]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), pud); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.01, z); g.add(m); }
  [[0, 3.3, 3], [-4, 3.3, 8], [4, 3.3, 12]].forEach(([x, y, z]) => { const l = new THREE.PointLight(0xdce8ff, 18, 16, 1.4); l.position.set(x, y, z); s.add(l); });
  s.add(new THREE.HemisphereLight(0xbcc8d8, 0x3a3c40, 0.5));
  return { s, cam: [1.8, 1.6, 0.5], tgt: [-1, 1.4, 12] };
}
function L2() {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x1a0d05); s.fog = new THREE.FogExp2(0x2a1406, 0.13);
  const g = new THREE.Group(); s.add(g); const c = std({ map: T.plain({ base: [80, 74, 68], seed: 4, amp: 0.3 }) }); room(g, 3.4, 20, 3, c, c, c);
  const r = T.rng(5), pm = [std({ color: 0x8a5a3a, metalness: 0.5, roughness: 0.5 }), std({ color: 0x5a6058, metalness: 0.5, roughness: 0.5 })];
  for (let i = 0; i < 10; i++) { const side = i % 2 ? -1 : 1, rad = 0.06 + r() * 0.1, p = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 20, 12), pm[i % 2]); p.rotation.x = Math.PI / 2; p.position.set(side * (1.55 - rad - r() * 0.2), 0.4 + r() * 2.3, 10); g.add(p); }
  for (let z = 2; z < 20; z += 3.5) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), glow(3, 1.6, 0.6)); b.position.set(0, 2.85, z); g.add(b); const l = new THREE.PointLight(0xff8a3a, 6, 6, 1.6); l.position.set(0, 2.6, z); s.add(l); }
  return { s, cam: [0.3, 1.5, 0.4], tgt: [-0.1, 1.5, 10] };
}
function LFUN() {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xd890a8); s.fog = new THREE.FogExp2(0xe0a0b8, 0.05);
  const g = new THREE.Group(); s.add(g); room(g, 12, 16, 3.1, std({ map: T.plain({ base: [200, 110, 140], seed: 6, amp: 0.2 }) }), std({ map: T.plain({ base: [238, 176, 196], seed: 7, amp: 0.1 }) }), std({ color: 0xf2e2e6 }));
  const r = T.rng(9), cols = [0xe0242c, 0x2a62e0, 0xf2c018, 0x30b050, 0xe060b0];
  for (let i = 0; i < 40; i++) { const m = new THREE.MeshPhysicalMaterial({ color: cols[i % 5], roughness: 0.25, clearcoat: 1 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 14), m); b.scale.y = 1.2; b.position.set((r() - 0.5) * 11, i < 24 ? 2.7 - r() * 0.3 : 0.25 + r() * 0.4, 1 + r() * 14); g.add(b); }
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(4, 1), new THREE.MeshBasicMaterial({ map: T.textTex(512, 128, (c, w, h) => { c.fillStyle = '#f7e14a'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8203a'; c.font = 'bold 100px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('=)', w / 2, h / 2 + 6); }) })); ban.position.set(0, 2.2, 15.9); ban.rotation.y = Math.PI; g.add(ban);
  [[0, 2.8, 3], [-3, 2.8, 8], [3, 2.8, 10]].forEach(([x, y, z]) => { const l = new THREE.PointLight(0xfff0f0, 16, 14, 1.4); l.position.set(x, y, z); s.add(l); }); s.add(new THREE.HemisphereLight(0xffd8e8, 0x60304a, 0.8));
  return { s, cam: [0.5, 1.5, 0.5], tgt: [0, 1.4, 12] };
}
function L4() {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x6e7470); s.fog = new THREE.FogExp2(0x6e7470, 0.07);
  const g = new THREE.Group(); s.add(g); room(g, 16, 22, 2.8, std({ map: T.plain({ base: [92, 98, 104], seed: 12, amp: 0.25 }) }), std({ map: T.plain({ base: [196, 192, 178], seed: 13, amp: 0.08 }) }), std({ map: tx(T.tiles({ n: 2, base: [210, 210, 204], grout: [150, 150, 146], seed: 14 }).map, 1) }));
  const part = std({ color: 0x7c8a96, roughness: 0.9 }), desk = std({ color: 0xb8a88a });
  for (let z = 3; z < 20; z += 3.2) for (const x of [-4.5, 3.5]) { box(g, 2.6, 1.3, 0.06, x, 0.65, z, part); box(g, 0.06, 1.3, 2.4, x - 1.3, 0.65, z + 1.2, part); box(g, 1.6, 0.05, 0.8, x, 0.75, z + 0.6, desk); box(g, 0.45, 0.35, 0.05, x, 0.98, z + 0.4, std({ color: 0x222428 })); }
  for (let x = -6; x <= 6; x += 3) for (let z = 2; z < 22; z += 3) box(g, 1.2, 0.02, 0.6, x, 2.79, z, glow(1.5, 1.6, 1.5));
  [[0, 2.5, 3], [-3, 2.5, 9], [3, 2.5, 13]].forEach(([x, y, z]) => { const l = new THREE.PointLight(0xeef8f0, 12, 14, 1.4); l.position.set(x, y, z); s.add(l); }); s.add(new THREE.HemisphereLight(0xe0e8e0, 0x404040, 0.4));
  return { s, cam: [0, 1.6, 0.5], tgt: [0, 1.2, 12] };
}
function L5() {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x1a0806); s.fog = new THREE.FogExp2(0x200a06, 0.1);
  const g = new THREE.Group(); s.add(g); const wall = std({ map: T.plain({ base: [118, 64, 40], seed: 15, amp: 0.2 }) });
  room(g, 3, 24, 2.8, std({ map: T.plain({ base: [128, 22, 26], seed: 16, amp: 0.3 }) }), wall, std({ color: 0x5a3020 }));
  for (let z = 2; z < 24; z += 3) for (const sd of [-1, 1]) { box(g, 0.06, 2.1, 1.0, sd * 1.48, 1.05, z, std({ color: 0x4a2a18 })); const n = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.12), new THREE.MeshBasicMaterial({ color: 0xc8a050 })); n.position.set(sd * 1.44, 1.75, z); n.rotation.y = -sd * Math.PI / 2; g.add(n);
    const sc = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), glow(3, 2, 1)); sc.position.set(sd * 1.42, 1.9, z + 1.5); g.add(sc); }
  for (let z = 3; z < 24; z += 6) { const l = new THREE.PointLight(0xffa060, 5, 6, 1.6); l.position.set(0, 2, z); s.add(l); }
  return { s, cam: [0.2, 1.55, 0.4], tgt: [0, 1.4, 10] };
}
function L6() {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x000000); s.fog = new THREE.FogExp2(0x000000, 0.2);
  const g = new THREE.Group(); s.add(g); const c = std({ map: T.plain({ base: [60, 60, 64], seed: 17, amp: 0.3 }) }); room(g, 3, 16, 2.9, c, c, c);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ fog: false, transparent: true, map: T.textTex(512, 512, (x) => { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(170, 170, 34, 22, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(342, 170, 34, 22, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(70, 270); x.quadraticCurveTo(256, 470, 442, 270); x.quadraticCurveTo(256, 380, 70, 270); x.fill(); x.strokeStyle = '#000'; x.lineWidth = 7; for (let i = 0; i < 14; i++) { const xx = 100 + i * 24; x.beginPath(); x.moveTo(xx, 280); x.lineTo(xx + 6, 400); x.stroke(); } }), color: new THREE.Color(1.6, 1.6, 1.5) }));
  face.position.set(0.2, 1.5, 7); face.rotation.y = Math.PI; g.add(face);
  const sp = new THREE.SpotLight(0xdde8ff, 30, 12, 0.35, 0.6, 1.5); sp.position.set(0.3, 1.5, 0); sp.target.position.set(-0.2, 1, 6); s.add(sp, sp.target);
  return { s, cam: [0.3, 1.5, 0.3], tgt: [0, 1.4, 8] };
}
function L37() {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x0a2a2e); s.fog = new THREE.FogExp2(0x0e3438, 0.06);
  const g = new THREE.Group(); s.add(g); const tl = std({ map: tx(T.tiles({ n: 7, base: [232, 238, 237], grout: [200, 212, 211], seed: 2 }).map, 1), roughness: 0.3 });
  room(g, 14, 24, 4, tl, tl, tl);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(9, 18), new THREE.MeshStandardMaterial({ color: 0x3fc8d0, emissive: 0x1a8a92, emissiveIntensity: 0.6, roughness: 0.05, transparent: true, opacity: 0.85 })); water.rotation.x = -Math.PI / 2; water.position.set(0, 0.02, 12); g.add(water);
  for (let z = 3; z < 24; z += 4) for (const x of [-5.5, 5.5]) box(g, 0.6, 4, 0.6, x, 2, z, tl);
  for (let z = 2; z < 24; z += 4) box(g, 2.2, 0.02, 1.0, 0, 3.99, z, glow(1.4, 1.6, 1.6));
  [[0, 3, 4], [-3, 3, 10], [3, 3, 16]].forEach(([x, y, z]) => { const l = new THREE.PointLight(0x9ff0f0, 16, 16, 1.4); l.position.set(x, y, z); s.add(l); });
  s.add(new THREE.HemisphereLight(0xcff8f8, 0x0a3a3c, 0.6));
  return { s, cam: [0.4, 1.6, 0.5], tgt: [0, 0.8, 12] };
}
export const LEVELS = [
  { id: 'L0', num: '0', name: 'THE LOBBY', b: L0 }, { id: 'L1', num: '1', name: 'HABITABLE ZONE', b: L1 }, { id: 'L2', num: '2', name: 'PIPE DREAMS', b: L2 },
  { id: 'FUN', num: 'FUN', name: '=)', b: null }, { id: 'L37', num: '37', name: 'POOLROOMS', b: L37 }, { id: 'L4', num: '4', name: 'ABANDONED OFFICE', b: L4 },
  { id: 'L5', num: '5', name: 'TERROR HOTEL', b: L5 }, { id: 'L6', num: '6', name: 'LIGHTS OUT', b: L6 },
];
export function renderThumbs(renderer, mainScene, setArea, w = 360, h = 540) {
  const cam = new THREE.PerspectiveCamera(62, w / h, 0.05, 100); const out = {};
  const prevEnv = renderer.toneMappingExposure;
  for (const L of LEVELS) {
    const rt = new THREE.WebGLRenderTarget(w, h, { samples: 4, type: THREE.HalfFloatType });
    let sc, c;
    if (L.b) { const r = L.b(); sc = r.s; c = r; } else { setArea('fun', 1, { x: -35, z: 18 }); sc = mainScene; c = { cam: [-35.3, 1.5, 9.0], tgt: [-35, 1.2, 40] }; }
    cam.position.set(...c.cam); cam.lookAt(...c.tgt); cam.updateMatrixWorld();
    renderer.setRenderTarget(rt); renderer.render(sc, cam); renderer.setRenderTarget(null);
    out[L.id] = rt.texture;
  }
  renderer.toneMappingExposure = prevEnv; return out;
}
