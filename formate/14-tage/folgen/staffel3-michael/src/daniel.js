// Daniel – stilisierte Cartoon-Figur mit Gepflegtheits-Reglern (alle Werte 0 … 1).
// Hierarchie: root → hips → torso (Rumpf, Hals/Kopf, Arme) + Beine. Daniel schaut nach +z, Füße auf y = 0.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rng } from './tex.js';

// ---------- Zustand ----------
// TAG1 = Ausgangslage Folge 1. GEPFLEGT = Ziel Folge 14. Jede Folge speichert ihren eigenen Zustand (plan/zustaende.json).
export const TAG1 = {
  pickel: 1, fettHaut: 1, augenringe: 1, blass: 0.8, muede: 0.7,
  haarFett: 1, frisur: 'lang', bart: 1, monobraue: 1, bauchhaare: 1, rueckenhaare: 1,
  bauch: 1, doppelkinn: 0.35, buckel: 1,
  fliegen: 1, stink: 1, zaehne: 1, naegel: 1, flecken: 1,
  oberteil: 'gameshirt', hose: 'jogger', schuhe: 'latschen', headset: true, brille: 'alt', hautfarbe: 0,
};
export const GEPFLEGT = {
  pickel: 0, fettHaut: 0, augenringe: 0, blass: 0, muede: 0,
  haarFett: 0, frisur: 'mittelscheitel', bart: 0, monobraue: 0, bauchhaare: 0, rueckenhaare: 0,
  bauch: 0.15, doppelkinn: 0, buckel: 0,
  fliegen: 0, stink: 0, zaehne: 0, naegel: 0, flecken: 0,
  oberteil: 'hemd', hose: 'jeans', schuhe: 'sneaker', headset: false, brille: 'boston', augen: 'schoen', hautfarbe: 0,   // Brille + Augen seit F7 (Nils 13.12.)
};

const bump = (y, a, b) => (y <= a || y >= b) ? 0 : Math.sin((y - a) / (b - a) * Math.PI);
const lerp = (a, b, k) => a + (b - a) * k;
const C = (h) => new THREE.Color(h);
const mixC = (a, b, k) => C(a).lerp(C(b), k);

function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0, envMapIntensity: 0.5, ...o });

// Richtung → UV auf einer THREE.SphereGeometry (u = 0,25 ist vorne/+z)
function sphUV(d, W, H) { const n = d.clone().normalize(); const th = Math.acos(THREE.MathUtils.clamp(n.y, -1, 1)); let ph = Math.atan2(n.z, -n.x); if (ph < 0) ph += Math.PI * 2; return [ph / (Math.PI * 2) * W, th / Math.PI * H]; }

