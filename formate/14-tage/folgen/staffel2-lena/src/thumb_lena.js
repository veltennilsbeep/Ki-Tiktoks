// Thumbnail fürs lange Lena-Video (Nils 24.12., wie das Daniel-Thumbnail): Vorher/Nachher mit weißer Linie in der Mitte.
// Links Lena an Tag 1 im Chaos-Zimmer bei Nacht (Hoodie mit Kapuze, Pickel, Fliegen, alte Brille, Handy-Licht).
// Rechts Lena im Ball-Look vorne (Ballkleid, Dutt, Make-up 'schoen' + slim, Kontaktlinsen, Gelnägel), dahinter der Abiball in der Aula
// (Bühne mit Banner „ABIBALL 2026“, Lichterketten, Discokugel, tanzende Paare). Seite mit ?w=1280&h=1440 öffnen; still.mjs schreibt 2560×1440.
import { initSerie, L, NEBEN } from './serie.js';
import { LENA_TAG1, addLena, makePhone } from './lena.js';
import { addHaare } from './haare.js';
import { addKleid } from './kleid.js';
import { addHeels, addMakeup, contactShine } from './lena_outfit.js';
import { addNails } from './naegel.js';
import { browsOf, cleanUp } from './lena_look.js';
import { addSmoking } from './jonas.js';
import { buildAula, AX, FY, AULA_L } from './aula.js';
const K = await initSerie(16, { lena: true });
const { THREE, E, W, H, V, person, prop, hideAll, place, room, head, wpos, roachAt } = K;
// --- Lena Tag 1 ---
// Nils 24.12.: links noch ekliger – mehr Pickel, mehr Fliegen, dickere Monobraue, gelbere Zähne, mehr Flecken/Augenringe
const le = addLena(person({ ...LENA_TAG1, pickel: 1.5, fliegen: 1.6, monobraue: 1.0, zaehne: 1.0, flecken: 1.4, augenringe: 1.3, fettHaut: 1.3, stink: 1.3 }));
const phone = prop(makePhone()); phone.scale.setScalar(1.5);
{ const x = phone.userData.ctx; const g = x.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#2a2440'); g.addColorStop(1, '#151320'); x.fillStyle = g; x.fillRect(0, 0, 270, 560); x.fillStyle = '#e86a9a'; x.beginPath(); x.roundRect(60, 300, 190, 60, 18); x.fill(); phone.userData.tex.needsUpdate = true; }
// --- Lena Ball-Look (wie mkLena in video_f16.js) ---
const LENA_NEU = { ...LENA_TAG1, haarFett: 0.15, haarFein: true, haarFarbe: 0xd6a24a, haarFarbeFett: 0xc8923e, fliegen: 0.29, stink: 0.35 };
const LENA_GLOW = { ...LENA_NEU, pickel: 0, fettHaut: 0.15, blass: 0.1, augenringe: 0, zaehne: 0, fliegen: 0, stink: 0, brille: 'keine', frisur: 'ohne', monobraue: 0, flecken: 0, buckel: 0, muede: 0 };
function noCuffs(d) { const U = d.userData; U.elbows.forEach((e, i) => { const skin = U.arms[i].children.find(c => c.isMesh && c.geometry?.type === 'CapsuleGeometry' && c.material !== U.shirtMat)?.material;
  e.children.forEach(c => { if (!c.isMesh) return; if (c.geometry?.type === 'CylinderGeometry') c.visible = false; else if (c.material === U.shirtMat && skin) c.material = skin; }); }); }
function mkLena(o = {}) { const st = { ...LENA_GLOW, ...(o.st || {}), schuhe: 'barfuss' }; const d = addLena(person(st), { hood: false, chip: false, schuppen: false, haare: false });
  addHaare(d, { stil: o.stil || 'dutt', farbe: o.haar ?? 0xd6a24a }); browsOf(d, 'neu'); cleanUp(d); addMakeup(d); d.userData.makeupSet('schoen'); d.userData.slim(true); if (!o.gast) { addNails(d, 'gel'); contactShine(d); }
  addKleid(d, { art: 'ball', ...(o.farbe ? { farbe: o.farbe } : {}) }); noCuffs(d); if (!o.gast) addHeels(d); return d; }
const leB = mkLena(); const LIFT = leB.userData.heelLift || 0;
// --- Aula + Gäste ---
const A = buildAula(E);
const g1 = person({ ...NEBEN, frisur: 'mittelscheitel', oberteil: 'hemd', shirtFarbe: '#f6f6f2', hautfarbe: 0.25 }); addSmoking(g1, false, { jacket: '#1c2744', lapel: [30, 42, 72], sleeve: 0x1e2946, pants: 0x1c2540, krawatte: 0x8a1a2a });
const g3 = person({ ...NEBEN, frisur: 'buzz', oberteil: 'hemd', shirtFarbe: '#f6f6f2', hautfarbe: 0.7 }); addSmoking(g3, false, { jacket: '#3a3a40', lapel: [60, 60, 66], sleeve: 0x3a3a40, pants: 0x2a2a30, bow: 0x1a1a1e });
const g2 = mkLena({ gast: true, haar: 0x3a2214, stil: 'offen', farbe: 0x9a1a32, st: { hautfarbe: 0.35 } });
const g4 = mkLena({ gast: true, haar: 0x1a120c, stil: 'dutt', farbe: 0x1a6a5a, st: { hautfarbe: 0.75 } });
function dancers(t) { [[g1, g2, -0.6, -8.8, 0.6], [g3, g4, 1.3, -6.6, -0.5]].forEach(([m, w, x, z, sw]) => { const r = 0.28;
    const mp = [x - Math.sin(sw) * r, FY, z - Math.cos(sw) * r], wp = [x + Math.sin(sw) * r, FY, z + Math.cos(sw) * r];
    place(m, [AX + mp[0], mp[1], mp[2]], sw, {}, 'grin', t); m.scale.setScalar(1.1); place(w, [AX + wp[0], wp[1], wp[2]], sw + Math.PI, {}, 'grin', t + 1);
    for (const d of [m, w]) { const U = d.userData; U.arms.forEach((ar, j) => { ar.rotation.set(-0.9, 0, (j ? -1 : 1) * 0.5); U.elbows[j].rotation.set(-0.9, 0, 0); }); d.updateMatrixWorld(true); } }); }
const out = document.getElementById('out'); out.width = W * 2; out.height = H; const ox = out.getContext('2d');
await document.fonts.load('bold 120px Poppins').catch(() => {});
const NACHT2 = { ...L.NIGHT, key: [0xb08cff, 1.4, [0.6, 0.7, 0.6]], hemi: [0x6a7ad8, 0x2a1a30, 0.95], fill: 0.35, rim: [0x40f0ff, 1.4], rimDir: [-0.8, 0.5, -1], exp: 1.1, bloom: 0.3, vig: 0.35, sat: 1.25, con: 1.12 };
const BALL2 = { ...AULA_L.INNEN, key: [0xffd8a8, 1.6, [-0.5, 0.6, 0.8]], fill: 0.5, rim: [0xffd0a0, 1.5], rimDir: [0.9, 0.6, -1], exp: 1.12, bloom: 0.5, sat: 1.2, con: 1.08, vig: 0.2 };
// Nils 24.12.: beide gleich groß und mittig, Kopf etwas tiefer im Bild – beide Hälften mit genau derselben Kamera relativ zum Kopf
// Nils 24.12. (Referenzbild): Augen bei ~24 % der Höhe, Kinn ~60 %, Gesicht ~55–60 % der Hälftenbreite, Kopf oben leicht angeschnitten, unten bis zur Brust
function nah(d, seite, dist = 0.97, fov = 40, dy = -0.195) { const top = head(d, 0.22); const c = V(top.x, top.y + dy, top.z); return { pos: V(c.x - seite * 0.13, c.y - 0.03, c.z + dist), target: c, fov, shadow: 3 }; }
function links() { hideAll(); A.setInside(false); room({}); K.Z.roach.visible = false;
  le.userData.setHood(true); const d = place(le, K.ROOMSTAND, 0.28, {}, 'grin', 0); d.userData.head.rotation.y = -0.12;
  const U = d.userData; U.arms[0].rotation.set(-0.95, 0, 0.3); U.elbows[0].rotation.set(-1.3, 0, -0.3); d.updateMatrixWorld(true);
  const hp = wpos(U.hands[0], [0, -0.05, 0.03]); phone.visible = true; phone.position.copy(hp); phone.lookAt(head(d, 0.05)); phone.userData.glow.intensity = 0.7;
  return K.shot(nah(d, -1), NACHT2); }
function rechts() { hideAll(); phone.visible = false; A.setInside(true); dancers(0.6);
  const d = place(leB, [AX + 1.0, FY + LIFT, -3.4], -0.3, {}, 'smug', 0); d.userData.head.rotation.y = 0.14; d.updateMatrixWorld(true);
  const n = nah(d, 1, 0.77, 40, -0.155); return K.shot(n, BALL2); }   // Nils 24.12.: rechte Lena noch etwas größer
function badge(t, x, y, c1, c2, rot) { ox.save(); ox.font = 'bold 118px Poppins'; const w = ox.measureText(t).width + 96, h = 150; ox.translate(x, y); ox.rotate(rot);
  ox.shadowColor = 'rgba(0,0,0,0.55)'; ox.shadowBlur = 30; ox.shadowOffsetY = 10; ox.fillStyle = 'rgba(18,16,24,0.6)'; ox.beginPath(); ox.roundRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 22, 34); ox.fill(); ox.shadowColor = 'transparent';
  const g = ox.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, c1); g.addColorStop(1, c2); ox.fillStyle = g; ox.beginPath(); ox.roundRect(-w / 2, -h / 2, w, h, 30); ox.fill();
  ox.fillStyle = 'rgba(255,255,255,0.22)'; ox.beginPath(); ox.roundRect(-w / 2 + 12, -h / 2 + 10, w - 24, h * 0.38, 22); ox.fill();
  ox.lineWidth = 9; ox.strokeStyle = '#fff'; ox.beginPath(); ox.roundRect(-w / 2, -h / 2, w, h, 30); ox.stroke();
  ox.textAlign = 'center'; ox.textBaseline = 'middle'; ox.lineJoin = 'round'; ox.lineWidth = 14; ox.strokeStyle = 'rgba(30,10,30,0.7)'; ox.strokeText(t, 0, 6); ox.fillStyle = '#fff'; ox.fillText(t, 0, 6); ox.restore(); }
