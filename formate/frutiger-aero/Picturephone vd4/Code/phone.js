import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { THREE, W, H, SEGNAME, V, lerpV, ease, initRenderer, phys, add, sphere, capsule, rbox, rnd, canvasTex, white, chrome, aqua, aeroGreen, bubbleMaterial,
  makeProfessor, makeComposer, blob, labels } from './lib.js';
import { fbm, layer, forestMask } from './world.js';

const renderer = initRenderer();
const GREY = SEGNAME === 'bruch' || SEGNAME === 'ende';
renderer.toneMappingExposure = GREY ? 0.86 : 0.92;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#0a4aa8');
const ANIM = [];
const VIDEO = new URLSearchParams(location.search).has('video');
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1200);
const TL = await (await fetch('./timeline.json')).json();
const RAW = TL.raw;
const wt = (w, n = 1) => { const S0 = window.__seg || TL.segments[0]; let k = 0; for (const x of RAW) if (x.w === w && x.t >= S0.start - 0.2 && x.t < S0.end && ++k === n) return x.t; k = 0; for (const x of RAW) if (x.w === w && ++k === n) return x.t; return 0; };
const SEG = window.__seg || TL.segments[0];
const sm = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const S = SEGNAME;
const IS = (...n) => n.includes(S);
let CLEAR = [];
const segD = (x, z, a, b, c, d) => { const vx = c - a, vz = d - b, L = vx * vx + vz * vz || 1; const u = cl(((x - a) * vx + (z - b) * vz) / L); return Math.hypot(x - a - u * vx, z - b - u * vz); };
const blocked = (x, z, r = 3) => CLEAR.some(([a, b, c, d]) => segD(x, z, a, b, c, d) < r);
const concrete = phys({ color: '#d9dcd8', roughness: 0.8 });
const darkGlass = phys({ color: '#0d3a5f', roughness: 0.03, metalness: 0.45, clearcoat: 1 });
const winGlass = phys({ color: '#cfeeff', roughness: 0.02, metalness: 0.1, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.3 });
const hedgeM = phys({ color: '#3f8a2c', roughness: 0.7, sheen: 0.5, sheenColor: new THREE.Color('#c8ff9a') });
const woodM = phys({ color: '#c99a62', roughness: 0.7 });
const yellowM = phys({ color: '#ffc928', roughness: 0.3, clearcoat: 0.8 });

// ---------- Himmel (folgt der Kamera): Verlauf oben exakt im Blau von Ians Bild + gespiegelter Horizont-Ring + Wolken ----------
const skyG = new THREE.Group(); scene.add(skyG);
{
  const lin = (r, g, b) => new THREE.Vector3(Math.pow(r / 255, 2.2), Math.pow(g / 255, 2.2), Math.pow(b / 255, 2.2));
  const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { hor: { value: lin(190, 228, 250) }, mid: { value: lin(12, 85, 187) }, top: { value: lin(6, 58, 158) }, bright: { value: 1.15 } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform vec3 hor, mid, top; uniform float bright; varying vec3 d;
      void main(){ float h = d.y; vec3 c = mix(hor, mid, smoothstep(0.0, 0.3, h)); c = mix(c, top, smoothstep(0.45, 0.95, h)); gl_FragColor = vec4(c * bright, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1000, 64, 32), skyMat); dome.renderOrder = -3; skyG.add(dome);
  const tex = new THREE.TextureLoader().load('./backdrop.jpg'); tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 8;
  const ringR = 900, copies = 6, copyW = 2 * Math.PI * ringR / copies, h = copyW * 438 / 701;
  const ringMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, fog: false,
    uniforms: { map: { value: tex }, copies: { value: copies }, bright: { value: 1.15 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D map; uniform float copies, bright; varying vec2 vUv;
      void main(){ float m = vUv.x * copies; float f = fract(m); float x = mod(floor(m), 2.0) < 0.5 ? f : 1.0 - f;
        vec3 c = pow(texture2D(map, vec2(x, vUv.y)).rgb, vec3(2.2)) * bright; float a = 1.0 - smoothstep(0.72, 0.97, vUv.y);
        gl_FragColor = vec4(c, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(ringR, ringR, h, 256, 1, true), ringMat); ring.position.y = h / 2 - 0.32 * h; ring.renderOrder = -2; skyG.add(ring);
  const cloudTex = () => canvasTex(256, 256, (g) => { for (let i = 0; i < 10; i++) { const x = 70 + rnd() * 116, y = 110 + rnd() * 40, r = 28 + rnd() * 30;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
  const texs = [cloudTex(), cloudTex(), cloudTex()];
  for (let i = 0; i < 46; i++) { const a = rnd() * Math.PI * 2, r = 560 + rnd() * 260, y = 110 + rnd() * 300;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texs[i % 3], transparent: true, depthWrite: false, toneMapped: false, opacity: 0.9, fog: false }));
    sp.position.set(Math.cos(a) * r, y, Math.sin(a) * r); const s = 130 + rnd() * 170; sp.scale.set(s, s * 0.55, 1); sp.renderOrder = -1; skyG.add(sp); }
  const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), skyMat.clone()));
  const gp = new THREE.Mesh(new THREE.CircleGeometry(48, 32), new THREE.MeshBasicMaterial({ color: '#8a9a88' })); gp.rotation.x = -Math.PI / 2; gp.position.y = -2; es.add(gp);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(es, 0.02).texture;
  scene.fog = new THREE.Fog('#bfe0f2', 160, 820);
}

// ---------- Boden ----------
const detailTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26000; i++) { const x = rnd() * w, y = rnd() * h, l = 2 + rnd() * 7, v = 80 + rnd() * 120; g.strokeStyle = `rgba(${v},${v},${v},0.6)`; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - l); g.stroke(); } });
detailTex.wrapS = detailTex.wrapT = THREE.RepeatWrapping; detailTex.colorSpace = THREE.NoColorSpace;
function grassify(mat, scale) { // zwei Graskörnungen + großflächige Farbvariation
  mat.onBeforeCompile = (sh) => { sh.uniforms.detailMap = { value: detailTex }; sh.uniforms.dS = { value: scale };
    sh.vertexShader = 'varying vec3 vWp;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWp = (modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader = 'uniform sampler2D detailMap; uniform float dS; varying vec3 vWp;\n' + sh.fragmentShader.replace('#include <map_fragment>',
      `#include <map_fragment>
       vec2 wp = vWp.xz; float d1 = texture2D(detailMap, wp * dS).r; float d2 = texture2D(detailMap, wp * dS * 6.1 + 0.37).r; float d3 = texture2D(detailMap, wp * dS * 0.11).r;
       diffuseColor.rgb *= (0.62 + 0.75 * d1) * (0.72 + 0.56 * d2) * (0.85 + 0.3 * d3);
       diffuseColor.rgb *= mix(vec3(1.0), vec3(1.08, 1.04, 0.84), smoothstep(0.45, 0.75, d3));`); };
  return mat;
}
// Felder / Orangenhaine im Umland (Flickenteppich)
function farmland(size = 2400) {
  const FW = 2048, span = 600;
  const fields = canvasTex(FW, FW, (g, w, h) => { g.fillStyle = '#6aa83c'; g.fillRect(0, 0, w, h);
    const cols = ['#78b443', '#5f9e35', '#8cc152', '#6fae3d', '#a9c95a', '#4f8a2e', '#84b84a', '#9cc75a', '#c4c87a', '#3f7a2a'];
    for (let i = 0; i < 420; i++) { const x = rnd() * w, y = rnd() * h, fw = 50 + rnd() * 160, fh = 40 + rnd() * 120;
      g.save(); g.translate(x, y); g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.fillRect(-fw / 2, -fh / 2, fw, fh);
      g.fillStyle = 'rgba(30,70,20,0.35)'; for (let k = -fw / 2 + 3; k < fw / 2; k += 6) for (let j = -fh / 2 + 3; j < fh / 2; j += 6) { g.beginPath(); g.arc(k, j, 1.8, 0, 7); g.fill(); }
      g.strokeStyle = 'rgba(200,190,140,0.6)'; g.lineWidth = 2; g.strokeRect(-fw / 2, -fh / 2, fw, fh); g.restore(); } });
  fields.wrapS = fields.wrapT = THREE.MirroredRepeatWrapping;
  const geo = new THREE.PlaneGeometry(size, size, 8, 8); geo.rotateX(-Math.PI / 2);
  const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - 0.5) * size / span + 0.5, (uv.getY(i) - 0.5) * size / span + 0.5);
  const m = new THREE.Mesh(geo, grassify(phys({ map: fields, roughness: 0.92, sheen: 0.3, sheenColor: new THREE.Color('#e6ffc0') }), 1 / 6)); m.receiveShadow = true; scene.add(m);
}
function lawn(x0, x1, z0, z1, k = 1, col = '#5fae3a') {
  const t = canvasTex(256, 256, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { const x = rnd() * w, y = rnd() * h, r = 20 + rnd() * 50;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rnd() > 0.5 ? 'rgba(140,200,70,0.35)' : 'rgba(40,100,30,0.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set((x1 - x0) / 30, (z1 - z0) / 30);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), layer(grassify(phys({ map: t, roughness: 0.9, sheen: 0.4, sheenColor: new THREE.Color('#e0ffb0') }), 1.1), k));
  m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0.02 * k, (z0 + z1) / 2); m.receiveShadow = true; scene.add(m); return m;
}
function asphalt(len, width, lines = true) {
  const t = canvasTex(256, 1024, (g, w, h) => { g.fillStyle = '#50565b'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 20000; i++) { const v = 60 + rnd() * 50; g.fillStyle = `rgba(${v},${v + 3},${v + 6},0.45)`; g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); }
    g.fillStyle = '#d9d6c8'; g.fillRect(0, 0, 10, h); g.fillRect(w - 10, 0, 10, h);
    if (lines) { g.fillStyle = '#f2d34a'; for (let y = 0; y < h; y += 128) g.fillRect(w / 2 - 3, y, 6, 64); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, len / (width * 4)); return t;
}
function road(x0, z0, x1, z1, width = 8, k = 2) {
  const len = Math.hypot(x1 - x0, z1 - z0);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(width, len), layer(phys({ map: asphalt(len, width), roughness: 0.85 }), k));
  m.rotation.set(-Math.PI / 2, 0, Math.atan2(x1 - x0, z1 - z0)); m.position.set((x0 + x1) / 2, 0.02 * k, (z0 + z1) / 2); m.receiveShadow = true; scene.add(m); return m;
}
function slab(x0, x1, z0, z1, k, mat) { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), layer(mat, k)); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0.02 * k, (z0 + z1) / 2); m.receiveShadow = true; scene.add(m); return m; }
const tileTex = (col = '#d8dcd6', line = 'rgba(120,124,118,0.55)', px = 32) => { const t = canvasTex(512, 512, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 16000; i++) { const v = 180 + rnd() * 60; g.fillStyle = `rgba(${v},${v},${v - 6},0.25)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
  g.strokeStyle = line; g.lineWidth = 2; for (let x = 0; x <= w; x += px) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
function paving(x0, x1, z0, z1, k, col, rep = 6) { const t = tileTex(col); t.repeat.set((x1 - x0) / rep, (z1 - z0) / rep); return slab(x0, x1, z0, z1, k, phys({ map: t, roughness: 0.8 })); }

// ---------- Pflanzen ----------
function palm(x, z, h = 9, lean = 0.1, rot = 0) {
  if (blocked(x, z, 3.5)) return null;
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g);
  const trunkM = phys({ color: '#9b7b57', roughness: 0.85 });
  const curve = new THREE.QuadraticBezierCurve3(V(0, 0, 0), V(lean * h * 0.3, h * 0.5, 0), V(lean * h, h, 0));
  add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.22, 8), trunkM), g);
  for (let i = 1; i < 9; i++) add(new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 6, 12), trunkM), g, curve.getPoint(i / 10).toArray(), [Math.PI / 2, 0, 0]);
  const top = curve.getPoint(1); const frondM = phys({ color: '#3f9a33', roughness: 0.5, clearcoat: 0.4, side: THREE.DoubleSide });
  for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2; const f = new THREE.Group(); f.position.copy(top); f.rotation.set(0, a, 0); g.add(f);
    const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.quadraticCurveTo(1.6, 0.55, 3.4, 0); shape.quadraticCurveTo(1.6, -0.55, 0, 0);
    const fg = new THREE.ShapeGeometry(shape, 8); const pos = fg.attributes.position; for (let k = 0; k < pos.count; k++) { const xx = pos.getX(k); pos.setZ(k, -0.12 * xx * xx); }
    fg.computeVertexNormals(); const m = add(new THREE.Mesh(fg, frondM), f, [0, 0, 0], [Math.PI / 2 - 0.15, 0, 0]); m.rotation.order = 'YXZ'; }
  add(new THREE.Mesh(sphere(0.35, 12), phys({ color: '#7a5a34', roughness: 0.7 })), g, top.toArray());
  return g;
}
// instanzierte Bäume (Laubkronen aus mehreren Kugeln) – auch für Orangenhaine (rows) und Büsche
const crownG = mergeGeometries([[0, 0, 0, 1], [0.5, 0.2, 0.25, 0.65], [-0.45, 0.25, -0.2, 0.62], [0.05, 0.55, -0.25, 0.55], [-0.2, -0.1, 0.45, 0.5]].map(([x, y, z, r]) => { const g = new THREE.IcosahedronGeometry(r, 1); g.translate(x, y, z); return g; }));
function trees(list, { orange = false } = {}) { // list: [x, z, hoehe, art(0 Baum,1 Busch)]
  list = list.filter(([x, z, h, k]) => !blocked(x, z, k === 1 ? 2.6 : 5));
  const n = list.length; const crowns = new THREE.InstancedMesh(crownG, phys({ roughness: 0.6, clearcoat: 0.2, sheen: 0.4, sheenColor: new THREE.Color('#d8ffb0') }), n);
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.16, 1, 6), phys({ color: '#6e4a2c', roughness: 0.8 }), n);
  const fruit = orange ? new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), phys({ color: '#ff9a1f', roughness: 0.3, clearcoat: 1 }), n * 6) : null;
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), Sv = new THREE.Vector3(), P = new THREE.Vector3(), C = new THREE.Color(), E = new THREE.Euler();
  let c = 0, t = 0, f = 0;
  list.forEach(([x, z, h, kind]) => { const bush = kind === 1; const cr = bush ? h * 0.6 : h * 0.36; E.set(0, rnd() * 6.28, 0); q.setFromEuler(E);
    Sv.set(cr, cr * 0.9, cr); P.set(x, bush ? cr * 0.6 : h - cr * 0.6, z); M.compose(P, q, Sv); crowns.setMatrixAt(c, M);
    C.setHSL(0.22 + rnd() * 0.08, 0.45 + rnd() * 0.15, (orange ? 0.17 : 0.22) + rnd() * 0.13); crowns.setColorAt(c++, C);
    if (!bush) { Sv.set(h * 0.12, h * 0.6, h * 0.12); P.set(x, h * 0.3, z); M.compose(P, new THREE.Quaternion(), Sv); trunks.setMatrixAt(t++, M); }
    if (fruit) for (let k = 0; k < 6; k++) { const a = rnd() * 6.28, e = (rnd() - 0.3) * 1.2; P.set(x + Math.cos(a) * Math.cos(e) * cr * 0.95, h - cr * 0.6 + Math.sin(e) * cr * 0.85, z + Math.sin(a) * Math.cos(e) * cr * 0.95); Sv.setScalar(0.09); M.compose(P, q, Sv); fruit.setMatrixAt(f++, M); } });
  crowns.count = c; trunks.count = t; if (fruit) fruit.count = f;
  [crowns, trunks, fruit].filter(Boolean).forEach((m) => { m.castShadow = m.receiveShadow = true; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; scene.add(m); });
}
function hedge(x, z, len, rotY = 0, h = 1.1) { add(new THREE.Mesh(rbox(len, h, 0.9, 0.35), hedgeM), scene, [x, h / 2, z], [0, rotY, 0]); }
function flowers(cx, cz, r, n = 260, cols = ['#ff5fa8', '#ffd23a', '#ff8a3a', '#ffffff', '#b07aff', '#ff4a4a']) {
  const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), phys({ roughness: 0.4, clearcoat: 0.6 }), n);
  const st = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 5), phys({ color: '#3f8a2c', roughness: 0.7 }), n);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), Sv = new THREE.Vector3(), P = new THREE.Vector3(), C = new THREE.Color();
  for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = r * Math.sqrt(rnd()), h = 0.25 + rnd() * 0.3; P.set(cx + Math.cos(a) * d, h, cz + Math.sin(a) * d); Sv.set(0.05 + rnd() * 0.03, 0.03, 0.05 + rnd() * 0.03); M.compose(P, q, Sv); im.setMatrixAt(i, M); C.set(cols[i % cols.length]); im.setColorAt(i, C);
    P.y = h * 0.5; Sv.set(0.025, h, 0.025); M.compose(P, q, Sv); st.setMatrixAt(i, M); }
  [im, st].forEach((m) => { m.castShadow = true; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; scene.add(m); });
  return im;
}
function grassTufts(spots, { n = 6000, r = 6, h = 0.12, exclude = () => false } = {}) {
  const g = new THREE.BufferGeometry(); const pos = [];
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI, c = Math.cos(a) * 0.5, s = Math.sin(a) * 0.5, lean = (k % 2 ? 0.25 : -0.2); pos.push(-c * 0.25, 0, -s * 0.25, c * 0.25, 0, s * 0.25, lean * c, 1, lean * s); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  const im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide }), n * spots.length);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), Sv = new THREE.Vector3(), P = new THREE.Vector3(), C = new THREE.Color(), E = new THREE.Euler(); let c = 0;
  spots.forEach(([cx, cz]) => { for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = r * Math.sqrt(rnd()); const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (exclude(x, z)) continue;
    const hh = h * (0.5 + rnd() * 0.9); E.set(0, rnd() * 6.28, 0); q.setFromEuler(E); Sv.set(hh * 1.1, hh, hh * 1.1); P.set(x, 0.02, z); M.compose(P, q, Sv); im.setMatrixAt(c, M);
    C.setHSL(0.22 + rnd() * 0.08, 0.5 + rnd() * 0.2, 0.22 + rnd() * 0.16); im.setColorAt(c++, C); } });
  im.count = c; im.receiveShadow = true; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; scene.add(im); return im;
}

// ---------- Glasmenschen ----------
const { FBXLoader } = await import('three/addons/loaders/FBXLoader.js');
const GLAS = await (async () => { const o = await new FBXLoader().loadAsync('./assets/glasmensch.fbx'); o.updateMatrixWorld(true); const geos = [];
  o.traverse((c) => { if (c.isMesh) { const g = c.geometry.clone(); g.applyMatrix4(c.matrixWorld); geos.push(g); } });
  const bb = new THREE.Box3(); geos.forEach((g) => { g.computeBoundingBox(); bb.union(g.boundingBox); });
  const ctr = bb.getCenter(new THREE.Vector3()), hgt = bb.max.y - bb.min.y; geos.forEach((g) => { g.translate(-ctr.x, -bb.min.y, -ctr.z); g.scale(1 / hgt, 1 / hgt, 1 / hgt); g.computeVertexNormals(); });
  return geos; })();
const glasCols = ['#3fb6ff', '#ff8a3a', '#ff5fa8', '#b07aff', '#ffd23a', '#2ae0c0', '#5fd13a', '#ff6a6a'];
const glasMat = {};
function glassMat(col) { return glasMat[col] ||= new THREE.MeshPhysicalMaterial({ color: GREY ? '#9fb0c0' : col, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.68,
  iridescence: 0.6, iridescenceIOR: 1.4, sheen: 0.5, sheenColor: new THREE.Color('#ffffff'), envMapIntensity: 1.7, depthWrite: false }); }
function person(i, x, z, rotY = 0, h = 1.75, parent = scene) {
  const p = new THREE.Group(); const m = glassMat(glasCols[i % glasCols.length]);
  GLAS.forEach((g) => { const k = new THREE.Mesh(g, m); k.castShadow = true; k.renderOrder = 1; p.add(k); });
  p.scale.setScalar(h * (0.92 + ((i * 37) % 17) / 100)); p.position.set(x, 0, z); p.rotation.y = rotY; parent.add(p); return p;
}
// Person läuft einen Pfad (Liste von Punkten) mit Geschwindigkeit v ab, wippt beim Gehen
function walker(i, pts, v = 1.2, phase = 0, h = 1.75, yFn = null, hideFn = null) {
  const p = person(i, 0, 0, 0, h); const path = new THREE.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0, z))); const L = path.getLength();
  ANIM.push((t) => { const s = ((t * v + phase) % L + L) % L; const u = s / L; const a = path.getPointAt(u), b = path.getPointAt(Math.min(0.999, u + 0.002));
    p.position.set(a.x, Math.abs(Math.sin(t * 7 + i)) * 0.04 + (yFn ? yFn(a.x, a.z) : 0), a.z); p.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); if (hideFn) p.visible = !hideFn(a.x, a.z); });
  return p;
}


// ---------- Licht ----------
function sunLight(pos, color, int, size, target = [0, 0, 0], far = 200) {
  const s = new THREE.DirectionalLight(color, int); s.position.set(...pos); s.target.position.set(...target); s.castShadow = true; s.shadow.mapSize.set(4096, 4096);
  Object.assign(s.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far }); s.shadow.bias = -0.0003; s.shadow.normalBias = 0.03;
  scene.add(s, s.target); return s;
}
function bubbles(n, box, rMin, rMax) {
  for (let i = 0; i < n; i++) { const b = new THREE.Mesh(sphere(rMin + rnd() * (rMax - rMin), 40), bubbleMaterial);
    b.position.set(box[0] + rnd() * (box[1] - box[0]), box[2] + rnd() * (box[3] - box[2]), box[4] + rnd() * (box[5] - box[4])); scene.add(b);
    const p0 = b.position.clone(), sp = (box[3] - box[2]) * (0.03 + rnd() * 0.05), ph = rnd() * 6; ANIM.push((t) => b.position.set(p0.x + Math.sin(t * 0.8 + ph) * (rMax * 2), box[2] + ((p0.y - box[2] + t * sp) % ((box[3] - box[2]) * 1.2)), p0.z + Math.cos(t * 0.6 + ph) * rMax)); }
}
function cutter2(cams, segStart, slot = 1.5) {
  const seq = cams.map((c, i) => ({ ...c, len: c.len || 1, i })); const total = seq.reduce((a, c) => a + c.len, 0);
  return (t) => { let k = Math.floor(Math.max(0, t - segStart) / slot); const loop = Math.floor(k / total); k %= total; let acc = 0, c = seq[0];
    for (const x of seq) { if (k < acc + x.len) { c = x; break; } acc += x.len; }
    const u = Math.min(1, Math.max(0, (Math.max(0, t - segStart) - (loop * total + acc) * slot) / (c.len * slot))); const v = c.f(u, t);
    camera.position.copy(v.pos); camera.fov = v.fov || 40; camera.near = v.near || 0.3; camera.far = v.far || (camera.near < 0.1 ? 120 : 1200); camera.updateProjectionMatrix(); camera.lookAt(v.at);
    if (v.roll) camera.rotateZ(v.roll); return c.i; };
}
// Kamerawackler
const shake = (t, t0, amp = 0.25, d = 0.6) => { const u = t - t0; if (u < 0 || u > d) return V(0, 0, 0); const k = amp * (1 - u / d) ** 2; return V(Math.sin(u * 61) * k, Math.sin(u * 47 + 1) * k, Math.sin(u * 53 + 2) * k * 0.5); };

// Funken-Partikel (für Säge / Modellbau)
function sparks(n = 60, col = '#ffd27a') {
  const g = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ color: new THREE.Color(col).multiplyScalar(3), size: 0.05, transparent: true, depthWrite: false, toneMapped: false });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts);
  const seeds = Array.from({ length: n }, () => [rnd(), rnd(), rnd(), rnd()]);
  pts.userData.at = (t, origin, on, spread = 1) => { pts.visible = on; if (!on) return;
    seeds.forEach(([a, b, c, d], i) => { const life = 0.45, age = ((t * 1.7 + d) % life); const dir = V((a - 0.5) * 2.2, 0.6 + b * 1.4, (c - 0.5) * 2.2).multiplyScalar(spread);
      pos[i * 3] = origin.x + dir.x * age * 2.2; pos[i * 3 + 1] = origin.y + dir.y * age * 2.2 - 4.9 * age * age; pos[i * 3 + 2] = origin.z + dir.z * age * 2.2; }); g.attributes.position.needsUpdate = true; };
  return pts;
}
// Text-Schild (Canvas)
function signTex(lines, { w = 1024, h = 512, bg = '#ffffff', fg = '#1a6fc0', font = 120, sub = 60 } = {}) {
  return canvasTex(w, h, (g) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, bg); gr.addColorStop(1, bg); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.textAlign = 'center'; g.fillStyle = fg; lines.forEach((l, i) => { g.font = `bold ${i ? sub : font}px Nunito, "Open Sans", sans-serif`; g.fillText(l, w / 2, h * (lines.length === 1 ? 0.62 : 0.38 + i * 0.3)); }); });
}

let composerOpts = {}, CAMS = null, LABELS = null;
const extra = []; // Funktionen, die nach dem Kamera-Update laufen (z. B. Kamerawackler)


// =====================================================================
// Folge 4 – AT&T Picturephone. Bausteine: Büro (mit Bildtelefon), Labor, Pittsburgh, Weltausstellung 1964
// =====================================================================
const RTS = [];        // Render-Targets für Live-Bildschirme: { rt, cam, on(t), hide:[...] }
const OVL = document.getElementById('stage');
const deskWhite = phys({ color: '#ffffff', roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05 });
const shellW = phys({ color: '#f7fbff', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 });
const blackGl = phys({ color: '#0a1622', roughness: 0.05, clearcoat: 1, metalness: 0.2 });
const glowMat = (c, k = 2.2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false });
const tint = GREY ? new THREE.Vector3(0.75, 0.82, 0.9) : new THREE.Vector3(0.62, 0.86, 1.15);

// ---------- Live-Bildschirm (Shader): Zeilenaufbau, Abtastlinien, bläuliche Aero-Tönung, Alternativbild ----------
function screenMat(map, { alt = null } = {}) {
  return new THREE.ShaderMaterial({ uniforms: { map: { value: map }, altMap: { value: alt || map }, alt: { value: 0 }, reveal: { value: 1 }, on: { value: 1 }, tint: { value: tint }, lines: { value: 250 }, gain: { value: 1.0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D map, altMap; uniform float alt, reveal, on, lines, gain; uniform vec3 tint; varying vec2 vUv;
      void main(){ vec3 c = texture2D(map, vUv).rgb; vec3 a = texture2D(altMap, vUv).rgb; c = mix(c, a, alt);
        float l = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(l) * tint, c * tint, 0.45) * gain;
        c *= 0.84 + 0.16 * sin(vUv.y * lines * 3.14159);
        float rv = step(1.0 - vUv.y, reveal);
        vec3 off = vec3(0.012, 0.03, 0.05);
        c = mix(off, c, rv * on);
        float edge = exp(-abs((1.0 - vUv.y) - reveal) * 90.0) * on * (1.0 - step(0.999, reveal));
        c += vec3(0.5, 0.85, 1.0) * edge * 1.5;
        vec2 d = vUv - 0.5; c *= 1.0 - dot(d, d) * 0.9;
        c += vec3(0.04, 0.06, 0.08) * (1.0 - smoothstep(0.0, 0.5, length(d - vec2(-0.18, 0.2))));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` });
}
function liveFeed(w = 512, h = 448, fov = 56) {
  const rt = new THREE.WebGLRenderTarget(w, h, { samples: 2 }); const cam = new THREE.PerspectiveCamera(fov, w / h, 0.05, 400);
  const e = { rt, cam, on: () => true, hide: [] }; RTS.push(e); return e;
}
// leicht gewölbte Bildröhre (keine planparallele Fläche vor dem Gehäuse)
function bulgeGeo(w, h, b) { const g = new THREE.PlaneGeometry(w, h, 16, 16); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / (w / 2), y = p.getY(i) / (h / 2); p.setZ(i, b * (1 - 0.5 * (x * x + y * y))); } g.computeVertexNormals(); return g; }
// Text-Bild für Bildschirme
function screenText(lines, { bg = '#0b2a44', fg = '#bfeaff', w = 512, h = 448 } = {}) {
  return canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.textAlign = 'center'; lines.forEach((l, i) => { g.font = `900 ${i ? 46 : 62}px Nunito, sans-serif`; g.fillText(l, w / 2, h * 0.45 + i * 70); }); });
}

