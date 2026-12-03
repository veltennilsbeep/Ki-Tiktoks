// Block-Tiere im Roblox-Stil (eigenes Design): Golden Retriever, Dackel, Hamster, Katze, Goldfisch, Wellensittich, Kaninchen.
// Jedes Tier: Gruppe mit userData { head, tail, legs[], ears[], setFace(kind), collar } – Animation über Rotation an Pivots.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, envMapIntensity: 0.35, ...o });
function rb(w, h, d, m, r = 0.03) { const g = new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2)); const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; }
function at(parent, obj, x, y, z) { obj.position.set(x, y, z); parent.add(obj); return obj; }

// Fell-Textur (leichte Strähnen)
const furCache = new Map();
function furTex(color, seed = 3) {
  const k = color + ':' + seed; if (furCache.has(k)) return furCache.get(k);
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const col = new THREE.Color(color); x.fillStyle = '#' + col.getHexString(); x.fillRect(0, 0, 256, 256);
  let s = seed * 977 + 1; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 700; i++) { const px = r() * 256, py = r() * 256; x.strokeStyle = r() < 0.5 ? `rgba(0,0,0,${0.05 + r() * 0.07})` : `rgba(255,255,255,${0.05 + r() * 0.08})`; x.lineWidth = 1 + r() * 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 6, py + 6 + r() * 8); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; furCache.set(k, t); return t;
}
const fur = (color, seed) => new THREE.MeshStandardMaterial({ color: 0xffffff, map: furTex(color, seed), roughness: 0.9, envMapIntensity: 0.3 });

