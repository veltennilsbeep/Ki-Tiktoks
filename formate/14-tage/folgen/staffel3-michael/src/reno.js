// Folge 9 (Baumarkt): Hütte nach dem Umbau – Schwedenrot gestrichen, weiße Fenster, grüne Tür, Blumenkästen, Lichterkette auf der Veranda,
// Klo-Häuschen mit echtem Klo (Spülung), Dusche mit Solar-Boiler + Brause (Wasser/Dampf). const R = renoHuette(HU, E); R.set(true|false); R.wasser(on, t); R.kloWasser(k)
// Gilt ab Folge 9 dauerhaft (Grundlage fürs Finale „Sterne“).
import * as THREE from 'three';
import { M, box, cyl, sphere, mesh } from './tex.js';
import { toilette, solarBoiler, blumenkasten, lichterkette } from './baumarkt.js';

export function renoHuette(HU, E) {
  const R = { on: false, teile: {} }; const CH = { huette: [], klo: [], dusche: [] }; let CAT = 'huette'; const changes = { push: (f) => CH[CAT].push(f) };
  const tint = (mat, rgb) => { if (!mat?.color) { console.log("tint ohne Farbe", mat?.type); return; } changes.push(() => { const c = mat.color.clone(); return [() => mat.color.copy(c), () => mat.color.setRGB(...rgb)]; }); };
  const swap = (mesh, i, neu) => changes.push(() => { const alt = Array.isArray(mesh.material) ? mesh.material[i] : mesh.material; return [() => { if (Array.isArray(mesh.material)) mesh.material[i] = alt; else mesh.material = alt; }, () => { if (Array.isArray(mesh.material)) mesh.material[i] = neu; else mesh.material = neu; }]; });
  const hide = (o) => changes.push(() => [() => { o.visible = true; }, () => { o.visible = false; }]);
  const ROT = [1.12, 0.42, 0.36];
  const weiss = M({ color: 0xf4f0e6, roughness: 0.55 }); const gruen = M({ color: 0x2f5a4a, roughness: 0.5 }), laden = M({ color: 0x4f7f5f, roughness: 0.55 });
  const inInnen = (o) => { let p = o; while (p) { if (p === HU.innen) return true; p = p.parent; } return false; };
  // Hütte: Stämme (Material-Array, 3 Teile) → rot; Fenster-Gruppen (mit Glas) → weiße Rahmen; Giebel (Extrude) → rot; Tür → grün
  const seen = new Set();
  HU.hut.traverse(o => { if (!o.isMesh || inInnen(o)) return;
    if (Array.isArray(o.material) && o.material.length === 3 && o.material[0].map && !seen.has(o.material[0])) { seen.add(o.material[0]); tint(o.material[0], ROT); }
    if (!Array.isArray(o.material) && o.geometry.type === 'ExtrudeGeometry' && !seen.has(o.material)) { seen.add(o.material); tint(o.material, ROT); } });
  HU.hut.children.forEach(g => { if (!g.isGroup) return; const hasGlas = g.children.some(c => c.isMesh && c.material?.isMeshPhysicalMaterial); if (!hasGlas) return;
    g.traverse(o => { if (!o.isMesh || o.material?.isMeshPhysicalMaterial) return; swap(o, 0, o.parent === g ? weiss : laden); }); });
  HU.tuer.traverse(o => { if (o.isMesh && o.material.map) swap(o, 0, gruen); });
  CAT = 'klo';
  // Klo-Häuschen: Bretter rot, Tür weiß, Sitzbank/Loch/Blätter weg, echtes Klo + Rolle + Spiegel
  const K = HU.klo; const kloNeu = new THREE.Group(); K.add(kloNeu); kloNeu.visible = false;
  K.traverse(o => { if (!o.isMesh || o.parent === kloNeu) return; const p = o.geometry.parameters || {};
    if (o.geometry.type === 'BoxGeometry' && Math.abs(p.width - 1.05) < 0.02 && Math.abs(p.height - 0.5) < 0.02) hide(o);
    if (o.geometry.type === 'CylinderGeometry' && Math.abs(p.radiusTop - 0.14) < 0.005) hide(o);
    if (o.geometry.type === 'SphereGeometry' && Math.abs(p.radius - 0.07) < 0.005) hide(o);
    if (o.geometry.type === 'BoxGeometry' && Math.abs(p.width - 0.2) < 0.01 && Math.abs(p.height - 0.25) < 0.01) hide(o);
    if (o.material?.map && !seen.has(o.material) && !(o.material.map.repeat?.x === 1 && o.geometry.type === 'BoxGeometry' && p.height < 0.1)) { let inT = false; let q = o; while (q) { if (q === HU.kloTuer) inT = true; q = q.parent; } seen.add(o.material); if (inT) swap(o, 0, weiss); else tint(o.material, ROT); } });
  const KLO = toilette(); KLO.position.set(0, 0.1, -0.6 + 0.38); kloNeu.add(KLO); R.KLO = KLO;
  kloNeu.add(cyl(0.055, 0.055, 0.1, M({ color: 0xfafaf8, roughness: 0.8 }), 0.42, 0.9, -0.5, 16)).children.at(-1).rotation.z = Math.PI / 2; kloNeu.add(box(0.16, 0.02, 0.06, M({ color: 0xdfe3e6, metalness: 0.9, roughness: 0.2 }), 0.42, 0.97, -0.55));
  const bild = box(0.02, 0.26, 0.2, weiss, -0.53, 1.45, -0.1); kloNeu.add(bild);
  const pfl = cyl(0.07, 0.06, 0.12, M({ color: 0xd8c8b0 }), -0.4, 0.94, -0.52, 12); kloNeu.add(pfl); for (let i = 0; i < 6; i++) { const b = sphere(0.05, M({ color: 0x4a8a4a, roughness: 0.6 }), -0.4 + Math.cos(i) * 0.04, 1.06 + (i % 3) * 0.03, -0.52 + Math.sin(i) * 0.04, 8); b.scale.set(0.5, 1.2, 0.3); kloNeu.add(b); }
  kloNeu.add(box(0.5, 0.42, 0.2, M({ color: 0xf0ece0, roughness: 0.6 }), 0.32, 0.31, -0.48));   // kleines Regal neben dem Klo (verdeckt den alten Sitz-Ansatz)
  CAT = 'dusche';
  // Dusche: Bretter rot, Fass + Eimer weg, Solar-Boiler + Brausekopf, neuer Vorhang (weiß-blau gestreift)
  const D = HU.dusche; const duNeu = new THREE.Group(); D.add(duNeu); duNeu.visible = false;
  D.children.forEach(c => { if (c.isGroup && c !== duNeu) hide(c); });
  D.traverse(o => { if (!o.isMesh || o.parent === duNeu) return; const p = o.geometry.parameters || {};
    if (o.geometry.type === 'CylinderGeometry' && Math.abs(p.radiusTop - 0.13) < 0.005) hide(o);   // Eimer
    if (o.geometry.type === 'SphereGeometry' && Math.abs(p.radius - 0.03) < 0.005) hide(o);
    if (o.geometry.type === 'CylinderGeometry' && p.radiusTop < 0.008) hide(o);   // Zugseil
    if (o.geometry.type === 'PlaneGeometry' && o.material?.side === THREE.DoubleSide) { R.vorhang = o; const c2 = document.createElement('canvas'); c2.width = 256; c2.height = 256; const x = c2.getContext('2d'); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#f6f6f2' : '#4a8ac8'; x.fillRect(i * 32, 0, 32, 256); } const t = new THREE.CanvasTexture(c2); t.colorSpace = THREE.SRGBColorSpace; swap(o, 0, new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, side: THREE.DoubleSide })); }
    if (o.material?.map && o.geometry.type === 'BoxGeometry' && (p.height > 1.5 || p.depth > 1.2 || p.width > 1.2) && !seen.has(o.material)) { seen.add(o.material); tint(o.material, ROT); } });
  const SB = solarBoiler(); SB.position.set(0, 2.79, -0.15); SB.scale.setScalar(0.85); duNeu.add(SB);
  const chrom = M({ color: 0xdfe3e6, metalness: 0.95, roughness: 0.15 }); duNeu.add(cyl(0.018, 0.018, 0.5, chrom, 0, 2.5, 0, 8)); const kopf = cyl(0.11, 0.06, 0.04, chrom, 0, 2.24, 0, 20); duNeu.add(kopf);
  // Wasser (Strahlen) + Dampf
  const wasser = new THREE.Group(); duNeu.add(wasser); const wm = new THREE.MeshStandardMaterial({ color: 0xe8f8ff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.7, depthWrite: false, emissive: 0x204050, emissiveIntensity: 0.2 });
  for (let i = 0; i < 14; i++) { const a = i * 2.39, rr = 0.03 + (i % 4) * 0.02; const s = cyl(0.008, 0.013, 2.05, wm, Math.cos(a) * rr * 2.2, 1.2, Math.sin(a) * rr * 2.2, 5); s.rotation.set(Math.sin(a) * 0.08, 0, Math.cos(a) * 0.08); s.castShadow = false; wasser.add(s); }
  const dm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.22, depthWrite: false }); const dampf = []; for (let i = 0; i < 10; i++) { const s = sphere(0.12 + (i % 3) * 0.05, dm.clone(), 0, 0, 0, 12); s.castShadow = false; duNeu.add(s); dampf.push(s); }
  R.wasser = (on, t = 0) => { wasser.visible = on; dampf.forEach((s, i) => { s.visible = on; const f = (t * 0.35 + i / 10) % 1; s.position.set(Math.sin(i * 2.1) * 0.35 * (0.5 + f), 0.8 + f * 2.2, Math.cos(i * 1.7) * 0.3 * (0.5 + f)); s.scale.setScalar(0.6 + f * 1.2); s.material.opacity = 0.16 * Math.sin(f * Math.PI); }); wasser.children.forEach((c, i) => { c.scale.y = 0.96 + 0.04 * Math.sin(t * 30 + i); }); };
  R.wasser(false);
  // Veranda + Fenster: Blumenkästen, Lichterkette, Fußmatte, Töpfe
  const deko = new THREE.Group(); HU.hut.add(deko); deko.visible = false; const FY = HU.FY, zf = HU.HUETTE.z1;
  for (const x of [-2.0, 2.0]) { const b = blumenkasten(1.3, x > 0 ? 5 : 9); b.position.set(x, 1.19, zf + 0.35); deko.add(b); }
  for (const x of [-2.3, 2.3]) { const b = blumenkasten(1.6, x > 0 ? 11 : 13); b.position.set(x, FY + 0.98, zf + 1.73); deko.add(b); }
  const Y = 2.42, Z = zf + 1.78; const LK = [[-3.6, -1.15], [-1.15, 1.15], [1.15, 3.6]].map(([a, b]) => { const l = lichterkette(new THREE.Vector3(a, Y, Z), new THREE.Vector3(b, Y, Z), 10, 0.16); deko.add(l); return l; });
  R.lkMat = LK[0].userData.mat; LK.forEach(l => { l.children.forEach(c => { if (c.material === l.userData.mat) c.material = R.lkMat; }); });
  const lkLicht = new THREE.PointLight(0xffc870, 0, 7, 1.6); lkLicht.position.set(0, Y - 0.3, Z + 0.3); deko.add(lkLicht); R.lkLicht = lkLicht;
  const [mc, mx] = [document.createElement('canvas'), null]; mc.width = 256; mc.height = 128; { const x = mc.getContext('2d'); x.fillStyle = '#8a6a3a'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#3a2a1a'; x.font = 'bold 40px Poppins'; x.textAlign = 'center'; x.fillText('WILLKOMMEN', 128, 78); }
  const mt = new THREE.CanvasTexture(mc); mt.colorSpace = THREE.SRGBColorSpace; deko.add(box(1.0, 0.015, 0.5, new THREE.MeshStandardMaterial({ map: mt, roughness: 1 }), 0, FY + 0.03, zf + 0.6));
  for (const x of [-0.75, 0.75]) { const tp = cyl(0.17, 0.13, 0.32, M({ color: 0xc86a3a, roughness: 0.7 }), x, 0.16, zf + 2.55, 16); deko.add(tp); for (let i = 0; i < 9; i++) { const b = sphere(0.09, M({ color: 0x3a7a32, roughness: 0.7 }), x + Math.cos(i * 0.7) * 0.08, 0.42 + (i % 3) * 0.07, zf + 2.55 + Math.sin(i * 0.7) * 0.08, 8); b.scale.set(0.6, 1.3, 0.6); deko.add(b); } for (let i = 0; i < 5; i++) deko.add(sphere(0.035, M({ color: [0xff3a5a, 0xffc83a, 0xf8f4f0][i % 3] }), x + Math.cos(i * 1.3) * 0.1, 0.58 + (i % 2) * 0.05, zf + 2.55 + Math.sin(i * 1.3) * 0.1, 8)); }
  deko.traverse(o => { if (o.isMesh && !o.material.emissiveIntensity) o.castShadow = true; });
  // Umschalten (Teile einzeln: huette = Farbe + Deko, klo, dusche)
  const FN = {}; for (const k of Object.keys(CH)) FN[k] = CH[k].map(f => f());
  const EXTRA = { huette: [deko], klo: [kloNeu], dusche: [duNeu] };
  R.teil = (k, on) => { if (R.teile[k] === on) return; R.teile[k] = on; FN[k].forEach(([alt, neu]) => (on ? neu : alt)()); EXTRA[k].forEach(o => o.visible = on); if (k === 'dusche' && !on) R.wasser(false); if (k === 'huette' && !on) { lkLicht.intensity = 0; } };
  R.set = (on) => { for (const k of Object.keys(CH)) R.teil(k, on); R.on = on; };
  R.licht = (k) => { R.lkMat.emissiveIntensity = 0.6 + 2.4 * k; lkLicht.intensity = 3 * k; };
  for (const k of Object.keys(CH)) R.teile[k] = true; R.set(false);
  // Klo-Wasser-Strudel (Spülung): Textur dreht sich
  { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); const g = x.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, '#2a6a8a'); g.addColorStop(1, '#bfe8f4'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.strokeStyle = 'rgba(255,255,255,0.75)'; x.lineWidth = 7; for (let k = 0; k < 5; k++) { x.beginPath(); for (let a = 0; a < 7; a += 0.1) { const rr = 10 + a * 16; x.lineTo(128 + Math.cos(a + k * 1.26) * rr, 128 + Math.sin(a + k * 1.26) * rr); } x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.center.set(0.5, 0.5); const w = KLO.userData.wasser; const alt = w.material; const neu = new THREE.MeshStandardMaterial({ map: t, roughness: 0.05 });
    R.strudel = (on, t0 = 0) => { w.material = on ? neu : alt; t.rotation = -t0 * 9; }; }
  return R; }

// Günther mit Farbe: Fell-Materialien Richtung Rot tönen (k 0 … 1), Rücknahme mit 0
export function guentherFarbe(gu) { const mats = []; gu.traverse(o => { if (!o.isMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m, i) => { if (!m.color || m.userData.farbe) return; const c = m.clone(); c.userData.farbe = true; c.userData.orig = m.color.clone(); if (Array.isArray(o.material)) o.material[i] = c; else o.material = c; mats.push(c); }); });
  const rot = new THREE.Color(0xd8402e); return (k) => mats.forEach(m => { const o = m.userData.orig; const l = (o.r + o.g + o.b) / 3; if (l < 0.08) { m.color.copy(o); return; } m.color.copy(o).lerp(rot.clone().multiplyScalar(0.55 + l * 0.6), k); }); }
