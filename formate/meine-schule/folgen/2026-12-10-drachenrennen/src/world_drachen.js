// Welt „Drachenschule Wolkenhorst“ (Folge 14, B6 Wettkampf) – komplett neu entworfen (BAUKASTEN 5b):
// weiße Burg-Schule mit terrakotta-roten Dächern, riesiger Stein-Drachenkopf mit Flügeln über dem Tor, Stallflügel mit runden Holztoren,
// Landeturm mit Plattform + Windsack, Hof mit Drachenbrunnen und Start/Ziel-Bogen. Hinter der Stadt der Zackenberg mit Felswand und Spalt (alter Tunnel).
// Innenräume weit weg: Klassenzimmer (x = 400), Stall (x = 400, z = -120), Tunnel (x = -400).
export const S = 0.36, KID = 0.85;
import * as THREE from 'three';
import { createAvatar, pose } from './avatar.js';
import { faceTex } from './faces.js';
import { T, M, mesh, box, boxUV, cyl, sphere, label, rng, gable } from './tex.js';


function canvasTex(w, h, draw, rep = [1, 1]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; }
const glowTex = (c0 = '255,255,255', c1 = '255,220,120') => canvasTex(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, `rgba(${c0},1)`); g.addColorStop(0.3, `rgba(${c1},0.7)`); g.addColorStop(1, `rgba(${c1},0)`); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });
const hex = (c) => '#' + new THREE.Color(c).getHexString();
// Fassade: ein Fenster pro Kachel (3 m breit × Etagenhöhe), Wandfarbe + Fenster mit Rahmen, Sims, leichter Schmutz
function facadeTex(wall, frame = '#ffffff', glass = '#6f9cc0', seed = 1, shop = false) {
  return canvasTex(256, 256, (x, w, h) => { const r = rng(seed); x.fillStyle = wall; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.05})`; x.fillRect(r() * w, r() * h, 2, 2); }
    if (shop) { x.fillStyle = '#3a4048'; x.fillRect(10, 40, w - 20, h - 40); const g = x.createLinearGradient(0, 50, 0, h); g.addColorStop(0, '#9cc8e8'); g.addColorStop(1, '#4a6a88'); x.fillStyle = g; x.fillRect(18, 48, w - 36, h - 48); x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(30, 60, 30, h - 80); return; }
    x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(0, h - 14, w, 6);                     // Geschossband
    x.fillStyle = frame; x.fillRect(64, 56, 128, 136);
    const g = x.createLinearGradient(0, 64, 0, 184); g.addColorStop(0, glass); g.addColorStop(1, hex(new THREE.Color(glass).multiplyScalar(0.65))); x.fillStyle = g; x.fillRect(74, 66, 108, 116);
    x.fillStyle = frame; x.fillRect(125, 66, 6, 116); x.fillRect(74, 116, 108, 5);
    x.fillStyle = 'rgba(255,255,255,0.28)'; x.beginPath(); x.moveTo(80, 70); x.lineTo(112, 70); x.lineTo(84, 170); x.lineTo(80, 170); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.22)'; x.fillRect(58, 192, 140, 10); });                  // Fensterbank
}
// Box mit Fassade auf den Seiten (Kachel = tw × th Meter) und Dachmaterial oben
function facadeBox(w, h, d, fac, roof, tw = 3, th = 3.2) {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); if (ay > 0.5) { uv.setXY(i, uv.getX(i) * w / 8, uv.getY(i) * d / 8); continue; } const sx = ax > 0.5 ? d : w; uv.setXY(i, uv.getX(i) * sx / tw, uv.getY(i) * h / th); }
  const m = new THREE.Mesh(g, [fac, fac, roof, roof, fac, fac]); m.castShadow = m.receiveShadow = true; return m;
}

import { createDragon } from './dragon.js';

// ---------- Besetzung (Fliegerbrillen + Streetwear) ----------
export const CAST = {
  ich:  { skin: 0xf0c49a, face: 'smile', hair: { style: 'spiky', color: 0x5a3218 }, top: { type: 'jacket', color: 0xff6a12, kind: 'cotton', inner: 0xffffff }, bottom: { type: 'cargo', color: 0x2a2a34 }, shoes: { color: 0xffffff, sole: 0xff3b3b }, goggles: 0xffb000 },
  tim:  { skin: 0xf2d0b0, face: 'grin', hair: { style: 'swoop', color: 0xe8c060 }, top: { type: 'hoodie', color: 0x1a2a5a, print: 'bolt', printColor: 0xffd23f }, bottom: { type: 'jogger', color: 0x1a1a22, stripe: 0xffd23f }, shoes: { color: 0x111111, sole: 0xffd23f }, goggles: 0x2a2a2a, chain: true },
  dir:  { skin: 0xf0c8a8, face: 'smile', hair: { style: 'fringe', color: 0xeeeeee }, top: { type: 'coat', color: 0x2a5a3a }, bottom: { type: 'slacks', color: 0x2a2f3a }, shoes: { color: 0x3a2214, sole: 0x2a1a10 }, glasses: 0xc8a050, brows: 0xeeeeee, mustache: 0xeeeeee, scarf: 0xd8222a },
  boy:  { skin: 0xf0c8a8, face: 'grin', hair: { style: 'fringe', color: 0x6a4020 }, top: { type: 'sweater', color: 0xe8e0d0, inner: 0xffffff }, bottom: { type: 'shorts', color: 0x4a3a2a }, shoes: { color: 0x3a2214, sole: 0x2a1a10 }, glasses: 0xc8a050, scarf: 0xd8222a },
  funk: { skin: 0xe8c0a0, face: 'smile', hair: { style: 'bun', color: 0x8a3a1a }, top: { type: 'coat', color: 0x8a2a5a }, bottom: { type: 'skirt', color: 0x2a2a34 }, shoes: { color: 0x1a1a1a, sole: 0x1a1a1a, tights: 0x3a3a44 }, glasses: 0x2a2a2a },
};
const KIDS = [
  { skin: 0xf2d0b0, face: 'smile', hair: { style: 'ponytail', color: 0xc8401a }, top: { type: 'tee', color: 0xff5aa8, print: 'star', printColor: 0xffffff }, bottom: { type: 'jeans', color: 0x3a5a8a }, shoes: { color: 0xffffff, sole: 0xff5aa8 }, goggles: 0xff5aa8 },
  { skin: 0x8a5a3a, face: 'smile', hair: { style: 'fringe', color: 0x1a1008 }, top: { type: 'jacket', color: 0x2a9a4a, kind: 'cotton', inner: 0xffffff }, bottom: { type: 'jogger', color: 0x2a2a30, stripe: 0xffffff }, shoes: { color: 0x111111, sole: 0x3ac85a }, goggles: 0x3ac85a },
  { skin: 0xe8c0a0, face: 'smile', hair: { style: 'long', color: 0x2a1a10 }, top: { type: 'hoodie', color: 0x8a4fd0, print: 'moon', printColor: 0xffffff }, bottom: { type: 'skirt', color: 0x2a2a34 }, shoes: { color: 0xffffff, sole: 0x8a4fd0, tights: 0x2a2a34 }, goggles: 0xb07aff },
  { skin: 0xf0c49a, face: 'smile', hair: { style: 'curly', color: 0x3a2010 }, top: { type: 'flannel', color: 0xd8222a, inner: 0x222222 }, bottom: { type: 'shorts', color: 0x2a2a34, stripe: 0xffd23f }, shoes: { color: 0xffd23f, sole: 0xffffff }, goggles: 0xffd23f },
  { skin: 0xc89068, face: 'smile', hair: { style: 'bun', color: 0x1a1008 }, top: { type: 'tee', color: 0x1fb8d8, print: 'star', printColor: 0xffd23f }, bottom: { type: 'cargo', color: 0x5a5a40 }, shoes: { color: 0xffffff, sole: 0x1fb8d8 } },
  { skin: 0xf2d0b0, face: 'smile', hair: { style: 'spiky', color: 0x1a1a1a }, top: { type: 'sweater', color: 0xffd23f, inner: 0xffffff }, bottom: { type: 'jeans', color: 0x2a3a5a }, shoes: { color: 0x2a2a2a, sole: 0xff3b3b } },
  { skin: 0x8a5a3a, face: 'smile', hair: { style: 'ponytail', color: 0x1a1008 }, top: { type: 'hoodie', color: 0xff8a3a }, bottom: { type: 'jogger', color: 0x3a3a44, stripe: 0xffffff }, shoes: { color: 0xffffff, sole: 0xff8a3a } },
  { skin: 0xf0c49a, face: 'smile', hair: { style: 'swoop', color: 0x8a5a2a }, top: { type: 'tee', color: 0x3ac85a, print: 'bolt', printColor: 0xffffff }, bottom: { type: 'shorts', color: 0x2a2a34 }, shoes: { color: 0x111111, sole: 0xffffff } },
];
// Drachen: Krümel (klein, alt, graugrün, Brille, Schal, weiße Brauen), Donner (riesig, dunkelblau mit Blitzen), 3 weitere Renn-Drachen
export const DRAG = {
  kruemel: { body: 0x8aa27a, belly: 0xe8dcb0, wing: 0x7a9a6a, horn: 0xf4ead0, size: 1.15, saddle: 0x8a4a22, scarf: 0xff8a12, glasses: 0xc8a050, brows: 0xffffff, whiskers: 0xffffff, seed: 3 },
  young:   { body: 0x4ac85a, belly: 0xf8e8a0, wing: 0x3ab84a, horn: 0xfff4d8, size: 1.15, saddle: 0x8a4a22, seed: 4 },
  donner:  { body: 0x1f3a9a, stripe: 0xffd23f, belly: 0x9ab0e8, wing: 0x2a48c8, horn: 0xffc81e, goldHorn: true, bigHorns: true, spike: 0xffc81e, size: 2.7, wingSpan: 2.1, saddle: 0x1a1a22, seed: 5 },
  rubin:   { body: 0xd8322a, belly: 0xffd8a0, wing: 0xe85a2a, horn: 0x2a2a2a, size: 1.7, saddle: 0x2a2a2a, seed: 6 },
  lila:    { body: 0x8a4fd0, belly: 0xf0d8ff, wing: 0xb07aff, horn: 0xffffff, size: 1.6, saddle: 0x3a2a4a, seed: 7 },
  gold:    { body: 0xf0a020, belly: 0xfff0c0, wing: 0xffc040, horn: 0x8a4a22, size: 1.65, saddle: 0x6a3a1a, seed: 8 },
};
export const CLASS = [400, 0, 0], STALL = [400, 0, -120], TUN = [-400, -80, 0];
export const FOUNT = [0, 0, 12], ARCH = [0, 0, 27], TOWER = [31, 0, -14];
export const MTN = [0, 0, -330], CLIFF = [0, 46, -214];
export const DESKS = [[-4.5, -1.8], [0, -1.8], [4.5, -1.8], [-4.5, 2.2], [0, 2.2], [4.5, 2.2]];

function avatar(spec, sc = 1) {
  const a = createAvatar(spec); a.scale.setScalar(sc); a.userData.sc = sc; const H = a.userData.head;
  const mm = (c, o = {}) => M({ color: c, roughness: 0.8, ...o });
  if (spec.goggles) { const g = new THREE.Group(); g.position.set(0, 0.98 * S, 0); H.add(g); a.userData.gog = g;
    g.add(box(1.34 * S, 0.16 * S, 1.34 * S, mm(0x2a2420, { roughness: 0.6 }), 0, 0, 0, 0.04 * S));
    [-1, 1].forEach(s => { const l = cyl(0.21 * S, 0.21 * S, 0.14 * S, mm(spec.goggles, { metalness: 0.5, roughness: 0.3 }), s * 0.27 * S, 0.02 * S, 0.66 * S, 16); l.rotation.x = Math.PI / 2; g.add(l);
      const gl = cyl(0.16 * S, 0.16 * S, 0.02 * S, M({ color: 0x9ad8ff, roughness: 0.05, metalness: 0.6, emissive: 0x3a6a8a, emissiveIntensity: 0.3 }), s * 0.27 * S, 0.02 * S, 0.74 * S, 16); gl.rotation.x = Math.PI / 2; g.add(gl); }); }
  if (spec.chain) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.5 * S, 0.05 * S, 6, 20), M({ color: 0xffc81e, metalness: 0.85, roughness: 0.25 })); c.rotation.x = Math.PI / 2 + 0.45; c.position.set(0, 1.92 * S, 0.12 * S); a.userData.torso.add(c); }
  if (spec.mustache) { const m = mm(spec.mustache); [-1, 1].forEach(s => { const b = box(0.42 * S, 0.16 * S, 0.12 * S, m, s * 0.2 * S, 0.5 * S, 0.66 * S, 0.03 * S); b.rotation.z = s * -0.25; H.add(b); }); }
  if (spec.brows) { const m = mm(spec.brows); [-1, 1].forEach(s => { const b = box(0.36 * S, 0.1 * S, 0.1 * S, m, s * 0.28 * S, 0.98 * S, 0.66 * S, 0.02 * S); b.rotation.z = s * 0.3; H.add(b); }); }
  return a;
}

export function build(E) {
  const { scene } = E; const r = rng(141);
  const mats = {
    grass: M({ map: T.grass(0x4fb83a, 1), roughness: 0.95 }), paving: M({ map: T.stone(0xb8b4ac, 1), roughness: 0.9 }), asphalt: M({ map: T.gravel(0x4a4e54, 1), roughness: 0.95 }), walk: M({ map: T.stone(0xc8c4bc, 1), roughness: 0.9 }),
    white: M({ color: 0xffffff, roughness: 0.6 }), black: new THREE.MeshBasicMaterial({ color: 0x111111 }), steel: M({ color: 0x5a6470, metalness: 0.7, roughness: 0.4 }), trim: M({ color: 0xd8d8d4, roughness: 0.6 }),
    gold: M({ color: 0xffc81e, metalness: 0.85, roughness: 0.25, emissive: 0x6a4a00, emissiveIntensity: 0.3 }), leaves: M({ map: T.leaves(0x3fa83a), roughness: 0.9 }), bark: M({ map: T.bark(0x6a4a2e, 1, 2) }),
    red: M({ color: 0xd8222a, roughness: 0.6 }), wood: M({ map: T.planks(0x8a5a32, 1, 1, 3) }), darkwood: M({ map: T.planks(0x5a3a22, 1, 1, 5) }), hay: M({ map: T.sand(0xe8c860, 1), roughness: 1 }),
  };
  const world = new THREE.Group(); scene.add(world);
  const add = (o) => { world.add(o); return o; };
  const plane = (w, d, m, x, y, z, rx = w / 4, rz = d / 4, parent = world) => { const g = new THREE.PlaneGeometry(w, d); const p = mesh(g, m, x, y, z); p.rotation.x = -Math.PI / 2; p.castShadow = false; if (m.map) { p.material = m.clone(); p.material.map = m.map.clone(); p.material.map.needsUpdate = true; p.material.map.repeat.set(rx, rz); } parent.add(p); return p; };
  const glowM = (c0, c1) => new THREE.SpriteMaterial({ map: glowTex(c0, c1), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const tree = (x, z, s = 1, parent = world) => { const t = new THREE.Group(); t.position.set(x, 0, z); t.add(cyl(0.25 * s, 0.38 * s, 3.5 * s, mats.bark, 0, 1.75 * s, 0, 10)); [[0, 4.6, 0, 2.1], [1.1, 4.0, 0.5, 1.5], [-1.0, 4.1, -0.4, 1.6], [0.3, 5.5, -0.4, 1.4], [-0.4, 4.9, 0.9, 1.3]].forEach(([a, b, c, rr]) => t.add(sphere(rr * s, mats.leaves, a * s, b * s, c * s, 12))); parent.add(t); return t; };
  const R = {}; const props = [];
  const P = (o) => { add(o); props.push(o); return o; };
  const txt = (s, o = {}) => new THREE.Mesh(new THREE.PlaneGeometry(o.pw ?? 4, o.ph ?? 1), M({ map: label(s, { w: 1024, h: 256, size: 150, ...o }), transparent: o.bg === 'none', roughness: 0.6, ...(o.em ? { emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0 } : {}) }));

  // ================= DRACHENSCHULE WOLKENHORST =================
  // Look: sonniger Vormittag, weiße Burg-Schule mit terrakotta-roten Ziegeldächern und Holzbalken, rot-goldene Banner.
  // Wiedererkennung: (1) riesiger Stein-Drachenkopf mit ausgebreiteten Flügeln über dem Tor, (2) Landeturm mit runder Plattform + orangem Windsack,
  // (3) Stallflügel mit großen runden Holztoren (bunte Tore mit Drachennamen). Dazu Start/Ziel-Bogen (Schachbrett) und Brunnen mit Drachenstatue.
  const wallT = canvasTex(512, 512, (x, w, h) => { const rr = rng(5); x.fillStyle = '#f2ede2'; x.fillRect(0, 0, w, h); for (let j = 0; j < 16; j++) for (let i = -1; i < 9; i++) { const ox = (j % 2) * 32; x.fillStyle = `hsl(${36 + rr() * 10},${14 + rr() * 10}%,${88 + rr() * 6}%)`; x.fillRect(i * 64 + ox + 2, j * 32 + 2, 60, 28); } for (let i = 0; i < 2500; i++) { x.fillStyle = `rgba(${rr() < 0.5 ? '255,255,255' : '90,70,40'},${rr() * 0.06})`; x.fillRect(rr() * w, rr() * h, 2, 2); } });
  const wallM = M({ map: wallT, roughness: 0.9 }); wallM.map.repeat.set(4, 3);
  const roofM = M({ map: T.roof(0xc8502a, 6, 3), roughness: 0.75 }), roofC = M({ map: T.roof(0xc8502a, 4, 3), roughness: 0.75 });
  const timberM = M({ color: 0x5a3420, roughness: 0.8 });
  // Fenster-Kachel: weiß verputzt, Rundbogenfenster mit grünen Läden, Kachel 3,6 × 4,4 m
  const facT = canvasTex(256, 320, (x, w, h) => { const rr = rng(9); x.fillStyle = '#f2ede2'; x.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { x.fillStyle = `rgba(${rr() < 0.5 ? '255,255,255' : '90,70,40'},${rr() * 0.06})`; x.fillRect(rr() * w, rr() * h, 2, 2); }
    x.fillStyle = '#5a3420'; x.fillRect(0, h - 18, w, 10);
    x.fillStyle = '#d8cdb8'; x.beginPath(); x.moveTo(76, 270); x.lineTo(76, 120); x.arc(128, 120, 52, Math.PI, 0); x.lineTo(180, 270); x.fill();
    const g = x.createLinearGradient(0, 70, 0, 260); g.addColorStop(0, '#9ac8f0'); g.addColorStop(1, '#4a78a8'); x.fillStyle = g; x.beginPath(); x.moveTo(86, 262); x.lineTo(86, 122); x.arc(128, 122, 42, Math.PI, 0); x.lineTo(170, 262); x.fill();
    x.strokeStyle = '#ffffff'; x.lineWidth = 5; x.beginPath(); x.moveTo(128, 80); x.lineTo(128, 262); x.moveTo(86, 170); x.lineTo(170, 170); x.stroke();
    x.fillStyle = 'rgba(255,255,255,0.3)'; x.beginPath(); x.moveTo(92, 255); x.lineTo(100, 130); x.lineTo(108, 130); x.lineTo(100, 255); x.fill();
    x.fillStyle = '#2a7a4a'; x.fillRect(46, 110, 26, 156); x.fillRect(184, 110, 26, 156); x.fillStyle = 'rgba(0,0,0,0.2)'; for (let y = 118; y < 260; y += 12) { x.fillRect(48, y, 22, 3); x.fillRect(186, y, 22, 3); }
    x.fillStyle = '#d8222a'; x.fillRect(80, 268, 96, 14); x.fillStyle = '#ff5aa8'; for (let k = 0; k < 6; k++) { x.beginPath(); x.arc(88 + k * 16, 266, 6, 0, 7); x.fill(); } });
  const facM = M({ map: facT, roughness: 0.85 });
  function facadeBox2(w, h, d, tw = 3.6, th = 4.4) { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, n = g.attributes.normal;
    for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); if (ay > 0.5) { uv.setXY(i, uv.getX(i) * w / 8, uv.getY(i) * d / 8); continue; } const sx = ax > 0.5 ? d : w; uv.setXY(i, uv.getX(i) * sx / tw, uv.getY(i) * h / th); }
    const m = new THREE.Mesh(g, [facM, facM, wallM, wallM, facM, facM]); m.castShadow = m.receiveShadow = true; return m; }
  const sch = new THREE.Group(); add(sch);
  // Haupthaus: 48 × 15 × 16 m, Front bei z = -4, Satteldach, Fachwerk-Balken oben, Gauben
  { const hb = facadeBox2(48, 15, 16); hb.position.set(0, 7.5, -12); sch.add(hb);
    const rf = gable(49, 9, 17.2, roofM); rf.position.set(0, 15, -12); sch.add(rf);
    sch.add(box(48.6, 0.5, 0.6, timberM, 0, 15.1, -3.75)); sch.add(box(48.6, 0.4, 0.5, timberM, 0, 0.3, -3.8));
    for (let x = -21; x <= 21; x += 7) { if (Math.abs(x) < 8) continue; const dg = new THREE.Group(); dg.position.set(x, 15.5, -6.5); sch.add(dg); dg.add(box(3, 2.6, 3, wallM, 0, 1.3, 0)); const dr = gable(3.4, 1.6, 3.4, roofC); dr.position.set(0, 2.6, 0); dg.add(dr); const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.6), M({ color: 0x6a9ac8, roughness: 0.2, metalness: 0.3 })); wn.position.set(0, 1.2, 1.52); dg.add(wn); }
    // Mittelrisalit mit großem Rundbogentor (Drachen-Tor)
    const mid = new THREE.Group(); mid.position.set(0, 0, -4); sch.add(mid);
    mid.add(box(16, 20, 3, wallM, 0, 10, 0.5)); const mr = gable(17, 6, 4.2, roofM); mr.position.set(0, 20, 0.5); mid.add(mr);
    const arch = new THREE.Shape(); arch.moveTo(-4, 0); arch.lineTo(-4, 6); arch.absarc(0, 6, 4, Math.PI, 0, true); arch.lineTo(4, 0); arch.closePath();
    const gateM = M({ map: T.planks(0x7a4422, 2, 1, 6), roughness: 0.7 }); const gt = mesh(new THREE.ShapeGeometry(arch), gateM, 0, 0, 2.03); mid.add(gt);
    for (let k = 0; k < 9; k++) { const a = Math.PI - k / 8 * Math.PI; const st = box(1.1, 0.7, 0.4, M({ color: 0xd8cdb8 }), Math.cos(a) * 4.4, 6 + Math.sin(a) * 4.4, 2.1); st.rotation.z = a - Math.PI / 2; mid.add(st); }
    [[-1.8, 4], [1.8, 4], [-1.8, 1.5], [1.8, 1.5]].forEach(([x, y]) => { const b = cyl(0.12, 0.12, 0.1, mats.steel, x, y, 2.08, 10); b.rotation.x = Math.PI / 2; mid.add(b); }); mid.add(box(0.12, 10, 0.12, timberM, 0, 5, 2.06));
    // Schild DRACHENSCHULE WOLKENHORST (rot mit Gold, groß)
    const sgT = canvasTex(2048, 420, (x, w, h) => { x.fillStyle = '#b8141c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffc81e'; x.lineWidth = 22; x.strokeRect(14, 14, w - 28, h - 28); x.fillStyle = '#ffd84a'; x.font = 'bold 200px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('DRACHENSCHULE', w / 2, 140); x.fillStyle = '#ffffff'; x.font = 'bold 150px Poppins'; x.fillText('WOLKENHORST', w / 2, 315); });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 3.0), M({ map: sgT, roughness: 0.5, emissive: 0xffffff, emissiveMap: sgT, emissiveIntensity: 0.12 })); sg.position.set(0, 12.6, 2.1); mid.add(sg); mid.add(box(15.1, 3.4, 0.2, mats.gold, 0, 12.6, 1.98));
    // Stein-Drachenkopf über dem Schild mit ausgebreiteten Stein-Flügeln (Wiedererkennung 1)
    const stoneM = M({ map: T.stone(0xb8b0a0, 1), roughness: 0.85 });
    const dh = new THREE.Group(); dh.position.set(0, 16.4, 2.2); mid.add(dh);
    dh.add(box(3.2, 2.6, 2.8, stoneM, 0, 0, 0.4, 0.4)); dh.add(box(2.4, 1.4, 2.4, stoneM, 0, -0.4, 2.4, 0.3)); dh.add(box(2.2, 0.6, 2.2, stoneM, 0, -1.3, 2.2, 0.2));
    [-1, 1].forEach(s => { const h1 = mesh(new THREE.ConeGeometry(0.4, 2.4, 6), stoneM, s * 1.1, 1.8, -0.2); h1.rotation.set(-0.7, 0, s * -0.3); dh.add(h1);
      const eye = sphere(0.3, M({ color: 0xffc81e, emissive: 0xff8a00, emissiveIntensity: 0.8 }), s * 0.9, 0.5, 1.75, 10); dh.add(eye);
      dh.add(box(0.3, 0.3, 0.2, M({ color: 0x3a3028 }), s * 0.5, -0.1, 3.62));
      // Stein-Flügel (Relief) links/rechts über die Fassade
      const wsh = new THREE.Shape(); wsh.moveTo(0, 0); wsh.lineTo(7.5, 3.2); wsh.lineTo(10.5, 1.2); wsh.quadraticCurveTo(9.4, -0.6, 8.6, -1.6); wsh.quadraticCurveTo(7.4, -0.6, 6.0, -1.9); wsh.quadraticCurveTo(4.8, -0.8, 3.4, -2.1); wsh.quadraticCurveTo(2.0, -1.0, 0, -1.2); wsh.closePath();
      const wg = new THREE.Mesh(new THREE.ExtrudeGeometry(wsh, { depth: 0.5, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 1 }), stoneM); wg.scale.x = s; wg.position.set(s * 1.4, 0.4, -0.3); wg.castShadow = true; dh.add(wg); });
    // Banner rot-gold an der Fassade
    const banT = canvasTex(256, 768, (x, w, h) => { x.fillStyle = '#c81a22'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffc81e'; x.fillRect(0, 0, w, 40); x.fillRect(20, 0, 14, h); x.fillRect(w - 34, 0, 14, h);
      x.beginPath(); x.moveTo(128, 200); x.lineTo(70, 330); x.lineTo(110, 330); x.lineTo(80, 480); x.lineTo(190, 290); x.lineTo(145, 290); x.lineTo(175, 200); x.closePath(); x.fill(); x.fillStyle = '#ffffff'; x.font = 'bold 120px Poppins'; x.textAlign = 'center'; x.fillText('W', 128, 640); });
    const banM = M({ map: banT, roughness: 0.8, side: THREE.DoubleSide });
    [-20, -12, 12, 20].forEach(x => { const b = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 7.2), banM); b.position.set(x, 10.2, -3.68); sch.add(b); const rod = cyl(0.08, 0.08, 2.8, mats.gold, x, 13.9, -3.6, 6); rod.rotation.z = Math.PI / 2; sch.add(rod); });
    // Eck-Türmchen mit Kegeldach
    [-24, 24].forEach(x => { sch.add(cyl(3.0, 3.2, 20, wallM, x, 10, -4, 20)); const cn = mesh(new THREE.ConeGeometry(3.8, 8, 20), roofC, x, 24, -4); sch.add(cn); sch.add(cyl(0.06, 0.06, 3, mats.steel, x, 29, -4, 6)); const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), M({ color: 0xd8222a, side: THREE.DoubleSide })); fl.position.set(x + 0.8, 29.8, -4); sch.add(fl);
      for (let y = 4; y < 19; y += 5) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.0), M({ color: 0x6a9ac8, roughness: 0.2, metalness: 0.3 })); wn.position.set(x + (x < 0 ? 2.2 : -2.2), y, -1.0); wn.rotation.y = x < 0 ? 0.75 : -0.75; sch.add(wn); } }); }
  // Stallflügel links/rechts (Wiedererkennung 3): große runde Holztore mit Drachennamen, Heuboden darüber, Fachwerk
  const STALLNAMES = ['DONNER', 'RUBIN', 'NEBEL', 'FUNKE', 'SAPHIR', 'GOLDI', 'KRÜMEL', 'STURM'];
  const gateCols = [0x2a5ad8, 0xd8322a, 0x8a4fd0, 0xf0a020, 0x1fa8b8, 0xe8c020, 0x6a8a5a, 0x3a3a8a];
  [-1, 1].forEach(side => { const wg = new THREE.Group(); wg.position.set(side * 26, 0, 10); wg.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; sch.add(wg);   // Front zeigt zum Hof
    wg.add(boxUV(28, 11, 9, wallM, 0, 5.5, -4.5, 4)); const rf = gable(29, 5.5, 10.2, roofM); rf.position.set(0, 11, -4.5); wg.add(rf);
    wg.add(box(28.4, 0.4, 0.5, timberM, 0, 6.4, 0.05)); for (let x = -14; x <= 14; x += 3.5) wg.add(box(0.35, 4.6, 0.3, timberM, x, 8.7, 0.05));
    for (let k = 0; k < 4; k++) { const x = -10.5 + k * 7; const idx = (side < 0 ? 0 : 4) + k;
      const gsh = new THREE.Shape(); gsh.moveTo(-2.2, 0); gsh.lineTo(-2.2, 3.4); gsh.absarc(0, 3.4, 2.2, Math.PI, 0, true); gsh.lineTo(2.2, 0); gsh.closePath();
      const gm = M({ map: T.planks(gateCols[idx], 1, 1, 10 + idx), roughness: 0.7 }); wg.add(mesh(new THREE.ShapeGeometry(gsh), gm, x, 0, 0.04));
      for (let q = 0; q < 7; q++) { const a = Math.PI - q / 6 * Math.PI; const st = box(0.8, 0.5, 0.3, M({ color: 0xd8cdb8 }), x + Math.cos(a) * 2.5, 3.4 + Math.sin(a) * 2.5, 0.1); st.rotation.z = a - Math.PI / 2; wg.add(st); }
      wg.add(box(4.4, 0.18, 0.12, timberM, x, 2.2, 0.1)); const nm = txt(STALLNAMES[idx], { bg: '#f4ead8', color: '#3a2214', size: 170, pw: 2.6, ph: 0.65 }); nm.position.set(x, 6.4 + 0.0, 0.3); nm.position.y = 5.0; wg.add(nm);
      wg.add(box(1.6, 1.2, 0.2, timberM, x, 8.4, 0.1)); const hw = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), M({ color: 0xe8c860, roughness: 1 })); hw.position.set(x, 8.4, 0.22); wg.add(hw);
      // Heuballen + Futtertrog vor dem Tor
      if (k % 2 === 0) { wg.add(box(1.4, 0.9, 1.0, mats.hay, x + 2.9, 0.45, 1.1, 0.1)); } else { wg.add(box(1.8, 0.5, 0.8, mats.wood, x + 2.9, 0.25, 1.0)); } } });
  // Landeturm (Wiedererkennung 2): runder Turm, Plattform mit Geländer und orangem Windsack, rot-weiße Ringe
  { const tg = new THREE.Group(); tg.position.set(...TOWER); sch.add(tg); R.towerG = tg;
    tg.add(cyl(4.2, 4.8, 30, wallM, 0, 15, 0, 28)); [8, 16, 24].forEach(y => tg.add(cyl(4.35, 4.35, 0.6, M({ color: 0xd8222a }), 0, y, 0, 28)));
    for (let y = 4; y < 29; y += 4) for (let k = 0; k < 3; k++) { const a = k * 2.1 + y * 0.3; const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.6), M({ color: 0x6a9ac8, roughness: 0.2, metalness: 0.3 })); wn.position.set(Math.sin(a) * 4.32, y, Math.cos(a) * 4.32); wn.rotation.y = a; tg.add(wn); }
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; const br = box(0.5, 2.2, 3.4, timberM, Math.sin(a) * 5.6, 28.6, Math.cos(a) * 5.6); br.rotation.set(Math.cos(a) * 0.6, a, Math.sin(a) * -0.6); br.rotation.order = 'YXZ'; br.rotation.set(-0.6, a, 0); tg.add(br); }
    const pf = cyl(8.5, 8.5, 0.8, M({ map: T.planks(0x9a6a42, 4, 4, 2) }), 0, 30.4, 0, 40); tg.add(pf); const ring = new THREE.Mesh(new THREE.RingGeometry(5.5, 6.2, 40), M({ color: 0xffffff })); ring.rotation.x = -Math.PI / 2; ring.position.y = 30.82; tg.add(ring);
    const hT = label('H', { bg: 'none', color: '#ffffff', size: 220, w: 256, h: 256 }); const hp = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), M({ map: hT, transparent: true })); hp.rotation.x = -Math.PI / 2; hp.position.y = 30.83; tg.add(hp);
    for (let k = 0; k < 32; k++) { const a = k / 32 * Math.PI * 2; tg.add(cyl(0.06, 0.06, 1.1, mats.steel, Math.sin(a) * 8.3, 31.35, Math.cos(a) * 8.3, 6)); } const rl = new THREE.Mesh(new THREE.TorusGeometry(8.3, 0.07, 6, 64), mats.steel); rl.rotation.x = Math.PI / 2; rl.position.y = 31.9; tg.add(rl);
    tg.add(cyl(0.1, 0.12, 7, mats.steel, 6, 34.3, -5, 8)); const sock = new THREE.Group(); sock.position.set(6, 37.4, -5); tg.add(sock); R.sock = sock;
    for (let i = 0; i < 5; i++) { const sg = mesh(new THREE.CylinderGeometry(0.62 - i * 0.07, 0.55 - i * 0.07, 0.7, 14, 1, true), M({ color: i % 2 ? 0xffffff : 0xff6a12, side: THREE.DoubleSide, roughness: 0.8 }), 0, 0, 0.35 + i * 0.7); sg.rotation.x = Math.PI / 2; sock.add(sg); } }
  // Hof: Pflaster, Brunnen mit Drachenstatue (spuckt Wasser), Laternen, Bäume, Start/Ziel-Bogen, Tribünen, Wimpelketten
  { const cob = M({ map: T.gravel(0xc8bca8, 1), roughness: 0.9 }); plane(44, 34, cob, 0, 0.03, 13, 10, 8, sch); plane(6, 34, M({ map: T.stone(0xe8dcc4, 1) }), 0, 0.045, 13, 2, 10, sch);
    const [fx, , fz] = FOUNT; const bm = M({ map: T.stone(0xd8d0c0, 1), roughness: 0.85 });
    sch.add(mesh(new THREE.CylinderGeometry(5.2, 5.4, 1.0, 36), bm, fx, 0.5, fz)); const water = new THREE.Mesh(new THREE.CylinderGeometry(4.9, 4.9, 0.1, 36), M({ color: 0x3ab8e8, emissive: 0x1a6aa8, emissiveIntensity: 0.35, roughness: 0.08, metalness: 0.2 })); water.position.set(fx, 0.88, fz); sch.add(water);
    sch.add(cyl(0.9, 1.1, 1.6, bm, fx, 1.6, fz, 16)); R.statue = createDragon({ body: 0xc8c0b0, belly: 0xd8d0c0, wing: 0xb8b0a0, horn: 0xd8d0c0, size: 1.0, seed: 9 }); R.statue.position.set(fx, 2.4, fz - 0.4); R.statue.userData.neckPose(-0.8); R.statue.userData.headPose(-0.25); R.statue.userData.flap(0.9); R.statue.userData.mouth(0.8); sch.add(R.statue);
    // Wasserstrahl aus dem Maul (Bogen aus Tropfen)
    const jetM = M({ color: 0xbfe8ff, emissive: 0x6ac8ff, emissiveIntensity: 0.5, transparent: true, opacity: 0.75, roughness: 0.05 }); const jet = new THREE.Group(); sch.add(jet); R.jet = jet;
    for (let i = 0; i < 26; i++) { const t = i / 25; const d = sphere(0.13 - t * 0.04, jetM, fx, 0, fz, 8); d.castShadow = false; d.userData.t = t; jet.add(d); }
    [[-8, 5], [8, 5], [-8, 21], [8, 21]].forEach(([x, z]) => { sch.add(cyl(0.12, 0.16, 4.2, M({ color: 0x2a2a2a, metalness: 0.5, roughness: 0.4 }), x, 2.1, z, 8)); const lm = box(0.6, 0.8, 0.6, M({ color: 0xffe8b0, emissive: 0xffb040, emissiveIntensity: 0.8 }), x, 4.5, z); sch.add(lm); sch.add(box(0.8, 0.12, 0.8, M({ color: 0x2a2a2a }), x, 4.95, z)); });
    tree(-17, 27, 0.9, sch); tree(17, 27, 0.85, sch); tree(-18, 4, 0.75, sch); tree(18, 4, 0.8, sch);
    // Start/Ziel-Bogen: zwei Pylonen, Schachbrett-Banner „START · ZIEL“, Ballon-Kugeln
    const chk = canvasTex(1024, 256, (x, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#fff'; x.fillRect(i * 64, j * 64, 64, 64); } x.fillStyle = '#d8222a'; x.fillRect(272, 48, 480, 160); x.fillStyle = '#ffffff'; x.font = 'bold 80px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('START · ZIEL', 512, 136); });
    const ag = new THREE.Group(); ag.position.set(...ARCH); sch.add(ag); R.arch = ag;
    [-8, 8].forEach(x => { ag.add(boxUV(1.2, 9, 1.2, M({ map: chk }), x, 4.5, 0, 1)); ag.add(sphere(1.0, M({ color: 0xffd23f, roughness: 0.3 }), x, 10, 0, 16)); });
    const ban = new THREE.Mesh(new THREE.BoxGeometry(17.2, 2.4, 0.4), [mats.trim, mats.trim, mats.trim, mats.trim, M({ map: chk }), M({ map: chk })]); ban.position.set(0, 8.4, 0); ban.castShadow = true; ag.add(ban);
    // Startlinie am Boden
    const sl = new THREE.Mesh(new THREE.PlaneGeometry(16, 1.0), M({ map: canvasTex(1024, 64, (x, w, h) => { for (let i = 0; i < 32; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#fff'; x.fillRect(i * 32, j * 32, 32, 32); } }) })); sl.rotation.x = -Math.PI / 2; sl.position.set(0, 0.05, ARCH[2]); sch.add(sl);
    // Tribünen links/rechts vom Hof (zum Renntag voller Kinder)
    [-1, 1].forEach(s => { const tb = new THREE.Group(); tb.position.set(s * 15.5, 0, 17); tb.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2; sch.add(tb);
      for (let i = 0; i < 4; i++) { tb.add(box(12, 0.25, 1.0, M({ color: [0xd8222a, 0xffffff, 0x2a5ad8, 0xffd23f][i], roughness: 0.6 }), 0, 0.5 + i * 0.55, -i * 1.0)); tb.add(box(12, 0.5 + i * 0.55, 0.15, mats.steel, 0, (0.5 + i * 0.55) / 2, -i * 1.0 - 0.45)); } });
    // Wimpelketten vom Haupthaus zum Bogen
    const penM = [0xd8222a, 0xffd23f, 0x2a5ad8, 0x3ac85a, 0xff6a12].map(c => M({ color: c, side: THREE.DoubleSide, roughness: 0.8 }));
    [].forEach(([x0, x1], li) => { const a = new THREE.Vector3(x0, 13, -3.6), b = new THREE.Vector3(x1 * 0.55, 9.6, ARCH[2]); for (let i = 0; i <= 22; i++) { const t = i / 22; const p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * 2.2; const tri = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.6, 3), penM[(i + li) % 5]); tri.position.copy(p); tri.position.y -= 0.3; tri.rotation.x = Math.PI; tri.castShadow = false; sch.add(tri); } });
    // Wiese + Blumen seitlich, Hecke vorn
    for (let x = -60; x <= 60; x += 4) { if (Math.abs(x) < 9) continue; add(box(3.8, 1.4, 0.9, M({ map: T.leaves(0x2f8a2e), roughness: 0.9 }), x, 0.7, 32)); }
    // Trainingsplatz links (Ringe zum Durchfliegen), Futterhaus rechts
    const cx = -50, cz = 6; plane(26, 52, M({ color: 0xc84a3a, roughness: 0.9 }), cx, 0.025, cz, 1, 1, sch); plane(20, 46, M({ map: T.grass(0x3fa838, 1), roughness: 0.95 }), cx, 0.035, cz, 4, 10, sch);
    [-14, 0, 14].forEach((dz, i) => { const h = 9 + i * 2; sch.add(cyl(0.18, 0.18, h, M({ color: 0xffffff }), cx - 4, h / 2, cz + dz, 8)); sch.add(cyl(0.18, 0.18, h, M({ color: 0xffffff }), cx + 4, h / 2, cz + dz, 8)); const rg = mesh(new THREE.TorusGeometry(3.6, 0.3, 8, 32), M({ color: [0xff6a12, 0xd8222a, 0xffd23f][i], roughness: 0.5 }), cx, h, cz + dz); sch.add(rg); });
    const fh = new THREE.Group(); fh.position.set(50, 0, 6); sch.add(fh); fh.add(boxUV(16, 7, 22, M({ map: T.planks(0xa8582a, 2, 1, 4) }), 0, 3.5, 0, 3)); const fhr = gable(16.6, 4, 22.6, roofM); fhr.rotation.y = 0; fhr.position.set(0, 7, 0); fh.add(fhr);
    for (let i = 0; i < 8; i++) fh.add(box(1.5, 1.0, 1.1, mats.hay, -6 + (i % 4) * 1.6 + 0.0, 0.5 + Math.floor(i / 4) * 1.0, 11.8, 0.1));
    const ft = txt('FUTTER', { bg: '#f4ead8', color: '#3a2214', size: 170, pw: 4, ph: 1 }); ft.position.set(0, 5.4, 11.06); fh.add(ft);
    const hall = facadeBox2(30, 10, 14); hall.position.set(0, 5, -34); sch.add(hall); const hr = gable(14.6, 5, 30.6, roofM); hr.rotation.y = Math.PI / 2; hr.position.set(0, 10, -34); sch.add(hr);
  }

  // ---------- Berg „Zackenberg“ hinter der Stadt (Rennstrecke führt drüber) mit Felswand und Spalt (alter Tunnel) ----------
  const rockM = M({ map: T.stone(0x8a8070, 1), roughness: 0.95 }); rockM.map.repeat.set(6, 6);
  const rockM2 = M({ map: T.stone(0x9a9080, 1), roughness: 0.95 }); rockM2.map.repeat.set(3, 3);
  const snowM = M({ color: 0xf4f8ff, roughness: 0.8 }); const mtnGrass = M({ map: T.grass(0x4a9a3a, 1), roughness: 1 }); mtnGrass.map.repeat.set(20, 20);
  const mtn = new THREE.Group(); mtn.position.set(MTN[0], 0, MTN[2]); add(mtn); R.mtn = mtn;
  function rock(rad, h, x, z, m, seed, seg = 9, hs = 5) { const g = new THREE.ConeGeometry(rad, h, seg, hs); const p = g.attributes.position; const rr = rng(seed);
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > h / 2 - 0.01) continue; const f = 1 + (rr() - 0.5) * 0.28; p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); p.setY(i, y + (rr() - 0.5) * h * 0.05); }
    g.computeVertexNormals(); const o = mesh(g, m, x, h / 2, z); mtn.add(o); return o; }
  rock(135, 36, 0, -15, mtnGrass, 1, 14, 3);
  rock(120, 150, -20, -30, rockM, 2); rock(90, 175, 30, -60, rockM, 3); rock(80, 120, -95, -20, rockM, 4); rock(85, 110, 100, -10, rockM, 5); rock(70, 90, -60, 60, rockM2, 6); rock(70, 95, 70, 55, rockM2, 7);
  [[30, -60, 175, 90], [-20, -30, 150, 120], [-95, -20, 120, 80]].forEach(([x, z, h, rad], i) => { const c = mesh(new THREE.ConeGeometry(rad * 0.3, h * 0.3, 9), snowM, x, h * 0.85 + 0.5, z); c.position.y = h - h * 0.15 + 0.4; mtn.add(c); });
  // Felswand vorne (zur Stadt, z = -214) aus mehreren versetzten Blöcken, in der Mitte der Spalt
  { const cw = new THREE.Group(); cw.position.set(0, 0, 0); add(cw); R.cliff = cw; const rr = rng(77);
    for (let i = 0; i < 26; i++) { const x = -60 + (i % 13) * 10 + (rr() - 0.5) * 4, y = 14 + Math.floor(i / 13) * 36 + rr() * 10; if (Math.abs(x) < 6) continue; const b = box(11 + rr() * 6, 30 + rr() * 16, 14 + rr() * 8, i % 3 ? rockM2 : rockM, x, y, CLIFF[2] - 8 - rr() * 4); b.rotation.set((rr() - 0.5) * 0.2, (rr() - 0.5) * 0.3, (rr() - 0.5) * 0.2); cw.add(b); }
    // Wand oberhalb und unterhalb des Spalts
    cw.add(box(14, 30, 18, rockM2, 0, 14, CLIFF[2] - 9.5)); cw.add(box(14, 40, 18, rockM, 0, 74, CLIFF[2] - 10));
    // Spalt: schwarzes Loch mit Tiefe, gerahmt von zwei Felsnasen
    [-1, 1].forEach(s => { const b = box(5.5, 34, 16, rockM2, s * 4.8, CLIFF[1], CLIFF[2] - 8.5); b.rotation.y = s * 0.12; cw.add(b); });
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 26), new THREE.MeshBasicMaterial({ color: 0x050608 })); hole.position.set(0, CLIFF[1], CLIFF[2] - 12); cw.add(hole);
    // altes Holzschild + rostige Laterne neben dem Spalt (Hinweis: alte Rennstrecke)
    const sgT = canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#7a5a3a'; x.fillRect(0, 0, w, h); const rr2 = rng(3); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(0,0,0,${rr2() * 0.2})`; x.fillRect(0, rr2() * h, w, 2); } x.fillStyle = '#f0e0c0'; x.font = 'bold 70px Poppins'; x.textAlign = 'center'; x.fillText('RENNSTRECKE', w / 2, 100); x.font = 'bold 80px Poppins'; x.fillText('1974 →', w / 2, 200); });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.2), M({ map: sgT, roughness: 0.9 })); sg.position.set(-6.6, CLIFF[1] - 9, CLIFF[2] + 0.6); sg.rotation.z = 0.12; cw.add(sg); cw.add(box(0.3, 6, 0.3, mats.darkwood, -6.6, CLIFF[1] - 12, CLIFF[2] + 0.4));
  }
  // ---------- Stadt: Häuserblocks dicht an den Straßen ----------
  const CHURCH = [9999, 0, 9999];
  const XS = [-210, -140, -70, 70, 140, 210], ZS = [-110, -40, 40, 110, 180];
  { plane(1400, 1400, mats.grass, 0, 0, 0, 280, 280);
    const road = (x, z, w, d) => { plane(w, d, mats.asphalt, x, 0.03, z, w / 6, d / 6); };
    XS.forEach(x => { road(x, 35, 10, 520); [-1, 1].forEach(s => { const b = boxUV(3, 0.16, 520, mats.walk, x + s * 6.5, 0.08, 35, 2); b.castShadow = false; add(b); }); });
    ZS.forEach(z => { road(0, z, 520, 10); [-1, 1].forEach(s => { const b = boxUV(520, 0.16, 3, mats.walk, 0, 0.081, z + s * 6.5, 2); b.castShadow = false; add(b); }); });
    const dash = M({ color: 0xf4f4f0, roughness: 0.6 });
    ZS.forEach(z => { for (let x = -255; x < 255; x += 6) { if (XS.some(c => Math.abs(x - c) < 7)) continue; const d = mesh(new THREE.PlaneGeometry(2.8, 0.18), dash, x, 0.045, z); d.rotation.x = -Math.PI / 2; d.castShadow = false; add(d); } });
    XS.forEach(x => { for (let z = -220; z < 290; z += 6) { if (ZS.some(c => Math.abs(z - c) < 7)) continue; const d = mesh(new THREE.PlaneGeometry(0.18, 2.8), dash, x, 0.045, z); d.rotation.x = -Math.PI / 2; d.castShadow = false; add(d); } });
    for (let i = 0; i < 7; i++) { const d = mesh(new THREE.PlaneGeometry(0.6, 9), dash, -4 + i * 1.3, 0.046, 40); d.rotation.x = -Math.PI / 2; d.castShadow = false; add(d); } }
  // ---------- Stadt: Häuserblocks dicht an den Straßen ----------
  const WALLS = ['#f4e6c8', '#e8c8d8', '#cfe0f0', '#f0d8a8', '#d8ecd0', '#f4d0b8', '#e0d4f0', '#f8eed8', '#c8e4e0'];
  const facMats = WALLS.map((c, i) => M({ map: facadeTex(c, '#fafafa', i % 2 ? '#6a92b8' : '#7aa0c0', 10 + i), roughness: 0.85 }));
  const brickM = M({ map: T.bricks(0x9a4a3a, 1, 2) });
  const brickFac = M({ map: facadeTex('#a85a40', '#f0ece4', '#6a92b8', 33), roughness: 0.9 });
  const shopFac = M({ map: facadeTex('#ece8e0', '#ffffff', '#6a92b8', 40, true), roughness: 0.6 });
  const roofs = [M({ color: 0x7a7c80, roughness: 0.9 }), M({ color: 0x8a5a48, roughness: 0.9 }), M({ color: 0x6a6c70, roughness: 0.9 })];
  const gRoofs = [M({ map: T.roof(0xb24a34, 3, 2) }), M({ map: T.roof(0x5a4a7a, 3, 2) }), M({ map: T.roof(0x8a5a3a, 3, 2) }), M({ map: T.roof(0x3a6a7a, 3, 2) })];
  const awnCols = [0xe8322a, 0x1f8ad8, 0x2a9a4a, 0xf4a21a, 0x7a4fd0];
  const SHOPS = ['BÄCKEREI', 'EIS', 'KIOSK', 'BUCHLADEN', 'PIZZA', 'APOTHEKE', 'BLUMEN', 'CAFÉ'];
  // Gebäudereihe entlang einer Blockkante: von a nach b (Gebäudefront zeigt nach außen = Richtung Straße)
  function row(x0, z0, x1, z1, outRy, depth = 12, minF = 3, maxF = 6, shops = true) { const L = Math.hypot(x1 - x0, z1 - z0); let s = 0;
    while (s < L - 4) { const w = Math.min(L - s, 9 + Math.floor(r() * 6)); const f = minF + Math.floor(r() * (maxF - minF + 1)); const h = f * 3.2; const t = (s + w / 2) / L;
      const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = outRy; add(g);
      const fac = r() < 0.15 ? brickFac : facMats[Math.floor(r() * facMats.length)]; const b = facadeBox(w - 0.1, h, depth, fac, roofs[Math.floor(r() * 3)], 3, 3.2); b.position.set(0, h / 2, -depth / 2); g.add(b);
      g.add(box(w + 0.2, 0.4, 0.5, mats.trim, 0, h + 0.2, 0.0)); if (Math.hypot(x, z) < 230) { const gr = gable(w + 0.4, Math.min(7, w * 0.55), depth + 0.6, gRoofs[Math.floor(r() * 4)]); gr.position.set(0, h, -depth / 2); g.add(gr); if (r() < 0.5) { const ch = box(0.8, 2.2, 0.8, brickM, w * 0.25, h + 2.6, -depth * 0.6); g.add(ch); } }
      if (shops && r() < 0.65) { const sb = facadeBox(w - 0.3, 3.2, 0.3, shopFac, mats.trim, w - 0.3, 3.2); sb.position.set(0, 1.6, 0.16); g.add(sb);
        const aw = box(w - 0.6, 0.12, 1.4, M({ color: awnCols[Math.floor(r() * awnCols.length)], roughness: 0.7 }), 0, 3.1, 0.85); aw.rotation.x = 0.18; g.add(aw);
        const nm = SHOPS[Math.floor(r() * SHOPS.length)]; const sg = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w - 1, 5), 0.6), M({ map: label(nm, { bg: '#ffffff', color: '#2a2a2a', size: 120, w: 1024, h: 150 }) })); sg.position.set(0, 3.55, 0.34); g.add(sg); }
      s += w; } }
  // Blöcke zwischen den Straßen (Straßenmitte ± 8 m Abstand)
  const xs = [-280, ...XS, 280], zs = [-180, ...ZS, 250];
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
    const xa = xs[i] + 8, xb = xs[i + 1] - 8, za = zs[j] + 8, zb = zs[j + 1] - 8; const cx = (xa + xb) / 2, cz = (za + zb) / 2;
    if (xa < 70 && xb > -70 && za < 40 && zb > -40) continue; if (zb < -150 && Math.abs(cx) < 150) continue;                                          // Schulgelände
    if (Math.hypot(cx - CHURCH[0], cz - CHURCH[2]) < 30) continue;                                       // Kirchplatz
    const near = Math.hypot(cx, cz) < 170; const mf = near ? 3 : 4, xf = near ? 6 : 9;
    row(xa, zb, xb, zb, 0, 12, mf, xf); row(xb, za, xa, za, Math.PI, 12, mf, xf); row(xb, zb, xb, za, Math.PI / 2, 12, mf, xf, false); row(xa, za, xa, zb, -Math.PI / 2, 12, mf, xf, false);
    // Innenhof füllen
    add(box(xb - xa - 24, 5, zb - za - 24, roofs[0], cx, 2.5, cz)); }
  // Bäume entlang der Straßen + Laternen + Autos
  const carCols = [0xd8222a, 0xf4f4f4, 0x1f4a8a, 0x9aa0a8, 0x2a2a2e, 0xf4c21a, 0x2a8a5a];
  function car(x, z, ry) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; add(g); const cm = M({ color: carCols[Math.floor(r() * carCols.length)], roughness: 0.3, metalness: 0.4 });
    g.add(box(1.8, 0.7, 4.2, cm, 0, 0.65, 0, 0.12)); g.add(box(1.6, 0.6, 2.2, cm, 0, 1.25, -0.2, 0.12)); g.add(box(1.62, 0.45, 2.0, M({ color: 0x2a3440, roughness: 0.1, metalness: 0.5 }), 0, 1.25, -0.2));
    [[-0.85, 1.3], [0.85, 1.3], [-0.85, -1.3], [0.85, -1.3]].forEach(([a, b]) => { const w = cyl(0.33, 0.33, 0.25, mats.black, a, 0.33, b, 14); w.rotation.z = Math.PI / 2; g.add(w); }); }
  ZS.forEach(z => { for (let x = -250; x < 250; x += 11 + r() * 8) { if (XS.some(c => Math.abs(x - c) < 9)) continue; if (Math.abs(z - 40) < 1 && Math.abs(x) < 9) continue;
    tree(x, z + 7.5 * (r() < 0.5 ? 1 : -1), 0.7 + r() * 0.3); if (r() < 0.45) car(x + 3, z + (r() < 0.5 ? 3.2 : -3.2), Math.PI / 2 + (r() < 0.5 ? 0 : Math.PI)); } });
  XS.forEach(x => { for (let z = -170; z < 250; z += 13 + r() * 8) { if (ZS.some(c => Math.abs(z - c) < 9)) continue; if (r() < 0.5) car(x + (r() < 0.5 ? 3.2 : -3.2), z, r() < 0.5 ? 0 : Math.PI); } });
  for (let x = -60; x <= 60; x += 15) { if (Math.abs(x) < 8) continue; add(cyl(0.08, 0.1, 5.5, mats.steel, x, 2.75, 34.5, 8)); add(box(0.5, 0.15, 1.2, mats.steel, x, 5.5, 35.0)); }
  // Ferne Hochhäuser + Hügel bis zum Horizont
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, d = 330 + r() * 80; if (Math.abs(a - Math.PI) < 0.75) continue; const w = 20 + r() * 20, h = 30 + r() * 50; const b = facadeBox(w, h, w, facMats[i % facMats.length], roofs[0], 3, 3.2); b.position.set(Math.sin(a) * d, h / 2, Math.cos(a) * d); b.rotation.y = a; add(b); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const hll = sphere(160, M({ color: 0x5a9a4a, roughness: 1 }), Math.sin(a) * 620, -110, Math.cos(a) * 620, 16); hll.castShadow = false; add(hll); }


  // ---------- Tunnel im Berg (alter Rennweg): Felsröhre mit Kurven, alte Holzstützen, Kristalle, Laternen, helles Ende ----------
  const tun = new THREE.Group(); tun.position.set(...TUN); add(tun); R.tun = tun;
  const TC = new THREE.CatmullRomCurve3([[0, 0, 20], [0, 0, 0], [5, 1, -16], [-5, 2, -32], [4, 1, -48], [-2, 0, -64], [0, 0, -82], [0, 0, -100]].map(p => new THREE.Vector3(...p)));
  R.tunCurve = TC; R.tunAt = (u) => TC.getPointAt(u).add(new THREE.Vector3(...TUN)); R.tunDir = (u) => TC.getTangentAt(u);
  { const tm = M({ map: T.stone(0x6a6058, 1), roughness: 0.95, side: THREE.BackSide }); tm.map.repeat.set(30, 4);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(TC, 200, 5, 16, false), tm); tube.receiveShadow = true; tun.add(tube);
    const beamM = M({ map: T.planks(0x5a3a22, 1, 2, 3), roughness: 0.9 }); const crM = [0x3af0ff, 0xb07aff, 0x3affb0].map(c => M({ color: c, emissive: c, emissiveIntensity: 1.6, roughness: 0.2 }));
    for (let i = 1; i < 22; i++) { const u = i / 22; const p = TC.getPointAt(u), t = TC.getTangentAt(u); const fr = new THREE.Group(); fr.position.copy(p); fr.lookAt(p.clone().add(t)); tun.add(fr);
      if (i % 2) { [-1, 1].forEach(s => fr.add(box(0.5, 8, 0.5, beamM, s * 3.6, -0.6, 0))); fr.add(box(8, 0.5, 0.6, beamM, 0, 3.3, 0)); }
      // Laternen (warm) an jeder 3. Stütze
      if (i % 3 === 1) { const lp = sphere(0.3, M({ color: 0xffd090, emissive: 0xffa040, emissiveIntensity: 2.5 }), 2.9, 2.6, 0.4, 10); fr.add(lp); const pl = new THREE.PointLight(0xffb060, 30, 16, 1.6); pl.position.set(2.6, 2.4, 0.5); fr.add(pl); }
      // Kristalle in Wandnischen
      const rr = rng(i); for (let k = 0; k < 3; k++) { const a = rr() * Math.PI * 2; const c = mesh(new THREE.OctahedronGeometry(0.4 + rr() * 0.5), crM[(i + k) % 3], Math.cos(a) * 4.4, Math.sin(a) * 4.4 - 0.5, (rr() - 0.5) * 3); c.scale.y = 1.8; c.rotation.z = a + Math.PI / 2; fr.add(c); }
      if (i % 4 === 2) { const cl = new THREE.PointLight([0x3af0ff, 0xb07aff, 0x3affb0][i % 3], 18, 12, 1.5); cl.position.set(-2.5, -1.5, 0); fr.add(cl); } }
    // altes, halb verblasstes Wandschild „ALTE RENNSTRECKE 1974“ und Pfeile
    const wT = canvasTex(1024, 256, (x, w, h) => { x.fillStyle = 'rgba(0,0,0,0)'; x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(255,240,200,0.75)'; x.font = 'bold 110px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('← RENNSTRECKE 1974', w / 2, h / 2); });
    { const u = 0.3; const p = TC.getPointAt(u), t = TC.getTangentAt(u); const fr = new THREE.Group(); fr.position.copy(p); fr.lookAt(p.clone().add(t)); tun.add(fr); const s = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.5), M({ map: wT, transparent: true, depthWrite: false, emissive: 0xffe8c0, emissiveMap: wT, emissiveIntensity: 0.4 })); s.position.set(-4.3, 1.0, 0); s.rotation.y = Math.PI / 2; fr.add(s); }
    // helles Ende
    const pe = TC.getPointAt(1); const ex = new THREE.Mesh(new THREE.CircleGeometry(6, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false })); ex.position.copy(pe).add(new THREE.Vector3(0, 0, -0.5)); tun.add(ex);
    const eg = new THREE.Sprite(glowM('255,255,255', '255,240,200')); eg.scale.set(22, 22, 1); eg.position.copy(pe).add(new THREE.Vector3(0, 0, 1)); tun.add(eg); R.exitGlow = eg;
    const pa = TC.getPointAt(0); const en = new THREE.Mesh(new THREE.CircleGeometry(6, 32), new THREE.MeshBasicMaterial({ color: 0xdde8f0, fog: false })); en.position.copy(pa).add(new THREE.Vector3(0, 0, 0.5)); en.rotation.y = Math.PI; tun.add(en); }

  // ---------- Klassenzimmer „Flugkunde“ (Halle mit Drachen neben den Pulten, hohe Bogenfenster, Holzgewölbe) ----------
  const cls = new THREE.Group(); cls.position.set(...CLASS); add(cls);
  { const floorM = M({ map: T.planks(0x9a6a42, 4, 4, 7), roughness: 0.7 }); const wM = M({ map: wallT, roughness: 0.9 }); wM.map = wallT.clone(); wM.map.needsUpdate = true; wM.map.repeat.set(5, 2);
    cls.add(boxUV(22, 0.2, 18, floorM, 0, -0.06, 0, 3)); cls.add(boxUV(22, 0.3, 18, M({ map: T.planks(0x6a4228, 4, 1, 2) }), 0, 7.2, 0, 3));
    cls.add(boxUV(22, 7.4, 0.3, wM, 0, 3.6, -9, 3)); cls.add(boxUV(22, 7.4, 0.3, wM, 0, 3.6, 9, 3)); cls.add(boxUV(0.3, 7.4, 18, wM, 11, 3.6, 0, 3));
    // linke Wand mit hohen Bogenfenstern (Himmel, Sonne fällt rein)
    const winT = canvasTex(256, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6ab0f0'); g.addColorStop(1, '#d8f0ff'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,0.9)'; x.beginPath(); x.ellipse(80, 330, 70, 26, 0, 0, 7); x.ellipse(150, 320, 60, 30, 0, 0, 7); x.fill(); x.strokeStyle = '#4a2a18'; x.lineWidth = 12; x.strokeRect(0, 0, w, h); x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.moveTo(0, h / 2); x.lineTo(w, h / 2); x.stroke(); });
    const wsM = new THREE.MeshBasicMaterial({ map: winT, fog: false });
    for (let z = -6; z <= 6; z += 4) { cls.add(boxUV(0.3, 7.4, 1.6, wM, -11, 3.6, z - 2, 1)); const wn = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 4.4), wsM); wn.position.set(-10.84, 4.0, z); wn.rotation.y = Math.PI / 2; cls.add(wn); cls.add(boxUV(0.3, 1.6, 2.4, wM, -11, 0.8, z, 1)); cls.add(boxUV(0.3, 1.2, 2.4, wM, -11, 6.8, z, 1));
      const ray = new THREE.Mesh(new THREE.PlaneGeometry(9, 3.4), new THREE.MeshBasicMaterial({ map: canvasTex(256, 64, (x, ww, hh) => { const g = x.createLinearGradient(0, 0, ww, 0); g.addColorStop(0, 'rgba(255,236,190,0.35)'); g.addColorStop(1, 'rgba(255,236,190,0)'); x.fillStyle = g; x.fillRect(0, 0, ww, hh); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); ray.position.set(-7, 2.4, z + 0.5); ray.rotation.set(0, 0.2, -0.55); cls.add(ray); }
    cls.add(boxUV(0.3, 7.4, 2, wM, -11, 3.6, 8, 1));
    for (let x = -9; x <= 9; x += 4.5) cls.add(box(0.45, 0.5, 18, M({ map: T.planks(0x5a3a22, 1, 4, 2) }), x, 6.85, 0));
    // Tafel „FLUGKUNDE“
    const bt = canvasTex(2048, 820, (x, w, h) => { x.fillStyle = '#24402f'; x.fillRect(0, 0, w, h); const r2 = rng(4); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(255,255,255,${r2() * 0.04})`; x.fillRect(r2() * w, r2() * h, 30, 6); }
      x.fillStyle = '#ffffff'; x.font = 'bold 170px Poppins'; x.fillText('FLUGKUNDE', 80, 200); x.fillStyle = '#ffd23f'; x.font = 'bold 90px Poppins'; x.fillText('Frau Funke', 90, 320);
      x.strokeStyle = '#ffffff'; x.lineWidth = 10; x.beginPath(); x.moveTo(1100, 650); x.bezierCurveTo(1300, 250, 1600, 250, 1900, 600); x.stroke(); x.fillStyle = '#ff9ad0'; x.font = 'bold 80px Poppins'; x.fillText('Kurve = Tempo!', 1150, 760);
      x.fillStyle = '#ffffff'; x.font = 'bold 80px Poppins'; x.fillText('1. Nie im Flug schlafen', 90, 500); x.fillText('2. Nicht in Brunnen landen', 90, 620); });
    // Holzvertäfelung unten + Plakate (Flugregeln, Drachenrassen) + Wimpel
    const panM = M({ map: T.planks(0x7a4a2a, 1, 4, 8), roughness: 0.8 }); cls.add(box(22, 1.3, 0.12, panM, 0, 0.65, -8.8)); cls.add(box(22, 1.3, 0.12, panM, 0, 0.65, 8.8)); cls.add(box(0.12, 1.3, 18, panM, 10.8, 0.65, 0)); cls.add(box(22, 0.12, 0.2, M({ color: 0x4a2a18 }), 0, 1.32, -8.78));
    const poster = (title, col, draw) => canvasTex(512, 700, (x, w, h) => { x.fillStyle = '#fff6e0'; x.fillRect(0, 0, w, h); x.fillStyle = col; x.fillRect(0, 0, w, 120); x.fillStyle = '#ffffff'; x.font = 'bold 64px Poppins'; x.textAlign = 'center'; x.fillText(title, w / 2, 84); draw(x, w, h); });
    const pDr = (c1) => (x, w, h) => { x.fillStyle = c1; x.beginPath(); x.ellipse(w / 2, 400, 150, 90, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(w / 2 - 40, 340); x.lineTo(80, 200); x.lineTo(200, 330); x.fill(); x.beginPath(); x.moveTo(w / 2 + 40, 340); x.lineTo(430, 200); x.lineTo(320, 330); x.fill(); x.beginPath(); x.ellipse(w / 2 + 170, 320, 60, 45, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(w / 2 + 185, 310, 12, 0, 7); x.fill(); x.fillStyle = '#111'; x.beginPath(); x.arc(w / 2 + 188, 310, 6, 0, 7); x.fill(); x.fillStyle = '#3a2a1a'; x.font = 'bold 44px Poppins'; x.fillText('Flügel locker!', w / 2, 600); };
    [[10.84, -4, -Math.PI / 2, poster('FLUGHALTUNG', '#2a5ad8', pDr('#3ac85a'))], [10.84, 3, -Math.PI / 2, poster('DRACHENRASSEN', '#d8222a', pDr('#8a4fd0'))], [6.5, -8.84, 0, poster('NIEMALS', '#ff6a12', (x, w) => { x.fillStyle = '#3a2a1a'; x.font = 'bold 52px Poppins'; ['im Flug', 'schlafen!', '', 'Zzz ✗'].forEach((t, i) => x.fillText(t, w / 2, 260 + i * 90)); })]].forEach(([x, z, ry, tx]) => { const pp = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), M({ map: tx, roughness: 0.8 })); pp.position.set(x, 3.4, z); pp.rotation.y = ry; cls.add(pp); });
    cls.add(box(9.6, 3.6, 0.1, M({ color: 0x4a2a18 }), 0, 3.2, -8.82)); const brd = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 3.4), M({ map: bt, roughness: 0.9 })); brd.position.set(0, 3.2, -8.76); cls.add(brd);
    cls.add(boxUV(2.4, 1.0, 1.0, M({ map: T.planks(0x5a3218, 1, 1, 3) }), -6.5, 0.5, -6.6, 1));
    // Regale mit Sätteln, Helmen, Pokalen (hinten)
    const shelfM = M({ map: T.planks(0x6a4228, 1, 1, 3) }); [-6, 6].forEach(x => { cls.add(box(6, 4, 0.6, shelfM, x, 2.0, 8.5)); for (let s = 0; s < 3; s++) { cls.add(box(5.8, 0.08, 0.55, shelfM, x, 0.9 + s * 1.2, 8.4)); for (let b = 0; b < 4; b++) { const px = x - 2.1 + b * 1.4, py = 1.15 + s * 1.2; if ((b + s) % 2) cls.add(box(0.8, 0.35, 0.45, M({ color: [0x8a4a22, 0x2a2a2a, 0x6a3a1a][b % 3] }), px, py, 8.3, 0.06)); else { cls.add(cyl(0.12, 0.08, 0.3, mats.gold, px, py, 8.3, 10)); cls.add(sphere(0.2, mats.gold, px, py + 0.28, 8.3, 10)); } } } });
    // Pulte + Stühle
    const deskM = M({ map: T.planks(0x8a5a32, 1, 1, 9) }), chairM = M({ color: 0xd8322a, roughness: 0.6 });
    DESKS.forEach(([x, z]) => { const d = new THREE.Group(); d.position.set(x, 0, z); cls.add(d); d.add(boxUV(1.8, 0.07, 0.72, deskM, 0, 0.76, 0, 1)); d.add(box(1.7, 0.55, 0.06, deskM, 0, 0.47, -0.32)); [[-0.85, 0], [0.85, 0]].forEach(([a]) => d.add(box(0.06, 0.76, 0.66, mats.steel, a, 0.38, 0)));
      [-0.42, 0.42].forEach(sx => { const c = new THREE.Group(); c.position.set(sx, 0, 0.62); d.add(c); c.add(box(0.46, 0.05, 0.44, chairM, 0, 0.45, 0, 0.02)); c.add(box(0.46, 0.42, 0.04, chairM, 0, 0.72, 0.22, 0.02)); [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]].forEach(([a, b]) => c.add(box(0.04, 0.45, 0.04, mats.steel, a, 0.22, b))); }); });
    [[-5, -3], [5, -3], [-5, 4], [5, 4]].forEach(([x, z]) => { const l = new THREE.PointLight(0xffd8a0, 10, 14, 1.3); l.position.set(x, 6, z); cls.add(l); }); }

  // ---------- Drachenstall (Gang mit Boxen, Heu, Laternen; hinten die Box mit dem staubigen Foto, vorne Krümels neue Box) ----------
  const stl = new THREE.Group(); stl.position.set(...STALL); add(stl); R.stl = stl;
  { const floorM = M({ map: T.planks(0x7a5a3a, 3, 6, 2), roughness: 0.95 }); const bwM = M({ map: T.planks(0x9a6a3a, 2, 1, 4), roughness: 0.85 }); const postM = M({ map: T.planks(0x5a3a22, 1, 3, 5) });
    stl.add(boxUV(14, 0.2, 36, floorM, 0, -0.06, 0, 3)); plane(2.4, 34, M({ map: T.sand(0xa88a50, 1), roughness: 1 }), 0, 0.06, 0, 1, 8, stl);
    stl.add(boxUV(0.3, 7, 36, bwM, -7, 3.5, 0, 3)); stl.add(boxUV(0.3, 7, 36, bwM, 7, 3.5, 0, 3)); stl.add(boxUV(14, 7, 0.3, bwM, 0, 3.5, -18, 3));
    const rf1 = box(8, 0.2, 36, M({ map: T.planks(0x6a4a2a, 2, 6, 3) }), -3.6, 7.6, 0); rf1.rotation.z = 0.35; stl.add(rf1); const rf2 = rf1.clone(); rf2.position.x = 3.6; rf2.rotation.z = -0.35; stl.add(rf2);
    for (let z = -16; z <= 16; z += 4) { stl.add(box(14, 0.35, 0.35, postM, 0, 6.6, z)); [-2.2, 2.2].forEach(x => stl.add(box(0.4, 6.6, 0.4, postM, x, 3.3, z))); }
    // Boxen: Trennwände halbhoch mit Gitter, Namensschilder
    const NM = [['DONNER', 'RUBIN'], ['SAPHIR', 'GOLDI'], ['NEBEL', 'FUNKE'], ['STURM', 'KRÜMEL']];
    for (let i = 0; i < 4; i++) { const zc = 10 - i * 8; [-1, 1].forEach((s, j) => { const x = s * 2.2; stl.add(box(0.12, 1.6, 7.6, bwM, x, 0.8, zc)); const bars = new THREE.Group(); stl.add(bars); for (let k = 0; k < 9; k++) bars.add(cyl(0.03, 0.03, 1.6, mats.steel, x, 2.4, zc - 3.6 + k * 0.9, 6)); bars.add(box(0.1, 0.1, 7.6, mats.steel, x, 3.2, zc)); if (i === 0 && s > 0) R.barsFront = bars;
        stl.add(box(4.8, 1.6, 0.12, bwM, s * 4.6, 0.8, zc - 3.9));
        const nm = NM[i][j]; const pl = txt(nm, { bg: '#f4ead8', color: '#3a2214', size: 170, pw: 1.6, ph: 0.4 }); pl.position.set(x + s * -0.08, 1.9, zc); pl.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2; stl.add(pl); if (nm === 'KRÜMEL') R.plateBack = pl; if (nm === 'RUBIN') R.plateRubin = pl;
        for (let k = 0; k < 3; k++) stl.add(box(1.2, 0.6, 0.9, mats.hay, s * 5.6, 0.3, zc - 2 + k * 1.6, 0.1)); }); }
    // Laternen
    [-12, -4, 4, 12].forEach(z => { stl.add(cyl(0.02, 0.02, 1.2, mats.steel, 0, 6.0, z, 4)); stl.add(box(0.35, 0.5, 0.35, M({ color: 0xffd8a0, emissive: 0xffa040, emissiveIntensity: 1.8 }), 0, 5.2, z)); const l = new THREE.PointLight(0xffb060, 14, 12, 1.4); l.position.set(0, 4.9, z); stl.add(l); R['lamp' + z] = l; });
    // Fenster hinten links (Abendsonne)
    const sw = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.4), new THREE.MeshBasicMaterial({ color: 0xffc070, fog: false })); sw.position.set(-6.82, 3.6, -11.5); sw.rotation.y = Math.PI / 2; stl.add(sw);
    const ray = new THREE.Mesh(new THREE.PlaneGeometry(8, 2.2), new THREE.MeshBasicMaterial({ map: canvasTex(256, 64, (x, ww, hh) => { const g = x.createLinearGradient(0, 0, ww, 0); g.addColorStop(0, 'rgba(255,190,110,0.45)'); g.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = g; x.fillRect(0, 0, ww, hh); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); ray.position.set(-3.2, 2.4, -11.3); ray.rotation.set(0, 0.1, -0.45); stl.add(ray); R.stallRay = ray;
    // Eingang vorne offen (helles Tor)
    const door = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ color: 0xfff4dc, fog: false })); door.position.set(0, 3, 17.9); door.rotation.y = Math.PI; stl.add(door);
    stl.add(boxUV(4, 7, 0.3, bwM, -5, 3.5, 18, 2)); stl.add(boxUV(4, 7, 0.3, bwM, 5, 3.5, 18, 2)); stl.add(boxUV(14, 1, 0.3, bwM, 0, 6.5, 18, 2));
    // Foto-Rahmen an der Wand der hintersten Box links (KRÜMEL ist rechts hinten; das Foto hängt rechts an der Außenwand)
  }

  // ---------- Figuren + Drachen ----------
  const ich = avatar(CAST.ich, KID), tim = avatar(CAST.tim, KID), dir = avatar(CAST.dir, 1.08), funk = avatar(CAST.funk, 1.05);
  const kids = KIDS.map(k => avatar(k, KID));
  const boy = avatar(CAST.boy, 0.82);
  const all = [ich, tim, dir, funk, boy, ...kids]; all.forEach(a => scene.add(a));
  const D = {}; Object.keys(DRAG).forEach(k => { D[k] = createDragon(DRAG[k]); scene.add(D[k]); });
  D.c1 = createDragon({ ...DRAG.rubin, size: 1.3 }); D.c2 = createDragon({ ...DRAG.lila, size: 1.25 }); D.c3 = createDragon({ ...DRAG.gold, size: 1.3 }); [D.c1, D.c2, D.c3].forEach(d => scene.add(d));
  const dragons = Object.values(D);

  // ---------- Requisiten ----------
  // Pokal (Lathe), Foto-Rahmen (staubig/sauber), Tuch, Zzz, Konfetti, Effekte
  function trophy(s = 1) { const g = new THREE.Group(); const pts = [[0, 0], [0.32, 0], [0.32, 0.08], [0.12, 0.14], [0.08, 0.4], [0.14, 0.48], [0.3, 0.62], [0.34, 0.95], [0.3, 0.96], [0.0, 0.7]].map(([a, b]) => new THREE.Vector2(a * s, b * s));
    g.add(mesh(new THREE.LatheGeometry(pts, 24), mats.gold)); [-1, 1].forEach(k => { const h = new THREE.Mesh(new THREE.TorusGeometry(0.13 * s, 0.03 * s, 8, 16, Math.PI), mats.gold); h.position.set(k * 0.34 * s, 0.78 * s, 0); h.rotation.z = k * -Math.PI / 2; g.add(h); }); return g; }
  R.trophy = P(trophy(1)); R.trophyBig = P(trophy(1.6));
  // Foto: kleine Szene (junger Krümel + Junge mit rotem Schal + Pokal) in eine Textur rendern, dann sepia, Rand, Bildunterschrift
  { const ps = new THREE.Scene(); ps.background = new THREE.Color(0xd8d0c0); ps.add(new THREE.HemisphereLight(0xffffff, 0x8a7a60, 1.6)); const dl = new THREE.DirectionalLight(0xffffff, 2.4); dl.position.set(-3, 5, 6); ps.add(dl);
    ps.environment = scene.environment;
    const yd = createDragon(DRAG.young); yd.rotation.y = 0.15; yd.userData.neckPose(0.05); yd.userData.headPose(0.15, 0.25); yd.userData.mouth(0.4); yd.userData.flap(0.55); ps.add(yd);
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), M({ map: T.planks(0x9a6a3a, 4, 2, 4) })); bg.position.set(0, 3, -4); ps.add(bg); const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), M({ map: T.gravel(0xb8aa98, 3) })); fl.rotation.x = -Math.PI / 2; ps.add(fl);
    const boy = avatar(CAST.boy, 0.82); ps.add(boy); yd.updateMatrixWorld(true); const sp = yd.userData.seatW(); boy.position.copy(sp).add(new THREE.Vector3(0, -0.82 * S * 1.5 + 0.06, 0)); boy.rotation.y = 0.15; pose(boy, { sit: true }); boy.userData.legs.forEach((l, i) => { l.rotation.x = -1.2; l.rotation.z = i ? -0.45 : 0.45; });
    boy.userData.arms[1].rotation.set(-2.85, 0, 0.2); boy.userData.arms[0].rotation.set(-0.5, 0, -0.6); boy.updateMatrixWorld(true); const tp = trophy(0.5); const hp = boy.userData.arms[1].localToWorld(new THREE.Vector3(0, -1.95 * S, 0)); tp.position.copy(hp); ps.add(tp);
    const cam = new THREE.PerspectiveCamera(38, 512 / 600, 0.1, 100); cam.position.set(2.0, 2.7, 6.0); cam.lookAt(0.2, 1.75, 0.2);
    const rt = new THREE.WebGLRenderTarget(512, 600, { samples: 4 }); E.renderer.setRenderTarget(rt); E.renderer.render(ps, cam); const px = new Uint8Array(512 * 600 * 4); E.renderer.readRenderTargetPixels(rt, 0, 0, 512, 600, px); E.renderer.setRenderTarget(null);
    const mk = (dust) => canvasTex(600, 760, (x, w, h) => { x.fillStyle = '#f4ecd8'; x.fillRect(0, 0, w, h); const id = x.createImageData(512, 600); const rr = rng(5);
      for (let yy = 0; yy < 600; yy++) for (let xx = 0; xx < 512; xx++) { const si = ((599 - yy) * 512 + xx) * 4, di = (yy * 512 + xx) * 4; let rC = Math.pow(px[si] / 255, 1 / 2.2), gC = Math.pow(px[si + 1] / 255, 1 / 2.2), bC = Math.pow(px[si + 2] / 255, 1 / 2.2);
        let L = 0.3 * rC + 0.59 * gC + 0.11 * bC; L = (L - 0.5) * 1.15 + 0.52; const vx = xx / 512 - 0.5, vy = yy / 600 - 0.5; const vg = 1 - 0.55 * (vx * vx + vy * vy) * 2.2; L *= vg; L += (rr() - 0.5) * 0.06;
        id.data[di] = Math.min(255, (L * 1.07 + 0.06) * 235); id.data[di + 1] = Math.min(255, (L * 0.95 + 0.04) * 225); id.data[di + 2] = Math.min(255, (L * 0.78 + 0.02) * 205); id.data[di + 3] = 255; }
      x.putImageData(id, 44, 40); x.strokeStyle = 'rgba(80,60,40,0.35)'; x.lineWidth = 2; for (let i = 0; i < 6; i++) { x.beginPath(); const sx = rr() * w; x.moveTo(sx, 40); x.lineTo(sx + (rr() - 0.5) * 30, 640); x.stroke(); }
      x.fillStyle = '#3a2a1a'; x.font = 'italic bold 54px Georgia, serif'; x.textAlign = 'center'; x.fillText('Sieger 1974: Krümel', w / 2, 712);
      if (dust) { for (let i = 0; i < 26000; i++) { x.fillStyle = `rgba(${150 + rr() * 30},${140 + rr() * 30},${120 + rr() * 30},${0.18 + rr() * 0.25})`; x.fillRect(rr() * w, rr() * h, 3 + rr() * 5, 3 + rr() * 5); } x.fillStyle = 'rgba(170,160,140,0.62)'; x.fillRect(0, 0, w, h); } });
    R.photoDusty = mk(true); R.photoClean = mk(false); R.photoHalf = canvasTex(600, 760, (x, w, h) => { x.drawImage(R.photoClean.image, 0, 0); x.save(); x.beginPath(); x.rect(0, 0, w, h); x.arc(w * 0.42, h * 0.45, w * 0.36, 0, 7, true); x.clip(); x.drawImage(R.photoDusty.image, 0, 0); x.restore(); });
    rt.dispose(); }
  function photoFrame() { const g = new THREE.Group(); const fm = M({ color: 0x5a3a1e, roughness: 0.6 }); g.add(box(0.74, 0.92, 0.05, fm, 0, 0, -0.02)); const pm = M({ map: R.photoDusty, roughness: 0.9 }); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.76), pm); p.position.z = 0.012; g.add(p); g.userData.set = (k) => { pm.map = k === 2 ? R.photoClean : k === 1 ? R.photoHalf : R.photoDusty; pm.needsUpdate = true; }; return g; }
  R.photo = photoFrame(); stl.add(R.photo); R.photo.position.set(6.82, 2.3, -14); R.photo.rotation.y = -Math.PI / 2;
  R.photo2 = P(photoFrame()); R.photo2.userData.set(2);
  R.plateFront = P(txt('KRÜMEL', { bg: '#ffd23f', color: '#3a2214', size: 170, pw: 1.6, ph: 0.4 }));
  R.signHA = P(new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.7), M({ map: canvasTex(1024, 512, (x, w, h) => { x.fillStyle = '#d8222a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffc81e'; x.lineWidth = 18; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = '#ffd84a'; x.font = 'bold 104px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('1 JAHR KEINE', w / 2, 175); x.fillStyle = '#ffffff'; x.font = 'bold 108px Poppins'; x.fillText('HAUSAUFGABEN!', w / 2, 335); }), roughness: 0.6 })));
  R.flag = (() => { const g = new THREE.Group(); g.add(cyl(0.02, 0.02, 0.9, mats.steel, 0, -0.45, 0, 6)); const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.42), M({ map: canvasTex(128, 96, (x) => { for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#fff'; x.fillRect(i * 22, j * 24, 22, 24); } }), side: THREE.DoubleSide })); fl.position.set(0.3, -0.12, 0); g.add(fl); return P(g); })();
  R.timCups = [0, 1, 2].map(() => P(trophy(0.8)));
  R.cloth = P(box(0.3, 0.04, 0.24, M({ color: 0xe8e0f0, roughness: 1 }), 0, 0, 0, 0.02));
  // Zzz-Sprites
  const zT = label('Z', { bg: 'none', color: '#ffffff', size: 200, w: 256, h: 256, stroke: 18, strokeColor: '#2a3a6a' });
  R.zzz = [0, 1, 2].map(() => P(new THREE.Sprite(new THREE.SpriteMaterial({ map: zT, transparent: true, depthWrite: false }))));
  R.setZzz = (p, t, s = 0.4) => R.zzz.forEach((z, i) => { const k = ((t * 0.6 + i / 3) % 1); z.visible = true; z.position.set(p[0] + k * 0.5 * s * 2, p[1] + k * 1.4 * s * 2, p[2]); const sc = s * (0.5 + k); z.scale.set(sc, sc, 1); z.material.opacity = Math.sin(k * Math.PI); });
  // Konfetti
  const NC = 140; const conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.12, 0.08), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NC); conf.frustumCulled = false; add(conf); R.conf = conf; const ccd = Array.from({ length: NC }, () => [r(), r(), r(), r()]);
  { const cc = [0xd8222a, 0xffd23f, 0x2a5ad8, 0x3ac85a, 0xff5aa8, 0xffffff]; for (let i = 0; i < NC; i++) conf.setColorAt(i, new THREE.Color(cc[i % 6])); }
  R.setConf = (c, t, rad = 6, h = 8) => { conf.visible = true; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(1.5, 1.5, 1.5); for (let i = 0; i < NC; i++) { const [a, b, d, e] = ccd[i]; v.set(c[0] + (a - 0.5) * rad * 2 + Math.sin(t * 2 + i) * 0.3, c[1] + h - ((e * h + t * (1.5 + b)) % h), c[2] + (d - 0.5) * rad * 2); q.setFromEuler(new THREE.Euler(t * 4 + i, t * 3 + a * 6, 0)); m4.compose(v, q, sc); conf.setMatrixAt(i, m4); } conf.instanceMatrix.needsUpdate = true; };
  // Effekte: Blitz-Sprite, Puff-Wolke (Staub/Spritzer/Nebel), Funken
  R.flash = P(new THREE.Sprite(glowM('255,255,255', '255,180,80')));
  R.setFlash = (p, s = 2) => { R.flash.visible = true; R.flash.position.set(...p); R.flash.scale.set(s, s, 1); };
  const poofM = M({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.3, roughness: 1, transparent: true, opacity: 0.9, depthWrite: false });
  R.poof = (() => { const g = new THREE.Group(); for (let i = 0; i < 16; i++) { const s = sphere(0.35 + r() * 0.3, poofM, (r() - 0.5) * 1.2, (r() - 0.2) * 1.4, (r() - 0.5) * 1.2, 12); s.castShadow = false; s.userData.d = s.position.clone(); g.add(s); } return P(g); })();
  R.setPoof = (p, k, size = 1, col = 0xffffff) => { const g = R.poof; g.visible = k < 1; g.position.set(...p); poofM.color.set(col); const e = 1 - Math.pow(1 - Math.min(1, k), 2); g.children.forEach((s) => { s.position.copy(s.userData.d).multiplyScalar((0.4 + e * 1.4) * size); s.scale.setScalar((0.3 + e * 1.2) * size); }); poofM.opacity = 0.9 * (1 - Math.max(0, (k - 0.55) / 0.45)); };
  const NS = 240; const sparks = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.035), new THREE.MeshBasicMaterial({ color: 0xfff6c0 }), NS); sparks.frustumCulled = false; add(sparks); const ssd = Array.from({ length: NS }, () => [r(), r(), r(), r()]);
  const sm4 = new THREE.Matrix4(), sq = new THREE.Quaternion(), sv = new THREE.Vector3(), ss = new THREE.Vector3();
  // Funken: wirbelnde Wolke um c; dir (optional) = Sprühkegel in Richtung dir (Niesen)
  R.setSparks = (c, t, rad = 1, n = NS, sz = 1, col = 0xfff6c0, dirv = null, k = 0) => { sparks.visible = true; sparks.material.color.set(col); sparks.count = n; for (let i = 0; i < n; i++) { const [a, b, d, e] = ssd[i];
      if (dirv) { const sp = (0.2 + k * 2.2) * (0.4 + d); sv.set(c[0] + dirv[0] * sp + (a - 0.5) * sp * 0.8, c[1] + dirv[1] * sp + (b - 0.5) * sp * 0.8 - k * k * 0.3, c[2] + dirv[2] * sp + (e - 0.5) * sp * 0.8); }
      else { const ang = a * 6.28 + t * (0.6 + b), rr = rad * (0.3 + d * 0.7); sv.set(c[0] + Math.cos(ang) * rr, c[1] + (((e + t * 0.25 * (0.5 + b)) % 1) - 0.5) * rad * 1.6, c[2] + Math.sin(ang) * rr); }
      const pulse = sz * (0.6 + 0.6 * Math.abs(Math.sin(t * 6 + i))); ss.setScalar(pulse); sq.setFromAxisAngle(new THREE.Vector3(1, 1, 0).normalize(), t * 3 + i); sm4.compose(sv, sq, ss); sparks.setMatrixAt(i, sm4); } sparks.instanceMatrix.needsUpdate = true; };
  // Nebelschwaden (große halbtransparente Kugeln) für die Bergszenen
  const fogM = M({ color: 0xf4f6f8, roughness: 1, transparent: true, opacity: 0.22, depthWrite: false, emissive: 0xffffff, emissiveIntensity: 0.3 });
  R.fogBanks = (() => { const g = new THREE.Group(); const rr = rng(12); for (let i = 0; i < 40; i++) { const s = sphere(10 + rr() * 14, fogM, (rr() - 0.5) * 220, 30 + rr() * 50, CLIFF[2] + 30 - rr() * 60, 12); s.scale.y = 0.45; s.castShadow = false; g.add(s); } add(g); return g; })();

  Object.assign(R, { world, sch, cls, ich, tim, dir, funk, boy, kids, all, D, dragons, mats, sparks });
  function reset() {
    sch.visible = true; sparks.visible = false; if (R.barsFront) R.barsFront.visible = true; if (R.plateRubin) R.plateRubin.visible = true; conf.visible = false; R.fogBanks.visible = false; R.photo.userData.set(0);
    props.forEach(p => { p.visible = false; p.position.set(0, -50, 0); p.rotation.set(0, 0, 0); p.scale.setScalar(1); });
    R.zzz.forEach(z => z.visible = false);
    all.forEach(a => { a.visible = false; a.rotation.order = 'YXZ'; a.rotation.set(0, 0, 0); a.position.set(0, -100, 0); a.scale.setScalar(a.userData.sc); a.userData.torso.rotation.set(0, 0, 0); a.userData.head.rotation.set(0, 0, 0); a.userData.legs.forEach(l => l.rotation.set(0, 0, 0)); a.userData.arms.forEach(l => l.rotation.set(0, 0, 0)); pose(a, {}); a.userData.hip.position.y = 2 * S; a.userData.setMouthOpen(false); a.userData.setFace(a === tim ? 'grin' : 'smile'); });
    dragons.forEach(d => { d.visible = false; d.position.set(0, -200, 0); d.rotation.order = 'YXZ'; d.rotation.set(0, 0, 0); d.userData.reset(); });
  }
  reset();
  return { R, reset };
}
