// Staffel 2 „Lena“ – Folge 8: Kleider + Boutique „Glanzstück“ (abgeleitet aus modeladen.js, Staffel 1).
// addKleid(d, { art: 'ball' | 'eng' | 'tuell' | 'kind', farbe }) – Figur vorher mit oberteil 'tshirt', hose 'boxer' anlegen (createDaniel-Basis).
//   Oberteil = Korsage auf der Körperform (torsoSurface, Herz-Ausschnitt + dünne Träger), Arme ärmellos (Schulterkugel in Hautfarbe),
//   Rock = Drehkörper an den Hüften mit Falten; 'ball' bodenlang mit Glitzersteinen, 'eng' knielang (Hüpf-Kleid), 'tuell' riesiger Tüll-Rock.
// addGuertel(d) – brauner Gürtel über dem Hoodie (Intro „Hoodie mit Gürtel“).
import * as THREE from 'three';
import { M, box, cyl, sphere } from './tex.js';
import { torsoSurface } from './daniel.js';
import { buildModeladen, MX } from './modeladen.js';
import { signTex } from './friseur.js';
export { MX };
const V = (...a) => new THREE.Vector3(...a);
function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
const PROF = [[-0.12, 0.155], [-0.04, 0.168], [0.04, 0.176], [0.14, 0.182], [0.26, 0.184], [0.36, 0.182], [0.44, 0.176], [0.51, 0.16], [0.56, 0.12], [0.59, 0.075], [0.61, 0.05]];
function profR(y) { y = Math.max(-0.12, y); for (let i = 1; i < PROF.length; i++) if (y <= PROF[i][0]) { const [y0, r0] = PROF[i - 1], [y1, r1] = PROF[i]; const k = (y - y0) / (y1 - y0); return r0 + (r1 - r0) * (1 - Math.cos(k * Math.PI)) / 2; } return 0.05; }

// Fläche auf der Körperform: ph = Winkel (0 = vorne), y von yBot bis top(ph)
function bodySurface(st, yBot, top, off, mat, NU = 72, NV = 18, ph0 = -Math.PI, ph1 = Math.PI) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= NU; i++) { const ph = ph0 + (ph1 - ph0) * i / NU; const yt = top(ph); for (let j = 0; j <= NV; j++) { const y = yBot + (yt - yBot) * j / NV; const p = torsoSurface(st, ph, y, off); pos.push(p.x, p.y, p.z); uv.push(i / NU, j / NV); } }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = (i + 1) * (NV + 1) + j; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; }
// Rock: Profil r(y) (Hüft-Koordinaten), Ellipse sx/sz, Falten fold(t)
function skirtGeo(y0, y1, rf, o = {}) { const N = o.rows ?? 40, SEG = o.seg ?? 96; const pos = [], uv = [], idx = [];
  for (let i = 0; i <= SEG; i++) { const ph = -Math.PI + 2 * Math.PI * i / SEG; for (let j = 0; j <= N; j++) { const t = j / N; const y = y0 + (y1 - y0) * t; let r = rf(t, y);
      r += (o.fold ? o.fold(t) : 0) * (Math.sin(ph * (o.nf ?? 14) + Math.sin(ph * 3) * 0.8) * 0.7 + Math.sin(ph * 23 + 1.3) * 0.3);
      const sx = typeof o.sx === 'function' ? o.sx(t) : (o.sx ?? 1.2), sz = typeof o.sz === 'function' ? o.sz(t) : (o.sz ?? 0.96);
      const hem = (o.hem && t > 0.97) ? o.hem * Math.sin(ph * 9) : 0;
      pos.push(Math.sin(ph) * r * sx, y + hem, Math.cos(ph) * r * sz); uv.push(i / SEG, t); } }
  for (let i = 0; i < SEG; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = (i + 1) * (N + 1) + j; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
function satin(col, sheen = 0x8aa0e0) { return new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.34, metalness: 0.04, sheen: 0.9, sheenRoughness: 0.35, sheenColor: new THREE.Color(sheen), clearcoat: 0.25, clearcoatRoughness: 0.4, side: THREE.DoubleSide, envMapIntensity: 0.9 }); }
function tulleTex() { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256); x.fillStyle = 'rgba(0,0,0,0.13)'; for (let i = 0; i < 256; i += 6) for (let j = 0; j < 256; j += 6) x.fillRect(i + (j % 12 ? 3 : 0), j, 2, 2);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(18, 6); t.colorSpace = THREE.SRGBColorSpace; return t; }
function dinoTex(col) { const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, 1024, 256);
  x.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc((i * 97) % 1024, (i * 53) % 256, 8, 0, 7); x.fill(); }
  // grüner Dino vorne (u = 0,5)
  x.save(); x.translate(512, 150); x.fillStyle = '#3aa84a'; x.beginPath(); x.ellipse(0, 0, 80, 50, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(70, -60, 34, 26, -0.3, 0, 7); x.fill(); x.fillRect(48, -55, 26, 50);
  x.beginPath(); x.moveTo(-70, -10); x.quadraticCurveTo(-150, 10, -160, -20); x.quadraticCurveTo(-120, 30, -60, 25); x.fill(); x.fillRect(-45, 30, 22, 50); x.fillRect(25, 30, 22, 50);
  x.fillStyle = '#f0e040'; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(-60 + i * 28, -45); x.lineTo(-46 + i * 28, -72); x.lineTo(-32 + i * 28, -45); x.fill(); }
  x.fillStyle = '#fff'; x.beginPath(); x.arc(80, -68, 8, 0, 7); x.fill(); x.fillStyle = '#111'; x.beginPath(); x.arc(82, -68, 4, 0, 7); x.fill(); x.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// Hoodie-Teile aus addLena ausblenden (Kordeln, Ösen, Kapuze, Krümel, Schuppen) – für Kleider-Figuren
