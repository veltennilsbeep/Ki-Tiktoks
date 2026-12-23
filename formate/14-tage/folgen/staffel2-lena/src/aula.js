// Staffel 2 „Lena“ – Finale (F16/F17): Aula der Schule mit Abiball-Deko + Schulhof bei Nacht. Gebaut im Lauf „Lena F16“ (23.12.).
// buildAula(E) → A. Liegt bei AX = 1700 (weit weg von allen anderen Orten, Abstand ≥ 250). Lokale Koordinaten, Weltpunkt: A.w(x, y, z).
//   Innen (Boden y = FY = 0,45): Halle x −10 … 10, z −16 … 0, Höhe 6,2. Eingangstür in der Front (z = 0, x −1,2 … 1,2).
//     Bühne hinten (z −16 … −12,6, Höhe 0,9) mit Vorhang + Banner „ABIBALL 2026“, Ballons, DJ-Pult; Tanzfläche Mitte (x −4 … 4, z −11 … −4).
//     Säulen A.cols (x ±5,2, z −3 / −8 / −12,5) mit Lichterketten-Spiralen; hinter A.SAEULE (rechts, z −8) steht Jonas mit Kumpels (Platz A.HINTER).
//     Punsch-Tisch links (A.PUNSCH, x −8,4, z −5,5): Bowle mit Kelle, Gläser. Runde Tische mit Kerzen, Lichterketten unter der Decke, Discokugel.
//   Außen (Boden y = 0): Eingang mit Vordach + 3 Stufen (z 0 … 1,35), Schulhof z 1,35 … 22 (Fahrradständer A.RAD, Laternen, Bäume, Bänke, Basketballkorb),
//     Zaun/Hecke, Gehweg + Straße (z 24,5 … 31,5) mit Autos, Häuser gegenüber, Nachbarhäuser links/rechts, Häuser- und Hügelring am Horizont.
//   A.setInside(on): schaltet Innenlichter (Punktlichter) passend zur Einstellung (innen hell, außen nur Eingangsglühen).
// Requisiten (auch für F17): makeFahrrad({ farbe }) (Korb vorne, A-Maße in userData), sparschwein() / scherben(), muenze5(), knopf(), hammer(),
//   punschGlas(voll), bowle(), limousine().
import * as THREE from 'three';
import { T, M, box, cyl, sphere, rng, gable } from './tex.js';
import { facade, tree, lamp, asphalt, paving, signTex } from './friseur.js';
import { auto } from './autos.js';

export const AX = 1700;
export const FY = 0.45;   // Hallenboden (Eingang über 3 Stufen)
const HW = 10, HD = 16, HH = 6.2;
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function ctex(c, rx = 1, ry = 1) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
const glow = (col, k = 2.2) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: k, roughness: 0.4 });

// ---------- Texturen ----------
function bannerTex() { const [c, x] = cv(2048, 420); const g = x.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, '#1a1e4a'); g.addColorStop(1, '#0e1130'); x.fillStyle = g; x.fillRect(0, 0, 2048, 420);
  x.strokeStyle = '#e8c86a'; x.lineWidth = 14; x.strokeRect(24, 24, 2000, 372); x.lineWidth = 4; x.strokeRect(46, 46, 1956, 328);
  const r = rng(5); for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,236,170,${0.3 + r() * 0.6})`; const px = 60 + r() * 1930, py = 60 + r() * 300, s = 2 + r() * 5; x.beginPath(); x.arc(px, py, s, 0, 7); x.fill(); }
  const gg = x.createLinearGradient(0, 110, 0, 330); gg.addColorStop(0, '#fff2c0'); gg.addColorStop(0.5, '#e8c86a'); gg.addColorStop(1, '#b8903a'); x.fillStyle = gg; x.font = 'bold 230px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.shadowColor = 'rgba(0,0,0,0.6)'; x.shadowBlur = 18; x.fillText('ABIBALL 2026', 1024, 222); x.shadowBlur = 0; x.font = '120px "Noto Color Emoji"'; x.fillText('🎓', 150, 215); x.fillText('🎓', 1898, 215); return ctex(c); }
function parkett() { const [c, x] = cv(512, 512); const r = rng(31); for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { const v = 0.85 + r() * 0.25; x.fillStyle = `rgb(${Math.round(150 * v)},${Math.round(98 * v)},${Math.round(58 * v)})`; const off = (i % 2) * 64; x.fillRect(j * 128 + off - 128, i * 32, 127, 31); x.fillRect(j * 128 + off, i * 32, 127, 31); }
  for (let k = 0; k < 900; k++) { x.strokeStyle = `rgba(60,30,10,${r() * 0.12})`; const px = r() * 512, py = Math.floor(r() * 16) * 32 + r() * 30; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 20 + r() * 60, py + r() * 2); x.stroke(); } return ctex(c, 6, 5); }
function tanzTex() { const [c, x] = cv(512, 512); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#1a1a22' : '#e8e4dc'; x.fillRect(i * 64, j * 64, 64, 64); } x.strokeStyle = 'rgba(200,170,90,0.7)'; x.lineWidth = 3; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, 512); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(512, i * 64); x.stroke(); } return ctex(c, 2, 2); }
function wandTex() { const [c, x] = cv(512, 512); x.fillStyle = '#e9dfcc'; x.fillRect(0, 0, 512, 512); const r = rng(9); for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.04})`; x.fillRect(r() * 512, r() * 512, 2, 2); } return ctex(c, 4, 2); }
function samtTex(col = '#7a1426') { const [c, x] = cv(256, 512); x.fillStyle = col; x.fillRect(0, 0, 256, 512); for (let i = 0; i < 16; i++) { const g = x.createLinearGradient(i * 16, 0, i * 16 + 16, 0); g.addColorStop(0, 'rgba(0,0,0,0.35)'); g.addColorStop(0.5, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0.35)'); x.fillStyle = g; x.fillRect(i * 16, 0, 16, 512); } return ctex(c, 3, 1); }
function ziegel(col = 0xa8503a) { return T.bricks ? T.bricks(col, 8, 4) : null; }
function schildTex(text, sub) { const [c, x] = cv(1024, 256); x.fillStyle = '#1e2a4a'; x.fillRect(0, 0, 1024, 256); x.fillStyle = '#f4ecd8'; x.font = 'bold 120px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 512, sub ? 100 : 128); if (sub) { x.font = 'bold 52px Poppins'; x.fillStyle = '#e8c86a'; x.fillText(sub, 512, 200); } return ctex(c); }
function plakatTex() { const [c, x] = cv(512, 720); x.fillStyle = '#1a1e4a'; x.fillRect(0, 0, 512, 720); x.strokeStyle = '#e8c86a'; x.lineWidth = 10; x.strokeRect(14, 14, 484, 692); x.fillStyle = '#e8c86a'; x.font = 'bold 76px Poppins'; x.textAlign = 'center'; x.fillText('ABIBALL', 256, 160); x.font = 'bold 110px Poppins'; x.fillText('2026', 256, 290); x.font = '150px "Noto Color Emoji"'; x.fillText('🎓', 256, 480); x.font = 'bold 40px Poppins'; x.fillStyle = '#fff'; x.fillText('HEUTE · 19 UHR', 256, 600); x.fillText('AULA', 256, 655); return ctex(c); }

// ---------- Requisiten ----------
export function punschGlas(voll = true) { const g = new THREE.Group(); const gl = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, roughness: 0.03, metalness: 0, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
  g.add(cyl(0.032, 0.026, 0.1, gl, 0, 0.05, 0, 18)); g.add(cyl(0.028, 0.028, 0.006, gl, 0, 0.003, 0, 18));
  if (voll) { const p = cyl(0.029, 0.024, 0.075, new THREE.MeshPhysicalMaterial({ color: 0xd8203a, roughness: 0.1, transparent: true, opacity: 0.85, clearcoat: 1 }), 0, 0.042, 0, 18); g.add(p); g.userData.punsch = p; g.add(sphere(0.01, M({ color: 0xf8e060, roughness: 0.4 }), 0.012, 0.085, 0.005, 8)); }
  const lemon = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.004, 16, 1, false, 0, Math.PI), M({ color: 0xf0d84a, roughness: 0.5 })); lemon.rotation.set(Math.PI / 2, 0, 0.3); lemon.position.set(0.028, 0.095, 0); if (voll) g.add(lemon);
  return g; }
export function bowle() { const g = new THREE.Group(); const gl = new THREE.MeshPhysicalMaterial({ color: 0xf4f8ff, transparent: true, opacity: 0.32, roughness: 0.02, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 16, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), gl); bowl.position.y = 0.26; g.add(bowl); g.add(cyl(0.05, 0.09, 0.08, gl, 0, 0.04, 0, 20));
  const liq = new THREE.Mesh(new THREE.SphereGeometry(0.228, 32, 14, 0, Math.PI * 2, Math.PI * 0.56, Math.PI * 0.44), new THREE.MeshPhysicalMaterial({ color: 0xc81830, roughness: 0.08, transparent: true, opacity: 0.88, clearcoat: 1 })); liq.position.y = 0.26; g.add(liq);
  const top = new THREE.Mesh(new THREE.CircleGeometry(0.2, 32), new THREE.MeshPhysicalMaterial({ color: 0xd8283a, roughness: 0.05, clearcoat: 1 })); top.rotation.x = -Math.PI / 2; top.position.y = 0.3; g.add(top);
  const r = rng(3); for (let i = 0; i < 9; i++) { const a = r() * 7, rr = r() * 0.15; const f = i % 3 === 0 ? cyl(0.025, 0.025, 0.006, M({ color: 0xf0d84a }), Math.cos(a) * rr, 0.302, Math.sin(a) * rr, 14) : sphere(0.014, M({ color: i % 2 ? 0x9a1020 : 0xe84a5a, roughness: 0.3 }), Math.cos(a) * rr, 0.302, Math.sin(a) * rr, 8); g.add(f); }
  const steel = M({ color: 0xd8dce2, metalness: 0.9, roughness: 0.2 }); const lad = new THREE.Group(); lad.add(cyl(0.006, 0.006, 0.42, steel, 0, 0.21, 0, 8)); const cup = new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), steel); lad.add(cup); lad.position.set(0.1, 0.24, 0); lad.rotation.z = 0.45; g.add(lad);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
