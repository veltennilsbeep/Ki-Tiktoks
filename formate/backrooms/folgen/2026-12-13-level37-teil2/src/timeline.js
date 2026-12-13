// Handlung, Figuren, Kamera-Shots und Wort-Untertitel – Takt aus plan/timeline.json (Untertitel ohne Voice-over).
import { RL } from './roulette.js';
const J = await (await fetch('./plan/timeline.json')).json();
export const VO_OFF = 0;
export const WORDS = J.words.map(w => ({ w: w.w, s: w.s + VO_OFF, e: w.e + VO_OFF }));
export const INTRO = J.intro || [];
export const DUR = +(WORDS[WORDS.length - 1].e + 0.3).toFixed(2);
// Startzeit des n-ten Vorkommens eines Wortes
export function wt(word, n = 1) { let k = 0; for (const x of WORDS) if (x.w.replace(/[.,:?!]/g, '') === word && ++k === n) return x.s; throw new Error('Wort fehlt: ' + word + ' ' + n); }

const PI = Math.PI, W_ = -PI / 2, E_ = PI / 2, N_ = 0, S_ = PI;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const L3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const angLerp = (a, b, k) => { let d = b - a; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; return a + d * k; };

// Keyframes [t, x, z, head]. Gehen: Phase aus zurückgelegtem Weg, Ausschlag aus Geschwindigkeit
const STRIDE = 4.6; // rad pro Meter (≈ 1,35 m pro Doppelschritt)
function kf(t, K) {
  let dist = 0;
  for (let i = 0; i < K.length - 1; i++) {
    const [t0, x0, z0, h0] = K[i], [t1, x1, z1, h1] = K[i + 1]; const d = Math.hypot(x1 - x0, z1 - z0);
    if (t < t1 || i === K.length - 2) {
      const k = cl((t - t0) / (t1 - t0)); const v = d / Math.max(0.01, t1 - t0); const moving = d > 0.01 && t >= t0 && t <= t1;
      // Anlauf/Auslauf weich: Ausschlag am Segmentrand etwas kleiner
      const walk = moving ? cl(v / 1.4, 0.25, 1.45) * (0.75 + 0.25 * Math.sin(Math.PI * cl(k))) : 0;
      return { x: lerp(x0, x1, k), z: lerp(z0, z1, k), head: angLerp(h0, h1, cl(k * 3)), walk, phase: (dist + d * k) * STRIDE * (v > 3 ? 0.78 : 1) };
    }
    dist += d;
  }
}

// ---------------- Ereignisse (Teil 2) ----------------
import { BLK, blockPos, SL } from './world.js';
export const EV = {};
const T = (k, v) => (EV[k] = v);
T('start', RL.push1); T('beob', wt('beobachtet')); T('knallst', wt('Du', 1)); T('zu', wt('zu')); T('slam', EV.zu + 0.05); T('hinter1', wt('Hinter', 1)); T('keine', wt('keine'));
T('nur', wt('Nur')); T('und', wt('Und', 1)); T('ueberall', wt('Überall')); T('steg', wt('Über')); T('unter1', wt('Unter', 1)); T('tiefes', wt('tiefes')); T('auf', wt('Auf'));
T('zettel', wt('Zettel')); T('das', wt('Das')); T('pfiff', wt('Ein', 1)); T('erstarrst', wt('erstarrst')); T('unter2', wt('Unter', 2)); T('ganz', wt('Ganz')); T('direkt', wt('Direkt'));
T('fuessen', wt('Füßen')); T('dann', wt('Dann')); T('weg', wt('weg')); T('springst', wt('Du', 3)); T('kippt0', wt('Ein', 2)); T('kippt', wt('kippt')); T('schaffst', wt('Du', 4));
T('amEnde', wt('Am')); T('zwei', wt('zwei')); T('linke', wt('Die', 1)); T('rechte', wt('In')); T('hinter2', wt('Hinter', 2)); T('platschen', wt('Platschen')); T('kommt', wt('Er'));
T('q', wt('Welche')); T('trockene', wt('Die', 2)); T('oder', wt('Oder')); T('vanish', -99); T('end', DUR);

