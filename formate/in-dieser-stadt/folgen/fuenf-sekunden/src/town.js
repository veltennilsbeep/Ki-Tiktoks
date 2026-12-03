// „Uhrenstadt“ – eigene, moderne Innenstadt für die Fünf-Sekunden-Folge.
// Wahrzeichen: riesige Bahnhofsuhr auf dem Platz (die Stadt lebt nach der Sekunde).
// Fußgängerzone mit Granitplatten, moderne Flachdach-Blöcke mit Läden, Bolzplatz mit Kunstrasen + Ballfangzaun,
// Schule mit Schulhof, Straßen mit geparkten Autos, gestaffelte Blockreihen und Hochhaus-Skyline bis in den Dunst.
import * as THREE from 'three';
import { M, mesh, rng, boxUV, pbrW } from './assets.js';

export const PLAZA_Y = 0.1;        // Oberkante Fußgängerzone
export const TURF_Y = 0.06;        // Oberkante Kunstrasen
export const ZONE = { x0: -17, x1: 15.5, z0: -18, z1: 19 };   // Fußgängerzone (bis an die Fassaden)
export const GOAL = new THREE.Vector3(31.6, TURF_Y, -10.15);     // Tor, Öffnung Richtung -x

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const ctex = (c, rx = 1, ry = 1, srgb = true) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// ---------- Texturen ----------
function asphaltTex() { const [c, x] = cv(512, 512); const r = rng(5); x.fillStyle = '#5a5c60'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26000; i++) { const v = 70 + r() * 60; x.fillStyle = `rgba(${v},${v},${v + 4},${0.25 + r() * 0.3})`; x.fillRect(r() * 512, r() * 512, 2, 2); }
  for (let i = 0; i < 8; i++) { x.strokeStyle = 'rgba(30,30,34,0.35)'; x.lineWidth = 2; x.beginPath(); let px = r() * 512, py = r() * 512; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - 0.5) * 60; py += (r() - 0.5) * 60; x.lineTo(px, py); } x.stroke(); }
  return ctex(c); }
function turfTex() { const [c, x] = cv(512, 512); const r = rng(9);
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#3f9a3a' : '#4aa844'; x.fillRect(0, i * 64, 512, 64); }   // Mähstreifen
  for (let i = 0; i < 30000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(20,70,20,0.25)' : 'rgba(150,220,120,0.18)'; x.fillRect(r() * 512, r() * 512, 1, 3); }
  return ctex(c); }
/** Fassaden-Kachel (ein Fensterfeld) für Hintergrund-Blöcke; lit = Nachtmaske */
function facadeTex(base, frame, seed, lit = false) { const [c, x] = cv(256, 256); const r = rng(seed);
  x.fillStyle = lit ? '#000' : base; x.fillRect(0, 0, 256, 256);
  if (!lit) for (let i = 0; i < 1800; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},0.05)`; x.fillRect(r() * 256, r() * 256, 2, 2); }
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const px = 22 + i * 128, py = 30 + j * 128;
    if (lit) { const on = r() < 0.38; x.fillStyle = on ? (r() < 0.5 ? '#ffd890' : '#ffe8b8') : '#000'; x.fillRect(px + 4, py + 4, 76, 62); continue; }
    x.fillStyle = frame; x.fillRect(px, py, 84, 70); const g = x.createLinearGradient(px, py, px + 84, py + 70); g.addColorStop(0, '#9ec8e8'); g.addColorStop(0.5, '#6e98c0'); g.addColorStop(1, '#b8d8f0');
    x.fillStyle = g; x.fillRect(px + 5, py + 5, 74, 60); x.fillStyle = frame; x.fillRect(px + 40, py + 5, 4, 60);
    if (r() < 0.3) { x.fillStyle = 'rgba(240,235,220,0.85)'; x.fillRect(px + 5, py + 5, 74, 16 + r() * 30); } }   // Rollos/Gardinen
  return ctex(c, 1, 1, !lit); }
function signTex(text, bg, fg, w = 1024, h = 200, font = 140) { const [c, x] = cv(w, h); x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.font = `bold ${font}px Poppins, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 6); const t = ctex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; }

