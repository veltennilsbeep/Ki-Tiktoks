// Requisiten für die letzte Abstimmung LIMOUSINE / FAHRRAD (F14 v2 / F15 v2, Nils 23.12. abends) und F16.
// makeLimo(): schwarze Stretch-Limousine, echte Größe (Länge 6,6 m, Höhe 1,45 m), vorne = +x, Mitte bei x 0, Boden y 0.
// makeFahrrad(): Damen-Hollandrad mint mit Weidenkorb vorne (userData.korb = Gruppe, in die man Brösel setzt), vorne = +x, Länge ~1,75 m.
import * as THREE from 'three';
import { M, box, cyl, sphere } from './tex.js';
function shape(pts) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; }
function tube(a, b, r, m) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const d = B.clone().sub(A); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 12), m);
  c.position.copy(A).add(B).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); c.castShadow = true; return c; }
function wheel(R, tyreW, rimM, tyreM, spokeM, nSp = 24) { const g = new THREE.Group();
  const t = new THREE.Mesh(new THREE.TorusGeometry(R, tyreW, 12, 48), tyreM); t.castShadow = true; g.add(t);
  const r = new THREE.Mesh(new THREE.TorusGeometry(R - tyreW * 1.1, tyreW * 0.35, 8, 48), rimM); g.add(r);
  for (let i = 0; i < nSp; i++) { const a = i / nSp * Math.PI * 2; g.add(tube([0, 0, (i % 2 ? 1 : -1) * 0.02], [Math.cos(a) * (R - tyreW), Math.sin(a) * (R - tyreW), 0], 0.0025, spokeM)); }
  g.add(cyl(0.035, 0.035, 0.08, rimM, 0, 0, 0, 14).rotateX(Math.PI / 2)); return g; }