// Tiergesichter als Decal (512x512): normal | smile | sad | sniff | shock
const INK = '#1a1614';
const faceCache = new Map();
function animalFace(kind, style) {
  const key = kind + ':' + style; if (faceCache.has(key)) return faceCache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  const eye = (cx, cy, r) => { x.fillStyle = INK; x.beginPath(); x.ellipse(cx, cy, r, r * 1.15, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(cx + r * 0.3, cy - r * 0.4, r * 0.38, 0, 7); x.fill(); x.beginPath(); x.arc(cx - r * 0.3, cy + r * 0.4, r * 0.16, 0, 7); x.fill(); };
  const big = style === 'hamster' ? 1.15 : 1;
  const ey = style === 'fish' ? 210 : 200;
  if (kind === 'happy') { x.strokeStyle = INK; x.lineWidth = 22; x.lineCap = 'round'; [150, 362].forEach(cx => { x.beginPath(); x.arc(cx, ey + 20, 42 * big, 1.15 * Math.PI, 1.85 * Math.PI); x.stroke(); }); }
  else if (kind === 'sad') { [150, 362].forEach(cx => eye(cx, ey + 10, 40 * big)); x.strokeStyle = INK; x.lineWidth = 14; x.lineCap = 'round'; x.beginPath(); x.moveTo(100, 130); x.lineTo(190, 150); x.moveTo(412, 130); x.lineTo(322, 150); x.stroke();
    x.fillStyle = 'rgba(120,190,255,0.95)'; [[136, 250], [376, 250]].forEach(([cx, cy]) => { x.beginPath(); x.roundRect(cx - 14, cy, 28, 130, 14); x.fill(); }); }
  else if (kind === 'shock') { [150, 362].forEach(cx => { x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, ey, 54 * big, 0, 7); x.fill(); x.strokeStyle = INK; x.lineWidth = 9; x.stroke(); x.fillStyle = INK; x.beginPath(); x.arc(cx, ey + 6, 20, 0, 7); x.fill(); }); }
  else if (kind === 'sniff') { x.strokeStyle = INK; x.lineWidth = 18; x.lineCap = 'round'; [150, 362].forEach(cx => { x.beginPath(); x.moveTo(cx - 40, ey + 6); x.quadraticCurveTo(cx, ey + 26, cx + 40, ey + 6); x.stroke(); }); }
  else [150, 362].forEach(cx => eye(cx, ey, 44 * big));
  if (style === 'hamster' || style === 'cat') { x.fillStyle = 'rgba(240,120,130,0.35)'; [[110, 330], [402, 330]].forEach(([cx, cy]) => { x.beginPath(); x.ellipse(cx, cy, 52, 30, 0, 0, 7); x.fill(); }); }
  // Mund (für Hamster/Katze/Kaninchen auf dem Gesicht; Hunde haben eine Schnauze)
  if (style === 'hamster' || style === 'cat' || style === 'rabbit') {
    x.strokeStyle = INK; x.lineWidth = 12; x.lineCap = 'round';
    x.fillStyle = style === 'cat' ? '#e8708a' : '#d86a7a'; x.beginPath(); x.moveTo(236, 300); x.lineTo(276, 300); x.lineTo(256, 326); x.closePath(); x.fill();
    if (kind === 'happy' || kind === 'smile') { x.beginPath(); x.arc(226, 330, 30, 0.1 * Math.PI, 0.9 * Math.PI); x.stroke(); x.beginPath(); x.arc(286, 330, 30, 0.1 * Math.PI, 0.9 * Math.PI); x.stroke(); }
    else if (kind === 'sad') { x.beginPath(); x.arc(256, 400, 40, 1.2 * Math.PI, 1.8 * Math.PI); x.stroke(); }
    else if (kind === 'shock') { x.fillStyle = INK; x.beginPath(); x.ellipse(256, 372, 22, 30, 0, 0, 7); x.fill(); }
    else { x.beginPath(); x.moveTo(256, 326); x.lineTo(256, 348); x.moveTo(256, 348); x.quadraticCurveTo(236, 366, 220, 350); x.moveTo(256, 348); x.quadraticCurveTo(276, 366, 292, 350); x.stroke(); }
    if (style !== 'rabbit') { x.lineWidth = 5; x.strokeStyle = 'rgba(30,25,20,0.7)'; [[-1, 300], [-1, 330], [1, 300], [1, 330]].forEach(([sd, y]) => { x.beginPath(); x.moveTo(256 + sd * 70, y); x.lineTo(256 + sd * 190, y + (y - 315) * 0.8); x.stroke(); }); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; faceCache.set(key, t); return t;
}
function faceDecal(parent, w, h, style, x, y, z) {
  const m = new THREE.MeshStandardMaterial({ map: animalFace('normal', style), transparent: true, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); parent.add(p);
  return k => { m.map = animalFace(k, style); };
}
function collarOn(parent, w, d, y, z, color) {
  const g = new THREE.Group(); g.position.set(0, y, z); parent.add(g); const cm = mat(color, { roughness: 0.45 });
  g.add(rb(w + 0.03, 0.06, d + 0.03, cm, 0.02));
  const tag = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 14).rotateX(Math.PI / 2), mat(0xe8c040, { metalness: 0.8, roughness: 0.3 })); tag.position.set(0, -0.07, d / 2 + 0.02); g.add(tag);
  return g;
}

/** Hund (Golden Retriever / Dackel). o: { fur, belly, collar, long=false (Dackel), ears } – Front nach +z, Pfoten auf y=0 */
export function createDog(o = {}) {
  const root = new THREE.Group(); const F = fur(o.fur ?? 0xe0a84a, 5), B = fur(o.belly ?? 0xf0c878, 7);
  const L = o.long ? 1.0 : 0.82, legH = o.long ? 0.16 : 0.36, bodyH = 0.36, bodyW = 0.36;
  const body = new THREE.Group(); body.position.y = legH + bodyH / 2; root.add(body);
  body.add(rb(bodyW, bodyH, L, F, 0.08));
  at(body, rb(bodyW * 0.8, 0.06, L * 0.7, B, 0.03), 0, -bodyH / 2 - 0.0, 0);
  // Beine (Pivot oben)
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => { const p = new THREE.Group(); p.position.set(sx * bodyW * 0.3, legH, sz * (L / 2 - 0.12)); root.add(p);
    at(p, rb(0.13, legH + 0.06, 0.14, F, 0.04), 0, -legH / 2 + 0.03, 0); at(p, rb(0.15, 0.07, 0.18, B, 0.03), 0, -legH + 0.035, 0.02); return p; });
  // Kopf
  const head = new THREE.Group(); head.position.set(0, bodyH * 0.35, L / 2 + 0.02); body.add(head);
  at(head, rb(0.34, 0.32, 0.32, F, 0.09), 0, 0.12, 0.08);
  const snout = at(head, rb(0.2, 0.15, 0.2, B, 0.05), 0, 0.03, 0.31);
  at(head, rb(0.08, 0.06, 0.05, mat(0x1a1614, { roughness: 0.35 }), 0.02), 0, 0.09, 0.42);
  const mouth = at(head, rb(0.16, 0.025, 0.04, mat(0x2a1a14), 0.01), 0, -0.02, 0.41);
  const tongue = at(head, rb(0.08, 0.02, 0.12, mat(0xe86a7a, { roughness: 0.5 }), 0.01), 0, -0.065, 0.39); tongue.rotation.x = -0.6; tongue.visible = false;
  const setFace = faceDecal(head, 0.3, 0.3, 'dog', 0, 0.16, 0.245);
  // Ohren (Schlappohren, Pivot oben)
  const ears = [-1, 1].map(sd => { const p = new THREE.Group(); p.position.set(sd * 0.17, 0.25, 0.06); head.add(p); const e = rb(0.06, o.long ? 0.26 : 0.22, 0.17, F, 0.03); e.position.y = -0.1; p.add(e); p.rotation.z = sd * 0.12; return p; });
  // Schwanz (Pivot hinten oben)
  const tail = new THREE.Group(); tail.position.set(0, bodyH * 0.3, -L / 2); body.add(tail);
  const tl = rb(0.09, 0.09, o.long ? 0.3 : 0.42, F, 0.04); tl.position.z = o.long ? -0.15 : -0.2; tail.add(tl); tail.rotation.x = o.long ? -0.2 : -0.75;
  if (!o.long) { const tf = rb(0.13, 0.11, 0.18, F, 0.05); tf.position.z = -0.38; tail.add(tf); }
  const collar = collarOn(head, 0.3, 0.26, -0.06, -0.02, o.collar ?? 0xd8342a);
  root.userData = { body, head, legs, ears, tail, tongue, mouth, kind: 'dog', baseTail: tail.rotation.x,
    setFace: k => { setFace(k === 'smile' ? 'happy' : k); tongue.visible = k === 'smile' || k === 'happy' || k === 'sniff'; } };
  return root;
}