const PEEK = { x: -17.4, z: 104.32 };
export { PEEK };
const BP = (i) => i < 0 ? { x: -20.05, z: 109.9, y: 0 } : i >= BLK.n ? { x: -20, z: 148.5, y: 0 } : { ...blockPos(i), y: BLK.top };
// Sprungplan: [Zeit, Block] – zwischen zwei verschiedenen Blöcken wird gesprungen
const hops = (t0, from, to, dt) => { const r = []; for (let i = from; i <= to; i++) r.push([t0 + (i - from) * dt, i]); return r; };
const PLAN = [[EV.steg - 0.1, -1], ...hops(EV.steg + 0.25, 0, 10, 0.47), [EV.das + 1.4, 10], ...hops(EV.das + 1.55, 11, 12, 0.32), [EV.springst + 0.1, 12], ...hops(EV.springst + 0.4, 13, 16, 0.36), [EV.schaffst - 0.05, 16], ...hops(EV.schaffst + 0.2, 17, BLK.n, 0.24)];
function hopAt(t) {
  if (t <= PLAN[0][0]) return { ...BP(PLAN[0][1]), air: 0, k: 0, moving: false };
  for (let i = 0; i < PLAN.length - 1; i++) { const [t0, a] = PLAN[i], [t1, b] = PLAN[i + 1];
    if (t < t1) { const p0 = BP(a), p1 = BP(b); if (a === b) return { ...p0, air: 0, moving: false };
      const dur = Math.min(t1 - t0, 0.42), k = cl((t - (t1 - dur)) / dur), e = sm(k);
      if (k <= 0) return { ...p0, air: 0, moving: false };
      return { x: lerp(p0.x, p1.x, e), z: lerp(p0.z, p1.z, e), y: lerp(p0.y, p1.y, e) + Math.sin(PI * k) * 0.42, air: Math.sin(PI * k), moving: true }; } }
  return { ...BP(PLAN[PLAN.length - 1][1]), air: 0, moving: false };
}
export function TL(t) {
  const st = { area: 'hall3', du: { x: 0, z: 0, head: 0, s: {} }, bm: { x: -60, z: 36, head: E_, vis: false, s: {} }, pfiff: 0, flick: 1, door: 0, peek: null, newDoor: 0, doorGone: true };
  const du = st.du;
  const setDu = (o, s = {}) => { Object.assign(du, { x: o.x, z: o.z, head: o.head, y: o.y || 0 }); du.s = { walk: o.walk, phase: o.phase, ...s }; };
  // Tür: offen (wie Ende Teil 1) → knallt zu
  st.door = t < EV.knallst ? 0.88 : 0.88 * (1 - Math.pow(cl((t - EV.knallst - 0.2) / (EV.zu - EV.knallst - 0.15)), 2.4));
  if (t < EV.knallst + 0.35) { st.area = 'room2'; setDu({ x: -19.85, z: 108.3, head: S_ }, { expr: 'panic', arms: 'reach' }); st.peek = { vis: true, x: PEEK.x, z: PEEK.z, s: { hands: 1, rise: 1, look: 0.5 } }; }
  else if (t < EV.steg - 0.1) { st.area = t < EV.hinter1 ? 'room2' : 'hall3';
    const k = kf(t, [[EV.knallst + 0.35, -19.85, 108.3, S_], [EV.zu, -19.9, 108.95, S_], [EV.hinter1 + 0.1, -19.9, 108.95, S_], [EV.hinter1 + 0.55, -19.9, 108.95, N_], [EV.nur, -19.9, 109.0, N_], [EV.steg - 0.1, -20.05, 109.9, N_]]);
    setDu(k, { expr: t < EV.keine ? 'scared' : 'worried', arms: t < EV.zu ? 'reach' : null, shake: t > EV.zu && t < EV.zu + 0.35, look: t > EV.nur && t < EV.steg ? Math.sin((t - EV.nur) * 2) * 0.8 : 0 }); }
  else { // Startblöcke
    const h = hopAt(t); const freeze = t >= EV.pfiff && t < EV.weg + 0.1; const tipping = t >= EV.kippt0 + 0.5 && t < EV.schaffst + 0.2;
    const tipK = tipping ? sm((t - EV.kippt0 - 0.5) / 0.6) : 0;
    setDu({ x: h.x, z: h.z, y: h.y + (tipping ? -0.06 * tipK : 0), head: N_, walk: h.moving ? 0.35 : 0, phase: h.air * 2 }, { expr: freeze ? 'panic' : t > EV.platschen ? 'panic' : t > EV.dann && t < EV.springst + 0.4 ? 'worried' : 'scared', arms: freeze ? 'freeze' : h.air > 0.2 ? 'up' : tipping ? 'up' : null, shake: freeze || tipping, crouch: t > EV.zettel - 0.2 && t < EV.das + 1.2 ? 0.5 : 0 });
    if (t > EV.amEnde) { // Landung bei den Rutschen
      const k = kf(t, [[PLAN[PLAN.length - 1][0] + 0.1, -20, 148.5, N_], [EV.zwei, -20, 149.3, N_], [EV.hinter2 + 0.2, -20, 149.3, N_], [EV.hinter2 + 0.6, -20, 149.3, S_], [EV.q - 0.15, -20, 149.3, S_], [EV.q + 0.35, -20, 149.3, S_], [EV.end, -20, 149.3, S_]]);
      if (t > PLAN[PLAN.length - 1][0] + 0.1) setDu(k, { expr: t > EV.hinter2 ? 'panic' : 'worried', look: t > EV.zwei && t < EV.hinter2 ? (t < EV.rechte ? 0.9 : -0.9) : 0, shake: t > EV.platschen });
    }
    st.pfiff = t >= EV.pfiff && t < EV.weg + 0.2 ? 1 : 0;
    // kippender Block
    if (t >= EV.kippt0 + 0.5) { st.tipI = BLK.tip; st.tip = 0.55 * sm((t - EV.kippt0 - 0.5) / 0.7) + 1.0 * sm((t - EV.schaffst - 0.15) / 0.5); st.tipDrop = 2.2 * sm((t - EV.schaffst - 0.1) / 0.9); }
    // Bademeister unter Wasser: gleitet heran, bleibt direkt neben deinem Pfosten stehen und schaut zu dir hoch
    const f = blockPos(BLK.freeze);
    if (t > EV.unter2 - 0.4 && t < EV.weg + 0.6) {
      const u = cl((t - (EV.unter2 - 0.4)) / (EV.direkt - (EV.unter2 - 0.4))), u2 = cl((t - EV.dann) / (EV.weg + 0.6 - EV.dann));
      const x = lerp(f.x + 5.5, f.x + 0.75, sm(u)) + 4 * u2 * u2, z = f.z - 0.55 + 0.15 * Math.sin(t * 0.9);
      const H = 3.4 * 0.85, eyeY = -0.55 + 0.25 * sm((t - EV.direkt) / 0.8) - 0.6 * u2;   // kommt beim Hochschauen näher an die Oberfläche
      st.uw = { x, z, y: eyeY - 0.83 * H + 0.04 * Math.sin(t * 2.1), o: 0.62 * sm((t - EV.unter2 + 0.4) / 0.9) * (1 - u2), lean: 0.12 * Math.sin(t * 0.8), look: 0 }; }
    // Platschen + Kopf im Wasser hinten
    const R = []; const sp = (t0, x, z) => { const u = t - t0; if (u > 0 && u < 1.6) R.push({ x, z, s: 0.3 + u * 1.8, o: 0.75 * (1 - u / 1.6) }); };
    sp(EV.schaffst + 0.75, blockPos(BLK.tip).x, blockPos(BLK.tip).z); sp(EV.schaffst + 0.95, blockPos(BLK.tip).x + 0.3, blockPos(BLK.tip).z + 0.4);
    sp(EV.platschen - 0.05, -17.3, 140.5); sp(EV.platschen + 0.25, -16.8, 141.4); sp(EV.platschen + 0.6, -17.8, 141.0); sp(EV.kommt + 0.1, -17.2, 142.6);
    st.ripples = R;
    if (t > EV.platschen + 0.2) { const u = cl((t - EV.platschen - 0.2) / (EV.end - EV.platschen)); st.peek = { vis: true, x: lerp(-17.3, -17.2, u), z: lerp(140.8, 144.2, u), s: { hands: 0, rise: 0.85 * sm((t - EV.platschen - 0.2) / 0.8), look: 0 } }; }
  }
  if (t >= EV.das && t < EV.pfiff) du.vis = false; // Zettel aus deiner Sicht
  return st;
}

