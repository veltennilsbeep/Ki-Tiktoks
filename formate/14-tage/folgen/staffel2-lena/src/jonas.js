// Staffel 2 Lena – JONAS (Nils 23.12.): eigene Figur, NICHT wie Daniel. Braune Locken, die nach vorne in die Stirn fallen;
// Ball-Outfit = schwarzer Smoking: weißes Hemd, schwarzes Jackett (Satin-Revers), schwarze Hose, schwarze Schuhe, schwarze Fliege.
//   const j = makeJonas(K.person)            → Figur (wie andere Personen: place(), pose(), hideAll() funktionieren)
//   const pp = makePappJonas(K)              → lebensgroßer Pappaufsteller mit gedrucktem Foto von Jonas (Gruppe; .userData.body kippen)
import * as THREE from 'three';
import { torsoSurface } from './daniel.js';
import { NEBEN, L } from './serie.js';
import { rng } from './tex.js';

export const JONAS = { ...NEBEN, frisur: 'ohne', oberteil: 'hemd', shirtFarbe: '#f8f8f6', hose: 'jeans', schuhe: 'sneaker', hautfarbe: 0.12, blass: 0.0, bauch: 0.0, augen: 'schoen', brille: 'keine' };
const HAIR = 0x5b3820;

// ---------- Locken ----------
export function addLocken(d, col = HAIR) { const H = d.userData.head; const g = new THREE.Group(); g.name = 'Locken'; H.add(g); const r = rng(23);
  const mats = [0, 1, 2, 3].map(i => new THREE.MeshStandardMaterial({ color: new THREE.Color(col).multiplyScalar(0.78 + i * 0.1), roughness: 0.5, envMapIntensity: 0.7 }));
  // Grundkappe (Oberkopf + Hinterkopf, vorne bis zum Haaransatz), dunkler = Tiefe zwischen den Locken
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 40, 22, 0, Math.PI * 2, 0, Math.PI * 0.53), mats[0]); cap.scale.set(1.04, 1.08, 1.05); cap.position.set(0, 0.165, -0.008); cap.rotation.x = -0.56; cap.castShadow = true; g.add(cap); cap.material = mats[1];
  const M = () => mats[1 + Math.floor(r() * 3)];
  // Locke = kleine Spirale (Korkenzieher) entlang einer Achse: dicht gewickelt, Strang dünn
  const spiral = (p, axis, len, rad, tube, turns = 2.2) => { const ax = axis.clone().normalize(); const t1 = new THREE.Vector3(0, 1, 0); if (Math.abs(ax.dot(t1)) > 0.9) t1.set(1, 0, 0); const u = new THREE.Vector3().crossVectors(ax, t1).normalize(), w = new THREE.Vector3().crossVectors(ax, u); const ph0 = r() * 6.28;
    const pts = []; for (let k = 0; k <= 28; k++) { const t = k / 28; const a = ph0 + t * turns * Math.PI * 2; const rr = rad * (1 - 0.35 * t); pts.push(p.clone().addScaledVector(ax, t * len).addScaledVector(u, Math.cos(a) * rr).addScaledVector(w, Math.sin(a) * rr)); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 56, tube, 6, false), M()); m.castShadow = true; g.add(m); return m; };
  const C0 = new THREE.Vector3(0, 0.165, -0.008), RX = 0.176, RY = 0.186, RZ = 0.18;
  // Ganzer Kopf dicht: Spiralen gleichmäßig über die ganze Kappe verteilt (Fibonacci), liegen leicht nach unten/außen (Nils 23.12.: hinten + Seiten genauso dicht wie vorne)
  cap.updateMatrix(); const NC = 520, TH = Math.PI * 0.53;
  for (let i = 0; i < NC; i++) { const t = (i + 0.5) / NC; const th = Math.acos(1 - t * (1 - Math.cos(TH))); const ph = i * 2.39996;
    const loc = new THREE.Vector3(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph)).multiplyScalar(0.17); const p = loc.clone().applyMatrix4(cap.matrix);
    const n = p.clone().sub(new THREE.Vector3(0, 0.165, -0.008)).normalize(); const down = new THREE.Vector3(0, -1, 0).addScaledVector(n, -n.dot(new THREE.Vector3(0, -1, 0))).normalize();
    const front = n.z > 0.5 && n.y < 0.75; const ax = front ? new THREE.Vector3(0, -0.6, 1).normalize() : down.clone().multiplyScalar(0.75).addScaledVector(n, 0.65).normalize();
    spiral(p.addScaledVector(n, -0.003), ax, 0.026 + r() * 0.016, 0.0125 + r() * 0.004, 0.0064 + r() * 0.0014, 1.6 + r() * 0.8); }
  // Pony: Locken fallen nach vorne in die Stirn (Spiralen hängen nach vorne-unten, mittig länger)
  for (let L2 = 0; L2 < 2; L2++) for (let i = 0; i < 17; i++) { const x = -0.115 + (i / 16) * 0.23 + (r() - 0.5) * 0.02 + L2 * 0.007; const y = 0.305 + r() * 0.012 - L2 * 0.012; const z = 0.112 + 0.01 * (1 - (x / 0.13) ** 2) + L2 * 0.012 - 0.025 * (x / 0.13) ** 2;
    const len = 0.06 + 0.035 * (1 - Math.abs(x) / 0.13) * (0.5 + 0.5 * r()); spiral(new THREE.Vector3(x, y, z), new THREE.Vector3(x * 0.5, -1, 0.6), len, 0.012 + r() * 0.004, 0.0064, 2.2 + r() * 0.8); }
  // Schläfen (kurz, über den Ohren) + Nackenrand
  for (const s2 of [-1, 1]) for (let i = 0; i < 8; i++) spiral(new THREE.Vector3(s2 * (0.158 + r() * 0.01), 0.2 + r() * 0.07, -0.04 + r() * 0.1), new THREE.Vector3(s2 * 0.6, -1, 0.15), 0.03, 0.012, 0.0064, 1.7);
  for (let i = 0; i < 26; i++) { const a = Math.PI + (i / 25 - 0.5) * 2.2; spiral(new THREE.Vector3(Math.sin(a) * 0.158, 0.1 + r() * 0.05, Math.cos(a) * 0.158 - 0.01), new THREE.Vector3(Math.sin(a) * 0.4, -1, Math.cos(a) * 0.4), 0.032, 0.012, 0.0064, 1.8); }
  d.userData.locken = g; return g; }

