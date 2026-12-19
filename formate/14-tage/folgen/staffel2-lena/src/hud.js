// 2D-Ebene über dem 3D-Bild: HUD, Untertitel, Pfeil-Labels, Chat, Ticket, Polaroid, Abstimmungskarte, Fix-Stempel, Kommentar.
// Alle Maße in 1080er-Pixeln, skaliert auf die echte Breite (s = W / 1080).
export const COL = { gelb: '#ffd43b', rot: '#ff4d4d', gruen: '#3ddc84', lila: '#a98bff', weiss: '#ffffff', blau: '#5ab0ff', pink: '#ff8ac8' };
const F = (w, px) => `${w} ${px}px Poppins, "Noto Color Emoji", sans-serif`;
const EMO = (px) => `${px}px "Noto Color Emoji"`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
const back = k => { k = clamp(k, 0, 1); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };

function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
function panel(x, X, Y, w, h, r = 22, fill = 'rgba(14,16,24,0.78)', stroke = 'rgba(255,255,255,0.14)') { x.save(); x.shadowColor = 'rgba(0,0,0,0.45)'; x.shadowBlur = 18; x.shadowOffsetY = 6; rr(x, X, Y, w, h, r); x.fillStyle = fill; x.fill(); x.restore(); if (stroke) { rr(x, X, Y, w, h, r); x.strokeStyle = stroke; x.lineWidth = 2; x.stroke(); } }
function txt(x, t, X, Y, o = {}) { x.save(); x.font = F(o.w ?? 'bold', o.px ?? 40); x.textAlign = o.align ?? 'left'; x.textBaseline = o.base ?? 'alphabetic'; if (o.stroke) { x.lineJoin = 'round'; x.lineWidth = o.stroke; x.strokeStyle = o.strokeCol ?? '#000'; x.strokeText(t, X, Y); } x.fillStyle = o.col ?? '#fff'; x.fillText(t, X, Y); x.restore(); }
function emo(x, e, X, Y, px) { x.save(); x.font = EMO(px); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, X, Y); x.restore(); }

// Leas Avatar: rosa Kreis mit Katzenohren
export function leaAvatar(x, X, Y, R) { x.save(); x.fillStyle = '#ff8ac8'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(X + s * R * 0.85, Y - R * 0.2); x.lineTo(X + s * R * 0.75, Y - R * 1.25); x.lineTo(X + s * R * 0.15, Y - R * 0.8); x.fill(); }
  x.beginPath(); x.arc(X, Y, R, 0, Math.PI * 2); x.fill(); x.fillStyle = '#5a2a1a'; x.beginPath(); x.arc(X, Y - R * 0.15, R * 0.78, Math.PI * 1.05, Math.PI * 1.95); x.fill();
  x.fillStyle = '#ffe0cc'; x.beginPath(); x.arc(X, Y + R * 0.12, R * 0.6, 0, Math.PI * 2); x.fill(); x.fillStyle = '#2a1a1a'; for (const s of [-1, 1]) { x.beginPath(); x.arc(X + s * R * 0.22, Y + R * 0.08, R * 0.08, 0, 7); x.fill(); } x.strokeStyle = '#c0506a'; x.lineWidth = R * 0.07; x.beginPath(); x.arc(X, Y + R * 0.25, R * 0.15, 0.2, Math.PI - 0.2); x.stroke(); x.restore(); }

