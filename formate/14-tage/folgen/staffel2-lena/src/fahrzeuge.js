// Fahrzeuge fürs Staffelende (Abstimmung LIMOUSINE / FAHRRAD, F14 v2 / F15 v2 / F16):
// stretchLimo(farbe) → weiße Stretch-Limousine, vorne = +x, Länge ≈ 6,6 m, Breite 1,9 m, Boden y = 0. userData.len
// fahrrad(farbe)     → Damen-Hollandrad mit Weidenkorb vorne, vorne = +x, Räder auf y = 0. userData.korb = lokale Korb-Mitte (Boden), userData.sattel, userData.lenker
import * as THREE from 'three';
import { M, box, cyl, sphere } from './tex.js';
const V = (...a) => new THREE.Vector3(...a);
function shape(pts) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; }
// Röhre zwischen zwei Punkten
export function tube(a, b, r, m, seg = 10) { const d = b.clone().sub(a); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), seg), m); c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); c.castShadow = true; return c; }

export function stretchLimo(col = 0xf4f4f6) {
  const g = new THREE.Group(); const L = 6.6, Wd = 1.9;
  const paint = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.22, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 });
  const tint = new THREE.MeshPhysicalMaterial({ color: 0x14161c, roughness: 0.05, metalness: 0.6, clearcoat: 1 });
  const chrome = M({ color: 0xe0e4ea, metalness: 0.95, roughness: 0.12 }), dark = M({ color: 0x18191d, roughness: 0.6 }), tyre = M({ color: 0x141414, roughness: 0.9 });
  const x0 = -L / 2, x1 = L / 2;
  // Unterteil (Seitenprofil extrudiert, abgerundete Kanten)
  const low = shape([[x0 + 0.05, 0.3], [x1 - 0.12, 0.3], [x1, 0.42], [x1, 0.72], [x1 - 0.35, 0.86], [x0 + 0.9, 0.9], [x0 + 0.1, 0.88], [x0, 0.75], [x0, 0.42]]);
  const gl = new THREE.ExtrudeGeometry(low, { depth: Wd - 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4, curveSegments: 6 }); gl.translate(0, 0, -(Wd - 0.1) / 2);
  const body = new THREE.Mesh(gl, paint); body.castShadow = true; body.receiveShadow = true; g.add(body);
  // Dach + Fensterband: Kabine von Windschutzscheibe (x1−1,25) bis Heck (x0+0,55)
  const cab = shape([[x0 + 0.45, 0.9], [x1 - 1.0, 0.9], [x1 - 1.75, 1.38], [x0 + 0.85, 1.4], [x0 + 0.5, 1.32]]);
  const cg = new THREE.ExtrudeGeometry(cab, { depth: Wd - 0.36, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3 }); cg.translate(0, 0, -(Wd - 0.36) / 2);
  const cabin = new THREE.Mesh(cg, tint); cabin.castShadow = true; g.add(cabin);
  // Dach in Wagenfarbe (dünne Platte oben) + Säulen in Wagenfarbe → getönte Fensterreihe
  const roof = shape([[x0 + 0.78, 1.33], [x1 - 1.78, 1.33], [x1 - 1.72, 1.43], [x0 + 0.84, 1.45]]);
  const rg = new THREE.ExtrudeGeometry(roof, { depth: Wd - 0.3, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 3 }); rg.translate(0, 0, -(Wd - 0.3) / 2); const rf = new THREE.Mesh(rg, paint); rf.castShadow = true; g.add(rf);
  for (const px of [x1 - 2.25, 0.9, -0.6, -1.9, x0 + 0.95]) for (const sz of [-1, 1]) g.add(box(0.09, 0.44, 0.02, paint, px, 1.13, sz * (Wd / 2 - 0.16)));
  // Chromleisten, Türgriffe, Kühlergrill, Scheinwerfer, Rücklichter
  for (const sz of [-1, 1]) { g.add(box(L - 0.5, 0.025, 0.02, chrome, 0, 0.62, sz * (Wd / 2 + 0.005))); for (const px of [1.2, -0.2, -1.6]) g.add(box(0.14, 0.03, 0.03, chrome, px, 0.78, sz * (Wd / 2 + 0.01)));
    const ml = box(0.12, 0.05, 0.16, chrome, x1 - 1.55, 1.0, sz * (Wd / 2 + 0.06)); g.add(ml); }
  g.add(box(0.03, 0.22, 1.0, chrome, x1 + 0.03, 0.56, 0)); for (let i = 0; i < 6; i++) g.add(box(0.035, 0.012, 0.92, dark, x1 + 0.045, 0.47 + i * 0.035, 0));
  for (const sz of [-1, 1]) { const hl = box(0.04, 0.1, 0.3, M({ color: 0xffffff, emissive: 0xfff4d8, emissiveIntensity: 0.6, roughness: 0.1 }), x1 + 0.01, 0.66, sz * 0.66); g.add(hl);
    g.add(box(0.04, 0.12, 0.26, M({ color: 0xc81a2a, emissive: 0x8a0a12, emissiveIntensity: 0.5, roughness: 0.2 }), x0 - 0.01, 0.7, sz * 0.7)); }
  g.add(box(0.12, 0.1, Wd + 0.04, chrome, x1 - 0.02, 0.32, 0)); g.add(box(0.12, 0.1, Wd + 0.04, chrome, x0 + 0.02, 0.32, 0));
  // Kühlerfigur-Stern + Nummernschild „ABI 26“
  g.add(sphere(0.03, chrome, x1 - 0.32, 0.92, 0, 10));
  { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#f4f4ee'; x.fillRect(0, 0, 256, 64); x.strokeStyle = '#111'; x.lineWidth = 4; x.strokeRect(2, 2, 252, 60); x.fillStyle = '#2a5ab8'; x.fillRect(4, 4, 30, 56); x.fillStyle = '#111'; x.font = 'bold 40px Poppins'; x.textAlign = 'center'; x.fillText('ABI 26', 145, 46);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const p = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.105), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })); p.rotation.y = Math.PI / 2; p.position.set(x1 + 0.1, 0.35, 0); g.add(p); }
  // Räder (vorne, hinten + Zusatzachse)
  const wheel = (px, sz) => { const w = new THREE.Group(); const ty = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.11, 12, 28), tyre); w.add(ty); const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 24), chrome); rim.rotation.x = Math.PI / 2; w.add(rim);
    for (let i = 0; i < 5; i++) { const sp = box(0.03, 0.17, 0.02, M({ color: 0xa8acb4, metalness: 0.8, roughness: 0.3 }), 0, 0.085, 0); const h = new THREE.Group(); h.add(sp); h.rotation.z = i * Math.PI * 2 / 5; h.position.z = 0.035 * sz; w.add(h); }
    w.position.set(px, 0.38, sz * (Wd / 2 - 0.12)); w.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.add(w);
    const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.2, 24, 1, true, 0, Math.PI), dark); arch.rotation.set(Math.PI / 2, 0, 0); arch.position.set(px, 0.38, sz * (Wd / 2 - 0.12)); g.add(arch); };
  for (const px of [x1 - 1.0, x0 + 1.0, x0 + 2.0]) for (const sz of [-1, 1]) wheel(px, sz);
  // pinke Schleife auf der Motorhaube (Ball-Deko)
  const pink = M({ color: 0xff5aa0, roughness: 0.45 }); const bow = new THREE.Group(); for (const s of [-1, 1]) { const l = sphere(0.12, pink, s * 0.12, 0, 0, 12); l.scale.set(1.3, 0.55, 0.7); bow.add(l); } bow.add(sphere(0.06, pink, 0, 0, 0, 10)); bow.position.set(x1 - 0.7, 0.93, 0); g.add(bow);
  for (const sz of [-1, 1]) g.add(box(2.0, 0.008, 0.06, pink, x1 - 1.5, 0.905, sz * 0.25));
  g.userData.len = L; return g;
}