function addLockenV1(d, col = HAIR) { const H = d.userData.head; const g = new THREE.Group(); g.name = 'Locken'; H.add(g); const r = rng(23);
  const mats = [0, 1, 2, 3].map(i => new THREE.MeshStandardMaterial({ color: new THREE.Color(col).multiplyScalar(0.78 + i * 0.1), roughness: 0.5, envMapIntensity: 0.7 }));
  // Grundkappe (Oberkopf + Hinterkopf, vorne bis zum Haaransatz), dunkler = Tiefe zwischen den Locken
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 40, 22, 0, Math.PI * 2, 0, Math.PI * 0.53), mats[0]); cap.scale.set(1.04, 1.08, 1.05); cap.position.set(0, 0.165, -0.008); cap.rotation.x = -0.56; cap.castShadow = true; g.add(cap);
  const M = () => mats[1 + Math.floor(r() * 3)];
  // Locke = kleine Spirale (Korkenzieher) entlang einer Achse: dicht gewickelt, Strang dünn
  const spiral = (p, axis, len, rad, tube, turns = 2.2) => { const ax = axis.clone().normalize(); const t1 = new THREE.Vector3(0, 1, 0); if (Math.abs(ax.dot(t1)) > 0.9) t1.set(1, 0, 0); const u = new THREE.Vector3().crossVectors(ax, t1).normalize(), w = new THREE.Vector3().crossVectors(ax, u); const ph0 = r() * 6.28;
    const pts = []; for (let k = 0; k <= 28; k++) { const t = k / 28; const a = ph0 + t * turns * Math.PI * 2; const rr = rad * (1 - 0.35 * t); pts.push(p.clone().addScaledVector(ax, t * len).addScaledVector(u, Math.cos(a) * rr).addScaledVector(w, Math.sin(a) * rr)); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 56, tube, 6, false), M()); m.castShadow = true; g.add(m); return m; };
  const C0 = new THREE.Vector3(0, 0.165, -0.008), RX = 0.176, RY = 0.186, RZ = 0.18;
  // Oberkopf: viele kurze Spiralen, die nach außen und leicht nach vorne zeigen (Volumen)
  for (let i = 0; i < 170; i++) { const th = Math.acos(1 - r() * 1.25); const ph = r() * Math.PI * 2; const dir = new THREE.Vector3(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph));
    if (dir.z > 0.35 && dir.y < 0.62) continue; if (dir.z <= 0.35 && dir.y < -0.05 + (dir.z < -0.2 ? -0.35 : 0)) continue;
    const p = new THREE.Vector3(C0.x + dir.x * RX, C0.y + dir.y * RY, C0.z + dir.z * RZ); const ax = dir.clone().add(new THREE.Vector3(0, -0.2, 0.55)).normalize();
    spiral(p.addScaledVector(dir, -0.004), ax, 0.026 + r() * 0.018, 0.013 + r() * 0.004, 0.0062 + r() * 0.0015, 1.6 + r()); }
  // Pony: Locken fallen nach vorne in die Stirn (Spiralen hängen nach vorne-unten, mittig länger)
  for (let L2 = 0; L2 < 2; L2++) for (let i = 0; i < 17; i++) { const x = -0.115 + (i / 16) * 0.23 + (r() - 0.5) * 0.02 + L2 * 0.007; const y = 0.305 + r() * 0.012 - L2 * 0.012; const z = 0.112 + 0.01 * (1 - (x / 0.13) ** 2) + L2 * 0.012 - 0.025 * (x / 0.13) ** 2;
    const len = 0.06 + 0.035 * (1 - Math.abs(x) / 0.13) * (0.5 + 0.5 * r()); spiral(new THREE.Vector3(x, y, z), new THREE.Vector3(x * 0.5, -1, 0.6), len, 0.012 + r() * 0.004, 0.0064, 2.2 + r() * 0.8); }
  // Schläfen + Nacken (kurz, nicht über die Ohren)
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) spiral(new THREE.Vector3(s * (0.155 + r() * 0.01), 0.22 + r() * 0.07, -0.03 + r() * 0.09), new THREE.Vector3(s * 0.6, -1, 0.2), 0.03, 0.011, 0.006, 1.6);
  for (let i = 0; i < 14; i++) { const a = Math.PI + (r() - 0.5) * 1.9; spiral(new THREE.Vector3(Math.sin(a) * 0.15, 0.13 + r() * 0.06, Math.cos(a) * 0.15), new THREE.Vector3(Math.sin(a) * 0.4, -1, Math.cos(a) * 0.4), 0.035, 0.012, 0.0062, 1.8); }
  d.userData.locken = g; return g; }