// ---------- HUD ----------
// h = { tag, von:14, tage, catfish (0–100), ringe: {hygiene,zimmer,haut,haare,fitness,style} 0–1, pop: {catfish: k, ring: name}, alarm: k }
export const RINGE = [['hygiene', '🚿', 'HYGIENE'], ['zimmer', '🛏️', 'ZIMMER'], ['haut', '🧴', 'HAUT'], ['haare', '💇', 'HAARE'], ['fitness', '💪', 'FITNESS'], ['style', '👕', 'STYLE']];
export function drawHUD(x, s, h) {
  x.save(); x.scale(s, s); const Y = 150;
  // Kalenderblatt
  const cx = 36, cw = 150, ch = 168; x.save(); x.translate(cx + cw / 2, Y + ch / 2); x.rotate(-0.04); x.translate(-cw / 2, -ch / 2);
  x.shadowColor = 'rgba(0,0,0,0.45)'; x.shadowBlur = 16; x.shadowOffsetY = 6; rr(x, 0, 0, cw, ch, 18); x.fillStyle = '#fbfaf5'; x.fill(); x.shadowColor = 'transparent';
  x.save(); rr(x, 0, 0, cw, ch, 18); x.clip(); x.fillStyle = '#e8403a'; x.fillRect(0, 0, cw, 46); x.restore(); for (const k of [0.3, 0.7]) { x.fillStyle = '#5a5a5a'; x.beginPath(); x.arc(cw * k, 4, 7, 0, 7); x.fill(); }
  txt(x, 'TAG', cw / 2, 34, { px: 28, align: 'center' }); txt(x, String(h.tag), cw / 2, 128, { px: 84, align: 'center', col: '#1d1d22' }); txt(x, `von ${h.von ?? 14}`, cw / 2, 156, { px: 22, w: 'bold', align: 'center', col: '#8a8a90' }); x.restore();
  // Zug-Route Wien → Daniel
  const rx = 206, rw = 452, rh = 168; panel(x, rx, Y, rw, rh);
  txt(x, h.tage > 0 ? 'LEA KOMMT IN' : 'LEA KOMMT', rx + 26, Y + 46, { px: 28, col: '#c9cbd6' }); txt(x, h.tage > 0 ? `${h.tage} ${h.tage === 1 ? 'TAG' : 'TAGEN'}` : 'HEUTE!', rx + rw - 24, Y + 48, { px: 40, align: 'right', col: COL.gelb });
  const ly = Y + 118, l0 = rx + 128, l1 = rx + rw - 92; x.strokeStyle = 'rgba(255,255,255,0.35)'; x.lineWidth = 6; x.setLineDash([14, 12]); x.beginPath(); x.moveTo(l0, ly); x.lineTo(l1, ly); x.stroke(); x.setLineDash([]);
  const prog = 1 - (h.tage ?? 14) / (h.von ?? 14); x.strokeStyle = COL.pink; x.lineWidth = 6; x.beginPath(); x.moveTo(l0, ly); x.lineTo(l0 + (l1 - l0) * prog, ly); x.stroke();
  txt(x, 'WIEN', rx + 24, ly + 10, { px: 24, col: '#fff' }); emo(x, '🏠', rx + rw - 46, ly, 40); emo(x, '🚆', l0 + (l1 - l0) * prog, ly - 4, 46);
  // Catfish-O-Meter
  const mx = 680, mw = 364; panel(x, mx, Y, mw, rh);
  const cf = clamp(h.catfish ?? 100, 0, 100); const pop = h.pop?.catfish ?? 0; const alarm = h.alarm ?? 0; const blink = alarm > 0 && Math.sin(alarm * 40) > 0;
  emo(x, '🐟', mx + 42, Y + 40, 38); txt(x, 'CATFISH', mx + 72, Y + 52, { px: 32, col: '#fff' });
  const cfCol = cf > 66 ? COL.rot : cf > 33 ? COL.gelb : COL.gruen; x.save(); x.translate(mx + mw - 26, Y + 52); const sc = 1 + 0.18 * Math.sin(clamp(pop, 0, 1) * Math.PI) + (blink ? 0.06 : 0); x.scale(sc, sc); txt(x, `${Math.round(cf)}%`, 0, 0, { px: 42, align: 'right', col: blink ? '#fff' : cfCol }); x.restore();
  const bx = mx + 26, bw = mw - 52, by = Y + 92, bh = 40; rr(x, bx, by, bw, bh, 20); x.fillStyle = 'rgba(255,255,255,0.1)'; x.fill();
  const g = x.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, COL.gruen); g.addColorStop(0.5, COL.gelb); g.addColorStop(1, COL.rot);
  x.save(); rr(x, bx, by, bw, bh, 20); x.clip(); x.fillStyle = g; x.fillRect(bx, by, bw * cf / 100, bh); if (blink) { x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(bx, by, bw, bh); } x.restore();
  leaAvatar(x, bx + Math.max(26, bw * cf / 100 - 4), by + bh / 2 + 2, 26);
  // Ringe
  const ry = Y + rh + 22, rs = 1008 / 6; RINGE.forEach(([k, e, name], i) => { const v = clamp(h.ringe?.[k] ?? 0, 0, 1); const X = 36 + i * rs + rs / 2 - 8, R = 38; const hot = h.pop?.ring === k ? h.pop.k ?? 0 : 0; x.save(); x.translate(X, ry + R); const sc2 = 1 + 0.3 * Math.sin(clamp(hot, 0, 1) * Math.PI); x.scale(sc2, sc2);
    x.shadowColor = 'rgba(0,0,0,0.4)'; x.shadowBlur = 10; x.beginPath(); x.arc(0, 0, R, 0, 7); x.fillStyle = 'rgba(14,16,24,0.8)'; x.fill(); x.shadowColor = 'transparent';
    x.lineWidth = 8; x.strokeStyle = 'rgba(255,255,255,0.15)'; x.beginPath(); x.arc(0, 0, R - 4, 0, 7); x.stroke();
    if (v > 0) { x.strokeStyle = v >= 1 ? COL.gruen : COL.gelb; x.lineCap = 'round'; x.beginPath(); x.arc(0, 0, R - 4, -Math.PI / 2, -Math.PI / 2 + v * Math.PI * 2); x.stroke(); }
    if (hot > 0) { x.strokeStyle = `rgba(61,220,132,${1 - hot})`; x.lineWidth = 6; x.beginPath(); x.arc(0, 0, R + 10 + hot * 20, 0, 7); x.stroke(); }
    emo(x, e, 0, 2, 36); x.restore(); txt(x, name, X, ry + R * 2 + 26, { px: 19, align: 'center', col: '#fff', stroke: 5, strokeCol: 'rgba(0,0,0,0.7)' }); });
  x.restore();
}

