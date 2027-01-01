// Staffel 3 – Figuren (Nils 29.12.): Michael (Waldmann, alle Makel), Michael im Büro (Rückblende), Steffi (das Match, ~40), Günther (Waschbär).
// Michael/Steffi bauen auf daniel.js auf (Regler, Posen, Gesicht), Haare/Bart als geschlossene Strähnen-Bahnen (haare.js, keine Spaghetti).
//   const m = makeMichael();            // Stand Folge 0 (MICHAEL_TAG0), m.userData.setStink(0…1), m.userData.bart / haareWild / weste
//   const b = makeMichael(MICHAEL_BUERO, { buero: true });   // vor 5 Jahren im Büro
//   const s = makeSteffi();  const g = makeGuenther();  g.userData: head, arme[2], schwanz, setPose('sitz'|'vier')
import * as THREE from 'three';
import { createDaniel, pose, TAG1, torsoSurface } from './daniel.js';
import { lockGeo, onSkull, hairMat, smooth, capGeo } from './haare.js';
import { M, box, cyl, sphere } from './tex.js';

const V = (...a) => new THREE.Vector3(...a);
let SEED = 7; const R = () => { SEED = (SEED * 16807) % 2147483647; return SEED / 2147483647; };
function cv(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function ctex(c, rx = 1, ry = 1) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
function furCanvas(col, seed = 3, len = 7, n = 6000) { const [c, x] = cv(256); let s = seed; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; x.fillStyle = col; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { x.strokeStyle = r() < 0.5 ? 'rgba(0,0,0,0.2)' : 'rgba(255,240,220,0.14)'; x.lineWidth = 1.1; const px = r() * 256, py = r() * 256, a = 1.35 + (r() - 0.5) * 0.6; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len); x.stroke(); } return c; }
const sphUV = (d, W, H) => { const n = d.clone().normalize(); const th = Math.acos(THREE.MathUtils.clamp(n.y, -1, 1)); let ph = Math.atan2(n.z, -n.x); if (ph < 0) ph += Math.PI * 2; return [ph / (Math.PI * 2) * W, th / Math.PI * H]; };

// ---------- Zustände ----------
export const MICHAEL_TAG0 = { ...TAG1, pickel: 0, fettHaut: 0.35, augenringe: 0.35, blass: 0, muede: 0.3, hautfarbe: 0.22, haarFett: 0.5, frisur: 'ohne', bart: 1, monobraue: 0,
  bauchhaare: 1, rueckenhaare: 1, bauch: 0.25, doppelkinn: 0, buckel: 0.35, fliegen: 0.8, stink: 0.6, zaehne: 1, naegel: 1, flecken: 0, oberteil: 'lumpen', shirtFarbe: '#b4a486',
  hose: 'sack', schuhe: 'barfuss', headset: false, brille: 'keine', falten: 0.8, dreck: 0.8 };
export const MICHAEL_BUERO = { ...TAG1, pickel: 0, fettHaut: 0.1, augenringe: 0.6, blass: 0.5, muede: 0.6, hautfarbe: 0.05, haarFett: 0, frisur: 'mittelscheitel', bart: 0, monobraue: 0,
  bauchhaare: 0, rueckenhaare: 0, bauch: 0.3, doppelkinn: 0, buckel: 0.5, fliegen: 0, stink: 0, zaehne: 0, naegel: 0, flecken: 0, oberteil: 'hemd', hose: 'anzug', schuhe: 'sneaker',
  headset: false, brille: 'keine', falten: 0.95, dreck: 0, frisur: 'ohne' };
export const STEFFI = { ...TAG1, pickel: 0, fettHaut: 0, augenringe: 0.1, blass: 0.15, muede: 0, hautfarbe: 0.06, haarFett: 0, frisur: 'ohne', bart: 0, monobraue: 0, bauchhaare: 0, rueckenhaare: 0,
  bauch: 0.08, doppelkinn: 0, buckel: 0, fliegen: 0, stink: 0, zaehne: 0, naegel: 0, flecken: 0, oberteil: 'bluse', shirtFarbe: '#5f8a6e', hose: 'jeans', schuhe: 'sneaker', headset: false,
  brille: 'keine', augen: 'rund', falten: 0.6, dreck: 0 };

const HAAR_M = 0x3a2616, GRAU = 0x7a7268;