export function stripHoodie(d) { const U = d.userData; (U.cords || []).forEach(c => { c.visible = false; }); [U.hoodDown, U.hoodUp, U.crumbs, U.shoulderFlakes].forEach(g => g && (g.visible = false));
  U.torso.children.forEach(c => { if (c.isMesh && c.geometry?.type === 'TorusGeometry' && Math.abs((c.geometry.parameters.radius ?? 0) - 0.008) < 1e-4) c.visible = false; });
  U.setHood = () => {}; }

export function addKleid(d, o = {}) {
  const U = d.userData, st = U.state, art = o.art || 'ball'; stripHoodie(d);
  const col = o.farbe ?? (art === 'ball' ? 0x1c2a6e : art === 'eng' ? 0xd8345a : art === 'tuell' ? 0xf29ac8 : 0xf4d040);
  // Rumpf: Shirt, Hose, Bund ausblenden (Haut-Rumpf + Hals bleiben)
  U.parts.children.forEach((c, i) => { if (i === 0 || !c.isMesh) return; if (c.geometry?.type === 'CylinderGeometry') return; c.visible = false; });
  // Arme ärmellos: Ärmel weg, Schulterkugel in Hautfarbe (Kind: kurze Puffärmel bleiben)
  U.arms.forEach(a => { const skin = a.children.find(c => c.isMesh && c.geometry?.type === 'CapsuleGeometry')?.material; a.children.forEach(c => { if (!c.isMesh || c.material !== U.shirtMat) return; if (c.geometry.type === 'CylinderGeometry') c.visible = art === 'kind'; else if (skin && art !== 'kind') c.material = skin; }); });
  U.legs.forEach(l => l.children.forEach(c => { if (c.isMesh && c.geometry?.type === 'CylinderGeometry') c.visible = false; }));   // Boxer-Stück
  const g = new THREE.Group(); g.name = 'kleid'; U.parts.add(g); U.kleid = g;
  const mat = art === 'tuell' ? new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.75, sheen: 1, sheenColor: new THREE.Color(0xffe0f0), sheenRoughness: 0.5, side: THREE.DoubleSide })
    : art === 'kind' ? M({ map: dinoTex('#f4d040'), roughness: 0.8 }) : satin(col, art === 'ball' ? 0x7a92e8 : 0xff9ab0);
  if (art === 'kind') mat.side = THREE.DoubleSide;
  U.kleidMat = mat;
  // Korsage: Herz-Ausschnitt vorne, hinten tiefer; Kind: hoch geschlossen
  const top = art === 'kind' ? (ph => 0.585 - 0.02 * Math.exp(-((ph / 0.4) ** 2)))
    : ph => { const c = Math.cos(ph); return 0.455 + 0.05 * (c + 1) / 2 - 0.045 * Math.exp(-((ph / 0.2) ** 2)) + 0.02 * Math.exp(-(((Math.abs(ph) - 0.55) / 0.25) ** 2)); };
  const bod = bodySurface(st, -0.05, top, 0.013, art === 'kind' ? M({ color: 0xf4d040, roughness: 0.8, side: THREE.DoubleSide }) : mat); g.add(bod);
  // Kante oben (Paspel) + Träger
  const edgeM = art === 'ball' ? new THREE.MeshStandardMaterial({ color: 0xd8dcf0, metalness: 0.85, roughness: 0.18 }) : mat;
  if (art !== 'kind') { const pts = []; for (let i = 0; i <= 64; i++) { const ph = -Math.PI + 2 * Math.PI * i / 64; pts.push(torsoSurface(st, ph, top(ph), 0.016)); } const e = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 128, 0.0045, 6, true), edgeM); g.add(e);
    for (const s of [-1, 1]) { const a = torsoSurface(st, s * 0.62, top(s * 0.62) - 0.004, 0.016), b = torsoSurface(st, s * (Math.PI - 0.7), top(s * (Math.PI - 0.7)) - 0.004, 0.016);
      const strap = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, V(s * 0.128, 0.565, 0.07), V(s * 0.13, 0.592, 0.0), V(s * 0.126, 0.567, -0.075), b]), 24, 0.0062, 6), mat); strap.castShadow = true; g.add(strap); } }
  // Taillenband + Brosche
  const band = bodySurface(st, -0.01, () => 0.03, 0.018, art === 'ball' ? satin(0x26367e, 0x9ab0f0) : mat, 72, 3); g.add(band);
  if (art === 'ball') { const p = torsoSurface(st, 0, 0.01, 0.024); const br = new THREE.Group(); br.position.copy(p); g.add(br); const sm = new THREE.MeshStandardMaterial({ color: 0xeef2ff, metalness: 1, roughness: 0.06, envMapIntensity: 2.2 });
    br.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.014), sm)); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; const st2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.006), sm); st2.position.set(Math.cos(a) * 0.02, Math.sin(a) * 0.02, 0); br.add(st2); } }
  // Rock (an den Hüften)
  const sk = new THREE.Group(); U.hips.add(sk); U.rock = sk; sk.name = 'rock';
  const topR = t => profR(0.02) + 0.02;
  if (art === 'ball') {
    const rf = (t, y) => { const a = topR(); return a + (0.47 - a) * Math.pow(t, 1.45) + 0.012 * Math.sin(t * Math.PI); };
    const geo = skirtGeo(0.03, -0.83, rf, { sx: t => 1.2 - 0.17 * t, sz: t => 0.96 + 0.06 * t, fold: t => 0.022 * Math.pow(t, 1.1), nf: 13, hem: 0.008 });
    const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; sk.add(m);
    // Saum-Kante
    const hemPts = []; for (let i = 0; i <= 96; i++) { const ph = -Math.PI + 2 * Math.PI * i / 96; const r = rf(1) + 0.022 * (Math.sin(ph * 13 + Math.sin(ph * 3) * 0.8) * 0.7 + Math.sin(ph * 23 + 1.3) * 0.3); hemPts.push(V(Math.sin(ph) * r * 1.03, -0.828 + 0.008 * Math.sin(ph * 9), Math.cos(ph) * r * 1.02)); }
    sk.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hemPts, true), 192, 0.006, 6, true), satin(0x16225a, 0x7a92e8)));
  } else if (art === 'eng') {
    const rf = (t, y) => { const a = topR(); return a + 0.02 * Math.sin(Math.min(1, t / 0.4) * Math.PI / 2) - 0.03 * Math.max(0, (t - 0.4) / 0.6); };
    const m = new THREE.Mesh(skirtGeo(0.03, -0.56, rf, { sx: 1.2, sz: t => 0.96 - 0.12 * t, fold: t => 0.004 * t, nf: 20 }), mat); m.castShadow = true; sk.add(m);
    // Rüsche am Saum (macht es extra albern)
    const ru = new THREE.Mesh(skirtGeo(-0.53, -0.6, (t) => rf(1) + 0.02 + 0.04 * t, { sx: 1.2, sz: 0.85, fold: () => 0.012, nf: 26 }), mat); sk.add(ru);
  } else if (art === 'tuell') {
    const layers = [[0.95, 0x000000, 1], [0.88, 0xffffff, 0.85], [0.8, 0xffd0e8, 0.8]];
    layers.forEach(([R, tint, op], li) => { const rf = (t) => { const a = topR() + li * 0.01; return a + (R - a) * Math.sin(Math.min(1, t * 1.35) * Math.PI / 2) ** 0.8 - 0.06 * Math.max(0, (t - 0.8) / 0.2) ** 2; };
      const lm = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(col).lerp(new THREE.Color(tint || col), li ? 0.25 : 0), map: tulleTex(), roughness: 0.8, sheen: 1, sheenColor: new THREE.Color(0xffffff), transparent: li > 0, opacity: op, side: THREE.DoubleSide, depthWrite: li === 0 });
      const m = new THREE.Mesh(skirtGeo(0.03 - li * 0.06, -0.82 + li * 0.05, rf, { sx: 1.08, sz: 1.0, fold: t => 0.05 * t, nf: 11 + li * 4, hem: 0.02 }), lm); m.castShadow = li === 0; sk.add(m); });
    // Puffärmel an den Schultern
    U.arms.forEach(a => { const pf = sphere(0.1, mat, 0, -0.02, 0, 20); pf.scale.set(1.1, 0.9, 1.1); a.add(pf); const pf2 = sphere(0.085, new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: tulleTex(), transparent: true, opacity: 0.6, roughness: 0.8, side: THREE.DoubleSide, depthWrite: false }), 0, -0.03, 0, 18); pf2.scale.set(1.35, 1.1, 1.35); a.add(pf2); });
    // Riesen-Schleife hinten
    const bow = new THREE.Group(); bow.position.set(0, 0.03, -0.24); U.hips.add(bow); for (const s of [-1, 1]) { const l = sphere(0.11, mat, s * 0.11, 0.0, -0.02, 18); l.scale.set(1.2, 0.7, 0.4); bow.add(l); } bow.add(sphere(0.05, mat, 0, 0, 0.0, 14));
  } else { // Kind: kurzes gelbes Kleid mit Dino, Puffärmel
    const rf = (t) => topR() + 0.15 * t;
    const m = new THREE.Mesh(skirtGeo(0.03, -0.42, rf, { sx: 1.15, sz: 1.0, fold: t => 0.015 * t, nf: 12 }), mat); m.castShadow = true; sk.add(m);
  }
  // Glitzersteine (Ballkleid): Korsage + oberer Rock, Streuung nach unten weniger
  if (art === 'ball') { const sm = new THREE.MeshStandardMaterial({ color: 0xf2f4ff, metalness: 1, roughness: 0.04, envMapIntensity: 2.6, emissive: 0x1a2240, emissiveIntensity: 0.4 }); const gem = new THREE.OctahedronGeometry(0.0042);
    const r = rnd(17); const n1 = 180, n2 = 340; const im = new THREE.InstancedMesh(gem, sm, n1); const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < n1; i++) { const ph = (r() - 0.5) * 2 * Math.PI; const y = -0.04 + r() * (top(ph) - 0.06); const p = torsoSurface(st, ph, y, 0.016); e.set(r() * 3, r() * 3, r() * 3); q.setFromEuler(e); mx.compose(p, q, V(1, 1, 1).multiplyScalar(0.7 + r() * 0.6)); im.setMatrixAt(i, mx); } g.add(im);
    const im2 = new THREE.InstancedMesh(gem, sm, n2); const rf = t => { const a = profR(0.02) + 0.02; return a + (0.47 - a) * Math.pow(t, 1.45) + 0.012 * Math.sin(t * Math.PI); };
    for (let i = 0; i < n2; i++) { const t = Math.pow(r(), 1.8) * 0.95; const ph = (r() - 0.5) * 2 * Math.PI; const rr = rf(t) + 0.022 * Math.pow(t, 1.1) * (Math.sin(ph * 13 + Math.sin(ph * 3) * 0.8) * 0.7 + Math.sin(ph * 23 + 1.3) * 0.3) + 0.004;
      const p = V(Math.sin(ph) * rr * (1.2 - 0.17 * t), 0.03 - 0.86 * t, Math.cos(ph) * rr * (0.96 + 0.06 * t)); e.set(r() * 3, r() * 3, r() * 3); q.setFromEuler(e); mx.compose(p, q, V(1, 1, 1).multiplyScalar(0.6 + r() * 0.7)); im2.setMatrixAt(i, mx); } sk.add(im2);
    // Katzenhaare (orange), erst nach Brösel sichtbar
    const hm = M({ color: 0xe8963a, roughness: 0.9 }); const hairG = new THREE.BoxGeometry(0.0016, 0.0016, 0.016); const n3 = 900; const ih = new THREE.InstancedMesh(hairG, hm, n3);
    for (let i = 0; i < n3; i++) { const t = r() * 0.97; const ph = (r() - 0.5) * 2 * Math.PI; const rr = rf(t) + 0.022 * Math.pow(t, 1.1) * (Math.sin(ph * 13 + Math.sin(ph * 3) * 0.8) * 0.7 + Math.sin(ph * 23 + 1.3) * 0.3) + 0.004;
      const p = V(Math.sin(ph) * rr * (1.2 - 0.17 * t), 0.03 - 0.86 * t, Math.cos(ph) * rr * (0.96 + 0.06 * t)); e.set(r() * 3, r() * 3, r() * 3); q.setFromEuler(e); mx.compose(p, q, V(1, 1, 1)); ih.setMatrixAt(i, mx); } sk.add(ih); ih.visible = false; U.katzenhaare = ih; }
  g.traverse(c => { if (c.isMesh && !c.isInstancedMesh) c.castShadow = true; });
  return d; }