// ---------- Texturen ----------
function skinBase(st) {
  const pale = st.blass ?? 0; return mixC(mixC(0xf2b48f, 0xe8c4ae, pale * 0.8), 0x9a6448, st.hautfarbe || 0);
}
function headTexture(st) {
  const W = 1024, H = 512; const [c, x] = cv(W, H); const r = rng(11); const base = skinBase(st);
  x.fillStyle = '#' + base.getHexString(); x.fillRect(0, 0, W, H);
  const P = (dx, dy, dz) => sphUV(new THREE.Vector3(dx, dy, dz), W, H);
  // rote Wangen + rote Nase-Region
  const red = (px, py, rad, a) => { const g = x.createRadialGradient(px, py, 0, px, py, rad); g.addColorStop(0, `rgba(220,70,60,${a})`); g.addColorStop(1, 'rgba(220,70,60,0)'); x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2); };
  for (const s of [-1, 1]) { const [px, py] = P(s * 0.55, -0.25, 0.8); red(px, py, 60, 0.35 + 0.25 * st.pickel); }
  // Augenringe
  if (st.augenringe > 0) for (const s of [-1, 1]) { const [px, py] = P(s * 0.36, 0.02, 0.93); x.save(); x.translate(px, py + 14); x.scale(1, 0.45); const g = x.createRadialGradient(0, 0, 4, 0, 0, 40); g.addColorStop(0, `rgba(90,40,90,${0.55 * st.augenringe})`); g.addColorStop(1, 'rgba(90,40,90,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 40, 0, Math.PI * 2); x.fill(); x.restore(); }
  // Bartstoppeln / Flaumbart (unteres Gesicht + Hals-Ansatz)
  if (st.bart > 0) { for (let i = 0; i < 3200 * st.bart; i++) { const a = (r() - 0.5) * 2.2, yy = -0.35 - r() * 0.6; const d = new THREE.Vector3(Math.sin(a) * 0.9, yy, Math.cos(a) * 0.9); if (Math.abs(a) < 0.35 && yy > -0.55 && yy < -0.38) continue; // Mund aussparen
    const [px, py] = sphUV(d, W, H); x.fillStyle = `rgba(60,35,20,${0.35 + r() * 0.4})`; x.fillRect(px, py, 2, 3 + r() * 3); } }
  // Pickel-Flecken (flach, die großen sind 3D)
  for (let i = 0; i < 120 * st.pickel; i++) { const a = (r() - 0.5) * 2.6, yy = (r() - 0.45) * 1.3; const [px, py] = sphUV(new THREE.Vector3(Math.sin(a), yy, Math.cos(a)), W, H); const rr = 3 + r() * 6; const g = x.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, 'rgba(200,40,40,0.8)'); g.addColorStop(1, 'rgba(200,40,40,0)'); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
  // Falten (Staffel 3: älter) + Dreck im Gesicht
  if (st.falten > 0) { x.lineCap = 'round'; for (let k = 0; k < 3; k++) { x.strokeStyle = `rgba(120,70,50,${0.28 * st.falten})`; x.lineWidth = 2.2; x.beginPath(); for (let j = 0; j <= 10; j++) { const a = -0.45 + j * 0.09; const [px, py] = sphUV(new THREE.Vector3(Math.sin(a), 0.5 + k * 0.08, Math.cos(a)), W, H); j ? x.lineTo(px, py + Math.sin(j) * 1.5) : x.moveTo(px, py); } x.stroke(); }
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const [px, py] = P(s * 0.62, 0.06 + (k - 1) * 0.05, 0.75); x.strokeStyle = `rgba(120,70,50,${0.25 * st.falten})`; x.lineWidth = 1.8; x.beginPath(); x.moveTo(px, py); x.lineTo(px + s * 16, py + (k - 1) * 7); x.stroke(); }
    for (const s of [-1, 1]) { const [px, py] = P(s * 0.3, -0.3, 0.9); x.strokeStyle = `rgba(120,70,50,${0.22 * st.falten})`; x.lineWidth = 2; x.beginPath(); x.arc(px - s * 30, py - 10, 34, s > 0 ? -0.3 : Math.PI - 0.9, s > 0 ? 0.9 : Math.PI + 0.3); x.stroke(); } }
  if (st.dreck > 0) for (let i = 0; i < 14; i++) { const a = (r() - 0.5) * 2.4, yy = (r() - 0.5) * 1.2; const [px, py] = sphUV(new THREE.Vector3(Math.sin(a), yy, Math.cos(a)), W, H); const rad = 14 + r() * 30; const g = x.createRadialGradient(px, py, 0, px, py, rad); g.addColorStop(0, `rgba(90,62,36,${0.4 * st.dreck})`); g.addColorStop(1, 'rgba(90,62,36,0)'); x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2); }
  return tex(c);
}
function torsoSkinTexture(st) {
  // Lathe-UV: u = Umfang (0,5 = vorne), v = Höhe (0 unten). Haare als Striche.
  const W = 1024, H = 512; const [c, x] = cv(W, H); const r = rng(21); x.fillStyle = '#' + skinBase(st).getHexString(); x.fillRect(0, 0, W, H);
  const hair = (u0, u1, v0, v1, n, len, dark = 0.7) => { for (let i = 0; i < n; i++) { const px = lerp(u0, u1, r()) * W, py = (1 - lerp(v0, v1, Math.pow(r(), 0.8))) * H; x.strokeStyle = `rgba(45,28,18,${dark * (0.4 + r() * 0.6)})`; x.lineWidth = 1.6; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + (r() - 0.5) * 8, py - len * 0.5, px + (r() - 0.5) * 12, py - len * (0.6 + r() * 0.6)); x.stroke(); } };
  // Bauchhaare: Mitte vorne, „Happy Trail“ + breite Fläche unten
  if (st.bauchhaare > 0) { hair(0.43, 0.57, 0.05, 0.38, 2600 * st.bauchhaare, 10); hair(0.48, 0.52, 0.0, 0.5, 600 * st.bauchhaare, 12, 0.9); hair(0.42, 0.58, 0.6, 0.85, 900 * st.bauchhaare, 9); }
  if (st.rueckenhaare > 0) { hair(0.0, 0.14, 0.2, 0.95, 3200 * st.rueckenhaare, 11); hair(0.86, 1.0, 0.2, 0.95, 3200 * st.rueckenhaare, 11); }
  // Bauchnabel
  x.fillStyle = 'rgba(120,60,45,0.85)'; x.beginPath(); x.ellipse(0.5 * W, (1 - 0.2) * H, 7, 10, 0, 0, Math.PI * 2); x.fill();
  // Körperpickel am Rücken
  for (let i = 0; i < 60 * st.pickel; i++) { const px = (r() < 0.5 ? r() * 0.15 : 0.85 + r() * 0.15) * W, py = (0.1 + r() * 0.5) * H; x.fillStyle = 'rgba(200,50,50,0.7)'; x.beginPath(); x.arc(px, py, 3 + r() * 3, 0, 7); x.fill(); }
  return tex(c);
}
function shirtTexture(st, kind) {
  const W = 1024, H = 512; const [c, x] = cv(W, H); const r = rng(31);
  const col = st.shirtFarbe ? st.shirtFarbe : kind === 'gameshirt' ? '#8f918c' : kind === 'hemd' ? '#cfe0f2' : '#3d6fb0';
  x.fillStyle = col; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.04})`; x.fillRect(r() * W, r() * H, 2, 2); }
  if (kind === 'gameshirt') {
    // Aufdruck vorne (u = 0,5): Pause-Symbol + Spruch
    x.save(); x.translate(0.5 * W, 0.52 * H); x.fillStyle = '#2b2b2e'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = 'bold 30px Poppins'; ['ICH HAB MEIN', 'GAME PAUSIERT', 'FÜR DAS HIER'].forEach((t, i) => x.fillText(t, 0, -18 + i * 34));
    x.fillStyle = '#c0392b'; x.fillRect(-14, -78, 10, 34); x.fillRect(4, -78, 10, 34); x.restore();
    // Flecken: Soße, Schweiß (gelb), Energy-Tropfen
    const fl = st.flecken ?? 0;
    const blob = (px, py, rad, col) => { x.fillStyle = col; x.beginPath(); for (let k = 0; k <= 14; k++) { const a = k / 14 * Math.PI * 2, rr = rad * (0.7 + r() * 0.5); x.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr * 0.8); } x.fill(); };
    for (let i = 0; i < 14 * fl; i++) blob((0.38 + r() * 0.24) * W, (0.15 + r() * 0.7) * H, 8 + r() * 18, `rgba(${150 + r() * 40 | 0},${70 + r() * 30 | 0},${20},${0.55})`);
    for (let i = 0; i < 6 * fl; i++) blob((0.3 + r() * 0.4) * W, (0.2 + r() * 0.6) * H, 6 + r() * 10, 'rgba(120,170,40,0.5)');
    // Schweißflecken unter den Armen (Seiten u≈0,25 / 0,75)
    for (const u of [0.25, 0.75]) { const g = x.createRadialGradient(u * W, 0.82 * H, 5, u * W, 0.82 * H, 70); g.addColorStop(0, `rgba(170,150,40,${0.5 * fl})`); g.addColorStop(1, 'rgba(170,150,40,0)'); x.fillStyle = g; x.fillRect(u * W - 70, 0.82 * H - 70, 140, 140); }
  }
  if (kind === 'hoodie') { // Lena: ausgewaschener Hoodie, Aufdruck, Chips-/Ketchup-Flecken
    x.save(); x.translate(0.5 * W, 0.4 * H); x.fillStyle = 'rgba(255,255,255,0.78)'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 34px Poppins'; x.fillText('NOT TODAY', 0, 0); x.font = 'bold 20px Poppins'; x.fillText('★ ★ ★', 0, 30); x.restore();
    const fl = st.flecken ?? 0;
    const blob = (px, py, rad, col) => { x.fillStyle = col; x.beginPath(); for (let k = 0; k <= 14; k++) { const a = k / 14 * Math.PI * 2, rr = rad * (0.7 + r() * 0.5); x.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr * 0.8); } x.fill(); };
    for (let i = 0; i < 10 * fl; i++) blob((0.4 + r() * 0.2) * W, (0.5 + r() * 0.35) * H, 6 + r() * 14, `rgba(${200 + r() * 30 | 0},${150 + r() * 30 | 0},${40},${0.55})`);   // Chips-Gewürz
    for (let i = 0; i < 7 * fl; i++) blob((0.38 + r() * 0.24) * W, (0.25 + r() * 0.6) * H, 8 + r() * 12, 'rgba(170,30,25,0.6)');   // Ketchup
    for (let i = 0; i < 6 * fl; i++) blob((0.35 + r() * 0.3) * W, (0.3 + r() * 0.6) * H, 10 + r() * 16, 'rgba(90,60,30,0.45)');   // Kakao/Soße
    for (let i = 0; i < 5 * fl; i++) blob((0.4 + r() * 0.2) * W, (0.55 + r() * 0.3) * H, 9 + r() * 10, 'rgba(240,235,200,0.55)'); // Mayo
    for (const u of [0.25, 0.75]) { const g = x.createRadialGradient(u * W, 0.8 * H, 5, u * W, 0.8 * H, 95); g.addColorStop(0, `rgba(150,130,30,${0.55 * fl})`); g.addColorStop(1, 'rgba(150,130,30,0)'); x.fillStyle = g; x.fillRect(u * W - 95, 0.8 * H - 95, 190, 190); }   // Schweißflecken
    x.fillStyle = 'rgba(250,250,245,0.85)'; for (let i = 0; i < 260 * fl; i++) { const px = r() * W, py = Math.pow(r(), 2.2) * 0.35 * H; x.fillRect(px, py, 3 + r() * 3, 2 + r() * 2); }   // Schuppen oben/Schultern
    x.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 40 * fl; i++) x.fillRect(r() * W, r() * H, 2, 2);
    x.strokeStyle = 'rgba(0,0,0,0.05)'; x.lineWidth = 3; for (let j = 0; j < H; j += 7) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }
  }
  if (kind === 'lumpen') { // Michael: altes Leinenhemd, ausgeblichen, Flicken, Risse, Dreck, Schweiß
    for (let i = 0; i < 40; i++) { const px = r() * W, py = r() * H, rad = 20 + r() * 70; const g = x.createRadialGradient(px, py, 0, px, py, rad); g.addColorStop(0, `rgba(80,58,32,${0.18 + r() * 0.2})`); g.addColorStop(1, 'rgba(80,58,32,0)'); x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2); }
    for (let j = 0; j < H; j += 4) { x.fillStyle = 'rgba(0,0,0,0.04)'; x.fillRect(0, j, W, 1); } for (let i = 0; i < W; i += 4) { x.fillStyle = 'rgba(255,255,255,0.03)'; x.fillRect(i, 0, 1, H); }
    const patch = (px, py, w, h, col) => { x.save(); x.translate(px, py); x.rotate((r() - 0.5) * 0.3); x.fillStyle = col; x.fillRect(-w / 2, -h / 2, w, h); x.strokeStyle = 'rgba(40,26,14,0.9)'; x.lineWidth = 2.5; x.setLineDash([6, 5]); x.strokeRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8); x.setLineDash([]); x.restore(); };
    patch(0.42 * W, 0.4 * H, 70, 58, '#6a5a44'); patch(0.6 * W, 0.65 * H, 54, 48, '#4a5a4a'); patch(0.12 * W, 0.5 * H, 80, 60, '#7a4a3a'); patch(0.86 * W, 0.3 * H, 60, 70, '#5a4a3a');
    for (let i = 0; i < 9; i++) { const px = r() * W, py = r() * H; x.fillStyle = 'rgba(60,40,25,0.85)'; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 6; k++) x.lineTo(px + (r() - 0.5) * 34, py + (r() - 0.5) * 22); x.fill(); }   // Löcher
    for (const u of [0.25, 0.75]) { const g = x.createRadialGradient(u * W, 0.82 * H, 5, u * W, 0.82 * H, 90); g.addColorStop(0, 'rgba(140,110,30,0.6)'); g.addColorStop(1, 'rgba(140,110,30,0)'); x.fillStyle = g; x.fillRect(u * W - 90, 0.82 * H - 90, 180, 180); }
  }
  if (kind === 'bluse') { x.strokeStyle = 'rgba(255,255,255,0.06)'; x.lineWidth = 2; for (let i = 0; i < W; i += 6) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } x.fillStyle = 'rgba(0,0,0,0.1)'; x.fillRect(0.5 * W - 2, 0, 4, H); }
  if (kind === 'hemd') { // feine Karos + Knopfleiste
    x.strokeStyle = 'rgba(60,100,170,0.45)'; x.lineWidth = 5; for (let i = 0; i < W; i += 48) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let j = 0; j < H; j += 48) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }
    x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(0.5 * W - 2, 0, 4, H);
  }
  return tex(c);
}
function pantsTexture(kind) {
  const [c, x] = cv(256, 256); const r = rng(41);
  x.fillStyle = kind === 'jeans' ? '#34548a' : kind === 'boxer' ? '#c0392b' : kind === 'sack' ? '#9a8058' : kind === 'anzug' ? '#2a2c34' : '#4a4f5c'; x.fillRect(0, 0, 256, 256);
  if (kind === 'sack') { for (let i = 0; i < 256; i += 3) { x.fillStyle = 'rgba(50,36,18,0.1)'; x.fillRect(i, 0, 1, 256); x.fillRect(0, i, 256, 1); } for (let i = 0; i < 12; i++) { const px = r() * 256, py = r() * 256, rad = 10 + r() * 30; const g = x.createRadialGradient(px, py, 0, px, py, rad); g.addColorStop(0, 'rgba(60,40,20,0.4)'); g.addColorStop(1, 'rgba(60,40,20,0)'); x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2); } }
  for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.06})`; x.fillRect(r() * 256, r() * 256, 2, 1); }
  if (kind === 'boxer') { x.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(r() * 256, r() * 256, 5, 0, 7); x.fill(); } }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// ---------- Geometrie-Helfer ----------
function capsule(r, len, m, seg = 16) { const g = new THREE.CapsuleGeometry(r, len, 6, seg); g.translate(0, -len / 2, 0); const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; }
function ball(r, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, seg = 24) { const o = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = o.receiveShadow = true; return o; }
function rbox(w, h, d, rad, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, rad), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; }