// ---------- Michael ----------
export function makeMichael(state = MICHAEL_TAG0, o = {}) {
  const d = createDaniel(state); d.name = 'Michael'; const U = d.userData; const st = U.state; const H = U.head, T = U.torso;
  if (o.buero) { addKrawatte(d); bueroLook(d); return d; }
  SEED = 7;
  const mat = hairMat(HAAR_M, { seed: 5 }), matG = hairMat(GRAU, { seed: 8 }), matD = hairMat(0x3a2818, { glanz: false, seed: 4 });
  const add = (par, geo, m = mat) => { const me = new THREE.Mesh(geo, m); me.castShadow = true; me.receiveShadow = true; par.add(me); return me; };
  // --- wilde lange Haare ---
  const HW = new THREE.Group(); H.add(HW); U.haareWild = HW;
  const line = th => { const f = Math.cos(th); return 0.42 * smooth(0.3, 0.95, f) + 0.1 - 0.55 * smooth(-0.1, -1, f); };
  add(HW, capGeo(0.009, line), hairMat(HAAR_M, { seed: 9 }));
  const NL = 19, A0 = 1.1, A1 = Math.PI * 2 - 1.1;
  for (let k = 0; k < NL; k++) { const th = A0 + (A1 - A0) * k / (NL - 1); const back = -Math.cos(th), side = Math.abs(Math.sin(th)); const gap = 0.007 + (k % 3) * 0.005;
    const e = onSkull(th, 0.0, gap + 0.01); const out = V(e.x, 0, e.z).normalize(); const L = 0.3 + 0.16 * smooth(-0.6, 0.9, back) + (R() - 0.5) * 0.08; const bz = -0.09 * side;
    const pts = [onSkull(th, 1.1, gap - 0.004), onSkull(th, 0.7, gap), onSkull(th, 0.3, gap + 0.006), e];
    for (let i = 1; i <= 4; i++) { const t = i / 4; pts.push(V(e.x, e.y - L * t, e.z).addScaledVector(out, 0.02 + 0.05 * t * side + 0.01 * Math.sin(k * 1.7 + t * 4)).add(V((R() - 0.5) * 0.02 * t, 0, bz * t + (R() - 0.5) * 0.02 * t))); }
    add(HW, lockGeo(pts, s => 0.048 + 0.05 * smooth(0, 0.3, s) - 0.04 * smooth(0.78, 1, s), s => 0.018 * (1 - 0.6 * smooth(0.85, 1, s)), { u0: k * 0.29, uw: 0.28, ns: 32,
      curl: (s, q) => 0.012 * Math.sin(s * 11 + k * 2.1) * smooth(0.35, 0.6, s) + 0.006 * smooth(0.85, 1, s) * (1 - 4 * q * q) }), k % 6 === 2 ? matG : mat); }
  // abstehende Einzelsträhnen + ungekämmter Pony
  for (let k = 0; k < 7; k++) { const th = 1.0 + k * 0.62; const e = onSkull(th, 0.55, 0.02); const out = e.clone().sub(V(0, 0.16, 0)).normalize();
    add(HW, lockGeo([onSkull(th, 0.95, 0.008), e, e.clone().addScaledVector(out, 0.07).add(V(0, 0.02, 0)), e.clone().addScaledVector(out, 0.11).add(V(0, -0.02, 0))], s => 0.022 * (1 - 0.7 * s), s => 0.008, { u0: k * 0.3, uw: 0.15, ns: 12 })); }
  for (const sx of [-1.15, 1.05]) { const pts = [onSkull(sx * 0.2, 1.25, 0.008), onSkull(sx * 0.35, 0.95, 0.012), onSkull(sx * 0.42, 0.62, 0.016), onSkull(sx * 0.46, 0.4, 0.02)];
    add(HW, lockGeo(pts, s => 0.04 - 0.025 * smooth(0.7, 1, s), s => 0.012, { u0: (sx + 1) * 0.3, uw: 0.2, ns: 16, curl: (s) => 0.008 * Math.sin(s * 8 + sx * 3) })); }
  // --- Rauschebart (Standard) bzw. gepflegter Vollbart ab Folge 1 (o.bart === 'gepflegt', Nils 29.12.: Bart bleibt, nur gepflegt) ---
  const BG = new THREE.Group(); H.add(BG); U.bart = BG;
  if (o.bart === 'gepflegt') gepflegterBart(d, BG, mat, matG, matD); else {
  const filler = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), matD); filler.scale.set(0.11, 0.17, 0.08); filler.position.set(0, -0.04, 0.09); filler.castShadow = true; BG.add(filler);
  const NB = 15; for (let k = 0; k < NB; k++) { const th = -1.38 + 2.76 * k / (NB - 1); const a = Math.abs(th); const e0 = -0.64 + 0.58 * smooth(0.35, 1.35, a);
    const st0 = onSkull(th, e0, 0.003); const yEnd = -0.22 - 0.08 * Math.cos(th) + (R() - 0.5) * 0.03; const zf = 0.12 + 0.07 * Math.cos(th);
    const pts = [st0, onSkull(th, e0 - 0.3, 0.02), V(st0.x * 0.95, Math.min(st0.y - 0.08, 0.0), Math.max(st0.z, 0.04) + 0.05), V(st0.x * 0.72 + (R() - 0.5) * 0.02, yEnd * 0.55, zf + 0.02), V(st0.x * 0.42 + (R() - 0.5) * 0.02, yEnd, zf)];
    add(BG, lockGeo(pts, s => 0.05 + 0.02 * smooth(0, 0.4, s) - 0.04 * smooth(0.75, 1, s), s => 0.022 * (1 - 0.6 * smooth(0.85, 1, s)), { u0: k * 0.27, uw: 0.27, ns: 26,
      normal: p => V(p.x, 0, p.z + 0.08).normalize(), curl: (s, q) => 0.01 * Math.sin(s * 10 + k * 1.9) * smooth(0.3, 0.6, s) }), k % 5 === 3 ? matG : mat); }
  for (const sx of [-1, 1]) { const pts = [V(sx * 0.004, 0.117, 0.17), V(sx * 0.028, 0.11, 0.166), V(sx * 0.05, 0.097, 0.156), V(sx * 0.062, 0.072, 0.14)];   // Schnauzer über der Oberlippe
    add(BG, lockGeo(pts, s => 0.022 - 0.012 * smooth(0.6, 1, s), s => 0.01, { normal: p => V(p.x * 0.4, 0.2, 1).normalize(), u0: sx > 0 ? 0.1 : 0.6, uw: 0.2, ns: 14 })); }
  }
  // Waldfunde im Bart/Haar: Blätter, Zweig, Günthers Nuss (gepflegt: nur die Blätter im Kopfhaar bleiben)
  { const leaf = (col) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.018, 0.02, 0, 0.05); s.quadraticCurveTo(-0.018, 0.02, 0, 0); return new THREE.Mesh(new THREE.ShapeGeometry(s), M({ color: col, side: THREE.DoubleSide, roughness: 0.7 })); };
    for (const [p, r, c] of [[V(0.05, -0.15, 0.17), [0.4, 0.2, -0.6], 0xa86a2a], [V(-0.1, 0.33, -0.02), [1.2, 0.4, 0.3], 0x6a8a3a], [V(0.16, 0.25, -0.1), [0.3, 1.4, 0.8], 0xc0882a], [V(-0.04, -0.24, 0.17), [0.2, 0, 2.6], 0x8a6a2a]]) { if (o.bart === 'gepflegt' && p.y < 0) continue; const l = leaf(c); l.position.copy(p); l.rotation.set(...r); (p.y > 0 ? HW : H).add(l); }
    const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.004, 0.12, 5), M({ color: 0x5a4030 })); tw.position.set(-0.13, 0.27, 0.04); tw.rotation.set(0.3, 0, 1.1); HW.add(tw);
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 10), M({ color: 0x9a6a38, roughness: 0.5 })); nut.scale.set(1, 1.15, 1); nut.position.set(-0.05, -0.1, 0.17); H.add(nut); U.nuss = nut; if (o.bart === 'gepflegt') nut.visible = false; }
  U.brows?.forEach(b => { b.scale.set(1.35, 1.9, 1.5); });
  // --- Fellweste, Seil-Gürtel, Brusthaar ---
  { const fc = furCanvas(o.weste ? '#ece2cc' : '#7a5a3a', 11, 9, 7000); const fm = new THREE.MeshStandardMaterial({ map: ctex(fc, 3, 2), roughness: 1, side: THREE.DoubleSide });
    if (o.weste) { const dirty = new THREE.Color().setRGB(0.23, 0.135, 0.07), clean = new THREE.Color(1, 1, 1); U.setWeste = (k) => fm.color.copy(dirty).lerp(clean, k); U.setWeste(o.weste === 'sauber' ? 1 : 0); U.westeMat = fm; }   // F3: Weste gewaschen → eigentlich cremeweiß (setWeste 0 = braun wie F0, 1 = sauber)
    const ves = new THREE.Mesh(torsoGeoLocal(st, 0.0, 0.585, 0.052, 0.6), fm); ves.castShadow = ves.receiveShadow = true; T.add(ves); U.weste = ves;
    const trim = M({ color: 0xc8b89a, roughness: 1 });
    for (const sg of [-1, 1]) { const pts = []; for (let k = 0; k <= 10; k++) { const y = 0.0 + 0.585 * k / 10; pts.push(torsoSurface(st, sg * 0.6, y, 0.058)); } const tb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.016, 7), trim); tb.castShadow = true; T.add(tb); }
    const rope = []; for (let k = 0; k <= 48; k++) rope.push(torsoSurface(st, k / 48 * Math.PI * 2, 0.035, 0.03)); const rm = M({ color: 0xa8905a, roughness: 0.9 });
    T.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rope, true), 80, 0.012, 6, true), rm)); const kn = torsoSurface(st, 0.25, 0.035, 0.045); T.add(sphere(0.02, rm, kn.x, kn.y, kn.z, 10));
    for (const dx of [0, 0.02]) T.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([kn, kn.clone().add(V(dx, -0.08, 0.02)), kn.clone().add(V(dx + 0.01, -0.16, 0.01))]), 12, 0.009, 6), rm));
    for (let k = 0; k < 9; k++) { const ph = (k - 4) * 0.07, y = 0.545 + (k % 3) * 0.012; const p = torsoSurface(st, ph, y, 0.03); const out = V(p.x, 0, p.z).normalize();
      add(T, lockGeo([p, p.clone().addScaledVector(out, 0.02).add(V(0, 0.02, 0)), p.clone().addScaledVector(out, 0.035).add(V(Math.sin(k) * 0.01, 0.035, 0))], s => 0.016 * (1 - 0.6 * s), s => 0.006, { normal: () => out.clone(), ns: 8, nw: 4, bulge: 0.002 }), matD).visible = o.bart !== 'gepflegt'; } }   // Brust-Büschel: beim kurzen Bart sähen sie wie Zacken aus
  // --- Arm-Haare (Haut-Textur mit Haaren) + Krallen ---
  { const skinM = U.skull.material; const col = new THREE.Color(0xe0a882).lerp(new THREE.Color(0x9a6448), st.hautfarbe || 0); const [c, x] = cv(256, 512); x.fillStyle = '#' + col.getHexString(); x.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 2600; i++) { x.strokeStyle = `rgba(50,30,18,${0.35 + R() * 0.4})`; x.lineWidth = 1.4; const px = R() * 256, py = R() * 512; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + (R() - 0.5) * 6, py + 6, px + (R() - 0.5) * 8, py + 10 + R() * 8); x.stroke(); }
    const ham = new THREE.MeshStandardMaterial({ map: ctex(c), roughness: 0.6 });
    if (o.armhaare !== false) [...U.arms, ...U.elbows].forEach(g => g.children.forEach(ch => { if (ch.isMesh && ch.geometry.type === 'CapsuleGeometry' && !ch.material.map) ch.material = ham; }));
    const nm = M({ color: 0xd8c070, roughness: 0.4 });
    U.hands.forEach((h, i) => { const s = i ? -1 : 1; for (let f = 0; f < 4; f++) { const g = new THREE.Group(); g.position.set((f - 1.5) * 0.018 * -s, -0.122, 0.02); g.rotation.x = 0.55; h.add(g);
      const n = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.009, 0.04, 6), nm); n.scale.z = 0.45; n.position.y = -0.018; g.add(n); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.014, 6), nm); tip.scale.z = 0.45; tip.position.y = -0.045; tip.rotation.x = Math.PI; g.add(tip); } }); }
  // --- Stinkwolke ---
  { const SW = new THREE.Group(); T.add(SW); U.stinkWolke = SW; const sm = new THREE.MeshStandardMaterial({ color: 0x9ac83a, emissive: 0x5a8a10, emissiveIntensity: 0.25, transparent: true, opacity: 0.08, depthWrite: false, roughness: 1 });
    for (let k = 0; k < 9; k++) { const a = Math.PI * (0.15 + 0.7 * k / 8) + Math.PI * (k % 2) + R() * 0.2; const rr = 0.42 + R() * 0.12; const p = new THREE.Mesh(new THREE.SphereGeometry(0.11 + R() * 0.1, 14, 10), sm.clone()); p.position.set(Math.cos(a) * rr, 0.05 + R() * 0.5, -Math.abs(Math.sin(a)) * rr * 0.6); p.userData.ph = R() * 7; p.castShadow = false; SW.add(p); }
    U.setStink = (k) => { SW.visible = k > 0.01; SW.children.forEach(p => p.material.opacity = 0.08 * k); U.stinkMul = k; };
    const upd = U.update; U.update = (t) => { upd(t); SW.children.forEach((p, i) => { p.position.y += Math.sin(t * 0.8 + p.userData.ph) * 0.0008; p.scale.setScalar(1 + 0.08 * Math.sin(t * 1.3 + p.userData.ph)); }); }; }
  if (o.zaehne) zahnReihe(d, { farbe: o.zaehne, luecke: o.luecke !== false });
  // --- Folge 6 (Friseur): Kurzhaar-Varianten + Ranke + Bart stutzen. U.setFrisur('wild'|'kurz'|'scheitel'), U.setRanke(0|1, blüte 0…1), U.setBartKurz(0…1) ---
  { const KZ = kurzHaar(d, false), SC = kurzHaar(d, true); U.haareKurz = KZ; U.haareScheitel = SC;
    U.setFrisur = (m) => { HW.visible = m === 'wild'; KZ.visible = m === 'kurz'; SC.visible = m === 'scheitel'; U.frisur = m; };
    U.setFrisur(o.haare ?? 'wild');
    const RK = ranke(d); U.ranke = RK; U.setRanke = (on, bl = 0) => { RK.visible = !!on; RK.userData.setBluete(bl); }; U.setRanke(0);
    U.setBartKurz = (k) => { BG.scale.set(1 - 0.03 * k, 1 - 0.14 * k, 1 - 0.05 * k); BG.position.set(0, 0.012 * k, 0); };
    U.setBartKurz(o.bartKurz ?? 0); }
  return d;
}
// Kurzhaar (Folge 6, Nils' Endlook: verwuschelter Seitenscheitel). scheitel=false: frisch abgeschnitten, kurz und wirr (vor dem Stylen).
function kurzHaar(d, scheitel) { const U = d.userData, H = U.head; SEED = scheitel ? 41 : 43; const g = new THREE.Group(); H.add(g); g.visible = false;
  const mat = hairMat(HAAR_M, { seed: scheitel ? 45 : 46 }), grau = hairMat(GRAU, { seed: 47 }), capM = hairMat(HAAR_M, { seed: 48 });
  const add = (geo, m = mat) => { const me = new THREE.Mesh(geo, m); me.castShadow = true; me.receiveShadow = true; g.add(me); return me; };
  const line = th => { const f = Math.cos(th); return 0.58 * smooth(0.35, 0.95, f) + 0.1 - 0.8 * smooth(0.15, 0.95, -f); };
  add(capGeo(0.008, line), capM);
  const top = (x, z) => 0.16 + 0.1696 * Math.sqrt(Math.max(0, 1 - (x * x + z * z) / 0.0256));
  const PX = scheitel ? -0.07 : 0.0; const wir = scheitel ? 0.5 : 1.0; const NRM = p => p.clone().sub(V(0, 0.16, 0)).normalize();
  // Oberkopf: Strähnen vom Scheitel zur rechten Seite (Volumen, Spitzen verwuschelt)
  for (let k = 0; k < 9; k++) { const zc = 0.128 - k * 0.03; const pts = []; const n = 8;
    for (let i = 0; i <= n; i++) { const x = PX + (0.15 - PX) * i / n; const xx = Math.min(x, 0.15); const r2 = xx * xx + zc * zc; const y = r2 < 0.0256 ? top(xx, zc) : 0.16; const vol = 0.022 * Math.sin(i / n * Math.PI) * (1 - 0.3 * k / 8) + (k === 0 ? 0.02 * Math.sin(i / n * Math.PI) : 0);
      pts.push(V(xx, y + 0.01 + vol + (R() - 0.5) * 0.008 * wir, zc - 0.003 * i + (R() - 0.5) * 0.01 * wir)); }
    const e = pts[pts.length - 1]; pts.push(V(0.161, e.y - 0.045, e.z - 0.01 + (R() - 0.5) * 0.02 * wir));
    add(lockGeo(pts, s => 0.042 - 0.015 * smooth(0.8, 1, s), s => 0.011 * (1 - 0.5 * smooth(0.85, 1, s)), { u0: k * 0.2, uw: 0.22, ns: 24, nw: 6, normal: NRM, curl: (s) => 0.006 * wir * Math.sin(s * 9 + k * 1.7) * smooth(0.4, 0.9, s) })); }
  // Oberkopf: kürzere Seite links vom Scheitel
  for (let k = 0; k < 7; k++) { const zc = 0.115 - k * 0.036; const pts = []; for (let i = 0; i <= 5; i++) { const x = PX - (0.15 + PX) * i / 5; const r2 = x * x + zc * zc; pts.push(V(x, (r2 < 0.0256 ? top(x, zc) : 0.16) + 0.01 + 0.012 * Math.sin(i / 5 * Math.PI) + (R() - 0.5) * 0.006 * wir, zc)); }
    const e = pts[pts.length - 1]; pts.push(V(-0.159, e.y - 0.045, e.z - 0.01)); add(lockGeo(pts, () => 0.044, () => 0.009, { u0: 0.5 + k * 0.2, uw: 0.2, ns: 18, nw: 6, normal: NRM })); }
  // verwuschelte Spitzen, die vorne/oben abstehen
  for (let k = 0; k < (scheitel ? 6 : 11); k++) { const x = PX + 0.02 + R() * 0.12 * (scheitel ? 1 : 0.9) - (scheitel ? 0 : 0.06), z = 0.11 - R() * 0.2; const y = top(Math.min(Math.abs(x), 0.15), z) + 0.03;
    const dir = V(0.4 + (R() - 0.5) * 0.6 * wir, 0.35 + R() * 0.3, (R() - 0.2) * 0.6).normalize();
    add(lockGeo([V(x, y - 0.012, z), V(x, y, z).addScaledVector(dir, 0.025), V(x, y, z).addScaledVector(dir, 0.045 + R() * 0.02)], s => 0.024 * (1 - 0.7 * s), () => 0.007, { ns: 8, nw: 4, normal: () => V(0, 1, 0) })); }
  // Seiten + Hinterkopf kurz (über den Ohren, Nacken)
  const NL = 20; for (let k = 0; k < NL; k++) { const th = 1.45 + (Math.PI * 2 - 2.9) * k / (NL - 1); const gap = 0.006 + (k % 2) * 0.003;
    const bk = smooth(0.1, 0.9, -Math.cos(th)); const e1 = 0.1 - 0.12 * bk; const pts = []; for (let i = 0; i <= 3; i++) { const v = i / 3; pts.push(onSkull(th, 0.95 + (e1 - 0.95) * v, gap + 0.003 * Math.sin(v * Math.PI))); }
    if (bk > 0.02) { const e = pts[3], out = V(e.x, 0, e.z).normalize(); const Lb = 0.14 * bk; pts.push(V(e.x, e.y - Lb * 0.5, e.z).addScaledVector(out, 0.002), V(e.x * 0.88, e.y - Lb, e.z * 0.88)); }
    add(lockGeo(pts, s => 0.06 - 0.02 * smooth(0.8, 1, s), s => 0.009 * (1 - 0.6 * smooth(0.8, 1, s)), { u0: k * 0.31, uw: 0.25, ns: 14, nw: 6 }), k % 7 === 3 ? grau : mat); }
  for (const sx of [-1, 1]) add(lockGeo([onSkull(sx * 1.32, 0.45, 0.013), onSkull(sx * 1.42, 0.26, 0.013), onSkull(sx * 1.48, 0.08, 0.012)], () => 0.034, () => 0.006, { ns: 10, nw: 4 }), grau);   // graue Schläfen
  if (scheitel) add(lockGeo([V(PX, top(PX, 0.125) + 0.013, 0.125), V(PX, top(PX, 0.02) + 0.013, 0.02), V(PX, top(PX, -0.09) + 0.013, -0.09)], () => 0.0035, () => 0.0006, { bulge: 0 }), M({ color: 0x1a120c }));
  return g; }