export function makeLimo(o = {}) {
  const g = new THREE.Group(); g.name = 'Limo';
  const paint = new THREE.MeshPhysicalMaterial({ color: o.farbe ?? 0x0c0c10, roughness: 0.22, metalness: 0.45, clearcoat: 1, clearcoatRoughness: 0.08 });
  const tint = new THREE.MeshPhysicalMaterial({ color: 0x14161c, roughness: 0.05, metalness: 0.6, clearcoat: 1, side: THREE.DoubleSide });   // getönte Scheiben (undurchsichtig)
  const chrome = M({ color: 0xe0e4ea, metalness: 0.95, roughness: 0.12 }), tyre = M({ color: 0x121212, roughness: 0.9 }), rim = M({ color: 0xc8ccd4, metalness: 0.9, roughness: 0.2 });
  const lightW = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4d8, emissiveIntensity: 1.4 }), lightR = new THREE.MeshStandardMaterial({ color: 0xc81a1a, emissive: 0xff2020, emissiveIntensity: 0.8 });
  const L = 6.6, W = 1.9, hx = L / 2;
  // Unterteil (Seitenprofil extrudiert): lange Motorhaube vorne, Kofferraum hinten
  const low = new THREE.ExtrudeGeometry(shape([[-hx, 0.3], [hx - 0.05, 0.3], [hx + 0.05, 0.5], [hx, 0.78], [hx - 1.2, 0.88], [-hx + 0.9, 0.9], [-hx + 0.02, 0.84], [-hx - 0.04, 0.55]]), { depth: W, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 });
  low.translate(0, 0, -W / 2); const body = new THREE.Mesh(low, paint); body.castShadow = true; body.receiveShadow = true; g.add(body);
  // Kabine: lang gestreckt, Front- und Heckscheibe schräg
  const cab = new THREE.ExtrudeGeometry(shape([[hx - 1.25, 0.88], [hx - 2.05, 1.42], [-hx + 1.55, 1.42], [-hx + 0.95, 0.9]]), { depth: W - 0.18, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 });
  cab.translate(0, 0, -(W - 0.18) / 2); const cb = new THREE.Mesh(cab, paint); cb.castShadow = true; g.add(cb);
  // Scheiben: Seitenfenster-Reihe (6 Fenster je Seite), Front, Heck
  for (const sz of [-1, 1]) { const z = sz * ((W - 0.18) / 2 + 0.045);
    const xs = [[hx - 2.0, hx - 1.38], [hx - 2.75, hx - 2.1], [hx - 3.55, hx - 2.85], [hx - 4.35, hx - 3.65], [-hx + 2.2, hx - 4.45], [-hx + 1.55, -hx + 2.1]];
    xs.forEach(([a, b], i) => { const top = 1.36, bot = 0.97; let pts = [[a, bot], [b, bot], [b, top], [a, top]];
      if (i === 0) pts = [[a, bot], [b + 0.42, bot], [b + 0.02, top], [a, top]]; if (i === xs.length - 1) pts = [[a + 0.42, bot], [b, bot], [b, top], [a + 0.05, top]];
      const m = new THREE.Mesh(new THREE.ShapeGeometry(shape(pts)), tint); m.position.z = z; if (sz < 0) m.rotation.y = Math.PI, m.scale.x = -1; g.add(m); });
    g.add(box(L - 0.5, 0.035, 0.02, chrome, -0.05, 0.94, sz * (W / 2 + 0.055)));          // Chromleiste unter den Fenstern
    g.add(box(L - 0.6, 0.05, 0.02, chrome, -0.05, 0.42, sz * (W / 2 + 0.055)));           // Chromleiste unten
    for (const x of [hx - 2.4, hx - 4.0, -hx + 1.8]) g.add(box(0.14, 0.03, 0.03, chrome, x, 0.82, sz * (W / 2 + 0.06)));   // Türgriffe
    for (const x of [hx - 2.12, hx - 3.65, -hx + 1.48]) g.add(box(0.012, 0.5, 0.012, M({ color: 0x050506 }), x, 0.62, sz * (W / 2 + 0.052)));   // Türfugen
  }
  // Front-/Heckscheibe als dünne getönte Platten auf den schrägen Kabinenflächen
  const glassOn = (x0, y0, x1, y1, out) => { const L2 = Math.hypot(x1 - x0, y1 - y0); const m = box(L2 - 0.06, 0.012, W - 0.34, tint, (x0 + x1) / 2, (y0 + y1) / 2, 0); m.rotation.z = Math.atan2(y1 - y0, x1 - x0); const nx = -(y1 - y0) / L2 * out, ny = (x1 - x0) / L2 * out; m.position.x += nx; m.position.y += ny; g.add(m); };
  glassOn(hx - 1.25, 0.88, hx - 2.05, 1.42, -0.05); glassOn(-hx + 0.95, 0.9, -hx + 1.55, 1.42, 0.05);
  // Kühlergrill, Scheinwerfer, Rückleuchten, Stoßstangen, Stern-Ornament
  g.add(box(0.06, 0.24, 0.9, chrome, hx + 0.06, 0.6, 0, 0.02)); for (let i = 0; i < 6; i++) g.add(box(0.07, 0.018, 0.84, M({ color: 0x1a1a1e }), hx + 0.065, 0.51 + i * 0.036, 0));
  for (const sz of [-1, 1]) { g.add(box(0.05, 0.1, 0.32, lightW, hx + 0.03, 0.66, sz * 0.7, 0.03)); g.add(box(0.05, 0.1, 0.3, lightR, -hx - 0.06, 0.68, sz * 0.72, 0.03)); }
  g.add(box(0.12, 0.1, W + 0.04, chrome, hx + 0.1, 0.36, 0, 0.04), box(0.12, 0.1, W + 0.04, chrome, -hx - 0.08, 0.38, 0, 0.04));
  g.add(cyl(0.004, 0.012, 0.08, chrome, hx - 0.15, 0.86, 0, 8));
  // Räder (vorne, hinten; bei der Länge kein Mittelrad)
  for (const x of [hx - 0.85, -hx + 0.95]) for (const sz of [-1, 1]) { const w = new THREE.Group(); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 28), tyre); t.rotation.x = Math.PI / 2; t.castShadow = true; w.add(t);
    const rr = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.25, 24), rim); rr.rotation.x = Math.PI / 2; w.add(rr); for (let i = 0; i < 5; i++) { const sp = box(0.03, 0.36, 0.02, M({ color: 0x8a8e96, metalness: 0.8, roughness: 0.3 }), 0, 0, 0.13 * sz); sp.rotation.z = i * Math.PI / 5; w.add(sp); }
    w.position.set(x, 0.34, sz * (W / 2 - 0.1)); g.add(w); }
  // Dach-Lichtband (Party-Limo) + rosa Schleife auf der Motorhaube (Abiball)
  for (let i = 0; i < 18; i++) { const c = [0xff8ac8, 0xffd43b, 0x8ad8ff][i % 3]; g.add(sphere(0.022, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.2 }), -hx + 1.75 + i * (L - 3.9) / 17, 1.47, 0, 10)); }
  if (o.schleife !== false) { const pink = new THREE.MeshStandardMaterial({ color: 0xff5aa8, roughness: 0.4, emissive: 0x801040, emissiveIntensity: 0.35 }); const sg = new THREE.Group(); sg.add(sphere(0.06, pink, 0, 0, 0, 14));
    for (const s of [-1, 1]) { const lp = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 10, 20), pink); lp.scale.set(1.3, 0.75, 0.6); lp.position.set(0, 0.02, s * 0.15); lp.rotation.y = Math.PI / 2; sg.add(lp); }
    sg.add(box(0.07, 0.012, W + 0.08, pink, 0, -0.045, 0)); sg.position.set(hx - 0.55, 0.88, 0); sg.rotation.z = -0.08; g.add(sg); }
  return g;
}

