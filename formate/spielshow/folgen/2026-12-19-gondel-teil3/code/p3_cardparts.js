const nameTagPos = { mira: () => head(MIRA), kalle: () => head(KALLE), rocco: () => head(ROCCO), ruth: () => head(RUTH), timo: () => head(TIMO) };
function nameTags(ctx, t) {
  for (const [a, b, who, nm, nr] of TAGS) if (t >= a && t < b) {
    const p = nameTagPos[who]().add(V(0, 0.42, 0)); const q = p.clone().project(camera); if (q.z > 1) continue;
    const x = (q.x * 0.5 + 0.5) * W, y = (-q.y * 0.5 + 0.5) * H; if (x < 80 || x > W - 80 || y < 300 || y > H - 400) continue;
    const u = t - a; const al = Math.min(1, u / 0.12) * (1 - smooth((t - b + 0.25) / 0.25)); const sc = popS(u);
    ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.scale(sc, sc); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 46px Anton'; const w = ctx.measureText(nm).width; ctx.font = '800 30px Montserrat'; const w2 = ctx.measureText(nr).width; const tw = w + w2 + 70;
    ctx.fillStyle = 'rgba(20,18,30,0.82)'; ctx.beginPath(); ctx.roundRect(-tw / 2, -36, tw, 72, 36); ctx.fill(); ctx.strokeStyle = who === 'rocco' ? '#ff4a3d' : '#ffd93b'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 46px Anton'; ctx.fillText(nm, -tw / 2 + 25 + w / 2, 2); ctx.fillStyle = who === 'rocco' ? '#ff8a80' : '#ffd93b'; ctx.font = '800 30px Montserrat'; ctx.fillText(nr, tw / 2 - 25 - w2 / 2, 3);
    ctx.beginPath(); ctx.moveTo(-12, 36); ctx.lineTo(12, 36); ctx.lineTo(0, 52); ctx.closePath(); ctx.fillStyle = 'rgba(20,18,30,0.82)'; ctx.fill();
    ctx.restore();
  }
}
const VOTE = window.VOTE || { kicker: 'Deine Entscheidung', title: ['Würdest du', 'eher …'], A: ['Sofort einsteigen', 'mit Mira – sicherer Platz'], B: ['Auf Oma Ruth warten', 'vielleicht kommt keine mehr'] };
let frozen = null;
function endCard(ctx, t) {
  const T_CARD = T.CARD; const k = smooth((t - T_CARD) / 0.3);
  if (!frozen) { frozen = document.createElement('canvas'); frozen.width = ctx.canvas.width; frozen.height = ctx.canvas.height; frozen.getContext('2d').drawImage(ctx.canvas, 0, 0); }
  ctx.save();
  ctx.filter = `blur(${10 * SS * k}px) brightness(${1 - 0.55 * k}) saturate(${1 - 0.4 * k})`; ctx.drawImage(frozen, 0, 0, W, H); ctx.filter = 'none';
  ctx.globalAlpha = k; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = '700 38px Montserrat'; ctx.fillStyle = 'rgba(210,210,215,0.85)'; ctx.fillText(VOTE.kicker, W / 2, 360);
  ctx.font = '900 118px Anton'; ctx.lineWidth = 16; ctx.strokeStyle = '#000';
  [[VOTE.title[0], 470, '#ffffff'], [VOTE.title[1], 590, '#ffc61a']].forEach(([s, y, c]) => { ctx.strokeText(s, W / 2, y); ctx.fillStyle = c; ctx.fillText(s, W / 2, y); });
  const cards = [['A', VOTE.A, ['#ff4a3d', '#d4001a'], '#ffffff'], ['B', VOTE.B, ['#7fe3ff', '#3a7bff'], '#04163a']];
  cards.forEach(([L, [t1, t2], [c1, c2], ink], i) => {
    const kk = smooth((t - T_CARD - 0.2 - i * 0.15) / 0.35);
    const x = 70 + (1 - kk) * (i ? 300 : -300), y = 720 + i * 300, w = W - 140, h = 240;
    // erst abgedunkelt; wenn die Frage die Option nennt: Klick + Aufploppen
    const tp = T_CARD + 0.2 + (i ? (VOTE.popB ?? 3.2) : (VOTE.popA ?? 0.9)); const u = Math.max(0, t - tp), on = t >= tp ? Math.min(1, u / 0.12) : 0;
    const sc = t >= tp ? 1 - 0.07 * Math.exp(-11 * u) * Math.cos(16 * u) : 0.95;
    ctx.save(); ctx.globalAlpha = k * kk;
    ctx.translate(x + w / 2, y + h / 2); ctx.scale(sc, sc); ctx.translate(-(x + w / 2), -(y + h / 2));
    ctx.filter = `brightness(${0.42 + 0.58 * on}) saturate(${0.25 + 0.75 * on})`;
    ctx.shadowColor = c2; ctx.shadowBlur = 8 + 36 * on;
    const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w, h, 40); ctx.fill(); ctx.shadowBlur = 0;
    const sh = (t * 0.6 + i * 0.5) % 2.2 - 0.6; const gg = ctx.createLinearGradient(x + sh * w - 120, y, x + sh * w + 120, y + h); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(255,255,255,0.28)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 40); ctx.clip(); ctx.fillStyle = gg; ctx.fillRect(x, y, w, h); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(x, y, w, h, 40); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.roundRect(x + 30, y + 30, 180, 180, 30); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 150px Anton'; ctx.fillText(L, x + 120, y + 124);
    ctx.textAlign = 'left'; ctx.fillStyle = ink; let fs = 64; ctx.font = `900 ${fs}px Anton`;
    while (ctx.measureText(t1.toUpperCase()).width > w - 280 && fs > 40) { fs -= 2; ctx.font = `900 ${fs}px Anton`; }
    ctx.fillText(t1.toUpperCase(), x + 245, y + 95);
    ctx.font = '800 40px Montserrat'; ctx.globalAlpha = k * kk * 0.92; ctx.fillText(t2, x + 245, y + 165);
    ctx.restore();
  });
  const ko = smooth((t - T_CARD - 0.5) / 0.25); ctx.save(); ctx.globalAlpha = k * ko; ctx.translate(W / 2, 990); ctx.scale(0.6 + 0.4 * ko, 0.6 + 0.4 * ko);
  ctx.fillStyle = '#111'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 64, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = '900 32px Montserrat'; ctx.fillText('ODER', 0, 2); ctx.restore();
  ctx.globalAlpha = k * smooth((t - T_CARD - 0.8) / 0.3); ctx.font = '700 40px Montserrat'; ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fillText('Schreib es in die Kommentare.', W / 2, 1335);
  ctx.restore();
}

