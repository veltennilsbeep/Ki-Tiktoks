// Außenwelt im Aero-Stil (1 Einheit = 100 m): Himmel + Rundum-Horizont aus Ians Bild, detaillierter Boden, Wald, Straßen, Werk, Windräder
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { THREE, phys, add, sphere, capsule, rbox, rnd, canvasTex, white, chrome, aqua, aeroGreen } from './lib.js';

// ---------- Rauschen ----------
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return (hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u) * (1 - v) + (hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u) * v; }
export function fbm(x, y, o = 4) { let a = 0, f = 1, w = 0.5, s = 0; for (let i = 0; i < o; i++) { a += vnoise(x * f, y * f) * w; s += w; f *= 2.03; w *= 0.5; } return a / s; }

// ---------- Himmel: Verlauf, der oben genau in das Blau von Ians Bild übergeht ----------
export function skyAndHorizon(scene, renderer, { ringR = 120, copies = 6, bright = 1.15 } = {}) {
  const lin = (r, g, b) => new THREE.Vector3(Math.pow(r / 255, 2.2), Math.pow(g / 255, 2.2), Math.pow(b / 255, 2.2));
  const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
    uniforms: { hor: { value: lin(190, 228, 250) }, mid: { value: lin(12, 85, 187) }, top: { value: lin(6, 58, 158) }, bright: { value: bright } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform vec3 hor, mid, top; uniform float bright; varying vec3 d;
      void main(){ float h = d.y; vec3 c = mix(hor, mid, smoothstep(0.0, 0.3, h)); c = mix(c, top, smoothstep(0.45, 0.95, h)); gl_FragColor = vec4(c * bright, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1500, 64, 32), skyMat); dome.renderOrder = -3; scene.add(dome);
  // Rundum-Horizont: das Bild gespiegelt mehrfach um die Welt, oben weich in den Himmel
  const tex = new THREE.TextureLoader().load('./backdrop.jpg'); tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 8;
  const copyW = 2 * Math.PI * ringR / copies, h = copyW * 438 / 701;
  const ringMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide,
    uniforms: { map: { value: tex }, copies: { value: copies }, bright: { value: bright } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D map; uniform float copies, bright; varying vec2 vUv;
      void main(){ float m = vUv.x * copies; float f = fract(m); float x = mod(floor(m), 2.0) < 0.5 ? f : 1.0 - f;
        vec3 c = pow(texture2D(map, vec2(x, vUv.y)).rgb, vec3(2.2)) * bright;
        float a = 1.0 - smoothstep(0.72, 0.97, vUv.y);
        gl_FragColor = vec4(c, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(ringR, ringR, h, 256, 1, true), ringMat);
  ring.position.y = h / 2 - 0.32 * h; ring.renderOrder = -2; scene.add(ring);
  // Wolken vor dem Himmel
  const cloudTex = () => canvasTex(256, 256, (g) => { for (let i = 0; i < 10; i++) { const x = 70 + rnd() * 116, y = 110 + rnd() * 40, r = 28 + rnd() * 30;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
  const texs = [cloudTex(), cloudTex(), cloudTex()];
  for (let i = 0; i < 46; i++) { const a = rnd() * Math.PI * 2, r = 70 + rnd() * 40, y = 14 + rnd() * 40;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texs[i % 3], transparent: true, depthWrite: false, toneMapped: false, opacity: 0.9 }));
    sp.position.set(Math.cos(a) * r, y, Math.sin(a) * r); const s = 16 + rnd() * 22; sp.scale.set(s, s * 0.55, 1); sp.renderOrder = -1; scene.add(sp); }
  // Umgebungs-Map für Spiegelungen
  const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), skyMat.clone()));
  const gp = new THREE.Mesh(new THREE.CircleGeometry(48, 32), new THREE.MeshBasicMaterial({ color: '#8a9a88' })); gp.rotation.x = -Math.PI / 2; gp.position.y = -2; es.add(gp);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(es, 0.02).texture;
  scene.fog = new THREE.Fog('#b9dcef', 25, 115);
}