// ---------- Untertitel ----------
// words: [['falsch.', 0], ['das', 0], ['ist', 0], ['daniel.', 'gelb']], k = Pop-Fortschritt 0–1 (Wort erscheint)
export function caption(x, s, W, H, words, k = 1, y = 0.6) {
  x.save(); const px = 92 * s; x.font = F('bold', px); const sp = px * 0.28; const ws = words.map(([w]) => x.measureText(w).width); const tw = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  const fit = Math.min(1, W * 0.88 / tw); const sc = (0.82 + 0.18 * back(k * 1.6)) * fit; x.translate(W / 2, H * y); x.scale(sc, sc); let X = -tw / 2;
  words.forEach(([w, c], i) => { x.lineJoin = 'round'; x.lineWidth = px * 0.2; x.strokeStyle = '#000'; x.textBaseline = 'middle'; x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 0; x.shadowOffsetY = px * 0.08; x.strokeText(w, X, 0); x.shadowColor = 'transparent'; x.fillStyle = c ? COL[c] : '#fff'; x.fillText(w, X, 0); X += ws[i] + sp; });
  x.restore();
}

// ---------- Pfeil-Label an einem 3D-Punkt ----------
// p = [sx, sy] Bildschirmpunkt des Ziels, at = [lx, ly] Position der Box (1080er-Pixel), k = Einblend-Fortschritt
export function arrowLabel(x, s, text, p, at, k = 1) {
  if (!p) return; const a = ease(k); if (a <= 0) return; x.save(); x.globalAlpha = Math.min(1, a * 1.5); const px = 34 * s; x.font = F('bold', px); const w = x.measureText(text).width + 40 * s, h = 62 * s; const bx = at[0] * s - w / 2, by = at[1] * s - h / 2;
  const tx = p[0], ty = p[1]; const sx = clamp(tx, bx + 12 * s, bx + w - 12 * s), sy = ty > by + h ? by + h : ty < by ? by : by + h / 2;
  const ex = sx + (tx - sx) * a, ey = sy + (ty - sy) * a; x.strokeStyle = '#ffd43b'; x.lineWidth = 7 * s; x.lineCap = 'round'; x.shadowColor = 'rgba(0,0,0,0.6)'; x.shadowBlur = 6 * s; x.beginPath(); x.moveTo(sx, sy); x.lineTo(ex, ey); x.stroke();
  const ang = Math.atan2(ey - sy, ex - sx); x.fillStyle = '#ffd43b'; x.beginPath(); x.moveTo(ex, ey); x.lineTo(ex - Math.cos(ang - 0.45) * 26 * s, ey - Math.sin(ang - 0.45) * 26 * s); x.lineTo(ex - Math.cos(ang + 0.45) * 26 * s, ey - Math.sin(ang + 0.45) * 26 * s); x.fill();
  x.translate(bx + w / 2, by + h / 2); const sc = 0.7 + 0.3 * back(k * 1.4); x.scale(sc, sc); rr(x, -w / 2, -h / 2, w, h, 10 * s); x.fillStyle = '#111'; x.fill(); x.lineWidth = 4 * s; x.strokeStyle = '#ffd43b'; x.stroke(); x.shadowColor = 'transparent';
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 0, 2 * s); x.restore();
}

