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

// =====================================================================
// Folge 5 – Superfest-Glas. Modelle
// =====================================================================
const OVL5 = document.getElementById('stage');
const LOC = [];        // Orte: { x0, x1, objs: [...] } – Lichter werden je nach Kameraposition ein-/ausgeschaltet
function locLights(x0, x1, objs) { LOC.push({ x0, x1, objs }); }
extra.push(() => { const x = camera.position.x; LOC.forEach((L) => { const on = x >= L.x0 && x < L.x1; L.objs.forEach((o) => (o.visible = on)); }); skyG.visible = !(x < -100 && x > -1000); });

// ---------- Superfest-Glas (0,5 l Stapelbecher). Ursprung = Bodenmitte, Höhe 0,155 m ----------
const GH = 0.155, GR = 0.0385;
const OUT = [[0.0005, 0], [0.026, 0], [0.0285, 0.003], [0.0305, 0.044], [0.0345, 0.05], [0.0352, 0.058], [0.0385, 0.152], [0.0383, 0.155]];
const INN = [[0.0365, 0.155], [0.0363, 0.152], [0.0332, 0.06], [0.0326, 0.053], [0.0288, 0.047], [0.027, 0.013], [0.0005, 0.011]];
const glassGeo = new THREE.LatheGeometry([...OUT, ...INN].map(([r, y]) => new THREE.Vector2(r, y)), 56);
const outerGeo = new THREE.LatheGeometry(OUT.map(([r, y]) => new THREE.Vector2(r * 1.06, y * 1.01 - 0.001)), 40);
const beerGeo = new THREE.LatheGeometry([[0.0005, 0.0125], [0.0268, 0.0125], [0.0286, 0.047], [0.0324, 0.053], [0.033, 0.06], [0.0355, 0.128], [0.0005, 0.128]].map(([r, y]) => new THREE.Vector2(r, y)), 40);
const sfGlass = phys({ color: GREY ? '#d9e2ea' : '#dff4ff', roughness: 0.02, transparent: true, opacity: 0.36, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2.4,
  iridescence: GREY ? 0 : 0.35, iridescenceIOR: 1.3, side: THREE.DoubleSide, depthWrite: false, specularIntensity: 1 });
const rimMat = phys({ color: '#ffffff', roughness: 0.05, transparent: true, opacity: 0.75, clearcoat: 1, depthWrite: false });
const beerMat = phys({ color: GREY ? '#b9b2a2' : '#ffb21c', roughness: 0.08, transparent: true, opacity: 0.82, clearcoat: 1, emissive: GREY ? '#000000' : '#5a2a00', emissiveIntensity: 0.25, depthWrite: false });
const foamMat = phys({ color: '#fffaf0', roughness: 0.75, sheen: 0.6 });
// Rüstungs-Schimmer (Fresnel, grün-türkis), Stärke über uniform
const armorMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide, uniforms: { k: { value: 0 } },
  vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); n = normalize(normalMatrix*normal); v = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
  fragmentShader: `uniform float k; varying vec3 n; varying vec3 v;
    void main(){ float f = 1.0 - abs(dot(n, v)); vec3 c = mix(vec3(0.35,1.0,0.55), vec3(0.4,0.95,1.0), f); gl_FragColor = vec4(c * (0.25 + 1.6 * pow(f, 2.0)) * k, 1.0); }` });
// Glasrand-Schimmer (Fresnel): macht das Glas vor jedem Hintergrund lesbar
const edgeMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide,
  vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); n = normalize(normalMatrix*normal); v = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
  fragmentShader: `varying vec3 n; varying vec3 v; void main(){ float f = 1.0 - abs(dot(n, v)); vec3 L = normalize(vec3(0.4, 0.8, 0.5)); float sp = pow(max(dot(reflect(-L, n), v), 0.0), 40.0);
    vec3 c = mix(vec3(0.55, 0.85, 1.0), vec3(1.0), f) * (pow(f, 2.6) * 0.95) + vec3(sp * 1.4); gl_FragColor = vec4(c * ${GREY ? '0.75' : '1.0'}, 1.0); }` });
const edgeGeo = new THREE.LatheGeometry(OUT.map(([r, y]) => new THREE.Vector2(r * 1.003, y)), 56);
function makeGlass({ beer = false, armor = false, mat = sfGlass } = {}) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(glassGeo, mat); m.renderOrder = 3; m.castShadow = true; g.add(m);
  const ed = new THREE.Mesh(edgeGeo, edgeMat); ed.renderOrder = 4; g.add(ed);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.0374, 0.0011, 6, 48), rimMat); rim.rotation.x = Math.PI / 2; rim.position.y = 0.1545; rim.renderOrder = 4; g.add(rim);
  const step = new THREE.Mesh(new THREE.TorusGeometry(0.0346, 0.0008, 6, 48), rimMat); step.rotation.x = Math.PI / 2; step.position.y = 0.0505; step.renderOrder = 4; g.add(step);
  if (beer) { const b = new THREE.Mesh(beerGeo, beerMat); b.renderOrder = 2; g.add(b);
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.0358, 0.0355, 0.018, 32), foamMat); f.position.y = 0.137; g.add(f); g.userData.beer = [b, f]; }
  if (armor) { const a = new THREE.Mesh(outerGeo, armorMat.clone()); a.renderOrder = 5; g.add(a); g.userData.armor = a.material.uniforms.k; }
  return g;
}
// gewöhnliches dünnes Glas (zum Zerbrechen), Scherben
const thinGeo = new THREE.LatheGeometry([[0.0005, 0], [0.03, 0], [0.034, 0.16], [0.0332, 0.16], [0.029, 0.006], [0.0005, 0.005]].map(([r, y]) => new THREE.Vector2(r, y)), 40);
const thinMat = phys({ color: '#d8e4ea', roughness: 0.04, transparent: true, opacity: 0.3, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 2 });
function shards(n = 34) {
  const im = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1, 0), phys({ color: '#e8f4fa', roughness: 0.03, transparent: true, opacity: 0.6, clearcoat: 1, depthWrite: false, envMapIntensity: 2.5 }), n);
  im.renderOrder = 3; im.frustumCulled = false; scene.add(im); const seeds = Array.from({ length: n }, () => [rnd() * 6.28, 0.6 + rnd() * 1.6, 0.8 + rnd() * 2.2, 0.006 + rnd() * 0.014, rnd() * 6.28]);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), Sv = new THREE.Vector3();
  im.userData.at = (t, t0, origin) => { im.visible = t >= t0; if (t < t0) return; const u = Math.min(t - t0, 1.2);
    seeds.forEach(([a, vh, vy, s, r], i) => { const fl = Math.max(0, vy * u - 4.9 * u * u); const dr = vh * (1 - Math.exp(-u * 2.5)) * 0.5;
      P.set(origin.x + Math.cos(a) * dr, origin.y + fl * 0.35 + 0.004, origin.z + Math.sin(a) * dr); E.set(r + u * 9 * (fl > 0 ? 1 : 0), r * 2, r); q.setFromEuler(E); Sv.set(s, s * 0.4, s * 0.8); M.compose(P, q, Sv); im.setMatrixAt(i, M); });
    im.instanceMatrix.needsUpdate = true; };
  im.visible = false; return im;
}
// Fallendes Glas: dreht sich und hüpft, kommt liegend zur Ruhe. Liefert {y, rot, roll}
// t0: Start des Falls, h0: Fallhöhe (Boden des Glases), T: Zeit bis zur Ruhe
function dropState(t, t0, h0, { e = 0.42, spin = 3.5, T = 2.2, upright = false } = {}) {
  const tau = Math.max(0, t - t0); const g = 9.81;
  // Sprungbahn des tiefsten Punkts
  let tf = Math.sqrt(2 * h0 / g), b; let v = g * tf;
  if (tau < tf) b = h0 - 0.5 * g * tau * tau;
  else { let s = tau - tf; b = 0; for (let k = 0; k < 8; k++) { v *= e; const d = 2 * v / g; if (s < d) { b = v * s - 0.5 * g * s * s; break; } s -= d; if (v < 0.05) break; } }
  const fin = upright ? 0 : Math.PI / 2; const st = Math.min(1, tau / T); const es = 1 - Math.pow(1 - st, 2.2);
  const rot = t < t0 ? 0 : fin + (upright ? Math.PI * 2 * Math.round(spin / 2) : (spin * Math.PI)) * (1 - es) - (upright ? 0 : 0);
  const base = Math.abs(Math.cos(rot)) * GH / 2 + Math.abs(Math.sin(rot)) * GR;
  return { b: Math.max(0, b), y: Math.max(0, b) + base, rot, tau };
}

// ---------- Glasmensch mit Glas in der "Hand" (Glas in Weltkoordinaten) ----------
function drinker(i, x, z, rotY, h = 1.75, { beer = true, lift = null } = {}) {
  const p = person(i, x, z, rotY, h); const g = makeGlass({ beer }); scene.add(g);
  const off = V(0.27, 0.6, 0.16).multiplyScalar(h); const place = (t) => { const k = lift ? lift(t) : 0; const o = off.clone(); o.y += k * 0.2 * h; o.z += k * 0.22; o.x -= k * 0.12; o.applyAxisAngle(V(0, 1, 0), rotY); g.position.set(x + o.x, o.y, z + o.z); g.rotation.set(0, 0, 0); };
  place(0); if (lift) ANIM.push(place); return { p, g };
}

// ---------- Nadelbäume (Lausitzer Kiefernwald), instanziert ----------
const pineG = (() => { const parts = []; [[0.0, 0.55, 0.36], [0.32, 0.45, 0.3], [0.58, 0.36, 0.24]].forEach(([y, r, h]) => { const c = new THREE.ConeGeometry(r, h, 9); c.translate(0, 0.42 + y + h / 2, 0); parts.push(c); });
  return mergeGeometries(parts); })();
function pines(list) {
  const n = list.length; const cr = new THREE.InstancedMesh(pineG, phys({ roughness: 0.75, sheen: 0.3, sheenColor: new THREE.Color('#c8ffb0') }), n);
  const tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.05, 1, 6), phys({ color: '#8a5a3a', roughness: 0.8 }), n);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), Sv = new THREE.Vector3(), P = new THREE.Vector3(), C = new THREE.Color(), E = new THREE.Euler();
  list.forEach(([x, z, h], i) => { E.set(0, rnd() * 6.28, 0); q.setFromEuler(E); Sv.set(h * 0.55, h, h * 0.55); P.set(x, 0, z); M.compose(P, q, Sv); cr.setMatrixAt(i, M);
    C.setHSL(0.27 + rnd() * 0.06, 0.4 + rnd() * 0.15, 0.17 + rnd() * 0.08); cr.setColorAt(i, C); Sv.set(h, h * 0.5, h); P.set(x, h * 0.25, z); M.compose(P, q, Sv); tr.setMatrixAt(i, M); });
  [cr, tr].forEach((m) => { m.castShadow = m.receiveShadow = true; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; scene.add(m); });
}

// ---------- Lkw (Aero-weiß) mit Kisten voller Gläser. Ursprung = Boden, fährt in +z ----------
const crateMat = phys({ color: '#3fb6ff', roughness: 0.25, clearcoat: 0.8 });
function truck() {
  const T = new THREE.Group(); scene.add(T);
  const body = phys({ color: '#f7fbff', roughness: 0.15, clearcoat: 1 }); const tyre = phys({ color: '#22272c', roughness: 0.7 });
  add(new THREE.Mesh(rbox(2.3, 1.9, 1.7, 0.18), body), T, [0, 1.65, 2.3]);
  add(new THREE.Mesh(rbox(2.36, 0.18, 1.76, 0.05), aqua), T, [0, 1.15, 2.3]);
  add(new THREE.Mesh(rbox(2.0, 0.8, 0.05, 0.05), darkGlass), T, [0, 2.05, 3.16]);
  [-0.85, 0.85].forEach((x) => add(new THREE.Mesh(rbox(0.05, 0.6, 0.9, 0.04), darkGlass), T, [x * 1.36, 2.05, 2.45]));
  add(new THREE.Mesh(rbox(2.4, 0.3, 4.6, 0.05), phys({ color: '#5a6672', roughness: 0.4 })), T, [0, 0.95, -0.9]);
  add(new THREE.Mesh(rbox(2.36, 0.5, 4.5, 0.04), body), T, [0, 1.35, -0.9]);
  const wheels = []; [[1.05, 2.3], [-1.05, 2.3], [1.05, -1.45], [-1.05, -1.45], [1.05, -2.6], [-1.05, -2.6]].forEach(([x, z]) => { const w = new THREE.Group(); w.position.set(x, 0.5, z); T.add(w); wheels.push(w);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.36, 24), tyre), w, [0, 0, 0], [0, 0, Math.PI / 2]); add(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.42, 16), chrome), w, [0, 0, 0], [0, 0, Math.PI / 2]); });
  // Kisten (blau) mit Gläsern obenauf
  const gl = new THREE.InstancedMesh(glassGeo, sfGlass, 6 * 4 * 25); gl.renderOrder = 3; let c = 0; const M = new THREE.Matrix4();
  for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) for (let lv = 0; lv < 2; lv++) { const cx = -0.55 + i * 1.1, cz = -2.6 + j * 1.05, cy = 1.62 + lv * 0.5;
    add(new THREE.Mesh(rbox(1.0, 0.46, 0.98, 0.04), crateMat), T, [cx, cy + 0.23, cz]);
    if (lv === 1) for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) { M.makeTranslation(cx - 0.36 + a * 0.18, cy + 0.462, cz - 0.36 + b * 0.18); gl.setMatrixAt(c++, M); } }
  gl.count = c; gl.instanceMatrix.needsUpdate = true; T.add(gl);
  T.userData.wheels = wheels; return T;
}
function carM(x, z, rotY, col) { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = rotY; scene.add(c);
  const m = phys({ color: col, roughness: 0.2, clearcoat: 1 }); add(new THREE.Mesh(rbox(1.75, 0.6, 4.1, 0.25), m), c, [0, 0.62, 0]); add(new THREE.Mesh(rbox(1.5, 0.5, 2.1, 0.22), darkGlass), c, [0, 1.12, -0.2]);
  [[0.78, 1.3], [-0.78, 1.3], [0.78, -1.3], [-0.78, -1.3]].forEach(([a, b]) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 16), phys({ color: '#22272c', roughness: 0.7 })), c, [a, 0.32, b], [0, 0, Math.PI / 2])); return c; }