// Rumpf-Profil (lokal: y = 0 Hüfte/Bund, 0,6 Halsansatz)
const PROF = [[-0.12, 0.155], [-0.04, 0.168], [0.04, 0.176], [0.14, 0.182], [0.26, 0.184], [0.36, 0.182], [0.44, 0.176], [0.51, 0.16], [0.56, 0.12], [0.59, 0.075], [0.61, 0.05]];
function profR(y) { for (let i = 1; i < PROF.length; i++) if (y <= PROF[i][0]) { const [y0, r0] = PROF[i - 1], [y1, r1] = PROF[i]; const k = (y - y0) / (y1 - y0); return lerp(r0, r1, (1 - Math.cos(k * Math.PI)) / 2); } return PROF[PROF.length - 1][1]; }
export function torsoSurface(st, ph, y, off = 0.034) { const r = profR(Math.max(y, -0.12)) + off + st.bauch * 0.045 * bump(y, -0.1, 0.42) + (st.oberteil === 'hoodie' ? 0.25 * Math.max(0, -0.04 - y) : 0); const cf = Math.cos(ph), bb = bump(y, -0.12, 0.4), fr = Math.pow(Math.max(cf, 0), 1.4);
  return new THREE.Vector3(Math.sin(ph) * r * 1.2, y - st.bauch * 0.035 * bb * fr, (Math.cos(ph) * r + st.bauch * 0.15 * bb * fr) * 0.96); }
export function torsoGeo(st, y0, y1, off, opt = {}) {
  const pts = []; const N = 40; for (let i = 0; i <= N; i++) { const y = lerp(y0, y1, i / N); pts.push(new THREE.Vector2(profR(Math.max(y, -0.12)) + off + st.bauch * 0.045 * bump(y, -0.1, 0.42) + (opt.flare ? opt.flare * Math.max(0, -0.04 - y) : 0), y)); }
  const g = new THREE.LatheGeometry(pts, opt.seg ?? 48, opt.phi0 ?? Math.PI, opt.phiL ?? Math.PI * 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const rr = Math.hypot(x, z) || 1; const cf = z / rr;
    if (opt.lift && i % (N + 1) < 6) { const row = i % (N + 1); y += opt.lift * Math.pow(Math.max(cf, 0), 1.3) * (1 - row / 6); }
    const bb = bump(y, -0.12, 0.4); const front = Math.pow(Math.max(cf, 0), 1.4);
    z += st.bauch * 0.15 * bb * front; y -= st.bauch * 0.035 * bb * front;
    if (z < 0) z -= st.buckel * 0.06 * bump(y, 0.28, 0.66) * Math.pow(-cf, 1.2);
    x *= 1.2; z *= 0.96; p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals(); return g;
}

function rr(w, h, rad) { const s = new THREE.Shape(); const x = -w / 2, y = -h / 2; s.moveTo(x + rad, y); s.lineTo(x + w - rad, y); s.quadraticCurveTo(x + w, y, x + w, y + rad); s.lineTo(x + w, y + h - rad); s.quadraticCurveTo(x + w, y + h, x + w - rad, y + h); s.lineTo(x + rad, y + h); s.quadraticCurveTo(x, y + h, x, y + h - rad); s.lineTo(x, y + rad); s.quadraticCurveTo(x, y, x + rad, y); return s; }
function trap(wt, wb, h, rad) { const s = new THREE.Shape(); const pts = [[-wb / 2, -h / 2], [wb / 2, -h / 2], [wt / 2, h / 2], [-wt / 2, h / 2]]; const n = pts.length; const P = (i) => pts[(i + n) % n];
  for (let i = 0; i < n; i++) { const a = P(i - 1), b = P(i), c = P(i + 1); const d1 = Math.hypot(a[0] - b[0], a[1] - b[1]), d2 = Math.hypot(c[0] - b[0], c[1] - b[1]); const p1 = [b[0] + (a[0] - b[0]) / d1 * rad, b[1] + (a[1] - b[1]) / d1 * rad], p2 = [b[0] + (c[0] - b[0]) / d2 * rad, b[1] + (c[1] - b[1]) / d2 * rad]; i ? s.lineTo(...p1) : s.moveTo(...p1); s.quadraticCurveTo(b[0], b[1], ...p2); } s.closePath(); return s; }
function wayGeo(t) { const sh = trap(0.1, 0.084, 0.064, 0.02); sh.holes.push(trap(0.1 - t * 2.2, 0.084 - t * 2, 0.064 - t * 2, 0.014)); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.0025, bevelSegments: 3 }); g.translate(0, 0, -0.006); return g; }
// Boston-Gestell (Nils 13.12.): oben gerade und etwas kräftiger, unten runde Gläser, Endstück mit kleinem Schwung, zwei Silber-Nieten
function bostonShape(w, h, dy = 0) { const s = new THREE.Shape(); const hw = w / 2, top = h / 2 + dy, bot = -h / 2 + dy, rt = h * 0.2;
  s.moveTo(-hw + rt, top); s.lineTo(hw - rt * 0.8, top); s.quadraticCurveTo(hw + w * 0.02, top, hw, top - rt);
  s.bezierCurveTo(hw - w * 0.0, bot + h * 0.32, hw - w * 0.18, bot, 0, bot); s.bezierCurveTo(-hw + w * 0.18, bot, -hw + w * 0.0, bot + h * 0.32, -hw, top - rt);
  s.quadraticCurveTo(-hw - w * 0.01, top, -hw + rt, top); return s; }
function bostonGeo(w, h, t, tTop) { const sh = bostonShape(w, h); sh.holes.push(bostonShape(w - t * 2, h - t - tTop, (t - tTop) / 2)); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.0028, bevelSize: 0.0022, bevelSegments: 4, curveSegments: 28 }); g.translate(0, 0, -0.004); return g; }
function bostonGlasses(H, col = 0x121214) { const G = new THREE.Group(); H.add(G);
  const ace = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.24, metalness: 0.0, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.7 });
  const silver = new THREE.MeshStandardMaterial({ color: 0xb4b8be, metalness: 1, roughness: 0.42, envMapIntensity: 0.6 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.07, roughness: 0.02, clearcoat: 1, depthWrite: false, envMapIntensity: 0.6 });
  const W = 0.083, Hh = 0.064, CX = 0.059, CY = 0.186, CZ = 0.181;
  for (const s of [-1, 1]) { const rim = new THREE.Mesh(bostonGeo(W, Hh, 0.0062, 0.0105), ace); rim.position.set(s * CX, CY, CZ); rim.rotation.y = s * -0.07; rim.castShadow = true; G.add(rim);
    const ln = new THREE.Mesh(new THREE.ShapeGeometry(bostonShape(W - 0.011, Hh - 0.014, -0.002), 24), glass); ln.position.set(s * CX, CY, CZ + 0.002); ln.rotation.y = s * -0.07; G.add(ln);
    // Endstück: kleiner Schwung nach außen-oben, dann nach hinten zum Bügel
    const ep = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(s * (CX + W / 2 - 0.004), CY + Hh / 2 - 0.006, CZ), new THREE.Vector3(s * (CX + W / 2 + 0.006), CY + Hh / 2 - 0.002, CZ - 0.006), new THREE.Vector3(s * (CX + W / 2 + 0.009), CY + Hh / 2 - 0.009, CZ - 0.02)]), 12, 0.0042, 8), ace); G.add(ep);
    // Bügel: schwarz mit Silberkern-Akzent
    const tp = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(s * (CX + W / 2 + 0.009), CY + Hh / 2 - 0.009, CZ - 0.02), new THREE.Vector3(s * 0.122, 0.2, 0.08), new THREE.Vector3(s * 0.135, 0.19, -0.02), new THREE.Vector3(s * 0.13, 0.16, -0.06)]), 24, 0.0036, 8), ace); G.add(tp);
    const core = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(s * (CX + W / 2 + 0.0105), CY + Hh / 2 - 0.0095, CZ - 0.024), new THREE.Vector3(s * 0.1245, 0.1995, 0.07)]), 8, 0.0012, 6), silver); G.add(core);
    // zwei Silber-Nieten oben außen
    for (const k of [0, 1]) { const rv = new THREE.Mesh(new THREE.CylinderGeometry(0.0026, 0.0026, 0.003, 14), silver); rv.rotation.x = Math.PI / 2; rv.position.set(s * (CX + W / 2 - 0.0095 - k * 0.0075), CY + Hh / 2 - 0.0052, CZ + 0.0082); rv.rotation.y = s * -0.07; G.add(rv); }
    // Nasenpads
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.006, 10, 8), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.1 })); pad.scale.set(0.6, 1.2, 0.5); pad.position.set(s * 0.019, CY - 0.012, CZ - 0.008); G.add(pad); }
  // Schlüsselloch-Steg + gerader Oberbalken
  // Schlüsselloch-Steg: ein Stück mit den Rändern, gleiche Stärke und Tiefe, Enden stecken in den Fassungen
  { const x0 = CX - W / 2 + 0.004, yT = CY + Hh / 2, sh = new THREE.Shape(); sh.moveTo(-x0, yT); sh.lineTo(-x0, yT - 0.0105); sh.quadraticCurveTo(-0.012, yT - 0.012, -0.0105, yT - 0.017); sh.absarc(0, yT - 0.017, 0.0105, Math.PI, 0, true);
    sh.quadraticCurveTo(0.012, yT - 0.012, x0, yT - 0.0105); sh.lineTo(x0, yT); sh.closePath(); const hole = new THREE.Path(); hole.moveTo(-0.0062, yT - 0.0175); hole.absarc(0, yT - 0.0175, 0.0062, Math.PI, 0, true); hole.lineTo(0.0062, yT - 0.0175); sh.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.0028, bevelSize: 0.0016, bevelSegments: 4, curveSegments: 24 }); g.translate(0, 0, -0.004);
    const br = new THREE.Mesh(g, ace); br.position.set(0, 0, CZ - 0.0028); br.castShadow = true; G.add(br); }
  return G; }
