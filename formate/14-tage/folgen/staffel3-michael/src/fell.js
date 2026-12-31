// Staffel 3, Folge 4 „Körperhaare“: dichtes 3D-Fell für Michael ohne Weste (Arme, Brust/Bauch, Rücken) + Eichhörnchen.
//   const F = fellMichael(d)  →  F.set('armL'|'armR'|'front'|'back', k)  (k = Anteil, der noch dran ist: 1 = alles Fell, 0 = rasiert)
//   Rasier-Richtung: Arme von der Hand zur Schulter, Brust/Bauch von oben nach unten, Rücken von unten nach oben. F.all(k) setzt alles.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { torsoSurface } from './daniel.js';
import { lockGeo, hairMat } from './haare.js';
import { M, sphere, cyl } from './tex.js';

const V = (...a) => new THREE.Vector3(...a);
const bump = (y, a, b) => { const t = (y - a) / (b - a); return t <= 0 || t >= 1 ? 0 : Math.sin(t * Math.PI); };
const NB = 18;   // Bänder pro Region (Rasier-Fortschritt)

export function westeAus(d, aus = true) { const U = d.userData; U.weste.visible = !aus; U.torso.children.forEach(c => { if (c.isMesh && c.geometry.type === 'TubeGeometry' && c.material.color && c.material.color.getHex() === 0xc8b89a) c.visible = !aus; }); }
export function fellMichael(d, o = {}) {
  const U = d.userData; const st = U.state; let sd = o.seed ?? 17; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const mats = [hairMat(0x4a3020, { seed: 5 }), hairMat(0x5e3e26, { seed: 6 }), hairMat(0x33221a, { glanz: false, seed: 4 })];
  const clump = (p, out, down, len, w) => { const tip = p.clone().addScaledVector(out, len * 0.55).addScaledVector(down, len * 0.8).add(V((R() - 0.5) * 0.012, 0, (R() - 0.5) * 0.012));
    const mid = p.clone().addScaledVector(out, len * 0.42).addScaledVector(down, len * 0.25);
    return lockGeo([p.clone().addScaledVector(out, -0.004), mid, tip], s => w * (1 - 0.75 * s), s => 0.006 * (1 - 0.6 * s), { ns: 5, nw: 2, bulge: 0.001, normal: () => out.clone(), u0: R(), uw: 0.2 }); };
  const regions = {};
  const build = (name, parent, items) => {   // items: [{geo, band}]
    const bands = []; for (let b = 0; b < NB; b++) { const gs = items.filter(i => i.band === b); const grp = new THREE.Group(); parent.add(grp); bands.push(grp);
      for (let m = 0; m < 3; m++) { const gm = gs.filter((_, j) => j % 3 === m).map(i => i.geo); if (!gm.length) continue; const me = new THREE.Mesh(mergeGeometries(gm), mats[m]); me.castShadow = true; me.receiveShadow = true; grp.add(me); } }
    regions[name] = bands; };
  // Rumpf (T-lokal): Rückenbuckel wie torsoGeo
  const surf = (ph, y, off) => { const p = torsoSurface(st, ph, y, off); if (p.z < 0) p.z -= (st.buckel || 0) * 0.06 * bump(y, 0.28, 0.66) * Math.pow(Math.max(0, -Math.cos(ph)), 1.2) * 0.96; return p; };
  const torsoItems = (front) => { const it = []; const n = front ? 1100 : 1500;
    for (let i = 0; i < n; i++) { const y = -0.07 + R() * 0.62; let ph;
      if (front) { ph = (R() - 0.5) * 2.0; if (y > 0.47 && Math.abs(ph) > 0.7) continue; } else ph = Math.PI + (R() - 0.5) * 3.3;
      const p = surf(ph, y, 0.002); const out = V(p.x, 0, p.z).normalize().add(V(0, 0.1, 0)).normalize(); const len = (front ? 0.05 : 0.065) + R() * 0.035;
      const kk = front ? (0.55 - y) / 0.62 : (y + 0.07) / 0.62;   // vorne oben→unten, Rücken unten→oben
      it.push({ geo: clump(p, out, V(0, -1, 0), len, 0.017 + R() * 0.01), band: Math.min(NB - 1, Math.max(0, Math.floor(kk * NB))) }); }
    return it; };
  build('front', U.torso, torsoItems(true)); build('back', U.torso, torsoItems(false));
  // Arme: Oberarm (arms[i], y 0 … −0.27) + Unterarm (elbows[i], y 0 … −0.24), Fortschritt Hand → Schulter
  U.arms.forEach((a, i) => { const ia = [], ie = []; const chub = 1 + (st.bauch || 0) * 0.18;
    for (let k = 0; k < 320; k++) { const up = k % 2 === 0; const y = -0.02 - R() * (up ? 0.25 : 0.22); const r = (up ? 0.052 * chub : 0.044 * chub) + 0.001; const th = R() * Math.PI * 2;
      const p = V(Math.cos(th) * r, y, Math.sin(th) * r); const out = V(Math.cos(th), 0, Math.sin(th)); const geo = clump(p, out, V(0, -1, 0), 0.04 + R() * 0.025, 0.016 + R() * 0.008);
      const pos = up ? 0.47 + (-y / 0.27) * 0.53 : (-y / 0.24) * 0.47;   // 0 = Schulter, 1 = Hand
      (up ? ia : ie).push({ geo, band: Math.min(NB - 1, Math.floor((1 - pos) * NB)) }); }
    for (let k = 0; k < 60; k++) { const th = R() * Math.PI * 2, el = R() * 1.2; const r = 0.06 * chub + 0.001; const n = V(Math.cos(th) * Math.cos(el), Math.sin(el), Math.sin(th) * Math.cos(el)); const p = n.clone().multiplyScalar(r).add(V(0, -0.005, 0)); ia.push({ geo: clump(p, n, V(0, -1, 0), 0.04 + R() * 0.02, 0.016 + R() * 0.008), band: NB - 1 }); }
    const name = i ? 'armR' : 'armL'; build(name + 'o', a, ia); build(name + 'u', U.elbows[i], ie);
    regions[name] = regions[name + 'o'].map((g, b) => [g, regions[name + 'u'][b]]); });
  const set = (name, k) => { const bands = regions[name]; bands.forEach((g, b) => { const vis = b >= (1 - k) * NB - 1e-6; (Array.isArray(g) ? g : [g]).forEach(x => x.visible = vis); }); };
  const F = { set, all: k => ['armL', 'armR', 'front', 'back'].forEach(n => set(n, k)), regions };
  U.fell = F; return F;
}