// ---------- Smartphone (ohne Logo) mit Aero-Bildschirm ----------
function phoneModel() {
  const ph = new THREE.Group(); scene.add(ph);
  add(new THREE.Mesh(rbox(0.074, 0.156, 0.008, 0.009), blackGl), ph, [0, 0, 0]);
  const scr = canvasTex(360, 760, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2b8fe8'); gr.addColorStop(0.55, '#7fd4ff'); gr.addColorStop(1, '#6fd23e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 14; i++) { const x = rnd() * w, y = rnd() * h, r = 14 + rnd() * 40; g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { g.fillStyle = ['#ffffff', '#ffd23a', '#5fd13a', '#ff8a3a', '#b07aff'][(i + j) % 5]; g.globalAlpha = 0.85; g.beginPath(); g.roundRect(34 + i * 78, 140 + j * 92, 56, 56, 14); g.fill(); } g.globalAlpha = 1;
    g.font = 'bold 64px Nunito, sans-serif'; g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.fillText('12:00', w / 2, 96); });
  const s = add(new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.149), layer(new THREE.MeshBasicMaterial({ map: scr, toneMapped: false, color: new THREE.Color(0.92, 0.92, 0.92) }), 3)), ph, [0, 0, 0.0065], null, null, false);
  return ph;
}

// =====================================================================
// Orte (Meter). Kneipe x≈0 · Werkhalle x≈300 · Lager x≈340 · Ionen x≈-400 · Messe x≈700 · Außen x≈5000
// =====================================================================
const KX = 0, HX = 300, LX = 345, IX = -400, MX = 700, EX = 5000;
const woodTex = (base = '#c99a62', dark = 'rgba(120,70,30,0.35)') => { const t = canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 64) { g.fillStyle = `rgba(${150 + rnd() * 40},${100 + rnd() * 30},${50 + rnd() * 20},0.25)`; g.fillRect(0, y, w, 64); g.fillStyle = dark; g.fillRect(0, y, w, 2);
    for (let x = rnd() * 200; x < w; x += 180 + rnd() * 200) g.fillRect(x, y, 2, 64); }
  for (let i = 0; i < 900; i++) { g.strokeStyle = 'rgba(90,50,20,0.12)'; g.lineWidth = 1; const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w / 3, y + 4, 2 * w / 3, y - 4, w, y + rnd() * 3); g.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
async function bdPlane(x, y, z, w, rotY = 0, k = 1.25) { const bd = await new THREE.TextureLoader().loadAsync('./backdrop.jpg'); bd.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 438 / 701), new THREE.MeshBasicMaterial({ map: bd, color: new THREE.Color(k, k, k), fog: false })); m.position.set(x, y, z); m.rotation.y = rotY; scene.add(m); return m; }
// Wand mit Fensterband (Fenster-Loch zwischen y0..y1, Rahmen-Sprossen), Wandebene x = const, Blick nach +x (Innen)
function windowWallX(x, z0, z1, hgt, y0, y1, mat, sign = 1) {
  const len = z1 - z0, cz = (z0 + z1) / 2, th = 0.2;
  add(new THREE.Mesh(new THREE.BoxGeometry(th, y0, len), mat), scene, [x - sign * th / 2, y0 / 2, cz]);
  add(new THREE.Mesh(new THREE.BoxGeometry(th, hgt - y1, len), mat), scene, [x - sign * th / 2, (hgt + y1) / 2, cz]);
  for (let z = z0 + 0.12; z <= z1 - 0.1; z += (len - 0.24) / 4) add(new THREE.Mesh(new THREE.BoxGeometry(0.12, y1 - y0, 0.09), chrome), scene, [x - sign * 0.08, (y0 + y1) / 2, z]);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(len, y1 - y0), winGlass); gl.position.set(x - sign * 0.16, (y0 + y1) / 2, cz); gl.rotation.y = sign * Math.PI / 2; scene.add(gl);
}

// ---------- KNEIPE (Aero, 11 × 9 m, Tresen hinten bei z = -3) ----------
const BAR_Y = 1.12, BAR_Z = -3.0;
async function kneipe({ old = false, people = true } = {}) {
  const ox = KX; const R = { glasses: [] };
  const floorT = old ? woodTex('#a8784a') : canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#bfe2f2' : '#e6f5fb'; g.fillRect(i * 64, j * 64, 64, 64); }
    for (let i = 0; i < 9000; i++) { const v = 200 + rnd() * 55; g.fillStyle = `rgba(${v},${v},${v},0.12)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 2; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } });
  floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(old ? 5 : 5.5, old ? 4 : 4.5);
  add(new THREE.Mesh(new THREE.PlaneGeometry(11, 9), phys({ map: floorT, roughness: old ? 0.45 : 0.22, clearcoat: old ? 0.5 : 1, clearcoatRoughness: 0.1 })), scene, [ox, 0, 0], [-Math.PI / 2, 0, 0], null, false);
  const wallT = canvasTex(256, 256, (g, w, h) => { if (old) { g.fillStyle = '#efe2c8'; g.fillRect(0, 0, w, h); } else { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d2ecfa'); gr.addColorStop(1, '#a9d8f2'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } for (let i = 0; i < 5000; i++) { const v = rnd() * 30; g.fillStyle = `rgba(${200 - v},${200 - v},${200 - v},0.12)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }); wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(4, 1);
  const wallM = phys({ map: wallT, roughness: 0.75 });
  add(new THREE.Mesh(new THREE.PlaneGeometry(11, 3.4), wallM), scene, [ox, 1.7, -4.5], null, null, false);
  add(new THREE.Mesh(new THREE.PlaneGeometry(11, 3.4), wallM), scene, [ox, 1.7, 4.5], [0, Math.PI, 0], null, false);
  add(new THREE.Mesh(new THREE.PlaneGeometry(9, 3.4), wallM), scene, [ox + 5.5, 1.7, 0], [0, -Math.PI / 2, 0], null, false);
  windowWallX(ox - 5.5, -4.5, 4.5, 3.4, 0.9, 2.8, wallM, -1);
  add(new THREE.Mesh(new THREE.PlaneGeometry(11, 9), phys({ color: old ? '#f3ead8' : '#fbfdff', roughness: 0.85 })), scene, [ox, 3.4, 0], [Math.PI / 2, 0, 0], null, false);
  // Holz-Paneel unten (alte Kneipe) bzw. Aqua-Leiste
  if (old) add(new THREE.Mesh(new THREE.BoxGeometry(10.7, 1.1, 0.04), phys({ map: (() => { const t = woodTex('#7a5232'); t.repeat.set(4, 1); return t; })(), roughness: 0.5, clearcoat: 0.4 })), scene, [ox + 0.15, 0.55, -4.47]);
  else add(new THREE.Mesh(new THREE.BoxGeometry(11, 0.1, 0.04), aqua), scene, [ox, 1.05, -4.47]);
  await bdPlane(ox - 40, 6, 0, 80, Math.PI / 2);
  // Tresen
  const counterM = old ? phys({ map: (() => { const t = woodTex('#6e4528'); t.repeat.set(3, 1); return t; })(), roughness: 0.4, clearcoat: 0.7 }) : phys({ map: canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7fd4ff'); gr.addColorStop(0.5, '#1f8fe0'); gr.addColorStop(0.52, '#0f6fc0'); gr.addColorStop(1, '#2aa8e8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 });
  add(new THREE.Mesh(rbox(6.2, BAR_Y - 0.06, 0.62, 0.04), counterM), scene, [ox + 0.6, (BAR_Y - 0.06) / 2, BAR_Z]);
  add(new THREE.Mesh(rbox(6.5, 0.06, 0.86, 0.025), old ? phys({ color: '#5a3820', roughness: 0.25, clearcoat: 1 }) : phys({ color: '#f4fbff', roughness: 0.06, clearcoat: 1 })), scene, [ox + 0.6, BAR_Y - 0.03, BAR_Z + 0.08]);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 6.3, 12), chrome), scene, [ox + 0.6, 0.22, BAR_Z + 0.42], [0, 0, Math.PI / 2]);
  if (!old) add(new THREE.Mesh(new THREE.BoxGeometry(6.22, 0.08, 0.02), glowMat('#7ff4ff', 1.6)), scene, [ox + 0.6, 0.1, BAR_Z + 0.32], null, null, false);
  // Zapfhahn
  const tap = new THREE.Group(); tap.position.set(ox + 2.6, BAR_Y, BAR_Z - 0.12); scene.add(tap);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.42, 16), chrome), tap, [0, 0.21, 0]); add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 12), chrome), tap, [0, 0.4, 0.09], [Math.PI / 2, 0, 0]);
  add(new THREE.Mesh(capsule(0.022, 0.12), aeroGreen), tap, [0, 0.55, 0.16]);
  // Rückwand-Regal mit gestapelten Gläsern + bunten Flaschen, Spiegel
  const shelfM = old ? phys({ color: '#6e4528', roughness: 0.4, clearcoat: 0.5 }) : phys({ color: '#ffffff', roughness: 0.15, clearcoat: 1 });
  add(new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.7), phys({ color: '#dff4ff', metalness: 0.9, roughness: 0.08 })), scene, [ox + 0.6, 2.2, -4.46], null, null, false);
  const shelfYs = [1.45, 1.95, 2.45];
  shelfYs.forEach((y) => add(new THREE.Mesh(rbox(5.8, 0.05, 0.4, 0.015), shelfM), scene, [ox + 0.6, y, -4.25]));
  const gIM = new THREE.InstancedMesh(glassGeo, sfGlass, 400); gIM.renderOrder = 3; let c = 0; const M = new THREE.Matrix4();
  shelfYs.forEach((y, si) => { for (let i = 0; i < 26; i++) { const x = ox - 2.0 + i * 0.2; if (si === 1 && i > 15) continue; const stack = 1 + ((i * 7 + si) % 3);
    for (let s = 0; s < stack; s++) { M.makeTranslation(x, y + 0.028 + s * 0.031, -4.25 + ((i % 2) ? 0.06 : -0.06)); gIM.setMatrixAt(c++, M); } } });
  gIM.count = c; gIM.instanceMatrix.needsUpdate = true; gIM.castShadow = false; scene.add(gIM); R.shelfIM = gIM;
  const bottleG = new THREE.LatheGeometry([[0.0005, 0], [0.04, 0], [0.04, 0.2], [0.014, 0.26], [0.013, 0.32], [0.0005, 0.32]].map(([r, y]) => new THREE.Vector2(r, y)), 20);
  ['#3fb6ff', '#5fd13a', '#ffd23a', '#ff8a3a', '#2ae0c0', '#b07aff', '#ff5fa8'].forEach((col, i) => { const b = new THREE.Mesh(bottleG, phys({ color: col, roughness: 0.05, transparent: true, opacity: 0.75, clearcoat: 1 })); b.position.set(ox + 2.2 + i * 0.16, 1.953 + 0.025, -4.25); scene.add(b); });
  // Stehtische + Barhocker
  const tables = [[-2.6, 0.6], [-1.9, 2.5], [1.9, -0.3], [3.6, -0.4], [-3.4, 3.2]];
  tables.forEach(([x, z]) => { add(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 40), old ? counterM : phys({ color: '#ffffff', roughness: 0.1, clearcoat: 1 })), scene, [ox + x, 1.08, z]); add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.06, 12), chrome), scene, [ox + x, 0.53, z]);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.03, 24), chrome), scene, [ox + x, 0.05, z]); blob(scene, ox + x, z, 1.2, 1.2, 0, 0.5, 0.02); });
  [1.0, 1.8, 2.6, 3.3].forEach((x) => { add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 24), old ? phys({ color: '#9a2f2f', roughness: 0.4, clearcoat: 0.6 }) : aqua), scene, [ox + x, 0.78, BAR_Z + 0.75]);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.74, 10), chrome), scene, [ox + x, 0.38, BAR_Z + 0.75]); add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.025, 20), chrome), scene, [ox + x, 0.014, BAR_Z + 0.75]); });
  // Kuppel-Leuchten
  const lampM = old ? phys({ color: '#ffe2a8', roughness: 0.3, emissive: '#ffb050', emissiveIntensity: 0.8 }) : phys({ color: '#e6f8ff', roughness: 0.05, transparent: true, opacity: 0.7, emissive: '#bff4ff', emissiveIntensity: 1.2 });
  [[-2.4, -2.6], [0.6, -2.6], [3.6, -2.6], [-2.0, 1.4], [1.8, 1.8]].forEach(([x, z]) => { add(new THREE.Mesh(new THREE.SphereGeometry(0.32, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), lampM), scene, [ox + x, 2.62, z], [Math.PI, 0, 0], null, false);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.78, 6), chrome), scene, [ox + x, 3.01, z], null, null, false); });
  // Pflanzen (sichtbar auf Kübeln)
  [[4.9, 3.9], [-4.9, -3.9], [4.9, -1.2]].forEach(([x, z]) => { add(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.5, 24), white), scene, [ox + x, 0.25, z]); add(new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.02, 24), phys({ color: '#5a3a22', roughness: 0.9 })), scene, [ox + x, 0.515, z], null, null, false);
    for (let k = 0; k < 7; k++) add(new THREE.Mesh(sphere(0.22 - k * 0.012, 16), phys({ color: '#3f9a33', roughness: 0.5, clearcoat: 0.3 })), scene, [ox + x + Math.cos(k * 2.3) * 0.14, 0.75 + k * 0.1, z + Math.sin(k * 2.3) * 0.14]); });
  // Licht
  const L1 = new THREE.RectAreaLight(old ? '#ffd9a8' : '#ffffff', old ? 1.6 : 1.5, 9, 6); L1.position.set(ox, 3.3, 0); L1.lookAt(ox, 0, 0); scene.add(L1);
  const sun = sunLight([ox - 14, 9, 4], old ? '#ffc98a' : '#fff0d8', old ? 2.4 : 2.8, 9, [ox, 0, 0], 40);
  const hemi = new THREE.HemisphereLight(old ? '#ffe9c8' : '#e2f4ff', old ? '#a08060' : '#9ab4c4', old ? 0.45 : 0.45); scene.add(hemi);
  const bar = new THREE.SpotLight(old ? '#ffcf8a' : '#e8fbff', 18, 9, 0.7, 0.6, 1.5); bar.position.set(ox + 0.6, 3.2, -1.2); bar.target.position.set(ox + 0.6, 1.0, -3.2); scene.add(bar, bar.target);
  locLights(-100, 100, [L1, sun, hemi, bar]);
  bubbles(old ? 6 : 14, [ox - 4.5, ox + 4.5, 0.4, 3.0, -3.6, 3.6], 0.04, 0.12);
  // Gäste
  if (people) {
    R.guests = [drinker(0, ox - 2.85, 0.3, 0.6), drinker(2, ox - 2.25, 0.95, -2.5), drinker(4, ox - 4.2, -1.3, 1.4), drinker(5, ox + 2.3, 1.7, -2.6),
      drinker(3, ox - 1.45, 1.85, 0.6), drinker(6, ox + 3.95, -0.75, -2.4), drinker(1, ox - 2.2, BAR_Z + 1.2, Math.PI, 1.7), drinker(7, ox + 1.6, BAR_Z + 1.3, Math.PI + 0.3, 1.8)];
  }
  return R;
}

