// Staffel 2: Lena (18) – gleiche Figurenbasis wie Daniel (daniel.js), dazu lange Haare, Wimpern, Lippen, Hoodie mit Kapuze (auf/ab),
// Kater Brösel und Requisiten (Handy, Chipstüte, Pizza). LENA_TAG1 = Stand Folge 1.
import * as THREE from 'three';
import { TAG1 } from './daniel.js';
import { M, box, cyl, sphere } from './tex.js';

export const LENA_TAG1 = { ...TAG1, pickel: 0.5, fettHaut: 0.75, augenringe: 1, blass: 0.7, muede: 0.55, haarFett: 1, frisur: 'lang', haarFarbe: 0xb88a52, haarFarbeFett: 0x6a5232,
  bart: 0, monobraue: 0.45, bauchhaare: 0, rueckenhaare: 0, bauch: 0.22, doppelkinn: 0, buckel: 0.85, fliegen: 0.43, stink: 0.6, zaehne: 0.55, naegel: 0.5, flecken: 1,
  oberteil: 'hoodie', shirtFarbe: '#8a7a96', hose: 'jogger', schuhe: 'socken', headset: false, brille: 'alt', hautfarbe: 0 };

const V = (...a) => new THREE.Vector3(...a);
function tube(pts, r, m, seg = 24) { const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 6, false), m); t.castShadow = true; return t; }

export function addLena(d, o = {}) {
  const U = d.userData, st = U.state, H = U.head, T = U.torso;
  const fat = st.haarFett ?? 0; const hc = new THREE.Color(st.haarFarbe).lerp(new THREE.Color(st.haarFarbeFett), fat);
  const hm = M({ color: hc, roughness: 0.75 - 0.5 * fat, envMapIntensity: 0.4 + 0.8 * fat });
  // lange Haare hinten (bis zu den Schulterblättern) – verklumpte Strähnen
  const back = new THREE.Group(); H.add(back); U.hairBack = back;
  const bk = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.2, 6, 16), hm); bk.scale.set(1.12, 1.0, 0.42); bk.position.set(0, 0.06, -0.095); bk.castShadow = true; back.add(bk);
  for (let k = 0; k < 9; k++) { const x0 = (k - 4) * 0.034; const z0 = -0.12 + Math.abs(k - 4) * 0.008; back.add(tube([V(x0 * 0.9, 0.2, z0), V(x0, 0.05, z0 - 0.02), V(x0 * 1.05 + Math.sin(k) * 0.01, -0.1 - (k % 3) * 0.02, z0 - 0.01)], 0.022 - fat * 0.006, hm, 12)); }
  // Wimpern + feinere Brauen + Lippen
  const lm = M({ color: 0x1a1210, roughness: 0.6 });
  U.eyes.forEach((g, i) => { const s = i ? 1 : -1; for (let k = 0; k < 3; k++) { const a = 0.35 + k * 0.28; const l = box(0.003, 0.016, 0.003, lm, s * (0.012 + k * 0.011), 0.034 - k * 0.004, 0.022 - k * 0.006); l.rotation.z = -s * a; g.add(l); } });
  U.brows?.forEach(b => b.scale.set(0.85, 0.55, 0.7));
  const lip = U.lipU?.material; if (lip) lip.color.lerp(new THREE.Color(0xc86a72), 0.35);
  // Hoodie-Teile: Bauchtasche, Kordeln, Bündchen
  const hcol = new THREE.Color(st.shirtFarbe || '#8a7a96'); const hd = M({ color: hcol.clone().multiplyScalar(0.92), roughness: 0.95 });
  const pocket = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.2, 4, 12), hd); pocket.rotation.z = Math.PI / 2; pocket.scale.set(1, 1, 0.22); pocket.position.set(0, 0.1, 0.165 + st.bauch * 0.03); T.add(pocket); U.pocket = pocket;
  const cm = M({ color: 0xf2ece0, roughness: 0.8 }); U.cords = [];
  for (const s of [-1, 1]) { const c = new THREE.Group(); c.add(cyl(0.005, 0.005, 0.17, cm, 0, -0.085, 0, 6), cyl(0.007, 0.007, 0.025, M({ color: 0xb8b8c0, metalness: 0.7, roughness: 0.3 }), 0, -0.18, 0, 8)); c.position.set(s * 0.04, 0.565, 0.13); c.rotation.x = -0.15; T.add(c); U.cords.push(c); }
  // Kapuze unten (liegt im Nacken)
  const hoodDown = new THREE.Group(); T.add(hoodDown); U.hoodDown = hoodDown;
  { const hm2 = M({ color: hcol, roughness: 0.95 }); const sh = new THREE.Mesh(new THREE.SphereGeometry(0.17, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), hm2); sh.material.side = THREE.DoubleSide; sh.scale.set(1.0, 0.42, 0.7); sh.rotation.x = -2.1; sh.position.set(0, 0.56, -0.11); sh.castShadow = true; hoodDown.add(sh);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 8, 30, Math.PI), hd); rim.rotation.set(-1.2, 0, 0); rim.position.set(0, 0.6, -0.02); hoodDown.add(rim); }
  // Kapuze oben (Schale um den Kopf, vorne offen)
  const hoodUp = new THREE.Group(); H.add(hoodUp); U.hoodUp = hoodUp;
  { const R = 0.228, G = 0.72, TH = Math.PI * 0.74; const hm2 = M({ color: hcol, roughness: 0.95 });
    const shell = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 24, Math.PI / 2 + G, Math.PI * 2 - 2 * G, 0, TH), hm2); shell.material.side = THREE.DoubleSide; shell.castShadow = true; shell.receiveShadow = true; hoodUp.add(shell);
    const pt = (phi, th) => V(-Math.cos(phi) * Math.sin(th) * R, Math.cos(th) * R, Math.sin(phi) * Math.sin(th) * R);
    const edge = []; for (let k = 0; k <= 16; k++) edge.push(pt(Math.PI / 2 + G, TH * (1 - k / 16))); for (let k = 1; k <= 16; k++) edge.push(pt(Math.PI / 2 - G, TH * k / 16));
    const rim = tube(edge, 0.016, hd, 64); hoodUp.add(rim);
    hoodUp.position.set(0, 0.165, -0.012); hoodUp.rotation.x = 0.12; hoodUp.scale.set(1, 1.08, 1.05); }
  U.setHood = (up) => { hoodUp.visible = !!up; hoodDown.visible = !up; U.hairCap && (U.hairCap.visible = true); };
  U.setHood(o.hood !== false);
  return d;
}