// ---------- Chat-Karte (frei erfundene Oberfläche) ----------
// msgs: [{ name, col, text, me }], k: 0–1 Einblenden, typing: true zeigt „schreibt …“
export function chatCard(x, s, W, H, msgs, k = 1, o = {}) {
  const a = ease(k); x.save(); x.scale(s, s); x.globalAlpha = a; const cw = 900, X = 90, Y = (o.y ?? 560) + (1 - a) * 80; const rowH = 128; const ch = 110 + msgs.length * rowH + (o.typing ? 60 : 0);
  panel(x, X, Y, cw, ch, 34, 'rgba(43,45,54,0.97)', 'rgba(255,255,255,0.08)'); rr(x, X, Y, cw, 86, [34, 34, 0, 0]); x.fillStyle = '#1f2028'; x.fill();
  leaAvatar(x, X + 56, Y + 46, 26); txt(x, 'lea 🐱', X + 100, Y + 58, { px: 36 }); x.fillStyle = COL.gruen; x.beginPath(); x.arc(X + 260, Y + 46, 9, 0, 7); x.fill(); txt(x, 'online', X + 276, Y + 56, { px: 26, w: 'bold', col: '#8e9099' });
  msgs.forEach((m, i) => { const y = Y + 110 + i * rowH; if (m.me) { x.fillStyle = '#5a8ad6'; x.beginPath(); x.arc(X + 56, y + 34, 26, 0, 7); x.fill(); txt(x, 'D', X + 56, y + 46, { px: 30, align: 'center' }); } else leaAvatar(x, X + 56, y + 34, 26);
    txt(x, m.name ?? (m.me ? 'dani' : 'lea 🐱'), X + 100, y + 22, { px: 30, col: m.me ? '#7ad0ff' : COL.pink }); txt(x, 'heute um 04:12', X + 100 + (m.me ? 90 : 120), y + 22, { px: 22, w: 'bold', col: '#6e7079' });
    const lines = wrap(x, m.text, 740, 38); lines.forEach((l, j) => txt(x, l, X + 100, y + 70 + j * 44, { px: 38, w: 'bold', col: '#eef0f4' })); });
  if (o.typing) { const y = Y + ch - 50; txt(x, (o.typingName ?? 'lea') + ' schreibt', X + 40, y, { px: 28, w: 'bold', col: '#a0a2ab' }); for (let i = 0; i < 3; i++) { x.fillStyle = '#a0a2ab'; x.beginPath(); x.arc(X + 245 + i * 22, y - 9, 6, 0, 7); x.fill(); } }
  x.restore();
}
function wrap(x, t, w, px) { x.font = F('bold', px); const out = []; let line = ''; for (const word of t.split(' ')) { const tst = line ? line + ' ' + word : word; if (x.measureText(tst).width > w && line) { out.push(line); line = word; } else line = tst; } out.push(line); return out; }

// ---------- Zugticket ----------
export function ticket(x, s, W, H, k = 1, o = {}) {
  const a = back(k * 1.3); x.save(); x.scale(s, s); x.translate(540, 900); x.rotate(-0.08 + (1 - ease(k)) * 0.6); x.scale(a, a); x.globalAlpha = Math.min(1, k * 3);
  const w = 900, h = 420; x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 30; x.shadowOffsetY = 12; rr(x, -w / 2, -h / 2, w, h, 26); x.fillStyle = '#fffdf6'; x.fill(); x.shadowColor = 'transparent';
  x.save(); rr(x, -w / 2, -h / 2, w, h, 26); x.clip(); x.fillStyle = '#c8102e'; x.fillRect(-w / 2, -h / 2, w, 86); x.fillStyle = '#f2efe6'; x.fillRect(w / 2 - 210, -h / 2 + 86, 210, h - 86); x.restore();
  txt(x, 'ZUGTICKET', -w / 2 + 34, -h / 2 + 58, { px: 40 }); txt(x, '1 ERWACHSENE · 2. KL', w / 2 - 30, -h / 2 + 56, { px: 24, align: 'right' });
  txt(x, 'VON', -w / 2 + 34, -h / 2 + 140, { px: 24, col: '#8a8a8a' }); txt(x, 'WIEN HBF', -w / 2 + 34, -h / 2 + 196, { px: 58, col: '#1d1d22' }); emo(x, '🚆', -w / 2 + 380, -h / 2 + 178, 56);
  txt(x, 'NACH', -w / 2 + 430, -h / 2 + 140, { px: 24, col: '#8a8a8a' }); txt(x, 'DANIEL ❤️', -w / 2 + 430, -h / 2 + 196, { px: 58, col: '#1d1d22' });
  x.strokeStyle = '#ddd'; x.lineWidth = 3; x.setLineDash([10, 10]); x.beginPath(); x.moveTo(-w / 2 + 30, -h / 2 + 236); x.lineTo(w / 2 - 240, -h / 2 + 236); x.stroke(); x.setLineDash([]);
  txt(x, 'ANKUNFT', -w / 2 + 34, -h / 2 + 290, { px: 24, col: '#8a8a8a' }); txt(x, o.text ?? 'IN 14 TAGEN', -w / 2 + 34, -h / 2 + 354, { px: 64, col: '#c8102e' });
  for (let i = 0; i < 34; i++) { x.fillStyle = '#1d1d22'; const bw = [3, 6, 2, 8][i % 4]; x.fillRect(w / 2 - 190 + i * 5, -h / 2 + 130, bw * 0.8, 220); }
  // Stempel „GEBUCHT“
  x.save(); x.translate(w / 2 - 330, 60); x.rotate(-0.25); x.globalAlpha = Math.min(1, Math.max(0, (k - 0.5) * 3)); x.strokeStyle = '#2a9a4a'; x.lineWidth = 8; rr(x, -130, -46, 260, 92, 14); x.stroke(); txt(x, 'GEBUCHT ✓', 0, 18, { px: 46, align: 'center', col: '#2a9a4a' }); x.restore();
  x.restore();
}

