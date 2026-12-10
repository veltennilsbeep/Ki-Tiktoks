// Block-Drachen im Roblox-Stil (Folge 14 „Drachenrennen“): Körper, Bauchplatte, 4 Beine, Hals (2 Glieder), Kopf mit Schnauze, Kiefer,
// Augen mit Lidern, Hörner, Flügel (Knochen + Membran), Schwanz (5 Glieder + Spitze), Rückenzacken, optional Sattel, Schal, Brille, Brauen.
// Steuerung über userData: flap(w), neckPose(rx), mouth(open), eyes(open), tuck(legs eingezogen), tailSwing(a).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const M = (o) => new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0, envMapIntensity: 0.35, ...o });
function rb(w, h, d, m, x = 0, y = 0, z = 0, r) { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r ?? Math.min(w, h, d) * 0.18), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; }
function cone(r, h, m, x, y, z, seg = 8) { const o = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), m); o.position.set(x, y, z); o.castShadow = true; return o; }
const memo = {};
// Schuppen-Textur: versetzte Halbkreise, leichte Farbvariation, optional Blitz-Streifen
export function scaleTex(color, stripe = null, seed = 1) {
  const key = color + '_' + stripe + '_' + seed; if (memo[key]) return memo[key];
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const col = new THREE.Color(color);
  let s = seed * 9301; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  x.fillStyle = '#' + col.getHexString(); x.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 12; j++) for (let i = -1; i < 12; i++) { const cx = i * 24 + (j % 2) * 12, cy = j * 22; const k = 0.82 + r() * 0.3; x.fillStyle = '#' + col.clone().multiplyScalar(k).getHexString();
    x.beginPath(); x.arc(cx, cy, 13, 0, Math.PI); x.fill(); x.strokeStyle = 'rgba(0,0,0,0.16)'; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, 13, 0.1, Math.PI - 0.1); x.stroke(); }
  if (stripe) { x.fillStyle = '#' + new THREE.Color(stripe).getHexString(); for (let k = 0; k < 2; k++) { const o = k * 128; x.beginPath(); x.moveTo(70 + o * 0.2, o); x.lineTo(40 + o * 0.2, 60 + o); x.lineTo(70 + o * 0.2, 60 + o); x.lineTo(50 + o * 0.2, 128 + o); x.lineTo(100 + o * 0.2, 50 + o); x.lineTo(72 + o * 0.2, 50 + o); x.lineTo(95 + o * 0.2, o); x.closePath(); x.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; memo[key] = t; return t;
}
// Flügel-Membran: Fledermausform mit gewelltem Rand (liegt in der x/z-Ebene, x = Spannweite nach außen)
function wingGeo(span, depth) {
  const sh = new THREE.Shape(); sh.moveTo(0, 0.25 * depth); sh.lineTo(span * 0.45, 0.45 * depth); sh.lineTo(span, 0.2 * depth);
  const n = 3; for (let i = 0; i < n; i++) { const x0 = span * (1 - i / n), x1 = span * (1 - (i + 1) / n); const yb = -depth * (0.75 - 0.12 * i); sh.quadraticCurveTo((x0 + x1) / 2, yb * 0.55, x1 + 0.0, yb + (i === n - 1 ? 0.25 * depth : 0)); }
  sh.lineTo(0, -0.45 * depth); sh.closePath();
  const g = new THREE.ShapeGeometry(sh, 10); g.rotateX(-Math.PI / 2); return g;
}

// o: { body, belly, wing, horn, eye, size, old, saddle, scarf, glasses, brows, stripe, spikes }
export function createDragon(o = {}) {
  const sz = o.size ?? 1; const root = new THREE.Group(); const g = new THREE.Group(); g.scale.setScalar(sz); root.add(g);
  const bodyM = M({ map: scaleTex(o.body ?? 0x3aa84a, o.stripe, o.seed ?? 1), roughness: 0.65 });
  const bellyM = M({ color: o.belly ?? 0xf0d890, roughness: 0.75 });
  const wingM = M({ color: o.wing ?? 0x8ad07a, roughness: 0.8, side: THREE.DoubleSide });
  const hornM = M({ color: o.horn ?? 0xf4ead0, roughness: 0.5, metalness: o.goldHorn ? 0.7 : 0 });
  const darkM = M({ color: 0x1a1410, roughness: 0.5 });
  // Rumpf
  const body = new THREE.Group(); body.position.y = 0.95; g.add(body);
  body.add(rb(1.0, 0.86, 1.75, bodyM, 0, 0, 0, 0.26));
  body.add(rb(0.78, 0.2, 1.4, bellyM, 0, -0.38, 0.05, 0.08));
  for (let i = 0; i < 5; i++) body.add(rb(0.8, 0.05, 0.18, M({ color: new THREE.Color(o.belly ?? 0xf0d890).multiplyScalar(0.8) }), 0, -0.49, -0.5 + i * 0.27, 0.02));
  // Rückenzacken
  const spikeM = M({ color: o.spike ?? o.horn ?? 0xf4ead0, roughness: 0.5 });
  for (let i = 0; i < 5; i++) { const sp = cone(0.09, 0.26, spikeM, 0, 0.5, -0.65 + i * 0.3, 4); sp.rotation.x = -0.25; body.add(sp); }
  // Beine
  const legs = [[-0.36, 0.55], [0.36, 0.55], [-0.36, -0.55], [0.36, -0.55]].map(([x, z]) => { const p = new THREE.Group(); p.position.set(x, -0.25, z); body.add(p);
    p.add(rb(0.32, 0.62, 0.34, bodyM, 0, -0.32, 0)); p.add(rb(0.36, 0.14, 0.44, bodyM, 0, -0.66, 0.05)); [-0.1, 0.02, 0.14].forEach(dx => { const cl = cone(0.04, 0.1, hornM, dx, -0.67, 0.29, 5); cl.rotation.x = Math.PI / 2; p.add(cl); }); return p; });
  // Sattel
  const saddle = new THREE.Group(); saddle.position.set(0, 0.45, -0.05); body.add(saddle);
  if (o.saddle) { const sm = M({ color: o.saddle, roughness: 0.6 }); saddle.add(rb(0.82, 0.1, 0.7, sm, 0, 0.02, 0)); saddle.add(rb(0.6, 0.22, 0.12, sm, 0, 0.12, 0.33)); saddle.add(rb(0.6, 0.16, 0.12, sm, 0, 0.1, -0.33));
    [-1, 1].forEach(s => { saddle.add(rb(0.04, 0.5, 0.08, M({ color: 0x3a2a1a }), s * 0.45, -0.22, 0)); saddle.add(rb(0.12, 0.04, 0.14, M({ color: 0xc8c8c8, metalness: 0.7, roughness: 0.3 }), s * 0.48, -0.47, 0)); });
    if (false) { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.fillStyle = '#111'; x.font = 'bold 84px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.saddleNum, 64, 70);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; [-1, 1].forEach(s => { const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), M({ map: t, transparent: true })); pl.position.set(s * 0.505, -0.12, -0.1); pl.rotation.y = s * Math.PI / 2; body.add(pl); }); } }
  // Hals (2 Glieder) + Kopf
  const neck = new THREE.Group(); neck.position.set(0, 0.25, 0.75); body.add(neck);
  neck.add(rb(0.5, 0.5, 0.62, bodyM, 0, 0.12, 0.22, 0.14)); neck.add(rb(0.36, 0.2, 0.5, bellyM, 0, -0.06, 0.32, 0.06));
  const neck2 = new THREE.Group(); neck2.position.set(0, 0.3, 0.5); neck.add(neck2);
  neck2.add(rb(0.44, 0.44, 0.56, bodyM, 0, 0.08, 0.18, 0.12)); neck2.add(cone(0.07, 0.2, spikeM, 0, 0.36, 0.1, 4));
  const head = new THREE.Group(); head.position.set(0, 0.22, 0.42); neck2.add(head);
  head.add(rb(0.7, 0.55, 0.62, bodyM, 0, 0.1, 0.05, 0.16));
  head.add(rb(0.5, 0.3, 0.62, bodyM, 0, 0.0, 0.55, 0.1));               // Schnauze oben
  [-0.12, 0.12].forEach(x => head.add(rb(0.08, 0.06, 0.04, darkM, x, 0.16, 0.8, 0.02)));   // Nasenlöcher
  const jaw = new THREE.Group(); jaw.position.set(0, -0.12, 0.25); head.add(jaw);
  jaw.add(rb(0.48, 0.14, 0.5, bellyM, 0, -0.04, 0.22, 0.05)); jaw.add(rb(0.44, 0.04, 0.44, M({ color: 0xc84a5a, roughness: 0.6 }), 0, 0.03, 0.2, 0.01));
  const tooth = M({ color: 0xffffff, roughness: 0.3 }); [-0.16, 0.16].forEach(x => { const t = cone(0.03, 0.08, tooth, x, -0.16, 0.7, 4); t.rotation.x = Math.PI; head.add(t); });
  // Augen: weiß, Pupille, Lid (Lid = Box in Hautfarbe, die von oben nach unten skaliert)
  const eyes = [], lids = [];
  [-1, 1].forEach(s => { const e = new THREE.Group(); e.position.set(s * 0.3, 0.24, 0.3); e.rotation.y = s * 0.45; e.scale.setScalar(1.25); head.add(e);
    e.add(rb(0.2, 0.2, 0.06, M({ color: 0xffffff, roughness: 0.3 }), 0, 0, 0, 0.03)); const pu = rb(0.1, 0.13, 0.04, M({ color: o.eye ?? 0x1a1410, roughness: 0.2 }), s * -0.015, -0.01, 0.03, 0.02); e.add(pu);
    e.add(rb(0.04, 0.04, 0.02, M({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.5 }), s * -0.04, 0.03, 0.055, 0.01));
    const lidP = new THREE.Group(); lidP.position.set(0, 0.11, 0.0); e.add(lidP); const lid = rb(0.24, 0.23, 0.14, bodyM, 0, -0.115, 0.03, 0.03); lidP.add(lid); lids.push(lidP); eyes.push(e);
    if (o.brows) { const b = rb(0.24, 0.07, 0.08, M({ color: o.brows, roughness: 0.9 }), s * 0.01, 0.15, 0.02, 0.03); b.rotation.z = s * -0.2; e.add(b); } });
  // Hörner + Ohrenkämme
  [-1, 1].forEach(s => { const h1 = cone(0.08, o.bigHorns ? 0.6 : 0.36, hornM, s * 0.22, 0.45, -0.15, 6); h1.rotation.set(-0.9, 0, s * -0.25); head.add(h1);
    const h2 = cone(0.06, 0.2, hornM, s * 0.33, 0.32, -0.1, 5); h2.rotation.set(-1.0, 0, s * -0.9); head.add(h2); });
  if (o.glasses) { const gm = M({ color: o.glasses, roughness: 0.3, metalness: 0.6 }); [-1, 1].forEach(s => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 20), gm); r.position.set(s * 0.3, 0.24, 0.42); r.rotation.y = s * 0.45; r.scale.setScalar(1.25); head.add(r); });
    head.add(rb(0.26, 0.03, 0.03, gm, 0, 0.27, 0.44, 0.01)); }
  if (o.whiskers) { const wm = M({ color: o.whiskers, roughness: 0.9 }); [-1, 1].forEach(s => { const w = rb(0.04, 0.04, 0.4, wm, s * 0.3, -0.05, 0.62, 0.02); w.rotation.set(0.5, s * 0.6, 0); head.add(w); }); }
  // Schal
  if (o.scarf) { const sm = M({ color: o.scarf, roughness: 0.95 }); neck.add(rb(0.6, 0.2, 0.7, sm, 0, 0.3, 0.25, 0.08)); const tail = rb(0.16, 0.5, 0.06, sm, 0.22, 0.08, 0.62, 0.03); tail.rotation.z = 0.15; neck.add(tail); [0.0, 0.12].forEach(y => neck.add(rb(0.62, 0.03, 0.72, M({ color: 0xffffff, roughness: 0.95 }), 0, 0.27 + y * 0.5, 0.25, 0.01))); }
  // Flügel
  const wings = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.42, 0.32, 0.35); body.add(p);
    const span = o.wingSpan ?? 1.8, dep = 1.1; const arm = rb(span * 0.55, 0.1, 0.1, bodyM, s * span * 0.27, 0.05, 0.1, 0.04); p.add(arm);
    const fore = new THREE.Group(); fore.position.set(s * span * 0.53, 0.05, 0.1); p.add(fore); fore.add(rb(span * 0.5, 0.08, 0.08, bodyM, s * span * 0.25, 0, 0, 0.03)); const claw = cone(0.04, 0.14, hornM, s * span * 0.5, 0, 0.04, 5); claw.rotation.z = s * -Math.PI / 2; fore.add(claw);
    const mem = new THREE.Mesh(wingGeo(span, dep), wingM); mem.scale.x = s; mem.position.set(0, 0.03, 0.05); mem.castShadow = true; p.add(mem);
    return p; });
  // Schwanz
  const tail = []; let par = body; let tz = -0.85; for (let i = 0; i < 5; i++) { const seg = new THREE.Group(); seg.position.set(0, i === 0 ? 0.05 : 0, i === 0 ? tz : -0.46); par.add(seg); const w = 0.46 - i * 0.07; seg.add(rb(w, w * 0.9, 0.5, bodyM, 0, 0, -0.22, w * 0.25)); if (i < 4) seg.add(cone(0.06, 0.16, spikeM, 0, w * 0.5, -0.22, 4)); tail.push(seg); par = seg; }
  { const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.2), spikeM); tip.scale.set(1.0, 0.3, 1.4); tip.position.set(0, 0, -0.55); tip.castShadow = true; tail[4].add(tip); }
  // API
  const U = root.userData;
  Object.assign(U, { g, body, neck, neck2, head, jaw, wings, tail, legs, lids, eyes, saddle, size: sz });
  U.flap = (a) => wings.forEach((w, i) => { const s = i ? 1 : -1; w.scale.set(1, 1, 1); w.rotation.set(0, 0, s * a); w.children[1].rotation.z = s * a * 0.6; });
  U.fold = () => wings.forEach((w, i) => { const s = i ? 1 : -1; w.scale.set(0.62, 1, 0.55); w.rotation.set(0, s * 1.25, s * 0.55); w.children[1].rotation.z = s * -0.15; });
  U.mouth = (k) => { jaw.rotation.x = 0.55 * k; };
  U.eyes = (k) => lids.forEach(l => l.scale.y = THREE.MathUtils.clamp(1 - k, 0.02, 1));
  U.tuck = (k) => legs.forEach((l, i) => l.rotation.x = (i < 2 ? -0.9 : 0.9) * k);
  U.neckPose = (rx, ry = 0) => { neck.rotation.set(rx, ry * 0.5, 0); neck2.rotation.set(rx * 0.6, ry * 0.5, 0); };
  U.headPose = (rx, ry = 0, rz = 0) => head.rotation.set(rx, ry, rz);
  U.tailSwing = (a, t = 0) => tail.forEach((s, i) => { s.rotation.y = Math.sin(t * 3 - i * 0.7) * a; s.rotation.x = 0.08; });
  U.reset = () => { U.flap(0); U.fold(); U.mouth(0); U.eyes(1); U.tuck(0); U.neckPose(-0.5); U.headPose(0.2); U.tailSwing(0.1); body.rotation.set(0, 0, 0); body.position.y = 0.95; };
  // Welt-Position des Sattels (für Reiter)
  U.seatW = () => { root.updateMatrixWorld(true); return saddle.getWorldPosition(new THREE.Vector3()); };
  U.headW = () => { root.updateMatrixWorld(true); return head.getWorldPosition(new THREE.Vector3()); };
  U.mouthW = () => { root.updateMatrixWorld(true); return head.localToWorld(new THREE.Vector3(0, -0.02, 0.8)); };
  U.reset();
  return root;
}
