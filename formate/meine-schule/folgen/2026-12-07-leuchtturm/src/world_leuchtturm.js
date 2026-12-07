// Welt: „Meine Schule ist ein Leuchtturm. Mitten im Meer.“
// Felseninsel bei (0,0,0), Leuchtturm (Front/Tür nach +z), Steg nach Süden (+z) mit Fischerboot.
// Klassenzimmer = oberstes Stockwerk IM Turm (echte Fensteröffnungen, Blick aufs Meer), darüber Balkon (Galerie) + Lampenraum.
// Innenräume weit weg: Treppenhaus (x = 300), Schularchiv (x = 300, z = 60), Foto-Studio (x = -300).
import * as THREE from 'three';
import { createAvatar, pose } from './avatar.js';
import { T, M, mesh, box, boxUV, cyl, sphere, label, rng } from './tex.js';

export const S = 0.36, KID = 0.85;
export const R0 = 6.5, R1 = 5.6;                 // Turmradius unten / oben
export const FLOOR = 34.5, CEIL = 39.0;           // Klassenzimmer
export const GAL = 39.3;                          // Balkon-Boden (Oberkante)
export const LB = 41.5, LT = 45.0;                // Lampenraum Boden / Glas-Oberkante
export const LAMP_Y = 43.2;
export const PLAT = 2.0;                          // Felsplateau
export const JETTY = { x: 0, z0: 8.5, z1: 24, y: 1.25 };
export const BOAT = [2.6, 0, 18];
export const STAIR = [300, 0, 0];
export const ARCH = [300, 0, 60];
export const STUDIO = [-300, 0, 0];
export const WIN_A = [0.35, 1.25, 2.2, 3.15, 4.1, 5.2];   // Fenster-Winkel im Klassenzimmer (Bogenmaß, 0 = +z)
export const FINN_WIN = 1;                        // Index des Fensters, das Finn aufmacht (Winkel 1.25)

// Wellen (deterministisch aus Zeit t), amp: 0.15 ruhig, 0.7 Sturm
export function wave(x, z, t, amp) {
  return amp * (0.55 * Math.sin(0.21 * x + 0.9 * t) + 0.35 * Math.sin(0.17 * z - 1.1 * t + 0.6 * Math.sin(0.05 * x)) + 0.25 * Math.sin(0.43 * (x + z) + 1.7 * t) + 0.12 * Math.sin(0.9 * x - 0.7 * z + 2.3 * t));
}