// ---------- WERKHALLE (30 × 16 m, 8 m hoch) mit Salzregen-Anlage, Förderband, Startpult ----------
const DRUM = V(HX, 1.25, 0);
async function halle({ warehouse = false } = {}) {
  const ox = HX, R = {};
  const fl = tileTex('#cfd5d6', 'rgba(110,118,120,0.55)', 128); fl.repeat.set(80 / 6, 18 / 6);
  add(new THREE.Mesh(new THREE.PlaneGeometry(80, 18), phys({ map: fl, roughness: 0.55, clearcoat: 0.4 })), scene, [ox + 26, 0, 0], [-Math.PI / 2, 0, 0], null, false);
  slab(ox - 12, ox + 64, 3.6, 3.75, 2, phys({ color: '#ffd23a', roughness: 0.5 })); slab(ox - 12, ox + 64, -3.75, -3.6, 2, phys({ color: '#ffd23a', roughness: 0.5 }));
  const wallM = phys({ color: '#eef4f7', roughness: 0.7 });
  add(new THREE.Mesh(new THREE.PlaneGeometry(80, 9), wallM), scene, [ox + 26, 4.5, -9], null, null, false);
  windowWallX(ox - 14, -9, 9, 9, 3.2, 6.6, wallM, -1);
  add(new THREE.Mesh(new THREE.PlaneGeometry(80, 9), wallM), scene, [ox + 26, 4.5, 9], [0, Math.PI, 0], null, false);
  add(new THREE.Mesh(new THREE.PlaneGeometry(18, 9), wallM), scene, [ox + 66, 4.5, 0], [0, -Math.PI / 2, 0], null, false);
  add(new THREE.Mesh(new THREE.PlaneGeometry(80, 18), phys({ color: '#f4f8fa', roughness: 0.8 })), scene, [ox + 26, 9, 0], [Math.PI / 2, 0, 0], null, false);
  for (let x = ox - 10; x < ox + 64; x += 6) { add(new THREE.Mesh(new THREE.BoxGeometry(0.35, 9, 0.35), white), scene, [x, 4.5, -8.6]); add(new THREE.Mesh(new THREE.BoxGeometry(0.35, 9, 0.35), white), scene, [x, 4.5, 8.6]);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.5, 17), white), scene, [x, 8.7, 0]); add(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 14), glowMat('#ffffff', 1.25)), scene, [x + 3, 8.97, 0], null, null, false); }
  for (let x = ox - 10; x < ox + 64; x += 12) add(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.5, 0.06), aqua), scene, [x, 2.0, -8.4]);
  await bdPlane(ox - 60, 8, 0, 110, Math.PI / 2);
  // Salzregen-Anlage: Gehäuse mit Lochplatte, Trommel mit Gläsern, Auffangwanne
  const st = new THREE.Group(); st.position.set(ox, 0, 0); scene.add(st);
  add(new THREE.Mesh(rbox(3.0, 0.7, 1.6, 0.08), phys({ color: '#f7fbff', roughness: 0.15, clearcoat: 1 })), st, [0, 2.75, 0]);
  add(new THREE.Mesh(rbox(3.04, 0.12, 1.64, 0.04), aqua), st, [0, 3.06, 0]);
  const holes = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#3a2a20'; g.fillRect(0, 0, w, h); for (let x = 12; x < w; x += 22) for (let y = 12; y < h; y += 22) { const gr = g.createRadialGradient(x, y, 0, x, y, 7); gr.addColorStop(0, '#fff2b0'); gr.addColorStop(0.4, '#ffa020'); gr.addColorStop(1, 'rgba(255,90,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } });
  add(new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.4), new THREE.MeshBasicMaterial({ map: holes, toneMapped: false, color: new THREE.Color(1.6, 1.6, 1.6) })), st, [0, 2.385, 0], [Math.PI / 2, 0, 0], null, false);
  [[-1.42, -0.72], [1.42, -0.72], [-1.42, 0.72], [1.42, 0.72]].forEach(([x, z]) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 12), chrome), st, [x, 1.2, z]));
  add(new THREE.Mesh(rbox(3.0, 0.32, 1.5, 0.06), phys({ color: '#f7fbff', roughness: 0.15, clearcoat: 1 })), st, [0, 0.16, 0]);
  add(new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.2), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff9a2a').multiplyScalar(1.4), toneMapped: false })), st, [0, 0.335, 0], [-Math.PI / 2, 0, 0], null, false);
  const glowL = new THREE.PointLight('#ff9a3a', 6, 6, 1.6); glowL.position.set(ox, 1.6, 0.4); scene.add(glowL);
  // Trommel (Achse entlang x), Gläser radial (Öffnung nach außen)
  const drum = new THREE.Group(); drum.position.copy(DRUM); scene.add(drum);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.9, 12), chrome), drum, [0, 0, 0], [0, 0, Math.PI / 2]);
  [-1.2, 1.2].forEach((x) => add(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 10, 48), chrome), drum, [x, 0, 0], [0, Math.PI / 2, 0]));
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; add(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 2.4, 8), chrome), drum, [0, Math.cos(a) * 0.42, Math.sin(a) * 0.42], [0, 0, Math.PI / 2]); }
  R.drumGlasses = [];
  for (let r = 0; r < 4; r++) for (let k = 0; k < 8; k++) { const a = (k + r * 0.5) / 8 * Math.PI * 2; const g = makeGlass(); g.position.set(-0.9 + r * 0.6, Math.cos(a) * 0.2, Math.sin(a) * 0.2); g.rotation.x = a; drum.add(g); R.drumGlasses.push(g); }
  R.drum = drum;
  // Salztropfen
  const nDrop = 420; const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb040').multiplyScalar(2.2), toneMapped: false }), nDrop);
  const dS = Array.from({ length: nDrop }, () => [(rnd() - 0.5) * 2.6, (rnd() - 0.5) * 1.2, rnd() * 3, 0.004 + rnd() * 0.004]); drops.frustumCulled = false; scene.add(drops);
  const Md = new THREE.Matrix4(); R.rain = (t, on = 1) => { drops.visible = on > 0; if (!on) return; dS.forEach(([x, z, ph, s], i) => { const range = 2.0; let y = 2.38 - ((t * 2.6 + ph) % range);
      // Tropfen hinter der Trommel verschwinden lassen, wenn sie die Gläser treffen
      const dy = y - DRUM.y, dz = z; if (dy * dy + dz * dz < 0.42 * 0.42 && Math.abs(x) < 1.2 && rnd() < 0.0) y = -5; const k = Math.min(1, on * 1.4); Md.makeScale(s * k, s * 4.5 * k, s * k); Md.setPosition(ox + x, y, z); drops.setMatrixAt(i, Md); }); drops.instanceMatrix.needsUpdate = true; };
  // Förderband (z = 4.6) mit Tunnel-Station und Gläsern
  const belt = new THREE.Group(); belt.position.set(0, 0, 5.2); scene.add(belt);
  const beltT = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#3d454c'; g.fillRect(0, 0, w, h); g.fillStyle = '#4c555d'; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 8, h); }); beltT.wrapS = THREE.RepeatWrapping; beltT.repeat.set(30, 1);
  add(new THREE.Mesh(new THREE.BoxGeometry(26, 0.12, 0.7), phys({ color: '#e8eef2', roughness: 0.3, clearcoat: 0.6 })), belt, [ox + 4, 0.84, 0]);
  const beltTop = add(new THREE.Mesh(new THREE.PlaneGeometry(26, 0.6), phys({ map: beltT, roughness: 0.6 })), belt, [ox + 4, 0.922, 0], [-Math.PI / 2, 0, 0], null, false);
  for (let x = -8; x <= 16; x += 2) { add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), chrome), belt, [ox + x, 0.39, 0.3]); add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), chrome), belt, [ox + x, 0.39, -0.3]); }
  const tun = new THREE.Group(); tun.position.set(ox + 6, 0, 0); belt.add(tun);
  add(new THREE.Mesh(rbox(2.6, 1.2, 0.08, 0.04), phys({ color: '#f7fbff', roughness: 0.15, clearcoat: 1 })), tun, [0, 1.5, 0.5]); add(new THREE.Mesh(rbox(2.6, 1.2, 0.08, 0.04), phys({ color: '#f7fbff', roughness: 0.15, clearcoat: 1 })), tun, [0, 1.5, -0.5]);
  add(new THREE.Mesh(rbox(2.6, 0.1, 1.1, 0.04), aqua), tun, [0, 2.15, 0]);
  const tunGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff9a2a').multiplyScalar(1.5), toneMapped: false });
  add(new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.9), tunGlow), tun, [0, 2.07, 0], [Math.PI / 2, 0, 0], null, false);
  const sign = signTex(['Verfestigung'], { w: 1024, h: 200, bg: '#ffffff', fg: '#1a6fc0', font: 120 }); add(new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.39), new THREE.MeshBasicMaterial({ map: sign })), tun, [0, 1.6, 0.565], null, null, false);
  const nB = 70; const bIM = new THREE.InstancedMesh(glassGeo, sfGlass, nB); bIM.renderOrder = 3; bIM.frustumCulled = false; scene.add(bIM); const Mb = new THREE.Matrix4();
  R.belt = (t, speed = 0.6) => { const off = R._bo = (R._bo0 ?? 0) + 0; let c = 0; for (let i = 0; i < nB; i++) { const x = -8.8 + ((i * 0.36 + R.beltPos(t)) % 25.2); Mb.makeTranslation(ox + x, 0.926, 5.2 + ((i % 2) ? 0.1 : -0.1)); bIM.setMatrixAt(c++, Mb); }
    bIM.instanceMatrix.needsUpdate = true; beltT.offset.x = -R.beltPos(t) / 26 * 30 / 1; };
  R.beltPos = (t) => t * 0.6; R.tunGlow = tunGlow;
  // Startpult mit großem grünem Knopf
  const desk = new THREE.Group(); desk.position.set(ox - 3.4, 0, 2.6); desk.rotation.y = 0.5; scene.add(desk);
  add(new THREE.Mesh(rbox(1.2, 1.0, 0.7, 0.06), phys({ color: '#f7fbff', roughness: 0.15, clearcoat: 1 })), desk, [0, 0.5, 0]);
  add(new THREE.Mesh(rbox(1.22, 0.06, 0.8, 0.03), aqua), desk, [0, 1.02, 0.02], [-0.25, 0, 0]);
  R.button = add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), phys({ color: '#5fd13a', roughness: 0.1, clearcoat: 1, emissive: '#2a8a10', emissiveIntensity: 0.4 })), desk, [0.15, 1.07, 0.04], [-0.25, 0, 0]);
  [-0.3, -0.12].forEach((x, i) => add(new THREE.Mesh(sphere(0.03, 12), glowMat(i ? '#ffd23a' : '#7ff4ff', 1.8)), desk, [x, 1.075, 0.0], null, null, false));
  // Prüftisch (Rüstungs-Test) mit Stahlkante
  const tt = new THREE.Group(); tt.position.set(ox + 4, 0, -2.4); scene.add(tt);
  add(new THREE.Mesh(rbox(1.6, 0.06, 0.9, 0.02), phys({ color: '#ffffff', roughness: 0.12, clearcoat: 1 })), tt, [0, 0.97, 0]);
  [[-0.72, -0.38], [0.72, -0.38], [-0.72, 0.38], [0.72, 0.38]].forEach(([x, z]) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.94, 10), chrome), tt, [x, 0.47, z]));
  add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.18), phys({ color: '#9aa6b0', metalness: 0.9, roughness: 0.25 })), tt, [0.1, 1.062, 0]);
  R.testTop = ox + 4.1;
  // Licht
  const L1 = new THREE.RectAreaLight('#ffffff', 2.4, 40, 14); L1.position.set(ox + 18, 8.9, 0); L1.lookAt(ox + 18, 0, 0); scene.add(L1);
  const sun = sunLight([ox - 30, 18, 6], '#fff0d8', 2.4, 16, [ox, 0, 0], 70); const hemi = new THREE.HemisphereLight('#f2fbff', '#b0bcc0', 0.6); scene.add(hemi);
  locLights(200, 330, [L1, sun, hemi, glowL]);
  bubbles(10, [ox - 6, ox + 10, 0.8, 5, -6, 6], 0.06, 0.16);
  if (warehouse) Object.assign(R, lager());
  return R;
}
// ---------- LAGER (x 330…360): Regale mit Kisten, Glas-Türme, 1× vs 15× ----------
function lager() {
  const ox = LX, R = {};
  const rackM = phys({ color: '#3fa0e0', roughness: 0.3, clearcoat: 0.6 }); const beamM = phys({ color: '#ff8a3a', roughness: 0.3, clearcoat: 0.6 });
  R.crates = [];
  [-6.5, 6.5].forEach((z) => { for (let i = 0; i < 4; i++) { const x = ox - 6 + i * 3.4;
    [[-1.6, -0.55], [1.6, -0.55], [-1.6, 0.55], [1.6, 0.55]].forEach(([a, b]) => add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 5.2, 0.1), rackM), scene, [x + a, 2.6, z + b]));
    [0.9, 2.2, 3.5, 4.8].forEach((y) => { add(new THREE.Mesh(new THREE.BoxGeometry(3.22, 0.1, 1.16), beamM), scene, [x, y, z]);
      for (let k = 0; k < 3; k++) R.crates.push(add(new THREE.Mesh(rbox(0.95, 0.5, 0.9, 0.04), crateMat), scene, [x - 1.05 + k * 1.05, y + 0.302, z])); }); } });
  // Glas-Türme (wachsen): Säulen ineinander gestapelter Gläser
  const nT = 48, per = 40; const tIM = new THREE.InstancedMesh(glassGeo, sfGlass, nT * per); tIM.renderOrder = 3; tIM.frustumCulled = false; scene.add(tIM);
  const towers = []; for (let i = 0; i < nT; i++) towers.push([ox - 5 + (i % 12) * 0.95, -2.6 + Math.floor(i / 12) * 1.4 + ((i % 2) * 0.3), 18 + (i * 7) % 22]);
  const Mt = new THREE.Matrix4(); R.towers = (k) => { let c = 0; towers.forEach(([x, z, n]) => { const m = Math.round(n * k); for (let s = 0; s < m; s++) { Mt.makeTranslation(x, 0.003 + s * 0.031, z); tIM.setMatrixAt(c++, Mt); } }); tIM.count = c; tIM.instanceMatrix.needsUpdate = true; };
  R.towers(1);
  // Podest 1× vs 15×
  const pd = new THREE.Group(); pd.position.set(ox + 7.5, 0, 3.1); scene.add(pd);
  add(new THREE.Mesh(rbox(1.4, 0.9, 0.8, 0.06), white), pd, [0, 0.45, 0]); add(new THREE.Mesh(rbox(1.42, 0.05, 0.82, 0.02), aqua), pd, [0, 0.925, 0]);
  const one = makeGlass(); one.position.set(-0.35, 0.953, 0); pd.add(one);
  const stack15 = []; for (let s = 0; s < 15; s++) { const g = makeGlass(); g.position.set(0.32, 0.953 + s * 0.031, 0); pd.add(g); stack15.push(g); }
  R.stack15 = stack15; R.podium = V(ox + 7.5, 0.95, 3.1);
  // Staub (im Bruch)
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 900 }, (_, i) => i % 3 === 0 ? ox - 8 + rnd() * 20 : i % 3 === 1 ? 0.3 + rnd() * 5 : -7 + rnd() * 14), 3)),
    new THREE.PointsMaterial({ color: '#ffffff', size: 0.025, transparent: true, opacity: 0.55, depthWrite: false })); scene.add(dust); R.dust = dust; dust.visible = false;
  const L2 = new THREE.RectAreaLight('#ffffff', 2.0, 24, 14); L2.position.set(ox + 2, 8.9, 0); L2.lookAt(ox + 2, 0, 0); scene.add(L2);
  const sun2 = sunLight([ox - 20, 18, 8], '#fff0d8', 2.0, 16, [ox, 0, 0], 70); const hemi2 = new THREE.HemisphereLight('#f2fbff', '#b0bcc0', 0.6); scene.add(hemi2);
  locLights(330, 400, [L2, sun2, hemi2]);
  return R;
}

