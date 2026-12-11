// 2D-Ebene: Roulette-Titel + Zeiger, HUD, Wort-Untertitel, Zettel, Frage, Vignette, Blitze.
import { EV, CAPS, wt, INTRO } from './timeline.js';
import { RL, pointerSquash } from './roulette.js';
import { drawNote } from './world.js';

export async function preloadFonts() { await Promise.all(['40px Anton', '40px MontX', '40px Mont8', '40px Hand'].map(f => document.fonts.load(f))); }
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const pop = (u) => u < 0 ? 0 : 1 - 0.45 * Math.exp(-9 * u) * Math.cos(24 * u);
// Untertitel-Pop nach Nils' Vorgabe: Start ~84 %, kaum Überschwinger, weich einblenden
const popSoft = (u) => u < 0 ? 0 : 1 - 0.16 * Math.exp(-13 * u) * Math.cos(17 * u);
const capA = (u) => Math.min(1, Math.max(0, u / 0.07));
const RED = '#ff3b30', YEL = '#ffd23f';

function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function word(c, W, txt, col, y, size, sc = 1) {
  c.save(); c.font = `${size}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  let s2 = size; while (c.measureText(txt).width > W * 0.88 && s2 > 20) { s2 -= 2; c.font = `${s2}px Anton`; }
  c.translate(W / 2, y); c.scale(sc, sc);
  c.lineWidth = s2 * 0.17; c.strokeStyle = '#000'; c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = s2 * 0.18; c.shadowOffsetY = s2 * 0.05; c.strokeText(txt, 0, 0);
  c.shadowColor = 'transparent'; c.fillStyle = col || '#fff'; c.fillText(txt, 0, 0); c.restore();
}
function pill(c, W, y, text, opt = {}) {
  c.save(); const s = W / 540; c.font = `${opt.size || 15 * s}px Mont8`; const tw = c.measureText(text).width, ph = (opt.size || 15 * s) * 1.9, pw = tw + 30 * s;
  rr(c, W / 2 - pw / 2, y, pw, ph, ph / 2); c.fillStyle = opt.bg || 'rgba(10,12,14,0.72)'; c.fill(); c.lineWidth = 2 * s; c.strokeStyle = opt.border || 'rgba(232,197,71,0.9)'; c.stroke();
  c.fillStyle = opt.color || '#f3d36a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, y + ph / 2 + 1 * s); c.restore(); return ph;
}

export function drawOverlay(c, W, H, t, st, cam) {
  const s = W / 540, area = st.area;
  // Vignette (dezent)
  if (area !== 'roulette') { const vg = c.createRadialGradient(W / 2, H * 0.48, H * 0.25, W / 2, H * 0.5, H * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, area === 'normal' ? 'rgba(20,10,0,0.25)' : 'rgba(0,6,8,0.6)'); c.fillStyle = vg; c.fillRect(0, 0, W, H); }

  // ---------- Roulette ----------
  if (t < RL.push1) {
    const a = 1 - sm((t - RL.push0) / 0.3);
    c.save(); c.globalAlpha = 1 - sm((t - RL.zoom0) / 0.3); c.textBaseline = 'alphabetic';
    let fsz = 44 * s; c.font = `${fsz}px MontX`; const t1 = 'BACKROOMS ', t2 = 'ROULETTE'; while (c.measureText(t1 + t2).width > W * 0.9) { fsz -= 1; c.font = `${fsz}px MontX`; } const w1 = c.measureText(t1).width, w2 = c.measureText(t2).width; const x0 = W / 2 - (w1 + w2) / 2;
    c.shadowColor = 'rgba(0,0,0,0.8)'; c.shadowBlur = 14 * s; c.textAlign = 'left'; c.fillStyle = '#fff'; c.fillText(t1, x0, 96 * s); c.fillStyle = RED; c.shadowColor = 'rgba(255,40,30,0.55)'; c.shadowBlur = 22 * s; c.fillText(t2, x0 + w1, 96 * s);
    c.restore();
    // Zeiger: steht fest in der Mitte; bei jedem Level ziehen sich beide Enden kurz zusammen und federn zurück
    const pz = 1 - sm((t - RL.sel) / 0.25);
    if (pz > 0) {
      const q = pointerSquash(t), px = W / 2, top0 = 0.165 * H, bot0 = 0.86 * H, mid = (top0 + bot0) / 2, half = (bot0 - top0) / 2 * (1 - 0.07 * q);
      const top = mid - half, bot = mid + half;
      c.save(); c.globalAlpha = pz * a; c.shadowColor = 'rgba(255,210,63,0.9)'; c.shadowBlur = (14 + 10 * q) * s; c.fillStyle = YEL;
      const lw = (3.2 + 1.6 * q) * s; c.fillRect(px - lw / 2, top, lw, bot - top);
      c.beginPath(); c.moveTo(px - 13 * s, top - 14 * s); c.lineTo(px + 13 * s, top - 14 * s); c.lineTo(px, top + 8 * s); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(px - 13 * s, bot + 14 * s); c.lineTo(px + 13 * s, bot + 14 * s); c.lineTo(px, bot - 8 * s); c.closePath(); c.fill(); c.restore();
    }
    // Texte: Frage → Level → Entität
    const fi = (w, n = 1) => { let k = 0; for (const x of INTRO) if (x.w.replace(/[.,:?!]/g, '') === w && ++k === n) return x.s; return 99; };
    const tDu = fi('Du'), tLv = fi('Level'), tMit = fi('Mit'), tDer = fi('der', 2);
    const iq = INTRO.filter(x => x.s < tDu);
    if (iq.length && t >= iq[0].s && t < tLv) { let i = 0; for (let k = 0; k < INTRO.length; k++) if (INTRO[k].s < tLv && t >= INTRO[k].s) i = k; const x = INTRO[i], u = t - x.s;
      c.save(); c.globalAlpha = capA(u); word(c, W, x.w.replace('?!', '?').replace('!', '').toUpperCase(), /überleben|Backrooms/.test(x.w) ? YEL : '#fff', H * 0.74, 64 * s, popSoft(u)); c.restore(); }
    if (t >= tLv && t < tMit) word(c, W, 'LEVEL 37', YEL, H * 0.74, 84 * s, pop(t - tLv));
    if (t >= tMit && t < RL.push0 + 0.25) {
      const u1 = t - tMit, u2 = t - tDer; const fo = 1 - sm((t - RL.push0) / 0.25);
      c.save(); c.globalAlpha = fo * capA(u1); word(c, W, 'DIE ENTITÄT:', '#fff', H * 0.315, 40 * s, popSoft(u1)); c.restore(); if (u2 > 0) { c.save(); c.globalAlpha = fo; word(c, W, 'DER BADEMEISTER', RED, H * 0.375, 62 * s, pop(u2)); c.restore(); }
    }
  }
  // Blitze
  const fl = (t0, d) => cl(1 - Math.abs(t - t0) / d);
  const flash = fl(RL.push1 - 0.05, 0.3) + fl(EV.weg - 0.1, 0.12) * 0.9 + fl(RL.sel + 0.02, 0.14) * 0.55 + fl(RL.rise1, 0.1) * 0.18 + fl(EV.zu, 0.08) * 0.25;
  if (t > RL.sel && t < RL.sel + 0.5) { const u = (t - RL.sel) / 0.5; c.save(); c.globalAlpha = 0.5 * (1 - u); c.strokeStyle = RED; c.lineWidth = 26 * s * (1 - u); const r = W * (0.2 + 0.9 * u); c.beginPath(); c.arc(W / 2, H * 0.47, r, 0, 7); c.stroke(); c.restore(); }
  if (flash > 0) { c.fillStyle = `rgba(255,255,255,${cl(flash)})`; c.fillRect(0, 0, W, H); }
  if (t > EV.weg - 0.12 && t < EV.weg + 0.12) { const img = c.getImageData(0, 0, W, H); for (let i = 0; i < 8; i++) { const y = Math.floor((Math.sin(i * 91 + t * 300) * 0.5 + 0.5) * H), h = 6 + i * 4; c.putImageData(img, (i % 2 ? 1 : -1) * 18 * s, 0, 0, y, W, h); } }

  // ---------- HUD ----------
  if (t >= RL.push1) {
    let y = 26 * s; y += pill(c, W, y, 'BACKROOMS ROULETTE  ·  LEVEL 37') + 8 * s;
    if (st.pfiff && t < EV.q) { const on = Math.floor(t * 4) % 2 === 0; pill(c, W, y, (on ? '●  ' : '    ') + 'PFIFF  ·  NICHT BEWEGEN', { bg: 'rgba(120,10,8,0.78)', border: 'rgba(255,80,60,0.95)', color: '#fff', size: 14 * s }); }
  }

  // ---------- Zettel (Regeln) ----------
  const n0 = wt('Regel', 1) - 0.1, n1 = EV.weiter - 0.05;
  if (t >= n0 && t < n1) {
    const u = sm((t - n0) / 0.4), o = sm((t - (n1 - 0.3)) / 0.3);
    c.fillStyle = `rgba(0,8,10,${0.55 * u * (1 - o)})`; c.fillRect(0, 0, W, H);
    const cw = W * 0.8, ch = H * 0.46; c.save(); c.translate(W / 2, H * 0.4 + (1 - u) * H * 0.7 + o * H * 0.7); c.rotate(-0.03);
    c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 30 * s; c.shadowOffsetY = 10 * s; c.fillStyle = '#efe9d8'; c.fillRect(-cw / 2, -ch / 2, cw, ch); c.shadowColor = 'transparent';
    c.translate(-cw / 2, -ch / 2); drawNote(c, cw, ch, false);
    const ink = '#1d2f5e', fs = 30 * s;
    const line = (txt, x, yy, sz, t0, col = ink) => { const r = cl((t - t0) / 0.35); if (r <= 0) return; c.save(); c.globalAlpha = r; c.font = `${sz}px Hand`; c.fillStyle = col; c.fillText(txt, x, yy); c.restore(); };
    const ul = (x0, x1, yy, t0) => { const r = cl((t - t0) / 0.3); if (r <= 0) return; c.beginPath(); c.moveTo(x0, yy); c.quadraticCurveTo((x0 + x1) / 2, yy + 5 * s, x0 + (x1 - x0) * r, yy - 2 * s); c.lineWidth = 3.5 * s; c.strokeStyle = '#b3191b'; c.stroke(); };
    c.textBaseline = 'alphabetic'; c.font = `${fs * 1.2}px Hand`; c.fillStyle = ink; c.fillText('BADEORDNUNG', cw * 0.17, ch * 0.13);
    line('1. Hörst du einen Pfiff:', cw * 0.17, ch * 0.29, fs * 1.15, wt('Hörst')); line('ERSTARRE.', cw * 0.24, ch * 0.41, fs * 1.55, wt('erstarre'), '#b3191b'); ul(cw * 0.23, cw * 0.62, ch * 0.43, wt('erstarre') + 0.3);
    line('Beweg dich nicht, bis er aufhört.', cw * 0.17, ch * 0.51, fs * 0.98, wt('Beweg'));
    line('2. Geh NIEMALS ins', cw * 0.17, ch * 0.67, fs * 1.15, wt('Geh')); line('tiefe Wasser.', cw * 0.24, ch * 0.79, fs * 1.55, wt('tiefe'), '#b3191b'); ul(cw * 0.23, cw * 0.72, ch * 0.81, wt('Wasser') + 0.2);
    line('Egal, wer dich ruft.', cw * 0.17, ch * 0.92, fs * 1.15, wt('Egal'));
    c.restore();
  }

  // ---------- Untertitel: ein Wort, dezenter Pop ----------
  const capY = (t >= n0 && t < n1) ? H * 0.8 : t >= EV.q ? H * 0.6 : H * 0.72;
  for (const w of CAPS) if (t >= w.s && t < w.e) { c.save(); c.globalAlpha = capA(t - w.s); word(c, W, w.t, w.c, capY, 66 * s, popSoft(t - w.s)); c.restore(); break; }

  // ---------- Frage ----------
  if (t >= EV.q) {
    const u = t - EV.q; c.fillStyle = `rgba(0,6,8,${0.3 * sm(u / 0.5)})`; c.fillRect(0, 0, W, H);
    word(c, W, 'WAS MACHST DU?', null, H * 0.135, 58 * s, pop(u));
    const opts = [['A', 'TÜR ZUMACHEN', '#3fe07a', EV.q + 0.25], ['B', 'STEHEN BLEIBEN', '#ffd23f', EV.oder]];
    opts.forEach(([l, txt, col, t0], i) => {
      const p = pop(t - t0); if (p <= 0) return; const bw = W * 0.7, bh = 52 * s, bx = W / 2 - bw / 2, by = H * 0.18 + i * (bh + 10 * s);
      c.save(); c.translate(W / 2, by + bh / 2); c.scale(p, p); c.translate(-W / 2, -(by + bh / 2));
      rr(c, bx, by, bw, bh, 16 * s); c.fillStyle = 'rgba(8,12,14,0.84)'; c.fill(); c.lineWidth = 3 * s; c.strokeStyle = col; c.stroke();
      rr(c, bx + 10 * s, by + 10 * s, bh - 20 * s, bh - 20 * s, 10 * s); c.fillStyle = col; c.fill();
      c.font = `${30 * s}px Anton`; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillStyle = '#0b0c0e'; c.fillText(l, bx + 10 * s + (bh - 20 * s) / 2, by + bh / 2 + 1 * s);
      c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = `${28 * s}px Anton`; c.fillText(txt, bx + bh + 8 * s, by + bh / 2 + 1 * s); c.restore();
    });
    const p3 = pop(t - wt('Schreib')); if (p3 > 0) { c.save(); c.globalAlpha = cl((t - wt('Schreib')) / 0.2); word(c, W, 'DENK AN DIE REGELN!', YEL, H * 0.325, 28 * s, p3); c.restore(); }
  }
}