// Ranke als Haarband rund um den Kopf (hält die langen Haare zusammen), mit Blättern und Blüten (setBluete 0…1)
function ranke(d) { const U = d.userData, H = U.head; const g = new THREE.Group(); H.add(g); SEED = 51;
  const gm = M({ color: 0x3f7a2a, roughness: 0.6 }), lm = M({ color: 0x5a9a34, roughness: 0.55, side: THREE.DoubleSide });
  const pts = []; for (let i = 0; i < 24; i++) { const th = i / 24 * Math.PI * 2; pts.push(onSkull(th, 0.42 - 0.22 * (1 - Math.cos(th)) / 2 + 0.02 * Math.sin(th * 5), 0.05)); }
  const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 96, 0.008, 6, true), gm); tube.castShadow = true; g.add(tube);
  const tw = []; for (let i = 0; i < 24; i++) { const th = i / 24 * Math.PI * 2 + 0.13; tw.push(onSkull(th, 0.42 - 0.22 * (1 - Math.cos(th)) / 2 + 0.028 * Math.sin(th * 7 + 1), 0.053)); }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tw, true), 96, 0.005, 5, true), gm));
  const leaf = () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.022, 0.02, 0, 0.05); s.quadraticCurveTo(-0.022, 0.02, 0, 0); return new THREE.Mesh(new THREE.ShapeGeometry(s), lm); };
  const cur = new THREE.CatmullRomCurve3(pts, true); for (let i = 0; i < 16; i++) { const u = i / 16 + 0.02; const p = cur.getPoint(u); const n = p.clone().sub(V(0, 0.16, 0)).normalize(); const l = leaf(); l.position.copy(p).addScaledVector(n, 0.004); l.lookAt(p.clone().addScaledVector(n, 1)); l.rotateZ(R() * 6); l.rotateX(-0.4); g.add(l); }
  // Knoten hinten mit zwei losen Enden
  const kp = cur.getPoint(0.5); g.add(sphere(0.016, gm, kp.x, kp.y, kp.z - 0.005, 10)); for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([kp, kp.clone().add(V(sx * 0.03, -0.06, -0.03)), kp.clone().add(V(sx * 0.04, -0.13, -0.05))]), 16, 0.006, 5), gm); g.add(e); }
  // Blüten (weiß-rosa, mit gelber Mitte), wachsen mit setBluete
  const B = new THREE.Group(); g.add(B); const pm = [M({ color: 0xfff4f6, roughness: 0.6 }), M({ color: 0xffb8d0, roughness: 0.6 }), M({ color: 0xfff08a, roughness: 0.6 })], cm = M({ color: 0xf0b820, roughness: 0.5 });
  for (let i = 0; i < 13; i++) { const u = (i + 0.5) / 13; const p = cur.getPoint(u); const n = p.clone().sub(V(0, 0.16, 0)).normalize(); const f = new THREE.Group(); f.position.copy(p).addScaledVector(n, 0.012); f.lookAt(p.clone().addScaledVector(n, 1)); const m = pm[i % 3];
    for (let k = 0; k < 5; k++) { const pe = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 6), m); pe.scale.set(1, 0.55, 0.3); const a = k / 5 * Math.PI * 2; pe.position.set(Math.cos(a) * 0.013, Math.sin(a) * 0.013, 0); pe.rotation.z = a; f.add(pe); }
    f.add(sphere(0.007, cm, 0, 0, 0.004, 8)); f.userData.ph = i * 0.07; B.add(f); }
  g.userData.setBluete = (k) => B.children.forEach(f => { const v = Math.max(0, Math.min(1, (k - f.userData.ph * 0.5) * 1.6)); f.visible = v > 0.01; f.scale.setScalar(Math.max(0.001, v)); });
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.visible = false; return g; }
// Lathe-Rumpf mit vorne offener Lücke (Weste): eigene Kopie, damit daniel.js-Optionen nicht kollidieren
function torsoGeoLocal(st, y0, y1, off, gap) { const pts = []; const NS = 22, NA = 40; const pos = [], uv = [], idx = [];
  for (let i = 0; i <= NS; i++) for (let j = 0; j <= NA; j++) { const y = y0 + (y1 - y0) * i / NS, ph = gap + (Math.PI * 2 - 2 * gap) * j / NA; const p = torsoSurface(st, ph, y, off); pos.push(p.x, p.y, p.z); uv.push(j / NA * 3, i / NS * 1.4); }
  for (let i = 0; i < NS; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
// Gepflegter Vollbart (Folge 1 „Bart“): kurz, geformt, rund ums Kinn, sauberer Rand an den Wangen, Schnauzer gestutzt.
// U.bartFunde (Gruppe: 2 Blätter, Tannenzapfen, 3 Nüsse im frisch geschnittenen Bart – Kamm-Szene), U.setBartGlanz(0…1) (Bartöl).
function gepflegterBart(d, BG, mat, matG, matD) { const U = d.userData; const add = (geo, m = mat) => { const me = new THREE.Mesh(geo, m); me.castShadow = true; me.receiveShadow = true; BG.add(me); return me; };
  const mB = mat.clone(), mG = matG.clone(), mD = matD.clone(); const mats = [mB, mG, mD];
  const filler = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), mD); filler.scale.set(0.112, 0.095, 0.08); filler.position.set(0, 0.04, 0.085); filler.castShadow = true; BG.add(filler);
  const NB = 19; for (let k = 0; k < NB; k++) { const th = -1.42 + 2.84 * k / (NB - 1); const a = Math.abs(th); const e0 = -0.62 + 0.62 * smooth(0.35, 1.42, a);
    const st0 = onSkull(th, e0, 0.002); const c = Math.cos(th); const yEnd = -0.015 - 0.06 * smooth(0.15, 1, c); const zf = 0.11 + 0.06 * c;
    const pts = [st0, onSkull(th, e0 - 0.2, 0.01), V(st0.x * 0.97, Math.min(st0.y - 0.05, 0.05), Math.max(st0.z, 0.05) + 0.025), V(st0.x * 0.78, yEnd * 0.45 + 0.015, zf + 0.008), V(st0.x * 0.5, yEnd, zf - 0.012)];
    add(lockGeo(pts, s => 0.048 + 0.01 * smooth(0, 0.4, s) - 0.05 * smooth(0.72, 1, s), s => 0.016 * (1 - 0.75 * smooth(0.75, 1, s)), { u0: k * 0.27, uw: 0.27, ns: 22,
      normal: p => V(p.x, 0, p.z + 0.08).normalize() }), k % 9 === 4 ? mG : mB); }
  for (const sx of [-1, 1]) { const pts = [V(sx * 0.004, 0.116, 0.171), V(sx * 0.026, 0.111, 0.168), V(sx * 0.046, 0.1, 0.158), V(sx * 0.056, 0.086, 0.15)];   // Schnauzer, gestutzt (Lippe frei)
    add(lockGeo(pts, s => 0.02 - 0.01 * smooth(0.6, 1, s), s => 0.009, { normal: p => V(p.x * 0.4, 0.2, 1).normalize(), u0: sx > 0 ? 0.1 : 0.6, uw: 0.2, ns: 14 }), mB); }
  // Fundstücke im frisch gestutzten Bart (Kamm-Szene)
  const F = new THREE.Group(); BG.add(F); U.bartFunde = F; F.visible = false;
  const leaf = (col) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.02, 0.022, 0, 0.055); s.quadraticCurveTo(-0.02, 0.022, 0, 0); return new THREE.Mesh(new THREE.ShapeGeometry(s), M({ color: col, side: THREE.DoubleSide, roughness: 0.7 })); };
  for (const [p, r, c] of [[V(0.06, -0.04, 0.17), [0.3, 0.3, -0.8], 0xb8742a], [V(-0.07, -0.02, 0.165), [0.2, -0.2, 2.4], 0x7a9a3a]]) { const l = leaf(c); l.position.copy(p); l.rotation.set(...r); F.add(l); }
  const zm = M({ color: 0x7a5032, roughness: 0.8 }); const zap = new THREE.Group(); zap.position.set(0.0, -0.065, 0.175); zap.rotation.set(0.3, 0, 0.5); F.add(zap); zap.add(sphere(0.016, zm, 0, 0, 0, 10)); zap.children[0].scale.set(1, 1.7, 1);
  for (let i = 0; i < 12; i++) { const sc = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.012, 4), zm); const a = i * 2.4, y = -0.02 + (i / 12) * 0.04; sc.position.set(Math.cos(a) * 0.014, y, Math.sin(a) * 0.014); sc.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); zap.add(sc); }
  const nm = M({ color: 0x9a6a38, roughness: 0.5 }); for (const [x, y, z] of [[-0.035, -0.05, 0.17], [0.075, 0.0, 0.15], [-0.08, 0.02, 0.15]]) { const n = sphere(0.013, nm, x, y, z, 10); n.scale.set(1, 1.15, 1); F.add(n); }
  U.setBartGlanz = (k) => { mats.forEach(m => { m.roughness = 0.5 - 0.28 * k; m.envMapIntensity = 0.6 + 0.9 * k; m.color.setScalar(1 + 0.12 * k); }); mD.roughness = 0.85 - 0.4 * k; };
  U.setBartGlanz(0); }