/** Hamster: rund, Pausbacken. Front +z */
export function createHamster(o = {}) {
  const root = new THREE.Group(); const F = fur(o.fur ?? 0xe8c89a, 11), W = fur(0xfaf2e6, 12);
  const body = new THREE.Group(); body.position.y = 0.11; root.add(body);
  at(body, rb(0.24, 0.2, 0.26, F, 0.09), 0, 0, 0);
  at(body, rb(0.18, 0.12, 0.05, W, 0.04), 0, -0.02, 0.12);
  const head = new THREE.Group(); head.position.set(0, 0.06, 0.08); body.add(head);
  at(head, rb(0.2, 0.17, 0.14, F, 0.07), 0, 0.03, 0.04);
  const cheeks = [-1, 1].map(sd => at(head, rb(0.08, 0.08, 0.08, W, 0.035), sd * 0.085, -0.015, 0.08));
  [-1, 1].forEach(sd => { const e = at(head, new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), mat(0xe0a0a0)), sd * 0.07, 0.12, 0.02); e.scale.z = 0.4; });
  const setFace = faceDecal(head, 0.17, 0.17, 'hamster', 0, 0.035, 0.112);
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => { const p = new THREE.Group(); p.position.set(sx * 0.07, 0.04, sz * 0.08); root.add(p); at(p, rb(0.05, 0.04, 0.06, mat(0xf0b8b0), 0.015), 0, -0.02, 0); return p; });
  const collar = collarOn(head, 0.17, 0.12, -0.05, 0.02, o.collar ?? 0x9a4ad8); collar.children[1].scale.setScalar(0.5);
  root.userData = { body, head, legs, ears: [], tail: null, cheeks, kind: 'hamster', setFace: k => setFace(k === 'smile' ? 'happy' : k) };
  return root;
}