// ---------- Polaroid ----------
export function polaroid(x, s, W, H, img, caption, k = 1, o = {}) {
  const a = back(k * 1.3); x.save(); x.scale(s, s); const cx = o.x ?? 540, cy = o.y ?? 860; x.translate(cx, cy); x.rotate(o.rot ?? -0.06); x.scale(a, a); x.globalAlpha = Math.min(1, k * 3);
  const w = 640, h = 760; x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 34; x.shadowOffsetY = 14; x.fillStyle = '#fbfbf7'; x.fillRect(-w / 2, -h / 2, w, h); x.shadowColor = 'transparent';
  if (img) { const iw = w - 60, ih = iw * 1.0; const sr = img.width / img.height, dr = iw / ih; let sx = 0, sy = 0, sw = img.width, sh = img.height; if (sr > dr) { sw = sh * dr; sx = (img.width - sw) / 2; } else { sh = sw / dr; sy = (img.height - sh) / 2; } x.drawImage(img, sx, sy, sw, sh, -iw / 2, -h / 2 + 30, iw, ih);
    const g = x.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, 'rgba(255,220,150,0.12)'); g.addColorStop(1, 'rgba(120,80,40,0.12)'); x.fillStyle = g; x.fillRect(-iw / 2, -h / 2 + 30, iw, ih); }
  x.save(); x.font = 'bold 58px "Comic Relief", Poppins'; x.fillStyle = '#2a3a8a'; x.textAlign = 'center'; x.fillText(caption, 0, h / 2 - 50); x.restore();
  // Klebeband
  x.fillStyle = 'rgba(240,230,180,0.85)'; x.save(); x.translate(0, -h / 2 + 4); x.rotate(0.05); x.fillRect(-90, -22, 180, 44); x.restore(); x.restore();
}

// ---------- Fix-Stempel ----------
export function fixStamp(x, s, W, H, text = 'FIX', k = 1) {
  if (k <= 0) return; const a = k < 0.25 ? 2.2 - 1.2 * ease(k / 0.25) : 1; x.save(); x.translate(W / 2, H * 0.42); x.rotate(-0.12); x.scale(a * s, a * s); x.globalAlpha = Math.min(1, k * 5) * (k > 0.85 ? 1 - (k - 0.85) / 0.15 : 1);
  x.lineWidth = 16; x.strokeStyle = COL.gruen; rr(x, -300, -95, 600, 190, 30); x.stroke(); x.fillStyle = 'rgba(20,60,30,0.35)'; x.fill(); txt(x, text + ' ✓', 0, 40, { px: 112, align: 'center', col: COL.gruen, stroke: 10, strokeCol: '#0c2a16' }); x.restore();
}

// ---------- Kommentar-Einblendung (Folgen mit Abstimmungsergebnis) ----------
export function comment(x, s, W, H, user, text, k = 1, o = {}) {
  const a = ease(k); x.save(); x.scale(s, s); x.globalAlpha = a; const X = 70, Y = (o.y ?? 470) - (1 - a) * 40, w = 940; x.font = F('bold', 40); const lines = wrap(x, text, w - 190, 40); const h = 110 + lines.length * 52;
  panel(x, X, Y, w, h, 30, '#ffffff', null); x.fillStyle = '#e8743a'; x.beginPath(); x.arc(X + 70, Y + 70, 38, 0, 7); x.fill(); txt(x, user[0].toUpperCase(), X + 70, Y + 84, { px: 40, align: 'center' });
  txt(x, user, X + 130, Y + 58, { px: 32, col: '#555' }); txt(x, o.tag ?? '· Folge 1', X + 140 + x.measureText(user).width * 0.82, Y + 58, { px: 26, w: 'bold', col: '#9a9a9a' });
  lines.forEach((l, i) => txt(x, l, X + 130, Y + 112 + i * 52, { px: 40, col: '#111' }));
  if (o.likes) { const lk = String(o.likes); const pop = 1 + 0.25 * Math.sin(clamp((k - 0.3) / 0.4, 0, 1) * Math.PI); x.save(); x.translate(X + w - 60, Y + h / 2 - 8); x.scale(pop, pop); emo(x, '❤️', 0, 0, 44); x.restore(); txt(x, lk, X + w - 60, Y + h / 2 + 48, { px: 28, align: 'center', col: '#666' }); }
  if (o.antwort) txt(x, 'Antworten', X + 130, Y + h - 18, { px: 24, col: '#9a9a9a' });
  x.restore();
}