// ---------- IONEN-NAHANSICHT: Querschnitt durch die Glaswand, oben Salzschmelze ----------
function ionen({ phone = false } = {}) {
  const ox = IX, R = {};
  const bg = new THREE.Mesh(new THREE.SphereGeometry(30, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `varying vec3 d; void main(){ vec3 a = vec3(0.04,0.33,0.75), b = vec3(0.55,0.88,1.0); vec3 c = mix(b, a, smoothstep(-0.3, 0.8, d.y)); gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); bg.position.set(ox, 0, 0); scene.add(bg);
  // Glas-Netz: kleine graublaue Kugeln (Silizium/Sauerstoff) mit Stäbchen
  const lat = []; for (let i = -7; i <= 7; i++) for (let j = 0; j < 6; j++) for (let k = -2; k <= 2; k++) lat.push([ox + i * 0.42 + ((j % 2) * 0.21), -j * 0.42 - 0.3, k * 0.42 + ((j % 2) * 0.21)]);
  const nIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 20, 12), phys({ color: phone ? '#cfe6f2' : '#d6eef8', roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.85 }), lat.length); const M = new THREE.Matrix4();
  lat.forEach((p, i) => { M.makeTranslation(...p); nIM.setMatrixAt(i, M); }); nIM.instanceMatrix.needsUpdate = true; scene.add(nIM);
  const rods = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 6), phys({ color: '#b8dcee', roughness: 0.2, transparent: true, opacity: 0.6 }), lat.length * 2); let rc = 0; const q = new THREE.Quaternion();
  lat.forEach(([x, y, z]) => { M.compose(V(x + 0.21, y, z), q.setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), V(1, 1, 1)); rods.setMatrixAt(rc++, M); M.compose(V(x, y - 0.21, z), new THREE.Quaternion(), V(1, 1, 1)); rods.setMatrixAt(rc++, M); });
  rods.count = rc; rods.instanceMatrix.needsUpdate = true; scene.add(rods);
  // Glasoberfläche (halbtransparente Scheibe) – Ober­kante bei y = 0
  add(new THREE.Mesh(new THREE.BoxGeometry(7.0, 2.6, 2.4), phys({ color: '#bfeaff', roughness: 0.02, transparent: true, opacity: 0.12, depthWrite: false, clearcoat: 1 })), scene, [ox, -1.32, 0], null, null, false);
  // Salzschmelze oben (glühend) – nur bei der Tasse
  const melt = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.9, 2.4), new THREE.MeshPhysicalMaterial({ color: '#ffb050', emissive: '#ff8a20', emissiveIntensity: 0.6, transparent: true, opacity: 0.1, roughness: 0.2, depthWrite: false }));
  melt.position.set(ox, 0.47, 0); scene.add(melt); melt.visible = !phone; R.melt = melt;
  const mTop = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 2.4), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb040').multiplyScalar(1.3), transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false, side: THREE.DoubleSide }));
  mTop.rotation.x = -Math.PI / 2; mTop.position.set(ox, 0.945, 0); scene.add(mTop); mTop.visible = !phone;
  // Ionen in den oberen beiden Schichten: Natrium (klein blau) → raus, Kalium (groß grün) → rein
  const slots = []; for (let i = -6; i <= 6; i++) for (let j = 0; j < 2; j++) for (let k = -2; k <= 1; k++) slots.push(V(ox + i * 0.42 + 0.21, -j * 0.42 - 0.3 + 0.21, k * 0.42 + 0.21));
  const na = new THREE.InstancedMesh(new THREE.SphereGeometry(0.125, 20, 12), phys({ color: '#2a6cff', roughness: 0.1, clearcoat: 1, emissive: '#1a50d0', emissiveIntensity: 0.45 }), slots.length);
  const ka = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 24, 14), phys({ color: '#4be03a', roughness: 0.1, clearcoat: 1, emissive: '#2a9a10', emissiveIntensity: 0.4 }), slots.length);
  na.frustumCulled = ka.frustumCulled = false; scene.add(na, ka); const seeds = slots.map(() => [rnd(), rnd() * 6.28, rnd()]);
  // out: 0..1 Natrium raus, inn: 0..1 Kalium rein, squeeze: 0..1 Drängeln
  R.slotPos = (i) => slots[i].clone();
  R.at = (t, out, inn, squeeze) => { slots.forEach((p, i) => { const [d, a, e] = seeds[i]; const o = cl(out * 1.6 - d * 0.6); const ii = cl(inn * 1.6 - e * 0.6);
      const up = o * o * 1.8; M.makeTranslation(p.x + Math.cos(a) * o * 0.4, p.y + up, p.z + Math.sin(a) * o * 0.3); if (o >= 1) M.makeScale(0, 0, 0); na.setMatrixAt(i, M);
      const s = ii < 0.02 ? 0 : 1 + squeeze * 0.12 * Math.sin(t * 14 + i); const yk = p.y + (1 - ii) * (1 - ii) * 1.9;
      M.compose(V(p.x + Math.cos(a + 1) * (1 - ii) * 0.3, yk, p.z), new THREE.Quaternion(), V(s, s * (1 - squeeze * 0.08), s)); ka.setMatrixAt(i, M); });
    na.instanceMatrix.needsUpdate = true; ka.instanceMatrix.needsUpdate = true; };
  // Druck-Pfeile (Rüstung) + leuchtende Schicht
  const shell = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.9, 2.35), new THREE.MeshBasicMaterial({ color: new THREE.Color('#7fffb0'), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  shell.position.set(ox, -0.5, 0); scene.add(shell); R.shell = shell.material;
  const L = new THREE.DirectionalLight('#ffffff', 2.2); L.position.set(ox + 3, 6, 5); L.target.position.set(ox, -1, 0); scene.add(L, L.target);
  const hemi = new THREE.HemisphereLight('#eaf8ff', '#6a8aa0', 0.9); scene.add(hemi); locLights(-1000, -100, [L, hemi]);
  return R;
}

// ---------- MESSE (Westen): graue Halle, Stand mit Glas-Wand ----------
async function messe() {
  const ox = MX, R = {};
  const carpet = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8aa0b6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 110 + rnd() * 60; g.fillStyle = `rgba(${v},${v + 15},${v + 30},0.35)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }); carpet.wrapS = carpet.wrapT = THREE.RepeatWrapping; carpet.repeat.set(12, 8);
  add(new THREE.Mesh(new THREE.PlaneGeometry(40, 26), phys({ map: carpet, roughness: 0.95 })), scene, [ox, 0, 0], [-Math.PI / 2, 0, 0], null, false);
  const wallM = phys({ color: '#e9eef2', roughness: 0.8 });
  add(new THREE.Mesh(new THREE.PlaneGeometry(40, 10), wallM), scene, [ox, 5, -13], null, null, false); add(new THREE.Mesh(new THREE.PlaneGeometry(40, 10), wallM), scene, [ox, 5, 13], [0, Math.PI, 0], null, false);
  add(new THREE.Mesh(new THREE.PlaneGeometry(26, 10), wallM), scene, [ox - 20, 5, 0], [0, Math.PI / 2, 0], null, false); add(new THREE.Mesh(new THREE.PlaneGeometry(26, 10), wallM), scene, [ox + 20, 5, 0], [0, -Math.PI / 2, 0], null, false);
  add(new THREE.Mesh(new THREE.PlaneGeometry(40, 26), phys({ color: '#f2f5f7', roughness: 0.85 })), scene, [ox, 10, 0], [Math.PI / 2, 0, 0], null, false);
  for (let x = ox - 18; x <= ox + 18; x += 4) add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 26), chrome), scene, [x, 8.5, 0]);
  for (let x = ox - 16; x <= ox + 16; x += 8) add(new THREE.Mesh(new THREE.BoxGeometry(5, 0.05, 1.2), glowMat('#ffffff', 1.2)), scene, [x, 9.95, 0], null, null, false);
  // Nachbarstände (Wände + Schilder)
  const booth = (x, z, rot, col, txt) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = rot; scene.add(b);
    add(new THREE.Mesh(new THREE.BoxGeometry(5, 2.8, 0.1), phys({ color: '#ffffff', roughness: 0.4 })), b, [0, 1.4, -1.5]); add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.8, 3), phys({ color: '#ffffff', roughness: 0.4 })), b, [-2.5, 1.4, 0]);
    add(new THREE.Mesh(new THREE.BoxGeometry(5, 0.6, 0.12), phys({ color: col, roughness: 0.3 })), b, [0, 3.1, -1.5]);
    add(new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.43), new THREE.MeshBasicMaterial({ map: signTex([txt], { w: 1024, h: 120, bg: col, fg: '#ffffff', font: 90 }) })), b, [0, 3.1, -1.405], null, null, false);
    add(new THREE.Mesh(rbox(1.6, 1.0, 0.6, 0.04), white), b, [0.6, 0.5, 0.2]); return b; };
  booth(ox - 9, -8, 0, '#5a6b7c', 'Haushaltswaren'); booth(ox + 9, -8, 0, '#6b5a7c', 'Porzellan'); booth(ox - 12, 6, Math.PI / 2, '#5a7c6b', 'Besteck'); booth(ox + 13, 6, -Math.PI / 2, '#7c6b5a', 'Kunststoff');
  // Superfest-Stand
  const st = new THREE.Group(); st.position.set(ox, 0, -3); scene.add(st);
  add(new THREE.Mesh(new THREE.BoxGeometry(6, 3, 0.12), phys({ color: '#ffffff', roughness: 0.3 })), st, [0, 1.5, -1.8]);
  add(new THREE.Mesh(new THREE.BoxGeometry(6.06, 0.7, 0.18), aqua), st, [0, 3.3, -1.8]);
  add(new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.52), new THREE.MeshBasicMaterial({ map: signTex(['superfest'], { w: 1024, h: 120, bg: '#27b9e8', fg: '#ffffff', font: 96 }) })), st, [0, 3.3, -1.685], null, null, false);
  add(new THREE.Mesh(rbox(3.2, 0.9, 0.7, 0.04), white), st, [0, 0.45, 0.2]); add(new THREE.Mesh(rbox(3.22, 0.04, 0.72, 0.015), aqua), st, [0, 0.92, 0.2]);
  // Glas-Wand auf dem Tresen: 16 × 9 Gläser, baut sich reihenweise auf
  const nx = 16, ny = 9; const wIM = new THREE.InstancedMesh(glassGeo, sfGlass, nx * ny); wIM.renderOrder = 3; wIM.frustumCulled = false; scene.add(wIM); const M = new THREE.Matrix4();
  R.wall = (k) => { let c = 0; const n = Math.round(nx * ny * k); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (c >= n) break; const flip = j % 2 === 1;
      M.makeRotationX(flip ? Math.PI : 0); M.setPosition(ox - (nx - 1) * 0.0395 + i * 0.079, 0.943 + j * 0.158 + (flip ? GH : 0), -3 + 0.2); wIM.setMatrixAt(c++, M); } wIM.count = c; wIM.instanceMatrix.needsUpdate = true; };
  R.wall(0);
  const L1 = new THREE.RectAreaLight('#f4f8ff', 2.0, 30, 20); L1.position.set(ox, 9.9, 0); L1.lookAt(ox, 0, 0); scene.add(L1);
  const sun = sunLight([ox - 10, 20, 12], '#ffffff', 1.6, 18, [ox, 0, 0], 60); const hemi = new THREE.HemisphereLight('#eef4f8', '#9aa6b0', 0.6); scene.add(hemi);
  const spot = new THREE.SpotLight('#ffffff', 24, 12, 0.5, 0.6, 1.4); spot.position.set(ox, 6, 2); spot.target.position.set(ox, 1.2, -3); scene.add(spot, spot.target);
  locLights(600, 800, [L1, sun, hemi, spot]);
  return R;
}