// Büro-Michael (Nils 29.12.: nicht wie Daniel): geleckter Seitenscheitel, eckiges Kinn, längere Nase, größere Ohren, graue Schläfen, kräftige gerade Brauen
function bueroLook(d) { const U = d.userData, H = U.head; SEED = 31; const col = 0x2a1c12; const gel = hairMat(col, { seed: 21 }); const grau = hairMat(0x8a8478, { seed: 22 });
  const add = (geo, m = gel) => { const me = new THREE.Mesh(geo, m); me.castShadow = true; me.receiveShadow = true; H.add(me); return me; };
  const line = th => { const f = Math.cos(th); return 0.72 * smooth(0.35, 0.95, f) + 0.12 - 0.5 * smooth(-0.1, -1, f); };   // Geheimratsecken: Stirn höher
  add(capGeo(0.01, line), hairMat(col, { seed: 23 }));
  const top = (x, z) => 0.16 + 0.1696 * Math.sqrt(Math.max(0, 1 - (x * x + z * z) / 0.0256));
  const PX = -0.075;   // Scheitel auf der (vom Betrachter) linken Seite
  for (let k = 0; k < 7; k++) { const zc = 0.115 - k * 0.032; const pts = [];
    for (let i = 0; i <= 8; i++) { const x = PX + (0.16 - PX) * i / 8; const xx = Math.min(x, 0.152); const r2 = xx * xx + zc * zc; const y = r2 < 0.0256 ? top(xx, zc) : 0.16; pts.push(V(xx, y + 0.008 + (k === 0 ? 0.018 * Math.sin(i / 8 * Math.PI) : 0), zc - 0.004 * i)); }
    pts.push(V(0.157, 0.215, zc - 0.03)); add(lockGeo(pts, () => 0.04, s => 0.007 * (1 - 0.5 * smooth(0.85, 1, s)), { u0: k * 0.2, uw: 0.2, ns: 24, nw: 6, normal: p => p.clone().sub(V(0, 0.16, 0)).normalize() })); }
  for (let k = 0; k < 5; k++) { const zc = 0.1 - k * 0.038; const pts = []; for (let i = 0; i <= 5; i++) { const x = PX - (0.152 + PX) * i / 5; const r2 = x * x + zc * zc; pts.push(V(x, (r2 < 0.0256 ? top(x, zc) : 0.16) + 0.008, zc)); } pts.push(V(-0.157, 0.22, zc - 0.01));
    add(lockGeo(pts, () => 0.042, () => 0.006, { u0: 0.5 + k * 0.2, uw: 0.2, ns: 16, nw: 6, normal: p => p.clone().sub(V(0, 0.16, 0)).normalize() })); }
  add(lockGeo([V(PX, top(PX, 0.12) + 0.012, 0.12), V(PX, top(PX, 0) + 0.012, 0), V(PX, top(PX, -0.1) + 0.012, -0.1)], () => 0.004, () => 0.0006, { bulge: 0 }), M({ color: 0x1a120c }));   // Scheitel-Linie
  for (const sx of [-1, 1]) add(lockGeo([onSkull(sx * 1.35, 0.42, 0.012), onSkull(sx * 1.45, 0.25, 0.012), onSkull(sx * 1.5, 0.08, 0.012)], () => 0.035, () => 0.006, { ns: 10, nw: 4 }), grau);   // graue Schläfen
  const sch = hairMat(col, { seed: 24 }); for (const sx of [-1, 1]) add(lockGeo([V(sx * 0.003, 0.118, 0.17), V(sx * 0.026, 0.112, 0.167), V(sx * 0.046, 0.1, 0.158), V(sx * 0.054, 0.088, 0.15)], s => 0.022 - 0.008 * smooth(0.6, 1, s), () => 0.009, { normal: p => V(p.x * 0.4, 0.2, 1).normalize(), u0: sx > 0 ? 0.1 : 0.6, uw: 0.2, ns: 12 }), sch);   // gepflegter Schnauzer
  H.children.forEach(m => { if (!m.isMesh) return; const p = m.position; if (Math.abs(p.x) < 0.01 && Math.abs(p.y - 0.14) < 0.01 && Math.abs(p.z - 0.165) < 0.01) { m.scale.set(0.95, 1.3, 1.25); m.position.y = 0.13; } if (Math.abs(Math.abs(p.x) - 0.158) < 0.01 && Math.abs(p.y - 0.16) < 0.01) m.scale.multiplyScalar(1.3); });
  U.brows?.forEach(b => b.scale.set(1.25, 1.5, 1.3));
}
function addKrawatte(d) { const U = d.userData, st = U.state, T = U.torso; const tm = M({ color: 0x8a1e24, roughness: 0.5 });
  const top = torsoSurface(st, 0, 0.575, 0.03); T.add(box(0.035, 0.03, 0.02, tm, top.x, top.y, top.z + 0.005, 0.006));
  const pts = []; for (let k = 0; k <= 8; k++) { const y = 0.56 - k * 0.055; pts.push(torsoSurface(st, 0, y, 0.026)); }
  const s = new THREE.Shape(); s.moveTo(-0.018, 0); s.lineTo(0.018, 0); s.lineTo(0.03, -0.38); s.lineTo(0, -0.42); s.lineTo(-0.03, -0.38); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: false });
  const m = new THREE.Mesh(g, tm); m.position.set(0, 0.56, torsoSurface(st, 0, 0.35, 0.026).z); m.rotation.x = -0.08; m.castShadow = true; T.add(m); }