// ---------- Das Picturephone (Mod II, Aero-Look). Ursprung = Tischoberfläche, Bildschirm schaut nach +z ----------
function picturephone(parent, pos, rotY = 0, { map = null, old = false } = {}) {
  const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY; parent.add(g);
  const sh = old ? phys({ color: '#d9e0e6', roughness: 0.3, clearcoat: 0.6 }) : shellW;
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.05, 40), old ? chrome : aqua), g, [0, 0.022, 0.0]);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.09, 20), chrome), g, [0, 0.09, 0]);
  const head = new THREE.Group(); head.position.set(0, 0.135, 0); g.add(head);
  add(new THREE.Mesh(rbox(0.34, 0.31, 0.25, 0.07), sh), head, [0, 0.155, -0.005]);
  // Bildschirm (gewölbt) mit Chromrahmen
  const sm0 = screenMat(map || screenText(['']));
  const scr = add(new THREE.Mesh(bulgeGeo(0.235, 0.2, 0.012), sm0), head, [0, 0.145, 0.134], null, null, false);
  const fr = phys({ color: old ? '#9aa6b0' : '#2b9be0', roughness: 0.15, clearcoat: 1 });
  [[0, 0.258, 0.25, 0.018], [0, 0.032, 0.25, 0.018]].forEach(([x, y, w, h]) => add(new THREE.Mesh(rbox(w, h, 0.03, 0.008), fr), head, [x, y, 0.128]));
  [[-0.125, 0.145], [0.125, 0.145]].forEach(([x, y]) => add(new THREE.Mesh(rbox(0.018, 0.244, 0.03, 0.008), fr), head, [x, y, 0.128]));
  // Kamera-Schlitz oben + Objektiv
  add(new THREE.Mesh(rbox(0.13, 0.04, 0.05, 0.015), blackGl), head, [0, 0.3, 0.1]);
  add(new THREE.Mesh(sphere(0.014, 20), phys({ color: '#3fb6ff', roughness: 0, metalness: 0.4, clearcoat: 1 })), head, [0, 0.3, 0.127]);
  // Klappspiegel (Scharnier an der Vorderkante oben)
  const flap = new THREE.Group(); flap.position.set(0, 0.333, 0.115); head.add(flap);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 10), chrome), flap, [0, 0, 0], [0, 0, Math.PI / 2]);
  add(new THREE.Mesh(rbox(0.13, 0.008, 0.075, 0.004), chrome), flap, [0, 0.0, -0.042]);
  add(new THREE.Mesh(rbox(0.118, 0.004, 0.064, 0.002), phys({ color: '#dff6ff', roughness: 0, metalness: 1 })), flap, [0, 0.0165, -0.042]);
  // grüne Status-LED
  const led = add(new THREE.Mesh(sphere(0.007, 12), glowMat('#5fff6a', 1)), head, [0.105, 0.012, 0.125]);
  g.userData = { head, screen: scr, sm: sm0, flap, led, setFlap: (a) => (flap.rotation.x = a) };
  return g;
}
// Tastentelefon (Touch-Tone) mit 12 leuchtenden Tasten
function keypadPhone(parent, pos, rotY = 0) {
  const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY; parent.add(g);
  add(new THREE.Mesh(rbox(0.2, 0.075, 0.23, 0.03), shellW), g, [0, 0.034, 0]);
  add(new THREE.Mesh(capsule(0.024, 0.16), aqua), g, [0, 0.095, -0.06], [0, 0, Math.PI / 2]);
  [-0.09, 0.09].forEach((x) => add(new THREE.Mesh(sphere(0.032, 20), aqua), g, [x, 0.095, -0.06], null, [0.9, 0.75, 0.9]));
  const keys = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const m = phys({ color: '#e9f6ff', roughness: 0.2, clearcoat: 1, emissive: new THREE.Color('#6ff0ff'), emissiveIntensity: 0 });
    const k = add(new THREE.Mesh(rbox(0.036, 0.016, 0.026, 0.006), m), g, [(c - 1) * 0.046, 0.078, 0.0 + r * 0.033], [-0.25, 0, 0]); keys.push(k); }
  g.userData.keys = keys; return g;
}

// ---------- Büro (Aero, 7 × 6 m). Raum-Ursprung ox; Schreibtisch an der Fensterseite ----------
const floorTex = (() => { const t = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#d9c4a2'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 64) { for (let x = (y / 64) % 2 ? -100 : 0; x < w; x += 200) { const v = 190 + rnd() * 40; g.fillStyle = `rgb(${v + 20},${v},${v - 30})`; g.fillRect(x + 2, y + 2, 196, 60); } }
  for (let i = 0; i < 3000; i++) { g.fillStyle = 'rgba(120,80,40,0.08)'; g.fillRect(rnd() * w, rnd() * h, 30 + rnd() * 60, 1); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3.5, 3); return t; })();