export function makeFahrrad(o = {}) { const g = new THREE.Group(); const col = o.farbe ?? 0xe88ab0; const fm = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.3, metalness: 0.3, clearcoat: 1 });
  const blk = M({ color: 0x1a1a1e, roughness: 0.7 }), steel = M({ color: 0xd0d4da, metalness: 0.9, roughness: 0.2 }), cream = M({ color: 0xf4ead8, roughness: 0.6 });
  const R = 0.34, WB = 1.05;   // Radradius, Radstand (vorne = +x)
  const wheel = (x) => { const w = new THREE.Group(); w.position.set(x, R, 0); const tyre = new THREE.Mesh(new THREE.TorusGeometry(R - 0.02, 0.022, 10, 40), blk); w.add(tyre); const rim = new THREE.Mesh(new THREE.TorusGeometry(R - 0.045, 0.008, 6, 40), steel); w.add(rim);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI; const sp = cyl(0.0022, 0.0022, (R - 0.05) * 2, steel, 0, 0, 0, 4); sp.rotation.z = a; w.add(sp); } w.add(cyl(0.025, 0.025, 0.07, steel, 0, 0, 0, 12)).children.at(-1).rotation.x = Math.PI / 2;
    const mud = new THREE.Mesh(new THREE.TorusGeometry(R + 0.03, 0.03, 6, 20, Math.PI * 0.9), cream); mud.rotation.z = Math.PI * 0.05; mud.scale.z = 0.6; w.add(mud); g.add(w); return w; };
  const wb = wheel(-WB / 2), wf = wheel(WB / 2);
  const tube = (a, b, r = 0.02, m = fm) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const l = A.distanceTo(B); const c = cyl(r, r, l, m, 0, 0, 0, 10); c.position.copy(A).add(B).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); g.add(c); return c; };
  const BB = [-0.08, 0.3, 0], ST = [-0.2, 0.82, 0], HT0 = [0.4, 0.62, 0], HT1 = [0.43, 0.88, 0];
  tube(BB, ST); tube(BB, HT0, 0.022); tube([-0.17, 0.72, 0], HT0, 0.02);   // Damenrad: tiefer Durchstieg
  for (const z of [-0.045, 0.045]) { tube([-WB / 2, R, z], BB, 0.012); tube([-WB / 2, R, z], [-0.19, 0.78, z * 0.6], 0.011); tube([WB / 2, R, z], [0.41, 0.66, z * 0.5], 0.014, steel); }
  tube(HT0, HT1, 0.024); tube(HT1, [0.36, 1.02, 0], 0.016, steel); const bar = cyl(0.014, 0.014, 0.56, steel, 0.33, 1.03, 0, 10); bar.rotation.x = Math.PI / 2; g.add(bar); for (const z of [-0.27, 0.27]) { const gr = cyl(0.02, 0.02, 0.1, cream, 0.31, 1.03, z, 10); gr.rotation.x = Math.PI / 2; g.add(gr); }
  tube(ST, [-0.22, 0.9, 0], 0.014, steel); const saddle = box(0.26, 0.06, 0.16, M({ color: 0x5a3a24, roughness: 0.5 }), -0.24, 0.93, 0, 0.03); saddle.scale.set(1, 1, 1); g.add(saddle);
  g.add(sphere(0.045, steel, 0.47, 0.86, 0, 12)); g.add(sphere(0.03, glow(0xfff4d0, 1.5), 0.5, 0.86, 0, 10));   // Lampe
  // Pedale + Kette
  const crank = new THREE.Group(); crank.position.set(...BB); g.add(crank); crank.add(cyl(0.07, 0.07, 0.01, steel, 0, 0, 0.05, 20)).children.at(-1).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { const arm = box(0.02, 0.17, 0.015, steel, 0, s * 0.085, s * 0.07); crank.add(arm); crank.add(box(0.1, 0.02, 0.06, blk, 0, s * 0.17, s * 0.11)); } g.userData.crank = crank;
  tube([BB[0], BB[1], 0.05], [-WB / 2, R, 0.05], 0.006, blk);
  // Korb vorne (Weide): offen – Boden, vier Flechtwände (innen + außen sichtbar), Rand, Stäbe; Brösel sitzt im Korb auf dem Boden (Nils 23.12.)
  const korb = new THREE.Group(); korb.position.set(0.62, 0.86, 0); g.add(korb);
  const weave = (() => { const [c, x] = cv(256, 128); x.fillStyle = '#b07a3a'; x.fillRect(0, 0, 256, 128); for (let j = 0; j < 8; j++) for (let i = 0; i < 16; i++) { const o = (i + j) % 2; const gg = x.createLinearGradient(0, j * 16, 0, j * 16 + 16); gg.addColorStop(0, o ? '#8a5a26' : '#d8a45a'); gg.addColorStop(0.5, o ? '#a8743a' : '#e8bc72'); gg.addColorStop(1, o ? '#6a4218' : '#b07a3a'); x.fillStyle = gg; x.fillRect(i * 16, j * 16, 16, 15); } for (let i = 0; i <= 16; i++) { x.fillStyle = 'rgba(70,40,12,0.8)'; x.fillRect(i * 16 - 1, 0, 3, 128); } return ctex(c, 2, 1); })();
  const wm = new THREE.MeshStandardMaterial({ map: weave, roughness: 0.85, side: THREE.DoubleSide }); const rimM = M({ color: 0x9a6430, roughness: 0.7 });
  const KW = 0.38, KD = 0.32, KH = 0.2, TH = 0.012;
  korb.add(box(KW, TH, KD, wm, 0, TH / 2, 0));   // Boden
  for (const z of [-KD / 2, KD / 2]) korb.add(box(KW, KH, TH, wm, 0, KH / 2, z)); for (const x of [-KW / 2, KW / 2]) korb.add(box(TH, KH, KD, wm, x, KH / 2, 0));
  for (const z of [-KD / 2, KD / 2]) { const r = cyl(0.012, 0.012, KW + 0.02, rimM, 0, KH, z, 8); r.rotation.z = Math.PI / 2; korb.add(r); } for (const x of [-KW / 2, KW / 2]) { const r = cyl(0.012, 0.012, KD + 0.02, rimM, x, KH, 0, 8); r.rotation.x = Math.PI / 2; korb.add(r); }
  for (const [x, z] of [[-KW / 2, -KD / 2], [KW / 2, -KD / 2], [-KW / 2, KD / 2], [KW / 2, KD / 2]]) korb.add(cyl(0.01, 0.01, KH, rimM, x, KH / 2, z, 6));
  const hdl = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.009, 6, 20, Math.PI), rimM); hdl.position.set(0, KH, 0); korb.add(hdl);
  korb.add(box(0.02, 0.2, 0.02, steel, -0.16, -0.1, 0)); g.userData.korb = korb; g.userData.KORB = new THREE.Vector3(0.62, 0.86 + 0.012, 0);   // Katze sitzt bei KORB (lokal)
  g.userData.SATTEL = new THREE.Vector3(-0.24, 0.96, 0); g.userData.LENKER = new THREE.Vector3(0.31, 1.03, 0); g.userData.wheels = [wb, wf];
  g.userData.roll = (dist) => { const a = -dist / R; wb.rotation.z = a; wf.rotation.z = a; crank.rotation.z = a * 0.55; };
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
export function sparschwein(o = {}) { const g = new THREE.Group(); const pm = new THREE.MeshPhysicalMaterial({ color: 0xf49ab8, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1 }); const dk = M({ color: 0x1a1a1a, roughness: 0.3 });
  const b = sphere(0.14, pm, 0, 0.16, 0, 28); b.scale.set(1.3, 1, 1); g.add(b); const sn = cyl(0.055, 0.06, 0.05, pm, 0.19, 0.16, 0, 20); sn.rotation.z = Math.PI / 2; g.add(sn); for (const z of [-0.02, 0.02]) g.add(sphere(0.011, M({ color: 0xc8607a }), 0.217, 0.16, z, 8));
  for (const z of [-0.06, 0.06]) { g.add(sphere(0.016, dk, 0.14, 0.22, z, 10)); const e = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.07, 12), pm); e.position.set(0.08, 0.29, z * 1.3); e.rotation.set(z > 0 ? 0.4 : -0.4, 0, -0.3); g.add(e); }
  for (const [x, z] of [[0.1, 0.07], [0.1, -0.07], [-0.1, 0.07], [-0.1, -0.07]]) g.add(cyl(0.028, 0.03, 0.06, pm, x, 0.03, z, 12));
  g.add(box(0.07, 0.01, 0.012, dk, 0, 0.3, 0)); const tail = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.006, 6, 14, Math.PI * 1.5), pm); tail.position.set(-0.19, 0.19, 0); tail.rotation.y = Math.PI / 2; g.add(tail);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
