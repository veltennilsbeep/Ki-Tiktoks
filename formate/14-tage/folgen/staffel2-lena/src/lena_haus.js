// Lenas Elternhaus für den Tag-Nacht-Übergang im langen Video (Nils 24.12.: „ein Haus extra für Lena, schön, detailliert, gleicher Stil wie das Daniel-Haus“).
// Eigenes Haus, nicht Mamas Haus aus Staffel 1: giebelständig zur Straße, Salbei-Putz mit weißen Faschen, Holzverkleidung im Giebel,
// Erker unten links, überdachte Veranda mit Bank, Blumenkästen, Lenas Zimmer oben (rosa Gardinen, Lichterkette, Poster, nachts lila Gaming-Licht),
// Dachgaube, Solarpanels, Schornstein, Dachrinnen, Fallrohre; Carport mit Papas Kombi und Lenas mintfarbenem Hollandrad (Korb); Vorgarten mit
// Rasen, Trittplatten, Kiesstreifen, Hecke, Hortensien, Apfelbaum mit Schaukel, Briefkasten, Mülltonnen, Brösel auf dem Torpfosten.
// Nachbarhäuser links/rechts, zweite Häuserreihe dahinter, Straße mit Laternen und parkenden Autos, Häuserring + Hügel am Horizont.
import * as THREE from 'three';
import { T, M, box, cyl, sphere, rng, gable } from './tex.js';
import { tree, paving, asphalt } from './friseur.js';
import { auto } from './autos.js';
import { makeFahrrad } from './limo_rad.js';
import { makeCat } from './lena.js';
export const LHX = 0;
const glassM = () => new THREE.MeshPhysicalMaterial({ color: 0x9ab8cc, roughness: 0.04, metalness: 0.3, transparent: true, opacity: 0.5, envMapIntensity: 1.3 });
const glowM = (col = 0xffc070) => new THREE.MeshStandardMaterial({ color: 0x3a3428, emissive: col, emissiveIntensity: 0 });
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function shadows(g) { g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return g; }

// ---------- Fenster (Rahmen, Sprossen, Bank, Gardine, Nachtlicht, optional Läden/Blumenkasten) ----------
function fenster(o) { const { w = 1.1, h = 1.35, glow, white, stone, r } = o; const q = new THREE.Group();
  q.add(box(w, h, 0.02, glow, 0, 0, -0.06));
  const cur = M({ color: o.gardine ?? [0xf4ece0, 0xe8d8c8, 0xdfe6ea][Math.floor(r() * 3)], roughness: 0.95 });
  q.add(box(w * 0.3, h * 0.95, 0.02, cur, -w * 0.33, 0, -0.035)); q.add(box(w * 0.3, h * 0.95, 0.02, cur, w * 0.33, 0, -0.035));
  q.add(box(w, h, 0.01, o.glass, 0, 0, -0.012));
  for (const sy of [-1, 1]) q.add(box(w + 0.18, 0.09, 0.12, white, 0, sy * (h / 2 + 0.045), 0));
  for (const sx of [-1, 1]) q.add(box(0.09, h + 0.18, 0.12, white, sx * (w / 2 + 0.045), 0, 0));
  q.add(box(0.05, h, 0.06, white, 0, 0, -0.01)); if (o.kreuz !== false) q.add(box(w, 0.05, 0.06, white, 0, h * 0.18, -0.01));
  q.add(box(w + 0.32, 0.06, 0.24, stone, 0, -h / 2 - 0.1, 0.09));
  if (o.laden) for (const sx of [-1, 1]) { const lm = M({ color: o.laden, roughness: 0.6 }); q.add(box(w * 0.5, h + 0.06, 0.04, lm, sx * (w * 0.75 + 0.1), 0, 0.03));
    for (let i = 0; i < 8; i++) q.add(box(w * 0.44, 0.02, 0.02, M({ color: new THREE.Color(o.laden).multiplyScalar(0.75) }), sx * (w * 0.75 + 0.1), -h / 2 + 0.12 + i * (h - 0.24) / 7, 0.06)); }
  if (o.kasten) { q.add(box(w * 0.92, 0.2, 0.22, M({ map: T.planks(0x8a5a32, 1, 1, 4), roughness: 0.8 }), 0, -h / 2 - 0.26, 0.2));
    for (let i = 0; i < 9; i++) { q.add(sphere(0.06 + r() * 0.025, M({ color: [0xe84a6a, 0xf4f4f0, 0xd84a9a, 0xf0c02a][i % 4], roughness: 0.7 }), -w * 0.42 + i * w * 0.105, -h / 2 - 0.1, 0.22 + (r() - 0.5) * 0.06, 8));
      q.add(sphere(0.05, M({ color: 0x3a7a2a }), -w * 0.4 + i * w * 0.1, -h / 2 - 0.15, 0.27, 6)); } }
  return q; }

