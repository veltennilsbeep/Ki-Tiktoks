// Thumbnail fürs lange Video (Nils 13.12.): Vorher/Nachher mit Linie in der Mitte. Links Daniel Tag 1 im Zimmer (Gaming-Setup, Dosen, Nacht),
// rechts Daniel nach dem Glow-up draußen im Park in der Sonne, Lea dahinter, Herzen. Seite mit ?w=1280&h=1440 öffnen (= eine Hälfte in 2×),
// window.VIEWS = eine Variante (thumb_v4); still.mjs schreibt das Ausgabebild 2560×1440.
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
// Nils 13.12.: beide groß ab Brust, Kopf oben leicht angeschnitten, leicht zur Bildmitte gedreht, Blick in die Kamera, besseres Licht
const NACHT2 = { ...NACHT, key: [0xb08cff, 1.4, [0.6, 0.7, 0.6]], hemi: [0x6a7ad8, 0x2a1a30, 0.95], fill: 0.35, rim: [0x40f0ff, 1.4], rimDir: [-0.8, 0.5, -1], exp: 1.08, bloom: 0.3 };
const SONNE2 = { ...SONNE, key: [0xffd9a0, 3.2, [-0.5, 0.55, 0.75]], rim: [0xffe0a0, 1.6], rimDir: [0.9, 0.6, -1], fill: 0.45, exp: 1.08, bloom: 0.3 };
function nah(d, seite) { const top = head(d, 0.22); const c = V(top.x, top.y - 0.2, top.z); return { pos: V(c.x - seite * 0.13, c.y - 0.03, c.z + 1.0), target: c, fov: 40, shadow: 3 }; }
function links(v) { hideAll(); room({}); roachAt(V(-0.35, 1.02, 0.3), 0.6);
  const d = place(d1, K.ROOMSTAND, 0.28, { hold: true }, 'smug', 0); d.userData.hands[0].add(dose); dose.position.set(0, -0.12, 0.05); d.userData.head.rotation.y = -0.12; d.updateMatrixWorld(true);
  return K.shot(nah(d, -1), NACHT2); }
function rechts(v) { hideAll(); const P = [PKX + 0.2, 0, 1.2];
  const d = place(dG, P, -0.28, {}, 'smug', 0); d.userData.head.rotation.y = 0.12; d.updateMatrixWorld(true);
  place(lea, [PKX - 0.45, 0, -0.9], 0.25, {}, 'smug', 0);
  return K.shot(nah(d, 1), SONNE2); }
function txt(t, x, y, px, fill, o = {}) { ox.save(); ox.font = `bold ${px}px Poppins`; ox.textAlign = o.align || 'center'; ox.lineJoin = 'round'; ox.lineWidth = px * 0.16; ox.strokeStyle = o.stroke || '#14141c'; ox.strokeText(t, x, y); ox.fillStyle = fill; ox.fillText(t, x, y); ox.restore(); }
function badge(t, x, y, bg) { ox.save(); ox.font = 'bold 92px Poppins'; const w = ox.measureText(t).width + 80; ox.translate(x, y); ox.rotate(-0.04); ox.shadowColor = 'rgba(0,0,0,0.5)'; ox.shadowBlur = 24; ox.fillStyle = bg; ox.beginPath(); ox.roundRect(-w / 2, -70, w, 130, 28); ox.fill(); ox.shadowBlur = 0; ox.fillStyle = '#fff'; ox.textAlign = 'center'; ox.fillText(t, 0, 30); ox.restore(); }
function herz(x, y, s, a = 1) { ox.save(); ox.globalAlpha = a; ox.translate(x, y); ox.scale(s, s); ox.fillStyle = '#ff3b6b'; ox.strokeStyle = '#fff'; ox.lineWidth = 6; ox.beginPath(); ox.moveTo(0, 30); ox.bezierCurveTo(-60, -10, -30, -55, 0, -25); ox.bezierCurveTo(30, -55, 60, -10, 0, 30); ox.fill(); ox.stroke(); ox.restore(); }
function sonne(x, y, r) { const g = ox.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,250,220,0.95)'); g.addColorStop(0.25, 'rgba(255,230,150,0.6)'); g.addColorStop(1, 'rgba(255,200,120,0)'); ox.fillStyle = g; ox.fillRect(x - r, y - r, 2 * r, 2 * r); }
function render(v) { const A = links(v), B = rechts(v); const WW = W * 2;
  ox.clearRect(0, 0, WW, H); ox.drawImage(A, 0, 0); ox.drawImage(B, W, 0);
  sonne(WW - 200, 120, 560);
  [[WW - 110, 300, 1.0, 0.95], [WW - 70, 520, 0.6, 0.9]].forEach(([x, y, s2, a]) => herz(x, y, s2, a));
  ox.fillStyle = '#fff'; ox.shadowColor = 'rgba(0,0,0,0.45)'; ox.shadowBlur = 20; ox.fillRect(W - 9, 0, 18, H); ox.shadowBlur = 0; }
window.VIEWS = [{ name: 'thumb_v4' }]; window.renderView = async q => render(q); window.ready = true;