export function scherben() { const g = new THREE.Group(); const pm = new THREE.MeshPhysicalMaterial({ color: 0xf49ab8, roughness: 0.22, clearcoat: 1, side: THREE.DoubleSide }); const r = rng(8);
  for (let i = 0; i < 9; i++) { const sh = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8, r() * 6, 0.5 + r() * 0.6, r() * 2, 0.5 + r() * 0.6), pm); sh.castShadow = true; const a = i / 9 * Math.PI * 2; sh.userData.dir = new THREE.Vector3(Math.cos(a), 0.6 + r() * 0.8, Math.sin(a)); sh.userData.spin = (r() - 0.5) * 8; g.add(sh); }
  return g; }
export function muenze5() { const g = new THREE.Group(); const c = cyl(0.03, 0.03, 0.004, new THREE.MeshStandardMaterial({ color: 0xd8884a, metalness: 0.45, roughness: 0.35 }), 0, 0, 0, 32); c.rotation.x = Math.PI / 2; g.add(c);
  const [cv5, x] = cv(128, 128); x.fillStyle = '#c87a3a'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#7a4418'; x.font = 'bold 64px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('5', 64, 58); x.font = 'bold 18px Poppins'; x.fillText('EURO CENT', 64, 100); const t = ctex(cv5);
  const f = new THREE.Mesh(new THREE.CircleGeometry(0.029, 32), new THREE.MeshStandardMaterial({ map: t, metalness: 0.4, roughness: 0.35 })); f.position.z = 0.0025; g.add(f); const f2 = f.clone(); f2.rotation.y = Math.PI; f2.position.z = -0.0025; g.add(f2); return g; }
export function knopf() { const g = new THREE.Group(); const m = M({ color: 0x2a5ad0, roughness: 0.35 }); const c = cyl(0.026, 0.026, 0.008, m, 0, 0, 0, 28); c.rotation.x = Math.PI / 2; g.add(c); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.023, 0.004, 6, 28), m); rim.position.z = 0.004; g.add(rim);
  for (const [x, y] of [[-0.007, -0.007], [0.007, -0.007], [-0.007, 0.007], [0.007, 0.007]]) g.add(cyl(0.003, 0.003, 0.012, M({ color: 0x0a1a40 }), x, y, 0, 8)).children.at(-1).rotation.x = Math.PI / 2; return g; }
export function hammer() { const g = new THREE.Group(); g.add(cyl(0.014, 0.016, 0.3, M({ color: 0xc8964a, roughness: 0.6 }), 0, 0, 0, 10)); g.add(box(0.12, 0.045, 0.045, M({ color: 0x5a5e66, metalness: 0.85, roughness: 0.3 }), 0, 0.16, 0, 0.006)); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
export function limousine() { const g = new THREE.Group(); const paint = new THREE.MeshPhysicalMaterial({ color: 0xf6f6f4, roughness: 0.2, metalness: 0.3, clearcoat: 1 }); const dark = new THREE.MeshPhysicalMaterial({ color: 0x14161c, roughness: 0.05, metalness: 0.4, clearcoat: 1 }); const chrome = M({ color: 0xe0e4ea, metalness: 0.95, roughness: 0.12 }); const tyre = M({ color: 0x141414, roughness: 0.9 });
  const L = 8.4; g.add(box(L, 0.62, 1.9, paint, 0, 0.62, 0, 0.18)); g.add(box(L - 2.2, 0.5, 1.7, dark, -0.4, 1.17, 0, 0.12)); g.add(box(L - 2.3, 0.08, 1.74, paint, -0.4, 1.45, 0, 0.04)); g.add(box(1.4, 0.38, 1.6, dark, L / 2 - 1.55, 1.12, 0, 0.1));
  for (const x of [-L / 2 + 0.9, -L / 2 + 2.2, L / 2 - 1.1]) for (const z of [-0.88, 0.88]) { const w = cyl(0.36, 0.36, 0.26, tyre, x, 0.36, z, 24); w.rotation.x = Math.PI / 2; g.add(w); const h = cyl(0.22, 0.22, 0.27, chrome, x, 0.36, z, 20); h.rotation.x = Math.PI / 2; g.add(h); }
  g.add(box(0.06, 0.3, 1.5, chrome, L / 2 + 0.01, 0.6, 0)); for (const z of [-0.65, 0.65]) g.add(box(0.05, 0.14, 0.32, glow(0xfff8e0, 1.4), L / 2 + 0.02, 0.8, z)); g.add(box(L, 0.05, 1.92, chrome, 0, 0.45, 0));
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }

// ---------- Lichterkette: InstancedMesh mit Glühbirnen entlang einer Kurve ----------
function lightString(pts, n, col = 0xffd48a, r = 0.035, kk = 3.2) { const g = new THREE.Group(); const cur = new THREE.CatmullRomCurve3(pts);
  const wire = new THREE.Mesh(new THREE.TubeGeometry(cur, Math.max(8, n), 0.006, 4, false), M({ color: 0x2a2a24 })); g.add(wire);
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 8, 6), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: kk, roughness: 0.3 }), n); const m4 = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { const p = cur.getPoint((i + 0.5) / n); m4.makeTranslation(p.x, p.y - r * 0.8, p.z); im.setMatrixAt(i, m4); } im.castShadow = false; g.add(im); return g; }
const sag = (a, b, d, n = 9) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const out = []; for (let i = 0; i <= n; i++) { const k = i / n; const p = A.clone().lerp(B, k); p.y -= Math.sin(k * Math.PI) * d; out.push(p); } return out; };