function frameGeo2(w, h, t, rad) { const sh = rr(w, h, rad); sh.holes.push(rr(w - t * 2, h - t * 2, Math.max(0.004, rad - t * 0.7))); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.0025, bevelSegments: 3 }); g.translate(0, 0, -0.006); return g; }
function frameGeo(w, h, t) { const s = rr(w, h, 0.018); s.holes.push(rr(w - t * 2, h - t * 2, 0.012)); const g = new THREE.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 }); g.translate(0, 0, -0.005); return g; }
// Strähne als Röhre entlang einer Kurve
function strand(pts, r, m) { const cur = new THREE.CatmullRomCurve3(pts); const g = new THREE.TubeGeometry(cur, 14, r, 6, false); const p = g.attributes.position; // zur Spitze dünner
  const o = new THREE.Mesh(g, m); o.castShadow = true; return o; }

// ---------- Figur ----------
export function createDaniel(state = TAG1) {
  const root = new THREE.Group(); root.name = 'Daniel';
  const U = root.userData; U.state = { ...TAG1, ...state }; U.t = 0;
  const hips = new THREE.Group(); hips.position.y = 0.84; root.add(hips);
  const torso = new THREE.Group(); hips.add(torso);
  const head = new THREE.Group(); torso.add(head);
  const arms = [0, 1].map(() => new THREE.Group()), elbows = [0, 1].map(() => new THREE.Group()), hands = [0, 1].map(() => new THREE.Group());
  const legs = [0, 1].map(() => new THREE.Group()), knees = [0, 1].map(() => new THREE.Group()), feet = [0, 1].map(() => new THREE.Group());
  arms.forEach((a, i) => { torso.add(a); a.add(elbows[i]); elbows[i].add(hands[i]); });
  legs.forEach((l, i) => { hips.add(l); l.add(knees[i]); knees[i].add(feet[i]); });
  const fx = new THREE.Group(); root.add(fx); // Fliegen + Stinklinien (Weltraum der Figur)
  Object.assign(U, { hips, torso, head, arms, elbows, hands, legs, knees, feet, fx, parts: new THREE.Group() });
  torso.add(U.parts);
  U.apply = (s) => build(root, { ...U.state, ...s });
  U.setFace = (f) => setFace(root, f); U.setMouthOpen = (v) => { U.mouthOpen = v === true ? 1 : v === false ? 0 : v; mouth(root); };
  U.update = (t) => animFx(root, t);
  build(root, U.state); pose(root, {}); return root;
}

function clear(g) { for (const ch of [...g.children]) { g.remove(ch); ch.traverse?.(o => { o.geometry?.dispose(); }); } }