async function office(ox, { accent = '#27b9e8', wall = '#eef6fb', nameplate = null, bdShift = 0 } = {}) {
  const O = new THREE.Group(); O.position.x = ox; scene.add(O);
  const wallM = phys({ color: wall, roughness: 0.65 });
  const accM = phys({ color: accent, roughness: 0.15, clearcoat: 1 });
  // Boden (einzige Fläche auf y=0), Decke, Wände als Einzelflächen
  const fl = add(new THREE.Mesh(new THREE.PlaneGeometry(7, 6), phys({ map: floorTex, roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.2 })), O, [0, 0, 0], [-Math.PI / 2, 0, 0], null, false);
  add(new THREE.Mesh(new THREE.PlaneGeometry(7, 6), phys({ color: '#f8fbfd', roughness: 0.8 })), O, [0, 3.0, 0], [Math.PI / 2, 0, 0], null, false);
  add(new THREE.Mesh(new THREE.PlaneGeometry(6, 3.0), wallM), O, [-3.5, 1.5, 0], [0, Math.PI / 2, 0], null, false);
  add(new THREE.Mesh(new THREE.PlaneGeometry(6, 3.0), wallM), O, [3.5, 1.5, 0], [0, -Math.PI / 2, 0], null, false);
  add(new THREE.Mesh(new THREE.PlaneGeometry(7, 3.0), wallM), O, [0, 1.5, 3], [0, Math.PI, 0], null, false);
  // Rückwand mit Panoramafenster (Öffnung x −2.6…2.6, y 0.9…2.6) + Aero-Bild weit dahinter
  const frM = phys({ color: wall, roughness: 0.6 });
  add(new THREE.Mesh(new THREE.BoxGeometry(7, 0.9, 0.2), frM), O, [0, 0.45, -3.1]); add(new THREE.Mesh(new THREE.BoxGeometry(7, 0.4, 0.2), frM), O, [0, 2.8, -3.1]);
  add(new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.7, 0.2), frM), O, [-3.05, 1.75, -3.1]); add(new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.7, 0.2), frM), O, [3.05, 1.75, -3.1]);
  [-1.3, 0, 1.3].forEach((x) => add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.62, 0.08), chrome), O, [x, 1.79, -3.08]));
  add(new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.05, 0.3), chrome), O, [0, 0.925, -2.95]);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.7), winGlass); gl.position.set(0, 1.75, -3.165); O.add(gl);
  const bd = await new THREE.TextureLoader().loadAsync('./backdrop.jpg'); bd.colorSpace = THREE.SRGBColorSpace;
  const bdm = new THREE.Mesh(new THREE.PlaneGeometry(80, 50), new THREE.MeshBasicMaterial({ map: bd, color: new THREE.Color(1.2, 1.2, 1.2), fog: false })); bdm.position.set(bdShift, 6, -40 - ox * 0.012); O.add(bdm);
  // Deckenleuchten (Lichtflächen, leicht unter der Decke)
  [[-1.5, -1.0], [1.5, -1.0], [-1.5, 1.4], [1.5, 1.4]].forEach(([x, z]) => add(new THREE.Mesh(rbox(1.0, 0.04, 0.5, 0.02), glowMat('#ffffff', 1.4)), O, [x, 2.96, z], null, null, false));
  // Schreibtisch
  add(new THREE.Mesh(rbox(1.8, 0.05, 0.85, 0.02), deskWhite), O, [0, 0.75, -1.0]);
  add(new THREE.Mesh(rbox(1.7, 0.6, 0.04, 0.02), accM), O, [0, 0.42, -1.38]);
  [[-0.84, -0.62], [0.84, -0.62], [-0.84, -1.38], [0.84, -1.38]].forEach(([x, z]) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 10), chrome), O, [x, 0.365, z]));
  // Stuhl
  add(new THREE.Mesh(rbox(0.55, 0.08, 0.5, 0.04), accM), O, [0, 0.47, 0.15]); add(new THREE.Mesh(rbox(0.55, 0.6, 0.07, 0.04), accM), O, [0, 0.85, 0.45]);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 10), chrome), O, [0, 0.24, 0.15]); add(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.025, 24), chrome), O, [0, 0.0125 + 0.004, 0.15]);
  // Vorderwand: Aquarium-Schrank, Pflanze, Regal; Seitenwand: Poster mit Seifenblasen
  add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.8, 0.5), phys({ color: '#ffffff', roughness: 0.3, clearcoat: 0.8 })), O, [-1.6, 0.4, 2.7]);
  add(new THREE.Mesh(rbox(1.7, 0.7, 0.42, 0.04), phys({ color: '#bfeeff', roughness: 0, transparent: true, opacity: 0.38, clearcoat: 1, depthWrite: false })), O, [-1.6, 1.165, 2.7]);
  for (let i = 0; i < 7; i++) { const f = add(new THREE.Mesh(sphere(0.035, 12), phys({ color: ['#ff8a3a', '#ffd23a', '#3fb6ff'][i % 3], roughness: 0.2 })), O, [-2.2 + i * 0.2, 1.1 + (i % 3) * 0.12, 2.7], null, [1.6, 1, 0.6]);
    const p0 = f.position.clone(); ANIM.push((t) => { f.position.x = p0.x + Math.sin(t * 0.7 + i) * 0.15; }); }
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.45, 24), accM), O, [2.8, 0.225, 2.5]);
  const leafM = phys({ color: '#4fbf3a', roughness: 0.4, clearcoat: 0.5 });
  [[0, 0.75, 0, 0.32], [0.18, 1.0, 0.1, 0.24], [-0.15, 1.05, -0.08, 0.22], [0.02, 1.25, 0.05, 0.2]].forEach(([x, y, z, r]) => add(new THREE.Mesh(sphere(r, 24), leafM), O, [2.8 + x, y, 2.5 + z]));
  const poster = canvasTex(512, 700, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1d78d6'); gr.addColorStop(0.6, '#8fdcff'); gr.addColorStop(1, '#bff07a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 14; i++) { const x = rnd() * w, y = rnd() * h * 0.7, r = 15 + rnd() * 50; g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fill(); }
    g.fillStyle = '#ffffff'; g.font = '900 64px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('ZUKUNFT', w / 2, h - 90); });
  add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.2, 0.86), chrome), O, [3.47, 1.7, 0.6]);
  add(new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.1), phys({ map: poster, roughness: 0.3, clearcoat: 1 })), O, [3.43, 1.7, 0.6], [0, -Math.PI / 2, 0], null, false);
  add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.04, 1.6), deskWhite), O, [-3.35, 1.6, 0.4]);
  [['#5fd13a', -0.2], ['#3fb6ff', 0.2], ['#ff8a3a', 0.55]].forEach(([c, z]) => add(new THREE.Mesh(sphere(0.09, 20), phys({ color: c, roughness: 0, transparent: true, opacity: 0.75, clearcoat: 1 })), O, [-3.3, 1.71, 0.4 + z]));
  if (nameplate) { const np = signTex([nameplate], { w: 512, h: 128, bg: '#ffffff', fg: '#1a6fc0', font: 70 });
    const nb = new THREE.Group(); nb.position.set(0.55, 0.775, -0.72); nb.rotation.x = -0.35; O.add(nb); add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.075, 0.03), accM), nb, [0, 0.03, 0]);
    add(new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.07), layer(new THREE.MeshPhysicalMaterial({ map: np, roughness: 0.3 }), 2)), nb, [0, 0.03, 0.028], null, null, false); }
  // Licht
  const L1 = new THREE.RectAreaLight('#ffffff', 2.4, 5, 3); L1.position.set(ox, 2.9, 0); L1.lookAt(ox, 0, 0); scene.add(L1);
  const sun = new THREE.SpotLight('#fff1d6', 60, 14, 0.7, 0.7, 1.5); sun.position.set(ox + 1.5, 4.5, -7); sun.target.position.set(ox, 0.8, -0.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight('#f4fbff', '#c8bca8', 0.5));
  return O;
}
// Glasmensch, "sitzend" hinter dem Tisch (Unterkörper unter dem Boden versteckt) + winkende Glas-Hand
function sitter(i, O, x, z, rotY, { wave = null, h = 1.25, sink = -0.17 } = {}) {
  const p = person(i, x, z, rotY, h, O); p.position.y = -sink;
  const hand = new THREE.Mesh(sphere(0.07, 20), glassMat(glasCols[i % glasCols.length])); hand.renderOrder = 1; O.add(hand); hand.visible = false;
  const base = V(x, 0, z); const fwd = V(Math.sin(rotY), 0, Math.cos(rotY)), side = V(Math.cos(rotY), 0, -Math.sin(rotY));
  if (wave) ANIM.push((t) => { const on = wave(t); hand.visible = on; p.position.y = -sink + Math.abs(Math.sin(t * 5 + i)) * (on ? 0.02 : 0.006);
    if (on) hand.position.copy(base).addScaledVector(side, 0.52).addScaledVector(fwd, 0.18).setY(headY(h, sink) - 0.22 + Math.sin(t * 11) * 0.05).add(V(Math.sin(t * 11) * 0.05 * side.x, 0, Math.sin(t * 11) * 0.05 * side.z)); });
  else ANIM.push((t) => { p.position.y = -sink + Math.sin(t * 2.2 + i) * 0.006; });
  return p;
}
// Kopfhöhe einer sitzenden Figur
const headY = (h = 1.25, sink = -0.17) => 0.757 * h - sink;

// ---------- Großer Zähler als Aero-Pille (HTML) ----------
function bigCounter(y = 760) {
  const d = document.createElement('div'); d.className = 'callout'; d.style.cssText += `left:540px;top:${y}px;font-size:120px;padding:24px 64px;border-radius:80px;`; OVL.appendChild(d); d.style.opacity = 0;
  return (txt, op = 1, sc = 1) => { d.innerHTML = txt; d.style.opacity = op; d.style.transform = `translate(-50%,-50%) scale(${sc})`; if (GREY) d.style.background = 'linear-gradient(180deg, rgba(200,208,218,.85) 0%, rgba(120,132,148,.82) 48%, rgba(90,102,118,.86) 52%, rgba(150,160,174,.84) 100%)'; };
}
const pop = (t, t0) => { const u = cl((t - t0) / 0.22); const c1 = 1.70158, c3 = c1 + 1; return 0.5 + 0.5 * (1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2)); };

// ---------- Labor (weiß, Panoramafenster, Aquarium, Tafel, großer Aero-Monitor) ----------
async function lab() {
  const room = new THREE.Group(); scene.add(room);
  const wallM = phys({ color: '#f2f7fa', roughness: 0.6 });
  add(new THREE.Mesh(new THREE.PlaneGeometry(12, 9), phys({ map: (() => { const t = tileTex('#e9eef0', 'rgba(150,160,165,0.5)', 64); t.repeat.set(6, 4.5); return t; })(), roughness: 0.35, clearcoat: 0.6 })), room, [0, 0, 0], [-Math.PI / 2, 0, 0], null, false);
  add(new THREE.Mesh(new THREE.PlaneGeometry(12, 9), phys({ color: '#f8fbfd', roughness: 0.8 })), room, [0, 4.3, 0], [Math.PI / 2, 0, 0], null, false);
  add(new THREE.Mesh(new THREE.PlaneGeometry(9, 4.3), wallM), room, [-6, 2.15, 0], [0, Math.PI / 2, 0], null, false);
  add(new THREE.Mesh(new THREE.PlaneGeometry(9, 4.3), wallM), room, [6, 2.15, 0], [0, -Math.PI / 2, 0], null, false);
  add(new THREE.Mesh(new THREE.PlaneGeometry(12, 4.3), wallM), room, [0, 2.15, 4.5], [0, Math.PI, 0], null, false);
  const bd = await new THREE.TextureLoader().loadAsync('./backdrop.jpg'); bd.colorSpace = THREE.SRGBColorSpace;
  const bdm = new THREE.Mesh(new THREE.PlaneGeometry(90, 56), new THREE.MeshBasicMaterial({ map: bd, color: new THREE.Color(1.25, 1.25, 1.25), fog: false })); bdm.position.set(0, 9, -45); scene.add(bdm);
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 2.6), winGlass); hole.position.set(0, 2.35, -4.47); scene.add(hole);
  const fr = phys({ color: '#f2f7fa', roughness: 0.6 });
  add(new THREE.Mesh(new THREE.BoxGeometry(12, 1.05, 0.2), fr), room, [0, 0.525, -4.5]); add(new THREE.Mesh(new THREE.BoxGeometry(12, 0.65, 0.2), fr), room, [0, 3.975, -4.5]);
  add(new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.6, 0.2), fr), room, [-5.25, 2.35, -4.5]); add(new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.6, 0.2), fr), room, [5.25, 2.35, -4.5]);
  [-3, -1, 1, 3].forEach((x) => add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.6, 0.1), chrome), room, [x, 2.35, -4.47]));
  [[-3, -1], [3, -1], [-3, 2.2], [3, 2.2], [0, 0.6]].forEach(([x, z]) => add(new THREE.Mesh(rbox(1.6, 0.05, 0.6, 0.02), glowMat('#ffffff', 1.3)), room, [x, 4.27, z], null, null, false));
  // Labortisch
  const tb = new THREE.Group(); tb.position.set(0.6, 0, -1.2); room.add(tb);
  add(new THREE.Mesh(rbox(3.4, 0.08, 1.4, 0.03), phys({ color: '#ffffff', roughness: 0.2, clearcoat: 1 })), tb, [0, 0.95, 0]);
  [[-1.55, -0.6], [1.55, -0.6], [-1.55, 0.6], [1.55, 0.6]].forEach(([x, z]) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.95, 10), chrome), tb, [x, 0.47, z]));
  [[-1.2, 0.2, '#5fd13a'], [-0.95, -0.25, '#3fb6ff'], [-1.4, -0.3, '#ff8a3a']].forEach(([x, z, c]) => { add(new THREE.Mesh(sphere(0.11, 24), phys({ color: '#e8f8ff', roughness: 0, transparent: true, opacity: 0.35, clearcoat: 1, depthWrite: false })), tb, [x, 1.1, z]); add(new THREE.Mesh(sphere(0.085, 20), phys({ color: c, roughness: 0.1, transparent: true, opacity: 0.8 })), tb, [x, 1.08, z]); add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.18, 12), phys({ color: '#e8f8ff', transparent: true, opacity: 0.4, depthWrite: false })), tb, [x, 1.27, z]); });
  // Tafel (linke Wand) – Inhalt austauschbar
  const boardC = document.createElement('canvas'); boardC.width = 1024; boardC.height = 640; const boardT = new THREE.CanvasTexture(boardC); boardT.colorSpace = THREE.SRGBColorSpace;
  add(new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.25), new THREE.MeshPhysicalMaterial({ map: boardT, roughness: 0.6 })), room, [-5.88, 2.2, -0.5], [0, Math.PI / 2, 0], null, false);
  add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.4, 3.8), chrome), room, [-5.96, 2.2, -0.5]);
  // Kalender + großer Monitor (rechte Wand)
  const calM = new THREE.MeshBasicMaterial({ color: '#dddddd' }); add(new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.64), calM), room, [5.93, 3.75, -2.2], [0, -Math.PI / 2, 0], null, false);
  add(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.7, 0.62), deskWhite), room, [5.975, 3.75, -2.2]);
  const cals = {}; const setCal = (y) => { calM.map = cals[y] ||= signTex([String(y), 'Bell Labs'], { w: 512, h: 600, bg: '#ffffff', fg: '#c0392b', font: 160, sub: 44 }); calM.needsUpdate = true; };
  const monC = document.createElement('canvas'); monC.width = 1024; monC.height = 640; const monT = new THREE.CanvasTexture(monC); monT.colorSpace = THREE.SRGBColorSpace;
  const mon = new THREE.Group(); mon.position.set(5.85, 2.3, -2.2); mon.rotation.y = -Math.PI / 2; room.add(mon);
  add(new THREE.Mesh(rbox(2.3, 1.5, 0.1, 0.06), phys({ color: '#f6fafd', roughness: 0.2, clearcoat: 1 })), mon, [0, 0, 0]);
  add(new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.31), new THREE.MeshBasicMaterial({ map: monT, toneMapped: false })), mon, [0, 0, 0.07], null, null, false);
  // Aquarium-Regal hinten links
  add(new THREE.Mesh(rbox(1.6, 0.9, 0.6, 0.05), phys({ color: '#bfeeff', roughness: 0, transparent: true, opacity: 0.45, clearcoat: 1, depthWrite: false })), room, [-4.2, 1.5, -3.6]);
  add(new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.05, 0.7), phys({ color: '#ffffff', roughness: 0.3 })), room, [-4.2, 0.525, -3.6]);
  const L1 = new THREE.RectAreaLight('#ffffff', 2.2, 6, 3); L1.position.set(0, 4.15, 0.5); L1.lookAt(0, 0, 0.5); scene.add(L1);
  sunLight([3, 9, -14], '#ffd9a0', 2.6, 8, [0, 0, 0], 40);
  scene.add(new THREE.HemisphereLight('#fff6e8', '#b8c4c8', 0.55)); renderer.toneMappingExposure = GREY ? 0.74 : 0.8;
  const rimL = new THREE.SpotLight('#ffe7c2', 22, 10, 0.6, 0.6, 1.5); rimL.position.set(2.5, 3.6, -3); rimL.target.position.set(-0.5, 1.5, 0); scene.add(rimL, rimL.target);
  bubbles(10, [-5, 5, 0.5, 3.8, -3.5, 3], 0.05, 0.14);
  composerOpts = GREY ? {} : { cool: [-0.005, 0.0, 0.01], warm: [0.04, 0.02, -0.02], sat: 1.1 };
  return { room, tb, boardC, boardT, monC, monT, setCal };
}
// Professor in mehreren Posen, je Zeit sichtbar
function profSet(poses, pos, rotY, scale = 0.95) {
  const P = {}; poses.forEach((k) => { const p = makeProfessor(k); p.position.set(...pos); p.rotation.y = rotY; p.scale.setScalar(scale); scene.add(p); P[k] = p; });
  P.show = (k, t) => { poses.forEach((n) => (P[n].visible = n === k)); if (k === 'cheer' && t !== undefined) { const w = Math.sin(t * 9) * 0.3; P.cheer.userData.la.rotation.z = -2.55 + w; P.cheer.userData.ra.rotation.z = 2.55 - w; } };
  return P;
}