export function addGuertel(d) { const U = d.userData, st = U.state; const lm = M({ color: 0x6a3a1c, roughness: 0.5 }); const g = new THREE.Group(); U.parts.add(g); U.guertel = g;
  // Hoodie-Oberfläche liegt bei off 0,026 (+ Ausstellung erst unter y −0,04) → Gürtel bei y 0,17–0,21 knapp darüber
  g.add(bodySurface({ ...st, oberteil: 'hoodie' }, 0.17, () => 0.212, 0.045, lm, 72, 3));
  const p = torsoSurface({ ...st, oberteil: 'hoodie' }, 0, 0.191, 0.05); const gold = new THREE.MeshStandardMaterial({ color: 0xd8b050, metalness: 0.95, roughness: 0.25 });
  const bk = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0055, 8, 4), gold); bk.rotation.z = Math.PI / 4; bk.scale.set(1.25, 0.9, 1); bk.position.copy(p); g.add(bk); g.add(box(0.004, 0.04, 0.006, gold, p.x, p.y, p.z + 0.004));
  // Lasche, die schräg absteht
  const tab = box(0.06, 0.03, 0.006, lm, p.x + 0.05, p.y - 0.012, p.z - 0.004); tab.rotation.set(0, -0.35, -0.25); g.add(tab); return g; }