function build(root, st) {
  const U = root.userData; U.state = st; const { torso, head, arms, elbows, hands, legs, knees, feet, fx } = U;
  [U.parts, head, ...arms, ...elbows, ...hands, ...legs, ...knees, ...feet, fx].forEach(g => { for (const ch of [...g.children]) if (!(ch.isGroup && (arms.includes(ch) || elbows.includes(ch) || hands.includes(ch) || knees.includes(ch) || feet.includes(ch)))) g.remove(ch); });
  const P = U.parts; const r = rng(5);
  const skinCol = skinBase(st); const oil = st.fettHaut ?? 0;
  const skin = std({ color: skinCol, roughness: lerp(0.62, 0.32, oil), envMapIntensity: lerp(0.4, 0.9, oil) });
  const skinTorso = std({ map: torsoSkinTexture(st), roughness: lerp(0.6, 0.38, oil) });
  const naked = st.oberteil === 'nackt';
  // --- Rumpf ---
  const skinT = new THREE.Mesh(torsoGeo(st, -0.12, 0.61, 0), skinTorso); skinT.castShadow = skinT.receiveShadow = true; P.add(skinT);
  if (!naked) {
    const sm = std({ map: shirtTexture(st, st.oberteil), roughness: 0.85 });
    const lift = st.oberteil === 'gameshirt' ? 0.07 * st.bauch : 0.0; const hem = st.oberteil === 'gameshirt' ? lerp(0.02, -0.06, 1 - st.bauch) : st.oberteil === 'hoodie' ? -0.13 : -0.07;
    const HO = st.oberteil === 'hoodie'; const sh = new THREE.Mesh(torsoGeo(st, hem, 0.6, HO ? 0.026 : 0.012, { lift, flare: HO ? 0.25 : 0 }), sm); sh.castShadow = sh.receiveShadow = true; P.add(sh); U.shirtMat = sm;
    if (HO) { // Hoodie (Lena, Nils 19.12.: „richtig“): weiter Schnitt, Rippbündchen unten, Kängurutasche der Körperform folgend, Kragen-Wulst am Hals
      const base = new THREE.Color(st.shirtFarbe || '#8a7a96'); const ribTex = (() => { const [c, x] = cv(256, 64); x.fillStyle = '#' + base.clone().multiplyScalar(0.86).getHexString(); x.fillRect(0, 0, 256, 64); x.fillStyle = 'rgba(0,0,0,0.18)'; for (let i = 0; i < 256; i += 8) x.fillRect(i, 0, 3, 64); const t = tex(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(8, 1); return t; })();
      const rib = std({ map: ribTex, roughness: 0.95 }); U.ribMat = rib;
      const wb = new THREE.Mesh(torsoGeo(st, hem - 0.005, hem + 0.06, 0.03, { flare: 0.2 }), rib); wb.castShadow = true; P.add(wb);
      const pk = std({ color: base.clone().multiplyScalar(0.93), roughness: 0.95 });
      const SP = (ph, y, off) => { const r = profR(Math.max(y, -0.12)) + off + st.bauch * 0.045 * bump(y, -0.1, 0.42) + 0.25 * Math.max(0, -0.04 - y); const cf = Math.cos(ph), bb = bump(y, -0.12, 0.4), fr = Math.pow(Math.max(cf, 0), 1.4); return new THREE.Vector3(Math.sin(ph) * r * 1.2, y - st.bauch * 0.035 * bb * fr, (Math.cos(ph) * r + st.bauch * 0.15 * bb * fr) * 0.96); };
      const PY0 = -0.03, PY1 = 0.15, PW0 = 0.95, PW1 = 0.55; const pw = v => lerp(PW0, PW1, v);
      const pg = new THREE.PlaneGeometry(1, 1, 18, 10); { const pp = pg.attributes.position; for (let i = 0; i < pp.count; i++) { const u = pp.getX(i) + 0.5, v = pp.getY(i) + 0.5; const q = SP(lerp(-pw(v), pw(v), u), lerp(PY0, PY1, v), 0.034); pp.setXYZ(i, q.x, q.y, q.z); } pg.computeVertexNormals(); }
      const pocket = new THREE.Mesh(pg, pk); pocket.castShadow = true; P.add(pocket); U.pocket = pocket;
      const seamM = std({ color: base.clone().multiplyScalar(0.62), roughness: 0.9 });
      const edge = (phA, yA, phB, yB, rad = 0.0055) => { const pts = []; for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push(SP(lerp(phA, phB, t), lerp(yA, yB, t), 0.036)); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, rad, 5, false), seamM); P.add(m); };
      for (const sg of [-1, 1]) edge(sg * PW0, PY0, sg * PW1, PY1, 0.008);   // schräge Eingriffe
      edge(-PW1, PY1, PW1, PY1); edge(-PW0, PY0, PW0, PY0);
      const col = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.032, 10, 32), std({ map: shirtTexture(st, 'hoodie'), roughness: 0.92 })); col.rotation.x = Math.PI / 2 - 0.25; col.scale.set(1.25, 1.1, 1); col.position.set(0, 0.6, 0.0 + st.buckel * 0.02); col.castShadow = true; P.add(col); U.collar = col;
    }
    if (st.oberteil === 'hemd' || st.oberteil === 'bluse') { // Kragen + Knöpfe
      const cm = std({ color: st.oberteil === 'bluse' ? new THREE.Color(st.shirtFarbe).multiplyScalar(1.08) : 0xf4f7fb, roughness: 0.8 }); for (const s of [-1, 1]) { const k = rbox(0.11, 0.05, 0.02, 0.01, cm, s * 0.045, 0.585, 0.085); k.rotation.set(-0.5, 0, s * 0.6); P.add(k); }
      const bm = std({ color: 0xffffff, roughness: 0.4 }); for (let i = 0; i < 5; i++) { const y = 0.5 - i * 0.1; const z = profR(y) * 0.96 + st.bauch * 0.15 * bump(y, -0.12, 0.4) + 0.015; P.add(ball(0.008, bm, 0, y, z, 1, 1, 0.4, 10)); }
    }
  }
  // Hose: Hüftteil + Bund
  const pm = std({ map: pantsTexture(st.hose), roughness: st.hose === 'jeans' ? 0.8 : 0.9 }); pm.map.repeat.set(3, 2);
  const hipPts = []; for (let i = 0; i <= 12; i++) { const y = lerp(-0.2, 0.03, i / 12); hipPts.push(new THREE.Vector2(profR(Math.max(y, -0.12)) + 0.016 - 0.02 * Math.max(0, -0.12 - y) * 6, y)); }
  const hg = new THREE.LatheGeometry(hipPts, 40, Math.PI, Math.PI * 2); { const p = hg.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * 1.2); hg.computeVertexNormals(); }
  const hipM = new THREE.Mesh(hg, pm); hipM.castShadow = hipM.receiveShadow = true; P.add(hipM);
  const band = new THREE.Mesh(new THREE.TorusGeometry(profR(0.02) + 0.016, 0.014, 8, 40), std({ color: st.hose === 'jeans' ? 0x2a4373 : st.hose === 'boxer' ? 0xeeeeee : 0x3a3e48, roughness: 0.8 })); band.rotation.x = Math.PI / 2; band.scale.set(1.2, 1, 1); band.position.y = 0.025; band.castShadow = true; P.add(band);
  if (st.hose === 'jogger') { const kd = std({ color: 0xeeeeee }); for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.12, 6), kd); k.position.set(s * 0.03, -0.035, profR(0) + 0.025 + st.bauch * 0.03); P.add(k); } }
  // Hals
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 0.14, 20), skin); neck.position.set(0, 0.62, 0.01 + st.buckel * 0.03); neck.rotation.x = st.buckel * 0.25; neck.castShadow = true; P.add(neck);
  head.position.set(0, 0.67, 0.03 + st.buckel * 0.06); head.scale.setScalar(1.14);
  buildHead(root, st, skin);
  // --- Arme ---
  const sleeveM = U.shirtMat; const mus = st.muskel ?? 0; const chub = 1 + st.bauch * 0.18 + mus * 0.5; const chubF = 1 + st.bauch * 0.18 + mus * 0.35; // muskel (ab F10): dickere Oberarme/Schultern
  for (const [i, s] of [[0, 1], [1, -1]]) {
    const a = arms[i]; a.position.set(s * (0.215 + mus * 0.025), 0.5, -0.005 + st.buckel * 0.02); a.userData.side = s;
    const ua = capsule(0.052 * chub, 0.25, skin); a.add(ua);
    if (!naked) { const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.061 * chub, 0.058 * chub, 0.14, 20, 1, true), st.oberteil === 'hemd' ? sleeveM : sleeveM); sl.material.side = THREE.DoubleSide; sl.position.y = -0.04; sl.castShadow = true; a.add(sl);
      if (st.oberteil === 'hemd' || st.oberteil === 'hoodie' || st.oberteil === 'bluse') { const lg = capsule((st.oberteil === 'hoodie' ? 0.06 : 0.054) * chub, 0.25, sleeveM); a.add(lg); } }
    const sh = ball(0.06 * chub, naked ? skin : sleeveM, 0, -0.005, 0, 1, 0.85, 1); a.add(sh);
    elbows[i].position.y = -0.27;
    const fa = capsule((st.oberteil === 'hoodie' ? 0.052 : 0.044) * chubF, st.oberteil === 'hoodie' ? 0.2 : 0.22, (st.oberteil === 'hemd' || st.oberteil === 'hoodie' || st.oberteil === 'bluse') ? sleeveM : skin); elbows[i].add(fa);
    if (st.oberteil === 'hoodie') { const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.047 * chubF, 0.045 * chubF, 0.05, 16), std({ color: new THREE.Color(st.shirtFarbe || '#8a7a96').multiplyScalar(0.85), roughness: 0.95 })); cuff.position.y = -0.215; elbows[i].add(cuff); }
    if (st.oberteil === 'hemd' || st.oberteil === 'bluse') { const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * chubF, 0.05 * chubF, 0.04, 16), std({ color: 0xf4f7fb })); cuff.position.y = -0.22; elbows[i].add(cuff); }
    hands[i].position.y = -0.25; buildHand(hands[i], s, skin, st);
  }
  // --- Beine ---
  for (const [i, s] of [[0, 1], [1, -1]]) {
    const l = legs[i]; l.position.set(s * 0.105, -0.1, 0);
    const shortLeg = st.hose === 'boxer';
    l.add(capsule(0.1 * (1 + st.bauch * 0.18), 0.34, shortLeg ? skin : pm));
    if (shortLeg) { const bx = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.098, 0.16, 18), pm); bx.position.y = -0.05; l.add(bx); }
    knees[i].position.y = -0.36;
    knees[i].add(capsule(0.078 * (1 + st.bauch * 0.12), 0.3, shortLeg ? skin : pm));
    if (st.hose === 'jogger') { const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.07, 0.05, 16), std({ color: 0x3a3e48 })); cuff.position.y = -0.31; knees[i].add(cuff);
      if (i === 0) { const hole = ball(0.03, skin, 0, 0.0, 0.082, 1, 1.2, 0.3); knees[i].add(hole); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 6, 16), std({ color: 0x2a2c33 })); rim.position.set(0, 0, 0.085); rim.scale.set(1, 1.2, 1); knees[i].add(rim); } }
    feet[i].position.y = -0.34; buildFoot(feet[i], s, st, skin);
  }
  // --- Effekte ---
  const nFlies = Math.round(st.fliegen * 7); fx.userData.flies = [];
  const fb = std({ color: 0x15151a, roughness: 0.4 }), fw = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, roughness: 0.2, side: THREE.DoubleSide, depthWrite: false });
  for (let k = 0; k < nFlies; k++) { const f = new THREE.Group(); f.add(ball(0.016, fb, 0, 0, 0, 1, 0.8, 1.4, 8)); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.02, 8), fw); w.scale.set(0.6, 1, 1); w.position.set(s * 0.016, 0.008, -0.003); w.rotation.set(-Math.PI / 2, 0, s * 0.5); f.add(w); f.userData['w' + s] = w; } f.userData.seed = k * 1.7 + 0.3; fx.add(f); fx.userData.flies.push(f); }
  const nStink = Math.round(st.stink * 5); fx.userData.stink = [];
  const sm = new THREE.MeshBasicMaterial({ color: 0x8fdc3a, transparent: true, opacity: 0.85, depthWrite: false });
  for (let k = 0; k < nStink; k++) { const pts = []; for (let j = 0; j <= 16; j++) pts.push(new THREE.Vector3(Math.sin(j * 1.1) * 0.035, j * 0.022, 0)); const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.01, 6, false), sm); m.userData.seed = k; fx.add(m); fx.userData.stink.push(m); }
  setFace(root, U.face || 'neutral'); animFx(root, U.t || 0);
}

function buildHand(h, s, skin, st) {
  const palm = rbox(0.075, 0.085, 0.04, 0.018, skin, 0, -0.035, 0); h.add(palm);
  for (let f = 0; f < 4; f++) { const fi = capsule(0.0105, 0.045, skin, 8); fi.position.set((f - 1.5) * 0.018 * -s, -0.07, 0.004); fi.rotation.x = 0.25; h.add(fi); }
  const th = capsule(0.012, 0.035, skin, 8); th.position.set(-s * 0.035, -0.03, 0.018); th.rotation.set(0.3, 0, -s * 0.7); h.add(th);
}
function buildFoot(f, s, st, skin) {
  if (st.schuhe === 'barfuss') { f.add(rbox(0.11, 0.07, 0.22, 0.035, skin, 0, -0.012, 0.05)); const toes = [[-s * 0.03, -0.012, 0.16, 0.02]]; for (let k = 0; k < 4; k++) toes.push([s * (0.012 + k * 0.022) - s * 0.02, -0.02, 0.155 - k * 0.006, 0.013 - k * 0.0015]);
    toes.forEach(([tx, ty, tz, tr]) => f.add(ball(tr, skin, tx, ty, tz, 1, 0.9, 1.1, tr > 0.015 ? 12 : 8)));
    f.userData.nails = []; if (st.naegel > 0.02) { const nm = std({ color: mixC(0xf3e6c4, 0xd9b84a, st.naegel), roughness: 0.35 });
      toes.forEach(([tx, ty, tz, tr], i) => { const big = i === 0; const nl = (0.012 + st.naegel * 0.035) * (big ? 1 : 0.7); const nw = big ? 0.026 : tr * 1.25; const n = rbox(nw, big ? 0.007 : 0.005, nl, 0.002, nm, tx, ty + tr * 0.75, tz + tr * 0.5 + nl / 2); n.rotation.x = 0.35 * st.naegel; f.add(n); f.userData.nails.push(n); if (big) f.userData.nail = n; }); }
    return; }
  if (st.schuhe === 'socken') { const sockM = std({ color: 0xd9d6cc, roughness: 0.95 }); f.add(rbox(0.12, 0.085, 0.235, 0.04, sockM, 0, -0.005, 0.045)); const toe = ball(0.02, skin, -s * 0.03, -0.01, 0.16, 1, 0.9, 1.1, 12); f.add(toe); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.005, 6, 14), sockM); rim.position.set(-s * 0.03, -0.01, 0.155); f.add(rim);
    if (st.naegel > 0.02) { const nm = std({ color: mixC(0xf3e6c4, 0xd9b84a, st.naegel), roughness: 0.35 }); const nl = 0.012 + st.naegel * 0.035; const n = rbox(0.026, 0.007, nl, 0.003, nm, -s * 0.03, 0.0, 0.17 + nl / 2); n.rotation.x = 0.35 * st.naegel; f.add(n); f.userData.nail = n; } return; }
  if (st.schuhe === 'latschen') {
    const sockM = std({ color: 0xd9d6cc, roughness: 0.95 }); const sole = std({ color: 0x1d3f7a, roughness: 0.6 }); const strap = std({ color: 0x1d3f7a, roughness: 0.5 });
    f.add(rbox(0.12, 0.085, 0.235, 0.04, sockM, 0, -0.005, 0.045)); // Socke
    f.add(rbox(0.14, 0.03, 0.3, 0.012, sole, 0, -0.045, 0.05)); // Latschen-Sohle
    const st2 = rbox(0.145, 0.045, 0.1, 0.016, strap, 0, 0.01, 0.06); f.add(st2);
    const wm = std({ color: 0xffffff }); for (let k = -1; k <= 1; k++) f.add(rbox(0.147, 0.009, 0.014, 0.003, wm, 0, 0.012, 0.06 + k * 0.028));
    // großer Zeh durchs Sockenloch + Nagel
    const toe = ball(0.02, skin, -s * 0.03, -0.01, 0.16, 1, 0.9, 1.1, 12); f.add(toe);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.004, 6, 14), sockM); rim.position.set(-s * 0.03, -0.01, 0.155); f.add(rim);
    if (st.naegel > 0.02) { const nm = std({ color: mixC(0xf3e6c4, 0xd9b84a, st.naegel), roughness: 0.35 }); const nl = 0.012 + st.naegel * 0.035; const n = rbox(0.026, 0.007, nl, 0.003, nm, -s * 0.03, 0.0, 0.17 + nl / 2); n.rotation.x = 0.35 * st.naegel; f.add(n); f.userData.nail = n; }
  } else {
    const up = std({ color: 0xf2f2f2, roughness: 0.6 }), so = std({ color: 0xe0e0e0, roughness: 0.7 }), acc = std({ color: 0xd8432f, roughness: 0.5 });
    f.add(rbox(0.125, 0.09, 0.28, 0.045, up, 0, -0.005, 0.05)); f.add(rbox(0.135, 0.035, 0.295, 0.014, so, 0, -0.045, 0.052));
    const sw = rbox(0.112, 0.022, 0.1, 0.008, acc, 0, -0.01, 0.02); sw.rotation.x = 0.3; f.add(sw);
  }
}