// =====================================================================
// PITTSBURGH (Meter). Spitze "The Point" bei CX; Allegheny nach NO, Monongahela nach SO, Ohio nach W
// =====================================================================
const CX = 3000;
const dA = V(0.85, 0, -0.53).normalize(), dM = V(0.9, 0, 0.44).normalize(), dO = V(-1, 0, 0.08).normalize(), RW = 290;
function riverD(x, z) { // Abstand zum nächsten Flusslauf (Halbgeraden ab der Spitze)
  let m = 1e9; for (const d of [dA, dM, dO]) { const u = Math.max(0, x * d.x + z * d.z); m = Math.min(m, Math.hypot(x - d.x * u, z - d.z * u)); } return m; }
const inDowntown = (x, z) => x > 120 && x < 1500 && z > -x * 0.62 + RW * 0.62 && z < x * 0.49 - RW * 0.56;
const TA = { x: 640, z: -48, w: 46, d: 40, h: 62 }, TB = { x: 640, z: 50, w: 38, d: 38, h: 124 }; // Rathaus-Turm (Bürgermeister) und Alcoa-Turm, getrennt durch eine Straße bei z = 0
const winTex = (() => { const mk = (lit) => { const t = canvasTex(256, 256, (g, w, h) => { g.fillStyle = lit ? '#000000' : '#dfe6ec'; g.fillRect(0, 0, w, h);
  for (let fy = 0; fy < 4; fy++) for (let fx = 0; fx < 4; fx++) { const x = fx * 64 + 8, y = fy * 64 + 14; const on = rnd() < 0.18;
    if (lit) { if (on) { g.fillStyle = '#7ff4ff'; g.fillRect(x + 14, y + 12, 20, 16); } }
    else { g.fillStyle = '#2e5f86'; g.fillRect(x, y, 48, 40); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x, y, 48, 8); } } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }; return [mk(false), mk(true)]; })();
const alcoaTex = (() => { const t = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#c9d3db'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { const gr = g.createLinearGradient(x, y, x + 64, y + 64); gr.addColorStop(0, '#f4f8fb'); gr.addColorStop(1, '#8e9aa5');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x + 32, y + 4); g.lineTo(x + 60, y + 32); g.lineTo(x + 32, y + 60); g.lineTo(x + 4, y + 32); g.closePath(); g.fill(); g.fillStyle = '#1f4c70'; g.fillRect(x + 24, y + 26, 16, 12); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
function boxUV(w, h, d, tile = 16) { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv;
  const sz = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * sz[f][0] / tile, uv.getY(i) * sz[f][1] / tile); } return g; }
const bldMats = ['#e9ecef', '#d7dde3', '#f1e7d6', '#cfd8e0', '#e3e8ee'].map((c) => phys({ color: c, map: winTex[0], emissiveMap: winTex[1], emissive: new THREE.Color('#ffffff'), emissiveIntensity: GREY ? 0.15 : 0.9, roughness: 0.35, clearcoat: 0.6, metalness: 0.1 }));
const roofM = phys({ color: '#9aa5ae', roughness: 0.7 });
function building(x, z, w, d, h, mat, parent) {
  const m = add(new THREE.Mesh(boxUV(w, h, d), [mat, mat, roofM, roofM, mat, mat]), parent, [x, h / 2 + 0.25, z]);
  add(new THREE.Mesh(new THREE.BoxGeometry(w * 0.4, 3.5, d * 0.4), roofM), parent, [x + w * 0.15, h + 0.25 + 1.75, z - d * 0.1]);
  return m;
}
function bridge(parent, p0, p1, y = 14, rise = 30) { // gelbe Bogenbrücke
  const yel = phys({ color: GREY ? '#a9adb0' : '#ffc21a', roughness: 0.3, clearcoat: 0.8, metalness: 0.2 });
  const a = V(...p0), b = V(...p1); const L = a.distanceTo(b); const mid = a.clone().add(b).multiplyScalar(0.5); const ang = Math.atan2(b.x - a.x, b.z - a.z);
  const g = new THREE.Group(); g.position.copy(mid); g.rotation.y = ang; parent.add(g);
  add(new THREE.Mesh(new THREE.BoxGeometry(18, 1.6, L), phys({ color: '#7c858c', roughness: 0.7 })), g, [0, y, 0]);
  [-8.5, 8.5].forEach((x) => { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(V(x, y + 0.8 + Math.sin(u * Math.PI) * rise, -L * 0.42 + u * L * 0.84)); }
    add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.9, 8), yel), g);
    for (let i = 2; i < 23; i += 2) { const u = i / 24; const hh = Math.sin(u * Math.PI) * rise; add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, hh, 6), yel), g, [x, y + 0.8 + hh / 2, -L * 0.42 + u * L * 0.84]); } });
  [-0.42, 0.42].forEach((u) => add(new THREE.Mesh(new THREE.BoxGeometry(20, y, 6), concrete), g, [0, y / 2 - 3, u * L]));
  return g;
}
function city({ beacons = false, street = false } = {}) {
  const C = new THREE.Group(); C.position.x = CX; scene.add(C);
  scene.fog = new THREE.Fog('#c4e2f4', 900, 6500);
  // Land mit Flüssen (Alpha-Maske) – Grünflächen, Innenstadt grau mit Straßenraster, Uferband
  const SPAN = 5200, N = 2048; const px = (v) => (v / SPAN + 0.5) * N;
  const landT = canvasTex(N, N, (g, w, h) => { const img = g.createImageData(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = (i / w - 0.5) * SPAN, z = (j / h - 0.5) * SPAN; const d = riverD(x, z); const k = (j * w + i) * 4;
      let c; if (d < RW / 2) { img.data[k + 3] = 0; continue; } else if (d < RW / 2 + 14) c = [196, 188, 160]; else if (inDowntown(x, z)) c = [178, 182, 184]; else { const n = fbm(x * 0.004, z * 0.004); c = n > 0.55 ? [64, 112, 50] : [104 + n * 40, 152 + n * 30, 70]; }
      img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = 255; }
    g.putImageData(img, 0, 0);
    g.strokeStyle = '#6b7075'; g.lineWidth = 20 / SPAN * N; for (let x = 140; x < 1500; x += 90) { g.beginPath(); g.moveTo(px(x), px(-1000)); g.lineTo(px(x), px(1000)); g.stroke(); }
    for (let z = -882; z < 900; z += 98) { g.beginPath(); g.moveTo(px(100), px(z)); g.lineTo(px(1600), px(z)); g.stroke(); }
    // Mask erneut anwenden, damit Straßen nicht ins Wasser laufen
    const img2 = g.getImageData(0, 0, w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = (i / w - 0.5) * SPAN, z = (j / h - 0.5) * SPAN; const d = riverD(x, z); const k = (j * w + i) * 4;
      if (d < RW / 2) img2.data[k + 3] = 0; else if (!inDowntown(x, z) && d >= RW / 2 + 14) { const n = fbm(x * 0.004, z * 0.004); const c = n > 0.55 ? [64, 112, 50] : [104 + n * 40, 152 + n * 30, 70]; img2.data[k] = c[0]; img2.data[k + 1] = c[1]; img2.data[k + 2] = c[2]; } else if (d < RW / 2 + 14) { img2.data[k] = 196; img2.data[k + 1] = 188; img2.data[k + 2] = 160; } }
    g.putImageData(img2, 0, 0); });
  const land = add(new THREE.Mesh(new THREE.PlaneGeometry(SPAN, SPAN), grassify(phys({ map: landT, alphaTest: 0.5, roughness: 0.9 }), 1 / 6)), C, [0, 0, 0], [-Math.PI / 2, 0, 0], null, false);
  const waveT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.strokeStyle = `rgba(255,255,255,${0.15 + rnd() * 0.25})`; g.lineWidth = 2; const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 4, x + 24, y); g.stroke(); } });
  waveT.wrapS = waveT.wrapT = THREE.RepeatWrapping; waveT.repeat.set(40, 40);
  const water = add(new THREE.Mesh(new THREE.PlaneGeometry(SPAN, SPAN), phys({ color: GREY ? '#7e8f9c' : '#2f8fc4', roughness: 0.12, metalness: 0.15, clearcoat: 1, bumpMap: waveT, bumpScale: 0.6 })), C, [0, -3, 0], [-Math.PI / 2, 0, 0], null, false);
  ANIM.push((t) => { waveT.offset.set(t * 0.02, t * 0.013); });
  // Kaimauern entlang der Ufer
  const wallM = phys({ color: '#b9b2a0', roughness: 0.8 });
  [dA, dM, dO].forEach((d, di) => [-1, 1].forEach((s) => { const hh = 3.4 + 0.05 * (di * 2 + (s + 1) / 2); const n = V(-d.z, 0, d.x).multiplyScalar(s * (RW / 2 + 1)); const L = 2400; const c0 = d.clone().multiplyScalar(L / 2 + RW * 0.55).add(n);
    add(new THREE.Mesh(new THREE.BoxGeometry(2, hh, L), wallM), C, [c0.x, -3.15 + hh / 2, c0.z], [0, Math.atan2(d.x, d.z), 0], null, false); }));
  // Hügel (Mt. Washington) südlich des Monongahela + Hügel im Norden
  const hillT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4f8f3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { const v = rnd(); g.fillStyle = v > 0.7 ? 'rgba(30,70,25,0.6)' : v > 0.4 ? 'rgba(90,150,60,0.5)' : 'rgba(230,230,220,0.5)'; g.fillRect(rnd() * w, rnd() * h, 4 + rnd() * 6, 3 + rnd() * 5); } });
  hillT.wrapS = hillT.wrapT = THREE.RepeatWrapping; hillT.repeat.set(10, 3);
  const ridge = (cx, cz, len, wid, hgt, rot) => { const g = new THREE.PlaneGeometry(len, wid, 80, 20); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const u = y / (wid / 2); p.setZ(i, Math.max(0, hgt * (1 - u * u) * (0.75 + 0.25 * fbm(x * 0.01, y * 0.01)) - 2)); } g.computeVertexNormals();
    add(new THREE.Mesh(g, grassify(phys({ map: hillT, roughness: 0.9 }), 1 / 6)), C, [cx, -1.5, cz], [-Math.PI / 2, 0, rot], null, false); };
  ridge(700, 760, 2600, 520, 120, -0.44); ridge(500, -900, 2600, 600, 80, 0.5); ridge(-1200, 700, 2200, 700, 90, 0.05); ridge(-1300, -760, 2200, 640, 70, -0.05);
  // Innenstadt-Türme (Raster), Helden-Türme A und B
  const hero = []; let bi = 0;
  for (let x = 185; x < 1450; x += 90) for (let z = -882; z < 900; z += 98) {
    const cx = x, cz = z + 49; if (!inDowntown(cx - 30, cz) || !inDowntown(cx + 30, cz) || riverD(cx, cz) < RW / 2 + 60) continue;
    if (Math.abs(cx - TA.x) < 50 && Math.abs(cz) < 100) continue;
    const k = Math.hypot(cx - 600, cz) / 700; const hh = 22 + rnd() * 70 * Math.max(0.2, 1.2 - k) + (rnd() < 0.15 ? 60 : 0);
    const m = building(cx + (rnd() - 0.5) * 6, cz + (rnd() - 0.5) * 6, 34 + rnd() * 26, 34 + rnd() * 30, hh, bldMats[bi++ % bldMats.length], C); hero.push(m); }
  const aMat = phys({ color: '#efe2c8', map: winTex[0], emissiveMap: winTex[1], emissive: new THREE.Color('#ffffff'), emissiveIntensity: GREY ? 0.15 : 0.9, roughness: 0.4, clearcoat: 0.5 });
  const bMat = phys({ color: '#ffffff', map: alcoaTex, roughness: 0.18, metalness: 0.75, clearcoat: 1 });
  const A = building(TA.x, TA.z, TA.w, TA.d, TA.h, aMat, C), B = building(TB.x, TB.z, TB.w, TB.d, TB.h, bMat, C);
  // Brücken (gelb)
  [[480, 520], [900, 660]].forEach(([u0]) => { const p = dA.clone().multiplyScalar(u0); const n = V(-dA.z, 0, dA.x).multiplyScalar(RW * 0.75); bridge(C, p.clone().sub(n).toArray(), p.clone().add(n).toArray()); });
  [[420], [880]].forEach(([u0]) => { const p = dM.clone().multiplyScalar(u0); const n = V(-dM.z, 0, dM.x).multiplyScalar(RW * 0.75); bridge(C, p.clone().sub(n).toArray(), p.clone().add(n).toArray()); });
  { const p = dO.clone().multiplyScalar(700); const n = V(-dO.z, 0, dO.x).multiplyScalar(RW * 0.75); bridge(C, p.clone().sub(n).toArray(), p.clone().add(n).toArray(), 20, 45); }
  // Point-Park: Brunnen an der Spitze
  add(new THREE.Mesh(new THREE.CylinderGeometry(30, 30, 0.8, 48), concrete), C, [175, 0.4, 0]);
  const jets = sparks(160, '#cfefff'); jets.material.size = 2.2; ANIM.push((t) => jets.userData.at(t, V(CX + 175, 1, 0), true, 14));
  // Bäume am Ufer und im Park
  const tl = []; for (let i = 0; i < 1800; i++) { const x = (rnd() - 0.5) * 3600, z = (rnd() - 0.5) * 3600; const d = riverD(x, z); if (d < RW / 2 + 20 || inDowntown(x, z)) continue; tl.push([x, z, 10 + rnd() * 10, 0]); }
  const before = scene.children.length; trees(tl); scene.children.slice(before).forEach((m) => { C.attach(m); m.position.x = 0; });
  // Leuchtfeuer auf 8 Firmendächern
  const beac = []; if (beacons) { const picks = [B, A, ...hero.filter((m, i) => i % 11 === 3).slice(0, 6)];
    picks.forEach((m) => { const top = m.position.y + m.geometry.parameters.height / 2; const s = add(new THREE.Mesh(sphere(5, 24), glowMat(GREY ? '#d8dde2' : '#7dff5a', 2.0)), C, [m.position.x, top + 9, m.position.z], null, null, false);
      const ring = add(new THREE.Mesh(new THREE.TorusGeometry(9, 0.9, 10, 40), glowMat(GREY ? '#c8ced4' : '#7ff4ff', 1.6)), C, [m.position.x, top + 9, m.position.z], [Math.PI / 2, 0, 0], null, false); beac.push([s, ring]); }); }
  // Straßenebene zwischen A und B (Detail für Nahaufnahmen)
  if (street) {
    const asp = phys({ map: asphalt(400, 18), roughness: 0.85 }); const st = add(new THREE.Mesh(new THREE.PlaneGeometry(18, 400), layer(asp, 2)), C, [TA.x, 0.04, 0], [-Math.PI / 2, 0, Math.PI / 2], null, false);
    const cross = add(new THREE.Mesh(new THREE.PlaneGeometry(16, 200), layer(phys({ map: asphalt(200, 16), roughness: 0.85 }), 3)), C, [TA.x - 48, 0.06, 0], [-Math.PI / 2, 0, 0], null, false);
    const pav = phys({ map: (() => { const t = tileTex('#d8dcd6'); t.repeat.set(70, 1.2); return t; })(), roughness: 0.8 });
    [-1, 1].forEach((s) => add(new THREE.Mesh(new THREE.BoxGeometry(400, 0.18, 6), pav), C, [TA.x + 60, 0.09, s * 12]));
    // Laternen, Autos, Passanten, Telefonmasten mit Drähten
    for (let x = TA.x - 30; x < TA.x + 150; x += 22) [-1, 1].forEach((s) => { add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 7, 8), chrome), C, [x, 3.5, s * 13.8]); add(new THREE.Mesh(sphere(0.4, 16), glowMat('#fff2c8', 1.2)), C, [x, 7.1, s * 13.3]); });
    const carM = ['#3fb6ff', '#ff5f6a', '#ffd23a', '#5fd13a', '#ffffff', '#b07aff'];
    for (let i = 0; i < 9; i++) { const lane = i % 2 ? 4.2 : -4.2; const c = new THREE.Group(); C.add(c); const m = phys({ color: GREY ? '#9aa4ad' : carM[i % 6], roughness: 0.15, clearcoat: 1 });
      add(new THREE.Mesh(rbox(4.6, 0.9, 1.9, 0.3), m), c, [0, 0.75, 0]); add(new THREE.Mesh(rbox(2.6, 0.7, 1.7, 0.3), darkGlass), c, [-0.2, 1.45, 0]);
      [[-1.5, -0.9], [1.5, -0.9], [-1.5, 0.9], [1.5, 0.9]].forEach(([x, z]) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.25, 16), blackGl), c, [x, 0.36, z], [Math.PI / 2, 0, 0]));
      const ph = i * 31; ANIM.push((t) => { const s = ((t * 9 + ph) % 220); c.position.set(lane > 0 ? TA.x + 160 - s : TA.x - 50 + s, 0.05, lane); c.rotation.y = lane > 0 ? Math.PI : 0; }); }
    for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1; walker(i, [[CX + TA.x - 40, s * 12], [CX + TA.x + 140, s * 12.6]], 1.1 + (i % 3) * 0.2, i * 13, 1.75, () => 0.18); }
  }
  // Sonne
  const sunL = new THREE.DirectionalLight('#fff1dc', 2.6); sunL.position.set(CX + 1200, 1500, 900); sunL.target.position.set(CX + 600, 0, 0); sunL.castShadow = true; sunL.shadow.mapSize.set(4096, 4096);
  Object.assign(sunL.shadow.camera, { left: -900, right: 900, top: 900, bottom: -900, near: 100, far: 4000 }); sunL.shadow.bias = -0.0005; scene.add(sunL, sunL.target);
  scene.add(new THREE.HemisphereLight('#dff2ff', '#7a8a6a', 0.6));
  return { C, A, B, beac, hero };
}
// Fenster-Weltposition an einem Helden-Turm (Seite zur Straße hin)
const winA = () => V(CX + TA.x, 38, TA.z + TA.d / 2 + 0.3), winB = () => V(CX + TB.x, 38, TB.z - TB.d / 2 - 0.3);
// Leuchtender Signalbogen von a nach b mit wanderndem Puls
function signalArc(a, b, hgt = 25, col = '#7ff4ff') {
  const mid = a.clone().add(b).multiplyScalar(0.5); mid.y += hgt; const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.35, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.8), transparent: true, opacity: 0.0, toneMapped: false, depthWrite: false })); scene.add(tube);
  const puls = new THREE.Mesh(sphere(1.4, 20), glowMat('#ffffff', 2.5)); scene.add(puls);
  return (t, t0, dur = 1.0) => { const u = cl((t - t0) / dur); tube.material.opacity = 0.75 * sm(t0 - 0.2, t0, t); puls.visible = t > t0 - 0.05; puls.position.copy(curve.getPointAt(((t - t0) / dur % 1 + 1) % 1)); tube.visible = t > t0 - 0.2; return u; };
}