// ---------- Bausteine ----------
const S = {};
function mats() {
  if (S.ok) return S; S.ok = true;
  S.asphalt = M({ map: asphaltTex(), roughness: 0.92 }); S.asphalt.map.repeat.set(48, 48);
  S.zone = pbrW('graniteP', 2.0, { color: 0xfff6ea }); S.band = pbrW('graniteP', 1.0, { color: 0x8a8680 });
  S.side = pbrW('pavers', 1.6, { color: 0xe4ddd2 }); S.curb = M({ color: 0xb8b4ac, roughness: 0.8 });
  S.turf = M({ map: turfTex(), roughness: 0.95 }); S.turf.map.repeat.set(3, 3);
  S.panels = [pbrW('stuccoW', 2.6, { color: 0xffffff }), pbrW('stuccoW', 2.6, { color: 0xf6d6a0 }), pbrW('plasterR', 2.6, { color: 0xbfe4d2 }), pbrW('stuccoW', 2.6, { color: 0xf4b49a }),
    pbrW('plasterG', 2.8, { color: 0xe8e8ec }), pbrW('brick', 1.6, { color: 0xffffff }), pbrW('stuccoW', 2.6, { color: 0xeeeae4 }), pbrW('plasterR', 2.6, { color: 0xb4cef0 }), pbrW('stuccoW', 2.6, { color: 0xf8e47a })];
  S.frame = M({ color: 0x3a3e44, roughness: 0.45, metalness: 0.3 }); S.white = M({ color: 0xf4f4f2, roughness: 0.5 });
  S.glass = new THREE.MeshPhysicalMaterial({ color: 0x6f9cc4, roughness: 0.05, metalness: 0.1, envMapIntensity: 1.6, clearcoat: 1 });
  S.glassLit = M({ color: 0xffe2b0, emissive: 0xffb050, emissiveIntensity: 0.35, roughness: 0.15 });
  S.shop = new THREE.MeshPhysicalMaterial({ color: 0x9cc4e0, roughness: 0.05, metalness: 0.0, envMapIntensity: 1.4, clearcoat: 1, emissive: 0xfff0d8, emissiveIntensity: 0.12 });
  S.roof = M({ color: 0x8a8a8e, roughness: 0.9 }); S.parapet = M({ color: 0xd8d8d4, roughness: 0.7 });
  S.metal = pbrW('metalP', 1.0, { color: 0x5a5e64, metal: 1, env: 1.0 }); S.dark = M({ color: 0x2a2c30, roughness: 0.6 });
  S.wood = pbrW('planksP', 1.4, { color: 0xe0c0a0 }); S.door = pbrW('darkWoodP', 1.2, { color: 0xb08060 });
  S.lamp = M({ color: 0xfff6e0, emissive: 0xffe0a0, emissiveIntensity: 0.6 });
  S.leaves = [0x5fae3a, 0x4c9a34, 0x78c04a, 0x58a83c].map(c => M({ color: c, flatShading: true, roughness: 0.75 })); S.bark = M({ color: 0x6a4a30, roughness: 0.9 });
  // Hintergrund-Blöcke: Fassadenkacheln + Nachtmasken
  const cols = [['#e8e2d8', '#5a5e64'], ['#d8c8b0', '#4a4440'], ['#c8d4dc', '#3a4048'], ['#f0d8c0', '#6a5a4a'], ['#b8b8bc', '#2a2c30'], ['#e0b8a8', '#5a4038'], ['#d4dcc8', '#4a5040']];
  S.bg = cols.map(([b, f], i) => { const m = M({ map: facadeTex(b, f, i + 3), roughness: 0.8, emissive: 0xffffff, emissiveMap: facadeTex(b, f, i + 3, true), emissiveIntensity: 0 }); return m; });
  S.nightMats = [...S.bg, S.glassLit, S.lamp];
  return S;
}
function slab(g, x0, x1, z0, z1, top, mat, th = 0.3) { const b = mesh(boxUV(x1 - x0, th, z1 - z0, 2), mat, (x0 + x1) / 2, top - th / 2, (z0 + z1) / 2); b.castShadow = false; g.add(b); return b; }

/** Moderner Block (Vorderseite +z lokal, Ursprung Mitte der Vorderkante am Boden) */
function block(o) {
  const s = mats(); const r = rng(o.seed || 1); const g = new THREE.Group();
  const { w, d = 10, floors = 4, fh = 3.1, gf = 3.6 } = o; const H = gf + (floors - 1) * fh;
  const pm = s.panels[(o.panel ?? o.seed) % s.panels.length];
  g.add(mesh(boxUV(w, H, d, 3), pm, 0, H / 2, -d / 2));
  // Erdgeschoss: Sockel, Ladenfront/Tür
  g.add(mesh(new THREE.BoxGeometry(w + 0.06, 0.45, d + 0.06), s.dark, 0, 0.225, -d / 2));
  if (o.shop) {
    const sw = Math.min(w - 1.6, o.shopW || w * 0.72), sx = o.shopX || 0;
    frameBars(g, sx, 1.75, sw, 2.6, 0.12);
    g.add(mesh(new THREE.BoxGeometry(sw + 0.02, 2.62, 0.02), s.shop, sx, 1.75, 0.05));
    for (let k = 1; k < 3; k++) g.add(mesh(new THREE.BoxGeometry(0.08, 2.6, 0.05), s.frame, sx - sw / 2 + k * sw / 3, 1.75, 0.1));
    if (o.shop.text) { const sg = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(sw, o.shop.text.length * 0.62 + 0.8), 0.62), new THREE.MeshStandardMaterial({ map: signTex(o.shop.text, o.shop.bg, o.shop.fg), roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 0.0 }));
      sg.position.set(sx, 3.38, 0.12); g.add(sg); g.add(mesh(new THREE.BoxGeometry(Math.min(sw, o.shop.text.length * 0.62 + 0.8) + 0.12, 0.74, 0.06), s.dark, sx, 3.38, 0.06)); }
    if (o.shop.awning) { const [c, x] = cv(256, 32); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#f4f0e6' : o.shop.awning; x.fillRect(i * 16, 0, 16, 32); }
      const aw = mesh(new THREE.BoxGeometry(sw + 0.4, 0.06, 1.3), M({ map: ctex(c), roughness: 0.8 }), sx, 2.95, 0.68); aw.rotation.x = 0.28; g.add(aw); }
  } else {
    const dx = o.doorX ?? (w / 2 - 1.6);
    frameBars(g, dx, 1.6, 1.25, 2.3, 0.1); g.add(mesh(new THREE.BoxGeometry(1.27, 2.32, 0.03), o.doorMat || s.door, dx, 1.6, 0.045));
    g.add(mesh(new THREE.BoxGeometry(1.8, 0.1, 1.0), s.white, dx, 2.95, 0.5));      // Vordach
    for (let k = 0; k < 2; k++) { const wx = -w / 2 + 1.8 + k * 2.6; if (Math.abs(wx - dx) < 2) continue; windowBox(g, wx, 1.85, 1.6, 1.5, r); }
  }
  // Obergeschosse: Fensterreihen + Balkone
  const cols = Math.max(2, Math.floor(w / (o.bay || 2.6)));
  for (let f = 1; f < floors; f++) { const y = gf + (f - 1) * fh + 1.45;
    for (let k = 0; k < cols; k++) { const wx = -w / 2 + (k + 0.5) * w / cols;
      if (o.style === 'band') windowBox(g, wx, y, w / cols - 0.35, 1.5, r, true); else windowBox(g, wx, y, o.winW || 1.3, 1.6, r);
      if (o.balcony && (k % 2 === (f % 2)) && k > 0 && k < cols - 1) balcony(g, wx, y - 1.3, Math.min(2.2, w / cols - 0.3), r); } }
  // Flachdach: Attika + Dachaufbauten
  g.add(mesh(new THREE.BoxGeometry(w + 0.2, 0.7, d + 0.2), s.parapet, 0, H + 0.2, -d / 2));
  g.add(mesh(new THREE.BoxGeometry(w - 0.3, 0.1, d - 0.3), s.roof, 0, H + 0.58, -d / 2));
  for (let k = 0; k < 2; k++) g.add(mesh(new THREE.BoxGeometry(1.2 + r(), 0.9, 1.0), s.parapet, (r() - 0.5) * (w - 3), H + 1.05, -d / 2 - 1 - r() * (d - 3)));
  if (r() < 0.6) { const dish = mesh(new THREE.SphereGeometry(0.45, 12, 8, 0, Math.PI * 2, 0, 1.1), s.white, (r() - 0.5) * (w - 2), H + 1.1, -1.4); dish.rotation.x = -1.1; g.add(dish); }
  g.userData.H = H; return g;
}
// Fenster flimmerfrei (9a): Rahmen aus 4 Leisten (-2..+10 cm), Glas zurückgesetzt (+1..+3 cm, also 7 cm hinter der Rahmenkante
// und 1 cm vor der Wand), Sprosse 4 cm vor dem Glas, Fensterbank deutlich davor. Nichts liegt in einer Ebene.
function frameBars(g, x, y, w, h, b = 0.08) { const s = mats(); const fz = 0.06, fd = 0.16;
  g.add(mesh(new THREE.BoxGeometry(w + 2 * b, b, fd), s.frame, x, y + h / 2 + b / 2, fz)); g.add(mesh(new THREE.BoxGeometry(w + 2 * b, b, fd), s.frame, x, y - h / 2 - b / 2, fz));
  g.add(mesh(new THREE.BoxGeometry(b, h, fd), s.frame, x - w / 2 - b / 2, y, fz)); g.add(mesh(new THREE.BoxGeometry(b, h, fd), s.frame, x + w / 2 + b / 2, y, fz)); }