// ---------------- Kamera ----------------
const S = [];
const shot = (t0, t1, name, fn) => S.push([t0, t1, name, fn]);
const B = (i) => blockPos(i);
shot(0, RL.push1, 'Roulette', () => ({ roulette: true }));
shot(EV.start, EV.beob, 'Augen am Beckenrand', (k) => ({ pos: L3([-17.75, 0.52, 105.85], [-17.68, 0.5, 105.7], sm(k)), tgt: [PEEK.x, 0.26, PEEK.z], fov: 42, area: 'room2' }));
shot(EV.beob, EV.knallst, 'Seine Sicht', (k) => ({ pos: [PEEK.x - 0.05, 0.32, PEEK.z + 0.05], tgt: [-19.85, 1.3, 108.3], fov: L3([40], [34], sm(k))[0], area: 'room2', hidePeek: true }));
shot(EV.knallst, EV.zu + 0.05, 'Tür knallt zu', (k) => ({ pos: L3([-20.9, 1.5, 104.5], [-20.85, 1.5, 104.8], sm(k)), tgt: [-19.9, 1.35, 108.3], fov: 46, area: 'room2', hidePeek: true }));
shot(EV.zu + 0.05, EV.hinter1, 'Zu', (k, t) => ({ pos: [-19.3, 0.55, 104.7], tgt: [-20, 1.5, 108], fov: 50, area: 'room2', shake: t < EV.zu + 0.35 ? 0.05 : 0 }));
shot(EV.hinter1, EV.keine, 'Hinter der Tür', (k) => ({ pos: L3([-21.6, 1.6, 111.4], [-21.4, 1.6, 111.2], sm(k)), tgt: [-19.95, 1.2, 108.95], fov: 46, area: 'hall3' }));
shot(EV.keine, EV.nur, 'Keine Treppe (über die Schulter)', (k) => ({ pos: L3([-19.55, 1.95, 108.4], [-19.6, 2.0, 108.55], sm(k)), tgt: [-20.2, 0.9, 126], fov: 62, area: 'hall3' }));
shot(EV.nur, EV.und, 'Noch mehr Becken', (k) => ({ pos: L3([-20.6, 6.2, 109.0], [-20.4, 6.0, 109.6], sm(k)), tgt: [-20, 0, 134], fov: 60, area: 'hall3' }));
shot(EV.und, EV.ueberall, 'Rutschen', (k) => ({ pos: L3([-15.2, 3.0, 115.0], [-15.0, 3.3, 115.6], sm(k)), tgt: [-9.8, 3.4, 124], fov: 52, area: 'hall3' }));
shot(EV.ueberall, EV.steg, 'Überall Rutschen', (k) => ({ pos: [-20.2, 0.8, 111.6], tgt: L3([-24, 4.2, 136], [-16, 5.4, 140], sm(k)), fov: 64, area: 'hall3' }));
shot(EV.steg, EV.unter1, 'Steg aus Startblöcken', (k, t, st) => ({ pos: [st.du.x + 0.4, 4.0, st.du.z - 4.2], tgt: [-20, 0.3, st.du.z + 4], fov: 54, area: 'hall3' }));
shot(EV.unter1, EV.tiefes, 'Unter dir', (k, t, st) => ({ pos: [-24.6, 0.45, st.du.z + 1.6], tgt: [st.du.x, 0.9, st.du.z], fov: 50, area: 'hall3' }));
shot(EV.tiefes, EV.auf, 'Tiefes dunkles Wasser (runter)', (k, t, st) => ({ pos: [st.du.x + 2.3, 3.8, st.du.z + 0.2], tgt: [st.du.x - 0.8, -2.5, st.du.z + 0.9], fov: 56, area: 'hall3' }));
shot(EV.auf, EV.das, 'Zettel auf dem Block', (k, t, st) => ({ pos: L3([B(BLK.note).x - 2.8, 2.5, B(BLK.note).z - 2.6], [B(BLK.note).x - 2.5, 2.3, B(BLK.note).z - 2.3], sm(k)), tgt: [B(BLK.note).x, 0.75, B(BLK.note).z], fov: 46, area: 'hall3' }));
shot(EV.das, EV.pfiff, 'Zettel (Blick runter)', (k) => ({ pos: L3([B(BLK.note).x + 0.15, 1.45, B(BLK.note).z - 0.55], [B(BLK.note).x + 0.1, 1.25, B(BLK.note).z - 0.45], sm(k)), tgt: [B(BLK.note).x + 0.05, 0.43, B(BLK.note).z + 0.04], fov: 44, area: 'hall3' }));
shot(EV.pfiff, EV.erstarrst, 'Pfiff: Gesicht', (k) => ({ pos: L3([B(BLK.freeze).x + 0.3, 1.5, B(BLK.freeze).z + 3.8], [B(BLK.freeze).x + 0.25, 1.45, B(BLK.freeze).z + 3.3], 1 - Math.pow(1 - cl(k * 3), 3)), tgt: [B(BLK.freeze).x, 1.2, B(BLK.freeze).z], fov: 46, shake: 0.012, area: 'hall3' }));
shot(EV.erstarrst, EV.unter2, 'Allein in der Halle', (k) => ({ pos: L3([-31.6, 2.4, 122.5], [-31.4, 2.5, 122.9], sm(k)), tgt: [B(BLK.freeze).x, 0.8, B(BLK.freeze).z], fov: 46, area: 'hall3' }));
shot(EV.unter2, EV.ganz, 'Schatten kommt (schräg oben)', (k) => ({ pos: [B(BLK.freeze).x - 2.8, 4.6, B(BLK.freeze).z - 3.6], tgt: [B(BLK.freeze).x + 1.8, -0.6, B(BLK.freeze).z], fov: 54, area: 'hall3' }));
shot(EV.ganz, EV.direkt, 'Ganz langsam (schräg aufs Wasser)', (k) => ({ pos: L3([B(BLK.freeze).x + 3.2, 1.9, B(BLK.freeze).z - 2.9], [B(BLK.freeze).x + 3.0, 1.8, B(BLK.freeze).z - 2.7], sm(k)), tgt: [B(BLK.freeze).x + 1.0, -1.1, B(BLK.freeze).z - 0.3], fov: 50, area: 'hall3' }));
shot(EV.direkt, EV.dann, 'Direkt unter deinen Füßen', (k) => ({ pos: L3([B(BLK.freeze).x + 2.6, 3.6, B(BLK.freeze).z - 2.6], [B(BLK.freeze).x + 2.4, 3.4, B(BLK.freeze).z - 2.4], sm(k)), tgt: [B(BLK.freeze).x, -0.2, B(BLK.freeze).z + 0.2], fov: 50, area: 'hall3' }));
shot(EV.dann, EV.springst, 'Er ist weg', (k) => ({ pos: [B(BLK.freeze).x - 0.6, 1.5, B(BLK.freeze).z + 3.4], tgt: [B(BLK.freeze).x, 1.15, B(BLK.freeze).z], fov: 46, area: 'hall3' }));
shot(EV.springst, EV.kippt0, 'Springen (seitlich)', (k, t, st) => ({ pos: [st.du.x - 4.8, 1.7, st.du.z - 1.2], tgt: [st.du.x, 1.0, st.du.z], fov: 52, area: 'hall3' }));
shot(EV.kippt0, EV.schaffst, 'Block kippt', (k) => ({ pos: [B(BLK.tip).x + 2.6, 0.75, B(BLK.tip).z - 1.4], tgt: [B(BLK.tip).x, 0.7, B(BLK.tip).z + 0.2], fov: 50, area: 'hall3', shake: 0.008 }));
shot(EV.schaffst, EV.amEnde, 'Gerade so (von hinten)', (k, t, st) => ({ pos: [st.du.x + 0.9, 3.0, st.du.z - 5.0], tgt: [st.du.x, 0.8, st.du.z + 3], fov: 52, area: 'hall3' }));
shot(EV.amEnde, EV.zwei, 'Ende der Halle', (k) => ({ pos: L3([-24.0, 2.5, 139.0], [-23.6, 2.4, 139.6], sm(k)), tgt: [-20, 1.2, 151], fov: 50, area: 'hall3' }));
shot(EV.zwei, EV.linke, 'Zwei Rutschen', (k) => ({ pos: L3([-23.4, 3.4, 144.6], [-23.0, 3.3, 145.2], sm(k)), tgt: [-20, 0.9, 151.2], fov: 54, area: 'hall3' }));
shot(EV.linke, EV.rechte, 'Links: trocken', (k) => ({ pos: L3([SL.left + 1.3, 3.1, 148.4], [SL.left + 1.15, 3.0, 148.7], sm(k)), tgt: [SL.left, 1.0, 152.0], fov: 46, area: 'hall3' }));
shot(EV.rechte, EV.hinter2, 'Rechts: Wasser', (k) => ({ pos: L3([SL.right - 1.3, 3.1, 148.4], [SL.right - 1.15, 3.0, 148.7], sm(k)), tgt: [SL.right, 1.0, 152.0], fov: 46, area: 'hall3' }));
shot(EV.hinter2, EV.kommt, 'Hinter dir: Platschen', (k) => ({ pos: [-21.9, 2.9, 152.3], tgt: [-17.8, 0.0, 141.5], fov: 52, area: 'hall3' }));
shot(EV.kommt, EV.q, 'Er kommt', (k) => ({ pos: L3([-16.3, 0.5, 147.7], [-16.4, 0.48, 147.5], sm(k)), tgt: [-17.2, 0.2, 143.4], fov: 42, area: 'hall3' }));
shot(EV.q, DUR + 1, 'Frage: du vor den zwei Rutschen', (k) => ({ pos: L3([-20, 2.4, 144.6], [-20, 2.35, 145.0], sm(k)), tgt: [-20, 1.0, 151.0], fov: 54, area: 'hall3', hidePeek: true }));
export const SHOTS = S;

// ---------------- Untertitel (1 Wort) ----------------
const R = '#ff3b30', G = '#3fe07a', Y = '#ffd23f';
const DISP = { 'siebenunddreißig': '37', 'Backrooms-Roulette': 'BACKROOMS-ROULETTE' };
const COL = { '37': Y, Bademeister: R, Tür: Y, Treppe: R, Becken: Y, Rutschen: Y, Startblöcken: Y, Startblock: Y, tiefes: R, dunkles: R, Wasser: R, Zettel: Y, Pfiff: R, erstarrst: R, Schatten: R, Füßen: R, weg: R, kippt: R, zwei: Y, linke: G, trocken: G, rechten: R, fließt: R, Platschen: R, kommt: R, trockene: G, Kommentare: Y };
export const CAPS = WORDS.map((x, i) => { const raw = x.w.replace(/[.,:?!]/g, ''); const d = DISP[raw] || raw.toUpperCase(); const nxt = WORDS[i + 1]; return { s: x.s, e: nxt ? Math.min(nxt.s, x.e + 0.3) : x.e + 0.4, t: d, c: COL[DISP[raw] || raw] || null }; });