// ---------- Steffi ----------
export function makeSteffi(state = STEFFI) {
  const d = createDaniel(state); d.name = 'Steffi'; const U = d.userData, H = U.head, T = U.torso; SEED = 21;
  const col = 0x5a3420; const mat = hairMat(col, { seed: 13 }), matCap = hairMat(col, { seed: 15 });
  const add = (geo, m = mat) => { const me = new THREE.Mesh(geo, m); me.castShadow = true; me.receiveShadow = true; H.add(me); return me; };
  // Bob mit Seitenscheitel, Spitzen nach innen
  const line = th => { const f = Math.cos(th); return 0.6 * smooth(0.3, 0.95, f) + 0.15 - 0.5 * smooth(-0.1, -1, f); };
  add(capGeo(0.008, line), matCap);
  const NL = 15, A0 = 0.9, A1 = Math.PI * 2 - 0.9;
  for (let k = 0; k < NL; k++) { const th = A0 + (A1 - A0) * k / (NL - 1); const gap = 0.007 + (k % 2) * 0.005; const e = onSkull(th, -0.05, gap + 0.012); const out = V(e.x, 0, e.z).normalize(); const yE = 0.03 + 0.012 * Math.sin(k * 1.9);
    const pts = [onSkull(th, 1.15, gap - 0.004), onSkull(th, 0.72, gap), onSkull(th, 0.3, gap + 0.006), e, V(e.x, 0.07, e.z).addScaledVector(out, 0.012), V(e.x, yE, e.z).addScaledVector(out, -0.012)];
    add(lockGeo(pts, s => 0.05 + 0.05 * smooth(0, 0.35, s) - 0.02 * smooth(0.85, 1, s), s => 0.017 * (1 - 0.4 * smooth(0.85, 1, s)), { u0: k * 0.31, uw: 0.3, curl: (s, q) => -0.008 * smooth(0.75, 1, s) })); }
  { const pts = [onSkull(-0.15, 1.25, 0.009), onSkull(0.25, 1.0, 0.013), onSkull(0.6, 0.72, 0.016), onSkull(0.88, 0.4, 0.018), onSkull(0.98, 0.05, 0.02)]; add(lockGeo(pts, s => 0.07 - 0.03 * smooth(0.7, 1, s), s => 0.016, { u0: 0.2, uw: 0.3 })); }   // Seitenpony
  const part = new THREE.Mesh(lockGeo([onSkull(-0.16, 1.3, 0.0085), onSkull(-0.17, 1.05, 0.0085), onSkull(-0.18, 0.9, 0.0085)], () => 0.004, () => 0.0005, { bulge: 0 }), M({ color: new THREE.Color(col).multiplyScalar(0.5) })); H.add(part);
  // Wimpern, Lippen, feinere Brauen, Ohrringe, Kette mit Feder (sie sammelt Federn)
  const lm = M({ color: 0x1a1210, roughness: 0.6 }); U.eyes.forEach((g, i) => { const s = i ? 1 : -1; for (let k = 0; k < 3; k++) { const a = 0.35 + k * 0.28; const l = box(0.003, 0.014, 0.003, lm, s * (0.012 + k * 0.011), 0.032 - k * 0.004, 0.022 - k * 0.006); l.rotation.z = -s * a; g.add(l); } });
  U.brows?.forEach(b => b.scale.set(0.9, 0.6, 0.75)); const lip = U.lipU?.material; if (lip) lip.color.lerp(new THREE.Color(0xb05a5e), 0.45); if (U.lipL) U.lipL.material = U.lipU.material;
  const gold = M({ color: 0xd8b050, metalness: 0.9, roughness: 0.25 }); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0025, 6, 16), gold); e.position.set(s * 0.165, 0.11, 0.0); e.rotation.y = Math.PI / 2; H.add(e); }
  const chain = []; for (let k = 0; k <= 20; k++) { const ph = -0.9 + 1.8 * k / 20; const p = torsoSurface(U.state, ph, 0.56 - 0.07 * Math.cos(ph * 1.7) * (1 - Math.abs(ph) / 0.9 * 0.3), 0.035); chain.push(p); } T.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(chain), 40, 0.0018, 4), gold));
  const fp = chain[10]; const feder = new THREE.Group(); feder.position.copy(fp).add(V(0, -0.01, 0.008)); T.add(feder); feder.add(new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.06, 4), M({ color: 0xf0e8d8 }))).children[0].position.y = -0.03;
  const fs = new THREE.Shape(); fs.moveTo(0, 0); fs.quadraticCurveTo(0.014, -0.02, 0.003, -0.06); fs.quadraticCurveTo(-0.012, -0.03, 0, 0); const fm = new THREE.Mesh(new THREE.ShapeGeometry(fs), M({ color: 0x4a6a9a, side: THREE.DoubleSide, roughness: 0.6 })); fm.position.z = 0.002; feder.add(fm); feder.rotation.z = 0.12;
  U.laecheln = (k = 0.55) => { U.setFace('neutral'); U.smile = k; U.setMouthOpen(0); U.brows?.forEach(b => { b.rotation.z = -b.userData.s * 0.14; b.position.y += 0.01; }); };
  { // Lächel-Mund (Bögen statt Wulst-Lippen)
    const SM = new THREE.Group(); U.mouthG.add(SM); U.smileMouth = SM; [U.lipU, U.lipL, U.cav, U.teeth].forEach(o => o && (o.visible = false));
    const arc = (r, tube, span, col, y, z) => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 24, span), M({ color: col, roughness: 0.45 })); t.rotation.z = -Math.PI / 2 - span / 2; t.position.set(0, y, z); SM.add(t); return t; };
    arc(0.034, 0.0028, 1.5, 0x5a1a1e, 0.03, 0.012); arc(0.03, 0.0068, 1.25, 0xb45a5e, 0.021, 0.01); arc(0.06, 0.0048, 0.75, 0xa8545a, 0.064, 0.012);
    U.setMouthOpen = () => {}; } U.laecheln();
  return d;
}