function windowBox(g, x, y, w, h, r, band = false) { const s = mats();
  frameBars(g, x, y, w, h);
  g.add(mesh(new THREE.BoxGeometry(w + 0.02, h + 0.02, 0.02), r() < 0.14 ? s.glassLit : s.glass, x, y, 0.05));
  if (!band) g.add(mesh(new THREE.BoxGeometry(0.06, h, 0.04), s.frame, x, y, 0.1));
  g.add(mesh(new THREE.BoxGeometry(w + 0.36, 0.08, 0.34), s.white, x, y - h / 2 - 0.13, 0.17));   // Fensterbank (vorne 0,30, Rahmen vorne 0,10)
}
function balcony(g, x, y, w, r) { const s = mats();
  g.add(mesh(new THREE.BoxGeometry(w, 0.16, 1.2), s.white, x, y, 0.6));
  const rail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.9, 0.04), new THREE.MeshPhysicalMaterial({ color: 0xbcd8e8, roughness: 0.1, transparent: true, opacity: 0.45, envMapIntensity: 1.2 })); rail.position.set(x, y + 0.53, 1.18); g.add(rail);
  g.add(mesh(new THREE.BoxGeometry(w, 0.05, 0.08), s.metal, x, y + 1.0, 1.18));
  if (r() < 0.6) { g.add(mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.3, 8), M({ color: 0xb8643a }), x - w / 2 + 0.35, y + 0.23, 0.9)); g.add(mesh(new THREE.IcosahedronGeometry(0.28, 0), s.leaves[Math.floor(r() * 4)], x - w / 2 + 0.35, y + 0.55, 0.9)); }
}
function tree(g, x, z, y0 = 0, sc = 1, seed = 1) { const s = mats(); const r = rng(seed * 31 + 7);
  g.add(mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 16), s.dark, x, y0 + 0.03, z));     // Baumscheibe (Gitter)
  g.add(mesh(new THREE.CylinderGeometry(0.11 * sc, 0.16 * sc, 2.8 * sc, 7), s.bark, x, y0 + 1.4 * sc, z));
  for (let k = 0; k < 5; k++) { const m = mesh(new THREE.IcosahedronGeometry((0.9 + r() * 0.5) * sc, 1), s.leaves[k % 4], x + (r() - 0.5) * 1.3 * sc, y0 + (3.0 + r() * 1.3) * sc, z + (r() - 0.5) * 1.3 * sc); m.material = s.leaves[(k + seed) % 4]; g.add(m); } }
function lampPost(g, x, z, y0, ry = 0) { const s = mats(); const p = new THREE.Group(); p.position.set(x, y0, z); p.rotation.y = ry; g.add(p);
  p.add(mesh(new THREE.CylinderGeometry(0.07, 0.1, 5.2, 8), s.metal, 0, 2.6, 0)); p.add(mesh(new THREE.BoxGeometry(0.08, 0.08, 1.3), s.metal, 0, 5.15, 0.6));
  p.add(mesh(new THREE.BoxGeometry(0.34, 0.12, 0.7), s.metal, 0, 5.08, 1.15)); const l = mesh(new THREE.BoxGeometry(0.28, 0.04, 0.6), s.lamp, 0, 5.0, 1.15); p.add(l);
  return V(x, y0 + 4.8, z); }
