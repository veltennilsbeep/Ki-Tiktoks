// Tier-Doku #16 – Leopardgecko: Jugendzimmer im ersten Stock einer Doppelhaushälfte am Stadtrand.
// Innen: Zimmer mit Fenster zur Straße (+x), Schreibtisch unterm Fenster, Bett, Schrank, Kommode an der Rückwand (−z) mit dem Terrarium.
// Außen: Doppelhaus-Siedlung (Häuser beidseits der Wohnstraße, Vorgärten, Gärten mit Zäunen, Schuppen, Trampolin),
// zweite Häuserreihe hinten, Querstraßen, Felder + Hügel-Ring mit Wald, Kirchturm.
// Bauten: Terrarium (Holzkasten, Glasscheiben, Gitter), Steinboden (Lehm + Platten), Wärmegefälle (Lampe + Sonnenstein,
// 2 Thermometer), Verstecke (warm, kühl, Feuchthöhle mit Moos), Kletterwand (Platten, Vorsprünge, Wurzel), Futterstelle.
// Einheiten = Meter. Zimmerboden y = FY. Straße bei +x.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, box, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
function addS(parent, geo, material, pos, rot = [0, 0, 0], scl = 1, key = 'static', opts = {}) { const m = add(parent, geo, material, pos, rot, scl, opts); m.userData.merge = key; return m; }
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
function prismZ(w, h, d) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }
// Wandplatte in der x/y-Ebene (Dicke t entlang +z) mit rechteckigen Löchern [x0,y0,x1,y1]
function wallGeo(w, h, holes, t) { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(0, h); s.closePath();
  holes.forEach(([a, b, c, d]) => { const p = new THREE.Path(); p.moveTo(a, b); p.lineTo(a, d); p.lineTo(c, d); p.lineTo(c, b); p.closePath(); s.holes.push(p); });
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); }
const PI = Math.PI;
export const FY = 2.9;                                    // Zimmerboden (1. Stock)
export const ROOM = { x0: -2.2, x1: 2.2, z0: -2.0, z1: 2.0, h: 2.5 };
export const WIN = { z0: -0.2, z1: 1.0, y0: FY + 0.85, y1: FY + 2.15 };     // Fenster in der +x-Wand
export const KOM = { x0: -1.12, x1: -0.08, z0: -1.99, z1: -1.4, h: 0.8 };  // Kommode an der Rückwand
export const T = { x0: -1.0, x1: -0.2, z0: -1.95, z1: -1.45, y: FY + 0.8, h: 0.45, tw: 0.018 };   // Terrarium außen
export const TB = T.y + 0.02;                              // Terrarienboden innen (Oberkante Bodenplatte)
export const LEHM = 0.025, GY = TB + LEHM;                 // Lehmboden-Oberfläche
export const TI = { x0: T.x0 + T.tw, x1: T.x1 - T.tw, z0: T.z0 + T.tw, z1: T.z1 - 0.006 };          // Innenraum
export const ROCKZ = TI.z0 + 0.03;                         // Vorderseite der Felsplatten an der Rückwand
export const DESK = { x: 1.82, z: 0.4, w: 1.3, d: 0.62, h: 0.75 };          // unterm Fenster (w entlang z)
export const FBOX = { x: 1.8, z: 0.12, w: 0.38, d: 0.28, h: 0.12 };         // Faunabox auf dem Schreibtisch
export const BLOCKS = [];
const WALLC = ['#f3e6cf', '#cfe0ef', '#f3e6a8', '#e9c4c8', '#d8e8cf', '#efe1cc', '#f6c9a8', '#d9d2ec'];
const ROOFC = ['#b5502a', '#7d8aa6', '#c4692d', '#8f6a72', '#5f6b7d', '#a85a3a'];
// Hausfassade: 2 Geschosse, Fenster, Sockel; lit = Fenster leuchten abends (Emissive-Map)
const facadeTex = (base, cols, rows, lit = false) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = lit === true ? '#000000' : base; g.fillRect(0, 0, w, h);
  const rh = h / rows, cw = w / cols;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = c * cw + cw * 0.25, y = r * rh + rh * 0.22, ww = cw * 0.5, hh = rh * 0.55;
    const on = (r * 7 + c * 3) % 3 !== 1;
    if (lit === true) { if (on) { g.fillStyle = '#ffc860'; g.fillRect(x, y, ww, hh); } continue; }
    g.fillStyle = '#ffffff'; g.fillRect(x - 5, y - 5, ww + 10, hh + 10); g.fillStyle = lit === 'eve' ? (on ? '#ffd27a' : '#4a5878') : '#8fbad6'; g.fillRect(x, y, ww, hh);
    g.fillStyle = '#ffffff'; g.fillRect(x + ww / 2 - 2, y, 4, hh); g.fillStyle = 'rgba(0,0,0,0.13)'; g.fillRect(x - 8, y + hh + 5, ww + 16, 6); }
  if (lit !== true) { g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(0, h - 14, w, 14); }
});
const roofTex = col => canvasTex(128, 128, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 3); });