// Eichhörnchen (rotbraun, Ohrpinsel, buschiger Schwanz). g.userData: body, head, schwanz, arme[2], setPose('sitz'|'lauf')
export function makeEichhorn() {
  const g = new THREE.Group(); g.name = 'Eichhorn'; const U = g.userData;
  const fc = (col, sd) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, 128, 128); let s = sd; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < 2500; i++) { x.strokeStyle = r() < 0.5 ? 'rgba(0,0,0,0.18)' : 'rgba(255,230,200,0.16)'; x.lineWidth = 1; const px = r() * 128, py = r() * 128; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 1, py + 5); x.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return new THREE.MeshStandardMaterial({ map: t, roughness: 1 }); };
  const rot = fc('#c4622a', 3), hell = fc('#f2dcc0', 5), dunkel = M({ color: 0x7a3a18, roughness: 0.9 }), schwarz = M({ color: 0x100c0a, roughness: 0.15 });
  const mk = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; return o; };
  const body = new THREE.Group(); g.add(body); U.body = body;
  const b1 = mk(new THREE.SphereGeometry(0.05, 18, 14), rot, 0, 0.05, 0); b1.scale.set(0.85, 1.15, 0.9); body.add(b1);
  const b2 = mk(new THREE.SphereGeometry(0.036, 16, 12), hell, 0, 0.05, 0.022); b2.scale.set(0.8, 1.2, 0.7); body.add(b2);
  for (const s of [-1, 1]) { const th = mk(new THREE.SphereGeometry(0.03, 12, 10), rot, s * 0.03, 0.025, 0.005); th.scale.set(0.8, 0.9, 1.3); body.add(th); body.add(mk(new THREE.SphereGeometry(0.012, 8, 6), dunkel, s * 0.03, 0.006, 0.035)).scale.set(1, 0.6, 1.8); }
  U.arme = []; for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * 0.022, 0.085, 0.028); body.add(a); a.add(mk(new THREE.CapsuleGeometry(0.008, 0.03, 4, 8), rot, 0, -0.018, 0)); a.add(mk(new THREE.SphereGeometry(0.009, 8, 6), dunkel, 0, -0.04, 0)); a.rotation.set(-0.9, 0, 0); U.arme.push(a); }
  const head = new THREE.Group(); head.position.set(0, 0.125, 0.012); body.add(head); U.head = head;
  const sk = mk(new THREE.SphereGeometry(0.036, 18, 14), rot); sk.scale.set(1, 0.95, 1.1); head.add(sk);
  const sn = mk(new THREE.SphereGeometry(0.02, 12, 10), hell, 0, -0.01, 0.03); sn.scale.set(1, 0.8, 1); head.add(sn); head.add(mk(new THREE.SphereGeometry(0.006, 8, 6), schwarz, 0, -0.003, 0.05));
  for (const s of [-1, 1]) { const e = mk(new THREE.SphereGeometry(0.009, 10, 8), schwarz, s * 0.022, 0.008, 0.028); head.add(e); const hl = new THREE.Mesh(new THREE.SphereGeometry(0.0025, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff })); hl.position.set(s * 0.022 - 0.002, 0.012, 0.036); head.add(hl);
    const ohr = mk(new THREE.ConeGeometry(0.011, 0.03, 8), rot, s * 0.02, 0.04, -0.004); ohr.rotation.z = -s * 0.25; head.add(ohr); const pin = mk(new THREE.ConeGeometry(0.006, 0.022, 6), dunkel, s * 0.024, 0.062, -0.004); pin.rotation.z = -s * 0.35; head.add(pin); }
  const T = new THREE.Group(); body.add(T); U.schwanz = T; const pts = [V(0, 0.02, -0.04), V(0, 0.05, -0.08), V(0, 0.11, -0.09), V(0, 0.17, -0.06), V(0, 0.2, -0.02), V(0, 0.19, 0.01)]; const cur = new THREE.CatmullRomCurve3(pts);
  for (let i = 0; i <= 14; i++) { const k = i / 14; const p = cur.getPoint(k); const r = 0.022 + 0.028 * Math.sin(Math.PI * Math.min(1, k * 1.15)); const bl = mk(new THREE.SphereGeometry(r, 12, 10), rot, p.x, p.y, p.z); bl.scale.set(1, 1, 0.8); T.add(bl); }
  U.setPose = (p) => { if (p === 'lauf') { body.rotation.x = 1.1; body.position.set(0, 0.03, 0.02); head.rotation.x = -1.0; T.rotation.x = -0.9; } else { body.rotation.set(0, 0, 0); body.position.set(0, 0, 0); head.rotation.set(0, 0, 0); T.rotation.set(0, 0, 0); } };
  const nuss = sphere(0.012, M({ color: 0x8a5a2a, roughness: 0.5 }), 0, 0.075, 0.05, 10); body.add(nuss); U.nuss = nuss;
  return g;
}