// ---------- AUSSEN (Lausitz): Felder, Kiefernwald, Straße, Glaswerk mit Schornstein, Baum mit Ast ----------
function aussen() {
  const ox = EX, R = {};
  farmland(2400, ox);
  lawn(ox - 120, ox + 120, -120, 120, 1, '#5fae3a');
  road(ox - 6, -400, ox - 6, 400, 8, 3);
  CLEAR.push([ox - 6, -400, ox - 6, 400]);
  // Werksgelände (Pflaster) + Hallen mit Sägezahndach
  paving(ox + 4, ox + 70, -40, 20, 4, '#d6dad6', 4);
  CLEAR.push([ox + 0, -46, ox + 74, -46], [ox, 26, ox + 74, 26], [ox + 74, -46, ox + 74, 26]);
  const hallM = phys({ color: '#f4f7f9', roughness: 0.5 }); const winB = phys({ color: '#2a8fd8', roughness: 0.05, metalness: 0.3, clearcoat: 1 });
  const hall = (x, z, w, d) => { add(new THREE.Mesh(new THREE.BoxGeometry(w, 9, d), hallM), scene, [x, 4.5, z]); add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 1.4, d + 0.04), winB), scene, [x, 6.2, z]);
    for (let k = 0; k < Math.floor(w / 6); k++) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(6, 0); sh.lineTo(6, 2.6); sh.lineTo(0, 0); const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(-3, 0, -d / 2);
      add(new THREE.Mesh(g, hallM), scene, [x - w / 2 + 3 + k * 6, 9, z]); add(new THREE.Mesh(new THREE.PlaneGeometry(d, 2.45), winB), scene, [x - w / 2 + 6 + k * 6 + 0.025, 10.25, z], [0, Math.PI / 2, 0], null, false); } };
  hall(ox + 30, -14, 36, 24); hall(ox + 58.5, -20, 18, 18);
  // Schornstein rot-weiß
  for (let i = 0; i < 8; i++) add(new THREE.Mesh(new THREE.CylinderGeometry(1.1 - i * 0.06, 1.16 - i * 0.06, 5, 24), phys({ color: i % 2 ? '#ffffff' : '#e8463a', roughness: 0.4, clearcoat: 0.4 })), scene, [ox + 54, 2.5 + i * 5, 3]);
  add(new THREE.Mesh(new THREE.BoxGeometry(18, 2.2, 0.3), white), scene, [ox + 30, 3.0, -1.85]);
  add(new THREE.Mesh(new THREE.PlaneGeometry(16, 1.6), new THREE.MeshBasicMaterial({ map: signTex(['Glaswerk Schwepnitz'], { w: 1024, h: 110, bg: '#ffffff', fg: '#1a6fc0', font: 82 }) })), scene, [ox + 30, 3.0, -1.67], null, null, false);
  // Rauch / Dampfwolken aus dem Schornstein
  const puffT = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  const puffs = []; for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, transparent: true, depthWrite: false, opacity: 0.8 })); scene.add(s); puffs.push(s); }
  ANIM.push((t) => puffs.forEach((s, i) => { const u = ((t * 0.12 + i / 10) % 1); s.position.set(ox + 54 + u * 14, 42 + u * 16, 3 - u * 4); s.scale.setScalar(4 + u * 12); s.material.opacity = 0.75 * (1 - u); }));
  // Parkplatz mit Autos
  paving(ox + 4, ox + 22, 6, 18, 5, '#c9cdc9', 3);
  ['#3fb6ff', '#ffd23a', '#f4f4f4', '#ff8a3a', '#5fd13a', '#b07aff'].forEach((c, i) => carM(ox + 6 + i * 2.8, 12, 0, c));
  // Kiefernwald ringsum + Einzelbäume
  const pl = []; for (let i = 0; i < 2600; i++) { const a = rnd() * 6.28, r = 60 + rnd() * 420; const x = ox + Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.abs(x - (ox - 6)) < 9 || (x > ox - 2 && x < ox + 80 && z > -50 && z < 30) || Math.hypot(x - (ox - 26), z - 52) < 38 || fbm(x * 0.02, z * 0.02) < 0.42) continue; pl.push([x, z, 9 + rnd() * 8]); }
  pines(pl);
  // Laubbaum mit langem Ast (Säge-Gag) auf der Wiese
  const tr = new THREE.Group(); tr.position.set(ox - 30, 0, 40); scene.add(tr); const bark = phys({ color: '#7a5232', roughness: 0.85 });
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.65, 7.2, 12), bark), tr, [0, 3.6, 0]);
  const br = add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 4.2, 10), bark), tr, [2.0, 4.6, 0], [0, 0, Math.PI / 2 - 0.12]);
  const crownM = phys({ color: '#4f9e35', roughness: 0.55, clearcoat: 0.2, sheen: 0.4, sheenColor: new THREE.Color('#d8ffb0') });
  [[0, 8.7, 0, 2.8], [-1.6, 7.9, 0.8, 2.0], [1.3, 8.4, -0.7, 2.0], [0.4, 9.9, 0.4, 1.9], [-0.8, 7.7, -1.4, 1.8]].forEach(([x, y, z, r]) => add(new THREE.Mesh(sphere(r, 28), crownM), tr, [x, y, z]));
  R.tree = tr; R.branchTip = V(ox - 30 + 3.4, 4.85, 40);
  CLEAR.push([ox - 30, 40, ox - 18, 62], [ox - 30, 40, ox - 24, 50]);
  trees(Array.from({ length: 40 }, () => [ox - 60 + rnd() * 50, 20 + rnd() * 50, 6 + rnd() * 5, rnd() < 0.3 ? 1 : 0]).filter(([x, z]) => Math.hypot(x - (ox - 30), z - 40) > 9 && Math.hypot(x - (ox - 24.8), z - 54) > 10 && Math.hypot(x - (ox - 27.5), z - 45) > 8));
  grassTufts([[ox - 30, 40], [ox - 26, 46], [ox - 8, 60], [ox + 2, 58], [ox + 10, 48], [ox + 20, 42], [ox + 4, 68], [ox + 14, 62]], { n: 6000, r: 9, h: 0.22 });
  // Hecke am Werkszaun, Büsche und Laubbäume im Vordergrund
  for (let x = ox + 2; x < ox + 74; x += 3.2) hedge(x, 27.5, 3.0, 0, 1.2);
  const camLine = (x, z) => Math.abs(x - (ox - 2 + (74 - z) * 0.45)) < 12;
  trees(Array.from({ length: 40 }, (_, i) => [ox + 2 + rnd() * 66, 32 + rnd() * 40, 4 + rnd() * 5, rnd() < 0.55 ? 1 : 0]).filter(([x, z]) => !camLine(x, z)));
  flowers(ox + 12, 52, 4, 220); flowers(ox + 26, 40, 3, 160);
  flowers(ox - 26, 46, 5, 200);
  const sun = sunLight([ox - 60, 80, 70], '#fff2dc', 3.0, 90, [ox + 10, 0, 0], 260); const hemi = new THREE.HemisphereLight('#cfeaff', '#6a8a50', 0.75); scene.add(hemi);
  locLights(4000, 7000, [sun, hemi]);
  return R;
}

// =====================================================================
// SEGMENTE – Folge 5 Superfest
// =====================================================================
const W0 = SEG.start;
const slot = (k) => W0 + k * 1.5;
const icam = (pos, at, fov = 40, o = {}) => ({ pos, at, fov, near: 0.03, far: 120, ...o });
const ocam = (pos, at, fov = 44, o = {}) => ({ pos, at, fov, near: 0.3, far: 1500, ...o });
const mcam = (pos, at, fov = 40) => ({ pos, at, fov, near: 0.01, far: 60 });
const qz = new THREE.Quaternion(), qy = new THREE.Quaternion(), AX = V(0, 0, 1), AY = V(0, 1, 0), AXX = V(1, 0, 0);
// Glas fallen lassen: Zustand -> Glas-Objekt (dreht um z, rollt um eigene Achse, rollt in Richtung dir)
function applyDrop(g, st, base, { floorY = 0, roll = 0 } = {}) {
  qz.setFromAxisAngle(AX, st.rot); qy.setFromAxisAngle(AY, roll); g.quaternion.copy(qz).multiply(qy);
  g.position.set(base.x, floorY + st.y, base.z);
  // Ursprung des Glases ist die Bodenmitte -> um halbe Höhe entlang der gedrehten Achse zurückschieben
  const ax = V(0, 1, 0).applyQuaternion(g.quaternion); g.position.addScaledVector(ax, -GH / 2);
}
const tags = []; // HTML-Hinweise
function pill(txt, x, y, size = 40) { const d = document.createElement('div'); d.className = 'callout'; d.innerHTML = txt; d.style.cssText += `left:${x}px;top:${y}px;font-size:${size}px;`; OVL5.appendChild(d); d.style.opacity = 0;
  if (GREY) d.style.background = 'linear-gradient(180deg, rgba(200,208,218,.85) 0%, rgba(120,132,148,.82) 48%, rgba(90,102,118,.86) 52%, rgba(150,160,174,.84) 100%)';
  return (op, sc = 1) => { d.style.opacity = op; d.style.transform = `translate(-50%,-50%) scale(${sc})`; }; }

// ---------------- HOOK: Glas fällt in Zeitlupe, prallt auf, rollt aus – leere Kneipe ----------------
if (IS('hook')) {
  await kneipe({ people: false });
  const g = makeGlass(); scene.add(g); const base = V(KX + 0.2, 0, -2.2);
  // Zeitlupe: Simulationszeit läuft erst mit 0,3facher Geschwindigkeit, dann normal
  const sim = (t) => { const a = 2.3, b = 3.3; if (t < a) return t * 0.3; if (t < b) { const u = (t - a) / (b - a); return a * 0.3 + (t - a) * (0.3 + 0.7 * u / 2); } return a * 0.3 + (b - a) * 0.65 + (t - b); };
  const T0 = -0.05, H0 = 1.0; const tImp = Math.sqrt(2 * H0 / 9.81);
  let pos = { x: 0, z: 0 };
  ANIM.push((t) => { const s = sim(t); const st = dropState(s, T0, H0, { e: 0.45, spin: 3.5, T: 2.0 }); const tr = Math.max(0, s - T0 - tImp);
    const travel = 0.55 * (1 - Math.exp(-tr * 1.6)); pos = { x: base.x - 0.18 * Math.min(s - T0, tImp) / tImp, z: base.z + travel };
    applyDrop(g, st, V(pos.x, 0, pos.z), { roll: travel / GR }); });
  const gp = () => g.position;
  CAMS = [
    { f: (u, t) => { const p = gp(); return icam(V(p.x + 0.34, p.y + 0.06, p.z + 0.42), V(p.x, p.y, p.z), 38); } },          // Mitflug neben dem fallenden Glas
    { f: (u, t) => icam(lerpV(V(KX + 0.75, 0.07, -1.25), V(KX + 0.7, 0.08, -1.3), u), V(KX + 0.05, 0.12, -2.0), 40) },        // Bodenkamera: Aufprall, Glas springt
    { f: (u, t) => { const p = gp(); return icam(lerpV(V(p.x - 0.5, 0.18, p.z + 0.55), V(p.x - 0.4, 0.15, p.z + 0.45), u), V(p.x, 0.04, p.z), 36); } }, // Glas rollt aus
    { f: (u) => icam(lerpV(V(KX + 4.2, 1.75, 0.2), V(KX + 3.9, 1.7, 0.0), u), V(KX - 0.4, 0.7, -2.2), 50) },                      // leere Kneipe
  ];
}

