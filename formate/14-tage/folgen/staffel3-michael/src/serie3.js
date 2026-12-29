// Staffel 3 „Michael“ – gemeinsamer Unterbau jeder Folge: Engine, Hütte/Wald, Timing, Helfer, Untertitel (subtil, Wortmitte 72 %), Abstimmung mit Hervorhebung, Bild-Schleife.
// const K = await initSerie3(n); … K.finish(SH, { KEY, NUM }). SH[i] = Liste von Einstellungen für Satz i: (k, t) => ({ c, mode, draw }).
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { buildHuette, HL } from './huette.js';
import { makeMichael, makeSteffi, makeGuenther, MICHAEL_TAG0, pose } from './figuren.js';
import { M, box, cyl, sphere } from './tex.js';
import * as HUD from './hud.js';

export async function initSerie3(n, opt = {}) {
  const TL = await (await fetch(opt.tl ?? `/f${n}/plan/timeline.json`)).json(); const SN = TL.sentences; const DUR = TL.duration; const FPS = 30;
  const E = await createEngine(); const { W, H } = E; const s = W / 1080;
  await document.fonts.load('bold 60px Poppins').catch(() => {}); await document.fonts.load('40px "Noto Color Emoji"').catch(() => {});
  const out = document.createElement('canvas'); out.id = 'out'; out.width = W; out.height = H; document.body.prepend(out); const ox = out.getContext('2d');
  const V = (...a) => new THREE.Vector3(...a);
  const ease = k => { k = Math.max(0, Math.min(1, k)); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const HU = buildHuette(E, opt.huette || {});
  const persons = [], props = [], onHide = [];
  const person = (d) => { E.scene.add(d); persons.push(d); return d; };
  const prop = (o) => { props.push(o); return o; };
  function hideAll() { persons.forEach(d => { d.visible = false; d.position.set(0, -50, 0); d.scale.setScalar(1); d.rotation.set(0, 0, 0); d.userData.setMouthOpen?.(0); }); props.forEach(o => { o.visible = false; }); onHide.forEach(f => f()); HU.setInnen(false); HU.setFeuer(false); HU.setStrahlen(true); }
  function place(d, p, ry = 0, ps = {}, face = 'neutral', t = 0) { d.visible = true; d.position.set(...p); d.rotation.set(0, ry, 0); d.userData.setFace?.(face); if (d.userData.arms) pose(d, ps); d.userData.update?.(t); d.updateMatrixWorld(true); return d; }
  function proj(v) { const p = v.clone().project(E.cam); if (p.z > 1) return null; return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
  const wpos = (o, l = [0, 0, 0]) => { o.updateMatrixWorld(true); return o.localToWorld(V(...l)); };
  const L3 = (a, b, k) => V(...a).lerp(V(...b), ease(k));
  const cam = (p0, p1, t0, t1, k, fov = 46, shadow = 6) => ({ pos: L3(p0, p1, k), target: L3(t0, t1, k), fov, shadow });
  const S = i => SN[i].start;
  const norm = w => w.toLowerCase().replace(/[^a-zäöüß0-9-]/g, '');
  const Ws = (i, word, k = 0) => { let c = 0; for (const w of SN[i].words) if (norm(w.w) === word) { if (c === k) return w.start; c++; } return S(i); };
  const since = (t, t0, d = 0.25) => clamp((t - t0) / d);
  const head = (d, y = 0.17) => wpos(d.userData.head, [0, y, 0]);
  // 2D-Helfer
  const dim = (a) => x => { x.fillStyle = `rgba(0,0,0,${a})`; x.fillRect(0, 0, W, H); };
  function bigLabel(x, text, at, k, col = HUD.COL.gelb, bg = 'rgba(14,16,24,0.85)', px = 54) { if (k <= 0) return; const a = Math.min(1, k * 3); const sc = 0.8 + 0.2 * (1 - Math.pow(1 - Math.min(1, k * 2.5), 3)); x.save(); x.scale(s, s); x.globalAlpha = a; x.translate(at[0], at[1]); x.scale(sc, sc);
    x.font = `bold ${px}px Poppins, "Noto Color Emoji"`; const w = x.measureText(text).width + 60, h = px + 44; HUD.panel(x, -w / 2, -h / 2, w, h, 24, bg); HUD.txt(x, text, 0, px * 0.36, { px, align: 'center', col }); x.restore(); }
  // Abstimmung (Studio bei x = −300): zwei Figuren links/rechts, Hervorhebung A/B/beide
  function voteSet(left, right, cols = ['#2f6fe0', '#22a05a']) { const g = new THREE.Group(); g.position.set(-300, 0, 0); E.scene.add(g);
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6.0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(HUD.voteBackground(cols)), toneMapped: false, fog: false })); bg.material.map.colorSpace = THREE.SRGBColorSpace; bg.position.set(0, 0.6, -8); bg.scale.setScalar(2.6); g.add(bg);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), new THREE.ShadowMaterial({ opacity: 0.35 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
    g.add(left, right); left.position.set(-0.55, 0, 0.3); right.position.set(0.55, 0, 0.3); left.rotation.y = 0.22; right.rotation.y = -0.22; return { g, L: left, R: right }; }
  const VSD = (side, a) => x => { if (a <= 0) return; x.save(); x.fillStyle = `rgba(12,12,18,${0.6 * a})`; x.fillRect(side ? W / 2 : 0, 0, W / 2, H); x.restore(); };
  const STUDIO = { skyTop: 0x4fa3f0, skyHor: 0xcfe9ff, fog: 0xdcecff, fogD: 0.0, key: [0xfff1dc, 2.4, [-0.3, 0.7, 0.9]], hemi: [0xeaf2ff, 0x9a8a78, 1.15], fill: 0.55, rim: [0xffffff, 0.9], env: 0.8, clouds: false, stars: false, vig: 0.08, bloom: 0.08, exp: 1.0, sat: 1.12, con: 1.05 };
  // Untertitel + Bildschleife
  function finish(SH, o = {}) {
    const NUM = { eins: '1', zwei: '2', drei: '3', vier: '4', fünf: '5', sechs: '6', sieben: '7', acht: '8', neun: '9', zehn: '10', elf: '11', zwölf: '12', vierzehn: '14', ...(o.NUM || {}) };
    const KEY = o.KEY || {}; const CAPS = [];
    SN.forEach((se, si) => { const ws = se.words; let g = [];
      const flush = (endT) => { if (!g.length) return; CAPS.push({ t0: g[0].start, t1: endT, si, words: g.map(w => { const raw = w.w.toLowerCase(); const core = raw.replace(/[^a-zäöüß0-9-]/g, ''); const disp = NUM[core] ? raw.replace(core, NUM[core]) : raw; const key = NUM[core] || core; return [disp, KEY[key] || KEY[core] || 0]; }) }); g = []; };
      ws.forEach((w) => { if (g.length && (g.length >= 3 || /[,.:?!]$/.test(g[g.length - 1].w) || w.w.length > 13)) flush(w.start); g.push(w); });
      flush(si + 1 < SN.length ? Math.min(se.end + 0.35, SN[si + 1].start) : DUR); });
    const CAPY = o.CAPY || {};
    function shotAt(t) { for (let i = 0; i < SN.length; i++) { const a = i === 0 ? 0 : S(i) - 0.04, b = i + 1 < SN.length ? S(i + 1) - 0.04 : DUR + 1; if (t >= a && t < b) { const nn = SH[i].length; const j = Math.min(nn - 1, Math.floor((t - a) / (b - a) * nn)); const sa = a + (b - a) * j / nn, sb = a + (b - a) * (j + 1) / nn; return { i, j, k: (t - sa) / (sb - sa) }; } } return { i: SN.length - 1, j: 0, k: 1 }; }
    window.renderFrame = (fr) => { const t = fr / FPS; const { i, j, k } = shotAt(t); const r = SH[i][j](clamp(k), t);
      const m = E.setMode('day', r.mode); E.render(r.c, m); E.cam.updateMatrixWorld(); ox.clearRect(0, 0, W, H); ox.drawImage(E.renderer.domElement, 0, 0); if (r.draw) r.draw(ox);
      const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (c && !r.noCap) HUD.captionSoft(ox, s, W, H, c.words, t - c.t0, CAPY[c.si] ?? (o.capY ?? 0.72));
      return { i, j }; };
    window.FRAMES = Math.round(DUR * FPS);
    window.VIEWS = []; SN.forEach((se, i) => { const a = i === 0 ? 0 : S(i) - 0.04, b = i + 1 < SN.length ? S(i + 1) - 0.04 : DUR; SH[i].forEach((_, j) => { const tm = a + (b - a) * (j + 0.6) / SH[i].length; window.VIEWS.push({ name: `s${String(i).padStart(2, '0')}_${j}`, t: tm }); }); });
    window.renderView = async (q) => { window.renderFrame(Math.round(window.VIEWS[q].t * FPS)); };
    const miss = SN.map((_, i) => SH[i] ? null : i).filter(x => x !== null); if (miss.length) console.log('FEHLENDE SHOTS', miss.join(','));
    window.ready = true; }
  return { THREE, E, W, H, s, ox, SN, DUR, FPS, V, ease, clamp, HU, HL, persons, person, prop, onHide, hideAll, place, proj, wpos, L3, cam, S, Ws, since, head, dim, bigLabel, voteSet, VSD, STUDIO, finish, HUD, M, box, cyl, sphere, makeMichael, makeSteffi, makeGuenther, MICHAEL_TAG0, pose };
}