function car(g, x, z, ry, color, y0 = 0) { const s = mats(); const c = new THREE.Group(); c.position.set(x, y0, z); c.rotation.y = ry; g.add(c); const pm = M({ color, roughness: 0.3, metalness: 0.4, envMapIntensity: 1.2 });
  c.add(mesh(new THREE.BoxGeometry(1.8, 0.7, 4.2), pm, 0, 0.62, 0)); c.add(mesh(new THREE.BoxGeometry(1.62, 0.62, 2.2), pm, 0, 1.28, -0.2));
  c.add(mesh(new THREE.BoxGeometry(1.64, 0.5, 2.0), s.glass, 0, 1.3, -0.2));
  [[-0.82, 1.35], [0.82, 1.35], [-0.82, -1.35], [0.82, -1.35]].forEach(([wx, wz]) => { const w = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14), s.dark, wx, 0.34, wz); w.rotation.z = Math.PI / 2; c.add(w); });
  c.add(mesh(new THREE.BoxGeometry(1.5, 0.14, 0.06), M({ color: 0xfff4d0, emissive: 0xffe8b0, emissiveIntensity: 0.3 }), 0, 0.75, 2.11)); c.add(mesh(new THREE.BoxGeometry(1.5, 0.14, 0.06), M({ color: 0xc02020, emissive: 0x801010, emissiveIntensity: 0.3 }), 0, 0.78, -2.11)); }
function bgBlock(g, x, z, w, d, h, mi) { const s = mats(); g.add(mesh(boxUV(w, h, d, 3.2), s.bg[mi % s.bg.length], x, h / 2, z)); g.add(mesh(new THREE.BoxGeometry(w + 0.4, 0.8, d + 0.4), s.parapet, x, h + 0.2, z)); }