// ---------------- VISION: volle Kneipe, Glas fällt vom Tresen und springt, Professor fängt; Vergleich; Bruchgeld ----------------
if (IS('vision')) {
  await kneipe({});
  // Glas auf dem Tresen, wird angestoßen, rutscht über die Kante und fällt
  const g = makeGlass({ beer: false }); scene.add(g);
  const tPush = wt('Glas') - 0.05, tFall = wt('fällt') - 0.02; const gx0 = KX - 0.25, gz0 = BAR_Z + 0.25, edgeZ = BAR_Z + 0.51;
  const prof = profSet(['look', 'cheer'], [KX - 0.95, 0, -1.35], 0.9, 0.92);
  const hand = new THREE.Vector3(); const handOf = () => { prof.look.updateMatrixWorld(true); prof.look.userData.ra.localToWorld(hand.set(0, -0.7, 0.05)); return hand; };
  const tCatch = wt('einfach') + 0.1;
  ANIM.push((t) => {
    prof.show(t < tCatch + 0.35 ? 'look' : 'cheer', t);
    if (t < tFall) { const u = sm(tPush, tFall, t); g.quaternion.identity(); g.position.set(gx0, BAR_Y + 0.002, gz0 + (edgeZ - gz0) * u); return; }
    const st = dropState(t, tFall, BAR_Y, { e: 0.5, spin: 1.5, T: 1.3, upright: false }); const tau = t - tFall;
    const p = V(gx0 - tau * 0.22, 0, edgeZ + 0.1 + tau * 0.48);
    if (t < tCatch) { applyDrop(g, st, p, { roll: tau * 8 }); }
    else { const u = sm(tCatch, tCatch + 0.3, t); const h = t > tCatch + 0.35 ? (() => { prof.cheer.updateMatrixWorld(true); return prof.cheer.userData.ra.localToWorld(V(0, -0.72, 0.05)); })() : handOf();
      const st0 = dropState(tCatch, tFall, BAR_Y, { e: 0.5, spin: 1.5, T: 1.3 }); const g0 = new THREE.Object3D(); applyDrop(g0, st0, V(gx0 - (tCatch - tFall) * 0.22, 0, edgeZ + 0.1 + (tCatch - tFall) * 0.48));
      g.position.lerpVectors(g0.position, h.clone().add(V(0, -0.02, 0)), u); g.quaternion.copy(g0.quaternion).slerp(new THREE.Quaternion(), u); }
  });
  // Gast an der Bar wippt (Anstoßen mit dem Ellbogen)
  const bump = R0 => 0;
  // Vergleich: normales Glas zerspringt, Superfest springt (am Fenster, Boden)
  const tCmp = slot(3) + 0.12; const cx = KX - 3.6, cz = -0.6, dx = 0.17;
  const thin = new THREE.Mesh(thinGeo, thinMat); thin.renderOrder = 3; scene.add(thin); const sh = shards(36);
  const sg = makeGlass(); scene.add(sg);
  const tImp = Math.sqrt(2 * 0.9 / 9.81);
  ANIM.push((t) => { const tau = t - tCmp; const y = tau < 0 ? 0.9 : Math.max(0, 0.9 - 4.905 * tau * tau);
    thin.visible = tau < tImp; thin.position.set(cx - dx, y + 0.003, cz); thin.rotation.z = Math.max(0, tau) * 1.2;
    sh.userData.at(t, tCmp + tImp, V(cx - dx, 0, cz));
    const st = dropState(t, tCmp, 0.9, { e: 0.55, spin: 0, T: 1, upright: true }); applyDrop(sg, { ...st, rot: Math.sin(Math.max(0, tau) * 9) * 0.15 * Math.exp(-Math.max(0, tau) * 2) }, V(cx + dx, 0, cz)); });
  const lN = pill('normales Glas', 300, 700, 40), lS = pill('Superfest', 790, 700, 40);
  // Bruchgeld-Zettel fliegt in den Mülleimer
  const binP = V(KX + 3.95, 0, -2.1);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.5, 28, 1, true), phys({ color: '#27b9e8', roughness: 0.12, clearcoat: 1, side: THREE.DoubleSide })), scene, [binP.x, 0.25, binP.z]);
  add(new THREE.Mesh(new THREE.CircleGeometry(0.17, 28), phys({ color: '#9aa6b0', metalness: 0.8, roughness: 0.3 })), scene, [binP.x, 0.02, binP.z], [-Math.PI / 2, 0, 0], null, false);
  const slip = add(new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.16), new THREE.MeshPhysicalMaterial({ map: signTex(['Bruchgeld', '- 2,40 M'], { w: 512, h: 256, bg: '#fffdf2', fg: '#c0392b', font: 92, sub: 60 }), roughness: 0.7, side: THREE.DoubleSide })), scene, [0, 0, 0], null, null, false);
  const tSlip = wt('Bruchgeld.') + 0.05; const s0 = V(KX + 3.3, BAR_Y + 0.012, BAR_Z + 0.25);
  ANIM.push((t) => { const u = sm(tSlip, tSlip + 0.55, t); const p = lerpV(s0, V(binP.x, 0.3, binP.z), u); p.y += Math.sin(u * Math.PI) * 0.35 * (u > 0 ? 1 : 0); slip.position.copy(p);
    slip.rotation.set(-Math.PI / 2 + u * 2.6, u * 4, u * 1.5); slip.visible = u < 0.98; });
  LABELS = (t, ci) => { const v = ci === 3 ? sm(slot(3) + 0.05, slot(3) + 0.3, t) : 0; lN(v, 0.7 + 0.3 * v); lS(v, 0.7 + 0.3 * v); };
  CAMS = [
    { f: (u) => icam(lerpV(V(KX + 2.95, 2.35, 4.3), V(KX + 2.55, 2.2, 3.8), ease(u)), V(KX - 2.4, 1.0, 0.6), 54) },                          // volle Aero-Kneipe
    { f: (u, t) => { const at = g.position.clone().add(V(0.04, 0.07, -0.02));
        const pos = t < tFall ? lerpV(V(KX + 0.05, 1.4, -2.15), V(KX + 0.02, 1.37, -2.2), u) : V(KX + 0.02, 1.37 - 0.35 * sm(tFall, tFall + 0.45, t), -2.2 + 0.25 * sm(tFall, tFall + 0.45, t)); return icam(pos, at, 38); } },                       // Glas rutscht über die Tresenkante
    { f: (u, t) => { const gp = g.position.clone(); const k = sm(tCatch - 0.2, tCatch + 0.25, t); const pp = V(KX - 0.95, 1.5, -1.35);
        return icam(lerpV(gp.clone().add(V(0.62, 0.16, 0.55)), V(KX + 0.7, 1.5, 0.55), k), lerpV(gp, V(KX - 0.85, 1.45, -1.4), k), 46); } },                             // springt weiter, Professor fängt
    { f: (u) => icam(lerpV(V(cx, 0.36, cz + 1.3), V(cx, 0.34, cz + 1.15), u), V(cx, 0.3, cz), 42) },                                        // Vergleich
    { f: (u) => icam(lerpV(V(KX + 2.45, 1.55, -0.35), V(KX + 2.55, 1.5, -0.45), u), V(KX + 3.65, 0.7, -2.3), 52) },                         // Bruchgeld in den Müll
  ];
}

// ---------------- TRICK: Salzregen-Anlage -> Ionen-Nahansicht -> Rüstungs-Test ----------------
if (IS('trick')) {
  const Hh = await halle({}); const Io = ionen({});
  ANIM.push((t) => { Hh.drum.rotation.x = t * 0.9; Hh.rain(t, 1); Hh.belt(t); });
  const tOut = wt('Natrium-Teilchen') - 0.1, tIn = wt('größere') - 0.1, tSq = wt('drängeln') - 0.1;
  ANIM.push((t) => { Io.at(t, sm(tOut + 0.45, tOut + 1.9, t), sm(tIn, tIn + 1.2, t), sm(tSq, tSq + 0.5, t)); Io.shell.opacity = 0.22 * sm(wt('spannen'), wt('spannen') + 0.5, t) * (0.8 + 0.2 * Math.sin(t * 8)); });
  // Rüstungs-Test: Glas fällt auf Stahlkante, Schimmer blitzt auf
  const ag = makeGlass({ armor: true }); scene.add(ag); const tD = slot(5) + 0.15; const top = 1.122;
  const spk = sparks(50, '#bfffd0');
  ANIM.push((t) => { const st = dropState(t, tD, 0.42, { e: 0.4, spin: 2, T: 0.9, upright: true }); applyDrop(ag, st, V(Hh.testTop, 0, -2.4), { floorY: top });
    const imp = tD + Math.sqrt(2 * 0.42 / 9.81); const fl = Math.exp(-Math.max(0, t - imp) * 4) * (t > imp ? 1 : 0); ag.userData.armor.value = 0.5 + 1.6 * fl + 0.25 * Math.sin(t * 6);
    spk.userData.at(t, V(Hh.testTop, top + 0.01, -2.4), t > imp && t < imp + 0.35, 0.3); });
  const iNa = 6 * 8 + 3, iK = 7 * 8 + 3; // vordere Plätze in der obersten Schicht
  const labNa = labels(camera, [{ text: 'Natrium', p: () => Io.slotPos(iNa).toArray(), lx: 330, ly: 640 }]); const labK = labels(camera, [{ text: 'Kalium', p: () => Io.slotPos(iK).toArray(), lx: 760, ly: 640 }]);
  LABELS = (t, ci) => { labNa.update(ci === 2, t - slot(2) - 0.1); labK.update(ci === 3, t - slot(3) - 0.35); };
  composerOpts = { cool: [-0.01, 0.0, 0.02], warm: [0.03, 0.015, -0.015] };
  CAMS = [
    { f: (u) => icam(lerpV(V(HX + 3.9, 2.3, 4.3), V(HX + 3.1, 2.0, 3.4), ease(u)), V(HX, 1.6, 0), 46) },                                  // Werkhalle: Salzregen-Anlage
    { f: (u) => icam(lerpV(V(HX + 1.0, 1.75, 1.35), V(HX + 0.85, 1.65, 1.15), u), V(HX + 0.25, 1.45, 0), 38) },                         // Salzregen auf die drehenden Gläser
    { f: (u) => mcam(lerpV(V(IX + 0.9, 0.35, 3.3), V(IX + 0.7, 0.2, 2.8), u), V(IX, -0.35, 0), 40) },                                     // Ionen: Natrium raus
    { f: (u) => mcam(lerpV(V(IX - 1.2, 0.9, 2.9), V(IX - 1.0, 0.7, 2.6), u), V(IX - 0.2, -0.2, 0), 40) },                                // Kalium rein
    { f: (u) => mcam(lerpV(V(IX + 0.6, 0.25, 3.2), V(IX + 0.45, 0.15, 2.7), u), V(IX, -0.45, 0), 42) },                                   // drängeln, Rüstung
    { f: (u) => icam(lerpV(V(HX + 4.75, 1.32, -1.75), V(HX + 4.65, 1.28, -1.85), u), V(HX + 4.1, 1.2, -2.4), 40) },                      // Rüstungs-Test
    { f: (u) => icam(lerpV(V(HX + 4.4, 1.22, -1.95), V(HX + 4.35, 1.2, -2.0), u), V(HX + 4.1, 1.2, -2.4), 34) },
  ];
}