// ---------- Weltausstellung 1964 (generischer Pavillon, keine Logos) bei PV; Kalifornien-Kabine bei CA ----------
const PV = V(0, 0, 700), CAL = V(0, 0, 1100);
function pavilion() {
  scene.fog = new THREE.Fog('#c8e6f6', 140, 900);
  farmland(2400);
  const P = new THREE.Group(); P.position.copy(PV); scene.add(P);
  lawn(-90, 90, -90, 90, 1, '#5fae3a').position.add(PV);
  paving(-34, 34, -40, 34, 2, '#e3ddcf', 4).position.add(PV);
  // Flügeldach auf schrägen Stützen
  const shp2 = new THREE.Shape(); shp2.moveTo(-26, 0); shp2.quadraticCurveTo(0, 14, 26, 0); shp2.quadraticCurveTo(0, -10, -26, 0);
  const roof = add(new THREE.Mesh(new THREE.ExtrudeGeometry(shp2, { depth: 1.2, bevelEnabled: true, bevelSize: 0.6, bevelThickness: 0.6, bevelSegments: 4, curveSegments: 32 }), shellW), P, [0, 12, 0], [Math.PI / 2, 0, 0]);
  add(new THREE.Mesh(new THREE.ExtrudeGeometry(shp2, { depth: 0.3, bevelEnabled: false, curveSegments: 32 }), aqua), P, [0, 9.95, 0], [Math.PI / 2, 0, 0], [1.01, 1.01, 1]);
  [[-16, 3], [16, 3], [-8, -4], [8, -4], [0, 6], [-20, -1], [20, -1]].forEach(([x, z], i) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 10.6, 16), chrome), P, [x, 5.3, z], [0.06 * (i % 2 ? 1 : -1), 0, 0.08 * Math.sign(x)]));
  // Reihe gläserner Telefonkabinen unter dem Dach
  const booths = [];
  for (let i = 0; i < 6; i++) { const x = -12.5 + i * 5; const b = new THREE.Group(); b.position.set(x, 0, -2); P.add(b); booths.push(b);
    add(new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.3, 2.6), deskWhite), b, [0, 0.15 + 0.04, 0]);
    add(new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.25, 2.6), aqua), b, [0, 2.9, 0]);
    [[-1.55, -1.25], [1.55, -1.25], [-1.55, 1.25], [1.55, 1.25]].forEach(([px, pz]) => add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.5, 0.1), chrome), b, [px, 1.55, pz]));
    add(new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.5, 0.06), phys({ color: '#dff4ff', roughness: 0, transparent: true, opacity: 0.22, depthWrite: false })), b, [0, 1.55, -1.25]);
    [-1, 1].forEach((s) => add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.5, 2.4), phys({ color: '#dff4ff', roughness: 0, transparent: true, opacity: 0.22, depthWrite: false })), b, [1.55 * s, 1.55, 0]));
    add(new THREE.Mesh(rbox(1.4, 0.06, 0.6, 0.02), deskWhite), b, [0, 1.1, -0.8]); add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.8, 0.08), chrome), b, [0, 0.7, -0.8]); }
  // Großes Wand-Display mit USA-Karte
  const mapC = document.createElement('canvas'); mapC.width = 1600; mapC.height = 900; const mapT = new THREE.CanvasTexture(mapC); mapT.colorSpace = THREE.SRGBColorSpace;
  const mapWall = new THREE.Group(); mapWall.position.set(22, 0, 16); mapWall.rotation.y = -0.6; P.add(mapWall);
  add(new THREE.Mesh(rbox(14, 8.6, 0.6, 0.2), shellW), mapWall, [0, 4.8, 0]);
  add(new THREE.Mesh(new THREE.PlaneGeometry(13, 7.3), new THREE.MeshBasicMaterial({ map: mapT, toneMapped: false })), mapWall, [0, 4.8, 0.32], null, null, false);
  // Brunnen
  add(new THREE.Mesh(new THREE.CylinderGeometry(7, 7.3, 0.7, 48), concrete), P, [0, 0.35, 22]);
  add(new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 0.1, 48), phys({ color: '#4fc3ff', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85 })), P, [0, 0.62, 22]);
  const jet = sparks(140, '#d8f4ff'); jet.material.size = 0.18; ANIM.push((t) => jet.userData.at(t, V(PV.x, 0.8, PV.z + 22), true, 2.6));
  // Fahnenmasten (einfarbige Aero-Fahnen) + Bäume + Besucher
  for (let i = 0; i < 10; i++) { const a = -0.9 + i * 0.2; const x = Math.sin(a) * 30, z = 30 + Math.cos(a) * 4; add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 9, 8), chrome), P, [x, 4.5, z]);
    const fl = add(new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.1, 8, 1), phys({ color: glasCols[i % glasCols.length], roughness: 0.4, side: THREE.DoubleSide })), P, [x + 0.95, 8.3, z], null, null, false);
    const pp = fl.geometry.attributes.position, base = Float32Array.from(pp.array); ANIM.push((t) => { for (let k = 0; k < pp.count; k++) pp.setZ(k, Math.sin(t * 6 + base[k * 3] * 2.5 + i) * 0.12 * (base[k * 3] + 0.9)); pp.needsUpdate = true; }); }
  const tl = []; for (let i = 0; i < 160; i++) { const a = rnd() * 6.28, r = 42 + rnd() * 50; tl.push([PV.x + Math.cos(a) * r, PV.z + Math.sin(a) * r, 5 + rnd() * 5, rnd() < 0.3 ? 1 : 0]); } trees(tl);
  for (let i = 0; i < 6; i++) for (let k = 0; k < 5; k++) person(i * 5 + k, -12.5 + i * 5 + (k % 2 ? 0.3 : -0.3), 2.2 + k * 1.15, Math.PI, 1.65, P);
  for (let i = 0; i < 22; i++) { const a = rnd() * 6.28; walker(i + 3, [[PV.x + Math.cos(a) * 30, PV.z + 10 + Math.sin(a) * 20], [PV.x + Math.cos(a + 2) * 26, PV.z + 12 + Math.sin(a + 2) * 18], [PV.x + Math.cos(a + 4) * 28, PV.z + 8 + Math.sin(a + 4) * 22]], 0.9 + rnd() * 0.5, rnd() * 50, 1.72); }
  sunLight([PV.x + 60, 90, PV.z + 70], '#fff1dc', 2.8, 80, [PV.x, 0, PV.z], 260); scene.add(new THREE.HemisphereLight('#e4f4ff', '#8a9a70', 0.6));
  return { P, booths, mapC, mapT };
}
// Kalifornien-Kabine: Glasperson winkt, Palmen dahinter (für den Live-Bildschirm)
function californiaBooth() {
  const G = new THREE.Group(); G.position.copy(CAL); scene.add(G);
  lawn(-30, 30, -30, 30, 1, '#6cbc3e').position.add(CAL); paving(-6, 6, -6, 6, 2, '#efe6d2', 3).position.add(CAL);
  add(new THREE.Mesh(new THREE.BoxGeometry(5, 3.2, 0.2), phys({ color: '#ffe9c8', roughness: 0.5 })), G, [0, 1.6, 2.6]);
  [[-6, 9], [4, 11], [9, 7], [-10, 14], [0, 16]].forEach(([x, z], i) => palm(CAL.x + x, CAL.z + z, 8 + i, 0.08 + i * 0.02, i));
  const p = person(4, 0, 0, Math.PI, 1.75, G); p.position.y = 0.04;
  const hand = new THREE.Mesh(sphere(0.06, 20), glassMat(glasCols[4])); G.add(hand); ANIM.push((t) => hand.position.set(0.26, 1.45 + Math.sin(t * 11) * 0.05, -0.12 + Math.sin(t * 11) * 0.03));
  sunLight([CAL.x + 20, 30, CAL.z - 30], '#fff0d8', 2.6, 30, [CAL.x, 0, CAL.z], 120);
  const f = liveFeed(512, 448, 36); f.cam.position.set(CAL.x, 1.45, CAL.z - 1.4); f.cam.lookAt(CAL.x, 1.35, CAL.z); return f;
}

// =====================================================================
// GESPRÄCH: Büro A (du) bei x=0, Büro B (Gegenüber) bei x=40, Büro C bei x=80
// =====================================================================
const DT = 0.772;                                   // Tischoberfläche
const DEV = (ox) => [ox, DT - 0.003, -1.15];        // Position Bildtelefon
const LENS = (ox) => V(ox, DT + 0.135 + 0.3, -1.0); // Kameraobjektiv (Welt)
const HEAD = (ox) => V(ox, headY(), -0.12);
async function callRooms({ nameA = null, nameB = null, colA = 0, colB = 2, devB = true, mirror = false } = {}) {
  const OA = await office(0, { nameplate: nameA }), OB = await office(40, { accent: '#5fd13a', wall: '#f1f8ee', nameplate: nameB, bdShift: -18 });
  const feedB = liveFeed(); feedB.cam.position.copy(LENS(40)).add(V(0, 0, 0.03)); feedB.cam.lookAt(HEAD(40).add(V(0, 0.02, 0)));   // Bild von B für A
  const feedA = liveFeed(); feedA.cam.position.copy(LENS(0)).add(V(0, 0, 0.03)); feedA.cam.lookAt(HEAD(0).add(V(0, 0.02, 0)));     // Bild von A für B
  const devA = picturephone(OA, DEV(0), 0, { map: feedB.rt.texture });
  const dB = devB ? picturephone(OB, DEV(0), 0, { map: feedA.rt.texture }) : null;
  feedB.hide.push(devA.userData.screen); if (dB) feedA.hide.push(dB.userData.screen);
  const kp = keypadPhone(OA, [-0.52, DT - 0.003, -0.86], 0.25);
  // Zeichnung auf schräger Unterlage vor dem Bildtelefon
  const bp = canvasTex(600, 440, (g, w, h) => { g.fillStyle = '#1f5fa8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 4;
    g.strokeRect(80, 120, 260, 180); g.beginPath(); g.moveTo(80, 120); g.lineTo(210, 40); g.lineTo(340, 120); g.stroke(); g.strokeRect(180, 210, 60, 90); g.strokeRect(110, 150, 50, 40); g.strokeRect(260, 150, 50, 40);
    g.lineWidth = 2; for (let x = 0; x < w; x += 30) { g.globalAlpha = 0.15; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.globalAlpha = 1; g.fillStyle = 'white'; g.font = '900 40px Nunito, sans-serif'; g.fillText('HAUS 2', 400, 380); });
  const board = new THREE.Group(); board.position.set(0.02, DT + 0.02, -0.74); board.rotation.x = 0.16; OA.add(board);
  add(new THREE.Mesh(rbox(0.34, 0.012, 0.25, 0.004), phys({ color: '#e8eef2', roughness: 0.4 })), board, [0, 0, 0]);
  add(new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.22), layer(new THREE.MeshPhysicalMaterial({ map: bp, roughness: 0.6 }), 2)), board, [0, 0.0185, 0], [-Math.PI / 2, 0, 0], null, false);
  let feedM = null; if (mirror) { feedM = liveFeed(512, 448, 30); feedM.cam.position.set(0.02, DT + 0.55, -0.9); feedM.cam.lookAt(0.02, DT + 0.02, -0.72); feedM.hide.push(devA.userData.screen); if (dB) feedM.hide.push(dB.userData.screen); }
  return { OA, OB, devA, devB: dB, feedA, feedB, feedM, kp, board };
}
// Glas-Hand (Finger von "du"), fährt zu Zielpunkten
function fingerOf(i = 0) { const h = new THREE.Mesh(sphere(0.035, 20), glassMat(glasCols[i % glasCols.length])); h.renderOrder = 1; scene.add(h); h.visible = false; return h; }

// =====================================================================
// SEGMENTE
// =====================================================================
const W0 = SEG.start;
const slot = (k) => W0 + k * 1.5;                       // Beginn der k-ten 1,5-s-Einstellung
const IN = 0.03, FAR = 120;
const icam = (pos, at, fov = 40, o = {}) => ({ pos, at, fov, near: IN, far: FAR, ...o });
const rtOn = (feed, fn) => { feed.on = fn; };