// ---------- Nachbarhaus (wie bei Daniel: traufständig, einfacher) ----------
function nachbar(o, A) { const r = rng(o.seed || 1); const g = new THREE.Group(); const W = o.w || 9, D = o.d || 8, F = 2, FH = 2.9, H = F * FH + 0.4;
  const wall = M({ map: T.plaster(o.col, 2), roughness: 0.92 }), stone = M({ map: T.stone(0x8a847a, 2), roughness: 0.9 }), white = M({ color: 0xf6f4ee, roughness: 0.5 }), glass = glassM();
  const glow = glowM(); A.glows.push(glow);
  g.add(box(W, H, D, wall, 0, H / 2, -D / 2)); g.add(box(W + 0.06, 0.55, D + 0.06, stone, 0, 0.27, -D / 2)); g.add(box(W + 0.04, 0.12, 0.06, white, 0, FH + 0.3, 0.02));
  const nx = Math.max(3, Math.round(W / 2.3)); const xs = [...Array(nx)].map((_, i) => -W / 2 + W * (i + 0.5) / nx);
  for (let f = 0; f < F; f++) xs.forEach((x, i) => { if (f === 0 && o.tuer !== false && i === Math.floor(nx / 2)) return; const q = fenster({ glow, white, stone, glass, r, laden: f > 0 ? o.laden : null, kasten: f > 0 && r() < 0.4 }); q.position.set(x, f * FH + 1.65, 0.06); g.add(q); });
  if (o.tuer !== false) { const tx = xs[Math.floor(nx / 2)]; g.add(box(1.2, 2.3, 0.08, M({ color: o.tuerCol || 0x2a4a6a, roughness: 0.5 }), tx, 1.6, 0.02)); g.add(box(0.45, 0.8, 0.02, glass, tx, 2.05, 0.07));
    for (let i = 0; i < 3; i++) g.add(box(1.8 - i * 0.2, 0.15, 0.9 - i * 0.24, stone, tx, 0.08 + i * 0.15, 0.48 - i * 0.12)); const vd = box(2.0, 0.1, 1.1, M({ map: T.roof(0x5a5a62, 2, 1) }), tx, 3.1, 0.5); vd.rotation.x = 0.12; g.add(vd); }
  const RH = W * 0.4, sl = Math.hypot(W / 2 + 0.5, RH), ang = Math.atan2(RH, W / 2 + 0.5), roofM = M({ map: T.roof(o.dach, 4, 3), roughness: 0.8 });
  for (const sx of [-1, 1]) { const p = box(sl, 0.14, D + 0.8, roofM, sx * (W / 2 + 0.5) / 2, H + RH / 2, -D / 2); p.rotation.z = -sx * ang; g.add(p); }
  const gb = gable(W, RH, D - 0.1, wall); gb.position.set(0, H, -D / 2); g.add(gb); g.add(box(0.2, 0.18, D + 0.9, M({ color: 0x5a3a2a }), 0, H + RH + 0.05, -D / 2));
  const metal = M({ color: 0x9aa0a6, metalness: 0.7, roughness: 0.35 }); for (const sx of [-1, 1]) { const gr = cyl(0.08, 0.08, D + 0.8, metal, sx * (W / 2 + 0.45), H - 0.05, -D / 2, 10); gr.rotation.x = Math.PI / 2; g.add(gr); }
  g.add(cyl(0.05, 0.05, H, metal, -W / 2 - 0.38, H / 2, 0.15, 8));
  const sch = box(0.65, 1.8, 0.65, M({ map: T.bricks(0x9a4a32, 1, 2) }), W * 0.22, H + RH * 0.6, -D * 0.55); g.add(sch);
  return shadows(g); }

