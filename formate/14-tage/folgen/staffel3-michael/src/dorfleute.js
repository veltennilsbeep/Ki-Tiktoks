// Staffel 3 – Leute im Dorf (Wochenmarkt Folge 5, wiederverwendbar für Friseur/Mall): Marktfrau, Oma, Kinder, Koch, Tourist, Bäcker, Passanten.
//   import { makeFrau, makeMann, makeKind, schuerze, kochmuetze, sonnenhut, kamera, handtasche, muetze } from './dorfleute.js';
//   const d = makeFrau({ shirtFarbe: '#7a5aa8', hose: 'jeans' }, { haar: 0x9a9690, stil: 'dutt', alt: 0.7 });
//   Frauen: Wimpern, feinere Brauen, Lippen-Bögen (wie Steffi), Haare aus haare.js (offen | dutt). Männer: frisur aus daniel.js.
import * as THREE from 'three';
import { createDaniel, pose, TAG1 } from './daniel.js';
import { addHaare } from './haare.js';
import { M, box, cyl, sphere } from './tex.js';

const BASIS = { ...TAG1, pickel: 0, fettHaut: 0, augenringe: 0.05, blass: 0.1, muede: 0, hautfarbe: 0.04, haarFett: 0, frisur: 'ohne', bart: 0, monobraue: 0, bauchhaare: 0, rueckenhaare: 0,
  bauch: 0.15, doppelkinn: 0, buckel: 0, fliegen: 0, stink: 0, zaehne: 0, naegel: 0, flecken: 0, oberteil: 'hemd', shirtFarbe: '#6a8ab0', hose: 'jeans', schuhe: 'sneaker', headset: false, brille: 'keine', augen: 'rund', falten: 0.4, dreck: 0 };

function lippen(U) { const SM = new THREE.Group(); U.mouthG.add(SM); U.smileMouth = SM; [U.lipU, U.lipL, U.cav, U.teeth].forEach(o => o && (o.visible = false));
  const arc = (r, tube, span, col, y, z) => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 24, span), M({ color: col, roughness: 0.45 })); t.rotation.z = -Math.PI / 2 - span / 2; t.position.set(0, y, z); SM.add(t); return t; };
  arc(0.034, 0.0028, 1.5, 0x5a1a1e, 0.03, 0.012); arc(0.03, 0.0068, 1.25, 0xb45a5e, 0.021, 0.01); arc(0.06, 0.0048, 0.75, 0xa8545a, 0.064, 0.012);
  // offener Mund (Schreck / Rufen): dunkles Oval, wird mit setMouthOpen sichtbar
  const om = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 10), M({ color: 0x3a1214, roughness: 0.6 })); om.scale.set(1.1, 0.2, 0.35); om.position.set(0, 0.03, 0.006); SM.add(om); om.visible = false;
  U.setMouthOpen = (v) => { const k = v === true ? 1 : v === false ? 0 : +v || 0; om.visible = k > 0.05; om.scale.y = 0.2 + k * 0.9; }; }

// Frau: o = { haar, stil ('offen'|'dutt'), alt (0…1: Falten, graue Brauen), ohrringe }
export function makeFrau(st = {}, o = {}) {
  const d = createDaniel({ ...BASIS, falten: 0.5 + (o.alt ?? 0) * 0.5, ...st }); d.name = 'Frau'; const U = d.userData, H = U.head;
  const lm = M({ color: 0x1a1210, roughness: 0.6 }); U.eyes?.forEach((g, i) => { const s = i ? 1 : -1; for (let k = 0; k < 3; k++) { const a = 0.35 + k * 0.28; const l = box(0.003, 0.014, 0.003, lm, s * (0.012 + k * 0.011), 0.032 - k * 0.004, 0.022 - k * 0.006); l.rotation.z = -s * a; g.add(l); } });
  U.brows?.forEach(b => { b.scale.set(0.9, 0.6, 0.75); if (o.alt > 0.5) b.traverse(m => { if (m.isMesh) m.material = M({ color: 0x8a8680 }); }); });
  const lip = U.lipU?.material; if (lip) lip.color.lerp(new THREE.Color(0xb05a5e), 0.45);
  lippen(U);
  if (o.ohrringe !== false) { const gold = M({ color: o.alt > 0.5 ? 0xd8dce0 : 0xd8b050, metalness: 0.9, roughness: 0.25 }); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.TorusGeometry(0.01, 0.0025, 6, 16), gold); e.position.set(s * 0.165, 0.11, 0.0); e.rotation.y = Math.PI / 2; H.add(e); } }
  addHaare(d, { stil: o.stil ?? 'offen', farbe: o.haar ?? 0x5a3420 });
  U.laecheln = (k = 0.55) => { U.setFace('neutral'); U.smile = k; U.setMouthOpen(0); };
  return d; }

// Mann: frisur aus daniel.js ('buzz'|'mittelscheitel'|'vokuhila'), haarFarbe, schnurrbart
export function makeMann(st = {}, o = {}) {
  const d = createDaniel({ ...BASIS, frisur: 'buzz', falten: 0.5, ...st }); d.name = 'Mann'; const U = d.userData;
  if (o.schnurrbart) { const sm = M({ color: o.schnurrbart, roughness: 0.7 }); const g = new THREE.Group(); U.mouthG.add(g); for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.035, 4, 8), sm); b.rotation.z = Math.PI / 2 + s * 0.35; b.position.set(s * 0.022, 0.058, 0.014); g.add(b); } }
  if (o.glatze) U.head.traverse(m => { if (m.isMesh && m.name === 'hair') m.visible = false; });
  return d; }