// ---------- Kater Brösel (rot getigert, rundlich) ----------
function tabbyTex() { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#e8963a'; x.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 12; i++) { x.fillStyle = 'rgba(170,80,20,0.55)'; x.beginPath(); const u = i * 44 + 10; x.moveTo(u, 0); x.bezierCurveTo(u + 20, 80, u - 15, 170, u + 8, 256); x.lineTo(u + 22, 256); x.bezierCurveTo(u + 2, 170, u + 36, 80, u + 18, 0); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; }
export function makeCat() {
  const g = new THREE.Group(); g.name = 'Broesel'; const fur = M({ map: tabbyTex(), roughness: 0.9 }), cream = M({ color: 0xf6e2c0, roughness: 0.9 }), pink = M({ color: 0xe88a96, roughness: 0.5 });
  const body = new THREE.Group(); g.add(body); const U = g.userData; U.body = body;
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.13, 28, 18), fur); torso.scale.set(0.95, 0.85, 1.35); torso.position.set(0, 0.15, 0); torso.castShadow = true; body.add(torso);
  body.add(sphere(0.085, cream, 0, 0.12, 0.1, 16)).children.at(-1).scale.set(1, 0.9, 0.9);
  const head = new THREE.Group(); head.position.set(0, 0.27, 0.15); body.add(head); U.head = head;
  const furH = M({ color: 0xe8963a, roughness: 0.9 }); const sk = new THREE.Mesh(new THREE.SphereGeometry(0.095, 28, 20), furH); for (let k = -1; k <= 1; k++) { const st2 = box(0.012, 0.05, 0.01, M({ color: 0xb05a1a, roughness: 0.9 }), k * 0.025, 0.06, 0.07); st2.rotation.x = -0.7; st2.rotation.z = k * 0.25; head.add(st2); } sk.scale.set(1.12, 0.95, 0.95); sk.castShadow = true; head.add(sk);
  const muz = sphere(0.045, cream, 0, -0.03, 0.07, 14); muz.scale.set(1.3, 0.8, 0.8); head.add(muz);
  head.add(sphere(0.012, pink, 0, -0.012, 0.105, 10));
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.07, 4), furH); ear.position.set(s * 0.058, 0.085, -0.005); ear.rotation.set(-0.15, s * 0.8, s * -0.35); ear.castShadow = true; head.add(ear);
    const ein = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.045, 4), pink); ein.position.set(s * 0.058, 0.08, 0.01); ein.rotation.copy(ear.rotation); head.add(ein);
    const eye = new THREE.Group(); eye.position.set(s * 0.04, 0.012, 0.078); head.add(eye); eye.add(sphere(0.022, M({ color: 0x9ad03a, roughness: 0.2 }), 0, 0, 0, 14)); const pu = box(0.006, 0.03, 0.006, M({ color: 0x0a0a0a }), 0, 0, 0.019); eye.add(pu); eye.add(sphere(0.005, new THREE.MeshBasicMaterial({ color: 0xffffff }), -0.006, 0.008, 0.02, 6)); U['eye' + s] = eye;
    for (let k = 0; k < 3; k++) { const w = cyl(0.0012, 0.0012, 0.09, M({ color: 0xffffff }), s * 0.08, -0.025 + k * 0.01, 0.08, 4); w.rotation.z = Math.PI / 2 + s * (k - 1) * 0.15; head.add(w); } }
  U.legs = []; for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const l = new THREE.Group(); l.position.set(sx * 0.06, 0.1, sz * 0.09); body.add(l); const lg = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.07, 4, 10), fur); lg.position.y = -0.05; lg.castShadow = true; l.add(lg); l.add(sphere(0.03, cream, 0, -0.095, 0.01, 10)); U.legs.push(l); }
  const tailPts = [V(0, 0.18, -0.16), V(0, 0.24, -0.26), V(0.04, 0.36, -0.3), V(0.08, 0.42, -0.24)]; const tail = tube(tailPts, 0.022, fur, 24); body.add(tail); U.tail = tail;
  U.pose = (p = 'stand', t = 0) => { // stand | walk | sit | lie
    body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); U.legs.forEach((l, i) => { l.rotation.set(0, 0, 0); l.position.y = 0.1; });
    if (p === 'walk') U.legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 9 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.5; });
    if (p === 'sit') { body.rotation.x = -0.55; body.position.set(0, 0.04, -0.03); head.rotation.x = 0.5; U.legs[2].rotation.x = 1.2; U.legs[3].rotation.x = 1.2; U.legs[0].rotation.x = 0.45; U.legs[1].rotation.x = 0.45; }
    if (p === 'lie') { body.position.y = -0.07; U.legs.forEach((l, i) => { l.rotation.x = i < 2 ? -1.3 : 1.3; }); head.rotation.x = 0.1; }
    tail.rotation.z = Math.sin(t * 2.3) * 0.15; g.updateMatrixWorld(true); };
  U.pose('stand'); return g;
}

// ---------- Handy mit Bildschirm-Textur (Canvas wird von außen bemalt) ----------
export function makePhone() {
  const g = new THREE.Group(); const c = document.createElement('canvas'); c.width = 270; c.height = 560; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  g.add(box(0.075, 0.155, 0.01, M({ color: 0x1a1a22, roughness: 0.3, metalness: 0.4 }), 0, 0, 0, 0.008));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.142), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); scr.position.z = 0.0055; g.add(scr);
  const glow = new THREE.PointLight(0x9ab8ff, 0, 1.2, 2); glow.position.set(0, 0, 0.12); g.add(glow);
  g.userData = { canvas: c, ctx: c.getContext('2d'), tex: t, glow, scr }; return g;
}