export function buildWorld(scene) {
  const O = { litMats: [] };
  const statics = new THREE.Group(); scene.add(statics);
  const NC = { cast: false };
  const dark = mat('#3f4450');

  // ================= Boden, Straßen, Felder =================
  const grass = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#9fd07e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#98c977' : '#a6d684'; g.fillRect(0, i * h / 8, w, h / 8); } }, [90, 90]);
  add(scene, new THREE.PlaneGeometry(900, 900), mat('#ffffff', { map: grass }), [0, 0, 0], [-PI / 2, 0, 0], 1, { cast: false, group: 'ground', noPass: true });
  const roadTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#80828a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f0ea'; for (let y = 10; y < h; y += 128) g.fillRect(w / 2 - 5, y, 10, 64); }, [1, 50]);
  const roadM = mat('#ffffff', { map: roadTex });
  // Wohnstraße x = 9 (6 m breit), hintere Straße x = -21, Querstraßen z = ±72
  for (const x of [9, -21]) add(scene, new THREE.PlaneGeometry(6, 300), roadM, [x, 0.04, 0], [-PI / 2, 0, 0], 1, { cast: false, group: 'road', noPass: true });
  const roadTex2 = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#80828a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f0ea'; for (let x = 10; x < w; x += 128) g.fillRect(x, h / 2 - 5, 64, 10); }, [50, 1]);
  for (const z of [-72, 72]) add(scene, new THREE.PlaneGeometry(300, 6), mat('#ffffff', { map: roadTex2 }), [0, 0.07, z], [-PI / 2, 0, 0], 1, { cast: false, group: 'road2', noPass: true });
  // Gehwege (eine Höhe, keine Bordstein-Stufe – Flackerschutz)
  const walkM = mat('#d9d3c8');
  for (const x of [5.2, 12.8]) addS(statics, boxB(1.6, 0.06, 300), walkM, [x, 0, 0], 0, 1, 'walk', NC);
  for (const x of [-17.2, -24.8]) addS(statics, boxB(1.6, 0.06, 300), walkM, [x, 0, 0], 0, 1, 'walk', NC);
  // Felder hinter der Siedlung (Streifen in zwei Grüntönen + Acker)
  const fieldC = ['#c9d98a', '#b8d27c', '#d8c690', '#a9cd78'];
  for (let i = 0; i < 8; i++) { const fx = 70 + (i % 2) * 40, fz = -140 + i * 40; add(scene, new THREE.PlaneGeometry(38, 38), mat(fieldC[i % 4]), [fx, 0.02, fz], [-PI / 2, 0, 0], 1, { cast: false, group: 'field' + (i % 4), noPass: true }); }
  for (let i = 0; i < 8; i++) { const fx = -70 - (i % 2) * 40, fz = -140 + i * 40; add(scene, new THREE.PlaneGeometry(38, 38), mat(fieldC[(i + 1) % 4]), [fx, 0.02, fz], [-PI / 2, 0, 0], 1, { cast: false, group: 'field' + ((i + 1) % 4), noPass: true }); }

  const crowns = ['#6fae62', '#79b866', '#6aa85e', '#83c06e'].map(c => mat(c));
  const trunkM = mat('#7a5a3c');
  const tree = (x, z, r, k, th = 2.6) => { addS(statics, new THREE.CylinderGeometry(0.14, 0.2, th, 10), trunkM, [x, th / 2, z], 0, 1, 'trunk'); addS(statics, new THREE.SphereGeometry(r, 16, 12), crowns[k % 4], [x, th + r * 0.6, z], 0, [1, 0.92, 1], 'crown' + (k % 4)); };
  const fir = (x, z, s, k) => { addS(statics, new THREE.CylinderGeometry(0.12, 0.16, 1.2 * s, 8), trunkM, [x, 0.6 * s, z], 0, 1, 'trunk'); addS(statics, new THREE.ConeGeometry(1.3 * s, 3.6 * s, 10), mat(['#4f8f5a', '#5a9a62', '#47865a'][k % 3]), [x, 2.6 * s, z], 0, 1, 'fir' + (k % 3)); };

  // ================= Doppelhäuser =================
  const roofMs = ROOFC.map(c => { const t = roofTex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 3); return new THREE.MeshLambertMaterial({ color: '#ffffff', map: t }); });
  const litM = (cols, rows, d) => facadeTex('#000', cols, rows, true);
  let hi = 0;
  // Doppelhaus mit Front zur Straße: x0..x1 (Tiefe), Mitte zc, zwei Hälften je 6,8 m entlang z, Traufe 6 m, Satteldach (First entlang z)
  const duplex = (x0, x1, zc, k, skipFirst = false) => { const w = x1 - x0, half = 6.8, eave = 6.0;
    for (const s of [-1, 1]) { if (skipFirst && s > 0) { hi++; continue; } const c = WALLC[(k * 2 + (s > 0 ? 1 : 0)) % WALLC.length], zz = zc + s * half / 2;
      const ft = facadeTex(c, 2, 2), st = facadeTex(c, 3, 2); const lt = litM(2, 2, half), ls = litM(3, 2, w);
      const fm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: ft, emissive: '#ffffff', emissiveMap: lt, emissiveIntensity: 0 }), sm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: st, emissive: '#ffffff', emissiveMap: ls, emissiveIntensity: 0 });
      fm.userData = { day: ft, eve: facadeTex(c, 2, 2, 'eve') }; sm.userData = { day: st, eve: facadeTex(c, 3, 2, 'eve') }; O.litMats.push(fm, sm);
      addS(statics, boxB(w, eave, half), [fm, fm, mat(c), mat(c), sm, sm], [(x0 + x1) / 2, 0, zz], 0, 1, 'dh' + hi, NC); hi++; }
    const rh = w / 2 * 0.8; addS(statics, prismZ(w + 0.6, rh, 2 * half + 0.6), roofMs[k % 6], [(x0 + x1) / 2, eave - 0.24, zc], 0, 1, 'dr' + (k % 6), NC);
    addS(statics, boxB(0.6, 1.4, 0.6), mat('#a85a3a'), [(x0 + x1) / 2 - w * 0.15, eave + rh * 0.4, zc - half * 0.6], 0, 1, 'chim', NC);
    BLOCKS.push([x0, x1, 0, eave + rh, zc - half, zc + half]); };
  // unsere Zeile: Front bei x = 2.5 zur Straße x = 9. Unser Haus: Hälften z −9.1..−2.3 (Nachbar) und −2.3..4.5 (wir) → Mitte −2.3
  const ZS = [];
  for (let zc = -66; zc <= 66; zc += 16.4) ZS.push(zc);
  ZS.forEach((zc0, i) => { const zc = Math.abs(zc0 - (-0.4)) < 1 ? -2.3 : zc0; if (Math.abs(zc + 2.3) < 0.01) duplex(-2.5, 2.5, zc, i, true); else duplex(-2.5, 2.5, zc, i); });
  // gegenüber (Front bei x = 15 zur Straße), zweite Reihe hinten (Front bei x = -26 zur hinteren Straße), Rückseite (x -16..-11 zum Garten)
  ZS.forEach((zc, i) => duplex(15, 20, zc + 6, i + 3));
  ZS.forEach((zc, i) => duplex(-32, -27, zc + 4, i + 5));
  ZS.forEach((zc, i) => duplex(26, 31, zc - 3, i + 1));
  // Vorgärten: Hecke (Segmente mit unterschiedlicher Höhe gegen Flackern), Weg, Auto in der Einfahrt
  const hedgeM = mat('#5f9f55'), pathM = mat('#cfc6b8');
  const carCols = ['#4f8fd6', '#e0574b', '#f2c14e', '#7fbf7f', '#e9e9ef', '#9b7fd0'];
  const car = (cx, cz, k, rot = 0) => { const g = group(statics, [cx, 0, cz], [0, rot, 0]); addS(g, boxB(1.8, 0.75, 4), mat(carCols[k % 6]), [0, 0.3, 0], 0, 1, 'car' + (k % 6)); addS(g, boxB(1.62, 0.58, 2.1), mat('#9cc4e0'), [0, 1.05, -0.2], 0, 1, 'carW');
    for (const [wx, wz] of [[0.86, 1.3], [-0.86, 1.3], [0.86, -1.3], [-0.86, -1.3]]) addS(g, new THREE.CylinderGeometry(0.33, 0.33, 0.24, 14), mat('#2f2f37'), [wx, 0.33, wz], [0, 0, PI / 2], 1, 'carT'); };
  ZS.forEach((zc0, i) => { const zc = Math.abs(zc0 + 0.4) < 1 ? -2.3 : zc0;
    for (const s of [-1, 1]) { const zz = zc + s * 3.4;
      addS(statics, boxB(1.2, 0.07, 1.0), pathM, [3.8, 0, zz + 1.2], 0, 1, 'path', NC);
      addS(statics, boxB(0.5, 0.7 + ((i + (s > 0 ? 1 : 0)) % 2) * 0.12, 3.2), hedgeM, [4.15, 0, zz - 1.4], 0, 1, 'hedge', NC);
      if ((i + (s > 0 ? 1 : 0)) % 3 !== 0) car(3.7, zz + 2.2 + (s > 0 ? 0.5 : 0), i * 2 + (s > 0 ? 1 : 0), PI / 2); else tree(3.6, zz + 2.4, 1.1, i, 2.0); }
    // Straßenbäume + Laternen
    if (i % 2) tree(12.9, zc + 7, 1.6, i, 3.0); else { addS(statics, new THREE.CylinderGeometry(0.07, 0.09, 4.6, 10), dark, [5.6, 2.3, zc + 7], 0, 1, 'lamp'); O.lampHeads ??= []; O.lampHeads.push([5.6, 4.7, zc + 7]); }
    // Gegenüber: Vorgarten mit Hecke + Auto
    addS(statics, boxB(0.5, 0.75 + (i % 2) * 0.1, 4.5), hedgeM, [14.3, 0, zc + 3], 0, 1, 'hedge', NC);
    if (i % 2) car(10.8, zc - 2, i + 3, 0);
  });
  // Gärten hinter unserer Zeile (x -2.5 .. -15): Zäune zwischen den Grundstücken, Rasen, Bäume, Schuppen, Trampolin, Beete
  const fenceM = mat('#c99a63'), fenceM2 = mat('#b98552');
  const shedM = mat('#d9a066'), trampM = mat('#3f4450'), trampB = mat('#4f8fd6'), bedM = mat('#8a6a4a');
  ZS.forEach((zc0, i) => { const zc = Math.abs(zc0 + 0.4) < 1 ? -2.3 : zc0;
    for (const s of [-1, 0, 1]) { const zb = zc + s * 6.8 + (s === 0 ? 0 : 0);   // Grundstücksgrenzen bei zc, zc±6.8
      if (s !== 0 && s < 0) continue;
      for (const zf of s === 0 ? [zc] : [zc + 6.8 + 1.4]) addS(statics, boxB(12.4, 1.1, 0.06), s === 0 ? fenceM : fenceM2, [-8.75, 0, zf], 0, 1, 'fence' + (s === 0 ? 0 : 1), NC); }
    addS(statics, boxB(0.06, 1.05, 16.3), fenceM2, [-14.95, 0, zc + 0.75], 0, 1, 'fenceB', NC);
    const k = i % 4;
    if (k === 0) { addS(statics, boxB(2.2, 2.0, 1.8), shedM, [-12.5, 0, zc + 3.6], 0, 1, 'shed', NC); addS(statics, prismZ(2.6, 0.8, 1.9).rotateY(PI / 2), mat('#8f6a72'), [-12.5, 2.0, zc + 3.6], 0, 1, 'shedR', NC); }
    if (k === 1 || k === 3) { const tz = zc - 3.3; addS(statics, new THREE.CylinderGeometry(1.6, 1.6, 0.1, 28), trampB, [-10, 0.75, tz], 0, 1, 'tramp', NC); addS(statics, new THREE.TorusGeometry(1.6, 0.07, 8, 28), trampM, [-10, 0.8, tz], [PI / 2, 0, 0], 1, 'trampR', NC);
      for (let a = 0; a < 6; a++) addS(statics, new THREE.CylinderGeometry(0.04, 0.04, 0.8, 6), trampM, [-10 + Math.cos(a) * 1.5, 0.38, tz + Math.sin(a) * 1.5], 0, 1, 'trampL', NC); }
    if (k === 2) for (let b = 0; b < 3; b++) addS(statics, boxB(3.0, 0.22, 0.9), bedM, [-9.5, 0, zc + 2 + b * 1.4], 0, 1, 'bed', NC);
    tree(-13.2, zc - 4.5 + (i % 2) * 2, 1.9, i + 1, 3.2);
    addS(statics, boxB(2.6, 0.08, 2.4), mat('#cfc6b8'), [-3.9, 0, zc + (i % 2 ? 3.4 : -3.4)], 0, 1, 'terr', NC);   // Terrasse
  });
  // Gärten gegenüber (x 20..26) mit Bäumen, hinter der zweiten Reihe Felder
  ZS.forEach((zc, i) => { tree(23 + (i % 2), zc + 2, 1.5, i + 2, 2.6); if (i % 3 === 0) fir(22.5, zc + 10, 1.4, i); });
  // Kirchturm (Ortsmitte), Silo, Windräder am Horizont
  { const ch = group(statics, [40, 0, -95]); addS(ch, boxB(6, 24, 6), mat('#e8dcc3'), [0, 0, 0], 0, 1, 'church'); addS(ch, new THREE.ConeGeometry(4.5, 12, 4).translate(0, 6, 0), mat('#5f8f7a'), [0, 24, 0], [0, PI / 4, 0], 1, 'churchR'); addS(ch, boxB(14, 9, 9), mat('#e8dcc3'), [0, 0, 9], 0, 1, 'church'); addS(ch, prismZ(9.6, 4, 14).rotateY(PI / 2), mat('#b5502a'), [0, 9, 9], 0, 1, 'churchR2'); }
  for (const [x, z] of [[-150, 60], [-170, -40], [160, 110]]) { const g = group(statics, [x, 18, z]); addS(g, new THREE.CylinderGeometry(0.9, 1.4, 60, 10).translate(0, 30, 0), mat('#f2f2f5'), [0, -18, 0], 0, 1, 'wind'); for (let b = 0; b < 3; b++) addS(g, boxB(1.6, 22, 0.5), mat('#f2f2f5'), [0, 42, 1.4], [0, 0, b * 2.094 + 0.3], 1, 'wind'); }
  // Horizont-Ring: Hügel mit Wald (lückenlos rundherum) + Häuserreste am Ortsrand
  const hillM = ['#8fc27a', '#86b973', '#98c983'].map(c => mat(c));
  for (let a = 0; a < 36; a++) { const ang = a / 36 * PI * 2, r = 200 + (a % 3) * 18, x = Math.cos(ang) * r, z = Math.sin(ang) * r;
    addS(statics, new THREE.SphereGeometry(1, 20, 10, 0, PI * 2, 0, PI / 2), hillM[a % 3], [x, 0, z], [0, -ang, 0], [70, 26 + (a % 4) * 7, 46], 'hill' + (a % 3), NC);
    for (let f = 0; f < 5; f++) { const aa = ang + (f - 2) * 0.03, rr = r - 30 - (f % 2) * 8; fir(Math.cos(aa) * rr, Math.sin(aa) * rr, 3.2 + (f % 3) * 0.6, a + f); } }
  for (let a = 0; a < 48; a++) { const ang = a / 48 * PI * 2, r = 120 + (a % 4) * 6, x = Math.cos(ang) * r, z = Math.sin(ang) * r;
    if (Math.abs(x) < 50 && Math.abs(z) < 90) continue;
    const g = group(statics, [x, 0, z], [0, -ang, 0]); const c = WALLC[a % WALLC.length];
    addS(g, boxB(9, 6, 12), [mat(c), mat(c), mat(c), mat(c), mat(c), mat(c)], [0, 0, 0], 0, 1, 'hz' + (a % 8), NC);
    addS(g, prismZ(9.6, 3.2, 12), roofMs[a % 6], [0, 6, 0], 0, 1, 'hzr' + (a % 6), NC); tree(x * 0.96, z * 0.96 + 6, 2.2, a, 3); }

  // ================= Unser Haus außen (wird innen ausgeblendet) =================
  { const c = '#f3e6cf', w = 5.0, half = 6.8;
    const ft = facadeTex(c, 2, 2), lt = litM(2, 2, half);
    const fm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: ft, emissive: '#ffffff', emissiveMap: lt, emissiveIntensity: 0 }); fm.userData = { day: ft, eve: facadeTex(c, 2, 2, 'eve') }; O.litMats.push(fm);
    O.shell = group(scene); O.shell.userData.lineGroup = 'shell';
    add(O.shell, boxB(w, 6.0, half), [fm, fm, mat(c), mat(c), fm, fm], [0, 0, -2.3 + half / 2], 0, 1, { group: 'shell', cast: false });
    O.ourWinM = new THREE.MeshLambertMaterial();
    // Haustür im Erdgeschoss
    add(O.shell, boxB(0.05, 2.1, 1.0), mat('#3f78bd'), [2.52, 0.0, 3.2], 0, 1, { group: 'door', cast: false });
    BLOCKS.push([-2.5, 2.5, 0, 8.0, -9.1, 4.5]); }

  // ================= Zimmer innen =================
  { const Rm = ROOM, t = 0.2;
    const wp = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e4eef5'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(160,190,215,0.25)'; for (let x = 0; x < w; x += 64) for (let y = 0; y < h; y += 64) { g.beginPath(); g.arc(x + 32 + ((y / 64) % 2) * 32, y + 32, 7, 0, 7); g.fill(); } }, [3, 2]);
    const wallM = mat('#ffffff', { map: wp });
    const planks = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#d8b083' : '#cfa676'; g.fillRect(0, i * h / 8, w, h / 8); } g.fillStyle = 'rgba(0,0,0,0.08)'; for (let i = 0; i < 8; i++) g.fillRect(0, i * h / 8, w, 3); }, [3, 3]);
    add(scene, new THREE.PlaneGeometry(Rm.x1 - Rm.x0 + 0.02, Rm.z1 - Rm.z0 + 0.02), mat('#ffffff', { map: planks }), [0, FY, 0], [-PI / 2, 0, 0], 1, { cast: false, group: 'floor' });
    add(scene, new THREE.PlaneGeometry(Rm.x1 - Rm.x0 + 0.02, Rm.z1 - Rm.z0 + 0.02), mat('#f6f6f2'), [0, FY + Rm.h, 0], [PI / 2, 0, 0], 1, { cast: false, group: 'ceil' });
    // Wände (außen herum, Ecken überlappen nicht koplanar: x-Wände länger, z-Wände dazwischen)
    const L = Rm.z1 - Rm.z0 + 2 * t, H = Rm.h + 0.02;
    { const g = wallGeo(L, H, [[WIN.z0 - Rm.z0 + t, WIN.y0 - FY, WIN.z1 - Rm.z0 + t, WIN.y1 - FY]], t); g.rotateY(-PI / 2); g.translate(Rm.x1 + t, FY - 0.01, Rm.z0 - t); add(scene, g, wallM, [0, 0, 0], 0, 1, { group: 'wallE' }); }
    { const g = wallGeo(L, H, [], t); g.rotateY(-PI / 2); g.translate(Rm.x0, FY - 0.01, Rm.z0 - t); add(scene, g, wallM, [0, 0, 0], 0, 1, { group: 'wallW' }); }
    add(scene, boxB(Rm.x1 - Rm.x0, H, t), wallM, [0, FY - 0.01, Rm.z0 - t / 2], 0, 1, { group: 'wallN' });
    add(scene, boxB(Rm.x1 - Rm.x0, H, t), wallM, [0, FY - 0.01, Rm.z1 + t / 2], 0, 1, { group: 'wallS' });
    // Fensterrahmen + Fensterbank (Rahmen steckt in der Leibung, nicht bündig)
    const wf = mat('#ffffff');
    for (const [y, h] of [[WIN.y0, 0.05], [WIN.y1 - 0.05, 0.05]]) add(scene, boxB(0.07, h, WIN.z1 - WIN.z0), wf, [Rm.x1 + 0.1, y, (WIN.z0 + WIN.z1) / 2], 0, 1, { group: 'winF' });
    for (const z of [WIN.z0 + 0.025, (WIN.z0 + WIN.z1) / 2, WIN.z1 - 0.025]) add(scene, boxB(0.07, WIN.y1 - WIN.y0 - 0.1, 0.05), wf, [Rm.x1 + 0.1, WIN.y0 + 0.05, z], 0, 1, { group: 'winF' });
    add(scene, boxB(0.3, 0.035, WIN.z1 - WIN.z0 + 0.16), mat('#f4f4f6'), [Rm.x1 - 0.05, WIN.y0 - 0.035, (WIN.z0 + WIN.z1) / 2], 0, 1, { group: 'winB' });
    // Glanz auf der Scheibe (nur dünne Streifen, kein Farbfilter)
    const shineW = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
    for (const [o, ww] of [[0.15, 0.06], [0.24, 0.025], [0.75, 0.05]]) add(scene, new THREE.PlaneGeometry(ww, (WIN.y1 - WIN.y0) * 0.7), shineW, [Rm.x1 + 0.1, (WIN.y0 + WIN.y1) / 2, WIN.z0 + o * (WIN.z1 - WIN.z0)], [0, PI / 2, 0.35], 1, { group: 'winS', cast: false, noPass: true });
    // Gardinen (seitlich, gerafft)
    for (const z of [WIN.z0 - 0.18, WIN.z1 + 0.18]) { const cg = group(scene, [Rm.x1 - 0.06, FY + 2.22, z]); for (let k = 0; k < 4; k++) add(cg, new THREE.CylinderGeometry(0.045, 0.06, 1.95, 10).translate(0, -0.975, 0), mat('#f2c14e'), [0, 0, (k - 1.5) * 0.06], 0, 1, { group: 'curtain' }); }
    add(scene, new THREE.CylinderGeometry(0.012, 0.012, 1.9, 8), mat('#3f4450'), [Rm.x1 - 0.06, FY + 2.25, (WIN.z0 + WIN.z1) / 2], [PI / 2, 0, 0], 1, { group: 'rod' });
    // Heizkörper unterm Fenster
    add(scene, boxB(0.08, 0.5, 0.9), mat('#f4f4f6'), [Rm.x1 - 0.06, FY + 0.12, (WIN.z0 + WIN.z1) / 2], 0, 1, { group: 'radiator' });
    // Tür (Südwand) mit Zarge + Klinke
    { const dz = Rm.z1 - 0.025; add(scene, boxB(0.9, 2.02, 0.045), mat('#ffffff'), [0.95, FY + 0.002, dz], 0, 1, { group: 'door' });
      for (const [x, w, h, y] of [[0.47, 0.06, 2.1, 0], [1.43, 0.06, 2.1, 0], [0.95, 1.02, 0.06, 2.06]]) add(scene, boxB(w, h, 0.06), mat('#f4f4f6'), [x, FY + y, Rm.z1 - 0.03], 0, 1, { group: 'doorF' });
      add(scene, boxB(0.12, 0.025, 0.05), mat('#9aa0a8'), [0.6, FY + 1.02, dz - 0.04], 0, 1, { group: 'knob' }); }
    // Schreibtisch unterm Fenster + Stuhl + Lampe + Laptop + Stifte
    const wood = mat('#e8d2b0'), wood2 = mat('#c9a67c');
    const D = DESK; add(scene, boxB(D.d, 0.04, D.w), wood, [D.x, FY + D.h - 0.04, D.z], 0, 1, { group: 'desk' });
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(scene, boxB(0.045, D.h - 0.04, 0.045), wood2, [D.x + dx * (D.d / 2 - 0.04), FY, D.z + dz * (D.w / 2 - 0.04)], 0, 1, { group: 'desk' });
    add(scene, boxB(0.3, 0.018, 0.4), mat('#3f4450'), [D.x + 0.05, FY + D.h + 0.002, D.z + 0.42], 0, 1, { group: 'laptop' });
    add(scene, boxB(0.015, 0.24, 0.4), mat('#3f4450'), [D.x + 0.19, FY + D.h + 0.018, D.z + 0.42], [0, 0, 0.25], 1, { group: 'laptop' });
    add(scene, new THREE.CylinderGeometry(0.035, 0.03, 0.1, 12).translate(0, 0.05, 0), mat('#7fbf7f'), [D.x + 0.18, FY + D.h + 0.002, D.z - 0.5], 0, 1, { group: 'pens' });
    for (let k = 0; k < 4; k++) add(scene, new THREE.CylinderGeometry(0.004, 0.004, 0.14, 6), mat(['#e0574b', '#3f78bd', '#f2c14e', '#9b7fd0'][k]), [D.x + 0.18 + (k - 1.5) * 0.008, FY + D.h + 0.1, D.z - 0.5 + (k % 2) * 0.01], [0.1 * (k - 1.5), 0, 0.08], 1, { group: 'pen' + k });
    { const dl = group(scene, [D.x + 0.15, FY + D.h + 0.002, D.z + 0.0]); add(dl, new THREE.CylinderGeometry(0.06, 0.07, 0.02, 16), dark, [0, 0.01, 0], 0, 1, { group: 'dlamp' }); add(dl, new THREE.CylinderGeometry(0.01, 0.01, 0.36, 8).translate(0, 0.18, 0), dark, [0, 0.02, 0], [0, 0, -0.3], 1, { group: 'dlamp' });
      O.dlampHead = add(dl, new THREE.ConeGeometry(0.07, 0.1, 16, 1, true), mat('#e0574b', { side: THREE.DoubleSide }), [-0.11, 0.36, 0], [0, 0, 0.6], 1, { group: 'dlamp' }); }
    { const ch = group(scene, [D.x - 0.42, FY, D.z + 0.55], [0, -PI / 2 + 0.1, 0]); add(ch, boxB(0.44, 0.05, 0.44), mat('#e0574b'), [0, 0.45, 0], 0, 1, { group: 'chair' }); add(ch, boxB(0.44, 0.42, 0.05), mat('#e0574b'), [0, 0.5, -0.21], 0, 1, { group: 'chair' }); add(ch, new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8).translate(0, 0.21, 0), dark, [0, 0.01, 0], 0, 1, { group: 'chair' }); add(ch, new THREE.CylinderGeometry(0.24, 0.24, 0.03, 16), dark, [0, 0.015, 0], 0, 1, { group: 'chair' }); }
    // Bett (Westwand) mit Decke, Kissen
    { const bx = Rm.x0 + 0.5, bz = 1.05; add(scene, boxB(0.98, 0.32, 1.95), mat('#c9a67c'), [bx, FY + 0.002, bz], 0, 1, { group: 'bed' }); add(scene, boxB(0.92, 0.14, 1.9), mat('#ffffff'), [bx, FY + 0.32, bz], 0, 1, { group: 'mattress' });
      add(scene, boxB(0.96, 0.1, 1.3), mat('#7fb0e6'), [bx, FY + 0.43, bz + 0.3], 0, 1, { group: 'blanket' }); add(scene, boxB(0.6, 0.12, 0.32), mat('#f6e0a8'), [bx, FY + 0.44, bz - 0.72], 0, 1, { group: 'pillow' });
      add(scene, boxB(1.0, 0.75, 0.05), mat('#c9a67c'), [bx, FY + 0.002, Rm.z1 - 0.03], 0, 1, { group: 'bedH' }); }
    // Kleiderschrank (Westwand, hinten)
    { add(scene, boxB(0.6, 2.0, 1.1), mat('#f4f4f6'), [Rm.x0 + 0.31, FY + 0.002, -1.35], 0, 1, { group: 'wardrobe' }); add(scene, boxB(0.012, 1.9, 0.01), mat('#c9ccd4'), [Rm.x0 + 0.612, FY + 0.05, -1.35], 0, 1, { group: 'wardrobeL', cast: false });
      for (const z of [-1.42, -1.28]) add(scene, boxB(0.03, 0.2, 0.025), mat('#9aa0a8'), [Rm.x0 + 0.625, FY + 1.0, z], 0, 1, { group: 'wardrobeK' }); }
    // Teppich (zwei Lagen, getrennte Höhen), Poster, Regal über dem Bett, Sitzsack
    add(scene, new THREE.CylinderGeometry(0.85, 0.85, 0.012, 40), mat('#f6c9a8'), [0.3, FY + 0.004, 0.45], 0, 1, { group: 'rug', cast: false });
    add(scene, new THREE.CylinderGeometry(0.6, 0.6, 0.012, 40), mat('#f9dcc4'), [0.3, FY + 0.008, 0.45], 0, 1, { group: 'rug2', cast: false });
    add(scene, new THREE.SphereGeometry(0.34, 18, 12), mat('#9b7fd0'), [0.75, FY + 0.22, 1.35], 0, [1, 0.7, 1], { group: 'beanbag' });
    const posterTex = (bg, fg) => canvasTex(128, 180, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.beginPath(); g.arc(w / 2, h * 0.42, 36, 0, 7); g.fill(); g.fillRect(16, h * 0.75, w - 32, 12); g.fillRect(28, h * 0.84, w - 56, 8); });
    add(scene, box(0.42, 0.6, 0.012), new THREE.MeshLambertMaterial({ map: posterTex('#3f78bd', '#f2c14e') }), [-0.1, FY + 1.75, Rm.z1 - 0.008], 0, 1, { group: 'poster1', cast: false });
    add(scene, box(0.012, 0.5, 0.36), new THREE.MeshLambertMaterial({ map: posterTex('#7fbf7f', '#ffffff') }), [Rm.x0 + 0.008, FY + 1.55, 0.6], 0, 1, { group: 'poster2', cast: false });
    add(scene, box(0.42, 0.3, 0.012), new THREE.MeshLambertMaterial({ map: posterTex('#e9a66a', '#7a4a2a') }), [0.6, FY + 1.75, Rm.z0 + 0.008], 0, 1, { group: 'poster3', cast: false });
    for (let k = 0; k < 2; k++) { add(scene, boxB(0.24, 0.025, 0.9), mat('#c9a67c'), [Rm.x0 + 0.12, FY + 1.3 + k * 0.4, 1.1], 0, 1, { group: 'wshelf' });
      for (let b = 0; b < 7; b++) add(scene, boxB(0.18, 0.2 + (b % 3) * 0.04, 0.05 + (b % 2) * 0.02), mat(['#e0574b', '#3f78bd', '#f2c14e', '#7fbf7f', '#9b7fd0'][(b + k) % 5]), [Rm.x0 + 0.12, FY + 1.327 + k * 0.4, 0.75 + b * 0.1], 0, 1, { group: 'wbook' + ((b + k) % 5) }); }
    // Kommode an der Rückwand (Schubladen) – darauf entsteht das Terrarium; daneben Futterboxen + Sprühflasche
    { const K = KOM, kw = K.x1 - K.x0, kd = K.z1 - K.z0; add(scene, boxB(kw, K.h - 0.002, kd), mat('#f4f4f6'), [(K.x0 + K.x1) / 2, FY + 0.002, (K.z0 + K.z1) / 2], 0, 1, { group: 'kom' });
      for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { add(scene, boxB(kw / 2 - 0.03, 0.22, 0.012), mat('#e9edf1'), [K.x0 + kw / 4 + c * kw / 2, FY + 0.06 + r * 0.25, K.z1 + 0.006], 0, 1, { group: 'komD' + r + c, cast: false });
        add(scene, boxB(0.1, 0.02, 0.025), mat('#9aa0a8'), [K.x0 + kw / 4 + c * kw / 2, FY + 0.15 + r * 0.25, K.z1 + 0.02], 0, 1, { group: 'komK', cast: false }); } }
    add(scene, new THREE.CylinderGeometry(0.17, 0.13, 0.32, 16).translate(0, 0.16, 0), mat('#e9e9ef'), [0.3, FY + 0.002, Rm.z0 + 0.25], 0, 1, { group: 'plant' }); add(scene, new THREE.SphereGeometry(0.3, 14, 10), mat('#6aa85e'), [0.3, FY + 0.6, Rm.z0 + 0.25], 0, [1, 1.3, 1], { group: 'plant' });
    // Deckenlampe (leuchtet abends)
    O.ceilLampM = new THREE.MeshLambertMaterial({ color: '#fff3c2', emissive: '#ffe2a0', emissiveIntensity: 0.25 });
    add(scene, new THREE.SphereGeometry(0.16, 18, 10, 0, PI * 2, 0, PI / 2), O.ceilLampM, [0.2, FY + Rm.h - 0.18, 0.2], [PI, 0, 0], 1, { group: 'clamp', cast: false });
    add(scene, new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6), dark, [0.2, FY + Rm.h - 0.08, 0.2], 0, 1, { group: 'clampC' }); }

  // ================= Einzug: Faunabox auf dem Schreibtisch (mit Sand – falsch) + Sand-Sack =================
  { const F = FBOX, B = group(scene, [F.x, FY + DESK.h, F.z]); O.fbox = B;
    const pl = mat('#bfe3ef'), pl2 = mat('#a9d4e4');
    add(B, boxB(F.d, 0.012, F.w), pl2, [0, 0.002, 0], 0, 1, { group: 'fbox' });
    for (const s of [-1, 1]) { add(B, boxB(F.d, F.h, 0.012), pl, [0, 0.002, s * (F.w / 2 - 0.006)], 0, 1, { group: 'fbox' }); add(B, boxB(0.012, F.h, F.w - 0.024), pl, [s * (F.d / 2 - 0.006), 0.002, 0], 0, 1, { group: 'fbox' }); }
    const sandT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#f0d9a0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { g.fillStyle = ['#e3c886', '#f7e6b8', '#d9bb78'][i % 3]; g.fillRect((i * 37) % w, (i * 71) % h, 2, 2); } }, [2, 2]);
    O.sandT = sandT;
    add(B, boxB(F.d - 0.024, 0.03, F.w - 0.024), mat('#ffffff', { map: sandT }), [0, 0.014, 0], 0, 1, { group: 'fboxSand', cast: false });
    O.fboxLid = group(B, [0, F.h + 0.004, 0]); add(O.fboxLid, boxB(F.d + 0.02, 0.022, F.w + 0.02), mat('#6aa85e'), [0, 0, 0], 0, 1, { group: 'fboxL' });
    for (let k = 0; k < 5; k++) add(O.fboxLid, box(0.012, 0.003, F.w * 0.7), dark, [-0.08 + k * 0.04, 0.023, 0], 0, 1, { group: 'fboxV', cast: false });
    // Sand-Sack „TERRARIEN-SAND“
    O.sandBag = group(scene, [F.x + 0.02, FY + DESK.h, F.z + 0.42]);
    const st = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f4ead2'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9a66a'; g.fillRect(0, 150, w, 106); g.fillStyle = '#1a1a21'; g.font = '800 40px Poppins, sans-serif'; g.textAlign = 'center'; g.fillText('TERRARIEN', w / 2, 70); g.fillText('SAND', w / 2, 118); g.fillStyle = '#c9864a'; for (let i = 0; i < 60; i++) g.fillRect((i * 53) % w, 160 + (i * 31) % 90, 5, 5); });
    add(O.sandBag, boxB(0.14, 0.24, 0.2).translate(0, 0, 0), new THREE.MeshLambertMaterial({ map: st }), [0, 0.003, 0], [0, -PI / 2, 0], 1, { group: 'sandBag' });
    add(O.sandBag, new THREE.CylinderGeometry(0.07, 0.07, 0.2, 12, 1, false, 0, PI), mat('#f4ead2'), [0, 0.243, 0], [PI / 2, 0, PI / 2], [1, 1, 0.4], { group: 'sandBag' });
    // Sandkörnchen, die er beim Schnappen mitschluckt
    O.grains = []; for (let i = 0; i < 7; i++) O.grains.push(add(scene, new THREE.SphereGeometry(0.0035, 8, 6), mat(['#e3c886', '#d9bb78', '#f0d9a0'][i % 3]), [0, 0, 0], 0, 1, { group: 'grain' + (i % 3), cast: false })); }

  // ================= Terrarium =================
  { const tw = T.tw, w = T.x1 - T.x0, d = T.z1 - T.z0, tx = (T.x0 + T.x1) / 2, tz = (T.z0 + T.z1) / 2, y = T.y;
    const woodT = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#d9a86c'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(150,100,50,0.25)'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(0, i * 19 + 4); g.bezierCurveTo(W * 0.3, i * 19 + 10, W * 0.6, i * 19 - 4, W, i * 19 + 6); g.stroke(); } });
    const woodM = mat('#ffffff', { map: woodT }), woodIn = mat('#e2b57c');
    O.tBase = add(scene, boxB(w, 0.02, d), woodM, [tx, y + 0.002, tz], 0, 1, { group: 'tBase' });
    O.tFloor = add(scene, boxB(w - 2 * tw, 0.002, d - tw - 0.006), mat('#f2efe8'), [tx, y + 0.0205, tz + tw / 2 - 0.003], 0, 1, { group: 'tFloor', cast: false });   // glatte Melaminplatte
    O.tSides = [-1, 1].map(s => add(scene, boxB(tw, T.h - 0.02, d), woodM, [tx + s * (w / 2 - tw / 2), y + 0.022, tz], 0, 1, { group: 'tSide' + s }));
    O.tBack = add(scene, boxB(w - 2 * tw, T.h - 0.02, tw), woodIn, [tx, y + 0.022, T.z0 + tw / 2], 0, 1, { group: 'tBack' });
    O.tRailB = add(scene, boxB(w - 2 * tw, 0.075, 0.02), woodM, [tx, y + 0.022, T.z1 - 0.01], 0, 1, { group: 'tRailB' });     // Leiste unten vorne (hält den Boden)
    O.tRailT = add(scene, boxB(w + 0.006, 0.035, d + 0.006), woodM, [tx, y + T.h - 0.013, tz], 0, 1, { group: 'tRailT' });
    O.tRailT.visible = false;
    // obere Rahmenleisten (vorne + hinten + seitlich) als eigene Teile, 4/6 mm über den Wänden (kein bündiges Flackern)
    O.tTop = [];
    for (const [px, pz, sw, sd, dy] of [[tx, T.z1 - 0.012, w + 0.008, 0.024, 0.004], [tx, T.z0 + 0.012, w + 0.008, 0.024, 0.006], [T.x0 + 0.012, tz, 0.024, d - 0.05, 0.005], [T.x1 - 0.012, tz, 0.024, d - 0.05, 0.005]])
      O.tTop.push(add(scene, boxB(sw, 0.03, sd), woodM, [px, y + T.h - 0.028 + dy, pz], 0, 1, { group: 'tTop' }));
    // Glasscheiben vorne: zwei Schiebescheiben (nur dünne dunkle Kanten + Glanzstreifen, Nils 07.12.)
    O.glass = [-1, 1].map(s => { const g = group(scene, [tx + s * (w / 4 - 0.004), y + 0.097, T.z1 - (s < 0 ? 0.004 : 0.011)]);
      const gw = w / 2 + 0.02, gh = T.h - 0.13;
      for (const [px, py, pw, ph] of [[-gw / 2 + 0.004, 0, 0.008, gh], [gw / 2 - 0.004, 0, 0.008, gh], [0, gh - 0.004, gw, 0.008]]) add(g, boxB(pw, ph, 0.005).translate(0, 0, 0), mat('#2f333b'), [px, py, 0], 0, 1, { group: 'glassE' + s, cast: false });
      add(g, new THREE.CylinderGeometry(0.008, 0.008, 0.006, 12), mat('#2f333b'), [s * -(gw / 2 - 0.04), gh * 0.45, 0.004], [PI / 2, 0, 0], 1, { group: 'glassG' + s, cast: false });
      const sh = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }); const shine = group(g);
      for (const [o, ww] of [[-0.3, 0.035], [-0.2, 0.014], [0.22, 0.028]]) add(shine, new THREE.PlaneGeometry(ww, gh * 0.8).translate(0, gh * 0.45, 0), sh, [o * gw, 0, 0.002], [0, 0, 0.35], 1, { group: 'shine', cast: false, noPass: true });
      g.userData.shine = shine; return g; });
    // Lüftungsgitter oben: Rahmen + Gitter (Textur mit Alpha)
    O.mesh = group(scene, [tx, y + T.h + 0.006, tz]);
    { const gt = canvasTex(256, 128, (g, W, H) => { g.clearRect(0, 0, W, H); g.strokeStyle = '#2f333b'; g.lineWidth = 3; for (let x = 0; x <= W; x += 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let yy = 0; yy <= H; yy += 10) { g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke(); } });
      gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(1, 1);
      add(O.mesh, new THREE.PlaneGeometry(w - 0.04, d - 0.04).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ map: gt, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }), [0, 0.004, 0], 0, 1, { group: 'meshG', cast: false, noPass: true });
      for (const [px, pz, sw, sd] of [[0, -d / 2 + 0.012, w, 0.024], [0, d / 2 - 0.012, w, 0.024], [-w / 2 + 0.012, 0, 0.024, d - 0.048], [w / 2 - 0.012, 0, 0.024, d - 0.048]]) add(O.mesh, boxB(sw, 0.012, sd), mat('#2f333b'), [px, 0, pz], 0, 1, { group: 'meshF' }); }
    // Lehmboden (steigt) + Steinplatten
    const lehmT = canvasTex(128, 128, (g, W, H) => { g.fillStyle = '#c98f5c'; g.fillRect(0, 0, W, H); for (let i = 0; i < 220; i++) { g.fillStyle = ['#bb8250', '#d49b68', '#b07848'][i % 3]; g.fillRect((i * 37) % W, (i * 59) % H, 3, 3); } }, [3, 2]);
    O.lehm = add(scene, boxB(w - 2 * tw - 0.002, 1, TI.z1 - TI.z0 - 0.002), mat('#ffffff', { map: lehmT }), [tx, TB + 0.0005, (TI.z0 + TI.z1) / 2], 0, [1, 0.001, 1], { group: 'lehm', cast: false });
    const slateMs = ['#a8a39c', '#9a958e', '#b5afa6', '#8f8a84'].map(c => mat(c));
    const PL = [[-0.88, -1.69, 0.09, 0.07, 0.3], [-0.72, -1.67, 0.075, 0.06, 1.1], [-0.56, -1.70, 0.08, 0.065, 0.5], [-0.42, -1.67, 0.07, 0.06, 2.0], [-0.3, -1.71, 0.075, 0.065, 0.9], [-0.64, -1.81, 0.07, 0.05, 1.7], [-0.47, -1.80, 0.065, 0.05, 0.2], [-0.8, -1.82, 0.06, 0.05, 2.6]];
    O.plates = PL.map(([x, z, rx, rz, r], i) => { const g = new THREE.CylinderGeometry(1, 1, 1, 7); const m = add(scene, g, slateMs[i % 4], [x, GY + 0.002, z], [0, r, 0], [rx, 0.008, rz], { group: 'plate' + i }); m.userData.s = [rx, 0.008, rz]; return m; });
    // Wärmegefälle: Lampe (Klemm-Reflektor auf dem Gitter links) + Lichtkegel + Sonnenstein + 2 Thermometer
    O.lamp = group(scene, [T.x0 + 0.17, y + T.h + 0.018, TI.z1 - 0.14]);
    add(O.lamp, new THREE.CylinderGeometry(0.035, 0.065, 0.075, 20, 1, true).translate(0, 0.038, 0), mat('#3f4450', { side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'lamp' });
    add(O.lamp, new THREE.CylinderGeometry(0.035, 0.035, 0.012, 20), mat('#3f4450'), [0, 0.078, 0], 0, 1, { group: 'lamp' });
    add(O.lamp, new THREE.CylinderGeometry(0.01, 0.01, 0.05, 8).translate(0, 0.025, 0), mat('#3f4450'), [0, 0.084, 0], 0, 1, { group: 'lamp' });
    O.bulbM = new THREE.MeshLambertMaterial({ color: '#fff3c2', emissive: '#ffd27a', emissiveIntensity: 0 });
    add(O.lamp, new THREE.SphereGeometry(0.03, 14, 10), O.bulbM, [0, 0.03, 0], 0, 1, { group: 'bulb', cast: false });
    O.coneM = new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
    O.cone = add(scene, new THREE.CylinderGeometry(0.05, 0.12, 1, 24, 1, true).translate(0, -0.5, 0), O.coneM, [T.x0 + 0.17, y + T.h, TI.z1 - 0.14], 0, [1, 0.001, 1], { group: 'cone', cast: false, noPass: true, receive: false });
    O.bask = group(scene, [T.x0 + 0.17, GY, TI.z1 - 0.14]);
    for (const [px, pz] of [[-0.05, -0.03], [0.05, 0.03]]) add(O.bask, new THREE.SphereGeometry(1, 10, 8), slateMs[1], [px, 0.012, pz], 0, [0.03, 0.022, 0.03], { group: 'baskS' });
    add(O.bask, new THREE.CylinderGeometry(1, 1, 1, 8), slateMs[0], [0, 0.036, 0], [0, 0.4, 0], [0.11, 0.012, 0.09], { group: 'baskT' });
    O.therms = [[T.x0 + 0.1, '#ff6b5e'], [T.x1 - 0.1, '#7fd0ff']].map(([x, c]) => { const g = group(scene, [x, TB + 0.33, ROCKZ + 0.004]);
      add(g, boxB(0.05, 0.03, 0.008), mat('#f4f4f6'), [0, 0, 0], 0, 1, { group: 'therm' + c, cast: false });
      add(g, box(0.04, 0.018, 0.002), new THREE.MeshBasicMaterial({ color: c }), [0, 0.015, 0.0045], 0, 1, { group: 'thermD' + c, cast: false }); return g; });
    // Verstecke: warm (Steinhöhle links hinten), kühl (Korkröhre rechts hinten), feucht (Box mit Moos, Mitte)
    const stoneM = mat('#8f8a84'), stoneM2 = mat('#a8a39c');
    O.caveW = group(scene, [T.x0 + 0.13, GY, TI.z0 + 0.11]);
    { const cg = new THREE.SphereGeometry(0.085, 20, 12, 0, PI * 2, 0, PI / 2); add(O.caveW, cg, mat('#9a6f55'), [0, 0, 0], [0, 0, 0], [1.2, 0.9, 1.0], { group: 'caveW' });
      add(O.caveW, new THREE.CircleGeometry(0.032, 16), mat('#2a2522'), [0.0, 0.028, 0.0853], 0, [1.1, 1, 1], { group: 'caveWH', cast: false, noPass: true });
      for (const [px, pz, s] of [[0.06, 0.04, 0.02], [-0.07, 0.03, 0.017]]) add(O.caveW, new THREE.SphereGeometry(1, 8, 6), stoneM2, [px, 0.008, pz + 0.02], 0, [s, s * 0.7, s], { group: 'caveWS' }); }
    O.caveC = group(scene, [T.x1 - 0.13, GY, TI.z0 + 0.1], [0, 0.15, 0]);
    { const corkT = canvasTex(128, 64, (g, W, H) => { g.fillStyle = '#7a5a3c'; g.fillRect(0, 0, W, H); g.fillStyle = '#5f4430'; for (let i = 0; i < 40; i++) g.fillRect((i * 29) % W, (i * 17) % H, 9, 3); });
      const cg = new THREE.CylinderGeometry(0.055, 0.06, 0.17, 18, 1, true, -PI / 2, PI); cg.rotateZ(PI / 2); add(O.caveC, cg, mat('#ffffff', { map: corkT, side: THREE.DoubleSide }), [0, 0.002, 0], [0, 0, 0], 1, { group: 'caveC' }); }
    O.caveF = group(scene, [(T.x0 + T.x1) / 2 - 0.04, GY, TI.z0 + 0.1]);
    { add(O.caveF, boxB(0.15, 0.075, 0.12), mat('#8fc9b3'), [0, 0.001, 0], 0, 1, { group: 'caveF' });
      add(O.caveF, new THREE.CircleGeometry(0.03, 16), mat('#2a2522'), [0.0, 0.035, 0.0606], 0, 1, { group: 'caveFH', cast: false, noPass: true });
      O.caveFLid = add(O.caveF, boxB(0.16, 0.014, 0.13), mat('#5f9f7a'), [0, 0.078, 0], 0, 1, { group: 'caveFL' });
      O.moss = []; for (let k = 0; k < 6; k++) O.moss.push(add(O.caveF, new THREE.SphereGeometry(1, 10, 6, 0, PI * 2, 0, PI / 2), mat(['#5f9f55', '#6aa85e', '#4f8f4a'][k % 3]), [-0.05 + (k % 3) * 0.05, 0.092, -0.03 + Math.floor(k / 3) * 0.06], 0, [0.03, 0.016, 0.028], { group: 'moss' + (k % 3) })); }
    // Kletterwand: Felsplatten an der Rückwand, Vorsprünge, Wurzel quer
    const rockT = canvasTex(128, 128, (g, W, H) => { g.fillStyle = '#b8a88f'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(90,75,60,0.22)'; g.lineWidth = 5; for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo((i * 41) % W, 0); g.lineTo((i * 67) % W, H); g.stroke(); } for (let i = 0; i < 120; i++) { g.fillStyle = ['#a8987f', '#c7b8a0'][i % 2]; g.fillRect((i * 37) % W, (i * 53) % H, 4, 4); } });
    O.rocks = []; const RW = (TI.x1 - TI.x0) / 4;
    for (let c = 0; c < 4; c++) for (let r = 0; r < 2; r++) { const m = add(scene, boxB(RW - 0.004, 0.19, 0.028), mat('#ffffff', { map: rockT }), [TI.x0 + RW * (c + 0.5), GY + r * 0.192, TI.z0 + 0.014], [0, 0, 0], 1, { group: 'rock' + ((c + r) % 2) }); O.rocks.push(m); }
    const LED = [[-0.86, 0.2, 0.06], [-0.66, 0.29, 0.05], [-0.5, 0.17, 0.055], [-0.34, 0.27, 0.05], [-0.24, 0.12, 0.045]];
    O.ledges = LED.map(([x, yy, s], i) => { const m = add(scene, new THREE.CylinderGeometry(1, 1.15, 1, 7), stoneM2, [x, GY + yy, ROCKZ + s * 0.75], [0, i * 0.7, 0], [s, 0.018, s * 0.75], { group: 'ledge' + i }); m.userData.s = [s, 0.018, s * 0.75]; return m; });
    O.root = group(scene, [(T.x0 + T.x1) / 2, GY + 0.16, TI.z0 + 0.2], [0, 0, 0.32]);
    { const rm = mat('#8a6a4a'); const rg = new THREE.CylinderGeometry(0.016, 0.022, 0.86, 10); rg.rotateZ(PI / 2); O.rootBar = add(O.root, rg, rm, [0, 0, 0], 0, 1, { group: 'root' });
      for (const [px, a, l] of [[-0.15, 0.8, 0.09], [0.12, -0.7, 0.08], [0.28, 0.9, 0.06]]) { const bg = new THREE.CylinderGeometry(0.007, 0.011, l, 8); bg.translate(0, l / 2, 0); add(O.root, bg, rm, [px, 0.01, 0], [0, 0, a], 1, { group: 'root' }); } }
    // Futterstelle: glattes Schälchen mit Heimchen, Kalk-Schälchen, Wasserschale
    const dishGeo = (r, h) => { const g = new THREE.CylinderGeometry(r, r * 0.88, h, 24, 1, true); g.translate(0, h / 2, 0); return g; };
    O.dishes = [[T.x1 - 0.2, TI.z1 - 0.13, 0.045, '#f4f4f6'], [T.x1 - 0.09, TI.z1 - 0.11, 0.028, '#f2c14e'], [T.x1 - 0.14, TI.z1 - 0.21, 0.04, '#7fb0e6']].map(([x, z, r, c], k) => { const g = group(scene, [x, GY + 0.004, z]);
      add(g, dishGeo(r, 0.022), mat(c, { side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'dish' + k }); add(g, new THREE.CylinderGeometry(r * 0.88, r * 0.88, 0.004, 24), mat(c), [0, 0.002, 0], 0, 1, { group: 'dish' + k });
      if (k === 1) add(g, new THREE.CylinderGeometry(r * 0.82, r * 0.82, 0.008, 20), mat('#ffffff'), [0, 0.006, 0], 0, 1, { group: 'calc', cast: false });
      if (k === 2) add(g, new THREE.CylinderGeometry(r * 0.84, r * 0.84, 0.004, 20), new THREE.MeshLambertMaterial({ color: '#bfe6f5' }), [0, 0.014, 0], 0, 1, { group: 'water', cast: false });
      return g; });
    O.crickets = []; for (let i = 0; i < 4; i++) { const c = makeCricket(); scene.add(c); O.crickets.push(c); } }

  // ================= Licht =================
  O.amb = new THREE.AmbientLight('#ffffff', 0.62 * PI); scene.add(O.amb);
  O.hemi = new THREE.HemisphereLight('#ffffff', '#e8dccb', 0.14 * PI); scene.add(O.hemi);
  O.sun = new THREE.DirectionalLight('#fff6e8', 0.42 * PI);
  O.sun.castShadow = true; O.sun.shadow.mapSize.set(2048, 2048);
  O.sun.shadow.radius = 12; O.sun.shadow.blurSamples = 12; O.sun.shadow.bias = -0.0006;
  scene.add(O.sun, O.sun.target);
  // Straßenlaternen-Köpfe (leuchten abends)
  O.lampM = new THREE.MeshLambertMaterial({ color: '#fff3c2', emissive: '#ffd98a', emissiveIntensity: 0 });
  (O.lampHeads || []).forEach(p => addS(statics, new THREE.SphereGeometry(0.22, 12, 8), O.lampM, p, 0, 1, 'lampH', NC));
  mergeStatics(statics);
  O.leo = makeLeo(); scene.add(O.leo);
  return O;
}

// ---------------- Heimchen (~3 cm) ----------------
export function makeCricket() {
  const G = { group: 'cricket', cast: false }, b = mat('#8a6a3c'), d = mat('#5f4428');
  const root = new THREE.Group();
  add(root, new THREE.SphereGeometry(1, 10, 8), b, [0, 0.006, -0.004], 0, [0.0055, 0.0048, 0.012], G);
  add(root, new THREE.SphereGeometry(1, 10, 8), d, [0, 0.007, 0.009], 0, [0.0048, 0.0045, 0.005], G);
  for (const s of [-1, 1]) { const lg = new THREE.CylinderGeometry(0.0012, 0.0012, 0.014, 5); lg.translate(0, 0.007, 0); add(root, lg, d, [s * 0.004, 0.003, -0.006], [-1.0, 0, s * 0.5], 1, G);
    const an = new THREE.CylinderGeometry(0.0004, 0.0004, 0.02, 4); an.translate(0, 0.01, 0); add(root, an, d, [s * 0.002, 0.009, 0.012], [1.1, 0, s * 0.4], 1, { group: 'cricketA', cast: false, noPass: true }); }
  return root;
}

// ---------------- Leopardgecko (+z = vorne, Länge ~0,22 m) ----------------
const NSEG = 10;
export function makeLeo() {
  const Gp = { group: 'leo' }, body = mat('#f7d264'), body2 = mat('#f2c14e'), belly = mat('#fbefd0'), spot = mat('#3a3330'), eyeM = mat('#2a2522'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), tongueM = mat('#ff8fa8');
  const root = new THREE.Group(); const segs = []; let parent = root;
  const LEN = [0, 0.028, 0.025, 0.024, 0.022, 0.02, 0.018, 0.016, 0.015, 0.013];
  const RAD = [0.024, 0.02, 0.022, 0.021, 0.019, 0.019, 0.017, 0.014, 0.01, 0.006];   // dicker Schwanz (Fettspeicher)
  for (let i = 0; i < NSEG; i++) { const s = new THREE.Group(); s.position.set(0, i ? 0 : 0.022, -LEN[i]); parent.add(s);
    if (i) { const tail = i >= 5; add(s, new THREE.SphereGeometry(1, 16, 12), tail && i % 2 ? mat('#f6f0de') : body, [0, 0, 0], 0, [RAD[i], RAD[i] * 0.74, (LEN[Math.min(i + 1, NSEG - 1)] || 0.012) * 0.9 + 0.008], Gp);
      if (!tail) { add(s, new THREE.SphereGeometry(1, 12, 8), belly, [0, -RAD[i] * 0.35, 0], 0, [RAD[i] * 0.85, RAD[i] * 0.45, LEN[Math.min(i + 1, NSEG - 1)] * 0.8 + 0.006], Gp);
        for (let k = 0; k < 4; k++) { const a = (k - 1.5) * 0.62; add(s, new THREE.SphereGeometry(1, 8, 6), spot, [Math.sin(a) * RAD[i] * 0.8, Math.cos(a) * RAD[i] * 0.62, (k % 2 ? 0.005 : -0.004)], 0, [0.0045, 0.0026, 0.0045], { ...Gp, cast: false }); } }
      else { for (let k = 0; k < 3; k++) { const a = (k - 1) * 0.8; add(s, new THREE.SphereGeometry(1, 8, 6), spot, [Math.sin(a) * RAD[i] * 0.8, Math.cos(a) * RAD[i] * 0.62, 0.002], 0, [0.0036, 0.0022, 0.0036], { ...Gp, cast: false }); } } }
    segs.push(s); parent = s; }
  const head = segs[0];
  add(head, new THREE.SphereGeometry(1, 22, 16), body, [0, 0.002, 0.008], 0, [0.027, 0.018, 0.033], Gp);
  for (const [x, y, z] of [[0.011, 0.018, -0.006], [-0.01, 0.019, 0.003], [0.0, 0.02, 0.016], [-0.017, 0.014, -0.012], [0.018, 0.014, 0.006], [-0.006, 0.017, -0.018], [0.01, 0.016, 0.024], [-0.013, 0.014, 0.022]]) add(head, new THREE.SphereGeometry(1, 8, 6), spot, [x, y, z], 0, [0.0045, 0.0026, 0.0045], { ...Gp, cast: false });
  const jaw = group(head, [0, -0.004, 0.0]);
  add(jaw, new THREE.SphereGeometry(1, 16, 10), belly, [0, -0.004, 0.014], 0, [0.022, 0.009, 0.026], Gp);
  const tongue = add(jaw, new THREE.SphereGeometry(1, 10, 6), tongueM, [0, -0.001, 0.036], 0, [0.006, 0.003, 0.008], { group: 'leoT', cast: false });
  const smile = new THREE.TorusGeometry(0.019, 0.0011, 6, 20, PI * 0.55); smile.rotateZ(PI + PI * 0.22); smile.rotateX(-1.15);
  add(head, smile, eyeM, [0, 0.003, 0.027], 0, 1, { group: 'leoM', cast: false, noPass: true });
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.02, 0.009, 0.016]);
    add(e, new THREE.SphereGeometry(0.0095, 16, 12), eyeM, [0, 0, 0], 0, 1, Gp); add(e, new THREE.SphereGeometry(0.003, 8, 6), white, [sx * 0.003, 0.0038, 0.006], 0, 1, { ...Gp, cast: false });
    const lid = add(e, new THREE.SphereGeometry(0.0102, 16, 12, 0, PI * 2, 0, PI / 2), body, [0, 0, 0], 0, 1, Gp); lid.visible = false; return { e, lid }; });
  const legs = [];
  for (const [si, sz] of [[1, 1], [4, -1]]) for (const sx of [-1, 1]) { const lg = group(segs[si], [sx * 0.018, -0.006, 0]);
    const ug = new THREE.CylinderGeometry(0.0055, 0.005, 0.022, 8); ug.rotateZ(PI / 2); ug.translate(sx * 0.011, 0, 0); add(lg, ug, body2, [0, 0, 0], 0, 1, Gp);
    const low = group(lg, [sx * 0.021, 0, 0]); const g2 = new THREE.CylinderGeometry(0.005, 0.0045, 0.018, 8); g2.translate(0, -0.009, 0); add(low, g2, body2, [0, 0, 0], 0, 1, Gp);
    for (let f = -2; f <= 2; f++) add(low, new THREE.SphereGeometry(1, 8, 6), body2, [sx * 0.002 + f * 0.0032, -0.018, 0.004 - Math.abs(f) * 0.0012], [0, f * 0.35, 0], [0.0018, 0.0016, 0.0055], Gp);
    lg.userData = { sx, sz, low }; legs.push(lg); }
  root.userData = { segs, head, eyes, jaw, tongue, legs };
  return root;
}
// p: { x, y, z, rot, pitch, tf, walk, snap, look, lookUp, sleep, blink, slip, lick, show, curl }
export function poseLeo(S, p) {
  const u = S.userData, tf = p.tf || 0;
  S.visible = p.show !== 0;
  S.position.set(p.x, p.y || 0, p.z); S.rotation.set(0, p.rot || 0, 0); S.rotateX(-(p.pitch || 0));
  const walk = p.walk || 0, snap = p.snap || 0, slip = p.slip || 0, gait = tf * 7;
  u.segs.forEach((s, i) => { if (!i) return; const k = i / NSEG;
    s.rotation.y = walk * Math.sin(gait - i * 0.55) * 0.13 * (0.4 + k) + Math.sin(tf * 1.2 + i * 0.5) * 0.03 * (1 - walk) * k * 2 + (p.curl || 0) * 0.22 * (i >= 4 ? 1 : 0) + slip * Math.sin(tf * 11 - i) * 0.12 * k;
    s.rotation.x = (p.pitch || 0) * 0.0; });
  u.segs[0].position.y = 0.022 + walk * Math.abs(Math.sin(gait)) * 0.0015 - (p.sleep || 0) * 0.006;
  u.head.rotation.set(-snap * 0.25 - (p.lookUp || 0) + (p.sleep || 0) * 0.12, (p.look || 0) + walk * Math.sin(gait + 0.5) * 0.07, 0);
  u.head.position.z = snap * 0.012;
  u.jaw.rotation.x = snap * 0.45 + (p.lick || 0) * 0.2;
  u.tongue.visible = (p.lick || 0) > 0.05; u.tongue.position.z = 0.03 + (p.lick || 0) * 0.012;
  const shut = Math.max(p.sleep || 0, p.blink || 0); u.eyes.forEach(({ lid }) => { lid.visible = shut > 0.05; lid.rotation.x = -PI / 2 + shut * PI / 2 * 0.98; });
  u.legs.forEach(lg => { const { sx, sz, low } = lg.userData, phase = (sx * sz > 0 ? 0 : PI);
    lg.rotation.set(0, walk * Math.sin(gait + phase) * 0.6 * sx + slip * Math.sin(tf * 13 + phase) * 0.6 * sx, -sx * 0.22 + walk * Math.max(0, Math.sin(gait + phase + 1.2)) * 0.4 * sx + slip * sx * 0.45);
    low.rotation.set(0, 0, sx * 0.28 - slip * sx * 0.25 + (p.sleep || 0) * sx * 0.25); });
}
function mergeStatics(root) {
  root.updateMatrixWorld(true);
  const buckets = new Map(); const toRemove = [];
  root.traverse(o => {
    if (!o.isMesh || !o.userData.merge) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    let g = o.geometry.clone().applyMatrix4(o.matrixWorld);
    g = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (Array.isArray(o.material)) {
      o.geometry.groups.forEach(gr => {
        const part = new THREE.BufferGeometry();
        for (const k of ['position', 'normal', 'uv']) { const a = g.attributes[k]; if (!a) continue; part.setAttribute(k, new THREE.BufferAttribute(a.array.slice(gr.start * a.itemSize, (gr.start + gr.count) * a.itemSize), a.itemSize)); }
        const key = mats[gr.materialIndex].uuid + '|' + o.userData.merge;
        if (!buckets.has(key)) buckets.set(key, { m: mats[gr.materialIndex], gs: [], k: o.userData.merge, cast: o.castShadow });
        buckets.get(key).gs.push(part);
      });
    } else {
      const key = o.material.uuid + '|' + o.userData.merge;
      if (!buckets.has(key)) buckets.set(key, { m: o.material, gs: [], k: o.userData.merge, cast: o.castShadow });
      buckets.get(key).gs.push(g);
    }
    toRemove.push(o);
  });
  toRemove.forEach(o => o.parent.remove(o));
  for (const { m, gs, k, cast } of buckets.values()) {
    const merged = mergeGeometries(gs.map(g => { if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }), false);
    const mesh = new THREE.Mesh(merged, m); mesh.castShadow = cast; mesh.receiveShadow = true; mesh.userData.lineGroup = 'm_' + k;
    root.add(mesh);
  }
}