// ---------- Lenas Haus ----------
function lenasHaus(A) { const r = rng(1212); const g = new THREE.Group();
  const W = 8.2, D = 10, FH = 2.85, H = 2 * FH + 0.35, RH = 4.3;   // giebelständig: Giebel zeigt nach vorne (+z)
  const putz = M({ map: T.plaster(0xc9d6c0, 2), roughness: 0.92 }), stone = M({ map: T.stone(0x8c8a84, 2), roughness: 0.9 }), white = M({ color: 0xf7f5ef, roughness: 0.45 });
  const holz = M({ color: 0xebe5d9, roughness: 0.78 }), roofM = M({ map: T.roof(0x3e4148, 4, 4), roughness: 0.7 }), metal = M({ color: 0x8e949a, metalness: 0.75, roughness: 0.3 });
  const glass = glassM(); const warm = glowM(0xffc278), lenaGlow = glowM(0xb070ff); A.glows.push(warm); A.lenaGlows.push(lenaGlow);
  // Baukörper, Sockel, Gesims, Eckfaschen
  g.add(box(W, H, D, putz, 0, H / 2, -D / 2)); g.add(box(W + 0.08, 0.6, D + 0.08, stone, 0, 0.3, -D / 2));
  g.add(box(W + 0.06, 0.14, 0.08, white, 0, FH + 0.3, 0.03)); for (const sx of [-1, 1]) g.add(box(0.16, H, 0.1, white, sx * (W / 2 - 0.06), H / 2, 0.04));
  // Giebel vorne mit senkrechter Holzverkleidung (Boden-Deckel-Schalung) + Giebeldreieck hinten
  const gv = gable(W, RH, 0.12, holz); gv.position.set(0, H, 0.0); g.add(gv);
  for (let i = -8; i <= 8; i++) { const x = i * 0.46; const hh = RH * (1 - Math.abs(x) / (W / 2)); if (hh <= 0.1) continue; g.add(box(0.06, hh - 0.05, 0.05, M({ color: 0xdcd6ca, roughness: 0.8 }), x, H + (hh - 0.05) / 2, 0.14)); }
  const gh = gable(W, RH, 0.12, putz); gh.position.set(0, H, -D + 0.12); g.add(gh);
  g.add(box(W, 0.16, D, putz, 0, H - 0.08, -D / 2));
  // Satteldach (First läuft nach hinten), Überstand, Ortgang-Bretter, First, Dachrinnen, Fallrohre
  const sl = Math.hypot(W / 2 + 0.55, RH + 0.3), ang = Math.atan2(RH + 0.3, W / 2 + 0.55);
  for (const sx of [-1, 1]) { const p = box(sl, 0.16, D + 1.1, roofM, sx * (W / 2 + 0.55) / 2, H + (RH - 0.3) / 2, -D / 2 + 0.15); p.rotation.z = -sx * ang; g.add(p);
    const ob = box(sl + 0.05, 0.26, 0.07, white, sx * (W / 2 + 0.55) / 2, H + (RH - 0.3) / 2 - 0.07, 0.72); ob.rotation.z = -sx * ang; g.add(ob);
    const gr = cyl(0.085, 0.085, D + 1.1, metal, sx * (W / 2 + 0.55), H - 0.25, -D / 2 + 0.15, 12); gr.rotation.x = Math.PI / 2; g.add(gr);
    g.add(cyl(0.055, 0.055, H - 0.3, metal, sx * (W / 2 + 0.5), (H - 0.3) / 2, 0.45, 10)); g.add(box(0.28, 0.06, 0.24, metal, sx * (W / 2 + 0.5), 0.12, 0.55));
    for (let k = 0; k < 4; k++) g.add(box(0.1, 0.04, 0.12, metal, sx * (W / 2 + 0.5), 0.8 + k * 1.4, 0.38)); }
  g.add(box(0.26, 0.22, D + 1.2, M({ color: 0x2c2e33 }), 0, H + RH + 0.02, -D / 2 + 0.15));
  // Solarpanels auf der rechten Dachfläche (von vorne schräg sichtbar)
  { const pm = new THREE.MeshPhysicalMaterial({ color: 0x1a2a48, roughness: 0.15, metalness: 0.6, clearcoat: 1 }); const pg = new THREE.Group(); pg.position.set((W / 2 + 0.55) / 2, H + (RH - 0.3) / 2 + 0.12, -D / 2 - 1); pg.rotation.z = -ang; g.add(pg);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { pg.add(box(1.4, 0.04, 1.0, pm, -1.5 + i * 1.5, 0, -1.6 + j * 1.08)); pg.add(box(1.44, 0.03, 0.03, metal, -1.5 + i * 1.5, 0.02, -1.6 + j * 1.08 + 0.5)); } }
  // Schornstein (Klinker) mit Abdeckung + Haube
  { const s = new THREE.Group(); s.position.set(-1.6, H + RH * 0.55, -D * 0.62); g.add(s); s.add(box(0.72, 2.4, 0.72, M({ map: T.bricks(0x8e3e2a, 1, 2) }), 0, 0.7, 0)); s.add(box(0.88, 0.12, 0.88, stone, 0, 1.96, 0)); s.add(cyl(0.12, 0.12, 0.3, metal, 0, 2.15, 0, 10)); s.add(box(0.4, 0.04, 0.4, metal, 0, 2.32, 0)); }
  // --- Erdgeschoss: Erker links, Haustür + Veranda rechts ---
  // Erker (Vorbau mit drei Fenstern und Kupfer-Pultdach)
  { const e = new THREE.Group(); e.position.set(-2.1, 0, 0); g.add(e); e.add(box(2.8, 2.45, 0.9, putz, 0, 1.22, 0.45)); e.add(box(2.88, 0.6, 0.98, stone, 0, 0.3, 0.45));
    const ef = fenster({ w: 1.55, h: 1.3, glow: warm, white, stone, glass, r, gardine: 0xf2e8d8 }); ef.position.set(0, 1.55, 0.99); e.add(ef);
    for (const sx of [-1, 1]) { const sf = fenster({ w: 0.5, h: 1.3, glow: warm, white, stone, glass, r, kreuz: false, gardine: 0xf2e8d8 }); sf.rotation.y = sx * Math.PI / 2; sf.position.set(sx * 1.49, 1.55, 0.45); e.add(sf); }
    const pd = box(3.1, 0.1, 1.25, M({ color: 0x5a9a86, metalness: 0.55, roughness: 0.4 }), 0, 2.62, 0.55); pd.rotation.x = 0.25; e.add(pd);
    // Lena-Pflanze im Erkerfenster (Monstera) – von außen hinter Glas
    e.add(cyl(0.14, 0.11, 0.24, M({ color: 0xd88a5a }), 0.5, 1.02, 0.78, 12)); for (let i = 0; i < 6; i++) e.add(sphere(0.12, M({ color: 0x2e7a3a }), 0.5 + (r() - 0.5) * 0.3, 1.25 + r() * 0.25, 0.78, 8)); }
  // Haustür mit Seitenlicht, Oberlicht, Griffstange, Klingelplatte, Hausnummer, Lampe
  const tx = 2.0; { const t = new THREE.Group(); t.position.set(tx, 0, 0.02); g.add(t);
    t.add(box(1.1, 2.3, 0.08, M({ color: 0x8a2e3a, roughness: 0.5 }), -0.1, 1.75, 0)); for (let i = 0; i < 3; i++) t.add(box(0.14, 0.5, 0.02, glass, -0.1 - 0.32 + i * 0.32, 2.2, 0.05));
    t.add(box(0.04, 0.9, 0.06, M({ color: 0xc8ccd2, metalness: 0.95, roughness: 0.2 }), 0.3, 1.65, 0.08)); t.add(box(0.36, 2.3, 0.02, glass, 0.68, 1.75, 0.0)); t.add(box(1.6, 0.3, 0.02, glass, 0.08, 3.08, 0));
    for (const x of [-0.72, 0.5, 0.9]) t.add(box(0.09, 2.62, 0.12, white, x, 1.82, 0.02)); t.add(box(1.72, 0.1, 0.12, white, 0.09, 2.95, 0.02)); t.add(box(1.72, 0.1, 0.12, white, 0.09, 3.28, 0.02));
    t.add(box(0.12, 0.3, 0.03, M({ color: 0xc8ccd2, metalness: 0.9, roughness: 0.25 }), -0.86, 1.65, 0.07)); for (let i = 0; i < 3; i++) t.add(box(0.03, 0.03, 0.02, M({ color: 0x222222 }), -0.86, 1.56 + i * 0.07, 0.09));
    const nt = canvasTex(128, 128, (x) => { x.fillStyle = '#f7f5ef'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#2c2e33'; x.font = 'bold 88px Poppins'; x.textAlign = 'center'; x.fillText('12', 64, 98); });
    const np = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), M({ map: nt })); np.position.set(-1.05, 2.55, 0.08); t.add(np);
    const lamp = new THREE.MeshStandardMaterial({ color: 0xfff0c8, emissive: 0xffc060, emissiveIntensity: 0.15 }); A.lamps.push(lamp); t.add(cyl(0.1, 0.12, 0.3, lamp, 1.15, 2.35, 0.14, 12)); t.add(box(0.28, 0.05, 0.28, M({ color: 0x1a1a1a }), 1.15, 2.53, 0.14)); t.add(box(0.06, 0.3, 0.08, M({ color: 0x1a1a1a }), 1.15, 2.45, 0.04)); }
  // Veranda: Holzdeck, zwei Pfosten, Pultdach, Geländer, Bank mit Kissen, Fußmatte, Laterne, Kürbis-freie Blumentöpfe
  { const v = new THREE.Group(); v.position.set(tx + 0.1, 0, 0); g.add(v); const deck = M({ map: T.planks(0xa87a52, 3, 1, 8), roughness: 0.7 });
    v.add(box(3.6, 0.36, 2.0, deck, 0, 0.18, 1.0)); for (let i = 0; i < 2; i++) v.add(box(1.4, 0.18, 0.4, stone, -0.2, 0.09 + i * 0.0, 2.2 + i * 0.4 - 0.0));
    v.add(box(1.4, 0.18, 0.4, stone, -0.2, 0.09, 2.2)); v.add(box(1.4, 0.09, 0.4, stone, -0.2, 0.05, 2.6));
    for (const x of [-1.7, 1.7]) v.add(box(0.16, 2.7, 0.16, white, x, 1.7, 1.9));
    const pdach = box(3.9, 0.12, 2.3, roofM, 0, 3.15, 1.05); pdach.rotation.x = 0.16; v.add(pdach); v.add(box(3.9, 0.2, 0.08, white, 0, 2.96, 2.2));
    for (const x of [1.15]) { v.add(box(1.0, 0.07, 0.06, white, x + 0.05, 1.25, 1.9)); v.add(box(1.0, 0.06, 0.06, white, x + 0.05, 0.42, 1.9)); for (let i = 0; i < 6; i++) v.add(box(0.04, 0.8, 0.04, white, x - 0.38 + i * 0.16, 0.83, 1.9)); }
    const bank = new THREE.Group(); bank.position.set(1.0, 0.36, 0.45); v.add(bank); const bm = M({ map: T.planks(0x7a5236, 2, 1, 3), roughness: 0.7 });
    bank.add(box(1.3, 0.06, 0.45, bm, 0, 0.42, 0)); bank.add(box(1.3, 0.45, 0.05, bm, 0, 0.7, -0.2)); for (const sx of [-0.6, 0.6]) bank.add(box(0.06, 0.42, 0.42, bm, sx, 0.21, 0));
    bank.add(box(0.4, 0.34, 0.12, M({ color: 0xe8a0b8, roughness: 0.95 }, ), -0.3, 0.64, -0.12, 0.05)); bank.add(box(0.4, 0.34, 0.12, M({ color: 0xa8c8d8, roughness: 0.95 }), 0.25, 0.64, -0.12, 0.05));
    v.add(box(0.9, 0.02, 0.55, M({ color: 0x6a4a32, roughness: 1 }), -0.2, 0.37, 0.6));
    const mt = canvasTex(256, 128, (x) => { x.fillStyle = '#6a4a32'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#e8d8b0'; x.font = 'bold 52px Poppins'; x.textAlign = 'center'; x.fillText('HALLO', 128, 82); });
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.5), M({ map: mt, roughness: 1 })); mat.rotation.x = -Math.PI / 2; mat.position.set(-0.2, 0.385, 0.6); v.add(mat);
    for (const [x, c] of [[-1.45, 0xd88ab0], [1.5, 0xf4f4f0]]) { v.add(cyl(0.16, 0.12, 0.32, M({ color: 0xc86a3a, roughness: 0.8 }), x, 0.52, 1.7, 12)); for (let i = 0; i < 7; i++) v.add(sphere(0.09, M({ color: i % 2 ? c : 0x3a7a2a, roughness: 0.8 }), x + (r() - 0.5) * 0.22, 0.75 + r() * 0.15, 1.7 + (r() - 0.5) * 0.22, 8)); } }
  // Fenster OG links: Elternschlafzimmer (Läden), daneben Bad (klein, Milchglas)
  { const f1 = fenster({ w: 1.15, h: 1.35, glow: warm, white, stone, glass, r, laden: 0x51707a, kasten: true }); f1.position.set(-2.3, FH + 1.6, 0.06); g.add(f1);
    const milch = new THREE.MeshPhysicalMaterial({ color: 0xc8d4da, roughness: 0.5, transparent: true, opacity: 0.62 }); const f2 = fenster({ w: 0.6, h: 0.9, glow: warm, white, stone, glass: milch, r, kreuz: false }); f2.position.set(-0.55, FH + 1.85, 0.06); g.add(f2); }
  // LENAS ZIMMER: großes Fenster OG rechts – rosa Gardinen, Lichterkette, „Midnight Cats“-Poster, nachts lila Gaming-Licht
  { const L = new THREE.Group(); L.position.set(1.85, FH + 1.6, 0.1); g.add(L); const w = 1.7, h = 1.45;
    L.add(box(w, h, 0.02, lenaGlow, 0, 0, -0.08));
    const pt = canvasTex(256, 360, (x) => { const gr = x.createLinearGradient(0, 0, 0, 360); gr.addColorStop(0, '#2a1a5a'); gr.addColorStop(1, '#7a3ab8'); x.fillStyle = gr; x.fillRect(0, 0, 256, 360); x.fillStyle = '#f4e8ff'; x.beginPath(); x.arc(128, 130, 70, 0, Math.PI * 2); x.fill(); x.fillStyle = '#2a1a5a'; x.beginPath(); x.arc(160, 110, 64, 0, Math.PI * 2); x.fill(); x.fillStyle = '#ff7ac0'; x.font = 'bold 46px Poppins'; x.textAlign = 'center'; x.fillText('MIDNIGHT', 128, 275); x.fillStyle = '#fff'; x.font = 'bold 40px Poppins'; x.fillText('CATS', 128, 320); });
    const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.6), new THREE.MeshStandardMaterial({ map: pt, emissive: 0xffffff, emissiveMap: pt, emissiveIntensity: 0.15 })); poster.position.set(0.15, 0.05, -0.06); L.add(poster); A.poster = poster.material;
    const cur = M({ color: 0xf2a8c4, roughness: 0.95 }); L.add(box(w * 0.24, h * 0.96, 0.03, cur, -w * 0.38, 0, -0.035)); L.add(box(w * 0.24, h * 0.96, 0.03, cur, w * 0.38, 0, -0.035));
    for (let i = 0; i < 5; i++) L.add(box(w * 0.24 - 0.02, 0.02, 0.035, M({ color: 0xe890b0 }), (i % 2 ? 1 : -1) * w * 0.38, -h * 0.4 + Math.floor(i / 2) * h * 0.4, -0.03));
    // Lichterkette im Bogen oben am Fenster (eigene Lämpchen, nachts warm)
    const bulb = new THREE.MeshStandardMaterial({ color: 0xfff4d0, emissive: 0xffd890, emissiveIntensity: 0.4 }); A.lichterkette.push(bulb);
    for (let i = 0; i <= 14; i++) { const u = i / 14; const x = -w * 0.46 + u * w * 0.92; const y = h * 0.42 - Math.sin(u * Math.PI) * 0.12 - (i % 2) * 0.015; L.add(sphere(0.022, bulb, x, y, -0.02, 8)); }
    L.add(box(w, h, 0.01, glass, 0, 0, -0.012));
    for (const sy of [-1, 1]) L.add(box(w + 0.2, 0.1, 0.13, white, 0, sy * (h / 2 + 0.05), 0)); for (const sx of [-1, 0, 1]) L.add(box(sx ? 0.1 : 0.06, h + 0.2, sx ? 0.13 : 0.07, white, sx * (w / 2 + 0.05), 0, 0));
    // französischer Balkon mit Geländer (schwarzes Metall)
    const gm = M({ color: 0x222428, metalness: 0.6, roughness: 0.4 }); L.add(box(w + 0.3, 0.05, 0.05, gm, 0, -h / 2 + 0.75, 0.16)); L.add(box(w + 0.3, 0.05, 0.05, gm, 0, -h / 2 + 0.04, 0.16));
    for (let i = 0; i <= 12; i++) L.add(box(0.025, 0.72, 0.025, gm, -w / 2 - 0.1 + i * (w + 0.2) / 12, -h / 2 + 0.4, 0.16));
    L.add(box(w + 0.36, 0.07, 0.3, stone, 0, -h / 2 - 0.08, 0.12));
    // Fensterbank innen: kleiner Kaktus + Brösels Kuschelkissen
    L.add(cyl(0.05, 0.04, 0.08, M({ color: 0xf4f4f0 }), -0.5, -h / 2 + 0.06, -0.05, 10)); L.add(cyl(0.035, 0.04, 0.12, M({ color: 0x4a8a4a }), -0.5, -h / 2 + 0.16, -0.05, 8)); }
  // Giebelfenster (Dachboden, rund)
  { const q = new THREE.Group(); q.position.set(0, H + RH * 0.42, 0.18); g.add(q); const rr = 0.42; const disc = new THREE.Mesh(new THREE.CircleGeometry(rr, 32), warm); disc.position.z = -0.02; q.add(disc);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(rr, 32), glass); q.add(gl); const ring = new THREE.Mesh(new THREE.TorusGeometry(rr + 0.04, 0.06, 10, 40), white); q.add(ring); q.add(box(0.05, rr * 2, 0.04, white, 0, 0, 0.01)); q.add(box(rr * 2, 0.05, 0.04, white, 0, 0, 0.01)); }
  // Außenleuchte am Giebel + Wandleuchte am Erker (Nachtlicht), Satellitenschüssel hinten seitlich, Hausnummer schon an der Tür
  { const s = new THREE.Group(); s.position.set(W / 2 - 0.5, H - 0.6, -2.2); g.add(s); const dish = new THREE.Mesh(new THREE.SphereGeometry(0.33, 16, 8, 0, Math.PI * 2, 0, 0.9), M({ color: 0xe8e8e8, side: THREE.DoubleSide })); dish.rotation.set(Math.PI / 2 - 0.3, 0, -0.6); dish.position.set(0.45, 0, 0); s.add(dish); s.add(box(0.5, 0.04, 0.04, metal, 0.25, 0, 0)); }
  g.userData.tuerX = tx; return shadows(g); }