// Kleid am Bügel (hängend) – Ballkleid-Optik oder Rack-Kleid
export function hangDress(col, len = 0.95, o = {}) { const g = new THREE.Group(); const m = o.mat || satin(col, 0xffffff); const r = rnd(5 + (col & 255));
  g.add(cyl(0.004, 0.004, 0.06, M({ color: 0xc0c4c8, metalness: 0.8 }), 0, -0.02, 0, 6)); const hb = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.006, 6, 24, Math.PI), M({ color: 0x5a3a22, roughness: 0.6 })); hb.rotation.z = 0; hb.scale.set(1, 0.25, 1); hb.position.y = -0.09; g.add(hb);
  const top = new THREE.Mesh(skirtGeo(-0.06, -0.32, (t) => 0.07 + 0.015 * Math.sin(t * Math.PI), { sx: 1.45, sz: 0.55, rows: 10, seg: 40 }), m); g.add(top);
  for (const s of [-1, 1]) { const st = cyl(0.004, 0.004, 0.09, m, s * 0.06, -0.07, 0, 6); st.rotation.z = -s * 0.5; g.add(st); }
  const sk = new THREE.Mesh(skirtGeo(-0.3, -0.3 - len, (t) => 0.085 + (o.weit ?? 0.16) * Math.pow(t, 1.2), { sx: 1.35, sz: t => 0.5 + 0.2 * t, fold: t => 0.012 * t, nf: 9, rows: 18, seg: 64 }), m); g.add(sk);
  g.traverse(c => { if (c.isMesh) c.castShadow = true; }); g.userData.mat = m; return g; }