function pfeil(x0, y0, x1, y1, bend) { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - bend; const P = t => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * my + t * t * y1];
  const te = 0.84; const pts = [...Array(41)].map((_, i) => P(te * i / 40)); const [bx, by] = P(te); const dx = x1 - bx, dy = y1 - by, n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n;
  const draw = (col, extra) => { ox.save(); ox.lineCap = 'round'; ox.lineJoin = 'round'; ox.strokeStyle = col; ox.fillStyle = col;
    for (let i = 1; i < pts.length; i++) { ox.lineWidth = 16 + 18 * i / pts.length + extra; ox.beginPath(); ox.moveTo(...pts[i - 1]); ox.lineTo(...pts[i]); ox.stroke(); }
    const hw = 52 + extra / 2, hl = 70 + extra / 2; ox.beginPath(); ox.moveTo(x1 + ux * extra / 2, y1 + uy * extra / 2); ox.lineTo(bx - uy * hw, by + ux * hw); ox.lineTo(bx + uy * hw, by - ux * hw); ox.closePath(); ox.fill(); ox.restore(); };
  ox.save(); ox.shadowColor = 'rgba(0,0,0,0.5)'; ox.shadowBlur = 24; ox.shadowOffsetY = 8; draw('#14141c', 14); ox.restore(); draw('#ffffff', 0); }