function zaun(len, col = 0xf2f0ea) { const g = new THREE.Group(); const wm = M({ color: col, roughness: 0.6 }); const n = Math.round(len / 0.15);
  for (let i = 0; i < n; i++) { const x = -len / 2 + (i + 0.5) * len / n; g.add(box(0.08, 0.85, 0.03, wm, x, 0.45, 0)); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.09, 4), wm); tip.rotation.y = Math.PI / 4; tip.position.set(x, 0.92, 0); tip.scale.set(1, 1, 0.4); g.add(tip); }
  for (const y of [0.25, 0.68]) g.add(box(len, 0.07, 0.035, wm, 0, y, -0.035)); return shadows(g); }
function busch(r, s = 1, col = 0x3c7a2a, bl = null) { const g = new THREE.Group(); const lm = M({ map: T.leaves(col), roughness: 0.85 });
  for (let i = 0; i < 6; i++) g.add(sphere((0.33 + r() * 0.2) * s, lm, (r() - 0.5) * 0.7 * s, (0.3 + r() * 0.28) * s, (r() - 0.5) * 0.45 * s, 10));
  if (bl) for (let i = 0; i < 9; i++) { const a = r() * Math.PI * 2; g.add(sphere(0.11 * s, M({ color: bl, roughness: 0.8 }), Math.cos(a) * 0.42 * s, (0.45 + r() * 0.3) * s, Math.sin(a) * 0.3 * s + 0.12 * s, 8)); }
  return shadows(g); }