// Boutique „Glanzstück“: Modeladen aus Staffel 1 + Abendmode (Kleider an den Ständern, Puppen in Ballkleidern, Schild, Vorhänge)
export function buildBoutique(E) { const Z = buildModeladen(E); const { root, A } = Z;
  A.sign.material = M({ map: signTex('GLANZSTÜCK · ABENDMODE', '#2a1a3a', '#f4c8e0', 1024, 150, 80) });
  const DC = [0x1c2a6e, 0xd8345a, 0xf29ac8, 0x2a2a30, 0xe8c05a, 0x3a8a6a, 0xb8a0e0, 0xf4f0ea];
  [A.rack1, A.rack2].forEach((rk, ri) => { rk.children.filter(c => c.isGroup).forEach((c, i) => { c.visible = false; const dr = hangDress(DC[(i + ri * 3) % DC.length], 0.78, { weit: 0.12 }); dr.position.copy(c.position); dr.position.y = 1.45; dr.rotation.y = Math.PI / 2 + (i % 2 ? 0.08 : -0.08); rk.add(dr); }); });
  // alte Puppen (Shirt) ausblenden, neue mit Ballkleid
  root.children.forEach(c => { if (c.isGroup && Math.abs(c.position.z - (Z.RD - 0.55)) < 0.01 && c.children.length === 6) c.visible = false; });
  for (const [px, col] of [[-1.4, 0xd8345a], [0.2, 0x3a8a6a]]) { const p = new THREE.Group(); p.position.set(px, 0, Z.RD - 0.6); p.rotation.y = Math.PI; root.add(p); const pm = M({ color: 0xece8e0, roughness: 0.4 }); const steel = M({ color: 0xd0d4da, metalness: 0.9, roughness: 0.2 });
    p.add(box(0.34, 0.02, 0.34, steel, 0, 0.01, 0)); p.add(cyl(0.015, 0.015, 0.3, steel, 0, 0.15, 0, 8)); p.add(sphere(0.1, pm, 0, 1.62, 0, 16)); p.add(cyl(0.03, 0.035, 0.1, pm, 0, 1.5, 0, 10));
    const m = satin(col, 0xffffff); const bd = new THREE.Mesh(skirtGeo(1.46, 1.0, (t) => 0.13 + 0.03 * Math.sin(t * Math.PI * 0.9), { sx: 1.25, sz: 0.8, rows: 12, seg: 48 }), m); p.add(bd);
    const sk = new THREE.Mesh(skirtGeo(1.02, 0.25, (t) => 0.12 + 0.24 * Math.pow(t, 1.3), { sx: 1.15, sz: 1.0, fold: t => 0.015 * t, nf: 12 }), m); p.add(sk); p.traverse(c => { if (c.isMesh) c.castShadow = true; }); }
  // Vorhänge der Umkleiden: rosa Samt
  root.traverse(c => { if (c.userData?.curtain) c.userData.curtain.material = M({ color: 0x8a2a5a, roughness: 0.95 }); });
  // Kronleuchter-Lampen (warm)
  const gl = new THREE.MeshStandardMaterial({ color: 0xfff4e0, emissive: 0xffe0b0, emissiveIntensity: 1.6 }); for (const [x, z] of [[-1.2, 0.2], [1.0, 0.2]]) { root.add(cyl(0.004, 0.004, 0.4, M({ color: 0xd8b050, metalness: 0.9 }), x, 2.6, z, 6)); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; root.add(sphere(0.03, gl, x + Math.cos(a) * 0.14, 2.38, z + Math.sin(a) * 0.14, 10)); } root.add(sphere(0.05, gl, x, 2.36, z, 12)); }
  // Anprobe-Bereich (x 2,6 … 4,8): Teppich, Samt-Pouf, Kleiderständer „Anprobe“, Pflanze, Bilderrahmen, Wandleuchten
  { const rug = new THREE.Mesh(new THREE.CircleGeometry(0.75, 40), M({ color: 0xe8c8d8, roughness: 0.95 })); rug.rotation.x = -Math.PI / 2; rug.position.set(3.7, 0.006, -0.6); rug.receiveShadow = true; root.add(rug);
    const vel = M({ color: 0x8a2a5a, roughness: 0.9 }); const pouf = cyl(0.32, 0.3, 0.4, vel, 3.5, 0.2, 0.9, 32); root.add(pouf); root.add(cyl(0.33, 0.33, 0.03, M({ color: 0xd8b050, metalness: 0.9, roughness: 0.3 }), 3.5, 0.02, 0.9, 32));
    const steel = M({ color: 0xd8dce2, metalness: 0.9, roughness: 0.2 }); const rk = new THREE.Group(); rk.position.set(3.55, 0, 1.75); root.add(rk); rk.add(cyl(0.015, 0.015, 1.3, steel, 0, 1.6, 0, 8)); rk.children[0].rotation.z = Math.PI / 2; for (const sx of [-0.65, 0.65]) { rk.add(cyl(0.015, 0.015, 1.6, steel, sx, 0.8, 0, 8)); rk.add(box(0.05, 0.02, 0.4, steel, sx, 0.01, 0)); }
    [0xb8a0e0, 0x2a2a30, 0xe8c05a, 0xd8345a, 0x3a8a6a].forEach((c, i) => { const dr = hangDress(c, 0.9, { weit: 0.14 }); dr.position.set(-0.5 + i * 0.25, 1.6, 0); dr.rotation.y = Math.PI / 2 + (i % 2 ? 0.1 : -0.1); rk.add(dr); });
    const pl = new THREE.Group(); pl.position.set(2.95, 0, -2.05); root.add(pl); pl.add(cyl(0.18, 0.14, 0.4, M({ color: 0xf4f0ea, roughness: 0.4 }), 0, 0.2, 0, 20)); const lf = M({ color: 0x3a7a3a, roughness: 0.7 }); const r = rnd(3); for (let i = 0; i < 14; i++) { const l = sphere(0.09, lf, (r() - 0.5) * 0.3, 0.55 + r() * 0.6, (r() - 0.5) * 0.3, 10); l.scale.set(1, 1.6, 0.4); l.rotation.set(r(), r() * 3, r()); pl.add(l); }
    const art = (txt2, bg, fg) => { const c = document.createElement('canvas'); c.width = 256; c.height = 340; const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, 256, 340); x.strokeStyle = fg; x.lineWidth = 6; x.beginPath(); x.moveTo(128, 60); x.lineTo(100, 140); x.lineTo(60, 300); x.lineTo(196, 300); x.lineTo(156, 140); x.closePath(); x.stroke(); x.beginPath(); x.arc(128, 45, 18, 0, 7); x.stroke(); x.fillStyle = fg; x.font = 'bold 28px Poppins'; x.textAlign = 'center'; x.fillText(txt2, 128, 330); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
    [[4.15, 'GALA', '#f4e0ea', '#8a2a5a'], [4.55, 'SOIRÉE', '#1c2a4e', '#f4c8e0']].forEach(([x, t2, b, f]) => { const fr = new THREE.Group(); fr.position.set(x, 1.55, -2.37); root.add(fr); fr.add(box(0.34, 0.44, 0.03, M({ color: 0xd8b050, metalness: 0.8, roughness: 0.3 }), 0, 0, 0)); const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.38), new THREE.MeshStandardMaterial({ map: art(t2, b, f), roughness: 0.7 })); pm.position.z = 0.017; fr.add(pm); });
    const lampM = new THREE.MeshStandardMaterial({ color: 0xfff4e0, emissive: 0xffe0b0, emissiveIntensity: 1.4 }); for (const z of [-1.1, 0.0]) { root.add(sphere(0.06, lampM, 4.72, 2.35, z, 12)); }
    const wl = new THREE.PointLight(0xffe6c8, 0.7, 4, 1.6); wl.position.set(4.3, 2.0, -0.6); root.add(wl); }
  root.updateMatrixWorld(true); return Z; }