// ---------- Smoking ----------
function jacketTex(base = '#16161a', lap = [40, 40, 46]) { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); const W = 1024, H = 512;
  x.fillStyle = base; x.fillRect(0, 0, W, H); const r = rng(4); for (let i = 0; i < 7000; i++) { x.fillStyle = `rgba(255,255,255,${r() * 0.025})`; x.fillRect(r() * W, r() * H, 2, 1); }
  // v: 0 = Saum unten, 1 = Hals; Knopf bei v ≈ 0.43. Zeile im Canvas: y = (1 - v) * H. u = 0.5 vorne.
  const half = v => v < 0.43 ? 0.006 + (0.43 - v) * 0.09 : 0.008 + (v - 0.43) * 0.15;
  const img = x.getImageData(0, 0, W, H); const dt = img.data; const lapelW = 0.034;
  for (let py = 0; py < H; py++) { const v = 1 - py / H; const hw = half(v); for (let px = 0; px < W; px++) { const u = px / W; const du = Math.abs(u - 0.5); const k = (py * W + px) * 4;
    if (du < hw) { dt[k + 3] = 0; continue; }
    if (v > 0.43 && v < 0.96 && du < hw + lapelW * Math.min(1, (v - 0.43) / 0.12) * (v > 0.85 ? (0.96 - v) / 0.11 : 1)) { const sh = 18 * Math.sin(px * 0.05 + py * 0.02); dt[k] = lap[0] + sh; dt[k + 1] = lap[1] + sh; dt[k + 2] = lap[2] + sh; } } }
  x.putImageData(img, 0, 0);
  // Knopf, Brusttasche mit Einstecktuch, Seitentaschen
  x.fillStyle = '#050507'; x.beginPath(); x.arc(0.5 * W + 6, (1 - 0.42) * H, 7, 0, 7); x.fill();
  x.fillStyle = '#0c0c10'; x.fillRect(0.585 * W, (1 - 0.72) * H, 60, 6); x.fillStyle = '#f4f4f0'; x.beginPath(); x.moveTo(0.585 * W + 10, (1 - 0.72) * H); x.lineTo(0.585 * W + 26, (1 - 0.72) * H - 14); x.lineTo(0.585 * W + 42, (1 - 0.72) * H); x.fill();
  for (const s of [-1, 1]) { x.fillStyle = '#0a0a0d'; x.fillRect((0.5 + s * 0.11) * W - 36, (1 - 0.22) * H, 72, 5); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function jacketGeo(st) { const NU = 72, NV = 40, y0 = -0.17, y1 = 0.6; const pos = [], uv = [], idx = [];
  for (let j = 0; j <= NV; j++) { const v = j / NV; const y = y0 + (y1 - y0) * v; for (let i = 0; i <= NU; i++) { const u = i / NU; const ph = (u - 0.5) * Math.PI * 2; const off = 0.03 + 0.012 * Math.max(0, (0.1 - y) / 0.27) + (y > 0.5 ? -0.01 * (y - 0.5) / 0.1 : 0);
    const p = torsoSurface(st, ph, y, off); pos.push(p.x, p.y, p.z); uv.push(u, v); } }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, e = c + 1; idx.push(a, b, c, b, e, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
export function addSmoking(d, v1 = false, o = {}) { const U = d.userData, st = U.state, P = U.parts;   // o: { jacket: '#css', lapel: [r,g,b], sleeve, pants, bow (Farben), krawatte: Farbe → Krawatte statt Fliege }
  const black = new THREE.MeshStandardMaterial({ color: o.sleeve ?? 0x18181c, roughness: 0.55, envMapIntensity: 0.5 });
  const jm = new THREE.MeshStandardMaterial({ map: jacketTex(o.jacket, o.lapel), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.5, envMapIntensity: 0.55 });
  const jk = new THREE.Mesh(jacketGeo(st), jm); jk.castShadow = jk.receiveShadow = true; P.add(jk); U.jacket = jk;
  // Ärmel schwarz (Hemd-Manschetten bleiben weiß), Hose + Gürtelbund schwarz, Schuhe schwarz glänzend
  const sleeve = U.shirtMat; const footSet = new Set(); U.feet.forEach(f => f.traverse(o => footSet.add(o)));
  const pantMats = new Set(); [...U.legs, ...U.knees].forEach(l => l.traverse(o => { if (o.isMesh && !footSet.has(o) && o.material !== sleeve) pantMats.add(o.material); }));
  const skinMat = (() => { let m = null; U.hands[0].traverse(o => { if (!m && o.isMesh) m = o.material; }); return m; })(); pantMats.delete(skinMat);
  const pantsM = new THREE.MeshStandardMaterial({ color: o.pants ?? 0x1a1a1f, roughness: 0.6 }); const shoeM = new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.18, metalness: 0.2, envMapIntensity: 1.0 });
  const shirtW = new THREE.MeshStandardMaterial({ color: 0xf6f6f3, roughness: 0.75 });
  d.traverse(o => { if (!o.isMesh || footSet.has(o)) return; if (o.material === sleeve) o.material = o.parent === P ? shirtW : black; else if (pantMats.has(o.material)) o.material = pantsM; else if (o.material?.color && o.material.color.getHex() === 0x2a4373) o.material = pantsM; });
  P.children.forEach(o => { if (o.isMesh && o.geometry?.type === 'LatheGeometry' && o.material?.map && o.material !== shirtW && o.position.y === 0) { const bb = new THREE.Box3().setFromObject(o); if (bb.max.y - bb.min.y < 0.4 && o.geometry.parameters?.points?.[0]?.y < -0.1) o.material = pantsM; } });
  // kleinere, hautfarbene Nase (Unterschied zu Daniel)
  U.head.children.forEach(o => { if (o.isMesh && Math.abs(o.position.y - 0.14) < 0.002 && Math.abs(o.position.z - 0.165) < 0.002) { o.scale.multiplyScalar(0.72); o.position.z -= 0.006; o.material = o.material.clone(); o.material.color.copy(skinMat.color); } });
  U.feet.forEach(f => f.traverse(o => { if (o.isMesh) o.material = shoeM; }));
  // Fliege (Schleife: zwei Flügel mit eingezogener Mitte + Knoten)
  const bm = new THREE.MeshStandardMaterial({ color: o.bow ?? 0x0e0e12, roughness: 0.35, envMapIntensity: 0.8 }); const bs = new THREE.Shape(); bs.moveTo(0, 0.006); bs.bezierCurveTo(0.012, 0.012, 0.03, 0.022, 0.04, 0.018); bs.quadraticCurveTo(0.046, 0, 0.04, -0.018); bs.bezierCurveTo(0.03, -0.022, 0.012, -0.012, 0, -0.006); bs.closePath();
  const bg = new THREE.ExtrudeGeometry(bs, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.003, bevelSegments: 3, curveSegments: 10 }); bg.translate(0, 0, -0.004);
  const bow = new THREE.Group(); for (const s2 of [-1, 1]) { const w = new THREE.Mesh(bg, bm); w.scale.x = s2; w.castShadow = true; bow.add(w); } const kn = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.016, 0.014), bm); bow.add(kn);
  if (v1) { bow.position.set(0, 0.566, 0.112); bow.rotation.x = -0.3; } else { bow.position.set(0, 0.563, 0.138); bow.rotation.x = -0.22; bow.scale.setScalar(1.2); } if (o.krawatte == null) { P.add(bow); U.fliege = bow; } else { // lange Krawatte, folgt der Hemdbrust
    const tm = new THREE.MeshStandardMaterial({ color: o.krawatte, roughness: 0.45, side: THREE.DoubleSide }); const NV = 16, pos = [], idx = []; const y0 = 0.565, y1 = 0.27;
    for (let j = 0; j <= NV; j++) { const v = j / NV; const y = y0 + (y1 - y0) * v; const w = v < 0.06 ? 0.012 : v > 0.9 ? 0.026 * (1 - (v - 0.9) / 0.1 * 0.9) : 0.012 + 0.016 * v; for (const sx of [-1, 1]) { const q = torsoSurface(st, sx * w / 0.13, y, 0.022); pos.push(q.x, q.y, q.z); } }
    for (let j = 0; j < NV; j++) { const a = j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); tg.setIndex(idx); tg.computeVertexNormals();
    const tie = new THREE.Mesh(tg, tm); tie.castShadow = true; P.add(tie); const knot = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.026, 0.016), tm); knot.position.set(0, 0.56, 0.135); knot.rotation.x = -0.25; P.add(knot); U.krawatte = tie; }
  return d; }