// ---------- Günther (Waschbär) ----------
export function makeGuenther() {
  const g = new THREE.Group(); g.name = 'Guenther'; const U = g.userData;
  const grau = new THREE.MeshStandardMaterial({ map: ctex(furCanvas('#8a8682', 31, 6, 7000), 2, 2), roughness: 1 }), hell = new THREE.MeshStandardMaterial({ map: ctex(furCanvas('#c8c2b8', 32, 5, 5000), 2, 2), roughness: 1 });
  const dunkel = new THREE.MeshStandardMaterial({ map: ctex(furCanvas('#2a2624', 33, 5, 4000), 2, 2), roughness: 1 }), schwarz = M({ color: 0x141210, roughness: 0.5 });
  const mk = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const body = new THREE.Group(); g.add(body); U.body = body;
  // Rumpf sitzend: birnenförmig, heller Bauch
  const unten = mk(new THREE.SphereGeometry(0.16, 28, 20), grau, 0, 0.16, 0); unten.scale.set(1.0, 0.95, 0.95); body.add(unten);
  const oben = mk(new THREE.SphereGeometry(0.115, 24, 18), grau, 0, 0.32, 0.01); oben.scale.set(1, 1.15, 0.95); body.add(oben);
  const bauch = mk(new THREE.SphereGeometry(0.12, 22, 16), hell, 0, 0.2, 0.06); bauch.scale.set(0.85, 1.15, 0.75); body.add(bauch);
  // Hinterbeine + Füße
  for (const s of [-1, 1]) { const th = mk(new THREE.SphereGeometry(0.075, 16, 12), grau, s * 0.1, 0.07, 0.05); th.scale.set(0.9, 0.8, 1.2); body.add(th); const ft = mk(new THREE.SphereGeometry(0.035, 12, 10), dunkel, s * 0.1, 0.018, 0.13); ft.scale.set(1, 0.55, 1.5); body.add(ft);
    for (let k = 0; k < 4; k++) body.add(mk(new THREE.SphereGeometry(0.008, 8, 6), schwarz, s * 0.1 + (k - 1.5) * 0.012, 0.012, 0.18)); }
  // Arme (vorne, Pfoten dunkel, kleine „Hände“)
  U.arme = []; for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * 0.085, 0.36, 0.06); body.add(a); U.arme.push(a); const up = mk(new THREE.CapsuleGeometry(0.028, 0.08, 6, 12), grau, 0, -0.05, 0); a.add(up);
    const pf = new THREE.Group(); pf.position.set(0, -0.11, 0); a.add(pf); pf.add(mk(new THREE.SphereGeometry(0.03, 12, 10), dunkel)); for (let k = 0; k < 5; k++) { const f = mk(new THREE.CapsuleGeometry(0.0065, 0.018, 4, 6), schwarz, (k - 2) * 0.011, -0.025, 0.012); f.rotation.x = 0.3; pf.add(f); }
    a.rotation.set(-0.7, 0, s * -0.15); a.userData.pfote = pf; }
  // Kopf mit Maske
  const head = new THREE.Group(); head.position.set(0, 0.5, 0.02); body.add(head); U.head = head;
  { const W = 512, Hh = 256; const [c, x] = cv(W, Hh); x.drawImage(furCanvas('#8e8a86', 41, 5, 6000), 0, 0, W, Hh);
    const P = (dx, dy, dz) => sphUV(V(dx, dy, dz), W, Hh); const blob = (p, rx, ry, col, a = 1, rot = 0) => { x.save(); x.translate(p[0], p[1]); x.rotate(rot); x.scale(rx, ry); const gg = x.createRadialGradient(0, 0, 0.5, 0, 0, 1); gg.addColorStop(0, col.replace('A', a)); gg.addColorStop(0.75, col.replace('A', a)); gg.addColorStop(1, col.replace('A', 0)); x.fillStyle = gg; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore(); };
    blob(P(0, 0.62, 0.78), 26, 30, 'rgba(250,248,240,A)'); for (const s of [-1, 1]) blob(P(s * 0.34, 0.42, 0.84), 30, 14, 'rgba(250,248,240,A)', 1, s * -0.25);   // weiße Brauen
    for (const s of [-1, 1]) blob(P(s * 0.42, 0.08, 0.9), 46, 26, 'rgba(22,18,16,A)', 1, s * 0.18); blob(P(0, 0.1, 0.99), 30, 16, 'rgba(22,18,16,A)');   // schwarze Maske
    blob(P(0, 0.45, 0.89), 10, 34, 'rgba(40,36,34,A)', 0.8);   // dunkler Strich Stirn
    for (const s of [-1, 1]) blob(P(s * 0.5, -0.32, 0.8), 36, 26, 'rgba(240,236,228,A)');   // weiße Wangen
    const hm = new THREE.MeshStandardMaterial({ map: ctex(c), roughness: 1 }); const sk = mk(new THREE.SphereGeometry(0.105, 32, 24), hm); sk.scale.set(1.12, 0.95, 1); head.add(sk); }
  const sn = mk(new THREE.SphereGeometry(0.052, 18, 14), hell, 0, -0.03, 0.08); sn.scale.set(0.95, 0.75, 1.25); head.add(sn); const nase = mk(new THREE.SphereGeometry(0.018, 12, 10), schwarz, 0, -0.02, 0.143); nase.scale.set(1.3, 0.9, 1); head.add(nase);
  head.add(mk(new THREE.BoxGeometry(0.03, 0.003, 0.004), schwarz, 0, -0.058, 0.128));
  U.augen = []; for (const s of [-1, 1]) { const e = mk(new THREE.SphereGeometry(0.017, 14, 12), M({ color: 0x0c0a08, roughness: 0.08 }), s * 0.045, 0.012, 0.092); head.add(e); U.augen.push(e);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.005, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); hl.position.set(s * 0.045 - 0.005, 0.02, 0.107); head.add(hl);
    const ohr = new THREE.Group(); ohr.position.set(s * 0.07, 0.085, -0.01); ohr.rotation.set(-0.1, 0, s * -0.35); head.add(ohr); const o1 = mk(new THREE.CylinderGeometry(0.034, 0.034, 0.016, 18, 1, false, 0, Math.PI), grau); o1.rotation.set(Math.PI / 2, 0, Math.PI / 2); o1.position.y = 0; ohr.add(o1);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.006, 6, 16, Math.PI), hell); rim.position.z = 0.004; ohr.add(rim); const inn = mk(new THREE.CylinderGeometry(0.022, 0.022, 0.01, 14, 1, false, 0, Math.PI), dunkel); inn.rotation.set(Math.PI / 2, 0, Math.PI / 2); inn.position.set(0, 0.004, 0.006); ohr.add(inn); }
  // Schwanz: buschig, geringelt (schwarz/grau), liegt hinten am Boden und biegt sich hoch
  { const T = new THREE.Group(); body.add(T); U.schwanz = T; const pts = [V(0, 0.08, -0.13), V(0.05, 0.05, -0.26), V(0.14, 0.06, -0.36), V(0.24, 0.12, -0.38), V(0.3, 0.22, -0.32)]; const cur = new THREE.CatmullRomCurve3(pts);
    const N = 9; for (let i = 0; i < N; i++) { const t0 = i / N, t1 = (i + 1) / N; const a = cur.getPoint(t0), b = cur.getPoint(t1); const r0 = 0.05 + 0.02 * Math.sin(Math.PI * Math.min(1, t0 * 1.3)) - 0.03 * t0, r1 = 0.05 + 0.02 * Math.sin(Math.PI * Math.min(1, t1 * 1.3)) - 0.03 * t1;
      const seg = mk(new THREE.CylinderGeometry(r1, r0, a.distanceTo(b) * 1.02, 16), i === N - 1 ? dunkel : i % 2 ? dunkel : grau); seg.position.copy(a).add(b).multiplyScalar(0.5); seg.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); T.add(seg);
      const j = mk(new THREE.SphereGeometry(Math.max(r0, r1) * 1.0, 16, 12), i % 2 ? dunkel : grau); j.position.copy(b); T.add(j); }
    const tip = mk(new THREE.SphereGeometry(0.03, 12, 10), dunkel); tip.position.copy(cur.getPoint(1)); T.add(tip); }
  U.setPose = (p) => { if (p === 'vier') { body.rotation.x = 1.15; body.position.set(0, 0.1, 0.05); head.rotation.x = -1.0; U.arme.forEach(a => a.rotation.set(-0.3, 0, 0)); } else { body.rotation.set(0, 0, 0); body.position.set(0, 0, 0); head.rotation.set(0, 0, 0); U.arme.forEach((a, i) => a.rotation.set(-0.7, 0, (i ? 1 : -1) * 0.15)); } };
  return g;
}
export { pose };