export function buildAula(E) {
  const root = new THREE.Group(); root.name = 'Aula'; root.position.set(AX, 0, 0); E.scene.add(root); const r = rng(616); const A = { root };
  const add = (o, cast = true) => { root.add(o); o.traverse(m => { if (m.isMesh) { m.receiveShadow = true; if (!cast) m.castShadow = false; } }); return o; };
  const ground = (w, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; root.add(m); return m; };
  const wallM = M({ map: wandTex(), roughness: 0.9 }), panM = M({ map: T.planks ? T.planks(0x6a4428, 1, 6, 3) : null, color: 0x7a5232, roughness: 0.55 }), gold = M({ color: 0xd8b25a, metalness: 0.7, roughness: 0.3 });
  const white = M({ color: 0xf4f2ec, roughness: 0.8 });

  // ======================= INNEN =======================
  ground(HW * 2, HD, M({ map: parkett(), roughness: 0.35, envMapIntensity: 0.7 }), 0, FY, -HD / 2);
  const tf = ground(8, 7, M({ map: tanzTex(), roughness: 0.12, metalness: 0.1, envMapIntensity: 1.0 }), 0, FY + 0.006, -7.5); A.TANZ = new THREE.Vector3(0, FY, -7.5);
  // Wände: Front (mit Tür), Seiten (hohe Fenster mit Samtvorhängen), Rückwand hinter der Bühne
  const wall = (w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallM); m.position.set(x, y, z); m.rotation.y = ry; add(m, false); const p = box(w, 1.2, 0.04, panM, 0, 0, 0); p.position.set(x, FY + 0.6, z); p.rotation.y = ry; p.translateZ(0.02); add(p, false); const tr = box(w, 0.06, 0.06, gold, 0, 0, 0); tr.position.set(x, FY + 1.22, z); tr.rotation.y = ry; tr.translateZ(0.03); add(tr, false); };
  const WY = FY + HH / 2;
  wall(HW * 2, HH, 0, WY, -HD, 0); wall(HD, HH, -HW, WY, -HD / 2, Math.PI / 2); wall(HD, HH, HW, WY, -HD / 2, -Math.PI / 2);
  // Frontwand innen mit Türöffnung (x −1,2 … 1,2, Höhe 2,6)
  for (const [x0, x1] of [[-HW, -1.2], [1.2, HW]]) { const w = x1 - x0; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, HH), wallM); m.position.set((x0 + x1) / 2, WY, -0.02); m.rotation.y = Math.PI; add(m, false); const p = box(w, 1.2, 0.04, panM, (x0 + x1) / 2, FY + 0.6, -0.03); add(p, false); }
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, HH - 2.6), wallM); m.position.set(0, FY + 2.6 + (HH - 2.6) / 2, -0.02); m.rotation.y = Math.PI; add(m, false); }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, HD), M({ color: 0x3a3048, roughness: 0.9 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, FY + HH, -HD / 2); add(ceil, false);
  for (let i = 0; i < 6; i++) add(box(HW * 2, 0.35, 0.3, M({ color: 0x4a3c58, roughness: 0.8 }), 0, FY + HH - 0.17, -1.5 - i * 2.6), false);
  // Seitenfenster mit Samtvorhängen (geschlossen, goldene Raffhalter) – kein Blick ins Leere
  const samt = M({ map: samtTex(), roughness: 0.75 });
  for (const sx of [-1, 1]) for (const z of [-2.2, -6.2, -10.2]) { const g = new THREE.Group(); g.position.set(sx * (HW - 0.12), FY, z); g.rotation.y = -sx * Math.PI / 2; root.add(g);
    g.add(box(2.0, 3.6, 0.05, M({ color: 0x141a30, roughness: 0.2, metalness: 0.3 }), 0, 2.6, -0.06)); g.add(box(2.2, 0.12, 0.12, gold, 0, 4.5, 0.02));
    for (const s of [-1, 1]) { const cu = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.46, 4.3, 16, 1, true), samt); cu.scale.set(1.3, 1, 0.35); cu.position.set(s * 0.55, 2.3, 0.1); g.add(cu); g.add(cyl(0.03, 0.03, 0.2, gold, s * 0.55, 1.5, 0.22, 8)); }
    const val = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 2.3, 16, 1, true, 0, Math.PI), samt); val.rotation.z = Math.PI / 2; val.position.set(0, 4.35, 0.05); g.add(val);
    // Wandleuchte zwischen den Fenstern
    g.add(box(0.08, 0.3, 0.08, gold, 1.95, 2.7, 0.05)); g.add(sphere(0.09, glow(0xffd8a0, 2.0), 1.95, 2.92, 0.12, 12)); }
  // ---- Bühne ----
  const ST = new THREE.Group(); ST.position.set(0, FY, -HD); root.add(ST);
  ST.add(box(12, 0.9, 3.4, M({ color: 0x2a1e2a, roughness: 0.6 }), 0, 0.45, 1.7)); ST.add(box(12.1, 0.06, 3.45, M({ map: T.planks ? T.planks(0x3a2a22, 6, 2, 4) : null, color: 0x3a2a22, roughness: 0.5 }), 0, 0.92, 1.7));
  ST.add(box(12.1, 0.12, 0.06, gold, 0, 0.84, 3.42)); for (let i = 0; i < 3; i++) ST.add(box(2.4, 0.3 * (3 - i), 0.35, M({ color: 0x2a1e2a }), 0, 0.15 * (3 - i), 3.4 + 0.35 * i + 0.17));
  // Vorhang hinten + seitlich, Banner
  { const geo = new THREE.PlaneGeometry(12.4, 5.2, 240, 1); const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i); pa.setZ(i, 0.09 * Math.sin(x * 11) + 0.03 * Math.sin(x * 29 + 1)); } geo.computeVertexNormals();
    const cu = new THREE.Mesh(geo, M({ map: samtTex('#3a1240'), roughness: 0.7, side: THREE.DoubleSide })); cu.material.map.repeat.set(6, 1); cu.position.set(0, 0.92 + 2.6, 0.25); ST.add(cu); }
  for (const s of [-1, 1]) { const cu = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 5.2, 14, 1, true), samt); cu.scale.set(1.2, 1, 0.5); cu.position.set(s * 5.6, 0.92 + 2.6, 3.1); ST.add(cu); }
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.56), new THREE.MeshStandardMaterial({ map: bannerTex(), roughness: 0.6, emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0 })); banner.position.set(0, 4.55, 0.5); ST.add(banner); A.BANNER = new THREE.Vector3(0, FY + 4.55, -HD + 0.5);
  for (const s of [-1, 1]) ST.add(cyl(0.008, 0.008, 1.4, M({ color: 0x222222 }), s * 3.6, 5.95, 0.5, 4));
  ST.add(lightString(sag([-6, 5.35, 0.6], [6, 5.35, 0.6], 0.25, 14), 70, 0xffd48a, 0.035));
  ST.add(lightString(sag([-6, 0.88, 3.46], [6, 0.88, 3.46], 0.0, 4), 60, 0xffe0a0, 0.028));
  // DJ-Pult + Boxen + Ballontrauben
  ST.add(box(1.6, 1.0, 0.6, M({ color: 0x18181e, roughness: 0.4 }), 3.6, 1.42, 1.0, 0.03)); ST.add(box(1.5, 0.05, 0.5, M({ color: 0x2a2a32 }), 3.6, 1.95, 1.0)); for (const dx of [-0.4, 0.4]) ST.add(cyl(0.17, 0.17, 0.03, M({ color: 0x111114, metalness: 0.5 }), 3.6 + dx, 1.99, 1.0, 20)); ST.add(box(1.4, 0.15, 0.02, glow(0x7a5aff, 1.6), 3.6, 1.6, 1.31));
  for (const sx of [-5.6, 5.6]) { ST.add(box(0.7, 1.4, 0.6, M({ color: 0x141418, roughness: 0.6 }), sx, 1.62, 2.6, 0.03)); for (const y of [1.3, 1.9]) ST.add(cyl(0.2, 0.2, 0.03, M({ color: 0x2a2a30 }), sx, y, 2.91, 18)).children.at(-1).rotation.x = Math.PI / 2; }
  const balloon = (x, y, z, c) => { const b = sphere(0.24, new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.2, clearcoat: 1, metalness: c === 0xe8c86a ? 0.6 : 0 }), x, y, z, 16); b.scale.set(1, 1.15, 1); root.add(b); };
  const bcols = [0xe8c86a, 0xf4f2ec, 0x1c2a6e, 0xe8c86a, 0xf4f2ec];
  for (const [bx, bz] of [[-6.7, -12.4], [6.7, -12.4], [-1.8, -0.8], [1.8, -0.8]]) for (let i = 0; i < 9; i++) balloon(bx + Math.cos(i * 2.4) * 0.32, FY + 1.6 + Math.floor(i / 3) * 0.42 + (i % 3) * 0.1, bz + Math.sin(i * 2.4) * 0.28, bcols[i % 5]);
  // ---- Säulen mit Lichterketten-Spiralen ----
  A.cols = []; const colM = M({ color: 0xf0ebe0, roughness: 0.55 });
  for (const sx of [-5.2, 5.2]) for (const z of [-3, -8, -12.5]) { const c = new THREE.Group(); c.position.set(sx, FY, z); root.add(c);
    c.add(cyl(0.36, 0.36, HH - 0.7, colM, 0, (HH - 0.7) / 2 + 0.35, 0, 28)); c.add(box(0.95, 0.35, 0.95, colM, 0, 0.17, 0, 0.03)); c.add(box(0.95, 0.35, 0.95, colM, 0, HH - 0.17, 0, 0.03)); c.add(cyl(0.42, 0.36, 0.25, gold, 0, HH - 0.47, 0, 28));
    for (let k = 0; k < 18; k++) c.add(box(0.05, HH - 1.1, 0.03, M({ color: 0xe0d8c8, roughness: 0.6 }), Math.cos(k / 18 * Math.PI * 2) * 0.355, (HH - 0.7) / 2 + 0.35, Math.sin(k / 18 * Math.PI * 2) * 0.355)).children.at(-1).rotation.y = -k / 18 * Math.PI * 2;
    const sp = []; for (let i = 0; i <= 60; i++) { const a = i * 0.55, y = 0.6 + i * 0.075; sp.push(new THREE.Vector3(Math.cos(a) * 0.4, y, Math.sin(a) * 0.4)); } c.add(lightString(sp, 70, 0xffd48a, 0.03));
    A.cols.push(c); }
  A.SAEULE = new THREE.Vector3(5.2, FY, -8);                 // rechte mittlere Säule
  A.HINTER = new THREE.Vector3(6.6, FY, -8.9);              // dahinter (vom Punsch-Tisch aus gesehen): Jonas + Kumpels
  // ---- Lichterketten unter der Decke (Zickzack + Fächer zur Mitte) ----
  for (let i = 0; i < 7; i++) { const z = -1.2 - i * 2.2; root.add(lightString(sag([-HW + 0.2, FY + HH - 0.5, z], [HW - 0.2, FY + HH - 0.5, z - 1.1], 0.75, 14), 80)); }
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; root.add(lightString(sag([0, FY + HH - 0.3, -7.5], [Math.cos(a) * 9.5, FY + HH - 0.6, -7.5 + Math.sin(a) * 7.8], 0.6, 10), 50, i % 2 ? 0xffd48a : 0xfff0d0, 0.03)); }
  // Discokugel
  { const db = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 3), new THREE.MeshStandardMaterial({ color: 0xdfe4ea, metalness: 1, roughness: 0.08, flatShading: true, envMapIntensity: 1.6 })); db.position.set(0, FY + HH - 1.4, -7.5); add(db, false); add(cyl(0.008, 0.008, 1.0, M({ color: 0x222222 }), 0, FY + HH - 0.7, -7.5, 4), false); A.disco = db; }
  // ---- Punsch-Tisch (links) ----
  const PT = new THREE.Group(); PT.position.set(-8.4, FY, -5.5); PT.rotation.y = Math.PI / 2; root.add(PT); A.PUNSCH = new THREE.Vector3(-8.4, FY, -5.5); A.PUNSCHG = PT;
  const cloth = M({ color: 0xf8f6f0, roughness: 0.9 }); PT.add(box(2.8, 0.05, 0.9, cloth, 0, 0.8, 0)); PT.add(box(2.82, 0.76, 0.02, cloth, 0, 0.42, 0.45)); PT.add(box(2.82, 0.76, 0.02, cloth, 0, 0.42, -0.45)); for (const s of [-1, 1]) PT.add(box(0.02, 0.76, 0.92, cloth, s * 1.41, 0.42, 0));
  PT.add(box(2.84, 0.18, 0.025, M({ color: 0x1c2a6e, roughness: 0.6 }), 0, 0.72, 0.465)); for (let i = 0; i < 9; i++) PT.add(sphere(0.035, gold, -1.3 + i * 0.325, 0.62, 0.47, 8));
  const bw = bowle(); bw.position.set(-0.2, 0.825, -0.05); PT.add(bw); A.BOWLE = bw;
  A.glasses = []; for (let i = 0; i < 14; i++) { const gl = punschGlas(i % 3 !== 2); gl.position.set(0.35 + (i % 5) * 0.16, 0.825, -0.25 + Math.floor(i / 5) * 0.17); PT.add(gl); A.glasses.push(gl); }
  for (let i = 0; i < 4; i++) PT.add(box(0.18, 0.01, 0.18, M({ color: 0xe8c86a, roughness: 0.6 }), -1.1, 0.83 + i * 0.012, 0.15)); PT.add(cyl(0.12, 0.1, 0.06, M({ color: 0xf4f2ec }), -1.0, 0.85, -0.2, 18)); for (let i = 0; i < 8; i++) PT.add(sphere(0.025, M({ color: [0xd8342a, 0xf0c02a, 0x6a3a1a][i % 3] }), -1.0 + Math.cos(i) * 0.06, 0.9, -0.2 + Math.sin(i) * 0.06, 8));
  { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.4), M({ map: schildTex('PUNSCH', 'alkoholfrei 🍓'), roughness: 0.6 })); s.position.set(-0.2, 2.1, -0.43); PT.add(s); PT.add(lightString(sag([-1.4, 2.4, -0.42], [1.4, 2.4, -0.42], 0.3, 8), 30)); }
  // ---- Runde Tische mit Kerzen ----
  const table = (x, z) => { const g = new THREE.Group(); g.position.set(x, FY, z); root.add(g); g.add(cyl(0.75, 0.75, 0.04, cloth, 0, 0.76, 0, 32)); const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.82, 0.74, 32, 1, true), cloth); sk.position.y = 0.39; g.add(sk);
    g.add(cyl(0.05, 0.07, 0.3, M({ color: 0xf8f0e0 }), 0, 0.93, 0, 12)); g.add(sphere(0.03, glow(0xffc070, 3.0), 0, 1.11, 0, 8)); for (let i = 0; i < 5; i++) g.add(sphere(0.05, M({ color: [0xf4f2ec, 0xe8a0b8, 0xe8c86a][i % 3], roughness: 0.7 }), Math.cos(i * 1.26) * 0.12, 0.82, Math.sin(i * 1.26) * 0.12, 10));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; const ch = new THREE.Group(); ch.position.set(Math.cos(a) * 1.05, 0, Math.sin(a) * 1.05); ch.rotation.y = -a - Math.PI / 2; g.add(ch); const cm = M({ color: 0xf4f2ec, roughness: 0.6 }); ch.add(box(0.42, 0.06, 0.42, cm, 0, 0.47, 0)); ch.add(box(0.42, 0.5, 0.05, cm, 0, 0.74, -0.2)); ch.add(box(0.44, 0.08, 0.04, M({ color: 0xe8c86a, metalness: 0.4 }), 0, 0.85, -0.22)); for (const [lx, lz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) ch.add(box(0.03, 0.46, 0.03, gold, lx, 0.23, lz)); }
    for (let i = 0; i < 4; i++) { const pg = punschGlas(i % 2 === 0); const a = i * 1.6; pg.position.set(Math.cos(a) * 0.5, 0.78, Math.sin(a) * 0.5); g.add(pg); }
    return g; };
  A.tables = [[-7.8, -1.8], [-7.6, -10.0], [7.6, -2.6], [7.8, -11.6]].map(([x, z]) => table(x, z));
  // Fotowand am Eingang (innen rechts) mit Ballonbogen
  { const g = new THREE.Group(); g.position.set(6.2, FY, -0.6); g.rotation.y = Math.PI; root.add(g); g.add(box(2.4, 2.4, 0.08, M({ map: plakatTex(), roughness: 0.7 }), 0, 1.5, 0)); for (let i = 0; i < 13; i++) { const a = Math.PI * i / 12; balloon(0, 0, 0, 0); root.children.at(-1).position.set(6.2 - Math.cos(a) * 1.4, FY + 1.3 + Math.sin(a) * 1.6, -0.75); root.children.at(-1).material = root.children.at(-1).material.clone(); root.children.at(-1).material.color.set(bcols[i % 5]); } }
  // Garderobe innen links am Eingang
  { const g = new THREE.Group(); g.position.set(-6.0, FY, -0.5); root.add(g); g.add(box(2.6, 0.05, 0.05, gold, 0, 1.75, 0)); for (const s of [-1.25, 1.25]) g.add(box(0.05, 1.75, 0.05, gold, s, 0.88, 0)); for (let i = 0; i < 9; i++) { const c = box(0.42, 0.95, 0.12, M({ color: [0x2a2a30, 0x7a2a3a, 0x3a4a6a, 0xc8b8a0][i % 4], roughness: 0.85 }), -1.1 + i * 0.27, 1.25, 0.02, 0.04); c.rotation.y = 1.2; g.add(c); } }
  // Innenlicht (nur bei Innen-Einstellungen an)
  A.inLights = []; for (const [x, z, c, i] of [[0, -4, 0xffc890, 14], [0, -10.5, 0xffc890, 14], [-7.2, -5.5, 0xffd0a0, 8], [6.4, -8.5, 0xffc0a0, 7], [0, -13.5, 0xd890ff, 9]]) { const p = new THREE.PointLight(c, i, 16, 1.4); p.position.set(x, FY + 3.6, z); root.add(p); A.inLights.push(p); }

  // ======================= AUSSEN =======================
  // Schulgebäude: Aula-Block (Front bei z = 0) + Flügel links/rechts (3 Etagen), Backstein
  const brick = M({ map: T.bricks ? T.bricks(0xa8503a, 8, 3) : null, color: 0xb06048, roughness: 0.9 }); const brick2 = M({ map: T.bricks ? T.bricks(0x9a4a36, 6, 4) : null, color: 0xa05a44, roughness: 0.9 });
  for (const [x0, x1] of [[-HW - 0.3, -1.2], [1.2, HW + 0.3]]) add(box(x1 - x0, FY + HH + 1.4, 0.3, brick, (x0 + x1) / 2, (FY + HH + 1.4) / 2, 0.15));
  add(box(2.4, FY + HH + 1.4 - (FY + 2.6), 0.3, brick, 0, FY + 2.6 + (FY + HH + 1.4 - FY - 2.6) / 2, 0.15));
  add(box(HW * 2 + 0.6, 0.4, 0.5, M({ color: 0xe8e2d4 }), 0, FY + HH + 1.4, 0.2));
  for (const s of [-1, 1]) add(box(0.3, FY + HH + 1.4, HD + 0.6, brick, s * (HW + 0.19), (FY + HH + 1.4) / 2, -HD / 2));
  add(box(HW * 2 + 0.6, FY + HH + 1.4, 0.3, brick, 0, (FY + HH + 1.4) / 2, -HD - 0.19)); add(box(HW * 2 + 0.6, 0.3, HD + 0.6, M({ color: 0x5a5a60 }), 0, FY + HH + 1.25, -HD / 2), false);
  // hohe beleuchtete Fenster in der Front (warmes Licht von innen)
  const winLit = new THREE.MeshStandardMaterial({ color: 0xffd898, emissive: 0xffc070, emissiveIntensity: 1.1, roughness: 0.3 }), winDark = M({ color: 0x1a2238, roughness: 0.15, metalness: 0.4 }), sill = M({ color: 0xe8e2d4 });
  for (const fx of [-7.5, -4.5, 4.5, 7.5]) { add(box(1.6, 3.2, 0.05, winLit, fx, FY + 3.4, 0.31), false); add(box(1.8, 0.12, 0.2, sill, fx, FY + 1.75, 0.36)); for (const dx of [-0.4, 0.4]) add(box(0.05, 3.2, 0.06, M({ color: 0xf4f2ec }), fx + dx, FY + 3.4, 0.34)); add(box(1.6, 0.05, 0.06, M({ color: 0xf4f2ec }), fx, FY + 3.4, 0.34)); }
  add(box(3.4, 1.0, 0.05, winLit, 0, FY + 4.7, 0.31), false);
  // AULA-Schriftzug + Plakat
  { const s = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.9), new THREE.MeshStandardMaterial({ map: schildTex('AULA', 'Geschwister-Scholl-Gymnasium'), roughness: 0.6 })); s.position.set(0, FY + 6.1, 0.32); add(s, false); }
  // Flügel (Klassenzimmer, 3 Etagen, einige Fenster hell)
  for (const s of [-1, 1]) { const w = 22; const x = s * (HW + 0.3 + w / 2); const h = 11.5; add(box(w, h, 14, brick2, x, h / 2, -7.5)); add(box(w + 0.3, 0.4, 14.3, M({ color: 0xe8e2d4 }), x, h + 0.2, -7.5));
    for (let fl = 0; fl < 3; fl++) for (let i = 0; i < 8; i++) { const fx = x - w / 2 + 1.6 + i * 2.6; const fy = 1.8 + fl * 3.4; const lit = r() < 0.22; add(box(1.6, 1.8, 0.05, lit ? winLit : winDark, fx, fy, -0.47), false); add(box(1.8, 0.1, 0.18, sill, fx, fy - 0.95, -0.42)); } }
  // Eingang: 3 Stufen, Podest, Doppeltür (offen, warmes Licht), Vordach auf zwei Säulen mit Lichterkette
  const stoneM = M({ color: 0xbdb8ae, roughness: 0.85 }); add(box(5.6, FY, 1.0, stoneM, 0, FY / 2, 0.8)); for (let i = 0; i < 2; i++) add(box(5.4 - i * 0.2, 0.3 - i * 0.15, 0.4, stoneM, 0, (0.3 - i * 0.15) / 2, 1.5 + i * 0.4));
  A.STUFEN = [1.3, 2.1]; A.TUER = new THREE.Vector3(0, FY, 0.85);   // Podest vor der Tür (Jonas wartet hier)
  const frameM = M({ color: 0x2a2c30, roughness: 0.4, metalness: 0.4 }); add(box(2.6, 0.14, 0.18, frameM, 0, FY + 2.65, 0.3)); for (const s of [-1.27, 1.27, 0]) add(box(0.1, 2.6, 0.16, frameM, s, FY + 1.3, 0.3));
  const doorGlass = new THREE.MeshPhysicalMaterial({ color: 0xfff0d8, transparent: true, opacity: 0.18, roughness: 0.05, depthWrite: false });
  for (const s of [-1, 1]) { const dg = new THREE.Group(); dg.position.set(s * 1.2, FY, 0.3); dg.rotation.y = s * 1.15; root.add(dg); dg.add(box(1.1, 2.5, 0.05, frameM, -s * 0.55, 1.25, 0)); dg.add(box(0.9, 2.2, 0.06, doorGlass, -s * 0.55, 1.3, 0)); dg.add(box(0.04, 0.5, 0.06, gold, -s * 1.0, 1.1, 0.05)); }
  const roofM = M({ color: 0x3a3c42, roughness: 0.5, metalness: 0.3 }); add(box(6.4, 0.22, 3.0, roofM, 0, FY + 3.0, 1.35)); add(box(6.5, 0.1, 3.1, M({ color: 0xe8e2d4 }), 0, FY + 2.87, 1.35));
  for (const s of [-1, 1]) { add(cyl(0.1, 0.1, FY + 2.9, M({ color: 0xe8e2d4, roughness: 0.5 }), s * 2.9, (FY + 2.9) / 2, 2.7, 16)); }
  root.add(lightString(sag([-3.15, FY + 2.82, 2.87], [3.15, FY + 2.82, 2.87], 0.22, 10), 46)); for (const s of [-1, 1]) root.add(lightString(sag([s * 3.15, FY + 2.82, 2.87], [s * 3.15, FY + 2.82, -0.1], 0.15, 6), 22));
  for (let i = 0; i < 6; i++) { const sp = []; for (let k = 0; k <= 30; k++) { const a = k * 0.6, y = 0.2 + k * 0.1; sp.push(new THREE.Vector3(Math.cos(a) * 0.13, y, Math.sin(a) * 0.13)); } const g = lightString(sp, 40, 0xffd48a, 0.025); g.position.set((i < 3 ? -2.9 : 2.9), 0, 2.7); if (i % 3 === 0) root.add(g); }
  { const b = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.95), new THREE.MeshStandardMaterial({ map: bannerTex(), roughness: 0.6 })); b.position.set(0, FY + 3.35, 2.87); root.add(b); }
  A.VORDACH = new THREE.Vector3(0, FY + 3.11, 1.35);   // Oberseite Vordach (F17: Katzen sitzen hier)
  // Teppich zum Eingang (rot)
  ground(1.6, 7.5, M({ color: 0x8a1a2a, roughness: 0.95 }), 0, 0.125, 5.2); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const p = new THREE.Group(); p.position.set(s * 1.1, 0.12, 2.6 + i * 1.6); root.add(p); p.add(cyl(0.04, 0.05, 0.9, gold, 0, 0.45, 0, 10)); p.add(sphere(0.06, gold, 0, 0.93, 0, 10)); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const sg = []; for (let k = 0; k <= 8; k++) { const kk = k / 8; sg.push(new THREE.Vector3(s * 1.1, 0.12 + 0.86 - Math.sin(kk * Math.PI) * 0.16, 2.6 + i * 1.6 + kk * 1.6)); } const rope = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sg), 10, 0.018, 6), M({ color: 0x8a1a2a, roughness: 0.6 })); root.add(rope); }
  // Schulhof
  ground(64, 21.5, M({ map: (() => { const t = paving(); t.repeat.set(16, 6); return t; })(), roughness: 0.85 }), 0, 0.11, 11.6);
  // Fahrradständer (links) + abgestellte Räder
  const steel = M({ color: 0xb8bcc4, metalness: 0.85, roughness: 0.3 }); A.RAD = new THREE.Vector3(-6.5, 0.11, 6.0);
  for (let i = 0; i < 7; i++) { const bx = -9 + i * 0.8; const arc = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.025, 8, 20, Math.PI), steel); arc.position.set(bx, 0.11 + 0.35, 6.0); arc.rotation.y = Math.PI / 2; root.add(arc); for (const dz of [-0.35, 0.35]) add(cyl(0.025, 0.025, 0.35, steel, bx, 0.11 + 0.17, 6.0 + dz, 8)); }
  add(box(6.4, 0.1, 2.6, M({ color: 0x5a6a7a, roughness: 0.4, metalness: 0.4 }), -6.6, 2.4, 6.0)); for (const [x, z] of [[-9.6, 4.9], [-3.6, 4.9], [-9.6, 7.1], [-3.6, 7.1]]) add(cyl(0.05, 0.05, 2.3, steel, x, 1.25, z, 8));
  [0x2a6ad0, 0x3a3a3e, 0xd8342a].forEach((c, i) => { const b = makeFahrrad({ farbe: c }); b.rotation.y = Math.PI / 2; b.position.set(-8.6 + i * 1.6 + (i === 2 ? 0.8 : 0), 0.11, 6.0); root.add(b); });
  // Laternen (leuchtend) + Licht
  A.outLights = []; const lampHead = glow(0xffe8b8, 2.4);
  const laterne = (x, z, light = false) => { const g = new THREE.Group(); g.position.set(x, 0.11, z); root.add(g); const m = M({ color: 0x2a3036, roughness: 0.4, metalness: 0.5 }); g.add(cyl(0.06, 0.09, 3.6, m, 0, 1.8, 0, 10)); g.add(cyl(0.2, 0.12, 0.08, m, 0, 3.62, 0, 12)); g.add(cyl(0.16, 0.12, 0.42, lampHead, 0, 3.9, 0, 12)); g.add(new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.2, 12), m)).children.at(-1).position.y = 4.2;
    if (light) { const p = new THREE.PointLight(0xffd8a0, 6, 13, 1.4); p.position.set(x, 3.7, z); root.add(p); A.outLights.push(p); } return g; };
  for (const [x, z, l] of [[-4.2, 3.2, true], [4.2, 3.2, true], [-12, 9, false], [12, 9, true], [-4, 15, false], [4, 15, false], [-18, 16, false], [18, 16, false], [0, 21.2, false]]) laterne(x, z, l);
  // Bäume in Beeten, Bänke, Basketballkorb, Mülleimer
  for (const [x, z] of [[-14, 4], [14, 4], [-20, 10], [20, 10], [-10, 17], [10, 17], [-24, 3], [24, 3]]) { const t = tree(r, 5.5 + r()); t.position.set(x, 0.11, z); add(t); add(cyl(0.9, 0.9, 0.25, M({ color: 0x8a8478 }), x, 0.23, z, 16)); }
  for (const [x, z, ry] of [[-12.5, 6.2, 0], [12.5, 6.2, 0], [7.5, 18.5, Math.PI]]) { const g = new THREE.Group(); g.position.set(x, 0.11, z); g.rotation.y = ry; root.add(g); const wd = M({ map: T.planks ? T.planks(0x9a6a3a, 1, 3, 2) : null, color: 0x9a6a3a, roughness: 0.8 }); g.add(box(1.8, 0.06, 0.45, wd, 0, 0.45, 0)); g.add(box(1.8, 0.4, 0.05, wd, 0, 0.75, -0.22)); for (const s of [-0.8, 0.8]) g.add(box(0.06, 0.45, 0.45, M({ color: 0x2a2c30 }), s, 0.22, 0)); }
  { const g = new THREE.Group(); g.position.set(16, 0.11, 14); g.rotation.y = -Math.PI / 2; root.add(g); const m = M({ color: 0x2a4a8a, roughness: 0.5, metalness: 0.3 }); g.add(cyl(0.08, 0.08, 3.05, m, 0, 1.52, -0.6, 10)); g.add(box(1.8, 1.05, 0.05, M({ color: 0xf4f4f0, roughness: 0.4 }), 0, 3.4, 0)); g.add(box(0.6, 0.45, 0.06, M({ color: 0xd8342a }), 0, 3.25, 0.01));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.015, 8, 24), M({ color: 0xe86a2a, metalness: 0.5 })); ring.rotation.x = Math.PI / 2; ring.position.set(0, 3.05, 0.28); g.add(ring); g.add(box(0.06, 0.06, 0.6, m, 0, 3.0, -0.3));
    const net = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.15, 0.4, 12, 1, true), new THREE.MeshStandardMaterial({ color: 0xf4f4f0, wireframe: true })); net.position.set(0, 2.85, 0.28); g.add(net); }
  for (let i = 0; i < 6; i++) add(box(0.08, 0.005, 9, M({ color: 0xf4f4f0 }), 13.5 + (i % 2) * 5, 0.116, 14)); add(box(5, 0.005, 0.08, M({ color: 0xf4f4f0 }), 16, 0.116, 9.5)); add(box(5, 0.005, 0.08, M({ color: 0xf4f4f0 }), 16, 0.116, 18.5));
  // Schulhof-Rand: Hecke + Zaun mit Tor-Lücke, Gehweg, Straße, Gegenseite
  for (const [x0, x1] of [[-32, -3], [3, 32]]) { add(box(x1 - x0, 1.1, 0.7, M({ map: T.leaves ? T.leaves(0x2f6a2a) : null, color: 0x2f6a2a, roughness: 0.9 }), (x0 + x1) / 2, 0.66, 22.4)); }
  for (const s of [-1, 1]) add(box(0.5, 1.6, 0.5, brick, s * 3.25, 0.8, 22.4));
  ground(130, 2.5, M({ map: paving(), roughness: 0.85 }), 0, 0.12, 23.75); add(box(130, 0.14, 0.18, M({ color: 0xa8a49a }), 0, 0.06, 25.05));
  ground(130, 7.0, M({ map: asphalt(), roughness: 0.9 }), 0, 0.0, 28.6); for (let i = -32; i < 32; i++) add(box(1.6, 0.01, 0.12, M({ color: 0xf4f4f0 }), i * 4, 0.012, 28.6));
  add(box(130, 0.14, 0.18, M({ color: 0xa8a49a }), 0, 0.06, 32.15)); ground(130, 3.0, M({ map: paving(), roughness: 0.85 }), 0, 0.12, 33.6);
  const hcols = [0xf0d8a8, 0xd8b8a0, 0xc8d8e0, 0xe8c8c0, 0xd0e0c0, 0xf0e0c8, 0xc8c0d8];
  let xo = -62, k = 0; while (xo < 62) { const w = 5.5 + r() * 2.5, h = 8 + r() * 6; const fr = facade(w, h, hcols[k % hcols.length], r, null); fr.rotation.y = Math.PI; fr.position.set(xo + w / 2, 0, 35.1); add(fr);
    for (let fy = 3.6; fy < h - 0.8; fy += 2.7) for (let fx = -w / 2 + 0.9; fx < w / 2 - 0.5; fx += 1.5) if (r() < 0.4) { const wl = box(0.86, 1.24, 0.02, winLit, 0, 0, 0); wl.position.set(xo + w / 2 - (fx + 0.25), fy, 35.1 - 0.06); root.add(wl); }
    xo += w + 0.05; k++; }
  for (let i = -8; i <= 8; i++) { const l = laterne(i * 8 + 2, 33.0); }
  const carCols = [0xd8342a, 0x2a6ad0, 0xf0f0f0, 0x2a2a2a, 0x3a8a3a, 0xf0c02a, 0x8a8a90];
  for (let i = 1; i <= 7; i++) { const c = auto(carCols[(i + 14) % carCols.length]); c.position.set(i * 6.8 + 1, 0, 26.2); add(c); }
  for (let i = -5; i <= 5; i++) { if (i === -2) continue; const c = auto(carCols[(i + 20) % carCols.length]); c.rotation.y = Math.PI; c.position.set(i * 7.9 - 2.5, 0, 31.0); add(c); }
  // Nachbarhäuser seitlich (Front zum Schulhof, entlang x ±34 … ±60) und hinter der Schule
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const w = 6 + r() * 2, h = 9 + r() * 5; const fr = facade(w, h, hcols[(i + 2) % hcols.length], r, null); fr.position.set(s * (36 + i * 7.5), 0, 20.5); fr.rotation.y = Math.PI; add(fr); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const w = 7, h = 9 + r() * 4; const fr = facade(w, h, hcols[(i + 4) % hcols.length], r, null); fr.rotation.y = s * Math.PI / 2 * -1; fr.position.set(s * 34.5, 0, 14 - i * 8); add(fr); }
  // Weite: Rasen, Hinterhäuser-Ring, Hügelring
  ground(320, 320, M({ map: T.grass ? T.grass(0x3a5a30, 60) : null, color: 0x3a5a30 }), 0, -0.02, 0);
  for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2; const R = 70 + r() * 14; const w = 8 + r() * 6, h = 10 + r() * 16; const b = box(w, h, 8, M({ color: hcols[i % hcols.length], roughness: 0.95 }), Math.cos(a) * R, h / 2, Math.sin(a) * R); b.rotation.y = -a; add(b);
    for (let j = 0; j < 4; j++) if (r() < 0.6) { const wl = box(1.0, 1.2, 0.05, winLit, 0, 0, 0); const lx = (r() - 0.5) * (w - 2), ly = 2 + r() * (h - 4); wl.position.set(Math.cos(a) * (R - 4.05) - Math.sin(a) * lx * -1, ly, Math.sin(a) * (R - 4.05) + Math.cos(a) * lx * -1); wl.rotation.y = -a + Math.PI / 2; root.add(wl); } }
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; const R = 120 + r() * 15; const h = sphere(34 + r() * 16, M({ color: 0x1e2c26, roughness: 1 }), Math.cos(a) * R, -12, Math.sin(a) * R, 16); h.scale.set(1.6, 0.9, 1); h.castShadow = false; root.add(h); }
  root.updateMatrixWorld(true);
  A.w = (x, y, z) => new THREE.Vector3(AX + x, y, z);
  A.setInside = (on) => { A.inLights.forEach(p => { p.visible = true; p.intensity = p.userData.i0 ?? (p.userData.i0 = p.intensity); p.intensity = on ? p.userData.i0 : 0; }); A.outLights.forEach(p => { p.intensity = p.userData.i0 ?? (p.userData.i0 = p.intensity); p.intensity = on ? 0 : p.userData.i0; }); };
  A.inLights.forEach(p => p.userData.i0 = p.intensity); A.outLights.forEach(p => p.userData.i0 = p.intensity);
  return A;
}
// Licht-Einstellungen (Modus-Objekte für E.setMode('inside', …)), passend zur Aula
export const AULA_L = {
  INNEN: { skyTop: 0x070d24, skyHor: 0x24305e, fog: 0x161e3e, fogD: 0.0, key: [0xffd8b0, 0.25, [0.3, 0.9, 0.5]], hemi: [0xffd8b8, 0x4a2a3a, 0.75], fill: 0.3, rim: [0xffc8a0, 0.5], env: 0.45, clouds: false, stars: false, vig: 0.26, bloom: 0.45, exp: 1.05, sat: 1.12, con: 1.06 },
  NACHT: { skyTop: 0x060b20, skyHor: 0x1e2a52, fog: 0x141c3a, fogD: 0.004, key: [0x9ab0ff, 0.9, [0.5, 0.8, 0.6]], hemi: [0x6a7ac8, 0x2a2430, 0.85], fill: 0.25, rim: [0xa8b8ff, 0.55], env: 0.35, clouds: false, stars: true, vig: 0.24, bloom: 0.42, exp: 1.1, sat: 1.05, con: 1.06 },
};