if (IS('hook', 'vision', 'spiegel', 'pitt', 'heute')) {
  const R = await callRooms({ nameA: S === 'pitt' ? 'Bürgermeister' : null, nameB: S === 'pitt' ? 'Alcoa' : null, mirror: S === 'spiegel' });
  const { OA, OB, devA, devB, feedA, feedB, feedM, kp } = R;
  const tOn = S === 'vision' ? wt('Bildschirm') - 0.05 : S === 'pitt' ? wt('Bürgermeister') + 0.4 : -1;
  const waveB = (t) => S !== 'pitt' || t > tOn + 0.3;
  if (S !== 'heute') { sitter(0, OA, 0, -0.12, Math.PI, { wave: (t) => S === 'hook' && t < 1.5 }); sitter(2, OB, 0, -0.12, Math.PI, { wave: (t) => t > tOn + 0.2 && waveB(t) }); }
  const sA = devA.userData.sm.uniforms, sB = devB.userData.sm.uniforms;
  ANIM.push((t) => { const r = tOn < 0 ? 1 : sm(tOn, tOn + 0.9, t); sA.on.value = t > tOn ? 1 : 0; sA.reveal.value = r; sB.on.value = sA.on.value; sB.reveal.value = r; devA.userData.led.visible = devB.userData.led.visible = t > tOn; });
  const fin = fingerOf(0);
  if (S === 'hook') {
    city({});
    CAMS = [
      { f: (u) => icam(lerpV(V(0.66, 1.5, 0.7), V(0.5, 1.38, 0.3), ease(u)), V(0, 1.05, -1.0), 38) },                                   // über die Schulter: Gespräch läuft
      { f: (u) => icam(lerpV(V(41.05, 1.42, -2.35), V(40.92, 1.38, -2.15), u), V(40, 1.0, -0.2), 54) },                                    // Gegenüber in B lacht & winkt (neben dem Gerät)
      { f: (u) => ({ pos: lerpV(V(CX + 610, 34, 0), V(CX - 160, 430, 0), ease(u)), at: lerpV(V(CX + 640, 40, 31), V(CX + 720, 0, 0), ease(u)), fov: 46, near: 0.5, far: 6000 }) }, // Zoom raus: Stadt voller Bildtelefone
    ];
  }
  if (S === 'vision') {
    const keysT = [wt('Du'), wt('Du') + 0.17, wt('wählst,') - 0.05, wt('wählst,') + 0.1, wt('wählst,') + 0.25, wt('wählst,') + 0.4, wt('der') ];
    const order = [1, 4, 7, 2, 5, 9, 11]; const kw = (i) => { const k = kp.userData.keys[i]; const v = new THREE.Vector3(); k.getWorldPosition(v); return v; };
    ANIM.push((t) => { kp.userData.keys.forEach((k) => (k.material.emissiveIntensity = 0)); let pos = null;
      keysT.forEach((tk, j) => { const d = t - tk; if (d > -0.12 && d < 0.25) { kp.userData.keys[order[j]].material.emissiveIntensity = d > 0 ? 2.2 * (1 - d / 0.25) : 0; } if (t > tk - 0.12) pos = kw(order[j]).add(V(0, 0.03 + Math.max(0, 0.03 - Math.abs(t - tk) * 0.3), 0.01)); });
      fin.visible = !!pos && t < wt('leuchtet'); if (pos) fin.position.copy(pos); });
    CAMS = [
      { f: (u) => icam(lerpV(V(1.9, 1.65, 2.2), V(1.5, 1.55, 1.7), u), V(-0.1, 1.0, -1.0), 46) },                                         // Büro der Zukunft, Gerät noch dunkel
      { f: (u) => icam(lerpV(V(-0.32, 1.12, -0.5), V(-0.36, 1.08, -0.56), u), V(-0.52, DT + 0.06, -0.85), 34) },                            // Tastatur: Du wählst
      { f: (u) => icam(lerpV(V(0.12, 1.1, -0.45), V(0.08, 1.07, -0.6), u), V(0, 1.05, -1.0), 36) },                                         // Bildschirm baut sich Zeile für Zeile auf
      { f: (u) => icam(lerpV(V(0.62, 1.48, 0.62), V(0.5, 1.4, 0.38), u), V(0, 1.05, -1.0), 36) },                                            // Gegenüber ist live da
      { f: (u) => icam(V(41.0, 1.42, -2.3), V(40, 1.0, -0.2), 54) },
    ];
  }
  if (S === 'spiegel') {
    const t0 = wt('Spiegel') - 0.1, t1 = wt('umklappen,') + 0.25;
    rtOn(feedA, () => false);
    ANIM.push((t) => { const a = 2.36 * sm(t0, t1, t); devA.userData.setFlap(a);
      sB.alt.value = sm(t1, t1 + 0.25, t); fin.visible = t < t1 + 0.1; const p = new THREE.Vector3(); devA.userData.flap.children[1].getWorldPosition(p); fin.position.copy(p).add(V(0.05, 0.045, 0.02)); });
    sB.altMap.value = feedM.rt.texture;
    // Gegenüber zeigt auf den Bildschirm
    const pt = fingerOf(2); ANIM.push((t) => { pt.visible = t > wt('Zeichnung') - 0.2; const u = sm(wt('Zeichnung') - 0.2, wt('Zeichnung') + 0.3, t); pt.position.set(40 + 0.05, 1.0 + 0.02 * Math.sin(t * 6), lerpV(V(0, 0, -0.45), V(0, 0, -0.86), u).z); });
    CAMS = [
      { f: (u) => icam(lerpV(V(0.32, 1.42, -0.48), V(0.28, 1.4, -0.56), u), V(0, 1.24, -1.02), 34) },                                       // Hand klappt den Spiegel um
      { len: 2, f: (u) => icam(lerpV(V(40.68, 1.32, -0.05), V(40.6, 1.28, -0.2), u), V(40, 1.03, -1.0), 38) },                                // drüben: die Zeichnung erscheint
    ];
  }
  if (S === 'pitt') {
    const ct = city({ street: true });
    const arc = signalArc(winA(), winB(), 16);
    const tArc = wt('der') - 0.1; ANIM.push((t) => arc(t, tArc, 0.9));
    const prof = makeProfessor('point'); prof.position.set(CX + TA.x - 12, 0.18, -10.5); prof.rotation.y = -1.0; prof.scale.setScalar(1.0); scene.add(prof);
    const lab = labels(camera, [{ text: '1 Block', p: [CX + TA.x, 9, 0], lx: 600, ly: 560 }]);
    const ctr = bigCounter(820);
    const tKeys = wt('Bürgermeister'); const order = [3, 0, 7, 5];
    ANIM.push((t) => { kp.userData.keys.forEach((k, i) => (k.material.emissiveIntensity = 0)); order.forEach((o, j) => { const d = t - (tKeys + j * 0.12); if (d > 0 && d < 0.2) kp.userData.keys[o].material.emissiveIntensity = 2 * (1 - d / 0.2); }); });
    const tC = wt('Achtunddreißig'), tC1 = wt('Firmen.');
    ANIM.push((t) => { ct.beac.forEach(([s, r], i) => { const on = t > tC + 0.15 + i * 0.16; s.visible = r.visible = on; r.scale.setScalar(1 + 0.15 * Math.sin(t * 6 + i)); });
      const n = Math.round(38 * sm(tC, tC1, t)); ctr(String(n), t > tC - 0.05 && t < SEG.end ? 1 : 0, pop(t, tC)); });
    LABELS = (t, ci) => lab.update(ci === 4, t - slot(4) - 0.2);
    CAMS = [
      { f: (u) => ({ pos: lerpV(V(CX - 900, 420, 520), V(CX - 620, 340, 380), u), at: V(CX + 420, 0, -40), fov: 46, near: 1, far: 6500 }) },        // Pittsburgh: Flüsse, Brücken
      { f: (u) => icam(lerpV(V(-0.8, 1.38, -0.15), V(-0.74, 1.34, -0.25), u), V(-0.25, 0.92, -0.95), 50) },                                    // Bürgermeister wählt
      { f: (u) => icam(lerpV(V(41.05, 1.42, -2.35), V(40.92, 1.38, -2.15), u), V(40, 1.0, -0.2), 54) },                                      // Alcoa-Chef: Bild geht an
      { f: (u) => ({ pos: lerpV(V(CX + TA.x - 70, 30, 4), V(CX + TA.x - 64, 34, 2), u), at: V(CX + TA.x, 42, 0), fov: 50, near: 0.5, far: 4000 }) },        // Signal: ein Block über die Straße
      { f: (u) => ({ pos: lerpV(V(CX + TA.x - 36, 2.0, 5), V(CX + TA.x - 33, 2.1, 4.6), u), at: V(CX + TA.x + 10, 9, -8), fov: 70, near: 0.1, far: 3000 }) },   // Professor zeigt: nur ein Block
      { f: (u) => ({ pos: lerpV(V(CX + 150, 520, 720), V(CX + 220, 480, 640), u), at: V(CX + 640, 40, 0), fov: 44, near: 1, far: 6500 }) },        // 8 Firmen leuchten auf
    ];
  }
  if (S === 'heute') {
    sitter(0, OA, 0, -0.12, Math.PI);
    // Professor winkt in Büro B -> Handy-Bildschirm
    const pw = makeProfessor('cheer'); pw.position.set(41.2, 0, -0.1); pw.rotation.y = Math.PI; scene.add(pw); ANIM.push((t) => { const w = Math.sin(t * 9) * 0.3; pw.userData.la.rotation.z = -2.55 + w; pw.userData.ra.rotation.z = 2.55 - w; });
    const fp = liveFeed(400, 820, 50); fp.cam.position.set(41.2, 1.85, -2.5); fp.cam.lookAt(41.2, 1.75, -0.1);
    devA.visible = false; kp.visible = false;
    const ph = new THREE.Group(); scene.add(ph);
    add(new THREE.Mesh(rbox(0.078, 0.158, 0.009, 0.01), blackGl), ph, [0, 0, 0]);
    add(new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.146), layer(new THREE.MeshBasicMaterial({ map: fp.rt.texture, toneMapped: false }), 3)), ph, [0, 0, 0.0058], null, null, false);
    const hand = fingerOf(0); hand.scale.setScalar(1.6);
    const t0 = SEG.start + 0.1, t1 = wt('Videoanruf') + 0.2;
    ANIM.push((t) => { const u = sm(t0, t1, t); ph.position.copy(lerpV(V(0.24, 0.55, -0.3), V(0.0, 1.08, -0.5), ease(u))); ph.rotation.set(-0.15 + 0.15 * u, Math.PI + (1 - u) * 0.8, (1 - u) * 0.6); hand.position.copy(ph.position).add(V(0, -0.07, 0.02)); hand.visible = true; });
    bubbles(16, [-2.5, 2.5, 0.6, 2.6, -2.5, 1.5], 0.04, 0.12);
    CAMS = [
      { f: (u) => icam(lerpV(V(0.85, 1.0, -1.3), V(0.78, 0.98, -1.2), u), V(0.1, 0.88, -0.45), 48) },                                       // Handy kommt aus der Tasche
      { len: 2, f: (u) => icam(lerpV(V(0.05, 1.12, -0.82), V(0.02, 1.1, -0.74), u), V(0, 1.08, -0.5), 36) },                                // Professor winkt aus dem Handy
    ];
  }
}

// ---------- TRICK: Labor (Zeilen-Grafik) + Straße mit Telefondrähten ----------
if (IS('trick')) {
  const L = await lab(); L.setCal(1964);
  const P = profSet(['point', 'present'], [4.3, 0, -0.4], -0.35);
  const g = L.monC.getContext('2d');
  const face = (gg, x, y, w, h, n) => { // Gesicht aus n Zeilen
    for (let i = 0; i < n; i++) { const yy = y + (i + 0.5) * h / n; const dy = (yy - (y + h * 0.45)) / (h * 0.3);
      gg.fillStyle = '#0f4f86'; gg.fillRect(x, y + i * h / n, w, h / n * 0.62);
      if (Math.abs(dy) < 1) { const hw = Math.sqrt(1 - dy * dy) * w * 0.26; gg.fillStyle = '#bfeaff'; gg.fillRect(x + w / 2 - hw, y + i * h / n, hw * 2, h / n * 0.62); }
      const dy2 = (yy - (y + h * 0.95)) / (h * 0.25); if (Math.abs(dy2) < 1) { const hw = Math.sqrt(1 - dy2 * dy2) * w * 0.42; gg.fillStyle = '#7fd0ff'; gg.fillRect(x + w / 2 - hw, y + i * h / n, hw * 2, h / n * 0.62); } } };
  const tN0 = wt('zweihundertfünfzig') - 0.2, tN1 = wt('Zeilen,') + 0.1, tHalf = wt('halb') - 0.1, tSq = wt('So') - 0.2;
  ANIM.push((t) => { const gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, '#9fe6ff'); gr.addColorStop(1, '#1d6fc0'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 640);
    g.textAlign = 'center'; g.fillStyle = '#fff';
    if (t < tHalf) { const n = Math.round(525 - 275 * sm(tN0, tN1, t)); const lines = Math.max(40, Math.round(n / 6)); face(g, 312, 110, 400, 420, lines);
      g.font = '900 72px Nunito, sans-serif'; g.fillText(n + ' Zeilen', 512, 600); }
    else if (t < tSq) { const k = sm(tHalf, tHalf + 0.4, t); face(g, 90, 120, 360, 380, 88); face(g, 574, 120 + 190 * k * 0, 360, 380 * (1 - 0.0 * k), Math.round(88 - 46 * k));
      g.font = '900 52px Nunito, sans-serif'; g.fillText('Fernsehen: 525', 270, 580); g.fillStyle = '#5fff6a'; g.fillText('Bildtelefon: 250', 754, 580); }
    else { const k = sm(tSq, tSq + 0.8, t); const w = 400 * (1 - 0.9 * k), h = 400 * (1 - 0.92 * k); face(g, 512 - w / 2 - 260 * k, 300 - h / 2, w, h, 42);
      g.strokeStyle = '#5fff6a'; g.lineWidth = 10; g.beginPath(); g.moveTo(512 - 260 * k + w / 2, 300); g.lineTo(880, 300); g.stroke();
      g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(860, 250, 110, 100, 18); g.fill(); g.fillStyle = '#1d6fc0'; g.font = '900 34px Nunito, sans-serif'; g.fillText('TEL', 915, 312);
      g.fillStyle = '#fff'; g.font = '900 56px Nunito, sans-serif'; g.fillText('passt ins Telefonkabel', 512, 560); }
    L.monT.needsUpdate = true; P.show(t < tHalf ? 'point' : 'present'); });
  // Straße zwischen den Türmen mit Telefonmasten
  const ct = city({ street: true });
  const wood = phys({ color: '#8a6a48', roughness: 0.8 });
  const poles = []; for (let x = TA.x - 40; x < TA.x + 160; x += 30) poles.push(x);
  const wires = [];
  poles.forEach((x) => { add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 9, 10), wood), scene, [CX + x, 4.5, 15.6]); add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 2.4), wood), scene, [CX + x, 8.4, 15.6]);
    [-0.9, 0, 0.9].forEach((dz) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.18, 8), phys({ color: '#7fd8ff', roughness: 0, transparent: true, opacity: 0.8 })), scene, [CX + x, 8.55, 15.6 + dz])); });
  [-0.9, 0, 0.9].forEach((dz) => { const pts = []; poles.forEach((x, i) => { if (i === poles.length - 1) { pts.push(V(CX + x, 8.62, 15.6 + dz)); return; } for (let k = 0; k < 8; k++) { const u = k / 8; pts.push(V(CX + x + u * 30, 8.62 - Math.sin(u * Math.PI) * 0.7, 15.6 + dz)); } });
    const c = new THREE.CatmullRomCurve3(pts); add(new THREE.Mesh(new THREE.TubeGeometry(c, 200, 0.025, 6), blackGl), scene, null, null, null, false); wires.push(c); });
  const pul = []; for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(sphere(0.22, 16), glowMat('#7ff4ff', 2.6)); scene.add(m); pul.push(m); }
  const tW = wt('durch') - 0.3;
  ANIM.push((t) => pul.forEach((m, i) => { const c = wires[i % 3]; const u = ((t - tW) * 0.22 + i / 9) % 1; m.visible = t > tW; m.position.copy(c.getPointAt(Math.max(0, u))); }));
  CAMS = [
    { f: (u) => icam(lerpV(V(1.5, 1.8, 2.7), V(1.8, 1.8, 2.3), u), V(4.7, 1.9, -1.4), 50) },                                                 // Professor zeigt auf den Monitor
    { f: (u) => icam(lerpV(V(3.6, 2.3, -0.6), V(4.0, 2.3, -1.0), u), V(5.85, 2.3, -2.2), 42) },                                               // 525 -> 250 Zeilen
    { f: (u) => icam(lerpV(V(3.3, 2.3, -0.7), V(3.7, 2.3, -1.1), u), V(5.85, 2.3, -2.2), 44) },                                               // halb so viele
    { f: (u) => icam(lerpV(V(2.2, 1.8, 1.6), V(2.6, 1.85, 1.2), u), V(5.2, 2.0, -2.1), 48) },                                                 // Bild schlüpft ins Kabel
    { len: 2, f: (u) => ({ pos: lerpV(V(CX + TA.x - 30, 3.2, 8), V(CX + TA.x + 18, 4.0, 9), u), at: lerpV(V(CX + TA.x - 4, 8.4, 15.6), V(CX + TA.x + 44, 8.4, 15.6), u), fov: 50, near: 0.1, far: 3000 }) }, // Drähte mit Lichtpulsen
  ];
  LABELS = null;
}