function funkeln(x, y, s) { ox.save(); ox.translate(x, y); ox.scale(s, s); ox.fillStyle = '#fff6d0'; ox.shadowColor = '#ffd890'; ox.shadowBlur = 30; ox.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 12 : 48; ox.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ox.closePath(); ox.fill(); ox.restore(); }
function render() { const A_ = links(), B = rechts(); const WW = W * 2;
  ox.clearRect(0, 0, WW, H); ox.drawImage(A_, 0, 0); ox.drawImage(B, W, 0);
  [[WW - 170, 230, 1.2], [WW - 360, 120, 0.7], [W + 190, 300, 0.8], [WW - 120, 760, 0.6]].forEach(([x, y, s]) => funkeln(x, y, s));
  ox.fillStyle = '#fff'; ox.shadowColor = 'rgba(0,0,0,0.45)'; ox.shadowBlur = 20; ox.fillRect(W - 9, 0, 18, H); ox.shadowBlur = 0;
  badge('TAG 1', 300, 1270, '#ff5a5a', '#c81e3a', -0.05); badge('ABIBALL', WW - 400, 1270, '#ffd84a', '#f08a1e', 0.04);
  pfeil(W - 420, 1180, W + 360, 1150, 230); }
window.VIEWS = [{ name: 'thumb' }]; window.renderView = async q => render(q); window.ready = true;