// ---------- Boden: Wiese mit großflächiger Farbvariation + feiner Graskörnung ----------
export function ground(scene, { size = 230, fieldSpan = 70, forestFn = null } = {}) {
  // Makro: Felder in verschiedenen Grün-/Gelbtönen, dunkle Waldflächen, Feldwege
  const FW = 2048;
  const fields = canvasTex(FW, FW, (g, w, h) => {
    g.fillStyle = '#6aa83c'; g.fillRect(0, 0, w, h);
    const cols = ['#78b443', '#5f9e35', '#8cc152', '#6fae3d', '#a9c95a', '#5a9632', '#84b84a', '#9cc75a', '#b9cf68', '#6aa83c'];
    for (let i = 0; i < 520; i++) { const x = rnd() * w, y = rnd() * h, fw = 40 + rnd() * 150, fh = 30 + rnd() * 110, ang = (rnd() - 0.5) * 0.5;
      g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.fillRect(-fw / 2, -fh / 2, fw, fh);
      g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 1; for (let k = -fw / 2; k < fw / 2; k += 4) { g.beginPath(); g.moveTo(k, -fh / 2); g.lineTo(k, fh / 2); g.stroke(); }
      g.strokeStyle = 'rgba(200,190,140,0.55)'; g.lineWidth = 2; g.strokeRect(-fw / 2, -fh / 2, fw, fh); g.restore(); }
    if (forestFn) { const img = g.getImageData(0, 0, w, h); const d = img.data;
      for (let py = 0; py < h; py += 2) for (let px = 0; px < w; px += 2) { const X = (px / w - 0.5) * fieldSpan, Z = (py / h - 0.5) * fieldSpan;
        if (forestFn(X, Z)) for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) { const k = ((py + dy) * w + px + dx) * 4; d[k] = 38; d[k + 1] = 82; d[k + 2] = 30; } }
      g.putImageData(img, 0, 0); }
  });
  fields.wrapS = fields.wrapT = THREE.MirroredRepeatWrapping;
  const detail = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26000; i++) { const x = rnd() * w, y = rnd() * h, l = 2 + rnd() * 7, v = 80 + rnd() * 120; g.strokeStyle = `rgba(${v},${v},${v},0.6)`; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - l); g.stroke(); }
  });
  detail.wrapS = detail.wrapT = THREE.RepeatWrapping; detail.colorSpace = THREE.NoColorSpace;
  const geo = new THREE.PlaneGeometry(size, size, 8, 8); geo.rotateX(-Math.PI / 2);
  const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - 0.5) * size / fieldSpan + 0.5, (uv.getY(i) - 0.5) * size / fieldSpan + 0.5);
  const mat = phys({ map: fields, roughness: 0.92, sheen: 0.3, sheenColor: new THREE.Color('#e6ffc0') });
  mat.onBeforeCompile = (sh) => { sh.uniforms.detailMap = { value: detail }; sh.uniforms.detailScale = { value: fieldSpan / 0.08 };
    sh.fragmentShader = 'uniform sampler2D detailMap; uniform float detailScale;\n' + sh.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\n float d1 = texture2D(detailMap, vMapUv * detailScale).r; float d2 = texture2D(detailMap, vMapUv * detailScale * 7.3 + 0.37).r; float d3 = texture2D(detailMap, vMapUv * detailScale * 0.17).r;\n diffuseColor.rgb *= (0.62 + 0.75 * d1) * (0.7 + 0.6 * d2) * (0.85 + 0.3 * d3);\n diffuseColor.rgb *= mix(vec3(1.0), vec3(1.08, 1.04, 0.86), smoothstep(0.45, 0.75, d3));'); };
  const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; scene.add(m); return m;
}

