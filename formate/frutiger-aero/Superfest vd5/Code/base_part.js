import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { THREE, W, H, SEGNAME, V, lerpV, ease, initRenderer, phys, add, sphere, capsule, rbox, rnd, canvasTex, white, chrome, aqua, aeroGreen, bubbleMaterial,
  makeProfessor, makeComposer, blob, labels } from './lib.js';
import { fbm, layer, forestMask } from './world.js';

const renderer = initRenderer();
const GREY = SEGNAME === 'bruch' || SEGNAME === 'messe' || SEGNAME === 'ende';
renderer.toneMappingExposure = GREY ? 0.78 : 0.8;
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
function farmland(size = 2400, cx = 0) {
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
  const m = new THREE.Mesh(geo, grassify(phys({ map: fields, roughness: 0.92, sheen: 0.3, sheenColor: new THREE.Color('#e6ffc0') }), 1 / 6)); m.position.x = cx; m.receiveShadow = true; scene.add(m);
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
// Folge 5 – Superfest-Glas (gemeinsame Bausteine aus Folge 4)
// =====================================================================
const RTS = [];        // Render-Targets für Live-Bildschirme: { rt, cam, on(t), hide:[...] }
const OVL = document.getElementById('stage');
const deskWhite = phys({ color: '#ffffff', roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05 });
const shellW = phys({ color: '#f7fbff', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 });
const blackGl = phys({ color: '#0a1622', roughness: 0.05, clearcoat: 1, metalness: 0.2 });
const glowMat = (c, k = 2.2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false });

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
  const cals = {}; const setCal = (y) => { calM.map = cals[y] ||= signTex([String(y)], { w: 512, h: 600, bg: '#ffffff', fg: '#c0392b', font: 170 }); calM.needsUpdate = true; };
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