// ---------- LABOR 1964: Prototyp im Labor -> Weltausstellung -> Kabine mit Live-Bild aus Kalifornien -> Karte ----------
if (IS('labor')) {
  const L = await lab(); L.setCal(1964);
  const proto = picturephone(L.tb, [0.3, 0.99, 0.0], 0.0, { map: screenText(['TESTBILD', '1964'], { bg: '#164a7a' }), old: true });
  const P = profSet(['tinker', 'cheer', 'present'], [0.25, 0, 0.75], Math.PI);
  P.tinker.position.set(0.9, 0, -0.25); P.tinker.rotation.y = Math.PI;
  P.present.position.set(2.05, 0, -0.1); P.present.rotation.y = -0.6; P.cheer.position.set(2.05, 0, -0.1); P.cheer.rotation.y = -0.6;
  const sp = sparks(50);
  const PVd = pavilion(); scene.children.filter((c) => c.isMesh && c.geometry && c.geometry.parameters && c.geometry.parameters.width === 2400).forEach((m) => (m.position.y = -0.08));
  const feedC = californiaBooth();
  // Kabine 3: Besucher (du) vor dem Bildtelefon, Live-Bild aus Kalifornien
  const bo = PVd.booths[2]; const bp = picturephone(bo, [0, 1.13 - 0.003, -0.8], 0, { map: feedC.rt.texture });
  const vis = person(1, 0, 0.05, Math.PI, 1.3, bo); vis.position.y = 0.3;
  const tFlick = wt('AT&T') - 0.1, tPres = slot(2), tMap = wt('mit') - 0.1;
  ANIM.push((t) => { const which = t < slot(1) ? 'tinker' : t < tPres ? 'cheer' : 'present'; P.show(which, t);
    sp.userData.at(t, V(0.9, 1.3, -1.1), which === 'tinker' && t < tFlick, 0.35);
    const u = proto.userData.sm.uniforms; u.on.value = t > tFlick ? (t < tFlick + 0.35 ? (Math.sin(t * 60) > 0 ? 1 : 0.3) : 1) : 0; u.reveal.value = 1;
    // Karte: Linie New York -> Kalifornien
    const g = PVd.mapC.getContext('2d'); const W2 = 1600, H2 = 900; const gr = g.createLinearGradient(0, 0, 0, H2); gr.addColorStop(0, '#bfeeff'); gr.addColorStop(1, '#3a9ee6'); g.fillStyle = gr; g.fillRect(0, 0, W2, H2);
    g.fillStyle = '#7fd35a'; g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath();
    [[150, 260], [330, 170], [700, 175], [1000, 190], [1150, 150], [1330, 120], [1440, 210], [1380, 330], [1300, 470], [1230, 620], [1170, 760], [1080, 640], [900, 650], [760, 720], [600, 650], [420, 600], [260, 560], [170, 460]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath(); g.fill(); g.stroke();
    const NY = [1330, 300], CA = [230, 480]; const k = sm(tMap, tMap + 1.1, t);
    g.strokeStyle = '#ffffff'; g.lineWidth = 16; g.setLineDash([]); g.beginPath(); g.moveTo(...NY); g.quadraticCurveTo(780, 60, NY[0] + (CA[0] - NY[0]) * k, NY[1] + (CA[1] - NY[1]) * k - Math.sin(k * Math.PI) * 220 * 0); g.stroke();
    if (k > 0) { const q = (a, b, c, s) => (1 - s) * (1 - s) * a + 2 * (1 - s) * s * b + s * s * c; const px = q(NY[0], 780, CA[0], k), py = q(NY[1], 60, CA[1], k);
      g.strokeStyle = '#5fff6a'; g.lineWidth = 14; g.beginPath(); g.moveTo(...NY); for (let s = 0; s <= k; s += 0.02) g.lineTo(q(NY[0], 780, CA[0], s), q(NY[1], 60, CA[1], s)); g.stroke();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(px, py, 22, 0, 7); g.fill(); }
    [[NY, 'New York'], [CA, 'Anaheim']].forEach(([[x, y], n]) => { g.fillStyle = '#ff5f6a'; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.font = '900 52px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText(n, x, y - 40); });
    PVd.mapT.needsUpdate = true; });
  CAMS = [
    { f: (u) => icam(lerpV(V(2.7, 1.75, -2.7), V(2.5, 1.72, -2.55), u), V(0.9, 1.3, -0.6), 50) },                                               // Professor schraubt am Prototyp (Funken)
    { f: (u) => icam(lerpV(V(-0.5, 1.9, 3.3), V(-0.35, 1.88, 3.05), u), V(1.5, 1.4, -0.5), 50) },                                               // Bild flackert an – Jubel
    { f: (u) => icam(lerpV(V(0.2, 1.75, 2.6), V(0.35, 1.72, 2.3), u), V(1.5, 1.3, -0.7), 50) },                                                // Professor präsentiert das Picturephone
    { f: (u) => ({ pos: lerpV(V(PV.x - 38, 7, PV.z + 62), V(PV.x - 32, 6.4, PV.z + 54), u), at: V(PV.x, 7, PV.z), fov: 50, near: 0.3, far: 1200 }) },   // Weltausstellung New York
    { f: (u) => icam(lerpV(V(-2.0 + 0.5, 1.65, PV.z - 2 + 0.95), V(-2.0 + 0.45, 1.6, PV.z - 2 + 0.8), u).add(V(0, 0, 0)), V(-2.5, 1.38, PV.z - 2.8), 40) }, // Besucher in der Kabine: Bild aus Kalifornien
    { len: 2, f: (u) => ({ pos: lerpV(V(PV.x + 12, 4.8, PV.z + 26), V(PV.x + 13.5, 4.8, PV.z + 24), u), at: V(PV.x + 22, 4.8, PV.z + 16), fov: 46, near: 0.3, far: 1200 }) }, // Karte: Linie bis nach Disneyland
  ];
  // Kabine 3 liegt bei x = -2.5 (Pavillon-lokal), Kamera dahinter
  CAMS[4] = { f: (u) => icam(lerpV(V(PV.x - 2.5 + 0.8, 1.6, PV.z - 2 - 0.1), V(PV.x - 2.5 + 0.72, 1.58, PV.z - 2 - 0.2), u), V(PV.x - 2.5, 1.38, PV.z - 2.8), 46, { near: 0.03, far: 900 }) };
}

// ---------- BRUCH: teuer, Netzwerk-Problem, Kamerascheu ----------
if (IS('bruch')) {
  renderer.toneMappingExposure = 0.66;
  const OA = await office(0), OB = await office(40, { accent: '#9aa5ae', wall: '#eef1f3', bdShift: -18 }), OC = await office(80, { accent: '#b07aff', wall: '#f5f1fa', bdShift: 18 });
  // A: Gerät + Rechnungsdrucker + Professor
  const timerC = document.createElement('canvas'); timerC.width = 512; timerC.height = 448; const timerT = new THREE.CanvasTexture(timerC);
  const noSig = screenText(['kein', 'Bildanschluss'], { bg: '#20303c', fg: '#d8e2ea' });
  const devA = picturephone(OA, DEV(0), 0, { map: timerT, alt: null }); const uA = devA.userData.sm.uniforms; uA.altMap.value = noSig;
  const kp = keypadPhone(OA, [-0.52, DT - 0.003, -0.86], 0.25);
  const pr = new THREE.Group(); pr.position.set(0.52, DT - 0.003, -1.0); OA.add(pr);
  add(new THREE.Mesh(rbox(0.26, 0.12, 0.2, 0.03), shellW), pr, [0, 0.06, 0]); add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.012, 0.03), blackGl), pr, [0, 0.105, 0.09]);
  const billT = canvasTex(256, 1024, (g, w, h) => { g.fillStyle = '#fbfbf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#334'; g.textAlign = 'center'; g.font = '900 40px Nunito, sans-serif'; g.fillText('RECHNUNG', w / 2, 70);
    g.font = '28px Nunito, sans-serif'; g.fillText('Picturephone', w / 2, 120); g.fillText('30 Minuten', w / 2, 170); g.font = '900 74px Nunito, sans-serif'; g.fillText('160 $', w / 2, 300); g.font = '30px Nunito, sans-serif'; g.fillText('pro Monat', w / 2, 350);
    g.fillStyle = 'rgba(0,0,0,0.15)'; for (let y = 420; y < h; y += 30) g.fillRect(30, y, w - 60 - (y % 60), 8); });
  billT.wrapT = THREE.ClampToEdgeWrapping;
  const bill = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 1, 1, 20), new THREE.MeshPhysicalMaterial({ map: billT, roughness: 0.7, side: THREE.DoubleSide })); pr.add(bill);
  const tBill = SEG.start + 0.1, tTimer = wt('Monat') - 0.2;
  const prof = profSet(['look', 'point'], [-0.75, 0, -0.35], Math.PI * 0.75, 0.9);
  // B: nur ein normales Wählscheibentelefon klingelt
  const rot = new THREE.Group(); rot.position.set(0.0, DT - 0.003, -1.0); OB.add(rot);
  add(new THREE.Mesh(rbox(0.24, 0.1, 0.22, 0.04), phys({ color: '#3a3f44', roughness: 0.3, clearcoat: 0.8 })), rot, [0, 0.05, 0]);
  add(new THREE.Mesh(capsule(0.03, 0.18), phys({ color: '#3a3f44', roughness: 0.3, clearcoat: 0.8 })), rot, [0, 0.13, -0.03], [0, 0, Math.PI / 2]);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.012, 32), chrome), rot, [0, 0.1, 0.06], [0.5, 0, 0]);
  sitter(5, OB, 0, -0.12, Math.PI);
  // C: Glasmensch sieht sich selbst, hält die Hand vor die Kamera, dreht das Gerät weg
  const feedSelf = liveFeed(); feedSelf.cam.position.copy(LENS(80)).add(V(0, 0, 0.03)); feedSelf.cam.lookAt(HEAD(80));
  const devC = picturephone(OC, DEV(0), 0, { map: feedSelf.rt.texture }); feedSelf.hide.push(devC.userData.screen);
  const pc = sitter(6, OC, 0, -0.12, Math.PI);
  const mug = add(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 20), phys({ color: '#ff8a3a', roughness: 0.2, clearcoat: 1 })), OC, [-0.35, DT + 0.05, -0.75]);
  const hC = fingerOf(6); hC.scale.setScalar(1.8);
  const tShy = wt('gar') - 0.15, tTurn = wt('gesehen') + 0.05;
  ANIM.push((t) => {
    // Rechnung rollt heraus
    const len = 0.05 + 0.5 * sm(tBill, tBill + 1.2, t); bill.scale.y = len; bill.position.set(0, 0.11 + len * 0.15, 0.1 + len * 0.42); bill.rotation.x = -1.2; billT.repeat.set(1, len); billT.offset.set(0, 1 - len);
    // Zeitanzeige 29:55 -> 30:00
    const g = timerC.getContext('2d'); g.fillStyle = '#103a5c'; g.fillRect(0, 0, 512, 448); const sec = Math.min(1800, 1795 + Math.floor(Math.max(0, t - tTimer) * 4)); const done = sec >= 1800;
    g.fillStyle = done ? '#ffffff' : '#bfeaff'; g.textAlign = 'center'; g.font = '900 150px Nunito, sans-serif'; g.fillText(`${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`, 256, 250); g.font = '900 48px Nunito, sans-serif'; g.fillText(done ? 'Zeit aufgebraucht' : 'Minuten', 256, 340); timerT.needsUpdate = true;
    uA.alt.value = t > slot(2) - 0.05 ? 1 : 0;
    prof.show(t < slot(2) ? 'look' : 'point');
    // Wählscheibentelefon klingelt
    const ring = t > slot(3) && t < slot(4); rot.position.x = ring ? Math.sin(t * 70) * 0.006 : 0; rot.rotation.z = ring ? Math.sin(t * 55) * 0.03 : 0;
    // Kamerascheu
    const u = sm(tShy, tShy + 0.35, t); const lens = LENS(80); hC.visible = t > tShy - 0.1; hC.position.copy(lerpV(V(80.25, 0.95, -0.5), lens.clone().add(V(0, 0, 0.06)), u));
    devC.userData.head.rotation.y = 1.1 * sm(tTurn, tTurn + 0.5, t);
  });
  CAMS = [
    { f: (u) => icam(lerpV(V(0.95, 1.12, -0.35), V(0.86, 1.08, -0.45), u), V(0.52, 0.86, -0.75), 40) },                                     // Rechnung: 160 $ pro Monat
    { f: (u) => icam(lerpV(V(1.3, 1.7, 1.9), V(1.15, 1.65, 1.6), u), V(-0.4, 1.2, -0.7), 50) },                                          // 30 Minuten – Professor erschrickt
    { f: (u) => icam(lerpV(V(0.2, 1.14, -0.42), V(0.14, 1.11, -0.52), u), V(0, 1.05, -1.0), 38) },                                  // Professor wählt
    { f: (u) => icam(lerpV(V(40.75, 1.3, 0.25), V(40.65, 1.26, 0.1), u), V(40, 0.86, -1.0), 46) },                                       // drüben nur ein normales Telefon
    { f: (u) => icam(lerpV(V(80.95, 1.42, -2.35), V(80.85, 1.38, -2.15), u), V(80, 1.0, -0.2), 54) },                                      // sieht sich selbst
    { len: 2, f: (u) => icam(lerpV(V(80.6, 1.32, 0.55), V(80.5, 1.3, 0.45), u), V(80, 1.08, -1.0), 40) },                                    // Hand vor die Kamera, Gerät weggedreht
  ];
  // Bildschirm A: erst Zeit, dann "kein Bildanschluss"; Status
  ANIM.push((t) => { uA.on.value = 1; uA.reveal.value = 1; });
}

// ---------- ENDE: 33 Geräte, Stopp 1973, 500 Mio. $ ----------
if (IS('ende')) {
  const ct = city({ beacons: true });
  const L = await lab(); L.setCal(1973); renderer.toneMappingExposure = 0.62;
  const ctr = bigCounter(820);
  const P = profSet(['sad', 'look'], [-0.6, 0, 0.2], 0.5);
  // Stempel + Dokument auf dem Tisch
  const doc = new THREE.Group(); doc.position.set(0.0, 0.99 + 0.012, 0.0); doc.rotation.x = 0.05; L.tb.add(doc);
  add(new THREE.Mesh(rbox(0.42, 0.012, 0.56, 0.004), phys({ color: '#f6f6f0', roughness: 0.7 })), doc, [0, 0, 0]);
  const docC = document.createElement('canvas'); docC.width = 420; docC.height = 560; const docT = new THREE.CanvasTexture(docC); docT.colorSpace = THREE.SRGBColorSpace;
  add(new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.54), layer(new THREE.MeshPhysicalMaterial({ map: docT, roughness: 0.7 }), 2)), doc, [0, 0.0185, 0], [-Math.PI / 2, 0, 0], null, false);
  const stamp = new THREE.Group(); L.tb.add(stamp);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 24), phys({ color: '#8b2b2b', roughness: 0.4 })), stamp, [0, 0.025, 0]); add(new THREE.Mesh(sphere(0.05, 20), phys({ color: '#5a3a26', roughness: 0.3, clearcoat: 1 })), stamp, [0, 0.16, 0]);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.1, 10), phys({ color: '#5a3a26' })), stamp, [0, 0.09, 0]);
  const tSt = wt('stoppt') - 0.05;
  // Geldstapel (Bündel) kippt
  const money = new THREE.Group(); money.position.set(1.1, 0.99, 0.1); L.tb.add(money); const bundles = [];
  const bm = phys({ color: '#9aa79a', roughness: 0.6 }); for (let i = 0; i < 18; i++) { const b = add(new THREE.Mesh(rbox(0.16, 0.035, 0.07, 0.006), bm), money, [((i % 3) - 1) * 0.165, 0.02 + Math.floor(i / 3) * 0.037, 0]); bundles.push([b, b.position.clone(), rnd(), rnd()]); }
  const tM = wt('fünfhundert') - 0.1;
  extra.push((t) => camera.position.add(shake(t, tSt + 0.18, 0.04, 0.4)));
  const g = L.monC.getContext('2d'); const bg = L.boardC.getContext('2d');
  ANIM.push((t) => { const n = Math.round(38 - 5 * sm(wt('dreiunddreißig') - 0.1, wt('Geräte') + 0.3, t)); ctr(String(n), t < slot(2) ? 1 : 0, pop(t, SEG.start + 0.05));
    ct.beac.forEach(([s, r], i) => { s.visible = r.visible = i > 0 || t < wt('dreiunddreißig') + 0.3; });
    // Monitor
    const gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, '#c8d0d8'); gr.addColorStop(1, '#6b7885'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 640); g.fillStyle = '#fff'; g.textAlign = 'center';
    const v = Math.round(500 * sm(tM, tM + 0.9, t)); g.font = '900 70px Nunito, sans-serif'; g.fillText('Entwicklungskosten', 512, 190); g.font = '900 170px Nunito, sans-serif'; g.fillText(v + ' Mio. $', 512, 420); L.monT.needsUpdate = true;
    // Dokument + Stempel
    const dg = docC.getContext('2d'); dg.fillStyle = '#f6f6f0'; dg.fillRect(0, 0, 420, 560); dg.fillStyle = '#334'; dg.textAlign = 'center'; dg.font = '900 40px Nunito, sans-serif'; dg.fillText('Picturephone', 210, 80); dg.font = '28px Nunito, sans-serif'; dg.fillText('Ausbau landesweit', 210, 125);
    dg.fillStyle = 'rgba(0,0,0,0.15)'; for (let y = 170; y < 520; y += 30) dg.fillRect(40, y, 340 - (y % 60), 8);
    if (t > tSt + 0.18) { dg.save(); dg.translate(210, 330); dg.rotate(-0.25); dg.strokeStyle = '#a03030'; dg.lineWidth = 10; dg.strokeRect(-170, -60, 340, 120); dg.fillStyle = '#a03030'; dg.font = '900 62px Nunito, sans-serif'; dg.fillText('GESTOPPT', 0, -2); dg.font = '900 40px Nunito, sans-serif'; dg.fillText('1973', 0, 44); dg.restore(); }
    docT.needsUpdate = true;
    const su = t < tSt ? 0 : t < tSt + 0.18 ? (t - tSt) / 0.18 : 1 - sm(tSt + 0.5, tSt + 0.9, t); stamp.position.set(0.0, 0.99 + 0.02 + 0.32 * (1 - su), 0.0); stamp.visible = t > tSt - 0.6;
    // Geld kippt
    const k = sm(tM + 0.3, tM + 1.2, t); bundles.forEach(([b, p0, a, c]) => { b.position.set(p0.x + (a - 0.5) * 0.35 * k + 0.12 * k, Math.max(0.018, p0.y - p0.y * k), p0.z + (c - 0.5) * 0.3 * k); b.rotation.set(0, (a - 0.5) * 2 * k, (c - 0.5) * 0.6 * k * (1 - k)); });
    // Tafel: USA-Karte, Städte erlöschen
    bg.fillStyle = '#3a4a44'; bg.fillRect(0, 0, 1024, 640); bg.strokeStyle = 'rgba(255,255,255,0.85)'; bg.lineWidth = 5; bg.beginPath();
    [[100, 190], [250, 120], [520, 125], [760, 110], [900, 90], [960, 160], [910, 260], [860, 360], [820, 470], [760, 380], [600, 390], [480, 440], [330, 400], [180, 370], [110, 300]].forEach(([x, y], i) => (i ? bg.lineTo(x, y) : bg.moveTo(x, y))); bg.closePath(); bg.stroke();
    const cities = [[870, 190], [760, 230], [640, 220], [520, 260], [400, 230], [260, 280], [180, 220], [700, 330], [840, 300]]; const kk = sm(wt('landesweiten') - 0.2, wt('Ausbau') + 0.4, t);
    cities.forEach(([x, y], i) => { const off = kk * cities.length > i; bg.fillStyle = off ? 'rgba(255,255,255,0.25)' : '#ffffff'; bg.beginPath(); bg.arc(x, y, 14, 0, 7); bg.fill(); if (off) { bg.strokeStyle = '#d06060'; bg.lineWidth = 6; bg.beginPath(); bg.moveTo(x - 16, y - 16); bg.lineTo(x + 16, y + 16); bg.moveTo(x + 16, y - 16); bg.lineTo(x - 16, y + 16); bg.stroke(); } });
    bg.fillStyle = '#fff'; bg.font = '900 50px Nunito, sans-serif'; bg.textAlign = 'center'; bg.fillText('Ausbau USA', 512, 590); L.boardT.needsUpdate = true;
    P.show(t < slot(3) ? 'sad' : t < slot(6) ? 'look' : 'sad'); });
  CAMS = [
    { f: (u) => ({ pos: lerpV(V(CX + 150, 520, 720), V(CX + 200, 500, 680), u), at: V(CX + 640, 40, 0), fov: 44, near: 1, far: 6500 }) },             // Stadt, grau: Lichter gehen aus
    { f: (u) => ({ pos: lerpV(V(CX + 380, 220, 260), V(CX + 420, 200, 230), u), at: V(CX + 640, 40, 0), fov: 44, near: 1, far: 6500 }) },             // 38 -> 33
    { f: (u) => icam(lerpV(V(1.4, 1.8, 2.6), V(1.2, 1.75, 2.3), u), V(-0.2, 1.4, -0.2), 46) },                                                   // 1973 – Professor traurig
    { f: (u) => icam(lerpV(V(0.95, 1.55, -0.2), V(0.9, 1.5, -0.3), u), V(0.6, 1.0, -1.2), 42) },                                                  // Stempel: GESTOPPT
    { f: (u) => icam(lerpV(V(-2.8, 2.1, 1.6), V(-3.2, 2.15, 1.2), u), V(-5.9, 2.2, -0.5), 48) },                                                 // Karte: Ausbau gestoppt
    { f: (u) => icam(lerpV(V(2.5, 1.65, 0.3), V(2.35, 1.6, 0.1), u), V(1.6, 1.15, -1.2), 44) },                                                   // 500 Mio. $ – Geld kippt
    { f: (u) => icam(lerpV(V(1.6, 2.0, 3.3), V(1.4, 1.95, 3.0), u), V(-0.6, 1.4, 0.2), 44) },                                                    // Professor lässt den Kopf hängen
  ];
}