// ---------- Stadt bauen ----------
export function buildTown(scene, W) {
  const s = mats(); const r = rng(2026); const t = new THREE.Group(); scene.add(t); W.townMats = s;
  // Grund: Asphalt
  const gr = mesh(new THREE.PlaneGeometry(480, 480), s.asphalt); gr.rotation.x = -Math.PI / 2; gr.castShadow = false; t.add(gr);
  // Fußgängerzone (Granit) mit dunklen Zierbändern, die nicht überlappen
  slab(t, ZONE.x0, ZONE.x1, ZONE.z0, ZONE.z1, PLAZA_Y, s.zone);
  // Rasterfugen aus dunklem Granit (alle 4 m) + Terrakotta-Ring um die Uhr
  for (let x = -16; x <= 14; x += 4) { const b = mesh(new THREE.BoxGeometry(0.16, 0.03, ZONE.z1 - ZONE.z0 - 0.4), s.band, x, PLAZA_Y + 0.005, (ZONE.z0 + ZONE.z1) / 2); b.castShadow = false; t.add(b); }
  // Querfugen als Stücke zwischen den Längsfugen (keine Überlappung, gleiche Höhe)
  const xs = [ZONE.x0 + 0.2]; for (let x = -16; x <= 14; x += 4) xs.push(x); xs.push(ZONE.x1 - 0.2);
  for (let z = -16; z <= 18; z += 4) for (let i = 0; i + 1 < xs.length; i++) { const x0 = xs[i] + (i ? 0.08 : 0), x1 = xs[i + 1] - (i + 2 < xs.length ? 0.08 : 0); if (x1 - x0 < 0.1) continue;
    const b = mesh(new THREE.BoxGeometry(x1 - x0, 0.03, 0.16), s.band, (x0 + x1) / 2, PLAZA_Y + 0.005, z); b.castShadow = false; t.add(b); }
  { const rg = new THREE.RingGeometry(2.7, 3.6, 64); rg.rotateX(-Math.PI / 2); const ring = mesh(rg, pbrW('graniteP', 0.8, { color: 0xd8865a }), 0, PLAZA_Y + 0.07, 0); ring.castShadow = false; t.add(ring);
    const rg2 = new THREE.RingGeometry(3.6, 3.75, 64); rg2.rotateX(-Math.PI / 2); const r2 = mesh(rg2, s.band, 0, PLAZA_Y + 0.07, 0); r2.castShadow = false; t.add(r2); }
  // Gehweg vor der Schule und am Bolzplatz
  slab(t, ZONE.x1, 17, -2.0, ZONE.z1, PLAZA_Y, s.side); slab(t, ZONE.x1, 16, -17.8, -2.0, PLAZA_Y - 0.06, s.side);

  // ===== Wahrzeichen: riesige Bahnhofsuhr =====
  { const u = new THREE.Group(); t.add(u);
    // runde Sitzbank + Pflanzring um den Sockel
    u.add(mesh(new THREE.CylinderGeometry(2.2, 2.25, 0.5, 40), s.parapet, 0, PLAZA_Y + 0.25, 0));
    u.add(mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.08, 40), s.wood, 0, PLAZA_Y + 0.54, 0));
    u.add(mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.12, 32), M({ color: 0x5a3e2a, roughness: 1 }), 0, PLAZA_Y + 0.62, 0));
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; u.add(mesh(new THREE.IcosahedronGeometry(0.32, 0), s.leaves[k % 4], Math.cos(a) * 1.15, PLAZA_Y + 0.85, Math.sin(a) * 1.15)); }
    u.add(mesh(new THREE.CylinderGeometry(0.28, 0.36, 7.4, 16), s.metal, 0, PLAZA_Y + 3.7, 0));
    u.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 16), s.metal, 0, PLAZA_Y + 7.4, 0));
    // Doppelseitige Uhr (Ø 2,6 m)
    const head = new THREE.Group(); head.position.y = PLAZA_Y + 8.9; head.userData.dynamic = true; u.add(head);
    const rim = mesh(new THREE.CylinderGeometry(1.42, 1.42, 0.5, 48), s.metal, 0, 0, 0); rim.rotation.x = Math.PI / 2; head.add(rim);
    const [c, x] = cv(512, 512); x.fillStyle = '#fbfbf8'; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill(); x.fillStyle = '#111';
    for (let i = 0; i < 60; i++) { x.save(); x.translate(256, 256); x.rotate(i / 60 * Math.PI * 2); i % 5 ? x.fillRect(-3, -236, 6, 18) : x.fillRect(-9, -236, 18, 60); x.restore(); }
    const face = ctex(c); W.clockHands = [];
    for (const sd of [1, -1]) {
      const f = new THREE.Mesh(new THREE.CircleGeometry(1.3, 48), M({ map: face, roughness: 0.4, emissive: 0xffffff, emissiveMap: face, emissiveIntensity: 0.05 })); f.position.z = sd * 0.255; if (sd < 0) f.rotation.y = Math.PI; head.add(f); s.nightMats.push(f.material);
      const mk = (len, wid, col, z) => { const p = new THREE.Group(); p.position.z = sd * z; const b = new THREE.Mesh(new THREE.BoxGeometry(wid, len, 0.02), M({ color: col, roughness: 0.4 })); b.position.y = len / 2 - 0.12; p.add(b); head.add(p); return p; };
      const hh = mk(0.75, 0.12, 0x111111, 0.275), mm = mk(1.1, 0.09, 0x111111, 0.295), ss = mk(1.05, 0.03, 0xd8201a, 0.315);
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.1, 16), M({ color: 0xd8201a })); dot.position.set(0, 0.92, 0.01); ss.add(dot);
      W.clockHands.push({ hh, mm, ss, sd });
    }
    W.updateFountain = (time) => { const sec = Math.floor(time) + 37; W.clockHands.forEach(({ hh, mm, ss, sd }) => { ss.rotation.z = -sd * (sec / 60) * Math.PI * 2; mm.rotation.z = -sd * ((54 + sec / 60) / 60) * Math.PI * 2; hh.rotation.z = -sd * ((7 + 54 / 60) / 12) * Math.PI * 2; }); };
    head.add(mesh(new THREE.BoxGeometry(0.5, 0.18, 0.5), s.metal, 0, 1.5, 0)); }

  // ===== Häuser um den Platz =====
  const addB = (o, x, z, ry) => { const b = block(o); b.position.set(x, 0, z); b.rotation.y = ry; t.add(b); return b; };
  // hinten (Front bei z = -18): Bäckerei in der Mitte
  addB({ w: 11, floors: 5, seed: 3, panel: 6, shop: { text: 'APOTHEKE', bg: '#1a8a4a', fg: '#ffffff' }, balcony: true }, -11.5, -18, 0);
  addB({ w: 9.5, floors: 4, seed: 40, panel: 1, shop: { text: 'BÄCKEREI', bg: '#7a4a24', fg: '#ffe8b0', awning: '#c8402e' }, shopW: 6.6 }, -1.2, -18, 0);
  addB({ w: 6, floors: 6, seed: 7, panel: 4, style: 'band', shop: { text: 'KIOSK', bg: '#2a4a8a', fg: '#ffd23a' } }, 6.95, -18, 0);
  addB({ w: 9, floors: 5, seed: 11, panel: 2, balcony: true, shop: { text: 'CAFÉ', bg: '#3a2a20', fg: '#f4e0c0', awning: '#2a6a5a' } }, 14.5, -18, 0);
  // links (Front bei x = -17): Tims Haus mit gelber Tür bei z = 2.2
  addB({ w: 8, floors: 5, seed: 13, panel: 3, shop: { text: 'BLUMEN', bg: '#e8f0e0', fg: '#3a7a3a', awning: '#5aa04a' } }, -17, -13.5, Math.PI / 2);
  addB({ w: 8, floors: 4, seed: 17, panel: 7, balcony: true, style: 'band' }, -17, -5.5, Math.PI / 2);
  addB({ w: 8, floors: 4, seed: 19, panel: 8, balcony: true, doorX: 2.0, doorMat: M({ color: 0xf2c43a, roughness: 0.5 }) }, -17, 4.2, Math.PI / 2);
  addB({ w: 7, floors: 5, seed: 23, panel: 0, shop: { text: 'EIS', bg: '#f0a0c0', fg: '#ffffff', awning: '#f080a8' } }, -17, 12, Math.PI / 2);
  // vorne (Front bei z = 19)
  addB({ w: 9, floors: 4, seed: 29, panel: 5, shop: { text: 'BUCHLADEN', bg: '#2a2a2a', fg: '#f2d23a' } }, -11.5, 19, Math.PI);
  addB({ w: 9, floors: 6, seed: 31, panel: 4, style: 'band', balcony: true }, -2.5, 19, Math.PI);
  addB({ w: 8, floors: 5, seed: 37, panel: 2, shop: { text: 'PIZZA', bg: '#c83a2a', fg: '#ffffff', awning: '#2a8a3a' } }, 6, 19, Math.PI);
  addB({ w: 6, floors: 4, seed: 41, panel: 1, balcony: true }, 13, 19, Math.PI);
  // rechts: Schule (Front bei x = 17, Tür bei z = 3.6) + Block dahinter
  { const sch = addB({ w: 11, d: 12, floors: 3, seed: 43, panel: 5, style: 'band', bay: 3.2, doorX: 0 }, 17, 3.6, -Math.PI / 2);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.9), new THREE.MeshStandardMaterial({ map: signTex('SCHULE', '#2a4a7a', '#ffffff', 1024, 200, 150), roughness: 0.5 })); sg.position.set(0, 3.25, 0.12); sch.add(sg);
    sch.add(mesh(new THREE.BoxGeometry(4.68, 0.98, 0.06), s.dark, 0, 3.25, 0.06));
    // Fahrradständer + Fahrräder vor der Schule
    for (let k = 0; k < 5; k++) { const bx = 15.9, bz = 8.4 + k * 0.7; t.add(mesh(new THREE.TorusGeometry(0.35, 0.03, 6, 16, Math.PI), s.metal, bx, PLAZA_Y, bz)); if (k % 2 === 0) { const bm = M({ color: [0x2a8ad0, 0xd02a6a, 0x3aa03a][k / 2 | 0] }); [-0.45, 0.45].forEach(o => { const w = mesh(new THREE.TorusGeometry(0.3, 0.035, 6, 18), s.dark, bx + o, PLAZA_Y + 0.32, bz + 0.18); w.rotation.y = Math.PI / 2; t.add(w); }); const fr = mesh(new THREE.BoxGeometry(0.9, 0.05, 0.05), bm, bx, PLAZA_Y + 0.55, bz + 0.18); t.add(fr); } } }
  addB({ w: 10, floors: 5, seed: 47, panel: 7, balcony: true }, 17, 14.4, -Math.PI / 2);

  // ===== Bolzplatz: Kunstrasen, Linien, Ballfangzaun, Flutlicht, Bäume =====
  { const P0 = { x0: 16, x1: 34, z0: -17.8, z1: -2.5 }; const zc = (P0.z0 + P0.z1) / 2, hz = (P0.z1 - P0.z0) / 2 - 0.4;
    slab(t, P0.x0, P0.x1, P0.z0, P0.z1, TURF_Y, s.turf, 0.2);
    const line = M({ color: 0xf6f6f6, roughness: 0.8 }); const L = (x, z, w, d) => { const l = mesh(new THREE.BoxGeometry(w, 0.02, d), line, x, TURF_Y + 0.02, z); l.castShadow = false; t.add(l); };
    L(25, zc + hz, 16.5, 0.1); L(25, zc - hz, 16.5, 0.1); L(16.8, zc, 0.1, 2 * hz); L(33.2, zc, 0.1, 2 * hz); L(25, zc, 0.1, 2 * hz);
    L(29.4, zc, 0.1, 7.0); L(31.3, zc + 3.5, 3.8, 0.1); L(31.3, zc - 3.5, 3.8, 0.1);     // Strafraum rechts
    L(20.6, zc, 0.1, 7.0); L(18.7, zc + 3.5, 3.8, 0.1); L(18.7, zc - 3.5, 3.8, 0.1);
    { const c = mesh(new THREE.TorusGeometry(2.2, 0.05, 4, 48), line, 25, TURF_Y + 0.02, zc); c.rotation.x = Math.PI / 2; c.castShadow = false; t.add(c); }
    // Tore (rechts: Handlungstor; links: zweites Tor)
    const goal = (gx, ry) => { const g = new THREE.Group(); g.position.set(gx, TURF_Y, zc); g.rotation.y = ry; t.add(g); const pm = M({ color: 0xf6f6f6, roughness: 0.4 });
      [-1.6, 1.6].forEach(x => g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.0, 10), pm, x, 1.0, 0))); const bar = mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.32, 10), pm, 0, 2.0, 0); bar.rotation.z = Math.PI / 2; g.add(bar);
      const [c, x] = cv(64, 64); x.fillStyle = '#000'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#fff'; x.lineWidth = 4; for (let i = 0; i <= 64; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 64); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(64, i); x.stroke(); }
      const nm = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, roughness: 0.8, side: THREE.DoubleSide, depthWrite: false, alphaMap: ctex(c, 10, 7, false) });
      const back = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), nm); back.position.set(0, 1.0, -1.0); g.add(back); const top = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.0), nm); top.rotation.x = Math.PI / 2; top.position.set(0, 2.0, -0.5); g.add(top);
      [-1.6, 1.6].forEach(x => { const sd = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.0), nm); sd.rotation.y = Math.PI / 2; sd.position.set(x, 1.0, -0.5); g.add(sd); }); return g; };
    W.goal = goal(GOAL.x, -Math.PI / 2); goal(18.4, Math.PI / 2);
    // Ballfangzaun (5 m) hinter dem Tor, niedriger Zaun an den Seiten
    const [fc, fx] = cv(64, 64); fx.fillStyle = '#000'; fx.fillRect(0, 0, 64, 64); fx.strokeStyle = '#fff'; fx.lineWidth = 3; for (let i = -64; i < 128; i += 16) { fx.beginPath(); fx.moveTo(i, 0); fx.lineTo(i + 64, 64); fx.stroke(); fx.beginPath(); fx.moveTo(i + 64, 0); fx.lineTo(i, 64); fx.stroke(); }
    const fenceM = (rx, ry) => new THREE.MeshStandardMaterial({ color: 0x2a6a3a, transparent: true, side: THREE.DoubleSide, depthWrite: false, alphaMap: ctex(fc, rx, ry, false), roughness: 0.6, metalness: 0.3 });
    const fence = (x0, z0, x1, z1, h) => { const len = Math.hypot(x1 - x0, z1 - z0); const f = new THREE.Mesh(new THREE.PlaneGeometry(len, h), fenceM(len / 0.6, h / 0.6)); f.position.set((x0 + x1) / 2, TURF_Y + h / 2, (z0 + z1) / 2); f.rotation.y = -Math.atan2(z1 - z0, x1 - x0); t.add(f);
      for (let k = 0; k <= Math.ceil(len / 3); k++) { const u = k / Math.ceil(len / 3); t.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, h, 8), M({ color: 0x2a5a32, metalness: 0.4, roughness: 0.5 }), x0 + (x1 - x0) * u, TURF_Y + h / 2, z0 + (z1 - z0) * u)); }
      t.add(mesh(new THREE.BoxGeometry(Math.abs(x1 - x0) + 0.08, 0.06, Math.abs(z1 - z0) + 0.08), M({ color: 0x2a5a32 }), (x0 + x1) / 2, TURF_Y + h, (z0 + z1) / 2)); };
    fence(33.8, -17.6, 33.8, -2.7, 5.0); fence(16.2, -17.6, 33.8, -17.6, 1.3); fence(16.4, -17.6, 16.4, -12.0, 1.3); fence(16.4, -8.3, 16.4, -2.7, 1.3); fence(16.2, -2.7, 33.8, -2.7, 1.3);
    // Flutlicht
    [[16.7, -17.3], [33.4, -17.3], [33.4, -3.0], [16.7, -3.0]].forEach(([x, z]) => { t.add(mesh(new THREE.CylinderGeometry(0.12, 0.18, 9, 8), s.metal, x, 4.5, z)); const hd = mesh(new THREE.BoxGeometry(1.4, 0.8, 0.3), s.metal, x, 9.1, z); hd.lookAt(25, 0, zc); t.add(hd); });
    // Spielerbank + Sporttasche
    t.add(mesh(new THREE.BoxGeometry(3.0, 0.08, 0.5), s.wood, 25, TURF_Y + 0.48, -17.0)); [-1.3, 1.3].forEach(o => t.add(mesh(new THREE.BoxGeometry(0.08, 0.46, 0.45), s.metal, 25 + o, TURF_Y + 0.23, -17.0)));
    t.add(mesh(new THREE.BoxGeometry(0.7, 0.32, 0.32), M({ color: 0x2a4ad0, roughness: 0.6 }), 23.6, TURF_Y + 0.16, -16.4));
    // Bäume hinter dem Zaun
    for (let k = 0; k < 6; k++) tree(t, 36.2, -17 + k * 3.2, 0, 1.15, 70 + k);
    for (let k = 0; k < 4; k++) tree(t, 20 + k * 4.5, -21.2, 0, 1.05, 80 + k);
  }

  // ===== Straßen, Gehwege und zweite/dritte Reihe =====
  // Gehweg-Ringe um die Blöcke (Oberkante 0.1, nicht überlappend mit der Zone)
  slab(t, -30, ZONE.x1, -30, ZONE.z0, PLAZA_Y - 0.04, s.side); slab(t, -30, ZONE.x0, ZONE.z0, 30, PLAZA_Y - 0.04, s.side); slab(t, ZONE.x0, 17, ZONE.z1, 30, PLAZA_Y - 0.04, s.side);
  slab(t, 17, 30, -2.0, 30, PLAZA_Y - 0.08, s.side);
  // Seitenstraße rechts vom Kiosk (Blick in die Tiefe) – Asphaltstreifen über dem Gehweg
  // Ringstraße außen + parkende Autos
  const carC = [0xd8d8dc, 0x2a2a30, 0xc83a2a, 0x2a5aa8, 0xf2f2f2, 0x6a6e74, 0x3a7a5a, 0xe8c03a];
  for (let k = 0; k < 9; k++) car(t, -26 + k * 6.2, -32.0, Math.PI / 2, carC[k % 8]);
  for (let k = 0; k < 8; k++) car(t, -32.0, -24 + k * 6.5, 0, carC[(k + 3) % 8]);
  for (let k = 0; k < 8; k++) car(t, -22 + k * 6.4, 32.0, -Math.PI / 2, carC[(k + 5) % 8]);
  for (let k = 0; k < 5; k++) car(t, 37.8, 4 + k * 6.0, Math.PI, carC[(k + 1) % 8]);
  // Mittellinien
  const dash = M({ color: 0xf2f2f2, roughness: 0.7 });
  for (let k = -12; k < 12; k++) { t.add(mesh(new THREE.BoxGeometry(2.0, 0.02, 0.15), dash, k * 4, 0.02, -34.5)); t.add(mesh(new THREE.BoxGeometry(2.0, 0.02, 0.15), dash, k * 4, 0.02, 34.5)); t.add(mesh(new THREE.BoxGeometry(0.15, 0.02, 2.0), dash, -34.5, 0.02, k * 4)); }
  // Zweite Reihe (hinter Straßen): echte Blöcke mit Fenstern
  for (let k = 0; k < 6; k++) addB({ w: 10, floors: 6 + (k % 3), seed: 100 + k, panel: k + 2, balcony: k % 2 === 0, style: k % 3 === 1 ? 'band' : undefined }, -28 + k * 11.5, -38, 0);
  for (let k = 0; k < 6; k++) addB({ w: 10, floors: 5 + (k % 3), seed: 120 + k, panel: k + 4, balcony: k % 2 === 1 }, -38, -26 + k * 11, Math.PI / 2);
  for (let k = 0; k < 6; k++) addB({ w: 10, floors: 5 + (k % 2), seed: 140 + k, panel: k + 1, style: k % 2 ? 'band' : undefined, balcony: true }, -28 + k * 11.5, 38, Math.PI);
  for (let k = 0; k < 5; k++) addB({ w: 10, floors: 6 + (k % 2), seed: 160 + k, panel: k + 3, balcony: true }, 42, -22 + k * 11.5, -Math.PI / 2);
  // Dritte Reihe + Skyline (Fassadenkacheln, verschwinden im Dunst)
  const ring = (R0, R1, n, hMin, hMax, seed) => { const rr = rng(seed); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + rr() * 0.12; const R = R0 + rr() * (R1 - R0);
    const x = Math.cos(a) * R, z = Math.sin(a) * R; const w = 12 + rr() * 14, d = 12 + rr() * 10, h = hMin + rr() * (hMax - hMin); const b = mesh(boxUV(w, h, d, 3.2), s.bg[i % s.bg.length], x, h / 2, z); b.rotation.y = -a + Math.PI / 2 + (rr() - 0.5) * 0.2; t.add(b);
    const p = mesh(new THREE.BoxGeometry(w + 0.4, 0.8, d + 0.4), s.parapet, x, h + 0.2, z); p.rotation.y = b.rotation.y; t.add(p); } };
  ring(58, 72, 34, 14, 28, 7); ring(85, 110, 40, 20, 46, 8); ring(130, 175, 46, 35, 90, 9);
  // Fernsehturm am Horizont
  { const x = -95, z = -150; t.add(mesh(new THREE.CylinderGeometry(2.2, 5.5, 150, 16), s.parapet, x, 75, z)); t.add(mesh(new THREE.SphereGeometry(9, 24, 16), M({ color: 0xb8bcc4, metalness: 0.6, roughness: 0.3, envMapIntensity: 1.2 }), x, 120, z)); t.add(mesh(new THREE.CylinderGeometry(0.5, 1.2, 40, 8), M({ color: 0xd84a3a }), x, 170, z)); }
  // Bäume entlang der Straßen
  for (let k = 0; k < 8; k++) { tree(t, -26 + k * 6.2 + 3.1, -29.0, PLAZA_Y - 0.04, 1.0, 200 + k); tree(t, -22 + k * 6.4 + 3.2, 29.0, PLAZA_Y - 0.04, 1.0, 220 + k); tree(t, -29.0, -24 + k * 6.5 + 3.2, PLAZA_Y - 0.04, 1.0, 240 + k); }

  // ===== Möblierung in der Fußgängerzone =====
  [[-11, 7.5], [11, 9.5], [-12, -9.5], [10.5, -9.5], [-6.5, 15.5], [5.5, 15.5], [-6, -15.5]].forEach(([x, z], i) => tree(t, x, z, PLAZA_Y, 1.0, 3 + i));
  W.lamps = [[-7.5, 2.5], [7.5, 1.5], [-3.5, -11.5], [10.5, -4.5], [-12, 11], [12.5, 12], [-14, -3]].map(([x, z], i) => lampPost(t, x, z, PLAZA_Y, i * 1.3));
  const bench = (x, z, ry) => { const b = new THREE.Group(); b.position.set(x, PLAZA_Y, z); b.rotation.y = ry; t.add(b); b.add(mesh(new THREE.BoxGeometry(2.0, 0.42, 0.55), s.parapet, 0, 0.21, 0)); b.add(mesh(new THREE.BoxGeometry(2.0, 0.06, 0.6), s.wood, 0, 0.45, 0)); };
  bench(-4.6, 11.5, Math.PI); bench(10.8, 6.5, -Math.PI / 2); bench(-9.6, -2.0, Math.PI / 2); bench(3.5, -11.8, 0);
  // Mülleimer, Litfaßsäule, Bushaltestelle-Schild, Hochbeete
  [[3.0, 9.8], [-9.0, 4.8], [9.2, -2.6], [-2.4, -14.6]].forEach(([x, z]) => { t.add(mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.9, 12), M({ color: 0xe8862a, roughness: 0.5 }), x, PLAZA_Y + 0.45, z)); t.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 12), s.dark, x, PLAZA_Y + 0.93, z)); });
  { const x = 11.8, z = 13.6; t.add(mesh(new THREE.CylinderGeometry(0.75, 0.75, 3.0, 20), M({ map: (() => { const [c, g] = cv(512, 256); const cols = ['#e83a3a', '#3a8ae8', '#f2d23a', '#3ac06a', '#f2f2f2']; for (let i = 0; i < 6; i++) { g.fillStyle = cols[i % 5]; g.fillRect(i * 86, 0, 86, 256); g.fillStyle = '#222'; g.font = 'bold 40px Poppins'; g.fillText(['KINO', 'ZIRKUS', 'FEST', 'KONZERT', 'MARKT', 'SALE'][i], i * 86 + 4, 140); } return ctex(c); })(), roughness: 0.7 }), x, PLAZA_Y + 1.5, z)); t.add(mesh(new THREE.CylinderGeometry(0.85, 0.8, 0.35, 20), s.dark, x, PLAZA_Y + 3.15, z)); }
  [[-5.0, -6.5], [5.6, -7.6], [-8.8, 9.6]].forEach(([x, z], k) => { t.add(mesh(new THREE.BoxGeometry(2.6, 0.55, 1.0), s.parapet, x, PLAZA_Y + 0.275, z)); for (let q = 0; q < 8; q++) t.add(mesh(new THREE.IcosahedronGeometry(0.2, 0), q % 3 ? s.leaves[q % 4] : M({ color: [0xd84a5a, 0xf2c14e, 0xa07ad8][(q + k) % 3], flatShading: true }), x - 1.1 + q * 0.31, PLAZA_Y + 0.7 + (q % 2) * 0.1, z + ((q * 7) % 3 - 1) * 0.25)); });
  // Schild „5 SEKUNDEN!“
  { const sg = new THREE.Group(); sg.position.set(-3.4, PLAZA_Y, 4.4); sg.rotation.y = 0.35; t.add(sg);
    sg.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.3, 8), s.metal, 0, 1.15, 0));
    const [c, x] = cv(512, 512); x.fillStyle = '#d8242a'; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(256, 256, 200, 0, 7); x.fill();
    x.strokeStyle = '#1a1a1a'; x.lineWidth = 18; x.beginPath(); x.arc(256, 210, 92, 0, 7); x.stroke(); x.fillStyle = '#1a1a1a'; x.fillRect(238, 92, 36, 30); x.lineWidth = 14; x.lineCap = 'round'; x.beginPath(); x.moveTo(256, 210); x.lineTo(256, 150); x.moveTo(256, 210); x.lineTo(300, 230); x.stroke();
    x.font = 'bold 96px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('5 SEK!', 256, 370);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.55, 40), M({ map: ctex(c), roughness: 0.5 })); disc.position.set(0, 2.15, 0.045); sg.add(disc);
    const back = mesh(new THREE.CylinderGeometry(0.57, 0.57, 0.05, 40), s.metal, 0, 2.15, 0); back.rotation.x = Math.PI / 2; sg.add(back); }
  return t;
}