export function makeJonas(person, st = JONAS, o = {}) { const d = person(st); if (o.v1) addLockenV1(d); else addLocken(d); addSmoking(d, !!o.v1); d.userData.isJonas = true; d.userData.defaultFace = 'smug'; return d; }

// ---------- Pappaufsteller mit gedrucktem Foto ----------
// Rendert Jonas einmal vor zwei Hintergründen (grün/magenta) und schneidet ihn frei → Druckbild mit weißem Schnittrand.
export function jonasPrint(K, o = {}) { const { E, V, person, hideAll, place } = K; const X = -420;
  const j = makeJonas(person, JONAS, { v1: true }); const bgM = new THREE.MeshBasicMaterial({ color: 0x00ff00, toneMapped: false }); const bg = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), bgM); bg.position.set(X, 1, -3); E.scene.add(bg);
  hideAll(); place(j, [X, 0, 0], 0.12, o.pose || {}, o.face || 'smug', 0); const c = { pos: V(X + 0.05, 0.98, 4.6), target: V(X, 0.94, 0), fov: 26, shadow: 3 };
  const a = K.shot(c, L.STUDIO); bgM.color.set(0xff00ff); const b = K.shot(c, L.STUDIO); E.scene.remove(bg); hideAll();
  const W = a.width, H = a.height; const da = a.getContext('2d').getImageData(0, 0, W, H).data, db = b.getContext('2d').getImageData(0, 0, W, H).data;
  const alpha = new Uint8Array(W * H); let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let i = 0; i < W * H; i++) { const df = Math.abs(da[i * 4] - db[i * 4]) + Math.abs(da[i * 4 + 1] - db[i * 4 + 1]) + Math.abs(da[i * 4 + 2] - db[i * 4 + 2]); if (df < 60) { alpha[i] = 255; const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
  const M2 = Math.round(W * 0.03); x0 = Math.max(0, x0 - M2); x1 = Math.min(W - 1, x1 + M2); y0 = Math.max(0, y0 - M2); y1 = Math.min(H - 1, y1 + M2);
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1; const out = document.createElement('canvas'); out.width = cw; out.height = ch; const ox = out.getContext('2d'); const id = ox.createImageData(cw, ch); const od = id.data;
  const R = Math.max(3, Math.round(W * 0.012)); const mask = new Uint8Array(cw * ch); // weißer Schnittrand = Maske erweitert um R
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { if (!alpha[(y + y0) * W + x + x0]) continue; for (let dy = -R; dy <= R; dy += 2) for (let dx = -R; dx <= R; dx += 2) { if (dx * dx + dy * dy > R * R) continue; const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < cw && yy < ch) mask[yy * cw + xx] = 1; } }
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const k = (y * cw + x) * 4, s = ((y + y0) * W + x + x0) * 4; if (alpha[(y + y0) * W + x + x0]) { od[k] = da[s]; od[k + 1] = da[s + 1]; od[k + 2] = da[s + 2]; od[k + 3] = 255; } else if (mask[y * cw + x]) { od[k] = 246; od[k + 1] = 244; od[k + 2] = 238; od[k + 3] = 255; } }
  ox.putImageData(id, 0, 0); return out; }