// ---------- Kleines Badge oben links (z. B. „TAG 1“ in der Rückblende) ----------
export function badge(x, s, text, k = 1, col = COL.gelb) { if (k <= 0) return; x.save(); x.scale(s, s); x.globalAlpha = Math.min(1, k * 4); x.font = F('bold', 40); const w = x.measureText(text).width + 50; panel(x, 40, 160, w, 72, 20, 'rgba(14,16,24,0.85)'); txt(x, text, 40 + w / 2, 210, { px: 40, align: 'center', col }); x.restore(); }

// ---------- Pfandbon ----------
export function receipt(x, s, W, H, k = 1) { const a = back(k * 1.3); if (k <= 0) return; x.save(); x.scale(s, s); x.translate(540, 820); x.rotate(0.05); x.scale(a, a); x.globalAlpha = Math.min(1, k * 3);
  const w = 560, h = 760; x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 30; x.fillStyle = '#fbfbf6'; x.beginPath(); x.moveTo(-w / 2, -h / 2); for (let i = 0; i <= 14; i++) x.lineTo(-w / 2 + i * w / 14, -h / 2 + (i % 2 ? 14 : 0)); x.lineTo(w / 2, h / 2); for (let i = 14; i >= 0; i--) x.lineTo(-w / 2 + i * w / 14, h / 2 - (i % 2 ? 14 : 0)); x.closePath(); x.fill(); x.shadowColor = 'transparent';
  const L = (t, y, o = {}) => txt(x, t, o.r ? w / 2 - 40 : -w / 2 + 40, y, { px: o.px ?? 34, col: '#222', align: o.r ? 'right' : 'left', w: o.w ?? 'bold' });
  txt(x, 'PFANDBON', 0, -h / 2 + 90, { px: 56, align: 'center', col: '#222' }); txt(x, 'Getränkemarkt Kalle', 0, -h / 2 + 140, { px: 28, align: 'center', col: '#666' });
  x.strokeStyle = '#999'; x.setLineDash([8, 8]); x.lineWidth = 3; x.beginPath(); x.moveTo(-w / 2 + 30, -h / 2 + 175); x.lineTo(w / 2 - 30, -h / 2 + 175); x.stroke();
  L('Einweg 0,25 € × 186', -120); L('46,50 €', -120, { r: 1 }); L('Mehrweg 0,25 € × 26', -60); L('6,50 €', -60, { r: 1 });
  x.beginPath(); x.moveTo(-w / 2 + 30, 0); x.lineTo(w / 2 - 30, 0); x.stroke(); x.setLineDash([]);
  txt(x, 'SUMME', -w / 2 + 40, 90, { px: 52, col: '#222' }); txt(x, '53,00 €', w / 2 - 40, 90, { px: 62, align: 'right', col: '#c0392b' });
  for (let i = 0; i < 40; i++) { x.fillStyle = '#222'; x.fillRect(-180 + i * 9, 200, [3, 6, 2, 5][i % 4], 120); } x.restore(); }


// ---------- Abstimmungskarte (2D-Teil über der 3D-Szene) ----------
// opts: [{ wort, zeile, col }], bonus: Text unten
export function voteOverlay(x, s, W, H, opts, o = {}) {
  x.save(); x.scale(s, s); const n = opts.length; const k = o.k ?? 1;
  txt(x, o.titel ?? 'KOMMENTIERE EIN WORT', 540, 360, { px: 58, align: 'center', col: COL.gelb, stroke: 14 });
  opts.forEach((op, i) => { const cx = (i + 0.5) * 1080 / n; x.font = F('bold', 100); const fw = Math.min(100, 100 * (1080 / n - 50) / x.measureText(op.wort).width); txt(x, op.wort, cx, 470, { px: fw, align: 'center', stroke: 16 }); const ls = wrap(x, op.zeile, 1080 / n - 70, 30); ls.forEach((l, j) => txt(x, l, cx, 530 + j * 38, { px: 30, align: 'center', stroke: 8 })); });
  const bw = 520, by = 1395; x.save(); x.translate(540, by + 62); const pulse = 1 + 0.04 * Math.sin((o.t ?? 0) * 6); x.scale(pulse, pulse); x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 20; rr(x, -bw / 2, -62, bw, 124, 22); x.fillStyle = COL.gelb; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 8; x.strokeStyle = '#111'; x.stroke(); txt(x, o.button ?? 'JETZT ABSTIMMEN 👇', 0, 18, { px: 50, align: 'center', col: '#111' }); x.restore();
  txt(x, o.unter ?? 'DANIEL MACHT, WAS IHR WÄHLT →', 540, 1580, { px: 36, align: 'center', stroke: 10 });
  if (o.bonus) { panel(x, 120, 1620, 840, 96, 24, 'rgba(14,16,24,0.85)'); txt(x, o.bonus, 540, 1682, { px: 34, align: 'center', col: '#fff' }); }
  x.restore();
}

