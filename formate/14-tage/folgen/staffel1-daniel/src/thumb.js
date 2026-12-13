// Thumbnail fürs lange Video (Nils 13.12.): Vorher/Nachher mit Linie in der Mitte. Links Daniel Tag 1 im Zimmer (Gaming-Setup, Dosen, Nacht),
// rechts Daniel nach dem Glow-up draußen im Park in der Sonne, Lea dahinter, Herzen. Seite mit ?w=1280&h=1440 öffnen (= eine Hälfte in 2×),
// window.VIEWS = 3 Varianten; still.mjs schreibt das Ausgabebild 2560×1440.
import { initSerie, L, NACH9 } from './serie.js';
import { buildPark, PKX } from './bahnhof.js';
import { LEA, addLea } from './lea.js';
import { can } from './kueche.js';
const K = await initSerie(17);
const { THREE, E, W, H, V, person, prop, hideAll, place, cam, room, head, wpos, roachAt, d1, Z, M, box, sphere, cyl, glitter } = K;
const PK = buildPark(E);
const GLOW = { ...NACH9, muskel: 1.25, bauch: 0, doppelkinn: 0, augenringe: 0, muede: 0, blass: 0, buckel: 0, hautfarbe: 0.1 };
const dG = person(GLOW), lea = addLea(person(LEA));
const dose = prop(can(0x3ad06a));
const SONNE = { ...L.STREET, key: [0xffe2b0, 3.0, [0.55, 0.45, 0.7]], hemi: [0xfff0d8, 0x9a8a60, 1.2], fill: 0.4, rim: [0xffd890, 0.9], skyTop: 0x3f8ae8, skyHor: 0xffe8c8, sat: 1.22, con: 1.1, bloom: 0.25, exp: 1.05, vig: 0.12 };
const NACHT = { ...L.NIGHT, vig: 0.35, sat: 1.25, con: 1.12 };
const out = document.getElementById('out'); out.width = W * 2; out.height = H; const ox = out.getContext('2d');
await document.fonts.load('bold 120px Poppins').catch(() => {});
function links(v) { hideAll(); room({}); roachAt(V(-0.35, 1.02, 0.3), 0.6);
  const d = place(d1, K.ROOMSTAND, -0.15, { hold: true }, 'smug', 0); d.userData.hands[0].add(dose); dose.position.set(0, -0.12, 0.05); d.updateMatrixWorld(true);
  const h = head(d, 0.0); const c = v === 2 ? { pos: V(h.x + 0.1, h.y + 0.05, h.z + 1.6), target: V(h.x + 0.05, h.y - 0.25, h.z) } : { pos: V(h.x - 0.2, h.y + 0.05, h.z + 2.3), target: V(h.x + 0.1, h.y - 0.42, h.z) };
  return K.shot({ ...c, fov: 46, shadow: 4 }, NACHT); }
function rechts(v) { hideAll(); const P = [PKX + 0.2, 0, 1.2];
  const d = place(dG, P, -0.15, {}, 'smug', 0); 
  const l = place(lea, v === 2 ? [PKX + 0.8, 0, 0.9] : [PKX + 1.25, 0, -0.4], v === 2 ? -0.6 : -0.35, {}, 'smug', 0); if (v === 2) { l.userData.head.rotation.set(0.05, -0.35, 0.12); l.updateMatrixWorld(true); }
  const h = head(d, 0.0); const c = v === 2 ? { pos: V(h.x + 0.4, h.y + 0.0, h.z + 1.7), target: V(h.x + 0.35, h.y - 0.25, h.z) } : { pos: V(h.x + 0.25, h.y - 0.3, h.z + 2.4), target: V(h.x + 0.25, h.y - 0.4, h.z) };
  return K.shot({ ...c, fov: 46, shadow: 6 }, SONNE); }