function tonne(col) { const g = new THREE.Group(); g.add(box(0.6, 1.0, 0.7, M({ color: col, roughness: 0.6 }), 0, 0.5, 0, 0.04)); g.add(box(0.64, 0.06, 0.74, M({ color: col, roughness: 0.5 }), 0, 1.03, 0, 0.02)); for (const sx of [-0.22, 0.22]) { const w = cyl(0.08, 0.08, 0.05, M({ color: 0x111111 }), sx, 0.08, -0.36, 10); w.rotation.z = Math.PI / 2; g.add(w); } return shadows(g); }
function laterne() { const g = new THREE.Group(); const m = M({ color: 0x2a3036, roughness: 0.4, metalness: 0.5 }); g.add(cyl(0.07, 0.1, 4.2, m, 0, 2.1, 0, 10)); const kopf = new THREE.MeshStandardMaterial({ color: 0xfff4d8, emissive: 0xffd080, emissiveIntensity: 0.1 }); g.add(box(0.5, 0.18, 0.3, m, 0, 4.25, 0.3)); g.add(box(0.4, 0.06, 0.24, kopf, 0, 4.15, 0.3)); g.userData.kopf = kopf; return shadows(g); }
function apfelbaum(r) { const g = new THREE.Group(); g.add(cyl(0.13, 0.19, 2.2, M({ map: T.bark(0x6a4a30, 1, 2) }), 0, 1.1, 0, 12)); const ast = cyl(0.07, 0.09, 1.4, M({ map: T.bark(0x6a4a30, 1, 1) }), 0.45, 2.2, 0, 8); ast.rotation.z = -0.9; g.add(ast);
  const lm = M({ map: T.leaves(0x4a8a34), roughness: 0.85 }); for (let i = 0; i < 9; i++) g.add(sphere(0.75 + r() * 0.35, lm, (r() - 0.5) * 1.8, 2.8 + r() * 0.9, (r() - 0.5) * 1.4, 12));
  for (let i = 0; i < 16; i++) { const a = r() * Math.PI * 2; g.add(sphere(0.07, M({ color: 0xd83a2a, roughness: 0.5 }), Math.cos(a) * 1.15, 2.5 + r() * 1.1, Math.sin(a) * 0.9 + 0.3, 8)); }
  // Schaukel am Ast (Brett + zwei Seile)
  const seil = M({ color: 0xd8c8a0, roughness: 0.9 }); for (const dz of [-0.22, 0.22]) g.add(cyl(0.012, 0.012, 1.55, seil, 0.95, 1.55, dz, 6)); g.add(box(0.3, 0.04, 0.55, M({ map: T.planks(0x8a5a32, 1, 1, 2) }), 0.95, 0.78, 0));
  return shadows(g); }