// ---------- Beton, Asphalt ----------
export function concreteTex(slab = 64) {
  const t = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#c9ccc8'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40000; i++) { const v = 170 + rnd() * 60; g.fillStyle = `rgba(${v},${v},${v - 4},0.25)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
    for (let x = 0; x < w; x += slab) for (let y = 0; y < h; y += slab) { const v = 190 + rnd() * 30; g.fillStyle = `rgba(${v},${v},${v},0.25)`; g.fillRect(x + 2, y + 2, slab - 4, slab - 4); }
    for (let i = 0; i < 40; i++) { const x = rnd() * w, y = rnd() * h, r = 10 + rnd() * 50; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(90,90,85,0.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    g.strokeStyle = 'rgba(95,98,100,0.75)'; g.lineWidth = 2; for (let x = 0; x <= w; x += slab) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export function asphaltTex() {
  const t = canvasTex(256, 1024, (g, w, h) => {
    g.fillStyle = '#4c5257'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 20000; i++) { const v = 60 + rnd() * 50; g.fillStyle = `rgba(${v},${v + 3},${v + 6},0.4)`; g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); }
    g.fillStyle = '#f2f2ea'; g.fillRect(8, 0, 6, h); g.fillRect(w - 14, 0, 6, h);
    for (let y = 0; y < h; y += 128) g.fillRect(w / 2 - 3, y, 6, 64);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
// Gegen Flackern (Z-Fighting): Bodenschichten nie exakt übereinander, sondern leicht anheben + polygonOffset je Ebene
export function layer(mat, k) { mat.polygonOffset = true; mat.polygonOffsetFactor = -k; mat.polygonOffsetUnits = -4 * k; return mat; }
export function road(scene, x0, z0, x1, z1, width = 0.12, y = 0.001, k = 1) {
  const len = Math.hypot(x1 - x0, z1 - z0); const t = asphaltTex(); t.repeat.set(1, len / (width * 4));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(width, len), layer(phys({ map: t, roughness: 0.85 }), k));
  m.rotation.x = -Math.PI / 2; m.rotation.z = -Math.atan2(x1 - x0, z1 - z0) + 0; m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
  m.rotation.set(-Math.PI / 2, 0, Math.atan2(x1 - x0, z1 - z0)); m.receiveShadow = true; scene.add(m); return m;
}

// ---------- Wald (instanziert): Laubbäume + Kiefern, in Gruppen ----------
export function forestMask(x, z, density = 0.55) { return fbm(x * 0.32 + 11, z * 0.32 + 7) > 1 - density * 0.95; }
export function forest(scene, { n = 26000, rMin = 1.5, rMax = 30, cx = 0, cz = 0, exclude = () => false, density = 0.55 } = {}) {
  const crownG = mergeGeometries([[0, 0, 0, 1], [0.45, 0.25, 0.2, 0.62], [-0.4, 0.2, -0.25, 0.6], [0.1, 0.5, -0.3, 0.55]].map(([x, y, z, r]) => { const g = new THREE.IcosahedronGeometry(r, 1); g.translate(x, y, z); return g; })), pineG = mergeGeometries([0, 1, 2].map((k) => { const c = new THREE.ConeGeometry(1 - k * 0.24, 1.2 - k * 0.15, 9); c.translate(0, -0.55 + k * 0.62, 0); c.rotateY(k * 0.7); return c.toNonIndexed(); })), trunkG = new THREE.CylinderGeometry(0.12, 0.16, 1, 5);
  const crownM = phys({ roughness: 0.65, clearcoat: 0.2, sheen: 0.4, sheenColor: new THREE.Color('#d8ffb0') });
  const crowns = new THREE.InstancedMesh(crownG, crownM, n), pines = new THREE.InstancedMesh(pineG, crownM, n), trunks = new THREE.InstancedMesh(trunkG, phys({ color: '#6e4a2c', roughness: 0.8 }), 4000);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), C = new THREE.Color();
  let nc = 0, np = 0, nt = 0, tries = 0;
  while ((nc + np) < n && tries < n * 12) { tries++;
    const a = rnd() * Math.PI * 2, r = rMin + Math.sqrt(rnd()) * (rMax - rMin); const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
    if (exclude(x, z) || !forestMask(x, z, density)) continue;
    const hgt = 0.16 + rnd() * 0.12, pine = fbm(x * 0.3, z * 0.3 + 40) > 0.5;
    if (pine) { S.set(hgt * 0.32, hgt * 0.5, hgt * 0.32); P.set(x, hgt * 0.75, z); M.compose(P, q, S); pines.setMatrixAt(np, M); C.setHSL(0.32 + rnd() * 0.05, 0.42, 0.2 + rnd() * 0.1); pines.setColorAt(np++, C); }
    else { const cr = hgt * 0.5; S.set(cr, cr * 0.9, cr); P.set(x, hgt - cr * 0.5, z); M.compose(P, q, S); crowns.setMatrixAt(nc, M); C.setHSL(0.24 + rnd() * 0.07, 0.5, 0.26 + rnd() * 0.14); crowns.setColorAt(nc++, C); }
    if (r < rMin + 3 && nt < 4000) { S.set(hgt * 0.15, hgt * 0.5, hgt * 0.15); P.set(x, hgt * 0.25, z); M.compose(P, q, S); trunks.setMatrixAt(nt++, M); }
  }
  crowns.count = nc; pines.count = np; trunks.count = nt;
  [crowns, pines, trunks].forEach((m) => { m.castShadow = true; m.receiveShadow = true; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; scene.add(m); });
  return { crowns, pines, trunks };
}

// ---------- Windrad ----------
export function windTurbine(scene, x, z, h = 1.0, rot = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.035, h, 16), white), g, [0, h / 2, 0]);
  add(new THREE.Mesh(capsule(0.03, 0.08), white), g, [0, h, 0.02], [Math.PI / 2, 0, 0]);
  add(new THREE.Mesh(new THREE.TorusGeometry(0.031, 0.006, 8, 24), aeroGreen), g, [0, h, 0.03]);
  const hub = new THREE.Group(); hub.position.set(0, h, 0.085); g.add(hub);
  add(new THREE.Mesh(sphere(0.025, 16), white), hub, [0, 0, 0]);
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.6, 0.006), white); b.geometry.translate(0, 0.3, 0); b.rotation.z = i * Math.PI * 2 / 3; b.castShadow = true; hub.add(b); }
  g.userData.hub = hub; return g;
}