// Hintergrund für die 3D-Abstimmungsszene (Splitscreen mit Raster)
export function voteBackground(cols = ['#2f6fe0', '#22a05a']) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const x = c.getContext('2d'); const n = cols.length;
  cols.forEach((col, i) => { x.fillStyle = col; x.fillRect(i * 1080 / n, 0, 1080 / n, 1920); });
  x.strokeStyle = 'rgba(255,255,255,0.12)'; x.lineWidth = 2; for (let i = 0; i < 1080; i += 54) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 1920); x.stroke(); } for (let j = 0; j < 1920; j += 54) { x.beginPath(); x.moveTo(0, j); x.lineTo(1080, j); x.stroke(); }
  for (let i = 1; i < n; i++) { x.fillStyle = '#fff'; x.fillRect(i * 1080 / n - 5, 0, 10, 1920); }
  // Zickzack-Deko
  x.strokeStyle = 'rgba(255,212,59,0.6)'; x.lineWidth = 6; for (const [px, py] of [[90, 900], [1000, 1100], [130, 1250], [960, 760]]) { x.beginPath(); for (let k = 0; k < 6; k++) x.lineTo(px + (k % 2 ? 18 : -18), py + k * 22); x.stroke(); }
  return c;
}

// ---------- Zug-Einblendung „Lea kommt in X Tagen“ (nur kurz, wenn die Tage gesagt werden) ----------
// tage: Resttage, von: Gesamt, k: 0–1 Fortschritt der Einblendung (rein, Zug fährt, raus), y: Mitte in 1080er-Pixeln
export function trainPanel(x, s, tage, k = 1, o = {}) {
  const von = o.von ?? 14; const inK = ease(k / 0.18), outK = k > 0.85 ? ease((k - 0.85) / 0.15) : 0; if (inK <= 0 || outK >= 1) return;
  x.save(); x.scale(s, s); const w = 900, h = 230, X = 90, Y = (o.y ?? 330) - h / 2 - (1 - inK) * 60 - outK * 60; x.globalAlpha = inK * (1 - outK);
  panel(x, X, Y, w, h, 34, 'rgba(14,16,24,0.88)'); leaAvatar(x, X + 70, Y + 64, 34);
  txt(x, 'LEA KOMMT IN', X + 124, Y + 78, { px: 44, col: '#fff' }); const tg = `${tage} ${tage === 1 ? 'TAG' : 'TAGEN'}`; txt(x, tg, X + w - 36, Y + 80, { px: 64, align: 'right', col: COL.gelb });
  const ly = Y + 165, l0 = X + 170, l1 = X + w - 110; x.strokeStyle = 'rgba(255,255,255,0.3)'; x.lineWidth = 8; x.setLineDash([18, 14]); x.beginPath(); x.moveTo(l0, ly); x.lineTo(l1, ly); x.stroke(); x.setLineDash([]);
  const p0 = 1 - Math.min(von, tage + 1) / von, p1 = 1 - tage / von; const pr = p0 + (p1 - p0) * ease((k - 0.15) / 0.45);
  x.strokeStyle = COL.pink; x.lineWidth = 8; x.beginPath(); x.moveTo(l0, ly); x.lineTo(l0 + (l1 - l0) * pr, ly); x.stroke();
  txt(x, 'WIEN', X + 36, ly + 14, { px: 36 }); emo(x, '🏠', X + w - 62, ly - 4, 64); emo(x, '🚆', l0 + (l1 - l0) * pr, ly - 8, 70); x.restore();
}

