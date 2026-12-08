// v2 (Nils 08.12.: Welt hat nicht geflasht): Aufwertung Food-Court, Küche, Kühlraum.
// Fliesen-Sockel, Farbband, Hängelampen mit Lichtkegeln, Markisen, Leuchtwerbung an Säulen, Servietten/Würzflaschen,
// Rutschgefahr-Aufsteller, Tablett-Rückgabe, echte Pflanzen/Mülleimer (Poly Haven), Küche mit Metro-Fliesen + Kellen,
// Kühlraum mit Streifenvorhang, Eisrand, Bodennebel.
import * as THREE from 'three';
import { textTex, rng } from './tex.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { XW, ZF, ZB, CEIL, TABLES, GT, steamTex } from './foodcourt.js';

const box = (w, h, d, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; return o; };
const cyl = (r1, r2, h, m, x, y, z, seg = 20) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const std = (c, r = 0.6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const emis = (c, k = 3) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: c, emissiveIntensity: k, roughness: 0.5 });

// Fliesen-Textur (Farbe + Fugen), wiederholbar; w/h = Fliesengröße in Pixeln
function tileTex(base, grout, tw, th, offset = 0, noise = 10, seed = 3) {
  const r = rng(seed);
  const t = textTex(512, 512, (c, W, H) => {
    c.fillStyle = grout; c.fillRect(0, 0, W, H);
    for (let y = 0, row = 0; y < H; y += th, row++) for (let x = -tw; x < W + tw; x += tw) {
      const ox = row % 2 ? offset * tw : 0; const v = Math.round((r() - 0.5) * noise);
      const col = new THREE.Color(base); c.fillStyle = `rgb(${Math.min(255, col.r * 255 + v)},${Math.min(255, col.g * 255 + v)},${Math.min(255, col.b * 255 + v)})`;
      c.fillRect(x + ox + 3, y + 3, tw - 6, th - 6);
      const g = c.createLinearGradient(0, y, 0, y + th); g.addColorStop(0, 'rgba(255,255,255,0.10)'); g.addColorStop(1, 'rgba(0,0,0,0.06)'); c.fillStyle = g; c.fillRect(x + ox + 3, y + 3, tw - 6, th - 6);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function tileMat(tex, repX, repY, rough = 0.22) { const t = tex.clone(); t.needsUpdate = true; t.repeat.set(repX, repY); return new THREE.MeshPhysicalMaterial({ map: t, roughness: rough, clearcoat: 0.5, clearcoatRoughness: 0.2, envMapIntensity: 0.8 }); }
function stripeTex(a, b, n = 8) { const t = textTex(256, 64, (c, W, H) => { for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? b : a; c.fillRect(i * W / n, 0, W / n, H); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function adTex(c1, c2, shape) {
  return textTex(256, 512, (c, W, H) => {
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, c1); g.addColorStop(1, c2); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,0.85)';
    if (shape === 'cup') { c.beginPath(); c.moveTo(78, 150); c.lineTo(178, 150); c.lineTo(160, 380); c.lineTo(96, 380); c.closePath(); c.fill(); c.fillRect(70, 130, 116, 22); c.fillRect(140, 60, 10, 80); }
    else if (shape === 'cone') { c.beginPath(); c.arc(128, 190, 62, 0, 7); c.fill(); c.beginPath(); c.moveTo(70, 220); c.lineTo(186, 220); c.lineTo(128, 420); c.closePath(); c.fillStyle = 'rgba(255,220,160,0.9)'; c.fill(); }
    else { c.beginPath(); c.arc(128, 250, 90, 0, 7); c.fill(); c.fillStyle = c1; c.beginPath(); c.arc(128, 250, 55, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 8; c.strokeRect(14, 14, W - 28, H - 28);
  });
}
// weicher additiver Lichtkegel (Spitze im Ursprung, zeigt nach -Y)
function cone(len, r, col, k) {
  const g = new THREE.CylinderGeometry(0.06, r, len, 32, 1, true); g.translate(0, -len / 2, 0);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { col: { value: new THREE.Color(col) }, k: { value: k }, len: { value: len } },
    vertexShader: 'varying float vy; varying vec3 vN; varying vec3 vV; void main(){ vy = -position.y; vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 col; uniform float k; uniform float len; varying float vy; varying vec3 vN; varying vec3 vV; void main(){ float u = clamp(vy/len,0.0,1.0); float edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.5); float a = k*edge*pow(1.0-u,1.6); gl_FragColor = vec4(col*a, 1.0); }' });
  const o = new THREE.Mesh(g, m); o.renderOrder = 5; return o;
}

export function addDeko(G, M, U, lamps) {
  const R = rng(808); const loader = new GLTFLoader();
  const gl = (name, x, y, z, ry = 0, s = 1) => loader.load(`./assets/models/${name}/${name}_1k.gltf`, g => { g.scene.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); g.scene.position.set(x, y, z); g.scene.rotation.y = ry; g.scene.scale.setScalar(s); G.add(g.scene); });
  // ---------- Fliesen-Sockel (1,25 m) rundum + Farbband ----------
  const cream = tileTex('#e9dcc0', '#8c8270', 64, 64, 0, 14, 5); const subway = tileTex('#f2f2ee', '#a9aaa6', 128, 64, 0.5, 8, 7);
  const teal = new THREE.MeshPhysicalMaterial({ color: 0x1f6f6a, roughness: 0.25, clearcoat: 0.6 }); const ochre = new THREE.MeshPhysicalMaterial({ color: 0xc88a2a, roughness: 0.3, clearcoat: 0.5 });
  const WH = 1.25;
  const wain = (len, x, z, ry) => { const m = tileMat(cream, len / 0.3, WH / 0.3); const p = new THREE.Mesh(new THREE.PlaneGeometry(len, WH), m); p.position.set(x, WH / 2, z); p.rotation.y = ry; p.receiveShadow = true; G.add(p);
    const cap = box(len, 0.05, 0.03, teal, x, WH + 0.02, z, ry); G.add(cap); const band = box(len, 0.16, 0.015, teal, x, 3.05, z, ry); G.add(band); const band2 = box(len, 0.05, 0.015, ochre, x, 2.9, z, ry); G.add(band2); };
  wain(ZF - ZB, -XW + 0.012, (ZF + ZB) / 2, Math.PI / 2);
  wain(1.45 - ZB, XW - 0.012, (ZB + 1.45) / 2, -Math.PI / 2); wain(ZF - 2.55, XW - 0.012, (ZF + 2.55) / 2, -Math.PI / 2);
  wain(XW - 2, -(XW + 2) / 2, ZF - 0.012, Math.PI); wain(XW - 2, (XW + 2) / 2, ZF - 0.012, Math.PI);
  // Säulen: Fliesen unten + Leuchtwerbung
  const ads = [['#ff6a3a', '#b8124a', 'cup'], ['#3ac8ff', '#2a3ab8', 'cone'], ['#ffcf3a', '#e8601a', 'ring'], ['#7aff9a', '#1a8a6a', 'cup']];
  [[-4.1, 3.2], [4.1, 3.2], [-4.1, 9.0], [4.1, 9.0]].forEach(([x, z], i) => {
    for (const [dx, dz, ry] of [[0, 0.31, 0], [0, -0.31, Math.PI], [0.31, 0, Math.PI / 2], [-0.31, 0, -Math.PI / 2]]) {
      const m = tileMat(cream, 2, WH / 0.3); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.6, WH), m); p.position.set(x + dx * 1.01, WH / 2, z + dz * 1.01); p.rotation.y = ry; G.add(p);
      const cap = box(0.62, 0.05, 0.02, teal, x + dx * 1.03, WH + 0.02, z + dz * 1.03, ry); G.add(cap);
    }
    // Leuchtkasten zur Mitte hin
    const sx = x < 0 ? 1 : -1; const t = adTex(...ads[i]); const lb = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.96), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 1.1, color: 0x000000 }));
    lb.position.set(x + sx * 0.335, 2.1, z); lb.rotation.y = sx * Math.PI / 2; G.add(lb); G.add(box(0.05, 1.04, 0.56, std(0x1a1a1a, 0.4, 0.6), x + sx * 0.31, 2.1, z));
  });
  // ---------- Theken: Metro-Fliesen-Rückwand, Markisen, Serviettenspender, Tablett-Stapel ----------
  for (const [x, a, b] of [[-5.0, '#c8281e', '#f4efe4'], [5.0, '#e8861a', '#f6ecd6']]) {
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.95), tileMat(subway, 3.8 / 0.3, 0.95 / 0.15)); sp.position.set(x, 1.6, ZB + 0.012); G.add(sp);
    const aw = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.04, 0.85), new THREE.MeshStandardMaterial({ map: (() => { const t = stripeTex(a, b, 10); t.repeat.set(2, 1); return t; })(), roughness: 0.7, side: THREE.DoubleSide }));
    aw.position.set(x, 2.78, ZB + 0.5); aw.rotation.x = 0.38; aw.castShadow = true; G.add(aw);
    const val = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 0.16), new THREE.MeshStandardMaterial({ map: (() => { const t = stripeTex(a, b, 10); t.repeat.set(2, 1); return t; })(), roughness: 0.7, side: THREE.DoubleSide })); val.position.set(x, 2.55, ZB + 0.9); G.add(val);
    for (let i = 0; i < 4; i++) G.add(box(0.46, 0.02, 0.34, M.tray, x + 1.6, 1.11 + i * 0.022, ZB + 0.45));
    G.add(box(0.12, 0.16, 0.1, M.steel, x - 1.5, 1.18, ZB + 0.45));
  }
  // Kasse auf der linken Theke
  G.add(box(0.36, 0.22, 0.3, std(0x222428, 0.4, 0.3), -6.2, 1.21, ZB + 0.5)); G.add(box(0.3, 0.16, 0.02, emis(0x6affc0, 1.2), -6.2, 1.38, ZB + 0.62));
  // ---------- Hängelampen über jedem Tisch (+ Lichtkegel) ----------
  const shadeM = new THREE.MeshStandardMaterial({ color: 0x184a40, roughness: 0.35, metalness: 0.6, side: THREE.DoubleSide });
  const bulbM = emis(0xffd8a0, 3.2); const cordM = std(0x111111, 0.8);
  U.pendants = [];
  TABLES.forEach(([x, z]) => {
    const y = 2.25; G.add(cyl(0.006, 0.006, CEIL - y, cordM, x, y + (CEIL - y) / 2, z, 6));
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.26, 0.22, 28, 1, true), shadeM); sh.position.set(x, y, z); sh.castShadow = true; G.add(sh);
    G.add(cyl(0.07, 0.07, 0.03, shadeM, x, y + 0.11, z, 16));
    const b = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), bulbM); b.rotation.x = Math.PI / 2; b.position.set(x, y - 0.09, z); G.add(b);
    const c = cone(1.5, 0.75, 0xffd8a0, 0.05); c.position.set(x, y - 0.1, z); G.add(c); U.pendants.push(c);
    lamps.push([x, y - 0.25, z, 'pend']);
  });
  // ---------- Tisch-Deko: Serviettenspender + Ketchup/Senf ----------
  TABLES.forEach(([x, z], k) => {
    const ox = (R() - 0.5) * 0.2, oz = 0.3 * (k % 2 ? 1 : -1); if (x === GT[0] && z === GT[1]) return;
    G.add(box(0.1, 0.12, 0.07, M.steel, x + ox, 0.83, z + oz)); G.add(box(0.08, 0.09, 0.005, std(0xf4f4f0, 0.9), x + ox, 0.84, z + oz + 0.038));
    G.add(cyl(0.022, 0.025, 0.13, std(0xc81e1e, 0.35), x + ox + 0.1, 0.835, z + oz)); G.add(cyl(0.022, 0.025, 0.13, std(0xe8c21a, 0.35), x + ox + 0.16, 0.835, z + oz));
  });
  // ---------- Rutschgefahr-Aufsteller (nur Piktogramm) ----------
  { const t = textTex(256, 384, (c, W, H) => { c.fillStyle = '#f2c81a'; c.fillRect(0, 0, W, H); c.fillStyle = '#111'; c.beginPath(); c.moveTo(128, 60); c.lineTo(228, 240); c.lineTo(28, 240); c.closePath(); c.fill(); c.fillStyle = '#f2c81a'; c.beginPath(); c.moveTo(128, 92); c.lineTo(202, 224); c.lineTo(54, 224); c.closePath(); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(118, 140, 10, 0, 7); c.fill(); c.fillRect(110, 152, 12, 40); c.fillRect(96, 205, 64, 8); });
    const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.4 }); const g = new THREE.Group();
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.62, 0.01), m); p.position.set(0, 0.3, s * 0.09); p.rotation.x = s * 0.28; p.castShadow = true; g.add(p); }
    g.position.set(-1.25, 0, 6.4); g.rotation.y = 0.5; G.add(g); }
  // ---------- Tablett-Rückgabe (rechte Wand) ----------
  G.add(box(1.4, 1.1, 0.5, M.steel, XW - 0.3, 0.55, 4.4, Math.PI / 2)); for (let i = 0; i < 3; i++) G.add(box(0.46, 0.02, 0.34, M.tray, XW - 0.35, 0.55 + i * 0.3, 4.4)); G.add(box(0.02, 0.3, 1.0, std(0x15181c, 0.4), XW - 0.04, 1.6, 4.4));
  // ---------- echte Pflanzen + Mülleimer ----------
  for (const [x, z, ry] of [[-7.35, 10.25, 0.3], [7.35, 10.25, 1.2], [-7.35, -4.2, 2.0], [7.3, 6.3, 0.8], [-4.1, 6.1, 0.2], [4.1, 6.1, 2.6]]) gl('potted_plant_01', x, 0, z, ry, 1.25);
  for (const [x, z] of [[-3.6, 3.2], [3.6, 9.0], [7.4, -1.6]]) gl('metal_trash_can', x, 0, z, R() * 3, 1.0);
  // ---------- Küche: Metro-Fliesen, Kellen über der Insel, Tellerstapel ----------
  const kw = tileMat(subway, 8 / 0.3, 2.4 / 0.15, 0.18);
  for (const [w, x, z, ry] of [[8, 0, -10.985, 0], [5.9, -3.985, -8.0, Math.PI / 2], [5.9, 3.985, -8.0, -Math.PI / 2]]) { const m = kw.clone(); m.map = kw.map.clone(); m.map.needsUpdate = true; m.map.repeat.set(w / 0.3, 2.4 / 0.15); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.4), m); p.position.set(x, 1.2, z); p.rotation.y = ry; p.receiveShadow = true; G.add(p); }
  const rail = box(4.2, 0.03, 0.03, M.steel, 0, 2.45, -8.5); G.add(rail);
  for (let i = 0; i < 9; i++) { const x = -1.9 + i * 0.47; G.add(cyl(0.005, 0.005, 0.32, M.steel, x, 2.29, -8.5, 6)); const h = new THREE.Mesh(new THREE.SphereGeometry(i % 3 ? 0.045 : 0.07, 14, 8, 0, 6.3, 0, 1.6), M.steel); h.rotation.x = Math.PI; h.position.set(x, 2.12, -8.5); G.add(h); }
  for (let i = 0; i < 6; i++) G.add(cyl(0.12, 0.1, 0.02, M.plate, -3.55, 0.95 + i * 0.022, -9.0));
  // ---------- Kühlraum: Eisrand an der Decke, Bodennebel ----------
  const ice = new THREE.MeshPhysicalMaterial({ color: 0xe8f6ff, roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.8 });
  for (let i = 0; i < 26; i++) { const x = 8.4 + R() * 3.0; const z = R() < 0.5 ? -0.08 : 4.48; const l = 0.05 + R() * 0.18; const ic = new THREE.Mesh(new THREE.ConeGeometry(0.015 + R() * 0.012, l, 6), ice); ic.rotation.x = Math.PI; ic.position.set(x, 3.0 - l / 2, z); G.add(ic); }
  U.coldFog = [];
  const fm = new THREE.SpriteMaterial({ map: steamTex(), transparent: true, depthWrite: false, opacity: 0.0, color: 0xdff2ff });
  for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(fm.clone()); s.userData = { x: 8.5 + R() * 2.8, z: 0.2 + R() * 4.0, ph: R() * 6 }; s.renderOrder = 6; G.add(s); U.coldFog.push(s); }
}

export function animDeko(U, t) {
  for (const s of U.coldFog || []) { const d = s.userData; s.position.set(d.x + Math.sin(t * 0.3 + d.ph) * 0.3, 0.25, d.z + Math.cos(t * 0.25 + d.ph) * 0.2); s.scale.set(1.6, 0.6, 1); s.material.opacity = 0.22 + 0.08 * Math.sin(t * 0.7 + d.ph); }
}