// ---------- Kleinkram: Auto, Laterne ----------
const carCols = ['#2f8cff', '#ffffff', '#5fd13a', '#e8e8e8', '#ff5a5a', '#2ab0c0', '#1d2f40', '#f2c94c'];
export function car(scene, x, z, rotY, i = 0, len = 0.045) {
  const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = rotY; scene.add(c);
  add(new THREE.Mesh(rbox(len * 0.4, len * 0.14, len, len * 0.05), phys({ color: carCols[i % carCols.length], roughness: 0.2, metalness: 0.5, clearcoat: 1 })), c, [0, len * 0.11, 0]);
  add(new THREE.Mesh(rbox(len * 0.36, len * 0.13, len * 0.5, len * 0.05), phys({ color: '#1d2f40', roughness: 0.05, clearcoat: 1 })), c, [0, len * 0.23, -len * 0.04]);
  return c;
}
export function lamp(scene, x, z, h = 0.08) {
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0016, h, 6), chrome), scene, [x, h / 2, z]);
  add(new THREE.Mesh(sphere(0.004, 10), new THREE.MeshBasicMaterial({ color: '#ffffff' })), scene, [x, h + 0.002, z]);
}

// ---------- Grasbüschel (instanziert) rund um tiefe Kamerapunkte ----------
export function grassTufts(scene, spots, { n = 22000, r = 0.22, h = 0.006, exclude = () => false } = {}) {
  const g = new THREE.BufferGeometry(); const pos = [];
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI, c = Math.cos(a) * 0.5, s = Math.sin(a) * 0.5, lean = (k % 2 ? 0.25 : -0.2);
    pos.push(-c * 0.25, 0, -s * 0.25, c * 0.25, 0, s * 0.25, lean * c, 1, lean * s); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide });
  const total = n * spots.length; const im = new THREE.InstancedMesh(g, mat, total);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), C = new THREE.Color(), E = new THREE.Euler(); let c = 0;
  spots.forEach(([cx, cz]) => { for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, d = r * Math.sqrt(rnd()); const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
    if (exclude(x, z)) continue; const hh = h * (0.5 + rnd() * 0.9); E.set(0, rnd() * 6.28, 0); q.setFromEuler(E); S.set(hh * 1.1, hh, hh * 1.1); P.set(x, 0, z); M.compose(P, q, S); im.setMatrixAt(c, M);
    C.setHSL(0.22 + rnd() * 0.08, 0.5 + rnd() * 0.2, 0.22 + rnd() * 0.16); im.setColorAt(c++, C); } });
  im.count = c; im.receiveShadow = true; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; scene.add(im); return im;
}
// ---------- Stadtboden: Gehwegplatten + Straßenraster ----------
export function cityGround(scene, x0, x1, z0, z1, { block = 0.5, k = 2, holes = () => false } = {}) {
  const w = x1 - x0, d = z1 - z0;
  const t = canvasTex(1024, 1024, (g, W, H) => { g.fillStyle = '#c9cdd0'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 30000; i++) { const v = 170 + rnd() * 60; g.fillStyle = `rgba(${v},${v},${v},0.3)`; g.fillRect(rnd() * W, rnd() * H, 2, 2); }
    g.strokeStyle = 'rgba(120,124,128,0.45)'; g.lineWidth = 1; for (let x = 0; x <= W; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(W, x); g.stroke(); }
    g.fillStyle = '#4c5257'; g.fillRect(0, 0, W, 110); g.fillRect(0, 0, 110, H);  // Straßen am Blockrand
    g.fillStyle = '#f2f2ea'; for (let x = 130; x < W; x += 60) { g.fillRect(x, 53, 30, 4); g.fillRect(53, x, 4, 30); }
    g.fillStyle = '#e8e8e0'; g.fillRect(0, 112, W, 6); g.fillRect(112, 0, 6, H);
    for (let i = 0; i < 18; i++) { const x = 160 + rnd() * 800, y = 160 + rnd() * 800; g.fillStyle = '#5a9a3a'; g.beginPath(); g.arc(x, y, 10 + rnd() * 14, 0, 7); g.fill(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / block, d / block);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), layer(phys({ map: t, roughness: 0.85 }), k)); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0.0014, (z0 + z1) / 2); m.receiveShadow = true; scene.add(m); return m;
}
// ---------- Einzelbäume, Hecken und Büsche auf freien Feldern ----------
export function scatterTrees(scene, { n = 9000, cx = 0, cz = 0, rMax = 30, rMin = 0.2, exclude = () => false } = {}) {
  const crownG = mergeGeometries([[0, 0, 0, 1], [0.5, 0.2, 0.25, 0.65], [-0.45, 0.25, -0.2, 0.62], [0.05, 0.55, -0.25, 0.55], [-0.2, -0.1, 0.45, 0.5]].map(([x, y, z, r]) => { const g = new THREE.IcosahedronGeometry(r, 1); g.translate(x, y, z); return g; }));
  const trunkG = new THREE.CylinderGeometry(0.1, 0.16, 1, 6);
  const crowns = new THREE.InstancedMesh(crownG, phys({ roughness: 0.65, clearcoat: 0.2, sheen: 0.4, sheenColor: new THREE.Color('#d8ffb0') }), n);
  const trunks = new THREE.InstancedMesh(trunkG, phys({ color: '#6e4a2c', roughness: 0.8 }), n);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), C = new THREE.Color(), E = new THREE.Euler();
  let c = 0, t = 0, tries = 0;
  while (c < n && tries < n * 20) { tries++;
    let x, z, kind = rnd();
    if (kind < 0.45) { // Hecke entlang einer Feldgrenze (Raster 0,6 Einheiten)
      const a = rnd() * Math.PI * 2, r = rMin + Math.sqrt(rnd()) * (rMax - rMin); x = cx + Math.cos(a) * r; z = cz + Math.sin(a) * r;
      if (rnd() < 0.5) x = Math.round(x / 0.6) * 0.6 + (rnd() - 0.5) * 0.01; else z = Math.round(z / 0.6) * 0.6 + (rnd() - 0.5) * 0.01;
    } else { const a = rnd() * Math.PI * 2, r = rMin + Math.sqrt(rnd()) * (rMax - rMin); x = cx + Math.cos(a) * r; z = cz + Math.sin(a) * r; }
    if (exclude(x, z) || forestMask(x, z, 0.5)) continue;
    const bush = kind < 0.45 ? rnd() < 0.7 : rnd() < 0.5;
    const hgt = bush ? 0.02 + rnd() * 0.025 : 0.1 + rnd() * 0.12, cr = bush ? hgt * 0.6 : hgt * 0.36;
    E.set(0, rnd() * 6.28, 0); q.setFromEuler(E);
    S.set(cr, cr * (0.8 + rnd() * 0.3), cr); P.set(x, bush ? cr * 0.6 : hgt - cr * 0.6, z); M.compose(P, q, S); crowns.setMatrixAt(c, M);
    C.setHSL(0.2 + rnd() * 0.1, 0.45 + rnd() * 0.15, 0.22 + rnd() * 0.15); crowns.setColorAt(c++, C);
    if (!bush) { S.set(hgt * 0.12, hgt * 0.6, hgt * 0.12); P.set(x, hgt * 0.3, z); M.compose(P, new THREE.Quaternion(), S); trunks.setMatrixAt(t++, M); }
  }
  crowns.count = c; trunks.count = t; [crowns, trunks].forEach((m) => { m.castShadow = m.receiveShadow = true; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; scene.add(m); });
  return crowns;
}