// ---------------- LABOR 1977: Professor, Salzschmelze, Patent-Stempel ----------------
if (IS('labor')) {
  const L = await lab(); L.setCal(1977);
  const g = L.boardC.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1024, 640); g.font = 'bold 66px Nunito, sans-serif'; g.textAlign = 'center';
  g.fillStyle = '#1a6fc0'; g.fillText('Ionenaustausch', 512, 90);
  g.fillStyle = '#3f8cff'; g.beginPath(); g.arc(300, 300, 40, 0, 7); g.fill(); g.fillStyle = '#5fd13a'; g.beginPath(); g.arc(720, 300, 70, 0, 7); g.fill();
  g.fillStyle = '#333'; g.font = 'bold 60px Nunito, sans-serif'; g.fillText('Na', 300, 420); g.fillText('K', 720, 420); g.fillText('→', 512, 320); g.font = 'bold 44px Nunito, sans-serif'; g.fillText('klein  →  groß  =  Druck', 512, 540); L.boardT.needsUpdate = true;
  const m = L.monC.getContext('2d'); const gr = m.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, '#2b8fe8'); gr.addColorStop(1, '#7fd4ff'); m.fillStyle = gr; m.fillRect(0, 0, 1024, 640);
  m.strokeStyle = '#ffffff'; m.lineWidth = 10; m.beginPath(); m.moveTo(430, 120); m.lineTo(440, 330); m.lineTo(460, 345); m.lineTo(470, 520); m.lineTo(554, 520); m.lineTo(564, 345); m.lineTo(584, 330); m.lineTo(594, 120); m.stroke();
  m.fillStyle = '#ffffff'; m.font = 'bold 54px Nunito, sans-serif'; m.textAlign = 'center'; m.fillText('CV-Glas', 512, 600); L.monT.needsUpdate = true;
  // Kolben mit glühender Salzschmelze, Patent-Papier, Stempel
  const tb = L.tb;
  [[0.2, -0.2], [0.55, 0.15]].forEach(([x, z]) => { add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.22, 24), phys({ color: '#e8f8ff', transparent: true, opacity: 0.35, roughness: 0, depthWrite: false })), tb, [x, 1.103, z]);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.12, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff9a2a').multiplyScalar(1.5), toneMapped: false })), tb, [x, 1.075, z]); });
  const glowL = new THREE.PointLight('#ff9a3a', 3, 3, 1.6); glowL.position.set(0.6 + 0.4, 1.4, -1.2); scene.add(glowL);
  const paper = add(new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56), new THREE.MeshPhysicalMaterial({ map: signTex(['PATENT', 'Verfestigung von Glas', 'durch Ionenaustausch'], { w: 600, h: 800, bg: '#e9e4d4', fg: '#1a3a6a', font: 110, sub: 46 }), roughness: 0.9 })), tb, [-0.35, 1.006, 0.15], [-Math.PI / 2, 0, 0.1 + Math.PI], null, false);
  const stampDone = (() => { const t = canvasTex(256, 256, (c) => { c.strokeStyle = 'rgba(30,140,60,0.85)'; c.lineWidth = 14; c.beginPath(); c.arc(128, 128, 100, 0, 7); c.stroke(); c.fillStyle = 'rgba(30,140,60,0.85)'; c.font = 'bold 56px Nunito, sans-serif'; c.textAlign = 'center'; c.fillText('1977', 128, 148); });
    return add(new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.14), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })), tb, [-0.28, 1.026, 0.3], [-Math.PI / 2, 0, 0], null, false); })();
  const stamp = new THREE.Group(); tb.add(stamp); add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.05, 24), aeroGreen), stamp, [0, 0.025, 0]); add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.12, 12), woodM), stamp, [0, 0.11, 0]); add(new THREE.Mesh(sphere(0.045, 16), woodM), stamp, [0, 0.19, 0]);
  const tSt = wt('Team') + 0.15;
  ANIM.push((t) => { const d = t - tSt; const y = d < -0.4 ? 0.3 : d < 0 ? 0.3 - 0.29 * sm(-0.4, 0, d) : d < 0.25 ? 0.01 : 0.01 + 0.3 * sm(0.25, 0.6, d); stamp.position.set(-0.28, 1.03 + y, 0.3); stampDone.visible = d > 0.02; });
  const prof = profSet(['tinker', 'point', 'cheer'], [0.0, 0, -0.1], 0.35, 0.95);
  ANIM.push((t) => prof.show(t < slot(1) ? 'tinker' : t < wt('Patzig') ? 'point' : 'cheer', t));
  const spk = sparks(40); ANIM.push((t) => spk.userData.at(t, V(0.4, 1.12, -1.15), t < slot(1), 0.5));
  CAMS = [
    { f: (u) => icam(lerpV(V(3.4, 2.1, 3.6), V(2.9, 1.95, 3.0), ease(u)), V(0.2, 1.2, -1.0), 48) },                                     // Labor 1977
    { f: (u) => icam(lerpV(V(0.5, 1.75, -2.05), V(0.45, 1.7, -1.95), u), V(0.27, 1.0, -1.0), 42) },                                   // Patent + Stempel
    { f: (u) => icam(lerpV(V(1.9, 1.75, 2.6), V(1.6, 1.7, 2.3), u), V(0.1, 1.5, -0.2), 46) },                                        // Professor jubelt
  ];
}

// ---------------- WERK 1980: Startknopf -> Glaswerk außen -> Förderband ----------------
if (IS('werk')) {
  const Hh = await halle({}); aussen();
  const tS = wt('startet') + 0.1;
  Hh.beltPos = (t) => Math.max(0, t - tS) * 0.6 + 6;
  ANIM.push((t) => { const on = sm(tS, tS + 0.6, t); Hh.drum.rotation.x = Math.max(0, t - tS) * 0.9; Hh.rain(t, on); Hh.belt(t); Hh.button.material.emissiveIntensity = 0.4 + 2 * Math.exp(-Math.max(0, t - tS) * 3) * (t > tS ? 1 : 0); Hh.tunGlow.color.setScalar(0.2 + 1.3 * on).multiply(new THREE.Color('#ff9a2a')); });
  const prof = profSet(['point', 'cheer'], [HX - 3.75, 0, 3.35], 2.6, 0.92); ANIM.push((t) => prof.show(t < tS + 0.15 ? 'point' : 'cheer', t));
  CAMS = [
    { f: (u) => icam(lerpV(V(HX - 1.3, 2.3, -0.6), V(HX - 1.45, 2.25, -0.35), u), V(HX - 3.6, 1.3, 3.0), 48) },                                // Professor drückt Start
    { f: (u) => ocam(lerpV(V(EX - 4, 10, 78), V(EX - 1, 9.5, 70), ease(u)), V(EX + 34, 13, -6), 50) },                                     // Glaswerk Schwepnitz
    { f: (u) => icam(lerpV(V(HX + 2.0, 1.5, 6.9), V(HX + 2.3, 1.45, 6.7), u), V(HX + 4.6, 0.95, 5.2), 44) },                               // Förderband läuft
  ];
}

// ---------------- KNEIPEN: Lkw verteilt -> Kneipe prostet -> 100 Mio. -> 15× ----------------
if (IS('kneipen')) {
  const A = aussen(); const K = await kneipe({}); const Hh = await halle({ warehouse: true });
  const tr = truck(); ANIM.push((t) => { const z = -48 + (t - W0) * 13; tr.position.set(EX - 3.9, 0, z); tr.userData.wheels.forEach((w) => (w.rotation.x = z / 0.5)); });
  // Anstoßen
  const tC = wt('DDR') - 0.1; K.guests.forEach((d) => {});
  const clink = [drinker(0, KX - 2.85, 0.3, 0.6, 1.75, { lift: (t) => sm(tC, tC + 0.35, t) * (1 - sm(tC + 1.0, tC + 1.3, t)) }), drinker(2, KX - 2.25, 0.95, -2.5, 1.75, { lift: (t) => sm(tC, tC + 0.35, t) * (1 - sm(tC + 1.0, tC + 1.3, t)) })];
  K.guests[0].p.visible = K.guests[0].g.visible = K.guests[1].p.visible = K.guests[1].g.visible = false;
  // Zähler 0 -> 100 Mio., Türme wachsen
  const ctr = bigCounter(760); const t1 = wt('hundert') - 0.2, t2 = wt('Gläser,') + 0.2;
  ANIM.push((t) => { const k = sm(t1 - 0.6, t2, t); Hh.towers(0.08 + 0.92 * k); const n = Math.round(100 * k); ctr(`${n} Mio.`, t > t1 - 0.1 && t < slot(3) ? 1 : 0, pop(t, t1 - 0.1)); });
  // 15er-Stapel baut sich auf
  const tF = wt('fünfzehnmal') - 0.3;
  ANIM.push((t) => Hh.stack15.forEach((g, s) => { const d = t - (tF + s * 0.07); g.visible = s === 0 || d > 0; g.position.y = 0.953 + s * 0.031 + (d < 0.18 ? (0.18 - Math.max(0, d)) * 1.2 : 0); }));
  const l1 = pill('1×', 300, 860, 64), l15 = pill('15×', 790, 520, 74);
  LABELS = (t, ci) => { const v = ci >= 3 && ci <= 4 ? sm(tF + 0.9, tF + 1.2, t) : 0; l1(v, 0.6 + 0.4 * v); l15(v, 0.6 + 0.4 * v); };
  CAMS = [
    { f: (u) => ocam(lerpV(V(EX - 0.6, 1.3, 8), V(EX - 0.9, 1.4, 7), u), V(EX - 4.0, 1.8, -12), 46) },                                     // Lkw bringt Kisten
    { f: (u) => icam(lerpV(V(KX - 5.15, 2.15, 2.85), V(KX - 5.0, 2.1, 2.65), u), V(KX - 2.55, 1.15, 0.6), 44) },                          // Kneipe: Anstoßen
    { f: (u) => icam(lerpV(V(LX + 3.8, 2.7, 4.9), V(LX + 3.2, 2.5, 4.4), ease(u)), V(LX - 0.4, 0.45, -0.8), 52) },                          // Türme wachsen
    { f: (u) => icam(lerpV(V(LX + 7.5, 1.4, 5.65), V(LX + 7.5, 1.38, 5.45), u), V(LX + 7.5, 1.22, 3.1), 40) },                               // 1× vs 15×
    { f: (u) => icam(lerpV(V(LX + 8.9, 1.5, 5.4), V(LX + 8.75, 1.47, 5.25), u), V(LX + 7.5, 1.22, 3.1), 42) },
    { f: (u) => icam(lerpV(V(LX - 3.5, 2.3, 4.8), V(LX - 3.0, 2.2, 4.4), u), V(LX + 2, 1.0, -2), 52) },
  ];
}

// ---------------- BRUCH: Glas springt (grau) -> Lager staubt ein ----------------
if (IS('bruch')) {
  await kneipe({ people: false }); const Hh = await halle({ warehouse: true }); Hh.dust.visible = true;
  ANIM.push((t) => { Hh.dust.position.y = Math.sin(t * 0.3) * 0.2; Hh.dust.position.x = t * 0.05; });
  const g = makeGlass(); scene.add(g); const tD = W0 - 0.35;
  ANIM.push((t) => { const st = dropState(t, tD, 1.0, { e: 0.45, spin: 3.5, T: 1.6 }); const tau = Math.max(0, t - tD); applyDrop(g, st, V(KX + 0.2, 0, -2.0 + 0.3 * (1 - Math.exp(-tau))), { roll: tau * 3 }); });
  // Bestellbuch auf Pult
  const dk = new THREE.Group(); dk.position.set(LX + 5.5, 0, 3.6); scene.add(dk);
  add(new THREE.Mesh(rbox(1.2, 0.05, 0.7, 0.02), phys({ color: '#ffffff', roughness: 0.2, clearcoat: 1 })), dk, [0, 0.95, 0]); add(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.92, 0.6), white), dk, [0, 0.46, 0]);
  const book = signTex(['Bestellungen', ' '], { w: 800, h: 560, bg: '#fffef6', fg: '#1a3a6a', font: 70, sub: 40 });
  add(new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.32), new THREE.MeshPhysicalMaterial({ map: book, roughness: 0.8 })), dk, [0, 0.995, 0], [-Math.PI / 2, 0, 0.12], null, false);
  const ph = new THREE.Group(); ph.position.set(0.38, 0.976, -0.05); dk.add(ph); add(new THREE.Mesh(rbox(0.2, 0.06, 0.16, 0.02), phys({ color: '#e8463a', roughness: 0.3, clearcoat: 0.8 })), ph, [0, 0.03, 0]); add(new THREE.Mesh(capsule(0.025, 0.14), phys({ color: '#e8463a', roughness: 0.3, clearcoat: 0.8 })), ph, [0, 0.085, 0], [0, 0, Math.PI / 2]);
  CAMS = [
    { f: (u) => icam(lerpV(V(KX + 0.75, 0.08, -1.0), V(KX + 0.7, 0.09, -1.05), u), V(KX + 0.1, 0.12, -1.9), 40) },                          // Glas springt – Bild reißt
    { f: (u) => icam(lerpV(V(LX + 6.2, 1.55, 4.6), V(LX + 6.0, 1.5, 4.4), u), V(LX + 5.5, 0.95, 3.6), 42) },                               // leeres Bestellbuch
    { f: (u) => icam(lerpV(V(LX - 4.5, 2.2, 3.8), V(LX - 4.0, 2.1, 3.4), u), V(LX + 2, 2.0, -6.5), 52) },                                 // volle Regale verstauben
  ];
}