function canvasTex(w, h, draw, srgb = true, rep = [1, 1]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; }
const glowTex = (c0 = '255,250,230', c1 = '255,200,120') => canvasTex(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, `rgba(${c0},1)`); g.addColorStop(0.25, `rgba(${c1},0.75)`); g.addColorStop(1, `rgba(${c1},0)`); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }, true);
const beamTex = () => canvasTex(64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,250,225,0.55)'); g.addColorStop(0.2, 'rgba(255,245,200,0.22)'); g.addColorStop(0.7, 'rgba(255,245,200,0.06)'); g.addColorStop(1, 'rgba(255,245,200,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, true);
// Tafel mit Mathe
const boardTex = () => canvasTex(1024, 512, (x, w, h) => { const r = rng(5); x.fillStyle = '#2f4a3c'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { const cx = r() * w, cy = r() * h, rr = 40 + r() * 120; const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, 'rgba(255,255,255,0.06)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); }
  x.fillStyle = 'rgba(245,245,235,0.92)'; x.font = 'bold 84px Poppins, sans-serif'; x.fillText('3x + 7 = 22', 80, 150); x.fillText('x = ?', 80, 290); x.font = 'bold 60px Poppins, sans-serif'; x.fillText('MATHE', 700, 110);
  x.strokeStyle = 'rgba(245,245,235,0.8)'; x.lineWidth = 6; x.beginPath(); x.moveTo(640, 200); x.lineTo(940, 200); x.lineTo(940, 420); x.closePath(); x.stroke(); }, true);
// Brillengläser: Spiegelung des Meeres mit Lichtern
const lensTex = () => canvasTex(256, 256, (x, w, h) => { const r = rng(9); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a1020'); g.addColorStop(0.45, '#14223a'); g.addColorStop(0.5, '#1c3050'); g.addColorStop(1, '#08101c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const px = r() * w, py = 120 + r() * 120, rr = 2 + r() * 5 * (py / 240); const gg = x.createRadialGradient(px, py, 0, px, py, rr * 3); gg.addColorStop(0, 'rgba(255,250,200,1)'); gg.addColorStop(0.3, 'rgba(255,220,120,0.8)'); gg.addColorStop(1, 'rgba(255,200,100,0)'); x.fillStyle = gg; x.fillRect(px - rr * 3, py - rr * 3, rr * 6, rr * 6); }
  x.fillStyle = 'rgba(255,255,255,0.25)'; x.beginPath(); x.ellipse(70, 60, 50, 18, -0.6, 0, 7); x.fill(); }, true);
// Bücherregal-Rücken
const booksTex = () => canvasTex(512, 256, (x, w, h) => { const r = rng(13); x.fillStyle = '#3a2a1c'; x.fillRect(0, 0, w, h); let px = 4; const cols = ['#7a2a22', '#2a4a6a', '#3a5a2a', '#8a6a2a', '#5a3a5a', '#6a6a5a', '#2a2a2a'];
  while (px < w - 10) { const bw = 10 + r() * 18, bh = 150 + r() * 90; x.fillStyle = cols[(r() * cols.length) | 0]; x.fillRect(px, h - bh, bw, bh); x.fillStyle = 'rgba(255,230,160,0.4)'; x.fillRect(px + 2, h - bh + 20, bw - 4, 4); px += bw + 2; } }, true);

export const CAST = {
  ich:    { skin: 0xf0c49a, face: 'smile', hair: { style: 'spiky', color: 0x5a3018 }, top: { type: 'hoodie', color: 0xf58a1a }, bottom: { type: 'jeans', color: 0x2f4a6a }, shoes: { color: 0xd8352a, sole: 0xf2f2f2 } },
  finn:   { skin: 0xf4d8c0, face: 'smile', hair: { style: 'fringe', color: 0xc87a3a }, top: { type: 'sweater', color: 0x3a8a5a, inner: 0xf2f2f2 }, bottom: { type: 'jeans', color: 0x3b4b6c }, shoes: { color: 0x2a2a2a, sole: 0xf2f2f2 }, glasses: 0x1a1a1a },
  jensen: { skin: 0xf0c8a8, face: 'smile', hair: { style: 'bun', color: 0x9a8a78 }, top: { type: 'sweater', color: 0x6a3a6a, inner: 0xf0e8dc }, bottom: { type: 'skirt', color: 0x2e3440 }, shoes: { color: 0x3a2a20, sole: 0x2a1a10 } },
  lars:   { skin: 0xf2d4b8, face: 'smile', hair: { style: 'fringe', color: 0xe0c070 }, top: { type: 'raincoat', color: 0xf2c21a }, bottom: { type: 'jeans', color: 0x2a3a52 }, shoes: { color: 0x1e1e1e, sole: 0x1e1e1e, boots: true } },
  vater:  { skin: 0xd8a882, face: 'smile', hair: { style: 'fringe', color: 0x4a3a2a }, top: { type: 'coat', color: 0x23324c }, bottom: { type: 'cargo', color: 0x3a3a36 }, shoes: { color: 0x1e1e1e, sole: 0x111111, boots: true } },
};
const KIDS = [
  { skin: 0x8a5a3a, hair: { style: 'curly', color: 0x1a1210 }, top: { type: 'tee', color: 0xd83a3a }, bottom: { type: 'jeans', color: 0x2a3a5a } },
  { skin: 0xf2d0b0, hair: { style: 'ponytail', color: 0xe0b860 }, top: { type: 'hoodie', color: 0x7a4fb0 }, bottom: { type: 'skirt', color: 0x4a6a9a } },
  { skin: 0xd9a273, hair: { style: 'fringe', color: 0x141010 }, top: { type: 'shirt', color: 0x4a88c8, tie: null }, bottom: { type: 'slacks', color: 0x3a3d44 } },
  { skin: 0xf4dccc, hair: { style: 'long', color: 0x8a3b1e }, top: { type: 'sweater', color: 0x2aa8a0 }, bottom: { type: 'jeans', color: 0x3b5b8c } },
];
KIDS.forEach((k, i) => { k.face = 'smile'; k.shoes = { color: [0x3a3a3a, 0xf2f2f2, 0x2a5a8a, 0xd8a020][i], sole: 0xeeeeee }; });
function avatar(spec, sc = 1) { const a = createAvatar(spec); a.scale.setScalar(sc); a.userData.sc = sc; return a; }

export function build(E) {
  const { scene, renderer } = E; const r = rng(41);
  const mats = {
    sea: M({ color: 0x1f5a78, roughness: 0.28, metalness: 0.15, flatShading: true, envMapIntensity: 0.8 }), seaFar: M({ color: 0x1f5a78, roughness: 0.35, metalness: 0.1 }),
    foam: M({ color: 0xf2f6f8, roughness: 0.8, transparent: true, opacity: 0.85 }),
    rock: M({ map: T.stone(0x6a6a66, 2), roughness: 0.95 }), rockD: M({ map: T.stone(0x4a4c4c, 2), roughness: 0.95 }), stone: M({ map: T.stone(0x9a968c, 3), roughness: 0.9 }),
    white: M({ map: T.plaster(0xf2eee6, 2), roughness: 0.8 }), red: M({ map: T.plaster(0xc8302a, 2), roughness: 0.75 }), plaster: M({ map: T.plaster(0xeae2d0, 2) }),
    wood: M({ map: T.planks(0x9a6a42, 1, 1, 5) }), woodDark: M({ map: T.planks(0x5a3a22, 1, 1, 7) }), floor: M({ map: T.planks(0xa07448, 3, 3, 3) }),
    metal: M({ color: 0x5a6068, metalness: 0.55, roughness: 0.45 }), iron: M({ color: 0x2a3a34, metalness: 0.4, roughness: 0.55 }), rust: M({ color: 0x7a4a2a, roughness: 0.8 }),
    dark: M({ color: 0x24201c }), glassDark: M({ color: 0x2a3440, roughness: 0.1, metalness: 0.3 }), glow: M({ color: 0xffe0a0, emissive: 0xffb050, emissiveIntensity: 1.1 }),
    glass: M({ color: 0xa8d0e8, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false }),
    lensOff: M({ color: 0xd8d0b8, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.85 }), lensOn: M({ color: 0xfff6d8, emissive: 0xffd890, emissiveIntensity: 3.2 }),
    lampOff: M({ color: 0xf0e8d0, roughness: 0.4, emissive: 0x000000 }), lampOn: M({ color: 0xfff4d0, emissive: 0xffe0a0, emissiveIntensity: 2.0 }),
    hullR: M({ color: 0xb8302a, roughness: 0.6 }), hullW: M({ color: 0xf0ece4, roughness: 0.6 }), hullB: M({ color: 0x2a4a6a, roughness: 0.6 }),
    chalk: M({ map: boardTex(), roughness: 0.9 }), desk: M({ map: T.planks(0xc89a62, 1, 1, 11) }), chairM: M({ color: 0x2a6aa8, roughness: 0.5 }),
    books: M({ map: booksTex() }), paperOld: M({ color: 0xe8dcc0, roughness: 0.9 }), cobweb: M({ color: 0xffffff, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }),
    rain: new THREE.MeshBasicMaterial({ color: 0xc8d8f0, transparent: true, opacity: 0.35, depthWrite: false }),
  };
  const world = new THREE.Group(); scene.add(world);

  // ---------- Meer ----------
  const SEA_N = 170, SEA_W = 340;
  const seaG = new THREE.PlaneGeometry(SEA_W, SEA_W, SEA_N, SEA_N); seaG.rotateX(-Math.PI / 2);
  const seaBase = Float32Array.from(seaG.attributes.position.array);
  const sea = mesh(seaG, mats.sea); sea.castShadow = false; sea.receiveShadow = true; world.add(sea);
  const seaFar = mesh(new THREE.RingGeometry(SEA_W * 0.45, 1400, 64, 1), mats.seaFar); seaFar.rotation.x = -Math.PI / 2; seaFar.position.y = -0.15; seaFar.castShadow = false; world.add(seaFar);
  const seaState = { t: -1, amp: -1, cx: 0, cz: 0 };
  function setSea(t, amp, cx = 0, cz = 0) { // Meeresfläche um (cx,cz) zentrieren (auf Rasterschritte gerundet, damit nichts schwimmt)
    const step = SEA_W / SEA_N; cx = Math.round(cx / step) * step; cz = Math.round(cz / step) * step;
    if (seaState.t === t && seaState.amp === amp && seaState.cx === cx && seaState.cz === cz) return; Object.assign(seaState, { t, amp, cx, cz });
    const p = seaG.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = seaBase[i * 3] + cx, z = seaBase[i * 3 + 2] + cz; const d = Math.hypot(x, z); const damp = d < 9 ? 0.2 : 1;
      p.setXYZ(i, x, wave(x, z, t, amp) * damp - (d < 7.5 ? 1.5 : 0), z); }
    p.needsUpdate = true; seaG.computeVertexNormals(); seaG.computeBoundingSphere(); }

  // ---------- Felsen + Plateau ----------
  world.add(cyl(9.5, 10.5, 2.6, mats.stone, 0, PLAT - 1.3, 0, 40));
  for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2 + r() * 0.15, d = 9.5 + r() * 4.5; const x = Math.sin(a) * d, z = Math.cos(a) * d;
    if (Math.abs(x) < 2.2 && z > 7) continue;                                    // Steg frei lassen
    const k = mesh(new THREE.DodecahedronGeometry(1.6 + r() * 2.2, 0), r() < 0.5 ? mats.rock : mats.rockD, x, -0.4 + r() * 1.4, z); k.rotation.set(r() * 3, r() * 3, r() * 3); k.scale.y = 0.7 + r() * 0.5; world.add(k); }
  for (let i = 0; i < 14; i++) { const a = r() * Math.PI * 2, d = 15 + r() * 30; const x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.abs(x) < 6 && z > 8 && z < 40) continue;
    const k = mesh(new THREE.DodecahedronGeometry(0.8 + r() * 1.6, 0), mats.rockD, x, -0.3, z); k.rotation.set(r() * 3, r() * 3, r() * 3); world.add(k); }
  // Schaum um die Felsen
  const foam = new THREE.Group(); world.add(foam);
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, d = 11 + r() * 3; const f = sphere(0.8 + r() * 1.2, mats.foam, Math.sin(a) * d, 0, Math.cos(a) * d, 10); f.scale.y = 0.12; f.castShadow = false; f.userData.ph = r() * 6; foam.add(f); }

  // ---------- Leuchtturm ----------
  const tower = new THREE.Group(); world.add(tower);
  const towerWins = [];
  { const H0 = PLAT, H1 = FLOOR; const bands = 6; const bh = (H1 - H0) / bands;
    for (let b = 0; b < bands; b++) { const y0 = H0 + b * bh, y1 = y0 + bh; const ra = R0 + (R1 - R0) * (b / bands), rb = R0 + (R1 - R0) * ((b + 1) / bands);
      tower.add(cyl(rb, ra, bh, b % 2 ? mats.red : mats.white, 0, (y0 + y1) / 2, 0, 40)); }
    // Fensterreihen (je Stockwerk eins, versetzt)
    for (let f = 0; f < 6; f++) { const y = H0 + 4.2 + f * 5.0; const rr = R0 + (R1 - R0) * ((y - H0) / (H1 - H0)); [0.3 + f * 0.9, 0.3 + f * 0.9 + Math.PI].forEach(a => {
      const w = box(1.0, 1.4, 0.12, mats.glassDark, Math.sin(a) * (rr - 0.02), y, Math.cos(a) * (rr - 0.02)); w.rotation.y = a; tower.add(w); towerWins.push(w);
      const fr = box(1.25, 0.14, 0.35, mats.white, Math.sin(a) * rr, y - 0.78, Math.cos(a) * rr); fr.rotation.y = a; tower.add(fr); }); }
    // Tür unten (Front +z)
    tower.add(box(1.8, 2.8, 0.3, mats.woodDark, 0, PLAT + 1.4, R0 + 0.02)); tower.add(box(2.3, 0.3, 0.5, mats.white, 0, PLAT + 3.0, R0 + 0.05));
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.75), M({ map: label('LEUCHTTURMSCHULE', { bg: '#f4f0e6', color: '#1f4a78', size: 120, w: 1400, h: 230 }) })); sg.position.set(0, PLAT + 3.75, R0 + 0.03); tower.add(sg);
  }
  // Klassenzimmer-Stockwerk: Wand aus Segmenten mit echten Fensteröffnungen
  const classWins = [];
  { const N = 32, th = 0.45; const pw = 2 * Math.PI * R1 / N + 0.06; const sill = FLOOR + 1.0, lint = FLOOR + 3.2;
    const isWin = (a) => WIN_A.findIndex(w => Math.abs(((a - w + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.11);
    for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * Math.PI * 2; const g = new THREE.Group(); g.rotation.y = a; tower.add(g); const wi = isWin(a);
      const piece = (y0, y1) => { g.add(boxUV(pw, y1 - y0, th, mats.white, 0, (y0 + y1) / 2, R1 - th / 2, 2)); g.add(boxUV(pw - 0.02, y1 - y0, 0.04, mats.plaster, 0, (y0 + y1) / 2, R1 - th - 0.02, 2)); };
      if (wi < 0) piece(FLOOR, CEIL); else { piece(FLOOR, sill); piece(lint, CEIL);
        // Fensterflügel (zwei Hälften, drehbar) + Rahmen
        const fr = new THREE.Group(); fr.position.set(0, 0, R1 - th / 2); g.add(fr);
        fr.add(box(pw, 0.1, th + 0.06, mats.white, 0, sill + 0.05, 0)); fr.add(box(pw, 0.1, th + 0.06, mats.white, 0, lint - 0.05, 0));
        const leaves = [-1, 1].map(s => { const hinge = new THREE.Group(); hinge.position.set(s * pw / 2, 0, -th / 2 + 0.05); fr.add(hinge);
          const lf = new THREE.Group(); lf.position.set(-s * pw / 4, 0, 0); hinge.add(lf);
          lf.add(box(pw / 2, 0.08, 0.08, mats.white, 0, sill + 0.12, 0)); lf.add(box(pw / 2, 0.08, 0.08, mats.white, 0, lint - 0.12, 0)); lf.add(box(0.08, lint - sill - 0.2, 0.08, mats.white, -s * (pw / 4 - 0.04) * -1, (sill + lint) / 2, 0));
          const gl = box(pw / 2 - 0.08, lint - sill - 0.26, 0.02, mats.glass, 0, (sill + lint) / 2, 0); lf.add(gl); return hinge; });
        classWins[wi] = { g, leaves, a }; } }
    // rote Abschlussbande + Gesims
    tower.add(cyl(R1 + 0.25, R1 + 0.05, 0.5, mats.red, 0, CEIL - 0.1, 0, 40));
    // Boden + Decke
    const fl = mesh(new THREE.CircleGeometry(R1 - 0.3, 40), mats.floor); fl.rotation.x = -Math.PI / 2; fl.position.y = FLOOR + 0.02; tower.add(fl);
    tower.add(cyl(R1, R1, 0.3, mats.white, 0, FLOOR - 0.15, 0, 40));
    const ce = mesh(new THREE.CircleGeometry(R1 - 0.3, 40), mats.plaster); ce.rotation.x = Math.PI / 2; ce.position.y = CEIL - 0.05; tower.add(ce);
  }
  // Balkon (Galerie) mit Geländer
  { tower.add(cyl(7.4, 7.0, 0.3, mats.iron, 0, GAL - 0.15, 0, 48));
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; tower.add(box(0.07, 1.1, 0.07, mats.iron, Math.sin(a) * 7.2, GAL + 0.55, Math.cos(a) * 7.2)); }
    [0.5, 1.1].forEach(y => { const t = mesh(new THREE.TorusGeometry(7.2, 0.05, 6, 80), mats.iron, 0, GAL + y, 0); t.rotation.x = Math.PI / 2; tower.add(t); });
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const k = box(0.12, 0.6, 1.2, mats.iron, Math.sin(a) * 6.5, GAL - 0.5, Math.cos(a) * 6.5); k.rotation.y = a; k.rotation.x = -0.6; tower.add(k); } }
  // Lampenraum: Sockel mit Tür, Glaszylinder, Kuppel
  const lampRoom = new THREE.Group(); tower.add(lampRoom);
  const LR = 3.3;
  { lampRoom.add(cyl(LR + 0.1, LR + 0.1, LB - GAL, mats.white, 0, (GAL + LB) / 2, 0, 36));
    lampRoom.add(cyl(LR + 0.35, LR + 0.35, 0.2, mats.iron, 0, LB, 0, 36));
    // Tür zum Lampenraum (Front +z) – rostig, Kette + Vorhängeschloss
    lampRoom.add(box(1.0, 1.9, 0.12, mats.iron, 0, GAL + 0.95, LR + 0.12)); lampRoom.add(box(1.2, 0.12, 0.2, mats.rust, 0, GAL + 1.95, LR + 0.14));
    [[-0.38, 0.6], [0.38, 1.4]].forEach(([x, y]) => lampRoom.add(box(0.12, 0.12, 0.08, mats.rust, x, GAL + y, LR + 0.2)));
    const chain = new THREE.Group(); chain.position.set(0.3, GAL + 1.05, LR + 0.22); lampRoom.add(chain);
    for (let i = 0; i < 9; i++) { const l = mesh(new THREE.TorusGeometry(0.06, 0.018, 6, 10), mats.rust, -0.3 + i * 0.075, Math.sin(i / 8 * Math.PI) * -0.12, 0); l.rotation.y = i % 2 ? Math.PI / 2 : 0; chain.add(l); }
    const lock = box(0.16, 0.2, 0.08, mats.rust, 0, -0.22, 0.03); chain.add(lock); const sh = mesh(new THREE.TorusGeometry(0.06, 0.018, 6, 10, Math.PI), mats.metal, 0, -0.12, 0.03); chain.add(sh);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.3), M({ map: label('BETRETEN VERBOTEN', { bg: '#e8d8a8', color: '#8a1a10', size: 70, w: 900, h: 300 }) })); sg.position.set(0, GAL + 1.6, LR + 0.19); lampRoom.add(sg);
    // Spinnweben in der Türecke
    const cw = new THREE.Mesh(new THREE.CircleGeometry(0.35, 3, 0, Math.PI / 2), mats.cobweb); cw.position.set(-0.5, GAL + 1.88, LR + 0.2); cw.rotation.z = Math.PI; lampRoom.add(cw);
    // Glas + Sprossen
    const gl = mesh(new THREE.CylinderGeometry(LR, LR, LT - LB, 36, 1, true), mats.glass, 0, (LB + LT) / 2, 0); gl.castShadow = false; gl.receiveShadow = false; lampRoom.add(gl);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; lampRoom.add(box(0.1, LT - LB, 0.1, mats.iron, Math.sin(a) * LR, (LB + LT) / 2, Math.cos(a) * LR)); }
    [LB + 0.1, (LB + LT) / 2, LT].forEach(y => { const t = mesh(new THREE.TorusGeometry(LR, 0.06, 6, 50), mats.iron, 0, y, 0); t.rotation.x = Math.PI / 2; lampRoom.add(t); });
    const fl = mesh(new THREE.CircleGeometry(LR, 36), mats.woodDark); fl.rotation.x = -Math.PI / 2; fl.position.y = LB + 0.11; lampRoom.add(fl);
    lampRoom.add(cyl(0.4, 0.6, LAMP_Y - LB - 0.9, mats.iron, 0, LB + (LAMP_Y - LB - 0.9) / 2, 0, 16));
    const dome = mesh(new THREE.SphereGeometry(LR + 0.2, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), mats.red, 0, LT, 0); dome.scale.y = 0.55; lampRoom.add(dome);
    lampRoom.add(sphere(0.3, mats.iron, 0, LT + 2.0, 0, 10)); lampRoom.add(cyl(0.05, 0.05, 1.2, mats.iron, 0, LT + 2.6, 0, 6)); }
  const lens = cyl(0.85, 0.85, 1.7, mats.lensOff, 0, LAMP_Y, 0, 24); lampRoom.add(lens);
  const lensRings = []; for (let k = 0; k < 4; k++) { const t = mesh(new THREE.TorusGeometry(0.88, 0.04, 6, 30), mats.metal, 0, LAMP_Y - 0.6 + k * 0.4, 0); t.rotation.x = Math.PI / 2; lampRoom.add(t); lensRings.push(t); }
  const lampLight = new THREE.PointLight(0xffe2a8, 0, 30, 1.4); lampLight.position.set(0, LAMP_Y, 0); lampRoom.add(lampLight);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('255,250,230', '255,220,150'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); halo.scale.setScalar(9); halo.position.set(0, LAMP_Y, 0); lampRoom.add(halo);
  // Lichtstrahl (zwei Kegel)
  const beam = new THREE.Group(); beam.position.set(0, LAMP_Y, 0); lampRoom.add(beam);
  { const bm = new THREE.MeshBasicMaterial({ map: beamTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    [1, -1].forEach(s => { const g = new THREE.ConeGeometry(9, 90, 24, 1, true); g.translate(0, -45, 0); g.rotateZ(s * Math.PI / 2); const c = new THREE.Mesh(g, bm); c.rotation.z = s * -0.04; beam.add(c); }); }
  const beamSpot = new THREE.SpotLight(0xfff0c8, 0, 160, 0.16, 0.5, 1.0); beamSpot.castShadow = false; world.add(beamSpot, beamSpot.target);
  // beam: Winkel a (0 = +x), on 0..1, Strahl auch nach unten neigen (tilt)
  function lamp(on, a = 0, beamOn = on, tilt = 0.04, spot = 0) { lens.material = on > 0.5 ? mats.lensOn : mats.lensOff; mats.lensOn.emissiveIntensity = 3.2 * Math.max(0.2, on); lampLight.intensity = 35 * on; halo.visible = on > 0.05; halo.material.opacity = on * on;
    beam.visible = beamOn > 0.05; beam.children[1].visible = true; beam.rotation.set(0, a, 0); beam.children.forEach((c, i) => c.material.opacity = beamOn); beam.children[0].rotation.z = -tilt; beam.children[1].rotation.z = tilt;
    beamSpot.intensity = spot; if (spot > 0) { beamSpot.position.set(0, LAMP_Y, 0); beamSpot.target.position.set(Math.cos(-a) * 60, 0, Math.sin(-a) * 60); } }
  E.halo = halo;

  // Innenausstattung Klassenzimmer (Tafel nach -z, Pulte schauen zur Tafel)
  const classroom = new THREE.Group(); tower.add(classroom);
  const DESKS = [];
  { const bz = -R1 + 0.55; const bd = box(3.6, 1.6, 0.06, mats.chalk, 0, FLOOR + 2.0, bz); classroom.add(bd); classroom.add(box(3.8, 0.12, 0.12, mats.woodDark, 0, FLOOR + 1.15, bz + 0.05));
    classroom.add(boxUV(1.8, 0.8, 0.8, mats.desk, 1.6, FLOOR + 0.4, bz + 1.6, 1));   // Pult der Lehrerin
    [[-1.6, -1.2], [0, -1.2], [1.6, -1.2], [-1.6, 0.6], [0, 0.6], [1.6, 0.6], [-1.6, 2.4], [1.6, 2.4]].forEach(([x, z]) => {
      const d = new THREE.Group(); d.position.set(x, FLOOR, z); classroom.add(d); d.add(box(1.1, 0.06, 0.6, mats.desk, 0, 0.72, 0)); [[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]].forEach(([a, b]) => d.add(box(0.05, 0.72, 0.05, mats.metal, a, 0.36, b)));
      d.add(box(0.5, 0.05, 0.45, mats.chairM, 0, 0.45, 0.62)); d.add(box(0.5, 0.45, 0.05, mats.chairM, 0, 0.7, 0.86)); [[-0.22, 0.42], [0.22, 0.42], [-0.22, 0.82], [0.22, 0.82]].forEach(([a, b]) => d.add(box(0.04, 0.45, 0.04, mats.metal, a, 0.22, b)));
      d.add(box(0.32, 0.02, 0.24, mats.paperOld, 0.15, 0.76, 0.02)); DESKS.push([x, z]); });
    // Bücherregal, Globus, Rettungsring, Wanduhr
    classroom.add(boxUV(1.6, 1.8, 0.4, mats.books, -3.6, FLOOR + 0.9, -3.0, 1)); classroom.add(sphere(0.3, M({ color: 0x3a7ac8 }), -3.4, FLOOR + 2.1, -2.8, 16));
    const ring = mesh(new THREE.TorusGeometry(0.45, 0.13, 10, 24), M({ color: 0xf06a2a }), 4.4, FLOOR + 2.4, -2.9); ring.rotation.y = -0.95; classroom.add(ring);
    const clock = cyl(0.35, 0.35, 0.06, M({ color: 0xf4f0e6 }), 0, FLOOR + 3.6, -R1 + 0.5, 20); clock.rotation.x = Math.PI / 2; classroom.add(clock); }
  const ceilLamps = [[-1.5, -0.5], [1.5, 1.0]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, CEIL - 0.5, z); classroom.add(g); g.add(cyl(0.02, 0.02, 0.45, mats.metal, 0, 0.22, 0, 4)); const sh = mesh(new THREE.SphereGeometry(0.32, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mats.lampOff, 0, 0, 0); sh.rotation.x = Math.PI; g.add(sh); const l = new THREE.PointLight(0xffe8c8, 0, 12, 1.2); l.position.y = -0.3; g.add(l); g.userData = { sh, l }; return g; });
  function classLights(on) { ceilLamps.forEach(g => { g.userData.sh.material = on ? mats.lampOn : mats.lampOff; g.userData.l.intensity = on ? 9 : 0; }); }
  function openWin(i, k) { const w = classWins[i]; if (!w) return; w.leaves[0].rotation.y = -1.4 * k; w.leaves[1].rotation.y = 1.4 * k; }

  // ---------- Steg + Fischerboot ----------
  { const J = JETTY; const L = J.z1 - J.z0; world.add(boxUV(2.6, 0.18, L, mats.wood, J.x, J.y, (J.z0 + J.z1) / 2, 1));
    for (let z = J.z0 + 1; z <= J.z1; z += 2.5) [-1.2, 1.2].forEach(x => world.add(cyl(0.14, 0.14, 3.6, mats.woodDark, J.x + x, J.y - 1.6, z, 8)));
    // Treppe vom Plateau zum Steg
    for (let k = 0; k < 4; k++) world.add(boxUV(2.4, 0.2, 0.5, mats.stone, 0, PLAT - 0.15 - k * 0.2, 8.8 + k * 0.45, 1));
    world.add(cyl(0.18, 0.18, 1.0, mats.metal, 1.2, J.y + 0.5, 21, 8)); world.add(cyl(0.18, 0.18, 1.0, mats.metal, 1.2, J.y + 0.5, 15, 8));
    const sg = new THREE.Group(); sg.position.set(-1.5, J.y, 20.5); world.add(sg); [-0.7, 0.7].forEach(x => sg.add(box(0.1, 2.0, 0.1, mats.woodDark, x, 1.0, 0)));
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.6), M({ map: label('LEUCHTTURMSCHULE', { bg: '#f4f0e6', color: '#1f4a78', size: 120, w: 1400, h: 400 }), side: THREE.DoubleSide })); pl.position.set(0, 1.75, 0); sg.add(pl); sg.rotation.y = 0.5; }
  const boat = new THREE.Group(); world.add(boat);
  { const hullShape = new THREE.Shape(); hullShape.moveTo(-1.3, 0); hullShape.lineTo(1.3, 0); hullShape.lineTo(1.5, 1.4); hullShape.lineTo(-1.5, 1.4); hullShape.closePath();
    const hull = box(2.8, 1.3, 6.0, mats.hullR, 0, 0.4, -0.4); boat.add(hull); boat.add(box(2.85, 0.35, 6.05, mats.hullW, 0, 1.1, -0.4));
    const bow = mesh(new THREE.CylinderGeometry(1.42, 1.42, 1.65, 3, 1), mats.hullR, 0, 0.55, 2.6); bow.rotation.y = Math.PI / 6 * 3; bow.scale.set(1, 1, 1.4); boat.add(bow);
    boat.add(box(2.6, 0.08, 6.6, mats.wood, 0, 1.25, 0)); // Deck
    const cab = new THREE.Group(); cab.position.set(0, 1.3, -1.6); boat.add(cab); cab.add(box(2.0, 1.6, 1.8, mats.hullW, 0, 0.8, 0)); cab.add(box(2.2, 0.15, 2.0, mats.hullB, 0, 1.65, 0));
    [-1, 1].forEach(s => cab.add(box(0.04, 0.6, 1.1, mats.glassDark, s * 1.01, 1.05, 0))); cab.add(box(1.5, 0.6, 0.04, mats.glassDark, 0, 1.05, 0.91));
    boat.add(cyl(0.06, 0.06, 3.2, mats.metal, 0, 3.8, -1.6, 6));
    const nm = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), M({ map: label('MÖWE 2', { bg: 'none', color: '#f4f0e6', size: 170, w: 800, h: 200 }), transparent: true })); nm.position.set(1.43, 0.6, 1.4); nm.rotation.y = Math.PI / 2; boat.add(nm);
    [-1, 1].forEach(s => { for (let k = 0; k < 3; k++) { const f = mesh(new THREE.TorusGeometry(0.25, 0.08, 8, 14), M({ color: 0xffffff }), s * 1.45, 1.1, -2.6 + k * 1.4); f.rotation.y = Math.PI / 2; boat.add(f); } }); }
  function placeBoat(x, z, ry, t, amp) { boat.position.set(x, wave(x, z, t, amp) * 0.8 - 0.25, z); boat.rotation.set(Math.sin(t * 1.3) * 0.02 + amp * 0.05 * Math.sin(t * 1.7), ry, Math.sin(t * 1.1) * 0.03 + amp * 0.06 * Math.sin(t * 1.4)); }
  // Ruderboot (Rückblende)
  const rowboat = new THREE.Group(); world.add(rowboat);
  { rowboat.add(box(1.4, 0.55, 3.2, mats.wood, 0, 0.25, 0)); const b = mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.55, 3, 1), mats.wood, 0, 0.25, 1.85); b.rotation.y = Math.PI / 2; b.scale.z = 1.2; rowboat.add(b);
    rowboat.add(box(1.3, 0.06, 0.35, mats.woodDark, 0, 0.45, 0.2)); [-1, 1].forEach(s => { const o = box(0.08, 0.08, 2.4, mats.woodDark, s * 1.0, 0.5, 0.2); o.rotation.y = s * 0.5; rowboat.add(o); });
    const lt = new THREE.Group(); lt.position.set(0, 0.55, -1.2); rowboat.add(lt); lt.add(box(0.22, 0.32, 0.22, mats.glow, 0, 0.16, 0)); const pl = new THREE.PointLight(0xffb050, 6, 8, 1.5); pl.position.y = 0.3; lt.add(pl); }

  // ---------- Regen (um die Kamera) ----------
  const NR = 1600; const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.018, 0.7, 0.018), mats.rain, NR); rain.frustumCulled = false; rain.castShadow = false; world.add(rain);
  const rseed = Array.from({ length: NR }, () => [r(), r(), r()]); const rm4 = new THREE.Matrix4(), rq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25, 0, 0.12)), rs = new THREE.Vector3(1, 1, 1), rp = new THREE.Vector3();
  function setRain(cam, t, on = 1, area = 22) { rain.visible = on > 0; if (!on) return; mats.rain.opacity = 0.35 * on;
    for (let i = 0; i < NR; i++) { const [a, b, c] = rseed[i]; let x = (a - 0.5) * area, z = (b - 0.5) * area; if (Math.hypot(x, z) < 2.5) { x *= 3; z *= 3; }
      const y = ((c * 14 - t * 16) % 14 + 14) % 14 - 6; rp.set(cam.x + x + y * 0.12, cam.y + y, cam.z + z); rm4.compose(rp, rq, rs); rain.setMatrixAt(i, rm4); }
    rain.instanceMatrix.needsUpdate = true; }

  // ---------- Lichter auf dem Wasser ----------
  const NL = 220; const sl = new THREE.Group(); world.add(sl);
  const lightMat = new THREE.SpriteMaterial({ map: glowTex('255,252,220', '255,215,120'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const lseed = Array.from({ length: NL }, () => [r(), r(), r()]);
  const lights = lseed.map(() => { const s = new THREE.Sprite(lightMat); sl.add(s); const c = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 4), new THREE.MeshBasicMaterial({ color: 0xfff6d0, fog: false })); s.add(c); c.scale.setScalar(1); return s; });
  // Lichter in einem Ring-Sektor um den Turm in Richtung dir (Bogenmaß, 0 = +z), Abstand d0 (kommt mit k näher)
  function setLights(on, dir, d0, k, t, amp, spread = 1.1) { sl.visible = on > 0; if (!on) return; lightMat.opacity = on;
    lights.forEach((s, i) => { const [a, b, c] = lseed[i]; const ang = dir + (a - 0.5) * spread; const d = (d0 + b * 70) * (1 - 0.55 * k) + 8; const x = Math.sin(ang) * d, z = Math.cos(ang) * d;
      s.position.set(x, wave(x, z, t, amp) + 0.35, z); const sz = 1.3 + c * 1.4; s.scale.setScalar(sz * (0.85 + 0.15 * Math.sin(t * 3 + i))); }); }

  // ---------- Das Ding: riesiger Rücken voller Augen ----------
  const cre = new THREE.Group(); world.add(cre);
  { const skin = M({ color: 0x0a121a, roughness: 0.6, metalness: 0.1 }); const body = sphere(1, skin, 0, 0, 0, 40); body.scale.set(26, 11, 18); cre.add(body);
    for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, e = 0.3 + r() * 0.6; const b = sphere(2 + r() * 3, skin, Math.cos(a) * 26 * Math.cos(e) * 0.9, 11 * Math.sin(e) * 0.9, Math.sin(a) * 18 * Math.cos(e) * 0.9, 14); b.scale.y = 0.6; cre.add(b); } }
  const creEyes = []; { const blk = new THREE.MeshBasicMaterial({ color: 0x050505 }), iris = new THREE.MeshBasicMaterial({ color: 0xffe890, fog: false }), wh = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
    const glm = new THREE.SpriteMaterial({ map: glowTex('255,250,210', '255,210,110'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0.8 });
    for (let i = 0; i < 72; i++) { const u = r() * 2 - 1, th = i % 4 ? 0.15 * Math.PI + r() * 0.7 * Math.PI : r() * Math.PI * 2; const e = Math.acos(Math.max(0.05, Math.min(1, 0.2 + r() * 0.8))); // obere Hälfte, auch Front (+z)
      const nx = Math.sin(e) * Math.cos(th), ny = Math.cos(e), nz = Math.sin(e) * Math.sin(th);
      const p = new THREE.Vector3(nx * 26, ny * 11, nz * 18); const n = new THREE.Vector3(nx / 26, ny / 11, nz / 18).normalize();
      const g = new THREE.Group(); g.position.copy(p).addScaledVector(n, 0.2); g.lookAt(p.clone().add(n)); cre.add(g); const sc = 0.9 + r() * 1.3; g.scale.setScalar(sc);
      const sock = new THREE.Mesh(new THREE.SphereGeometry(0.75, 14, 10), blk); sock.scale.set(1.0, 0.75, 0.3); g.add(sock);
      const ir = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), iris); ir.scale.set(1, 1, 0.4); ir.position.z = 0.18; g.add(ir);
      const pu = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), blk); pu.scale.set(0.55, 1.1, 0.4); pu.position.z = 0.3; g.add(pu);
      const hi = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 5), wh); hi.position.set(0.12, 0.14, 0.36); g.add(hi);
      const gs = new THREE.Sprite(glm); gs.scale.setScalar(2.6); gs.position.z = 0.1; g.add(gs); creEyes.push(g); } }
  // pos [x,z], rise 0 (abgetaucht) .. 1 (Rücken über Wasser), ry
  function setCre(x, z, rise, ry = 0, s = 1) { cre.visible = rise > 0.01; cre.position.set(x, -12 * s + 12.5 * s * rise, z); cre.rotation.y = ry; cre.scale.setScalar(s); }

  // ---------- Treppenhaus (x = 300) ----------
  const stairs = new THREE.Group(); stairs.position.set(...STAIR); world.add(stairs);
  const STEP_H = 0.19, STEP_A = 0.32, RS = 3.6;
  { const wall = mesh(new THREE.CylinderGeometry(RS + 0.2, RS + 0.2, 42, 32, 1, true), M({ map: T.plaster(0xece4d2, 4), side: THREE.BackSide }), 0, 21, 0); wall.material.map.repeat.set(6, 12); stairs.add(wall);
    const fl = mesh(new THREE.CircleGeometry(RS + 0.2, 32), mats.stone); fl.rotation.x = -Math.PI / 2; stairs.add(fl);
    for (let k = 0; k < 200; k++) { const a = k * STEP_A, y = k * STEP_H; const st = new THREE.Group(); st.rotation.y = a; st.position.y = y; stairs.add(st);
      const s = boxUV(RS - 1.5, 0.12, 1.15, mats.stone, (RS + 1.5) / 2, 0.06, 0, 1); st.add(s); st.add(box(0.05, 0.95, 0.05, mats.iron, 1.58, 0.5, 0)); }
    for (let k = 0; k < 66; k++) { const a = k * STEP_A * 3, y = k * STEP_H * 3 + 1.0; const t = box(0.05, 0.05, 1.2, mats.iron, Math.cos(a) * 1.58, y, -Math.sin(a) * 1.58); t.rotation.y = a; stairs.add(t); }
    for (let k = 0; k < 8; k++) { const a = k * 2.1 + 0.4, y = 3 + k * 4.8; const w = box(0.5, 1.0, 0.05, mats.glow, Math.sin(a) * (RS + 0.12), y, Math.cos(a) * (RS + 0.12)); w.rotation.y = a; stairs.add(w);
      const l = new THREE.PointLight(0xffe0b0, 4, 8, 1.4); l.position.set(Math.sin(a) * (RS - 0.6), y, Math.cos(a) * (RS - 0.6)); stairs.add(l); }
    // Stockwerk-Schilder
    for (let k = 1; k <= 6; k++) { const y = k * 6.2; const a = (y / STEP_H) * STEP_A + 1.2; const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), M({ map: label(`KLASSE ${k}`, { bg: '#1f4a78', color: '#ffffff', size: 110, w: 800, h: 400 }) })); p.position.set(Math.sin(a) * (RS + 0.1), y + 1.4, Math.cos(a) * (RS + 0.1)); p.lookAt(0, y + 1.4, 0); stairs.add(p); } }
  // Position auf der Wendeltreppe (Stufe k), Blickrichtung: aufwärts gehen = Tangente
  const stairPos = (k, rad = 2.0) => { const a = k * STEP_A; return [STAIR[0] + Math.cos(a) * rad, k * STEP_H + 0.12, STAIR[2] - Math.sin(a) * rad]; };
  const stairDir = (k) => k * STEP_A + Math.PI;

  // ---------- Schularchiv (x = 300, z = 60) ----------
  const archive = new THREE.Group(); archive.position.set(...ARCH); world.add(archive);
  const photoRT = new THREE.WebGLRenderTarget(512, 640); photoRT.texture.colorSpace = THREE.SRGBColorSpace;
  const photoMat = new THREE.MeshStandardMaterial({ map: photoRT.texture, color: 0xe8d0a8, roughness: 0.85 });
  { archive.add(boxUV(8, 0.2, 8, mats.floor, 0, -0.1, 0, 2)); archive.add(boxUV(8, 0.2, 8, mats.plaster, 0, 3.4, 0, 2));
    [[0, -4, 8, 0], [-4, 0, 8, Math.PI / 2], [4, 0, 8, Math.PI / 2]].forEach(([x, z, w, ry]) => { const b = boxUV(w, 3.5, 0.2, mats.plaster, x, 1.75, z, 2); b.rotation.y = ry; archive.add(b); });
    for (let i = 0; i < 3; i++) { archive.add(boxUV(2.2, 3.0, 0.5, mats.woodDark, -2.6 + i * 2.6, 1.5, -3.6, 1)); for (let k = 0; k < 4; k++) archive.add(box(2.0, 0.6, 0.1, mats.books, -2.6 + i * 2.6, 0.5 + k * 0.72, -3.33)); }
    [-1.2, 1.2].forEach(z => { archive.add(boxUV(0.5, 3.0, 2.2, mats.woodDark, -3.6, 1.5, z, 1)); for (let k = 0; k < 4; k++) { const bb = box(0.1, 0.6, 2.0, mats.books, -3.33, 0.5 + k * 0.72, z); archive.add(bb); } });
    archive.add(boxUV(2.4, 0.08, 1.2, mats.desk, 0.4, 0.82, -0.6, 1)); [[-0.7, -1.1], [1.5, -1.1], [-0.7, -0.1], [1.5, -0.1]].forEach(([x, z]) => archive.add(box(0.07, 0.8, 0.07, mats.woodDark, x, 0.4, z)));
    // Kisten, Leselampe
    archive.add(boxUV(0.7, 0.5, 0.5, M({ color: 0xb89a6a }), 2.8, 0.25, -2.6, 1)); archive.add(boxUV(0.6, 0.4, 0.45, M({ color: 0xa88a5a }), 2.7, 0.7, -2.5, 1));
    const lp = new THREE.Group(); lp.position.set(1.3, 0.86, -0.9); archive.add(lp); lp.add(cyl(0.02, 0.02, 0.5, mats.metal, 0, 0.25, 0, 6)); const sh = mesh(new THREE.ConeGeometry(0.18, 0.2, 14, 1, true), M({ color: 0x2a5a3a, side: THREE.DoubleSide }), 0, 0.5, 0.08); sh.rotation.x = 0.6; lp.add(sh);
    const al = new THREE.PointLight(0xffd8a0, 6, 6, 1.5); al.position.set(1.2, 1.3, -0.6); archive.add(al);
    // offene Mappe + Foto
    archive.add(box(1.0, 0.03, 0.7, mats.paperOld, 0.2, 0.88, -0.55)); const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), photoMat); ph.rotation.x = -Math.PI / 2; ph.rotation.z = 0.12; ph.position.set(0.25, 0.905, -0.55); archive.add(ph); archive.userData.photo = ph;
    const ph2 = box(0.44, 0.012, 0.54, M({ color: 0xf4ecd8 }), 0.25, 0.897, -0.55); ph2.rotation.y = 0.12; archive.add(ph2); }
  // Foto-Studio (für die Fotovorlage): Hintergrund + Leuchtturm-Modell klein
  const studio = new THREE.Group(); studio.position.set(...STUDIO); world.add(studio);
  { studio.add(boxUV(8, 6, 0.2, M({ color: 0xb8b2a6 }), 0, 3, -2, 2)); studio.add(boxUV(8, 0.2, 6, M({ color: 0x8a8478 }), 0, -0.1, 0, 2)); }
  const photoCam = new THREE.PerspectiveCamera(30, 512 / 640, 0.1, 100);

  // ---------- Figuren ----------
  const ich = avatar(CAST.ich, KID), finn = avatar(CAST.finn, KID), jensen = avatar(CAST.jensen), lars = avatar(CAST.lars, KID), vater = avatar(CAST.vater);
  const kids = KIDS.map(k => avatar(k, KID));
  // Fischermütze für den Vater
  { const m = M({ color: 0x1e2838, roughness: 0.9 }); const g = new THREE.Group(); const d = cyl(0.66 * S, 0.68 * S, 0.45 * S, m, 0, 0, 0, 16); g.add(d); g.add(cyl(0.7 * S, 0.7 * S, 0.12 * S, m, 0, -0.18 * S, 0, 16)); vater.userData.head.add(g); g.position.set(0, 1.28 * S, 0); }
  // Brillengläser Finn (leuchtende Spiegelung)
  const lensM = new THREE.MeshBasicMaterial({ map: lensTex(), transparent: true, opacity: 0.0, fog: false });
  const lenses = [-0.28, 0.28].map(x => { const l = new THREE.Mesh(new THREE.CircleGeometry(0.2 * S, 20), lensM); l.position.set(x * S, 0.68 * S, 0.675 * S); finn.userData.head.add(l); return l; });
  const all = [ich, finn, jensen, lars, vater, ...kids]; all.forEach(a => scene.add(a));
  // Pfeil-Requisite: Mütze/Ball, der vom Balkon fällt
  const ball = sphere(0.14, M({ color: 0xe83a3a, roughness: 0.5 }), 0, 0, 0, 14); world.add(ball);
  const splash = new THREE.Group(); world.add(splash); for (let i = 0; i < 16; i++) { const d = sphere(0.12, mats.foam, 0, 0, 0, 6); d.userData.a = i / 16 * Math.PI * 2; d.userData.v = 0.6 + r() * 0.8; splash.add(d); }
  function setSplash(p, k, s = 1) { splash.visible = k > 0 && k < 1; if (!splash.visible) return; splash.position.copy(p); splash.scale.setScalar(s);
    splash.children.forEach(d => { const v = d.userData.v; d.position.set(Math.cos(d.userData.a) * k * 1.4 * v, Math.max(0, 3.5 * v * k - 6 * k * k), Math.sin(d.userData.a) * k * 1.4 * v); d.scale.setScalar(1 - k * 0.6); }); }

  function photoRender() { // Foto: Lars im Studio, Licht des aktuellen Modus
    const vis = all.map(a => a.visible); all.forEach(a => a.visible = false); lars.visible = true; const p0 = lars.position.clone(), r0 = lars.rotation.y;
    lars.position.set(STUDIO[0], 0, STUDIO[2]); lars.rotation.y = 0; pose(lars, {}); lars.userData.setFace('grin'); lars.userData.arms[1].rotation.set(0, 0, 2.5);
    photoCam.position.set(STUDIO[0], 1.25, STUDIO[2] + 4.2); photoCam.lookAt(STUDIO[0], 1.05, STUDIO[2]);
    const fog = scene.fog.density; scene.fog.density = 0; renderer.setRenderTarget(photoRT); renderer.render(scene, photoCam); renderer.setRenderTarget(null); scene.fog.density = fog;
    lars.position.copy(p0); lars.rotation.y = r0; all.forEach((a, i) => a.visible = vis[i]); }

  const R = { world, sea, seaFar, tower, towerWins, classWins, openWin, classLights, lamp, lampRoom, beam, lens, setSea, foam, boat, placeBoat, rowboat, setRain, setLights, cre, creEyes, setCre, stairs, stairPos, stairDir, archive, photoRender, ball, setSplash, lenses, lensM,
    mats, ich, finn, jensen, lars, vater, kids, all, DESKS, STEP_H, STEP_A };
  function reset() {
    setCre(0, 0, 0); sl.visible = false; rain.visible = false; lamp(0); classLights(false); classWins.forEach((w, i) => openWin(i, 0)); rowboat.visible = false; boat.visible = true; placeBoat(BOAT[0], BOAT[2], 0, 0, 0.1);
    ball.visible = false; splash.visible = false; lensM.opacity = 0; towerWins.forEach(w => w.material = mats.glassDark);
    all.forEach(a => { a.visible = false; a.rotation.set(0, 0, 0); a.position.set(0, -100, 0); a.userData.torso.rotation.set(0, 0, 0); a.userData.head.rotation.set(0, 0, 0); a.userData.legs.forEach(l => l.rotation.set(0, 0, 0)); a.userData.arms.forEach(l => l.rotation.set(0, 0, 0)); pose(a, {}); a.userData.hip.position.y = 2 * S; a.userData.setMouthOpen(false); a.userData.setFace('smile'); });
  }
  reset();
  return { R, reset };
}