// ---------- IRONIE: Videocall per Laptop, altes Bildtelefon im Museum, Professor mit Schildern ----------
if (IS('ironie')) {
  const OA = await office(0), OB = await office(40, { accent: '#5fd13a', wall: '#f1f8ee', nameplate: 'Bürgermeister', bdShift: -18 }), OC = await office(80, { accent: '#ff8a3a', wall: '#fbf4ee', nameplate: 'Alcoa', bdShift: 18 });
  const fB = liveFeed(512, 420, 62), fC = liveFeed(512, 420, 62);
  function laptop(O, mapA, mapB, x = 0) {
    const g = new THREE.Group(); g.position.set(x, 0.775, -1.0); O.add(g);
    add(new THREE.Mesh(rbox(0.36, 0.018, 0.25, 0.008), chrome), g, [0, 0.009, 0]);
    const lid = new THREE.Group(); lid.position.set(0, 0.018, -0.12); lid.rotation.x = -0.28; g.add(lid);
    add(new THREE.Mesh(rbox(0.36, 0.24, 0.008, 0.008), chrome), lid, [0, 0.12, -0.006]);
    [[0, 0.234, 0.35, 0.012], [0, 0.006, 0.35, 0.012]].forEach(([xx, y, w, h]) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.016), blackGl), lid, [xx, y, 0.002]));
    [-0.17, 0.17].forEach((xx) => add(new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.24, 0.016), blackGl), lid, [xx, 0.12, 0.002]));
    const mat = new THREE.ShaderMaterial({ uniforms: { a: { value: mapA }, b: { value: mapB } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: `uniform sampler2D a, b; varying vec2 vUv; void main(){ vec3 c = vec3(0.08, 0.12, 0.18); vec2 p = vUv;
        if (p.y > 0.2 && p.y < 0.86) { if (p.x > 0.03 && p.x < 0.485) c = texture2D(a, vec2((p.x - 0.03) / 0.455, (p.y - 0.2) / 0.66)).rgb; if (p.x > 0.515 && p.x < 0.97) c = texture2D(b, vec2((p.x - 0.515) / 0.455, (p.y - 0.2) / 0.66)).rgb; }
        if (p.y < 0.12 && p.y > 0.05 && abs(p.x - 0.5) < 0.12) c = mix(c, vec3(0.9, 0.3, 0.3), step(abs(p.x - 0.5), 0.03)) ; gl_FragColor = vec4(c * 1.15, 1.0);
        #include <colorspace_fragment>
      }` });
    add(new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.215), mat), lid, [0, 0.12, 0.011], null, null, false);
    return g;
  }
  const lapA = laptop(OA, fB.rt.texture, fC.rt.texture, 0);
  laptop(OB, fC.rt.texture, fB.rt.texture, 0); laptop(OC, fB.rt.texture, fC.rt.texture, 0);
  sitter(0, OA, 0, -0.12, Math.PI); sitter(1, OB, 0, -0.12, Math.PI, { wave: () => true }); sitter(3, OC, 0, -0.12, Math.PI, { wave: () => true });
  fB.cam.position.set(40, 1.25, -0.95); fB.cam.lookAt(40, 1.08, -0.12); fC.cam.position.set(80, 1.25, -0.95); fC.cam.lookAt(80, 1.08, -0.12);
  // Museumsvitrine mit dem alten Picturephone (rechts neben dem Schreibtisch)
  const vit = new THREE.Group(); vit.position.set(1.45, 0, -1.75); OA.add(vit);
  add(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.95, 0.7), deskWhite), vit, [0, 0.475, 0]);
  add(new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.7, 0.66), phys({ color: '#e8f8ff', roughness: 0, transparent: true, opacity: 0.16, depthWrite: false, clearcoat: 1 })), vit, [0, 0.95 + 0.36, 0]);
  add(new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.04, 0.72), chrome), vit, [0, 1.68, 0]);
  const old = picturephone(vit, [0, 0.95, 0.02], -0.5, { map: screenText(['1970'], { bg: '#164a7a' }), old: true });
  const plq = signTex(['Picturephone', 'AT&T · 1970'], { w: 512, h: 220, bg: '#ffffff', fg: '#1a6fc0', font: 70, sub: 44 });
  add(new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.17), layer(new THREE.MeshPhysicalMaterial({ map: plq, roughness: 0.4 }), 2)), vit, [0, 0.75, 0.364], null, null, false);
  const spot = new THREE.SpotLight('#ffffff', 8, 4, 0.5, 0.5, 1.5); spot.position.set(1.45, 2.9, -1.3); spot.target.position.set(1.45, 1.1, -1.75); scene.add(spot, spot.target);
  // Professor mit zwei Schildern (Kamera / Telefon), danach winkt er
  const signs = makeProfessor('cheer'); signs.position.set(-1.25, 0, 0.9); signs.rotation.y = 0.55; signs.scale.setScalar(0.8); scene.add(signs);
  const sgn = (txt, col) => canvasTex(300, 300, (g, w, h) => { g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(0, 0, w, h, 40); g.fill(); g.fillStyle = col; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 30); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 64px Nunito, sans-serif'; g.fillText(txt, w / 2, h / 2 + 22); });
  [[signs.userData.la, 'MIT', '#2ea8ff'], [signs.userData.ra, 'OHNE', '#ff8a3a']].forEach(([arm, txt, col]) => { const b = new THREE.Group(); b.position.set(0, -0.86, 0.05); arm.add(b);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.02), deskWhite), b, [0, -0.1, 0], [0, 0, Math.PI]); add(new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.38), layer(new THREE.MeshPhysicalMaterial({ map: sgn(txt, col), roughness: 0.3 }), 2)), b, [0, -0.1, 0.0225], [0, 0, Math.PI], null, false); });
  const wave = makeProfessor('cheer'); wave.position.copy(signs.position); wave.rotation.y = 0.55; wave.scale.setScalar(0.8); scene.add(wave);
  const tW = wt('Folge') - 0.1;
  ANIM.push((t) => { const w = t > tW; signs.visible = !w; wave.visible = w; const k = Math.sin(t * 9) * 0.3; wave.userData.la.rotation.z = -2.55 + k; wave.userData.ra.rotation.z = 2.55 - k;
    const s2 = Math.sin(t * 3) * 0.08; signs.userData.la.rotation.z = -2.55 + s2; signs.userData.ra.rotation.z = 2.55 - s2; });
  bubbles(22, [-3, 3, 0.4, 2.8, -2.8, 2.6], 0.04, 0.13);
  CAMS = [
    { f: (u) => icam(lerpV(V(0.95, 1.5, 0.7), V(0.88, 1.47, 0.5), u), V(0.75, 1.0, -1.3), 64) },                                                 // Laptop + Vitrine
    { f: (u) => icam(lerpV(V(0.1, 1.15, -0.45), V(0.05, 1.12, -0.55), u), V(0, 0.92, -1.12), 36) },                                            // Laptop-Bildschirm: zwei Kacheln
    { f: (u) => icam(lerpV(V(40.95, 1.42, -2.35), V(40.85, 1.38, -2.15), u), V(40, 1.0, -0.2), 54) },                                           // Bürgermeister
    { f: (u) => icam(lerpV(V(80.95, 1.42, -2.35), V(80.85, 1.38, -2.15), u), V(80, 1.0, -0.2), 54) },                                           // Alcoa-Chef
    { f: (u) => icam(lerpV(V(0.9, 1.45, -0.6), V(0.98, 1.42, -0.75), u), V(1.45, 1.2, -1.75), 44) },                                            // altes Picturephone in der Vitrine
    { f: (u) => icam(lerpV(V(0.1, 1.5, 2.85), V(0.0, 1.5, 2.75), u), V(-1.25, 1.45, 0.9), 66) },                                              // Professor: MIT oder OHNE?
    { f: (u) => icam(lerpV(V(-0.25, 1.7, 2.65), V(-0.3, 1.68, 2.5), u), V(-1.25, 1.65, 0.9), 58) },
    { len: 3, f: (u) => icam(lerpV(V(-0.2, 1.6, 2.75), V(2.6, 2.4, 2.85), ease(u)), V(-1.0, 1.3, 0.4), 60) },                                    // Professor winkt, Kamera fährt raus
    { f: (u) => icam(lerpV(V(2.6, 2.4, 2.85), V(2.75, 2.45, 2.88), u), V(-1.0, 1.3, 0.4), 60) },
  ];
}
// =====================================================================
const desat = GREY ? 0.78 : 0;
const renderFeeds = (t) => { for (const f of RTS) { if (!f.on(t)) continue; f.hide.forEach((m) => (m.visible = false)); renderer.setRenderTarget(f.rt); renderer.render(scene, f.cam); renderer.setRenderTarget(null); f.hide.forEach((m) => (m.visible = true)); } };
// ---------- Flacker-Prüfung: koplanare / fast koplanare Flächen verschiedener Meshes ----------
window.__audit = (tolD = 0.012) => {
  scene.updateMatrixWorld(true); const buckets = new Map(); let mid = 0; const info = [];
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  scene.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o === skyG || skyG.children.includes(o)) return;
    const g = o.geometry; if (!g || !g.attributes.position) return; const pos = g.attributes.position; const idx = g.index ? g.index.array : null;
    const n = idx ? idx.length : pos.count; if (n > 60000) return; const id = mid++;
    const mats = Array.isArray(o.material) ? o.material : [o.material]; const m0 = mats[0];
    const wp = new THREE.Vector3(); o.getWorldPosition(wp);
    info[id] = { name: (m0.color ? '#' + m0.color.getHexString() : m0.type) + (m0.map ? '+tex' : ''), geo: g.type, at: wp.toArray().map((v) => +v.toFixed(2)), side: m0.side, off: m0.polygonOffset ? m0.polygonOffsetFactor : 0, transp: !!m0.transparent };
    for (let i = 0; i < n; i += 3) {
      const ia = idx ? idx[i] : i, ib = idx ? idx[i + 1] : i + 1, ic = idx ? idx[i + 2] : i + 2;
      A.fromBufferAttribute(pos, ia).applyMatrix4(o.matrixWorld); B.fromBufferAttribute(pos, ib).applyMatrix4(o.matrixWorld); C.fromBufferAttribute(pos, ic).applyMatrix4(o.matrixWorld);
      e1.subVectors(B, A); e2.subVectors(C, A); N.crossVectors(e1, e2); const area = N.length() / 2; if (area < 2e-4) continue; N.normalize();
      // Normale vereinheitlichen (Vorzeichen), damit Rücken an Rücken auch gefunden wird
      let sgn = 1; if (N.x < -1e-6 || (Math.abs(N.x) < 1e-6 && (N.y < -1e-6 || (Math.abs(N.y) < 1e-6 && N.z < 0)))) { sgn = -1; N.negate(); }
      const d = N.dot(A); const nk = [N.x, N.y, N.z].map((v) => Math.round(v * 50)).join(',');
      // Ebenen-Achsen für 2D-Box
      const u = Math.abs(N.y) < 0.9 ? new THREE.Vector3(0, 1, 0).cross(N).normalize() : new THREE.Vector3(1, 0, 0).cross(N).normalize(); const v = N.clone().cross(u);
      const us = [A.dot(u), B.dot(u), C.dot(u)], vs = [A.dot(v), B.dot(v), C.dot(v)];
      const key = nk + '|' + Math.round(d / tolD);
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push({ id, d, sgn, box: [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)] });
    }
  });
  const hits = new Map();
  for (const [key, list] of buckets) {
    const [nk, di] = key.split('|'); const nb = [list, buckets.get(nk + '|' + (+di + 1)) || []];
    for (const a of list) for (const L of nb) for (const b of L) {
      if (a.id >= b.id && L === list) continue; if (a.id === b.id) continue; if (Math.abs(a.d - b.d) > tolD) continue;
      const ox = Math.min(a.box[1], b.box[1]) - Math.max(a.box[0], b.box[0]), oy = Math.min(a.box[3], b.box[3]) - Math.max(a.box[2], b.box[2]);
      if (ox <= 0.005 || oy <= 0.005) continue;
      const k2 = Math.min(a.id, b.id) + '-' + Math.max(a.id, b.id); const h = hits.get(k2) || { a: info[a.id], b: info[b.id], gap: 1e9, area: 0, same: a.sgn === b.sgn };
      h.gap = Math.min(h.gap, Math.abs(a.d - b.d)); h.area = Math.max(h.area, ox * oy); hits.set(k2, h);
    }
  }
  return [...hits.values()].filter((h) => h.area > 0.002 && (h.same || h.a.side !== 0 || h.b.side !== 0)).sort((x, y) => y.area - x.area).slice(0, 400).map((h) => `${h.same ? 'gleich' : 'gegen'} gap=${h.gap.toFixed(4)} A=${h.area.toFixed(3)} | ${h.a.name} ${h.a.geo} ${JSON.stringify(h.a.at)} off${h.a.off} <> ${h.b.name} ${h.b.geo} ${JSON.stringify(h.b.at)} off${h.b.off}`);
};
const composer = makeComposer(renderer, scene, camera, Object.assign({ desat, ...(GREY ? { cool: [-0.01, 0.0, 0.035], warm: [0.0, 0.005, 0.02], contrast: 1.05 } : {}) }, composerOpts));
const camAt = CAMS ? cutter2(CAMS, SEG.start) : null;
window.__renderAt = (t) => { ANIM.forEach((f) => f(t)); const ci = camAt ? camAt(t) : 0; extra.forEach((f) => f(t)); skyG.position.set(camera.position.x, 0, camera.position.z); skyG.scale.setScalar(camera.far * 0.85 / 1000); if (LABELS) LABELS(t, ci); renderFeeds(t); composer.render(); if (window.__updateSubs) window.__updateSubs(t); };
const q = new URLSearchParams(location.search);
await new Promise((r) => setTimeout(r, 1500));
const t0 = q.has('t') ? Number(q.get('t')) : SEG.start + 0.75;
window.__renderAt(t0);
if (!VIDEO && window.__updateSubs) window.__updateSubs(t0);
window.__done = true;