/** Katze (grau getigert) */
export function createCat(o = {}) {
  const root = new THREE.Group(); const F = fur(o.fur ?? 0x9a9aa2, 21);
  const legH = 0.3, bodyH = 0.26, L = 0.62;
  const body = new THREE.Group(); body.position.y = legH + bodyH / 2; root.add(body);
  at(body, rb(0.26, bodyH, L, F, 0.08), 0, 0, 0);
  for (let i = 0; i < 4; i++) at(body, rb(0.27, 0.035, 0.05, mat(0x5a5a62), 0.015), 0, 0.12, -0.2 + i * 0.12);
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => { const p = new THREE.Group(); p.position.set(sx * 0.08, legH, sz * (L / 2 - 0.08)); root.add(p); at(p, rb(0.09, legH + 0.04, 0.09, F, 0.03), 0, -legH / 2 + 0.02, 0); return p; });
  const head = new THREE.Group(); head.position.set(0, 0.1, L / 2 + 0.02); body.add(head);
  at(head, rb(0.28, 0.24, 0.22, F, 0.08), 0, 0.08, 0.06);
  const ears = [-1, 1].map(sd => { const e = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 4), F); e.position.set(sd * 0.09, 0.24, 0.05); e.rotation.y = Math.PI / 4; e.castShadow = true; head.add(e); return e; });
  const setFace = faceDecal(head, 0.24, 0.22, 'cat', 0, 0.08, 0.172);
  const tail = new THREE.Group(); tail.position.set(0, 0.08, -L / 2); body.add(tail); const tl = rb(0.06, 0.06, 0.45, F, 0.03); tl.position.z = -0.22; tail.add(tl); tail.rotation.x = -1.0;
  const collar = collarOn(head, 0.24, 0.18, -0.04, 0.02, o.collar ?? 0x3a8a4a);
  root.userData = { body, head, legs, ears, tail, kind: 'cat', baseTail: -1.0, setFace: k => setFace(k === 'smile' ? 'happy' : k) };
  return root;
}

/** Goldfisch (orange), Front +z, Mitte auf y=0 */
export function createFish(o = {}) {
  const root = new THREE.Group(); const F = mat(o.color ?? 0xf08a2a, { roughness: 0.35, envMapIntensity: 0.8 });
  const body = new THREE.Group(); root.add(body);
  at(body, rb(0.1, 0.16, 0.22, F, 0.05), 0, 0, 0);
  const tail = new THREE.Group(); tail.position.z = -0.1; body.add(tail);
  const tf = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.14, 4).rotateX(-Math.PI / 2), mat(0xffb04a, { roughness: 0.4, transparent: true, opacity: 0.9 })); tf.scale.x = 0.25; tf.position.z = -0.06; tail.add(tf);
  at(body, rb(0.02, 0.06, 0.08, mat(0xffb04a), 0.01), 0, 0.09, -0.02);
  const head = new THREE.Group(); body.add(head);
  [-1, 1].forEach(sd => { const e = at(head, new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), mat(0x101010, { roughness: 0.2 })), sd * 0.051, 0.03, 0.06); });
  const collar = collarOn(body, 0.1, 0.12, 0.0, 0.03, o.collar ?? 0x4a8ad8); collar.scale.set(1, 0.6, 1);
  root.userData = { body, head, legs: [], ears: [], tail, kind: 'fish', setFace: () => {} };
  return root;
}