function txt(t, x, y, px, fill, o = {}) { ox.save(); ox.font = `bold ${px}px Poppins`; ox.textAlign = o.align || 'center'; ox.lineJoin = 'round'; ox.lineWidth = px * 0.16; ox.strokeStyle = o.stroke || '#14141c'; ox.strokeText(t, x, y); ox.fillStyle = fill; ox.fillText(t, x, y); ox.restore(); }
function badge(t, x, y, bg) { ox.save(); ox.font = 'bold 92px Poppins'; const w = ox.measureText(t).width + 80; ox.translate(x, y); ox.rotate(-0.04); ox.shadowColor = 'rgba(0,0,0,0.5)'; ox.shadowBlur = 24; ox.fillStyle = bg; ox.beginPath(); ox.roundRect(-w / 2, -70, w, 130, 28); ox.fill(); ox.shadowBlur = 0; ox.fillStyle = '#fff'; ox.textAlign = 'center'; ox.fillText(t, 0, 30); ox.restore(); }
function herz(x, y, s, a = 1) { ox.save(); ox.globalAlpha = a; ox.translate(x, y); ox.scale(s, s); ox.fillStyle = '#ff3b6b'; ox.strokeStyle = '#fff'; ox.lineWidth = 6; ox.beginPath(); ox.moveTo(0, 30); ox.bezierCurveTo(-60, -10, -30, -55, 0, -25); ox.bezierCurveTo(30, -55, 60, -10, 0, 30); ox.fill(); ox.stroke(); ox.restore(); }
function sonne(x, y, r) { const g = ox.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,250,220,0.95)'); g.addColorStop(0.25, 'rgba(255,230,150,0.6)'); g.addColorStop(1, 'rgba(255,200,120,0)'); ox.fillStyle = g; ox.fillRect(x - r, y - r, 2 * r, 2 * r); }
function render(v) { const A = links(v), B = rechts(v); const WW = W * 2;
  ox.clearRect(0, 0, WW, H);
  if (v === 1) { // diagonale Trennung
    ox.drawImage(A, 0, 0); ox.save(); ox.beginPath(); ox.moveTo(W + 160, 0); ox.lineTo(WW, 0); ox.lineTo(WW, H); ox.lineTo(W - 160, H); ox.closePath(); ox.clip(); ox.drawImage(B, W, 0); ox.restore();
    ox.strokeStyle = '#fff'; ox.lineWidth = 22; ox.beginPath(); ox.moveTo(W + 160, 0); ox.lineTo(W - 160, H); ox.stroke(); }
  else { ox.drawImage(A, 0, 0); ox.drawImage(B, W, 0); ox.fillStyle = '#fff'; ox.fillRect(W - 11, 0, 22, H); }
  sonne(WW - 260, 170, 520);
  // Herzen rechts oben
  [[WW - 110, 250, 1.1, 0.95], [WW - 80, 470, 0.7, 0.9], [WW - 190, 650, 0.5, 0.85]].forEach(([x, y, s, a]) => herz(x, y, s, a));
  if (v === 0) { badge('TAG 1', 300, 150, '#e0322f'); badge('TAG 15', WW - 340, 150, '#22b04a'); txt('15 TAGE', W, H - 90, 170, '#ffe14a'); }
  if (v === 1) { badge('VORHER', 330, 150, '#e0322f'); badge('NACHHER', WW - 390, H - 150, '#22b04a'); txt('15 TAGE', W + 60, 210, 150, '#ffe14a'); }
  if (v === 2) { badge('TAG 1', 300, H - 150, '#e0322f'); badge('TAG 15', WW - 340, H - 150, '#22b04a'); ox.save(); ox.fillStyle = '#fff'; ox.beginPath(); ox.arc(W, H / 2, 120, 0, 7); ox.fill(); ox.fillStyle = '#14141c'; ox.beginPath(); ox.moveTo(W - 45, H / 2 - 65); ox.lineTo(W + 70, H / 2); ox.lineTo(W - 45, H / 2 + 65); ox.closePath(); ox.fill(); ox.restore(); }
}
window.VIEWS = [0, 1, 2].map(v => ({ name: 'thumb_v' + (v + 1) })); window.renderView = async q => render(q); window.ready = true;