// ---------------- MESSE im Westen -> Ast absägen ----------------
if (IS('messe')) {
  const M = await messe(); const A = aussen();
  const tW0 = wt('stapelte') - 0.1, tW1 = wt('Wand') + 0.2; ANIM.push((t) => M.wall(sm(tW0, tW1, t)));
  const vert = person(5, MX + 2.0, -2.6, -0.7, 1.8);
  ANIM.push((t) => { vert.position.y = Math.abs(Math.sin(t * 5)) * 0.03; });
  // Besucher laufen vorbei
  [[0, -1, 1.2, 0], [2, 1, 1.1, 6], [3, -1, 1.3, 3], [6, 1, 1.0, 9], [7, -1, 1.25, 12], [1, 1, 1.15, 15]].forEach(([i, dir, v, ph], k) => {
    walker(i, dir > 0 ? [[MX - 18, 1.6 + k * 0.25], [MX + 18, 1.5 + k * 0.25]] : [[MX + 18, 2.4 + k * 0.2], [MX - 18, 2.3 + k * 0.2]], v, ph, 1.75); });
  const hd = person(4, MX + 0.6, 0.3, Math.PI, 1.8); const nein = pill('Nein danke!', 560, 700, 46); ANIM.push((t) => { const d = t - wt('winkten'); hd.rotation.y = Math.PI + (d > 0 && d < 1.2 ? Math.sin(d * 14) * 0.35 * (1 - d / 1.2) : 0); });
  const prof = profSet(['look', 'sad'], [MX - 2.6, 0, -1.6], 0.5, 0.92); ANIM.push((t) => prof.show(t < wt('Reaktion.') ? 'look' : 'sad', t));
  // Ast-Gag: Glasmensch auf dem Ast sägt zwischen sich und dem Stamm
  const sitter = person(3, EX - 30 + 2.8, 40, -Math.PI / 2, 1.15); sitter.position.y = 4.86;
  const saw = new THREE.Group(); saw.scale.setScalar(1.6); scene.add(saw); add(new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, 0.75), chrome), saw, [0, 0, 0]); add(new THREE.Mesh(rbox(0.05, 0.16, 0.14, 0.02), aeroGreen), saw, [0, 0.03, 0.43]);
  const dust = sparks(40, '#e8c890'); const tSaw0 = slot(4) - 0.1, tSaw1 = wt('auf') - 0.1;
  ANIM.push((t) => { const on = t > tSaw0 && t < tSaw1; const z = 40 + (on ? Math.sin(t * 16) * 0.22 : 0.1); saw.position.set(EX - 30 + 1.75, 4.98, z); saw.rotation.set(0.25, 0, 0);
    dust.userData.at(t, V(EX - 30 + 1.75, 4.85, 40), on, 0.35); sitter.rotation.z = !on && t > tSaw1 ? Math.sin((t - tSaw1) * 6) * 0.05 : 0; });
  LABELS = (t, ci) => nein(ci === 3 ? sm(wt('winkten') - 0.05, wt('winkten') + 0.15, t) : 0, 0.7 + 0.3 * pop(t, wt('winkten') - 0.05));
  CAMS = [
    { f: (u) => icam(lerpV(V(MX + 6.5, 3.2, 9.5), V(MX + 5.5, 2.9, 8.2), ease(u)), V(MX, 1.4, -3), 50) },                                   // graue Messehalle
    { f: (u) => icam(lerpV(V(MX + 1.5, 1.45, 0.7), V(MX + 1.3, 1.4, 0.5), u), V(MX, 1.55, -2.8), 46) },                                    // Wand aus Gläsern
    { f: (u) => icam(lerpV(V(MX - 4.6, 1.7, 2.6), V(MX - 4.3, 1.65, 2.3), u), V(MX - 0.5, 1.2, -2.2), 50) },                                // keine Reaktion, Professor sinkt
    { f: (u) => icam(lerpV(V(MX + 0.2, 1.95, -2.25), V(MX + 0.25, 1.92, -2.1), u), V(MX + 0.6, 1.2, 0.3), 54) },                               // Händler winkt ab
    { f: (u) => ocam(lerpV(V(EX - 27.4, 5.1, 45.2), V(EX - 27.6, 5.1, 44.6), u), V(EX - 28.0, 5.0, 40), 44, { near: 0.1 }) },               // sägt den Ast ab
    { f: (u) => ocam(lerpV(V(EX - 24.5, 3.0, 55), V(EX - 25, 3.2, 53), u), V(EX - 28.5, 5.2, 40), 46, { near: 0.1 }) },                        // auf dem er sitzt
  ];
}

// ---------------- ENDE: Westware in der Kneipe -> Anlage steht still ----------------
if (IS('ende')) {
  await kneipe({ people: false }); const Hh = await halle({});
  // Karton mit bunten neuen Gläsern kommt auf den Tresen, Superfest-Kiste wird weggeschoben
  const box = new THREE.Group(); scene.add(box); const cardM = phys({ color: '#c8a070', roughness: 0.8 });
  add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.3, 0.42), cardM), box, [0, 0.15, 0]);
  ['#ff5fa8', '#ffd23a', '#3fb6ff', '#ff8a3a', '#b07aff', '#5fd13a'].forEach((c, i) => { const m = new THREE.Mesh(new THREE.LatheGeometry([[0.0005, 0], [0.03, 0], [0.042, 0.13], [0.0405, 0.13], [0.028, 0.006], [0.0005, 0.005]].map(([r, y]) => new THREE.Vector2(r, y)), 32), phys({ color: c, roughness: 0.05, transparent: true, opacity: 0.7, clearcoat: 1, side: THREE.DoubleSide }));
    m.position.set(-0.2 + (i % 3) * 0.2, 0.25, -0.1 + Math.floor(i / 3) * 0.2); box.add(m); });
  const crate = new THREE.Group(); scene.add(crate); add(new THREE.Mesh(rbox(0.6, 0.22, 0.42, 0.03), crateMat), crate, [0, 0.11, 0]);
  for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) { const g = makeGlass(); g.position.set(-0.18 + a * 0.18, 0.222, -0.09 + b * 0.18); crate.add(g); }
  const tB = W0 + 0.15, tP = wt('lieber') - 0.15;
  ANIM.push((t) => { const u = sm(tB, tB + 0.6, t); box.position.set(KX + 1.2, BAR_Y + 0.002 + (1 - u) * 0.5, BAR_Z + 0.05); box.visible = t > tB - 0.01;
    const v = sm(tP, tP + 1.0, t); crate.position.set(KX + 0.2 - v * 0.75, BAR_Y + 0.002, BAR_Z + 0.08); });
  // Anlage fährt herunter
  const tR = wt('Juli') - 0.2, tStop = wt('steht') - 0.3;
  const glows = []; scene.traverse((o) => { if (o.isMesh && o.material && o.material.isMeshBasicMaterial && o.position.y > 8.9 && o.position.x > 250) glows.push(o); });
  const L1 = LOC.find((L) => L.x0 === 200).objs[0];
  ANIM.push((t) => { const on = 1 - sm(tR, tR + 1.0, t); Hh.rain(t, on); Hh.drum.rotation.x = t * 0.9 - Math.max(0, t - tR) * 0.9 + (Math.max(0, t - tR) < 1.2 ? 0.9 * (Math.max(0, t - tR) - Math.max(0, t - tR) ** 2 / 2.4) : 0.54);
    Hh.tunGlow.color.copy(new THREE.Color('#ff9a2a')).multiplyScalar(0.15 + 1.35 * on);
    glows.forEach((m, i) => { const off = t > tStop + i * 0.12; m.visible = !off; }); L1.intensity = 2.4 - 1.5 * sm(tStop, tStop + 1.2, t); });
  Hh.beltPos = (t) => { const d = t - tStop; return d < 0 ? t * 0.6 : tStop * 0.6 + (d < 0.6 ? 0.6 * (d - d * d / 1.2) : 0.18); };
  ANIM.push((t) => Hh.belt(t));
  const prof = profSet(['sad'], [HX - 7.4, 0, 6.35], Math.PI, 0.92); prof.show('sad');
  const last = makeGlass(); scene.add(last); const tL = wt('Anlage') - 0.2;
  ANIM.push((t) => { const u = sm(tL, tL + 0.6, t); last.position.set(HX - 7.45, 0.926 + (1 - u) * 0.25, 5.65 + (1 - u) * 0.35); });
  CAMS = [
    { f: (u) => icam(lerpV(V(KX + 2.1, 1.65, -1.2), V(KX + 2.0, 1.6, -1.35), u), V(KX + 1.1, 1.2, -2.95), 44) },                          // Westware kommt
    { f: (u) => icam(lerpV(V(KX - 0.1, 1.55, -1.75), V(KX - 0.15, 1.52, -1.85), u), V(KX - 0.2, 1.15, -2.95), 46) },                          // Superfest-Kiste wird weggeschoben
    { f: (u) => icam(lerpV(V(HX + 2.8, 1.9, 3.4), V(HX + 2.6, 1.85, 3.2), u), V(HX, 1.5, 0), 44) },                                     // Salzregen versiegt
    { f: (u) => icam(lerpV(V(HX + 12, 2.4, 8.2), V(HX + 11.5, 2.3, 8.0), u), V(HX + 2, 1.6, 3), 50) },                                  // Licht geht aus
    { f: (u) => icam(lerpV(V(HX - 6.4, 1.75, 3.4), V(HX - 6.55, 1.7, 3.6), u), V(HX - 7.4, 1.35, 6.1), 46) },                           // Professor, letztes Glas
  ];
}

// ---------------- HEUTE: Handy -> Ionen im Display -> Handy neben Superfest-Glas ----------------
if (IS('heute')) {
  await kneipe({}); const Io = ionen({ phone: true });
  ANIM.push((t) => { Io.at(t, 1, 1, 0.6); Io.shell.opacity = 0.2 * (0.8 + 0.2 * Math.sin(t * 8)); });
  const ph = phoneModel(); const hand = new THREE.Mesh(sphere(0.05, 24), glassMat('#3fb6ff')); hand.renderOrder = 1; scene.add(hand);
  const ph2 = phoneModel(); ph2.position.set(KX + 0.12, BAR_Y + 0.01, BAR_Z + 0.22); ph2.rotation.set(-Math.PI / 2, 0, 0.4);
  const g2 = makeGlass({ beer: true }); g2.position.set(KX - 0.08, BAR_Y + 0.002, BAR_Z + 0.2); scene.add(g2);
  ANIM.push((t) => { const u = sm(W0, wt('Ironie:') + 0.2, t); ph.position.copy(lerpV(V(KX + 1.05, 0.9, -0.25), V(KX + 0.95, 1.32, -0.05), ease(u))); ph.rotation.set(-0.2, 0.5 - 0.3 * u, 0.1); hand.position.copy(ph.position).add(V(0.0, -0.085, 0.01)); });
  const lb = pill('Handy-Display', 540, 600, 40);
  LABELS = (t, ci) => lb(ci === 1 ? sm(slot(1) + 0.1, slot(1) + 0.35, t) : 0);
  CAMS = [
    { f: (u) => icam(lerpV(V(KX + 1.4, 1.45, 0.6), V(KX + 1.35, 1.42, 0.5), u), ph.position.clone().add(V(0, 0.02, 0)), 40) },                        // Handy kommt hoch
    { f: (u) => mcam(lerpV(V(IX + 0.6, 0.3, 2.6), V(IX + 0.45, 0.2, 2.2), u), V(IX, -0.4, 0), 40) },                                     // im Display: Kalium
    { f: (u) => icam(lerpV(V(KX + 0.32, 1.33, -2.2), V(KX + 0.28, 1.31, -2.28), u), V(KX + 0.03, 1.17, -2.79), 38) },                      // Handy neben Superfest
  ];
}

// ---------------- REGAL: alte Kneipe im Osten, Gläser im Regal, Professor prostet, Glas dreht sich ----------------
if (IS('regal')) {
  const K = await kneipe({ old: true, people: false });
  drinker(1, KX - 2.85, 0.3, 0.6); drinker(5, KX - 3.3, 1.7, 2.2); drinker(6, KX - 2.3, 2.3, -2.6);
  const wirt = person(4, KX + 1.95, -3.72, 0, 1.75);
  const wg = makeGlass(); scene.add(wg); const tPut = wt('stehen') - 0.1; const slotP = V(KX + 1.25, 1.953 + 0.028, -4.25);
  ANIM.push((t) => { const u = sm(tPut, tPut + 1.0, t); const p0 = V(KX + 1.95 - 0.42, 1.05, -3.5); const p = lerpV(p0, slotP, ease(u)); p.y += Math.sin(u * Math.PI) * 0.12; wg.position.copy(p); wirt.rotation.y = Math.PI * sm(tPut - 0.4, tPut, t); });
  const prof = makeProfessor('cheer'); prof.position.set(KX - 1.6, 0, -1.6); prof.rotation.y = 0.5; prof.scale.setScalar(0.92); scene.add(prof);
  const pg = makeGlass({ beer: true }); prof.userData.ra.add(pg); pg.position.set(0, -0.82, 0.05); pg.scale.setScalar(1 / 0.92 * 1.2); pg.rotation.set(Math.PI, 0, 0);
  ANIM.push((t) => { const w = Math.sin(t * 5) * 0.12; prof.userData.ra.rotation.z = 2.3 - w; prof.userData.la.rotation.z = -0.4; });
  const rg = makeGlass(); scene.add(rg); rg.position.set(KX, BAR_Y + 0.002, BAR_Z + 0.25); ANIM.push((t) => (rg.rotation.y = t * 0.8));
  composerOpts = { cool: [-0.005, 0.0, 0.01], warm: [0.045, 0.02, -0.025], sat: 1.12 };
  CAMS = [
    { f: (u) => icam(lerpV(V(KX + 4.5, 2.0, 3.7), V(KX + 4.0, 1.9, 3.2), ease(u)), V(KX - 0.2, 1.2, -2.0), 50) },                        // alte Kneipe im Osten
    { f: (u) => icam(lerpV(V(KX - 0.1, 1.95, -2.8), V(KX, 1.93, -2.9), u), V(KX + 1.4, 1.75, -4.2), 44) },                       // Glas kommt ins Regal
    { f: (u) => icam(lerpV(V(KX - 0.45, 2.0, 1.7), V(KX - 0.55, 1.95, 1.5), u), V(KX - 1.5, 1.8, -1.6), 46) },                            // Professor prostet
    { f: (u) => icam(lerpV(V(KX + 0.36, 1.27, -2.05), V(KX + 0.33, 1.25, -2.15), u), V(KX, 1.2, -2.75), 36) },                           // Glas dreht sich
    { f: (u) => icam(lerpV(V(KX + 3.6, 1.7, 2.9), V(KX + 4.4, 1.95, 3.8), ease(u)), V(KX - 0.4, 1.3, -2.2), 52) },                       // zurück, Kneipe
    { len: 2, f: (u) => icam(lerpV(V(KX + 0.5, 1.3, -1.9), V(KX + 0.36, 1.27, -2.08), u), V(KX, 1.2, -2.75), 38) },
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
window.__dbg = { scene, camera, THREE }; window.__done = true;