export function makePappJonas(K, o = {}) { const cv = jonasPrint(K, o); const asp = cv.width / cv.height; const Hh = o.height ?? 1.85, Ww = Hh * asp;
  const tFront = new THREE.CanvasTexture(cv); tFront.colorSpace = THREE.SRGBColorSpace; tFront.anisotropy = 8;
  const bc = document.createElement('canvas'); bc.width = cv.width; bc.height = cv.height; const bx = bc.getContext('2d'); bx.drawImage(cv, 0, 0); bx.globalCompositeOperation = 'source-in'; bx.fillStyle = '#b48650'; bx.fillRect(0, 0, bc.width, bc.height);
  bx.globalCompositeOperation = 'source-atop'; const r = rng(9); for (let i = 0; i < 3000; i++) { bx.fillStyle = `rgba(80,50,20,${r() * 0.12})`; bx.fillRect(r() * bc.width, r() * bc.height, 3, 1); } bx.fillStyle = 'rgba(90,60,30,0.35)'; bx.font = `bold ${Math.round(bc.width * 0.07)}px Poppins`; bx.textAlign = 'center'; bx.fillText('↑ OBEN ↑', bc.width / 2, bc.height * 0.8);
  const tBack = new THREE.CanvasTexture(bc); tBack.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.Group(); const body = new THREE.Group(); g.add(body); g.userData.body = body;
  const front = new THREE.Mesh(new THREE.PlaneGeometry(Ww, Hh), new THREE.MeshStandardMaterial({ map: tFront, alphaTest: 0.5, roughness: 0.55, side: THREE.FrontSide })); front.position.set(0, Hh / 2, 0.003);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(Ww, Hh), new THREE.MeshStandardMaterial({ map: tBack, alphaTest: 0.5, roughness: 0.95, side: THREE.BackSide })); back.position.set(0, Hh / 2, -0.003);
  const edge = new THREE.Mesh(new THREE.PlaneGeometry(Ww, Hh), new THREE.MeshStandardMaterial({ map: tBack, alphaTest: 0.5, roughness: 0.95, side: THREE.DoubleSide })); edge.position.set(0, Hh / 2, 0); // Kartonkante (Dicke)
  const strut = new THREE.Mesh(new THREE.BoxGeometry(0.06, Hh * 0.5, 0.008), new THREE.MeshStandardMaterial({ color: 0xa87a48, roughness: 0.95 })); strut.position.set(0, Hh * 0.25, -0.16); strut.rotation.x = -0.38;
  body.add(front, back, edge, strut); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.userData.print = cv; return g; }