// ---------- Zähne (Folge 2 „Zähne“, additiv) ----------
// zahnReihe(d, { farbe: 'gelb'|'grau'|'weiss', luecke: true }) ersetzt den flachen Zahnbalken aus daniel.js durch Einzelzähne (oben 8, unten 6).
// d.userData.setZahnFarbe('gelb'|'grau'|'weiss'|0xRRGGBB), d.userData.zahnLuecke (Mesh). Ab Folge 2: makeMichael(MICHAEL_TAG0, { bart: 'gepflegt', zaehne: 'weiss' }).
export const ZAHN_FARBEN = { gelb: 0xd9b23a, grau: 0x7c7a76, weiss: 0xf8f8f2 };
export function zahnReihe(d, o = {}) { const U = d.userData; if (!U.mouthG) return d; const mg = U.mouthG;
  if (U.teeth) { U.teeth.visible = false; mg.remove(U.teeth); } mg.children.filter(c => c.isMesh && c !== U.cav && c !== U.lipU && c !== U.lipL && c.position.x > 0.005 && c.position.z > 0.018).forEach(c => mg.remove(c));   // alte Lücke
  const zm = new THREE.MeshStandardMaterial({ color: ZAHN_FARBEN[o.farbe || 'gelb'], roughness: 0.28, metalness: 0 }); const G = new THREE.Group(); mg.add(G);
  const tooth = (w, h, x, y, z, ry, dn) => { const g = new THREE.CapsuleGeometry(w * 0.5, h - w, 4, 10); g.scale(1, 1, 0.55); const m = new THREE.Mesh(g, zm); m.position.set(x, y, z); m.rotation.y = ry; if (dn) m.rotation.z = Math.PI; m.castShadow = false; G.add(m); return m; };
  const N = 8, up = []; for (let i = 0; i < N; i++) { const u = (i + 0.5) / N - 0.5; const x = u * 0.062; const big = Math.abs(u) < 0.15 ? 1.15 : 1; up.push(tooth(0.0078, 0.0145 * big, x, 0.0095 - 0.0012 * big, 0.0215 - 3 * x * x, -x * 9, false)); }
  for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6 - 0.5; const x = u * 0.05; tooth(0.0068, 0.012, x, -0.006, 0.019 - 3 * x * x, -x * 9, true); }
  const gapIdx = 5; up[gapIdx].visible = false; const gap = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.014, 0.004), new THREE.MeshStandardMaterial({ color: 0x2a0e0c, roughness: 0.9 })); gap.position.copy(up[gapIdx].position).add(new THREE.Vector3(0, 0, -0.003)); G.add(gap);
  U.zahnLuecke = gap; U.zahnFehlt = up[gapIdx]; const setL = (v) => { gap.visible = v; up[gapIdx].visible = !v; }; setL(o.luecke !== false); U.setZahnLuecke = setL;
  U.teeth = G; U.zahnMat = zm; U.setZahnFarbe = (c) => zm.color.set(typeof c === 'string' ? ZAHN_FARBEN[c] : c);
  return d; }