export function makeFahrrad(o = {}) {
  const g = new THREE.Group(); g.name = 'Fahrrad';
  const frameM = new THREE.MeshPhysicalMaterial({ color: o.farbe ?? 0x8ad8c0, roughness: 0.3, metalness: 0.3, clearcoat: 0.8 });
  const chrome = M({ color: 0xdfe3e8, metalness: 0.95, roughness: 0.15 }), tyre = M({ color: 0x1c1c1c, roughness: 0.9 }), black = M({ color: 0x1e1e22, roughness: 0.6 }), brown = M({ color: 0x6a3e24, roughness: 0.7 });
  const R = 0.34, wb = 1.08, fx = wb / 2, rx = -wb / 2, ay = R;
  for (const x of [fx, rx]) { const w = wheel(R, 0.022, chrome, tyre, chrome); w.position.set(x, ay, 0); g.add(w); }
  // Damenrahmen (tiefer Einstieg): Unterrohr gebogen, Sitzrohr, Kettenstreben, Gabel, Steuerrohr
  const bb = [-0.02, 0.27, 0], st = [-0.2, 0.86, 0], hd = [0.4, 0.83, 0], hd2 = [0.44, 0.7, 0];
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(...hd2), new THREE.Vector3(0.25, 0.42, 0), new THREE.Vector3(0.05, 0.3, 0), new THREE.Vector3(...bb)]);
  const down = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.022, 10), frameM); down.castShadow = true; g.add(down);
  const curve2 = new THREE.CatmullRomCurve3([new THREE.Vector3(0.43, 0.76, 0), new THREE.Vector3(0.22, 0.52, 0), new THREE.Vector3(-0.1, 0.5, 0), new THREE.Vector3(-0.16, 0.62, 0)]);
  const mid = new THREE.Mesh(new THREE.TubeGeometry(curve2, 24, 0.018, 10), frameM); mid.castShadow = true; g.add(mid);
  g.add(tube(bb, st, 0.02, frameM));
  for (const sz of [-1, 1]) { g.add(tube([bb[0], bb[1], sz * 0.03], [rx, ay, sz * 0.05], 0.012, frameM)); g.add(tube([st[0] + 0.02, st[1] - 0.12, sz * 0.03], [rx, ay, sz * 0.05], 0.011, frameM));
    g.add(tube([hd2[0], hd2[1], sz * 0.035], [fx, ay, sz * 0.05], 0.013, frameM)); }
  g.add(tube(hd2, hd, 0.026, frameM));
  // Lenker (Hollandrad, nach hinten geschwungen) + Griffe + Klingel
  const stem = [0.38, 1.02, 0]; g.add(tube(hd, stem, 0.014, chrome));
  const hb = new THREE.CatmullRomCurve3([new THREE.Vector3(0.14, 1.02, -0.3), new THREE.Vector3(0.32, 1.04, -0.22), new THREE.Vector3(0.39, 1.03, 0), new THREE.Vector3(0.32, 1.04, 0.22), new THREE.Vector3(0.14, 1.02, 0.3)]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(hb, 30, 0.012, 8), chrome)); for (const sz of [-1, 1]) g.add(tube([0.2, 1.02, sz * 0.285], [0.1, 1.015, sz * 0.31], 0.019, brown));
  g.add(cyl(0.025, 0.025, 0.02, chrome, 0.34, 1.06, 0.16, 14));
  // Sattel + Sattelstütze
  g.add(tube(st, [-0.22, 0.95, 0], 0.013, chrome)); const sad = new THREE.Mesh(new THREE.SphereGeometry(0.1, 18, 12), brown); sad.scale.set(1.3, 0.35, 0.95); sad.position.set(-0.25, 0.98, 0); sad.castShadow = true; g.add(sad);
  // Schutzbleche, Kettenschutz, Gepäckträger, Pedale, Ständer
  for (const x of [fx, rx]) { const f = new THREE.Mesh(new THREE.TorusGeometry(R + 0.04, 0.012, 6, 30, Math.PI * 0.95), frameM); f.scale.z = 4; f.position.set(x, ay, 0); f.rotation.z = x > 0 ? 0.1 : 0.05; g.add(f); }
  g.add(box(0.5, 0.08, 0.02, frameM, -0.27, 0.3, 0.07, 0.02));
  g.add(tube([-0.21, 0.82, 0], [-0.78, 0.74, 0], 0.01, black)); g.add(box(0.42, 0.012, 0.14, black, -0.56, 0.74, 0));
  for (const sz of [-1, 1]) { g.add(tube([-0.56, 0.74, sz * 0.07], [rx, ay, sz * 0.06], 0.008, black)); g.add(box(0.08, 0.015, 0.06, black, -0.02 + sz * 0.1, 0.27 - sz * 0.08, sz * 0.12)); }
  g.add(sphere(0.06, black, -0.02, 0.27, 0.05, 12)).children.at(-1).scale.z = 0.4;
  g.add(box(0.05, 0.04, 0.05, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0d0, emissiveIntensity: 0.6 }), 0.5, 0.86, 0, 0.015));   // Lampe
  // Weidenkorb vorne (auf dem Gepäckträger über dem Vorderrad)
  const korb = new THREE.Group(); korb.position.set(0.62, 0.92, 0); g.add(korb); g.userData.korb = korb;
  const wc = document.createElement('canvas'); wc.width = 128; wc.height = 128; { const x = wc.getContext('2d'); x.fillStyle = '#b8864a'; x.fillRect(0, 0, 128, 128);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = (i + j) % 2 ? '#a87438' : '#d0a060'; x.beginPath(); x.ellipse(i * 16 + 8, j * 16 + 8, 7, 5, 0, 0, 7); x.fill(); }
    x.strokeStyle = '#6a4420'; x.lineWidth = 3; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16, 128); x.stroke(); } }
  const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace; wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(3, 1.2);
  const wick = M({ map: wt, roughness: 0.85, side: THREE.DoubleSide });
  const bw = 0.36, bd = 0.3, bh = 0.22;
  korb.add(box(bw, 0.02, bd, wick, 0, 0, 0)); for (const s of [-1, 1]) { korb.add(box(bw, bh, 0.015, wick, 0, bh / 2, s * bd / 2)); korb.add(box(0.015, bh, bd, wick, s * bw / 2, bh / 2, 0)); }
  const rimK = M({ color: 0x8a5a2a, roughness: 0.8 }); for (const s of [-1, 1]) { korb.add(box(bw + 0.03, 0.025, 0.03, rimK, 0, bh, s * bd / 2)); korb.add(box(0.03, 0.025, bd + 0.03, rimK, s * bw / 2, bh, 0)); }
  korb.add(tube([0, 0, 0], [0.04, -0.25, 0], 0.01, black)); korb.add(tube([-0.15, 0.05, 0], [-0.25, 0.11, 0], 0.01, black));
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  return g;
}