export function fahrrad(col = 0x7ad8c8) {
  const g = new THREE.Group(); const frame = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.3, metalness: 0.3, clearcoat: 0.8 });
  const chrome = M({ color: 0xd8dce2, metalness: 0.9, roughness: 0.2 }), tyre = M({ color: 0x1a1a1a, roughness: 0.85 }), dark = M({ color: 0x2a2620, roughness: 0.6 }), cream = M({ color: 0xf2e8d6, roughness: 0.5 });
  const R = 0.34, wb = 1.08; const rear = V(-wb / 2, R, 0), front = V(wb / 2, R, 0);
  const wheel = (c) => { const w = new THREE.Group(); w.position.copy(c); w.add(new THREE.Mesh(new THREE.TorusGeometry(R - 0.02, 0.022, 10, 40), tyre)); w.add(new THREE.Mesh(new THREE.TorusGeometry(R - 0.045, 0.008, 6, 40), chrome));
    for (let i = 0; i < 18; i++) { const a = i * Math.PI * 2 / 18; const sp = tube(V(0, 0, (i % 2 ? 1 : -1) * 0.02), V(Math.cos(a) * (R - 0.05), Math.sin(a) * (R - 0.05), 0), 0.0025, chrome, 4); sp.castShadow = false; w.add(sp); }
    w.add(cyl(0.025, 0.025, 0.07, chrome, 0, 0, 0, 12)).children.at(-1).rotation.x = Math.PI / 2; w.traverse(o => { if (o.isMesh && o.geometry.type === 'TorusGeometry') o.castShadow = true; }); g.add(w); return w; };
  g.userData.wheels = [wheel(rear), wheel(front)];
  // Damenrahmen: tiefer Einstieg
  const bb = V(-0.02, 0.3, 0), seatT = V(-0.2, 0.86, 0), head = V(0.42, 0.9, 0), headLow = V(0.39, 0.74, 0);
  for (const [a, b, r] of [[bb, seatT, 0.019], [bb, headLow, 0.022], [V(0.06, 0.36, 0), V(0.4, 0.8, 0), 0.016], [headLow, head, 0.022]]) g.add(tube(a, b, r, frame));
  for (const sz of [-1, 1]) { g.add(tube(V(rear.x, rear.y, sz * 0.05), V(bb.x, bb.y, sz * 0.04), 0.011, frame)); g.add(tube(V(rear.x, rear.y, sz * 0.05), V(seatT.x + 0.02, seatT.y - 0.06, sz * 0.02), 0.011, frame));
    g.add(tube(V(head.x - 0.01, head.y - 0.18, sz * 0.03), V(front.x, front.y, sz * 0.05), 0.012, chrome)); }
  // Schutzbleche (Bögen), Kettenschutz, Gepäckträger
  const fender = (c, a0, a1) => { const f = new THREE.Mesh(new THREE.TorusGeometry(R + 0.03, 0.03, 4, 24, a1 - a0), cream); f.scale.z = 0.8; f.rotation.z = a0; f.position.copy(c); f.castShadow = true; g.add(f); };
  fender(rear, 0.15, 2.4); fender(front, 0.6, 2.9);
  const cg = box(0.5, 0.11, 0.015, cream, -0.28, 0.33, 0.06, 0.03); g.add(cg);
  g.add(box(0.36, 0.012, 0.14, chrome, -0.52, 0.72, 0)); g.add(tube(V(-0.36, 0.72, 0.06), V(rear.x, rear.y + 0.02, 0.06), 0.006, chrome)); g.add(tube(V(-0.36, 0.72, -0.06), V(rear.x, rear.y + 0.02, -0.06), 0.006, chrome));
  // Tretlager, Kurbeln, Pedale
  g.add(cyl(0.07, 0.07, 0.02, chrome, bb.x, bb.y, 0.07, 18)).children.at(-1).rotation.x = Math.PI / 2;
  for (const sz of [-1, 1]) { const a = sz > 0 ? 0.6 : 0.6 + Math.PI; const pe = V(bb.x + Math.cos(a) * 0.16, bb.y + Math.sin(a) * 0.16, sz * 0.1); g.add(tube(V(bb.x, bb.y, sz * 0.08), pe, 0.01, chrome)); g.add(box(0.1, 0.02, 0.07, dark, pe.x, pe.y, pe.z + sz * 0.03)); }
  // Sattel (breit, braun) + Sattelstütze
  const st = V(-0.22, 0.95, 0); g.add(tube(seatT, st, 0.013, chrome)); const sad = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 12), M({ color: 0x6a3e22, roughness: 0.55 })); sad.scale.set(1.15, 0.28, 0.85); sad.position.copy(st).add(V(0, 0.03, 0)); sad.castShadow = true; g.add(sad); g.userData.sattel = st.clone().add(V(0, 0.06, 0));
  // geschwungener Lenker mit Griffen + Klingel
  const lb = V(0.38, 1.04, 0); g.add(tube(head, lb, 0.014, chrome));
  for (const sz of [-1, 1]) { const m1 = V(0.32, 1.06, sz * 0.18), e = V(0.2, 1.05, sz * 0.3); g.add(tube(lb, m1, 0.011, chrome)); g.add(tube(m1, e, 0.011, chrome)); const gr = tube(e, V(0.12, 1.04, sz * 0.32), 0.017, M({ color: 0x5a3a22, roughness: 0.6 })); g.add(gr); }
  g.add(cyl(0.022, 0.022, 0.018, chrome, 0.3, 1.08, -0.14, 14)); g.userData.lenker = lb.clone();
  // Scheinwerfer
  g.add(cyl(0.035, 0.03, 0.06, chrome, head.x + 0.06, 0.86, 0, 14)).children.at(-1).rotation.z = Math.PI / 2;
  // Weidenkorb vorne (vor dem Lenker auf dem Gepäckträger-Bügel)
  const wv = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#b8864a'; x.fillRect(0, 0, 256, 128);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 16; i++) { x.fillStyle = (i + j) % 2 ? '#c89a5a' : '#9a6a32'; x.beginPath(); x.ellipse(i * 16 + 8, j * 16 + 8, 8, 6, 0, 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(60,36,14,0.6)'; x.lineWidth = 2; for (let i = 0; i <= 16; i++) { x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16, 128); x.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); return t; })();
  const korb = new THREE.Group(); korb.position.set(0.62, 0.86, 0); g.add(korb);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.22, 24, 1, true), new THREE.MeshStandardMaterial({ map: wv, roughness: 0.85, side: THREE.DoubleSide })); wall.scale.set(0.85, 1, 1.15); wall.position.y = 0.11; wall.castShadow = true; korb.add(wall);
  const bot = cyl(0.17, 0.17, 0.015, M({ color: 0x9a6a32, roughness: 0.9 }), 0, 0.005, 0, 24); bot.scale.set(0.85, 1, 1.15); korb.add(bot);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.016, 8, 32), M({ color: 0x8a5a2a, roughness: 0.8 })); rim.rotation.x = Math.PI / 2; rim.scale.set(0.85, 1.15, 1); rim.position.y = 0.22; korb.add(rim);
  g.add(tube(V(0.45, 0.99, 0), V(0.5, 0.95, 0), 0.01, chrome)); g.add(tube(V(0.62, 0.86, 0), V(front.x + 0.02, front.y + 0.04, 0), 0.008, chrome));
  // kleine Blume am Korb
  const fl = new THREE.Group(); for (let i = 0; i < 5; i++) { const p = sphere(0.025, M({ color: 0xff8ac8, roughness: 0.5 }), Math.cos(i * 1.257) * 0.03, Math.sin(i * 1.257) * 0.03, 0, 8); p.scale.z = 0.4; fl.add(p); } fl.add(sphere(0.018, M({ color: 0xffd43b }), 0, 0, 0.01, 8)); fl.rotation.y = Math.PI / 2; fl.position.set(0.81, 0.98, 0); g.add(fl);
  // Ständer
  g.add(tube(V(-0.12, 0.3, 0.06), V(-0.2, 0.0, 0.2), 0.01, chrome));
  g.userData.korb = V(0.62, 0.87, 0); return g;
}