function buildHead(root, st, skin) {
  const U = root.userData; const H = U.head; const r = rng(77);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.16, 48, 32), std({ map: headTexture(st), roughness: lerp(0.6, 0.28, st.fettHaut), envMapIntensity: lerp(0.4, 1.0, st.fettHaut) }));
  skull.scale.set(1, 1.06, 1); skull.position.y = 0.16; skull.castShadow = skull.receiveShadow = true; H.add(skull); U.skull = skull;
  const hc = new THREE.Vector3(0, 0.16, 0); U.headC = hc;
  // Doppelkinn
  if (st.doppelkinn > 0.02) H.add(ball(0.11, skin, 0, 0.045, 0.06, 1.05, 0.5 + st.doppelkinn * 0.25, 0.85));
  // Ohren
  for (const s of [-1, 1]) { const e = ball(0.035, skin, s * 0.158, 0.16, -0.005, 0.5, 1, 0.8, 14); H.add(e); }
  // Augen
  const white = std({ color: 0xfbfbf6, roughness: 0.25 }), iris = std({ color: 0x5a3520, roughness: 0.3 }), pup = std({ color: 0x080808, roughness: 0.2 }), hl = new THREE.MeshBasicMaterial({ color: 0xffffff });
  U.eyes = []; U.lids = []; U.brows = [];
  for (const s of [-1, 1]) {
    const ex = s * 0.056, ey = 0.185, ez = 0.128; const g = new THREE.Group(); g.position.set(ex, ey, ez); H.add(g);
    const SCH = st.augen === 'schoen';   // F7 (Nils 13.12.): Kontaktlinsen + schönere, mandelförmige Augen
    if (!SCH) { g.add(ball(0.036, white, 0, 0, 0, 1, 1.08, 0.9, 20));
    g.add(ball(0.018, iris, 0, -0.002, 0.03, 1, 1.05, 0.35, 16)); g.add(ball(0.009, pup, 0, -0.002, 0.0365, 1, 1, 0.3, 12)); g.add(ball(0.0045, hl, -0.007, 0.006, 0.039, 1, 1, 0.3, 8)); }
    else { // Hunter Eyes: schmal, oberes Lid tiefer und gerade, unteres Lid leicht angehoben, äußere Winkel etwas höher
      const irisS = std({ color: 0x6a4424, roughness: 0.22 }), ring = std({ color: 0x24140a, roughness: 0.3 }); g.rotation.z = s * 0.13;
      g.add(ball(0.036, white, 0, 0, 0, 1.14, 0.92, 0.9, 24)); g.add(ball(0.0185, ring, 0, -0.001, 0.0295, 1, 1, 0.33, 20)); g.add(ball(0.0165, irisS, 0, -0.001, 0.031, 1, 1, 0.33, 20)); g.add(ball(0.0078, pup, 0, -0.001, 0.0366, 1, 1, 0.3, 12));
      g.add(ball(0.0042, hl, -0.006, 0.004, 0.0396, 1, 1, 0.3, 8));
      const low = new THREE.Group(); g.add(low); const ll = new THREE.Mesh(new THREE.SphereGeometry(0.039, 22, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), skin); ll.scale.set(1.15, 1.0, 0.95); low.add(ll); low.rotation.x = 0.66; U.lowLids = U.lowLids || []; U.lowLids.push(low); }
    // Augenlid (Haut-Kappe, rotiert nach Müdigkeit)
    const lidG = new THREE.Group(); g.add(lidG); const lid = new THREE.Mesh(new THREE.SphereGeometry(0.039, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), skin); lid.scale.set(1.04, 1.1, 0.96); if (SCH) { lid.scale.set(1.16, 1.0, 0.97); const lash = new THREE.Mesh(new THREE.TorusGeometry(0.039, 0.0018, 6, 28, Math.PI), std({ color: 0x2a1a10, roughness: 0.7 })); lash.rotation.x = Math.PI / 2; lash.scale.set(1.06, 0.97, 1); lidG.add(lash); } lid.castShadow = false; lidG.add(lid); U.lids.push(lidG);
    // Braue
    const bm = std({ color: 0x3a2416, roughness: 0.8 }); const b = capsule(0.009, 0.06, bm, 8); b.rotation.z = Math.PI / 2; const bg = new THREE.Group(); bg.position.set(ex + s * 0.03 - s * 0.03, 0.235, 0.14); if (st.augen === 'schoen') { b.scale.set(1.3, 1.1, 1.3); bg.userData.tilt = s * 0.1; bg.userData.dy = -0.008; } b.position.set(-0.03, 0, 0); bg.add(b); bg.userData.s = s; H.add(bg); U.brows.push(bg);
    U.eyes.push(g);
  }
  if (st.monobraue > 0.05) { const bm = std({ color: 0x3a2416, roughness: 0.8 }); const mb = ball(0.012, bm, 0, 0.232, 0.152, 1.6 * st.monobraue, 0.7, 0.6, 10); H.add(mb); }
  // Nase
  H.add(ball(0.033, std({ color: mixC('#' + skinBase(st).getHexString(), 0xe06a5a, 0.25 + 0.3 * st.pickel), roughness: lerp(0.5, 0.25, st.fettHaut) }), 0, 0.14, 0.165, 1.05, 0.95, 1.1, 18));
  // Mund
  const mg = new THREE.Group(); mg.position.set(0, 0.085, 0.142); H.add(mg); U.mouthG = mg;
  const cav = ball(0.032, std({ color: 0x5a1a1e, roughness: 0.6 }), 0, 0, 0, 1.3, 0.55, 0.55, 18); mg.add(cav); U.cav = cav;
  const teethM = std({ color: mixC(0xf6f3ea, 0xd8b83a, st.zaehne), roughness: 0.3 }); const teeth = rbox(0.058, 0.014, 0.016, 0.005, teethM, 0, 0.007, 0.012); mg.add(teeth); U.teeth = teeth;
  if (st.zaehne > 0.6) { const gap = rbox(0.008, 0.014, 0.005, 0.002, std({ color: 0x3a1a10 }), 0.012, 0.007, 0.021); mg.add(gap); }
  const lipM = std({ color: mixC('#' + skinBase(st).getHexString(), 0xc0605a, 0.5), roughness: 0.45 });
  const lipU = capsule(0.008, 0.06, lipM, 8); lipU.rotation.z = Math.PI / 2; lipU.position.set(-0.03, 0.017, 0.016); mg.add(lipU); U.lipU = lipU;
  const lipL = capsule(0.01, 0.05, lipM, 8); lipL.rotation.z = Math.PI / 2; lipL.position.set(-0.025, -0.015, 0.014); mg.add(lipL); U.lipL = lipL;
  // 3D-Pickel
  const pr = std({ color: 0xd2403a, roughness: 0.35 }), pw = std({ color: 0xfff2c8, roughness: 0.3 });
  const nP = Math.round(st.pickel * 26);
  for (let k = 0; k < nP; k++) { let a, yy; do { a = (r() - 0.5) * 2.4; yy = (r() - 0.5) * 1.4; } while (Math.abs(a) < 0.55 && yy > -0.05 && yy < 0.35 || Math.abs(a) < 0.25 && yy < -0.1);
    const d = new THREE.Vector3(Math.sin(a) * Math.sqrt(1 - yy * yy * 0.5), yy, Math.cos(a) * Math.sqrt(1 - yy * yy * 0.5)).normalize(); const p = d.clone().multiplyScalar(0.16); p.y = p.y * 1.06 + 0.16;
    const sz = 0.006 + r() * 0.007; const m = ball(sz, pr, p.x, p.y, p.z, 1, 1, 0.6, 10); m.lookAt(p.clone().add(d)); H.add(m); if (r() < 0.6) { const w = ball(sz * 0.45, pw, 0, 0, 0, 1, 1, 1, 8); w.position.copy(p).addScaledVector(d, sz * 0.45); H.add(w); } }
  // Haare
  buildHair(H, st);
  if (st.brille === 'boston') bostonGlasses(H);
  // Neue Gestelle (Nils 13.12.): 'browline' = Clubmaster (schwarzer Oberbalken + Gold), 'panto' = runde Schildpatt-Brille
  if (st.brille === 'browline' || st.brille === 'panto' || st.brille === 'wayfarer') { const BL = st.brille === 'browline', WF = st.brille === 'wayfarer';
    const glass = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.06, roughness: 0.05, depthWrite: false, envMapIntensity: 0.3 });
    const gold = std({ color: 0x8a8478, metalness: 0.9, roughness: 0.28 }), blk = std({ color: 0x141416, roughness: 0.28, metalness: 0.05 });
    const tort = (() => { const [c, x] = cv(256, 256); x.fillStyle = '#2a160c'; x.fillRect(0, 0, 256, 256); const r = rng(31); for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${130 + r() * 40},${70 + r() * 30},${25 + r() * 20},${0.25 + r() * 0.35})`; x.beginPath(); x.ellipse(r() * 256, r() * 256, 6 + r() * 22, 3 + r() * 10, r() * 3, 0, 7); x.fill(); } return std({ map: tex(c), roughness: 0.22, metalness: 0.05 }); })();
    const fmain = BL || WF ? blk : tort;
    for (const s of [-1, 1]) { const cx = s * 0.062, cy = 0.183, cz = 0.18;
      if (BL) { const rim = new THREE.Mesh(frameGeo2(0.09, 0.064, 0.004, 0.026), gold); rim.position.set(cx, cy, cz); H.add(rim);
        const top = rbox(0.094, 0.019, 0.016, 0.007, blk, cx, cy + 0.024, cz + 0.004); top.rotation.z = s * -0.06; H.add(top); }
      else if (WF) { const rim = new THREE.Mesh(wayGeo(0.011), blk); rim.position.set(cx, cy, cz); rim.rotation.z = s * -0.04; H.add(rim); for (const k of [0, 1]) H.add(ball(0.0022, std({ color: 0xc8ccd2, metalness: 0.9, roughness: 0.2 }), s * (0.095 + k * 0.006), 0.205, 0.188, 1, 1, 1, 6)); }
      else { const rim = new THREE.Mesh(frameGeo2(0.086, 0.074, 0.01, 0.034), tort); rim.position.set(cx, cy, cz); H.add(rim); }
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.084, BL || WF ? 0.058 : 0.066), glass); gl.position.set(cx, cy, cz + 0.001); H.add(gl);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.01, 0.17), fmain); arm.position.set(s * 0.118, 0.195, 0.097); arm.rotation.y = s * -0.12; H.add(arm);
      if (BL) for (const k of [0, 1]) H.add(ball(0.0035, gold, s * (0.105 - k * 0.0), 0.2 - k * 0.0, 0.186 - k * 0.0, 1, 1, 1, 6)); }
    const br = new THREE.Mesh(new THREE.TorusGeometry(0.013, BL ? 0.003 : 0.006, 8, 14, Math.PI), BL ? gold : fmain); br.position.set(0, 0.19, 0.184); H.add(br);
    if (BL) { const bar = rbox(0.03, 0.006, 0.006, 0.002, gold, 0, 0.205, 0.186); H.add(bar); }
  }
  // Brille ('keine' = ohne Brille, z. B. beim Gestell-Anprobieren F7)
  if (!['keine', 'browline', 'panto', 'wayfarer', 'boston'].includes(st.brille)) {
  const fm = std({ color: st.brille === 'neu' ? 0x2b2b2b : 0x1a1a1a, roughness: 0.35, metalness: st.brille === 'neu' ? 0.2 : 0 });
  const glass = new THREE.MeshStandardMaterial({ color: st.brille === 'neu' ? 0xffffff : 0xdde6c8, transparent: true, opacity: st.brille === 'neu' ? 0.05 : 0.08, roughness: 0.1, depthWrite: false, envMapIntensity: 0.1 });
  const gr = st.brille === 'neu' ? 0.044 : 0.05;
  for (const s of [-1, 1]) { const ring = new THREE.Mesh(st.brille === 'neu' ? frameGeo(0.092, 0.066, 0.008) : new THREE.TorusGeometry(gr, 0.0075, 10, 28), fm); ring.position.set(s * 0.06, 0.185, 0.178); if (st.brille === 'neu') { const hole = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.055), glass); hole.position.set(s * 0.06, 0.185, 0.18); H.add(hole); } else { const gl = new THREE.Mesh(new THREE.CircleGeometry(gr, 24), glass); gl.position.set(s * 0.06, 0.185, 0.179); H.add(gl); } H.add(ring);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.008, 0.17), fm); arm.position.set(s * 0.115, 0.19, 0.095); arm.rotation.y = s * -0.12; H.add(arm); }
  const bridge = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.005, 6, 12, Math.PI), fm); bridge.position.set(0, 0.19, 0.182); H.add(bridge);
  }
  // Headset
  if (st.headset) { const HS = new THREE.Group(); H.add(HS); root.userData.headsetG = HS; const hm = std({ color: 0x1c1c22, roughness: 0.4 }), acc = new THREE.MeshStandardMaterial({ color: 0x40ff60, emissive: 0x40ff60, emissiveIntensity: 1.2 });
    const bandG = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.014, 10, 40, Math.PI), hm); bandG.position.set(0, 0.17, -0.01); bandG.scale.set(1, 1.08, 1); HS.add(bandG);
    for (const s of [-1, 1]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.045, 24), hm); cup.rotation.z = Math.PI / 2; cup.position.set(s * 0.18, 0.16, -0.01); HS.add(cup); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.006, 6, 24), acc); ring.rotation.y = Math.PI / 2; ring.position.set(s * 0.204, 0.16, -0.01); HS.add(ring); }
    const boom = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.18, 0.14, 0.02), new THREE.Vector3(0.165, 0.07, 0.09), new THREE.Vector3(0.115, 0.05, 0.14)]), 12, 0.006, 6), hm); HS.add(boom); HS.add(ball(0.014, hm, 0.11, 0.05, 0.142, 1, 1, 1, 10)); }
}

function buildHair(H, st) {
  const fat = st.haarFett ?? 0; const col = st.haarFarbe ? mixC(st.haarFarbe, st.haarFarbeFett || 0x5e4626, fat) : mixC(0x5a3a22, 0x2e1e12, fat);
  const hm = std({ color: col, roughness: lerp(0.75, 0.22, fat), envMapIntensity: lerp(0.4, 1.3, fat) });
  const cap = (thetaLen, off, tilt = 0.35) => { const g = new THREE.SphereGeometry(0.16 + off, 40, 20, 0, Math.PI * 2, 0, thetaLen); const m = new THREE.Mesh(g, hm); m.scale.set(1.0, 1.06, 1.0); m.position.y = 0.16; m.rotation.x = -tilt; m.castShadow = true; H.add(m); return m; };
  const r = rng(99);
  if (st.frisur === 'lang') {
    cap(Math.PI * 0.42, 0.006, 0.45);
    // Strähnen rundherum (vorne Gesicht frei), fettig = verklumpt + dünn
    const NS = st.haarFein ? 240 : 110; for (let k = 0; k < NS; k++) { const a = (k / NS) * Math.PI * 2 + (r() - 0.5) * 0.04; const front = Math.cos(a); if (front > 0.5) continue; const sx = Math.sin(a), sz = Math.cos(a);
      const R = 0.166; const y0 = 0.25 - 0.03 * Math.max(0, front); const len = 0.2 + r() * 0.1 + (front < -0.3 ? 0.07 : 0); const out = 0.015 + r() * 0.025;
      const p = [new THREE.Vector3(sx * R * 0.75, y0 + 0.07, sz * R * 0.75), new THREE.Vector3(sx * (R + 0.008), y0 - 0.03, sz * (R + 0.008)), new THREE.Vector3(sx * (R + out * 0.7), y0 - len * 0.55, sz * (R + out * 0.6)), new THREE.Vector3(sx * (R + out) + (r() - 0.5) * 0.02, y0 - len, sz * (R + out * 0.8))];
      H.add(strand(p, st.haarFein ? 0.0042 + r() * 0.0015 : 0.0055 + (1 - fat) * 0.005 + r() * 0.003, hm)); }
    // fettige Strähnen an den Schläfen (nicht über den Augen)
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const x0 = s * (0.1 + k * 0.012); H.add(strand([new THREE.Vector3(x0 * 0.6, 0.31, 0.1), new THREE.Vector3(x0, 0.27, 0.135), new THREE.Vector3(x0 * 1.18, 0.2, 0.135), new THREE.Vector3(x0 * 1.28, 0.12 - k * 0.012, 0.12)], 0.0065, hm)); }
    for (let k = 0; k < 5; k++) { const x0 = (k - 2) * 0.025; H.add(strand([new THREE.Vector3(x0 * 0.5, 0.33, 0.07), new THREE.Vector3(x0, 0.31, 0.13), new THREE.Vector3(x0 * 1.1, 0.285, 0.158)], 0.007, hm)); }
  } else if (st.frisur === 'buzz') {
    const bz = std({ color: col, roughness: 0.95 }); const m = new THREE.Mesh(new THREE.SphereGeometry(0.163, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.43), bz); m.scale.set(1, 1.06, 1); m.position.y = 0.16; m.rotation.x = -0.35; H.add(m);
  } else if (st.frisur === 'mittelscheitel') {
    const c = cap(Math.PI * 0.47, 0.012, 0.32);
    for (const s of [-1, 1]) for (let k = 0; k < 16; k++) { const t = k / 15; const x0 = s * (0.006 + t * 0.12); const z0 = 0.13 - t * 0.04;
      H.add(strand([new THREE.Vector3(s * 0.004, 0.34, 0.04 - t * 0.02), new THREE.Vector3(x0 * 0.6, 0.335, z0 * 0.8), new THREE.Vector3(x0 + s * 0.02, 0.3 - t * 0.02, z0 + 0.03), new THREE.Vector3(x0 + s * (0.05 - t * 0.02), 0.25 - t * 0.05, z0 + 0.025 - t * 0.02)], 0.014, hm)); }
  } else if (st.frisur === 'vokuhila') {
    const bz = std({ color: col, roughness: 0.85 }); const m = new THREE.Mesh(new THREE.SphereGeometry(0.168, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.42), bz); m.scale.set(1, 1.06, 1); m.position.y = 0.16; m.rotation.x = -0.4; H.add(m);
    for (let k = 0; k < 22; k++) { const a = Math.PI * 0.7 + (k / 21) * Math.PI * 0.6; const sx = Math.sin(a), sz = Math.cos(a); H.add(strand([new THREE.Vector3(sx * 0.15, 0.2, sz * 0.15), new THREE.Vector3(sx * 0.17, 0.08, sz * 0.18), new THREE.Vector3(sx * 0.16, -0.02, sz * 0.2)], 0.015, hm)); }
  }
}

// ---------- Gesicht ----------
const FACES = {
  neutral: { lid: 0, brow: 0, browIn: 0, mouth: 0.15, smile: 0 },
  grin: { lid: -0.1, brow: 0.01, browIn: -0.1, mouth: 0.5, smile: 1 },
  shock: { lid: -0.35, brow: 0.025, browIn: -0.2, mouth: 0.9, smile: -0.3 },
  sad: { lid: 0.1, brow: 0.0, browIn: 0.35, mouth: 0.15, smile: -0.8 },
  smug: { lid: 0.25, brow: -0.005, browIn: -0.15, mouth: 0.25, smile: 0.6 },
  angst: { lid: -0.25, brow: 0.02, browIn: 0.35, mouth: 0.45, smile: -0.5 },
};
function setFace(root, name) {
  const U = root.userData; U.face = name; const f = FACES[name] || FACES.neutral; const st = U.state;
  const lidA = THREE.MathUtils.clamp(-0.95 + (st.muede ?? 0) * 0.6 + f.lid + (st.augen === 'schoen' ? 0.28 - Math.max(0, f.lid + 0.2) * 0.6 : 0), -1.3, 0.1);
  U.lids?.forEach(l => l.rotation.set(lidA, 0, 0));
  U.brows?.forEach(b => { b.position.y = 0.235 + f.brow + (b.userData.dy || 0); b.rotation.z = b.userData.s * f.browIn * 0.6 + (b.userData.tilt || 0); });
  U.faceMouth = f.mouth; U.smile = f.smile; mouth(root);
}
function mouth(root) {
  const U = root.userData; if (!U.cav) return; const o = Math.max(U.faceMouth ?? 0.15, U.mouthOpen ?? 0) ; const sm = U.smile ?? 0;
  U.cav.scale.set(1.3 + sm * 0.25, 0.25 + o * 0.75, 0.55);
  U.teeth.visible = o > 0.2; U.lipL.position.y = -0.008 - o * 0.018; U.lipU.position.y = 0.012 + o * 0.006;
  U.mouthG.rotation.z = 0; U.lipL.scale.set(1, 1 + sm * 0.2, 1);
  U.mouthG.position.y = 0.085 + sm * 0.004;
}

// ---------- Effekte ----------
function animFx(root, t) {
  const U = root.userData; U.t = t; const fx = U.fx; if (!fx.userData.flies) return;
  root.updateMatrixWorld(true); const hp = U.head.localToWorld(new THREE.Vector3(0, 0.18, 0)); const lp = root.worldToLocal(hp.clone());
  fx.userData.flies.forEach((f, i) => { f.visible = !U.hideFlies; const s = f.userData.seed; const a = t * (1.6 + i * 0.13) + s * 3; const R = 0.24 + 0.06 * Math.sin(t * 2.3 + s);
    f.position.set(lp.x + Math.cos(a) * R, lp.y + 0.05 + 0.07 * Math.sin(t * 3.1 + s * 2), lp.z + Math.sin(a) * R * 0.8); f.rotation.y = -a; const fl = Math.sin(t * 90 + s) * 0.8; f.userData['w1'].rotation.z = 0.5 + fl; f.userData['w-1'].rotation.z = -0.5 - fl; });
  const tp = U.torso.localToWorld(new THREE.Vector3(0, 0.3, 0)); const tl = root.worldToLocal(tp.clone());
  fx.userData.stink.forEach((m, i) => { const a = i / Math.max(1, fx.userData.stink.length) * Math.PI * 2 + 0.6; const ph = (t * 0.35 + i * 0.27) % 1;
    m.position.set(tl.x + Math.cos(a) * 0.4, tl.y - 0.15 + ph * 0.45, tl.z + Math.sin(a) * 0.3); m.rotation.y = -a + Math.PI / 2; m.material.opacity = 0.85 * Math.sin(ph * Math.PI) * (U.stinkMul ?? 1); m.visible = (U.stinkMul ?? 1) > 0.01; });
}

// ---------- Posen ----------
// ps: { walk: Phase, amp, sit, lie, armsUp, typing, phone, holdL/holdR }
export function pose(root, ps = {}) {
  const U = root.userData; const { hips, torso, arms, elbows, legs, knees, feet, head } = U; const st = U.state;
  hips.position.set(0, 0.84, 0); hips.rotation.set(0, 0, 0); torso.rotation.set(st.buckel * 0.12, 0, 0); head.rotation.set(-st.buckel * 0.1, 0, 0);
  arms.forEach((a, i) => { const s = i ? -1 : 1; a.rotation.set(0.05, 0, s * (0.16 + st.bauch * 0.08)); elbows[i].rotation.set(-0.25, 0, 0); });
  legs.forEach((l, i) => { l.rotation.set(0, 0, (i ? -1 : 1) * 0.02); knees[i].rotation.set(0, 0, 0); feet[i].rotation.set(0, 0, 0); });
  if (ps.walk !== undefined) { const p = ps.walk, A = ps.amp ?? 0.55; legs.forEach((l, i) => { const ph = Math.sin(p + i * Math.PI); l.rotation.x = -ph * A * 0.6; knees[i].rotation.x = Math.max(0, Math.sin(p + i * Math.PI + 1.4)) * A * 0.9; });
    arms.forEach((a, i) => { a.rotation.x = Math.sin(p + i * Math.PI) * A * 0.5; }); hips.position.y = 0.84 + Math.abs(Math.cos(p)) * 0.015; torso.rotation.z = Math.sin(p) * 0.03; }
  if (ps.sit) { hips.position.y = ps.seatH ?? 0.5; legs.forEach((l, i) => { l.rotation.x = -1.5; knees[i].rotation.x = 1.5; }); torso.rotation.x = st.buckel * 0.18 + (ps.lean ?? 0); }
  if (ps.lie) { // auf dem Rücken liegen: root wird von außen gedreht, hier nur leichte Entspannung
    legs.forEach((l, i) => { l.rotation.x = -0.05; l.rotation.z = (i ? -1 : 1) * 0.08; }); }
  if (ps.typing) arms.forEach((a, i) => { a.rotation.set(-0.9, 0, (i ? -1 : 1) * 0.25); elbows[i].rotation.set(-0.9, 0, 0); });
  if (ps.laptopLie) arms.forEach((a, i) => { a.rotation.set(-0.75, 0, (i ? -1 : 1) * 0.42); elbows[i].rotation.set(-1.25, (i ? -1 : 1) * -0.2, 0); });
  if (ps.phone) { const i = 1; arms[i].rotation.set(-0.5, 0, -0.25); elbows[i].rotation.set(-1.9, 0, 0.2); }
  if (ps.armsUp) arms.forEach((a, i) => { a.rotation.set(-2.9, 0, (i ? -1 : 1) * 0.3); elbows[i].rotation.set(0, 0, 0); });
  if (ps.present) { arms.forEach((a, i) => { a.rotation.set(-0.35, 0, (i ? -1 : 1) * 0.7); elbows[i].rotation.set(-0.6, 0, 0); }); }
  if (ps.drink) { arms[1].rotation.set(-2.0, 0, -0.55); elbows[1].rotation.set(-2.1, 0.3, 0); }
  if (ps.scrub) { const w = Math.sin((ps.scrub) * 12); arms.forEach((a, i) => { a.rotation.set(-2.5 + w * 0.15 * (i ? 1 : -1), 0, (i ? -1 : 1) * 0.5); elbows[i].rotation.set(-1.6, 0, 0); }); }
  if (ps.hold) { arms[0].rotation.set(-1.1, 0, 0.35); elbows[0].rotation.set(-0.5, 0, 0); }
  root.updateMatrixWorld(true); animFx(root, U.t || 0);
}