/** Wellensittich (grün-gelb) */
export function createBudgie(o = {}) {
  const root = new THREE.Group(); const G = mat(0x6ad04a, { roughness: 0.7 }), Y = mat(0xf2e040, { roughness: 0.7 });
  const body = new THREE.Group(); body.position.y = 0.14; root.add(body);
  at(body, rb(0.13, 0.18, 0.13, G, 0.05), 0, 0, 0);
  const head = new THREE.Group(); head.position.y = 0.12; body.add(head);
  at(head, rb(0.12, 0.11, 0.12, Y, 0.045), 0, 0.02, 0.01);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.05, 4).rotateX(Math.PI / 2), mat(0xe8a040)); bk.position.set(0, 0.0, 0.08); head.add(bk);
  [-1, 1].forEach(sd => at(head, new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), mat(0x101010)), sd * 0.055, 0.04, 0.035));
  const wings = [-1, 1].map(sd => { const p = new THREE.Group(); p.position.set(sd * 0.07, 0.05, 0); body.add(p); const w = rb(0.02, 0.14, 0.1, mat(0x3a9a3a), 0.01); w.position.y = -0.06; p.add(w); return p; });
  const tail = new THREE.Group(); tail.position.set(0, -0.06, -0.06); body.add(tail); const tl = rb(0.04, 0.02, 0.16, mat(0x2a6ab0), 0.01); tl.position.z = -0.07; tail.add(tl); tail.rotation.x = 0.5;
  const legs = [-1, 1].map(sd => { const p = new THREE.Group(); p.position.set(sd * 0.03, 0.05, 0); root.add(p); at(p, rb(0.015, 0.05, 0.015, mat(0xe8a0a0), 0.005), 0, -0.025, 0); return p; });
  root.userData = { body, head, legs, ears: [], tail, wings, kind: 'bird', setFace: () => {} };
  return root;
}

/** Kaninchen (weiß, Statist) */
export function createRabbit(o = {}) {
  const root = new THREE.Group(); const F = fur(o.fur ?? 0xf2f0ea, 31);
  const body = new THREE.Group(); body.position.y = 0.14; root.add(body);
  at(body, rb(0.24, 0.24, 0.32, F, 0.09), 0, 0, 0);
  const head = new THREE.Group(); head.position.set(0, 0.1, 0.15); body.add(head);
  at(head, rb(0.18, 0.17, 0.16, F, 0.06), 0, 0.03, 0.03);
  const ears = [-1, 1].map(sd => { const e = rb(0.05, 0.2, 0.03, F, 0.02); e.position.set(sd * 0.05, 0.2, 0.0); e.rotation.z = sd * 0.15; head.add(e); return e; });
  const setFace = faceDecal(head, 0.17, 0.16, 'rabbit', 0, 0.03, 0.112);
  const collar = collarOn(head, 0.16, 0.14, -0.05, 0.01, o.collar ?? 0xe8443a);
  root.userData = { body, head, legs: [], ears, tail: null, kind: 'rabbit', setFace: k => setFace(k === 'smile' ? 'happy' : k) };
  return root;
}

/** Tier animieren: walk (Phase), wag (0..1), sniff (0..1 Kopf runter), tremble */
export function animalPose(a, p = {}, t = 0) {
  const u = a.userData; const w = p.walk != null ? Math.sin(p.walk) * (p.amp ?? 0.6) : 0;
  u.legs.forEach((l, i) => { l.rotation.x = (i === 0 || i === 3 ? w : -w); });
  if (u.tail && u.kind === 'dog') { u.tail.rotation.y = (p.wag || 0) * 0.9 * Math.sin(t * 26); u.tail.rotation.x = u.baseTail - (p.wag || 0) * 0.35; }
  if (u.tail && u.kind === 'cat') u.tail.rotation.y = 0.25 * Math.sin(t * 2.2);
  if (u.tail && u.kind === 'fish') u.tail.rotation.y = 0.5 * Math.sin(t * 14);
  if (u.head) { u.head.rotation.x = (p.sniff || 0) * 0.55 + (p.nod || 0); u.head.rotation.y = p.look || 0; }
  if (u.body && p.tremble) { u.body.position.x = p.tremble * 0.006 * Math.sin(t * 70); }
  if (u.ears && u.kind === 'dog') u.ears.forEach((e, i) => { e.rotation.x = (p.earsDown || 0) * 0.5 + (p.walk != null ? 0.15 * Math.sin(p.walk * 2) : 0); });
  if (u.wings) u.wings.forEach((wg, i) => { wg.rotation.z = (i ? -1 : 1) * (p.flap || 0) * (0.6 + 0.6 * Math.sin(t * 40)); });
}