// ---------- Regler UNGEPFLEGT ↔ CHAD (am Ende jeder Folge) ----------
// von/nach: 0–100 (0 = ganz ungepflegt), k: 0–1 Fortschritt (rein, Zeiger fährt), y: Mitte in 1080er-Pixeln
export function chadMeter(x, s, von, nach, k = 1, o = {}) {
  const inK = ease(k / 0.2); if (inK <= 0) return; x.save(); x.scale(s, s); const w = 960, h = 250, X = 60, Y = (o.y ?? 560) - h / 2 + (1 - inK) * 80; x.globalAlpha = inK;
  panel(x, X, Y, w, h, 34, 'rgba(14,16,24,0.9)'); txt(x, o.titel ?? 'STAND HEUTE', X + w / 2, Y + 62, { px: 40, align: 'center', col: '#c9cbd6' });
  const bx = X + 40, bw = w - 80, by = Y + 92, bh = 58; const g = x.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, COL.rot); g.addColorStop(0.5, COL.gelb); g.addColorStop(1, COL.gruen);
  rr(x, bx, by, bw, bh, 29); x.fillStyle = g; x.fill(); for (let i = 1; i < 10; i++) { x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(bx + bw * i / 10 - 2, by + 8, 4, bh - 16); }
  const v = von + (nach - von) * ease((k - 0.25) / 0.5); const px = bx + 24 + (bw - 48) * v / 100; const wob = k > 0.75 ? Math.sin(k * 60) * 3 * (1 - k) : 0;
  x.save(); x.translate(px + wob, by + bh / 2); x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 12; x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, 40, 0, 7); x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 6; x.strokeStyle = '#111'; x.stroke(); emo(x, (o.emos || ['🤢', '😬', '🙂', '😎'])[v < 20 ? 0 : v < 45 ? 1 : v < 75 ? 2 : 3], 0, 2, 50); x.restore();
  txt(x, o.links ?? 'UNGEPFLEGT', bx, by + bh + 52, { px: 38, col: COL.rot }); txt(x, o.rechts ?? 'CHAD', bx + bw, by + bh + 52, { px: 38, align: 'right', col: COL.gruen }); x.restore();
}

// ---------- Abstimmungsergebnis über der alten Abstimmungskarte ----------
export function voteResult(x, s, W, H, win, n = 2, k = 1) { const a = ease(k / 0.4); if (a <= 0) return; x.save(); x.scale(s, s); const cw = 1080 / n;
  for (let i = 0; i < n; i++) if (i !== win) { x.fillStyle = `rgba(0,0,0,${0.62 * a})`; x.fillRect(i * cw, 0, cw, 1920); }
  const sc = k < 0.3 ? 2.2 - 1.2 * ease(k / 0.3) : 1; x.translate((win + 0.5) * cw, 1000); x.rotate(-0.14); x.scale(sc, sc); x.globalAlpha = Math.min(1, k * 4);
  x.lineWidth = 12; x.strokeStyle = COL.gelb; rr(x, -230, -70, 460, 140, 24); x.stroke(); x.fillStyle = 'rgba(30,24,0,0.55)'; x.fill(); txt(x, 'GEWONNEN ✓', 0, 26, { px: 70, align: 'center', col: COL.gelb, stroke: 10 }); x.restore(); }

// ---------- „Fest eingeplant“-Karte ----------
export function lockedPanel(x, s, W, H, titel, zeile, k = 1, o = {}) { const a = back(k * 1.4); if (k <= 0) return; x.save(); x.scale(s, s); x.translate(540, o.y ?? 560); x.rotate(-0.04); x.scale(a, a); x.globalAlpha = Math.min(1, k * 4);
  panel(x, -430, -120, 860, 240, 34, 'rgba(14,16,24,0.92)'); txt(x, titel, 0, -22, { px: 84, align: 'center', col: COL.gelb }); txt(x, zeile, 0, 66, { px: 44, align: 'center', col: COL.gruen }); x.restore(); }

// ---------- Untertitel subtil (Nils 09.12.: Start ~84 %, ≤ 2 % Überschwinger, Drehung < 1°, Einblenden ~0,07 s) ----------
// u = Sekunden seit Einblenden. Referenz: meine-schule/folgen/2026-12-09-zauberschule/zauber/captions.py
export function captionSoft(x, s, W, H, words, u = 1, y = 0.6) {
  x.save(); const px = 92 * s; x.font = F('bold', px); const sp = px * 0.28; const ws = words.map(([w]) => x.measureText(w).width); const tw = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  const fit = Math.min(1, W * 0.88 / tw); const sc = (1 - 0.16 * Math.exp(-13 * u) * Math.cos(17 * u)) * fit; const rot = 1.0 * Math.exp(-11 * u) * Math.sin(19 * u) * Math.PI / 180;
  x.globalAlpha = Math.min(1, Math.max(0, u / 0.07)); x.translate(W / 2, H * y); x.rotate(rot); x.scale(sc, sc); let X = -tw / 2;
  words.forEach(([w, c], i) => { x.lineJoin = 'round'; x.lineWidth = px * 0.2; x.strokeStyle = '#000'; x.textBaseline = 'middle'; x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 0; x.shadowOffsetY = px * 0.08; x.strokeText(w, X, 0); x.shadowColor = 'transparent'; x.fillStyle = c ? COL[c] : '#fff'; x.fillText(w, X, 0); X += ws[i] + sp; });
  x.restore();
}
export { panel, txt, rr, emo, F };