// ---------- ganze Straße mit Lenas Haus in der Mitte ----------
export function buildLenaHaus(E) {
  const root = new THREE.Group(); root.position.set(LHX, 0, 0); E.scene.add(root); const r = rng(77); const A = { glows: [], lenaGlows: [], lamps: [], lichterkette: [] }; const add = (o) => { root.add(o); return o; };
  const ground = (w, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; add(m); return m; };
  // Straße (z 9 … 16), Gehwege, Bordsteine, Mittellinie, Gullys
  ground(220, 7, M({ map: asphalt(), roughness: 0.9 }), 0, 0.0, 12.5); for (let i = -24; i < 24; i++) add(box(1.8, 0.01, 0.12, M({ color: 0xf4f4f0 }), i * 4.5, 0.012, 12.5));
  for (const z of [7.75, 17.3]) ground(220, 2.6, M({ map: paving(), roughness: 0.85 }), 0, 0.12, z); for (const z of [9.05, 15.95]) add(box(220, 0.14, 0.2, M({ color: 0xa8a49a }), 0, 0.06, z));
  for (const x of [-9, 6, 21]) add(box(0.5, 0.02, 0.35, M({ color: 0x2a2a2a, metalness: 0.5 }), x, 0.01, 9.4));
  // Lenas Grundstück (Mitte)
  const LH = lenasHaus(A); LH.position.set(0, 0, -1.5); add(LH); A.haus = LH; const tx = LH.userData.tuerX + 0.1;
  ground(13, 8.0, M({ map: T.grass(0x62aa3e, 7), roughness: 0.95 }), 0.6, 0.012, 2.6);
  // Trittplatten zur Veranda, Kiesstreifen am Haus
  for (let i = 0; i < 6; i++) { const p = box(0.9, 0.05, 0.6, M({ map: T.stone(0xbab2a4, 1), roughness: 0.9 }), tx - 0.2 + (r() - 0.5) * 0.1, 0.035, 1.9 + i * 0.75); p.rotation.y = (r() - 0.5) * 0.15; add(p); }
  ground(4.2, 0.5, M({ map: T.gravel(0xa8a298, 2) }), -2.1, 0.02, -0.3);
  // Hortensien vor dem Erker, Buchsbaumkugeln an der Veranda, Lavendelbeet
  for (let i = 0; i < 4; i++) { const b = busch(r, 0.85, 0x3a7a34, [0xd890c8, 0x9ab0e8, 0xe8a8d0, 0xa0b8f0][i]); b.position.set(-3.3 + i * 0.85, 0, 0.35); add(b); }
  for (const x of [tx - 1.5, tx + 1.3]) { add(sphere(0.32, M({ map: T.leaves(0x2e6a26), roughness: 0.85 }), x, 0.34, 2.9, 14)); add(cyl(0.2, 0.16, 0.2, M({ color: 0x8a8a84 }), x, 0.1, 2.9, 12)); }
  { const lb = new THREE.Group(); lb.position.set(-2.0, 0, 4.4); add(lb); lb.add(box(3.2, 0.12, 0.7, M({ color: 0x4a3222, roughness: 1 }), 0, 0.06, 0)); for (let i = 0; i < 60; i++) { const x = (r() - 0.5) * 3.0, z = (r() - 0.5) * 0.55, h = 0.25 + r() * 0.15; lb.add(cyl(0.01, 0.01, h, M({ color: 0x6a8a5a }), x, 0.12 + h / 2, z, 4)); lb.add(cyl(0.022, 0.016, 0.1, M({ color: 0x8a6ad0, roughness: 0.8 }), x, 0.12 + h, z, 6)); } }
  // Apfelbaum mit Schaukel links im Vorgarten
  const ab = apfelbaum(r); ab.position.set(-4.6, 0, 3.4); ab.rotation.y = 0.4; add(ab);
  // weißer Staketenzaun mit Tor, Torpfosten (Brösel sitzt drauf), Briefkasten
  const zl = 13; const zA = zaun(5.3); zA.position.set(-3.55, 0.02, 6.5); add(zA); const zB = zaun(4.6); zB.position.set(tx + 2.9, 0.02, 6.5); add(zB);
  const tor = zaun(1.1); tor.position.set(tx - 0.1, 0.02, 6.55); tor.rotation.y = -0.35; add(tor);
  for (const sx of [-0.75, 0.75]) { add(box(0.22, 1.15, 0.22, M({ color: 0xf2f0ea, roughness: 0.6 }), tx - 0.2 + sx, 0.6, 6.5)); add(box(0.28, 0.06, 0.28, M({ color: 0xe4e0d8 }), tx - 0.2 + sx, 1.2, 6.5)); }
  { const bk = new THREE.Group(); bk.position.set(tx - 1.35, 0, 6.3); add(bk); bk.add(cyl(0.04, 0.04, 1.0, M({ color: 0x2a2a2e }), 0, 0.5, 0, 8)); bk.add(box(0.42, 0.32, 0.28, M({ color: 0x2c2e33, roughness: 0.35, metalness: 0.4 }), 0, 1.12, 0, 0.04));
    const nt = canvasTex(256, 64, (x) => { x.fillStyle = '#f7f5ef'; x.fillRect(0, 0, 256, 64); x.fillStyle = '#2c2e33'; x.font = 'bold 34px Poppins'; x.textAlign = 'center'; x.fillText('LENA · 12', 128, 44); });
    const np = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.075), M({ map: nt })); np.position.set(0, 1.18, 0.145); bk.add(np); }
  // Brösel sitzt auf dem rechten Torpfosten und schaut zur Straße
  { const cat = makeCat(); cat.position.set(tx - 0.2 + 0.75, 1.23, 6.5); cat.rotation.y = 0.35; cat.scale.setScalar(1.1); add(cat); A.cat = cat; shadows(cat); }
  // Carport rechts: Holzpfosten, Flachdach, Kombi, Lenas mintfarbenes Hollandrad, Mülltonnen
  { const cx = 6.4; const cp = new THREE.Group(); cp.position.set(cx, 0, -1.0); add(cp); const hm = M({ map: T.planks(0x9a6a42, 1, 2, 5), roughness: 0.7 });
    for (const [x, z] of [[-1.5, 0.4], [1.5, 0.4], [-1.5, -5.5], [1.5, -5.5]]) cp.add(box(0.16, 2.5, 0.16, hm, x, 1.25, z));
    cp.add(box(3.6, 0.22, 6.6, hm, 0, 2.6, -2.55)); cp.add(box(3.7, 0.06, 6.7, M({ color: 0x4a4c52 }), 0, 2.74, -2.55)); cp.add(box(3.4, 2.4, 0.1, M({ map: T.planks(0x8a5a36, 3, 2, 2) }), 0, 1.25, -5.6));
    ground(3.4, 8.0, M({ map: paving(), roughness: 0.85 }), cx, 0.016, 2.6);
    const car = auto(0x3a5a8a); car.rotation.y = -Math.PI / 2; car.position.set(cx - 0.3, 0.02, -2.6); add(car);
    const rad = makeFahrrad({}); rad.position.set(cx + 1.1, 0.02, 1.9); rad.rotation.y = -Math.PI / 2 + 0.25; add(rad); shadows(rad);
    for (const [c, i] of [[0x2a5a9a, 0], [0x7a5a3a, 1], [0x3a3a3e, 2], [0xe8c020, 3]]) { const tn = tonne(c); tn.position.set(cx + 1.55, 0.02, 4.9 - i * 0.72); tn.rotation.y = -Math.PI / 2; add(tn); } }
  // Hecke links als Grundstücksgrenze, Rasenkante
  add(box(0.7, 1.25, 8.0, M({ map: T.leaves(0x2e6a26), roughness: 0.9 }), -6.0, 0.62, 2.6));
  // Nachbarn links/rechts (eigene Vorgärten, Zäune, Bäume, Autos)
  const nb = [{ x: -14.5, col: 0xe2cdb0, dach: 0x8a3a2a, laden: 0x6a4a3a, tuerCol: 0x2a4a6a, w: 9, seed: 3 }, { x: 16.5, col: 0xd8dde4, dach: 0x5a5a62, laden: 0x3a4a6a, tuerCol: 0x8a2a2a, w: 9, seed: 9 }];
  for (const L of nb) { const h = nachbar(L, A); h.position.set(L.x, 0, -1.3); add(h); ground(L.w + 4, 8.0, M({ map: T.grass(0x5fa83a, 6), roughness: 0.95 }), L.x, 0.01, 2.6);
    const zz = zaun(L.w + 2.5, 0x8a5a32); zz.position.set(L.x, 0.02, 6.5); add(zz); for (let i = 0; i < 4; i++) { const b = busch(r, 0.9 + r() * 0.3); b.position.set(L.x - L.w / 2 + 0.8 + i * 2.4, 0, 0.5); add(b); }
    const t = tree(r, 4.5 + r()); t.scale.setScalar(0.8); t.position.set(L.x + (L.x < 0 ? 3.5 : -3.2), 0, 4.0); add(t);
    for (let i = 0; i < 5; i++) add(box(0.9, 0.05, 0.6, M({ map: T.stone(0xb8b0a2, 1) }), L.x, 0.03, 1.8 + i * 0.95)); }
  { const c2 = auto(0xf0f0ec); c2.rotation.y = -Math.PI / 2; c2.position.set(-9.6, 0.02, 2.6); add(c2); ground(3.0, 8.0, M({ map: paving() }), -9.6, 0.015, 2.6); }
  // Laternen + parkende Autos gegenüber, Straßenbäume auf der anderen Seite
  for (let i = -3; i <= 3; i++) { const l = laterne(); l.position.set(i * 14 + 3.6, 0.12, 8.7); add(l); A.lamps.push(l.userData.kopf); }
  for (const [x, c] of [[-20, 0x2a6ad0], [-4, 0x8a8a90], [12, 0xd8342a], [27, 0x3a8a3a]]) { const a = auto(c); a.position.set(x, 0, 14.9); a.rotation.y = Math.PI; add(a); }
  for (let i = -5; i <= 5; i++) { const t = tree(r, 5 + r() * 1.5); t.position.set(i * 9 + 4, 0.12, 18.2); add(t); }
  // zweite Häuserreihe dahinter + Bäume dazwischen
  for (let i = -4; i <= 4; i++) { const h = nachbar({ col: [0xe8d8c0, 0xd8c8b8, 0xc8d0d8, 0xe0d0c8][(i + 8) % 4], dach: [0x8a3a2a, 0x5a5a62, 0xa8442e][(i + 9) % 3], w: 8 + r() * 2, seed: 40 + i, tuer: false }, A); h.position.set(i * 12 + 6, 0, -19 - r() * 3); h.rotation.y = (r() - 0.5) * 0.1; add(h); }
  for (let i = 0; i < 18; i++) { const t = tree(r, 5 + r() * 2.5); t.position.set(-50 + i * 6 + r() * 2, 0, -12.5 - r() * 3); add(t); }
  // Ferne: Wiese, Häuserring, bewaldete Hügel (kein „Ende der Welt“)
  ground(500, 500, M({ map: T.grass(0x6aae4a, 70) }), 0, -0.03, 0);
  const fc = [0xf0d8a8, 0xd8b8a0, 0xc8d8e0, 0xe8c8c0, 0xd0e0c0];
  for (let i = 0; i < 50; i++) { const a = i / 50 * Math.PI * 2; const R = 72 + r() * 14; const w = 9 + r() * 6, h = 8 + r() * 9; const b = box(w, h, 8, M({ color: fc[i % 5], roughness: 0.95 }), Math.cos(a) * R, h / 2, Math.sin(a) * R); b.rotation.y = -a; b.castShadow = false; add(b);
    const rf = gable(w + 0.4, 3, 8.4, M({ map: T.roof(0x8a3a2a, 3, 2) })); rf.position.set(b.position.x, h, b.position.z); rf.rotation.y = -a + Math.PI / 2; add(rf); }
  for (let i = 0; i < 80; i++) { const a = i / 80 * Math.PI * 2; const R = 98 + r() * 12; const t = tree(r, 9 + r() * 5); t.scale.setScalar(1.6); t.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); add(t); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + 0.2; const hill = new THREE.Mesh(new THREE.SphereGeometry(40 + r() * 20, 20, 12), M({ map: T.grass(0x4a8a3a, 8), roughness: 1 })); hill.scale.y = 0.35; hill.position.set(Math.cos(a) * 170, -4, Math.sin(a) * 170); add(hill); }
  return { root, A };
}