// Kind (kleiner, rundes Gesicht): gleiche Figur, 0,62 skaliert (Position y bleibt Boden)
export function makeKind(st = {}, o = {}) { const d = o.maedchen ? makeFrau({ bauch: 0.05, falten: 0.1, ...st }, { haar: o.haar ?? 0xc8a050, stil: 'offen', ohrringe: false }) : makeMann({ frisur: 'mittelscheitel', bauch: 0.05, falten: 0.1, ...st });
  d.userData.kind = true; d.userData.scl = o.scl ?? 0.62; d.scale.setScalar(d.userData.scl); d.userData.head.scale.setScalar(1.18); return d; }

// ---------- Zubehör ----------
export function schuerze(d, col = 0x3a7a4a) { const T = d.userData.torso; const m = M({ color: col, roughness: 0.85 }); const g = new THREE.Group(); T.add(g);
  const sh = new THREE.Shape(); sh.moveTo(-0.16, 0.42); sh.lineTo(0.16, 0.42); sh.lineTo(0.2, 0.05); sh.lineTo(0.24, -0.55); sh.lineTo(-0.24, -0.55); sh.lineTo(-0.2, 0.05); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false }); const a = new THREE.Mesh(geo, m); a.position.set(0, 0, 0.215); a.castShadow = true; g.add(a);
  g.add(box(0.2, 0.12, 0.014, M({ color: new THREE.Color(col).multiplyScalar(0.8) }), 0, -0.18, 0.232));   // Tasche
  for (const s of [-1, 1]) { const st = box(0.02, 0.2, 0.01, m, s * 0.13, 0.52, 0.17); st.rotation.x = -0.5; g.add(st); }
  d.userData.schuerze = g; return g; }
export function kochmuetze(d) { const H = d.userData.head; const w = M({ color: 0xf8f8f4, roughness: 0.8 }); const g = new THREE.Group(); g.position.set(0, 0.24, -0.01); H.add(g);
  g.add(cyl(0.15, 0.15, 0.1, w, 0, 0, 0, 20)); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; g.add(sphere(0.075, w, Math.cos(a) * 0.1, 0.13, Math.sin(a) * 0.1, 12)); } g.add(sphere(0.1, w, 0, 0.16, 0, 14)); return g; }
export function muetze(d, col = 0xf4f0e8) { const H = d.userData.head; const m = M({ color: col, roughness: 0.8 }); const g = new THREE.Group(); g.position.set(0, 0.2, 0); H.add(g);
  const c = new THREE.Mesh(new THREE.SphereGeometry(0.165, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), m); c.scale.y = 0.55; c.castShadow = true; g.add(c); const sch = cyl(0.11, 0.11, 0.012, m, 0, 0.0, 0.12, 16); sch.scale.z = 0.6; g.add(sch); return g; }
export function sonnenhut(d, col = 0xe8d498) { const H = d.userData.head; const m = M({ color: col, roughness: 0.9 }); const g = new THREE.Group(); g.position.set(0, 0.2, 0); H.add(g);
  g.add(cyl(0.3, 0.3, 0.012, m, 0, 0, 0, 28)); g.add(cyl(0.14, 0.16, 0.13, m, 0, 0.065, 0, 20)); g.add(cyl(0.162, 0.162, 0.03, M({ color: 0xd8342a }), 0, 0.02, 0, 20)); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
export function kamera(d) { const T = d.userData.torso; const g = new THREE.Group(); g.position.set(0, 0.22, 0.24); T.add(g);
  g.add(box(0.13, 0.08, 0.05, M({ color: 0x1e1e22, roughness: 0.4 }), 0, 0, 0, 0.01)); g.add(cyl(0.028, 0.03, 0.05, M({ color: 0x2a2a2e, metalness: 0.5, roughness: 0.3 }), 0, 0, 0.045, 16)).children.at(-1).rotation.x = Math.PI / 2;
  g.add(cyl(0.02, 0.02, 0.003, M({ color: 0x5a7aa8, metalness: 0.9, roughness: 0.05 }), 0, 0, 0.071, 16)).children.at(-1).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { const r = box(0.008, 0.36, 0.008, M({ color: 0x2a2a2a }), s * 0.11, 0.17, -0.08); r.rotation.set(-0.4, 0, -s * 0.35); g.add(r); } return g; }
export function handtasche(col = 0x8a2a3a) { const g = new THREE.Group(); const m = M({ color: col, roughness: 0.4 }); g.add(box(0.22, 0.16, 0.08, m, 0, -0.16, 0, 0.02));
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.008, 6, 16, Math.PI), m); h.position.y = -0.08; g.add(h); g.add(box(0.03, 0.02, 0.01, M({ color: 0xd8b050, metalness: 0.9, roughness: 0.2 }), 0, -0.1, 0.042)); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
// Hawaii-Hemd: bunte Blüten auf die Hemd-Textur (Oberteil 'hemd' mit shirtFarbe)
export function hawaii(d) { d.userData.torso.traverse(m => { if (!m.isMesh || !m.material?.map) return; const img = m.material.map.image; if (!img?.getContext) return; if (m.userData.hawaii) return; m.userData.hawaii = true;
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 60; i++) { const px = r() * c.width, py = r() * c.height, R = 6 + r() * 8; x.fillStyle = ['#ffe14a', '#ff6a8a', '#ffffff', '#5ad0a0'][i % 4]; for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; x.beginPath(); x.ellipse(px + Math.cos(a) * R * 0.7, py + Math.sin(a) * R * 0.7, R * 0.55, R * 0.35, a, 0, 7); x.fill(); } x.fillStyle = '#c8402a'; x.beginPath(); x.arc(px, py, R * 0.25, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = m.material.map.wrapS; t.wrapT = m.material.map.wrapT; t.repeat.copy(m.material.map.repeat); m.material = m.material.clone(); m.material.map = t; }); }

export { pose };
