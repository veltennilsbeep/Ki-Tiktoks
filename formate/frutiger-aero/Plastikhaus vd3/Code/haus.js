// Folge 3 – Monsanto House of the Future. Alles in Metern (1 Einheit = 1 m).
// Orte: Vorstadt mit Orangenhainen (Hook/Vision/Trick/Heute), Innenräume, Fabrik, Labor, Freizeitpark (Park/Bruch/Abriss), Garten mit grünem Sockel (Beet)
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { THREE, W, H, SEGNAME, V, lerpV, ease, initRenderer, phys, add, sphere, capsule, rbox, rnd, canvasTex, white, chrome, aqua, aeroGreen, bubbleMaterial,
  makeProfessor, makeComposer, blob, labels } from './lib.js';
import { fbm, layer, forestMask } from './world.js';

const renderer = initRenderer();
const GREY = SEGNAME === 'bruch' || SEGNAME === 'abriss';
renderer.toneMappingExposure = GREY ? 0.86 : 0.92;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#0a4aa8');
const ANIM = [];
const VIDEO = new URLSearchParams(location.search).has('video');
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1200);
const TL = await (await fetch('./timeline.json')).json();
const RAW = TL.raw;
const wt = (w, n = 1) => { let k = 0; for (const x of RAW) if (x.w === w && ++k === n) return x.t; return 0; };
const SEG = window.__seg || TL.segments[0];
const sm = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const S = SEGNAME;
const IS = (...n) => n.includes(S);
const CLEAR = ({ hook: [[-34, 52, 0, 0], [14, 12.5, 1, 0], [-21, 18.5, 0, 0], [22, -14, 0, 0], [7.5, -12.5, 0, -5.5]], vision: [[-30, -20, 0, 14], [-8, 47, 8, 28], [-11, -17, 1.5, 1.5], [-22, -21, 0, 0]],
  trick: [[-24, 22, 0, 0], [11.5, -6.2, 3, 0]], park: [[-24, 30, 0, 4], [9.5, 16, 3.3, 5], [18, 22, 0, 4]], bruch: [[-15, -20, -6, -8], [246, 14, 262, 0]],
  abriss: [[14, 22, -2, 0], [-7, 23, -16, 0], [-12.5, 9.5, -8.5, 0], [12.5, 17.5, 2, 3], [-14, 16, -10, 0]], beet: [[-5.5, 8, 0, 0], [-13, 16, 0, 0], [13, 18, 1.5, 1.5], [8, 9.5, 1.5, 1.5], [15, 20, 1.5, 1.5], [4.2, -0.8, 1.6, 1.2], [1.4, 2.6, 0, 0]], heute: [[-32, 40, -32, -20]] })[S] || [];
const segD = (x, z, a, b, c, d) => { const vx = c - a, vz = d - b, L = vx * vx + vz * vz; const u = cl(((x - a) * vx + (z - b) * vz) / L); return Math.hypot(x - a - u * vx, z - b - u * vz); };
const blocked = (x, z, r = 3) => CLEAR.some(([a, b, c, d]) => segD(x, z, a, b, c, d) < r);

// ---------- Materialien ----------
const concrete = phys({ color: '#d9dcd8', roughness: 0.8 });
const shellMat = phys({ color: '#fbfdff', roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.2 });
const shellIn = phys({ color: '#f1f6fa', roughness: 0.4, clearcoat: 0.3, side: THREE.DoubleSide });
const darkGlass = phys({ color: '#0d3a5f', roughness: 0.03, metalness: 0.45, clearcoat: 1 });
const winGlass = phys({ color: '#cfeeff', roughness: 0.02, metalness: 0.1, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.3 });
const hedgeM = phys({ color: '#3f8a2c', roughness: 0.7, sheen: 0.5, sheenColor: new THREE.Color('#c8ff9a') });
const woodM = phys({ color: '#c99a62', roughness: 0.7 });
const greyPaint = phys({ color: '#7f8a94', roughness: 0.5, clearcoat: 0.4 });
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

// ---------- Das Plastikhaus (Meter): Kern auf Betonsockel, 4 freitragende U-Flügel ----------
const CORE = 2.45, WL = 5.5, Y0 = 1.05, Y1 = 3.95, RR = 1.1, TH = 0.14;
const rrPts = (z0, z1, y0, y1, r, n = 10) => { const p = []; const c = [[z1 - r, y1 - r, 0], [z0 + r, y1 - r, Math.PI / 2], [z0 + r, y0 + r, Math.PI], [z1 - r, y0 + r, Math.PI * 1.5]];
  c.forEach(([cz, cy, a0]) => { for (let i = 0; i <= n; i++) { const a = a0 + i / n * Math.PI / 2; p.push([cz + Math.cos(a) * r, cy + Math.sin(a) * r]); } }); return p; };
const shp = (pts) => new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b)));
function extrudeX(shape, depth, x0 = 0) { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 12 }); g.rotateY(Math.PI / 2); g.translate(x0, 0, 0); return g; }
const outerP = rrPts(-CORE, CORE, Y0, Y1, RR), innerP = rrPts(-CORE + TH, CORE - TH, Y0 + TH, Y1 - TH, RR - TH);
function makeWing(kind = 'plain', opt = {}) { // Flügel zeigt nach +x, beginnt an der Kernkante
  const g = new THREE.Group();
  const s = shp(outerP); s.holes.push(new THREE.Path(innerP.slice().reverse().map(([a, b]) => new THREE.Vector2(a, b))));
  add(new THREE.Mesh(extrudeX(s, WL, CORE), [opt.mat || shellMat, opt.mat || shellMat]), g);
  // grüne Lippe an der Spitze
  const lipO = rrPts(-CORE - 0.04, CORE + 0.04, Y0 - 0.04, Y1 + 0.04, RR + 0.04); const ls = shp(lipO); ls.holes.push(new THREE.Path(rrPts(-CORE + TH + 0.04, CORE - TH - 0.04, Y0 + TH + 0.04, Y1 - TH - 0.04, RR - TH - 0.04).reverse().map(([a, b]) => new THREE.Vector2(a, b))));
  add(new THREE.Mesh(extrudeX(ls, 0.12, CORE + WL - 0.02), opt.lip || aeroGreen), g);
  // großes Endfenster mit Sprossen
  const gw = new THREE.Mesh(new THREE.ShapeGeometry(shp(innerP), 12), winGlass); gw.rotation.y = Math.PI / 2; gw.position.x = CORE + WL - 0.2; g.add(gw);
  [-1.2, 0, 1.2].forEach((z) => add(new THREE.Mesh(new THREE.BoxGeometry(0.06, Y1 - Y0 - 2 * TH - (Math.abs(z) > 0.5 ? 0.45 : 0.08), 0.06), chrome), g, [CORE + WL - 0.2, (Y0 + Y1) / 2, z]));
  add(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.06, 2 * CORE - 2 * TH - 0.3), chrome), g, [CORE + WL - 0.2, Y0 + 1.25, 0]);
  // Fensterband an beiden Seiten (liegt knapp über der Schale, folgt der Rundung)
  [1, -1].forEach((sd) => { const o = rrPts(-CORE - 0.06, CORE + 0.06, Y0 - 0.06, Y1 + 0.06, RR + 0.06, 16).filter(([z, y]) => z * sd > 1.9 && y > Y0 + 0.55 && y < Y1 - 0.45);
    const i2 = rrPts(-CORE - 0.035, CORE + 0.035, Y0 - 0.035, Y1 + 0.035, RR + 0.035, 16).filter(([z, y]) => z * sd > 1.9 && y > Y0 + 0.55 && y < Y1 - 0.45);
    const pts = sd > 0 ? [...o, ...i2.reverse()] : [...o.reverse(), ...i2]; const ss = shp(pts);
    add(new THREE.Mesh(extrudeX(ss, WL - 1.6, CORE + 0.9), darkGlass), g); });
  // Unterseite: zarter blauer Zierstreifen
  add(new THREE.Mesh(new THREE.BoxGeometry(WL - 0.4, 0.05, 0.5), aqua), g, [CORE + WL / 2, Y0 - 0.04, 0]);
  return g;
}
function makeHouse({ wings = [1, 1, 1, 1], interior = false, mat = null, pedestalMat = concrete, ghost = false } = {}) {
  const Hh = new THREE.Group(); scene.add(Hh);
  if (!ghost) { add(new THREE.Mesh(new THREE.BoxGeometry(3.4, Y0 - 0.1, 3.4), pedestalMat), Hh, [0, (Y0 - 0.1) / 2, 0]);
  add(new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.12, 3.7), pedestalMat), Hh, [0, Y0 - 0.075, 0]); }
  const core = add(new THREE.Mesh(rbox(2 * CORE, Y1 - Y0, 2 * CORE, 0.15), mat || shellMat), Hh, [0, (Y0 + Y1) / 2, 0]);
  add(new THREE.Mesh(sphere(1.1, 32), winGlass), Hh, [0, Y1 - 0.25, 0], null, [1, 0.45, 1]);  // Oberlicht-Kuppel
  add(new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.06, 8, 40), aeroGreen), Hh, [0, Y1 + 0.01, 0], [Math.PI / 2, 0, 0]);
  const W4 = [];
  for (let i = 0; i < 4; i++) { const holder = new THREE.Group(); holder.rotation.y = i * Math.PI / 2; Hh.add(holder);
    const w = makeWing('plain', { mat }); holder.add(w); w.visible = !!wings[i]; W4.push(w); }
  // Treppe zur Tür im +x-Flügel (Seite +z)
  if (!ghost) { const st = new THREE.Group(); st.position.set(3.3, 0, 2.5); Hh.add(st);
    for (let k = 0; k < 6; k++) add(new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.2, 0.42), concrete), st, [0, 0.1 + k * 0.19, 3.0 - k * 0.42]);
    add(new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.12, 0.7), concrete), st, [0, 1.12, 0.2]);
    [-0.65, 0.65].forEach((x) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.9, 8), chrome), st, [x, 1.4, 1.6], [1.0, 0, 0]));
    add(new THREE.Mesh(rbox(1.0, 2.0, 0.06, 0.04), phys({ color: '#29a8e0', roughness: 0.1, clearcoat: 1 })), Hh, [3.3, Y0 + 1.0 + 0.1, CORE + 0.1]); }
  Hh.userData.wings = W4; Hh.userData.core = core;
  if (interior) furnish(Hh);
  return Hh;
}
// Einrichtung: Küche im +x-Flügel, Wohnzimmer im -z-Flügel (Flügel 1 dreht +x -> -z)
const INT = {};
function furnish(Hh) {
  const fl = phys({ color: '#d8eef8', roughness: 0.3, clearcoat: 0.6 });
  for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.rotation.y = i * Math.PI / 2; Hh.add(f); add(new THREE.Mesh(new THREE.BoxGeometry(WL + 0.2, 0.06, 2 * CORE - 0.6), fl), f, [CORE + WL / 2 - 0.1, Y0 + TH + 0.06, 0], null, null, false); }
  add(new THREE.Mesh(new THREE.BoxGeometry(2 * CORE - 0.3, 0.06, 2 * CORE - 0.3), fl), Hh, [0, Y0 + TH + 0.045, 0], null, null, false);
  const FY = Y0 + TH + 0.09;
  // Küche (+x): Zeilen links/rechts, Mikrowelle, Gegensprechanlage
  const counter = phys({ color: '#ffffff', roughness: 0.2, clearcoat: 1 }), top = phys({ color: '#7fd6ff', roughness: 0.1, clearcoat: 1 });
  [-1, 1].forEach((sd) => { add(new THREE.Mesh(rbox(3.6, 0.9, 0.62, 0.06), counter), Hh, [CORE + 2.3, FY + 0.45, sd * 1.75]); add(new THREE.Mesh(rbox(3.7, 0.05, 0.68, 0.02), top), Hh, [CORE + 2.3, FY + 0.92, sd * 1.75]);
    for (let k = 0; k < 4; k++) add(new THREE.Mesh(rbox(0.8, 0.7, 0.03, 0.02), phys({ color: k % 2 ? '#f6fbff' : '#e9f6ff', roughness: 0.2, clearcoat: 1 })), Hh, [CORE + 0.9 + k * 0.92, FY + 0.45, sd * (1.75 - 0.33)]); });
  const mw = new THREE.Group(); mw.position.set(CORE + 2.1, FY + 0.95, -1.75); Hh.add(mw); INT.mw = mw;
  add(new THREE.Mesh(rbox(0.72, 0.42, 0.45, 0.06), phys({ color: '#f4f8fb', roughness: 0.15, clearcoat: 1 })), mw, [0, 0.21, 0]);
  const mwIn = new THREE.MeshBasicMaterial({ color: '#331a08' }); INT.mwIn = mwIn;
  add(new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.3, 0.02), mwIn), mw, [-0.08, 0.21, 0.226], null, null, false);
  add(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.01), phys({ color: '#1a2a3a', roughness: 0.02, transparent: true, opacity: 0.35, clearcoat: 1 })), mw, [-0.08, 0.21, 0.24], null, null, false);
  add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 0.01), phys({ color: '#cfe8f6', roughness: 0.2, clearcoat: 1 })), mw, [0.25, 0.21, 0.232], null, null, false);
  const btn = new THREE.MeshBasicMaterial({ color: new THREE.Color('#5fd13a').multiplyScalar(1.5) }); INT.mwBtn = btn;
  [0.3, 0.22, 0.14].forEach((y) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 12), btn), mw, [0.25, y, 0.245], [Math.PI / 2, 0, 0]));
  const potato = add(new THREE.Mesh(sphere(0.06, 16), phys({ color: '#c79a5a', roughness: 0.8 })), mw, [-0.08, 0.11, 0.05], null, [1.4, 0.8, 1]); INT.potato = potato;
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.01, 24), phys({ color: '#ffffff', roughness: 0.1, transparent: true, opacity: 0.6 })), mw, [-0.08, 0.06, 0.05]);
  const mwLight = new THREE.PointLight('#ffb060', 0, 1.2, 2); mwLight.position.set(-0.08, 0.3, 0.1); mw.add(mwLight); INT.mwLight = mwLight;
  // Gegensprechanlage an der Kernwand (Küchenseite +x Flügel, rechte Wand z=+)
  const ic = new THREE.Group(); ic.position.set(CORE + 0.9, FY + 1.45, CORE - TH - 0.02); ic.rotation.y = Math.PI; Hh.add(ic); INT.ic = ic;
  add(new THREE.Mesh(rbox(0.42, 0.56, 0.06, 0.04), phys({ color: '#e9f2f8', roughness: 0.2, clearcoat: 1, metalness: 0.3 })), ic, [0, 0, 0]);
  for (let k = 0; k < 6; k++) add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.018, 0.01), phys({ color: '#7a8a96', roughness: 0.4 })), ic, [0, 0.16 - k * 0.04, 0.032]);
  const icL = new THREE.MeshBasicMaterial({ color: '#334' }); INT.icL = icL;
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 16), icL), ic, [-0.1, -0.14, 0.035], [Math.PI / 2, 0, 0]);
  add(new THREE.Mesh(rbox(0.12, 0.06, 0.03, 0.01), phys({ color: '#ff6a5a', roughness: 0.2, clearcoat: 1 })), ic, [0.08, -0.14, 0.04]);
  const rings = []; for (let k = 0; k < 3; k++) { const r = add(new THREE.Mesh(new THREE.TorusGeometry(0.12 + k * 0.08, 0.008, 6, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color('#8ff4ff').multiplyScalar(1.6), transparent: true, opacity: 0 })), ic, [0, 0.06, 0.06], null, null, false); rings.push(r); } INT.icRings = rings;
  // Wohnzimmer (-z-Flügel): runder Wandfernseher an der Kernwand, Sofa, Couchtisch, Glasmensch
  const lv = new THREE.Group(); lv.rotation.y = Math.PI / 2; Hh.add(lv);   // lokale +x = Welt -z
  const tv = new THREE.Group(); tv.position.set(CORE + 0.05, FY + 1.35, 0); tv.rotation.y = Math.PI / 2; lv.add(tv);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 48), phys({ color: '#f6fafd', roughness: 0.15, clearcoat: 1 })), tv, [0, 0, 0], [Math.PI / 2, 0, 0]);
  const scr = canvasTex(512, 512, () => {}); INT.tvTex = scr; INT.tvCanvas = scr.image;
  add(new THREE.Mesh(new THREE.CircleGeometry(0.5, 48), new THREE.MeshBasicMaterial({ map: scr, toneMapped: false })), tv, [0, 0, 0.08], null, null, false);
  add(new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.03, 10, 48), aeroGreen), tv, [0, 0, 0.06]);
  const sofaM = phys({ color: '#ff8a3a', roughness: 0.4, clearcoat: 0.6 });
  add(new THREE.Mesh(rbox(2.6, 0.45, 0.9, 0.2), sofaM), lv, [CORE + 3.7, FY + 0.23, 0], [0, Math.PI / 2, 0]);
  add(new THREE.Mesh(rbox(2.6, 0.55, 0.3, 0.14), sofaM), lv, [CORE + 4.2, FY + 0.6, 0], [0, Math.PI / 2, 0]);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.42, 0.38, 32), phys({ color: '#ffffff', roughness: 0.1, clearcoat: 1 })), lv, [CORE + 2.4, FY + 0.19, 0]);
  add(new THREE.Mesh(sphere(0.12, 16), aqua), lv, [CORE + 2.4, FY + 0.46, 0.1]);
  const pp = person(2, 0, 0, -Math.PI / 2, 1.3, lv); pp.position.set(CORE + 3.75, FY + 0.15, 0.4); INT.sitter = pp;
  // Innenlicht
  [[CORE + 2.5, 0], [0, -CORE - 2.5]].forEach(([x, z]) => { const l = new THREE.PointLight('#fff3df', 9, 9, 1.6); l.position.set(x, Y1 - 0.5, z); Hh.add(l); });
}
function drawTV(t, on) {
  const c = INT.tvCanvas; if (!c) return; const g = c.getContext('2d'); const w = c.width, h = c.height;
  if (!on) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1e2a36'); gr.addColorStop(1, '#0a1218'); g.fillStyle = gr; g.fillRect(0, 0, w, h); INT.tvTex.needsUpdate = true; return; }
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9fe6ff'); gr.addColorStop(0.55, '#1d8fe0'); gr.addColorStop(1, '#0a4aa8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 5; k++) { g.strokeStyle = `rgba(255,255,255,${0.5 - k * 0.08})`; g.lineWidth = 10 - k; g.beginPath();
    for (let x = 0; x <= w; x += 8) { const y = h * 0.62 + Math.sin(x * 0.02 + t * 3 + k) * 30 + k * 22; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  g.fillStyle = 'rgba(95,209,58,0.95)'; g.beginPath(); g.arc(w * 0.5, h * 0.34, 46 + Math.sin(t * 4) * 6, 0, 7); g.fill();
  g.fillStyle = 'white'; g.font = 'bold 54px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('TV', w / 2, h * 0.36 + 18);
  INT.tvTex.needsUpdate = true;
}

// ---------- Vorstadt-Häuser (1950er Bungalows) ----------
const pastel = ['#f7e3c2', '#d8ecf6', '#f6d5d0', '#e2f1d6', '#fff4d6', '#e6e0f4', '#f4f4f0'];
function ranch(x, z, rot, i, { frame = false } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g);
  if (frame) { // Rohbau aus Holz (konventionelles Bauen)
    add(new THREE.Mesh(new THREE.BoxGeometry(14, 0.3, 9), concrete), g, [0, 0.15, 0]);
    for (let k = -7; k <= 7.01; k += 0.6) [-4.5, 4.5].forEach((zz) => add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.8, 0.15), woodM), g, [k, 1.7, zz]));
    for (let k = -3.9; k <= 3.91; k += 0.6) [-7, 7].forEach((xx) => add(new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.8, 0.1), woodM), g, [xx, 1.7, k]));
    [-4.5, 4.5].forEach((zz) => add(new THREE.Mesh(new THREE.BoxGeometry(14.2, 0.15, 0.2), woodM), g, [0, 3.15, zz]));
    for (let k = -7; k <= 7.01; k += 1.2) { add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.15, 5.1), woodM), g, [k, 4.1, 2.55], [0.38, 0, 0]); add(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 5.1), woodM), g, [k + 0.02, 4.1, -2.55], [-0.38, 0, 0]); }
    for (let k = 0; k < 8; k++) add(new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.1, 0.2), woodM), g, [9 + (k % 2) * 0.1, 0.1 + k * 0.1, 2 + (k % 3) * 0.05], [0, 0.02 * k, 0]);  // Bretterstapel
    return g; }
  const wallM = phys({ color: pastel[i % pastel.length], roughness: 0.55 });
  add(new THREE.Mesh(new THREE.BoxGeometry(14, 3.0, 9), wallM), g, [0, 1.5, 0]);
  const roofS = new THREE.Shape(); roofS.moveTo(-5.2, 0); roofS.lineTo(5.2, 0); roofS.lineTo(0, 2.0); roofS.lineTo(-5.2, 0);
  const rg = new THREE.ExtrudeGeometry(roofS, { depth: 15, bevelEnabled: false }); rg.translate(0, 0, -7.5); rg.rotateY(Math.PI / 2);
  add(new THREE.Mesh(rg, phys({ color: ['#5d6b78', '#7a5a4a', '#4a6a5a', '#6b6b74'][i % 4], roughness: 0.6 })), g, [0, 3.0, 0]);
  const winM = phys({ color: '#2a5f86', roughness: 0.05, metalness: 0.3, clearcoat: 1 });
  [-4.5, -1.2, 3.8].forEach((xx) => add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.2, 0.1), winM), g, [xx, 1.7, 4.53]));
  add(new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.0, 0.1), phys({ color: ['#c0392b', '#2f8cff', '#f2c94c', '#5fd13a'][i % 4], roughness: 0.3, clearcoat: 1 })), g, [1.2, 1.03, 4.53]);
  add(new THREE.Mesh(new THREE.BoxGeometry(5, 3.0, 6), wallM), g, [9.5, 1.5, 1.5]);
  add(new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.3, 0.1), phys({ color: '#ffffff', roughness: 0.4 })), g, [9.5, 1.18, 4.53]);
  add(new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.25, 6.6), phys({ color: '#5d6b78', roughness: 0.6 })), g, [9.5, 3.1, 1.5]);
  add(new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.2, 0.8), phys({ color: '#b5563a', roughness: 0.8 })), g, [-4, 4.4, -1.5]);
  return g;
}
function car(x, z, rot, i = 0) {
  const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = rot; scene.add(c);
  const cols = ['#2f8cff', '#ff6a6a', '#5fd13a', '#f2c94c', '#2ab0c0', '#ffffff', '#ff8a3a'];
  const body = phys({ color: GREY ? '#9aa6b2' : cols[i % cols.length], roughness: 0.15, metalness: 0.4, clearcoat: 1 });
  add(new THREE.Mesh(rbox(1.9, 0.75, 5.0, 0.3), body), c, [0, 0.62, 0]);
  add(new THREE.Mesh(rbox(1.7, 0.55, 2.4, 0.25), phys({ color: '#1d2f40', roughness: 0.05, clearcoat: 1 })), c, [0, 1.15, -0.2]);
  add(new THREE.Mesh(rbox(1.75, 0.08, 2.5, 0.04), body), c, [0, 1.44, -0.2]);
  [[-0.95, 1.6], [0.95, 1.6], [-0.95, -1.6], [0.95, -1.6]].forEach(([xx, zz]) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.25, 16), phys({ color: '#20262c', roughness: 0.6 })), c, [xx, 0.34, zz], [0, 0, Math.PI / 2]));
  add(new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.12, 0.12), chrome), c, [0, 0.45, 2.52]);
  return c;
}

// ---------- Lkw mit Tieflader + Autokran ----------
function truck() {
  const T = new THREE.Group(); scene.add(T);
  const cab = phys({ color: '#2f8cff', roughness: 0.15, metalness: 0.3, clearcoat: 1 });
  add(new THREE.Mesh(rbox(2.5, 2.6, 2.6, 0.35), cab), T, [0, 1.75, 7.2]);
  add(new THREE.Mesh(rbox(2.3, 1.0, 0.1, 0.05), darkGlass), T, [0, 2.4, 8.52]);
  add(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 0.3), chrome), T, [0, 0.75, 8.5]);
  add(new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.35, 13), phys({ color: '#3a4652', roughness: 0.5 })), T, [0, 1.05, -0.8]);
  add(new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.12, 13), yellowM), T, [0, 1.28, -0.8]);
  [7.6, 6.2, 3.0, -3.0, -4.4, -5.8].forEach((zz) => [-1.1, 1.1].forEach((xx) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.4, 18), phys({ color: '#20262c', roughness: 0.6 })), T, [xx, 0.5, zz], [0, 0, Math.PI / 2])));
  const sign = canvasTex(512, 96, (g, w, h) => { g.fillStyle = '#ffc928'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d2f40'; g.font = 'bold 60px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('ÜBERBREITE', w / 2, 70); });
  add(new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.42), new THREE.MeshBasicMaterial({ map: sign })), T, [0, 3.25, 8.53], null, null, false);
  return T;
}
function crane() {
  const C = new THREE.Group(); scene.add(C);
  add(new THREE.Mesh(rbox(3.0, 1.4, 11, 0.3), yellowM), C, [0, 1.4, 0]);
  [-4, -2, 2, 4].forEach((zz) => [-1.4, 1.4].forEach((xx) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.5, 18), phys({ color: '#20262c', roughness: 0.6 })), C, [xx, 0.62, zz], [0, 0, Math.PI / 2])));
  [-1, 1].forEach((s) => [-1, 1].forEach((q) => { add(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.3, 0.3), greyPaint), C, [s * 2.4, 0.9, q * 4.2]); add(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 0.7), greyPaint), C, [s * 3.6, 0.07, q * 4.2]); }));
  const top = new THREE.Group(); top.position.set(0, 2.2, -1); C.add(top);
  add(new THREE.Mesh(rbox(2.8, 1.6, 4.2, 0.25), yellowM), top, [0, 0.8, 0]);
  add(new THREE.Mesh(rbox(1.0, 1.4, 1.3, 0.2), darkGlass), top, [1.0, 1.0, 1.9]);
  const boom = new THREE.Group(); boom.position.set(0, 1.4, 1.2); top.add(boom);
  const BL = 20; add(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, BL), yellowM), boom, [0, 0, BL / 2]);
  add(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, BL - 0.2), greyPaint), boom, [0, -0.48, BL / 2]);
  const tip = new THREE.Object3D(); tip.position.set(0, 0, BL); boom.add(tip);
  const cable = add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 6), chrome), scene, null, null, null, false);
  const hook = new THREE.Group(); scene.add(hook); add(new THREE.Mesh(rbox(0.6, 0.8, 0.5, 0.1), yellowM), hook, [0, 0.4, 0]); add(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 8, 20, Math.PI * 1.4), chrome), hook, [0, -0.15, 0]);
  // Gehänge: 4 Seile vom Haken zur Last
  const slings = Array.from({ length: 4 }, () => add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 5), chrome), scene, null, null, null, false));
  const tmp = new THREE.Vector3(), up = V(0, 1, 0);
  const seg = (m, a, b) => { tmp.subVectors(b, a); const L = tmp.length(); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(up, tmp.normalize()); };
  C.userData = { top, boom, tip, BL, parts: [cable, hook],
    aim(target, hookY, loadPts) { // Ausleger dreht/neigt so, dass die Spitze über target steht; Seil + Haken hängen darunter
      C.updateMatrixWorld(true); const base = new THREE.Vector3(); top.getWorldPosition(base);
      const dx = target.x - base.x, dz = target.z - base.z; const yaw = Math.atan2(dx, dz) - C.rotation.y; top.rotation.y = yaw;
      const horiz = Math.max(4, Math.hypot(dx, dz) - 1.2); const pitch = Math.acos(cl(horiz / BL, 0, 1)); boom.rotation.x = -pitch;
      C.updateMatrixWorld(true); const tp = new THREE.Vector3(); tip.getWorldPosition(tp);
      const hp = V(tp.x, hookY, tp.z); seg(cable, tp, V(hp.x, hp.y + 0.8, hp.z)); hook.position.copy(hp);
      slings.forEach((s, i) => { if (loadPts && loadPts[i]) { s.visible = true; seg(s, V(hp.x, hp.y - 0.25, hp.z), loadPts[i]); } else s.visible = false; });
      return tp; } };
  return C;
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
// VORSTADT (hook, vision, drinnen, trick, heute)
// =====================================================================
function suburb({ heroLot = true, normalHouse = false } = {}) {
  farmland();
  // Orangenhaine rund um die Siedlung (Reihen)
  const grove = []; for (let x = -420; x <= 420; x += 7) for (let z = -420; z <= 420; z += 7) { const r = Math.hypot(x, z); if (r < 175 || r > 430) continue; if (fbm(x * 0.006 + 3, z * 0.006) < 0.45) continue; grove.push([x + (rnd() - 0.5), z + (rnd() - 0.5), 4.2 + rnd() * 1.2, 0]); }
  trees(grove, { orange: true });
  // Siedlung: Straßenraster alle 64 m, Grundstücke mit Bungalows
  lawn(-170, 170, -170, 170, 1);
  for (let k = -2; k <= 2; k++) { road(k * 64 + 32, -170, k * 64 + 32, 170, 9, 2); road(-170, k * 64 + 32, 170, k * 64 + 32, 9, 3); }
  // Gehwege beidseits
  const walkM = phys({ map: (() => { const t = tileTex('#dcdcd2', 'rgba(130,130,120,0.5)', 64); t.repeat.set(1, 80); return t; })(), roughness: 0.8 });
  let hi = 0; const palms = [];
  for (let bx = -2; bx <= 2; bx++) for (let bz = -2; bz <= 2; bz++) {
    const cx = bx * 64, cz = bz * 64; if (heroLot && bx === 0 && bz === 0) continue;
    // 4 Bungalows pro Block, Front zur Straße
    [[-14, 16, 0], [14, 16, 0], [-14, -16, Math.PI], [14, -16, Math.PI]].forEach(([dx, dz, r], k) => { if (!heroLot && bx === 0 && bz === 0 && k === 1 && !normalHouse) return;
      ranch(cx + dx - 3, cz + dz, r, hi++); const dzs = r ? -1 : 1; const ex = cx + dx - 3 + (r ? -1 : 1) * 9.5; const zA = cz + dz + dzs * 4.5, zB = cz + dzs * 27.4; slab(ex - 2, ex + 2, Math.min(zA, zB), Math.max(zA, zB), 7, phys({ color: '#d9dcd8', roughness: 0.8 }));
      if ((hi % 3) !== 0) car(cx + dx + 6.5, cz + dz + dzs * 10, r, hi); });
    [[-26, 27], [26, 27], [-26, -27], [26, -27]].forEach(([dx, dz]) => palms.push([cx + dx, cz + dz]));
  }
  palms.forEach(([x, z], i) => { if (Math.hypot(x, z) < 200) palm(x, z, 8 + (i % 4), 0.06 + (i % 3) * 0.05, i); });
  // Bäume/Büsche in Gärten
  const gt = []; for (let i = 0; i < 900; i++) { const x = (rnd() - 0.5) * 330, z = (rnd() - 0.5) * 330; const mx = ((x % 64) + 64) % 64, mz = ((z % 64) + 64) % 64;
    if (Math.abs(mx - 32) < 8 || Math.abs(mz - 32) < 8) continue; if (Math.abs(x) < 27 && Math.abs(z) < 27) continue; if (Math.abs(mz - 32) < 22 && Math.abs(mz - 32) > 11 && rnd() < 0.7) continue;
    gt.push([x, z, 4 + rnd() * 4, rnd() < 0.5 ? 1 : 0]); }
  trees(gt);
}
function heroGarden() { // Grundstück um das Plastikhaus
  paving(-27.5, 27.5, -27.5, 27.5, 3, '#cfd6d2', 8);
  lawn(-26, 26, -26, 26, 4, '#56a835');
  // Pool links vorne
  slab(-17, -5, 7, 17, 5, phys({ map: (() => { const t = tileTex('#e8ecea', 'rgba(150,155,150,0.6)', 64); t.repeat.set(4, 3); return t; })(), roughness: 0.6 }));
  const water = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform float t; varying vec2 vUv; void main(){ vec2 p = vUv * vec2(10.0, 8.0); float c = sin(p.x * 2.1 + t * 1.3 + sin(p.y * 1.7 + t)) * sin(p.y * 2.4 - t * 1.1 + sin(p.x * 1.3));
      vec3 col = mix(vec3(0.05, 0.45, 0.75), vec3(0.35, 0.85, 1.0), smoothstep(0.3, 0.95, c * 0.5 + 0.5)); col += vec3(0.6) * smoothstep(0.92, 1.0, c);
      gl_FragColor = vec4(col, 1.0);
      #include <colorspace_fragment>
    }`, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -24 });
  const wm = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), water); wm.rotation.x = -Math.PI / 2; wm.position.set(-11, 0.115, 12); scene.add(wm); ANIM.push((t) => (water.uniforms.t.value = t));
  // Wege, Hecken, Blumen, Büsche
  paving(2.6, 4.0, 2.4, 27.5, 6, '#e6e2d6', 2);
  hedge(-26, 0, 50, Math.PI / 2); hedge(26, -6, 38, Math.PI / 2); hedge(-12, -26, 28); hedge(14, -26, 24);
  flowers(-20, -18, 3); flowers(18, 16, 2.6); flowers(-3, 22, 2.2); flowers(19, -18, 2.4);
  const b = []; for (let i = 0; i < 70; i++) { const a = rnd() * 6.28, r = 15 + rnd() * 10; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (x < -4 && x > -18 && z > 6 && z < 18) continue; if (Math.abs(x - 3.3) < 2.5 && z > 0) continue; if ([[13, 14], [10, 16], [-17, 9], [22, -14], [-10, -16], [-14, -12]].some(([a, c]) => Math.hypot(x - a, z - c) < 5)) continue; b.push([x, z, 0.8 + rnd() * 0.8, 1]); }
  b.push([20, 8, 6, 0], [-20, -6, 6.5, 0], [-6, -20, 5.5, 0], [21, -12, 5, 0]); trees(b);
  palm(-21, 20, 9, 0.12, 1); palm(22, 21, 10, 0.08, 2); palm(-22, -22, 8.5, 0.1, 3);
  // Liegestühle am Pool
  [-14, -11, -8].forEach((x, i) => add(new THREE.Mesh(rbox(0.8, 0.25, 2.0, 0.1), phys({ color: ['#ff8a3a', '#3fb6ff', '#5fd13a'][i], roughness: 0.3, clearcoat: 1 })), scene, [x, 0.2, 6.2 - 1.0], [0.05, 0, 0]));
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 8), chrome), scene, [-6, 1.2, 5.5]);
  add(new THREE.Mesh(new THREE.ConeGeometry(1.6, 0.6, 16, 1, true), phys({ color: '#ffffff', roughness: 0.3, side: THREE.DoubleSide })), scene, [-6, 2.4, 5.5]);
}

// =====================================================================
if (IS('hook', 'vision', 'drinnen', 'trick', 'heute')) {
  const HEUTE = S === 'heute';
  suburb({ heroLot: !HEUTE, normalHouse: HEUTE });
  const SUN = sunLight([-40, 55, 30], '#ffe2b8', 4.2, 45, [0, 0, 0]);
  const HEMI = new THREE.HemisphereLight('#cfeaff', '#6f8f5a', 1.1); scene.add(HEMI);
  if (!HEUTE) heroGarden();

  if (IS('hook')) {
    const Hh = makeHouse();
    bubbles(28, [-20, 20, 0.5, 14, -20, 20], 0.15, 0.4);
    const kids = [person(0, -1.2, -6.8, 2.4, 1.2), person(3, 1.8, -7.4, -1.0, 1.25), person(5, -6.5, 4.8, 0.6, 1.8)];
    ANIM.push((t) => { kids[0].position.y = Math.abs(Math.sin(t * 4)) * 0.35; kids[1].position.x = 1.8 + Math.sin(t * 2) * 0.6; });
    grassTufts([[11, 13]], { n: 9000, r: 6, h: 0.14 });
    person(1, -8.5, 4.6, 0.4, 1.75); person(4, -6.8, 6.2, -0.3, 1.7); walker(6, [[10, 20], [4, 9], [9, 4], [16, 14]], 0.9, 0, 1.8);
    CAMS = [
      { f: (u) => ({ pos: lerpV(V(-34, 21, 52), V(-20, 12, 30), ease(u)), at: V(0, 2.5, 0), fov: 40 }) },                    // Anflug über die Straße
      { len: 2, f: (u) => ({ pos: V(14 - 3.5 * u, 0.55, 12.5 - 2.2 * u), at: V(1, 3.0, 0), fov: 46 }) },                           // tief über den Rasen
      { f: (u) => ({ pos: V(7.5 - 0.4 * u, 1.2, -12.5 + 0.3 * u), at: V(0, 1.9, -5.5), fov: 46 }) },                           // unter dem freitragenden Flügel
      { f: (u) => ({ pos: V(0.5, 58 - 6 * u, 18 - 3 * u), at: V(0, 0, 0), fov: 42 }) },                                          // Draufsicht: Kreuzform zwischen Bungalows
      { f: (u) => ({ pos: lerpV(V(-21, 2.6, 18.5), V(-20, 2.6, 17), u), at: V(0, 2.4, 0), fov: 44 }) },                            // vom Pool aus, Gäste
      { f: (u) => ({ pos: lerpV(V(22, 6, -14), V(19, 5, -12), u), at: V(0, 2.4, 0), fov: 40 }) },                                // Schluss-Totale
    ];
  }

  if (IS('vision')) {
    const Hh = makeHouse({ wings: [0, 0, 0, 0] }); const Wg = Hh.userData.wings;
    const T = truck(); const C = crane(); C.position.set(14, 0, 14); C.rotation.y = -0.6;
    // Flügel 0 (+x) wird vom Lkw gehoben; Flügel 1-3 erscheinen im Zeitraffer
    const liftW = makeWing(); scene.add(liftW); const extraW = makeWing(); scene.add(extraW);
    const tArr = wt('fertige') - 0.1, tLift = wt('Kran') - 0.1, tSet = wt('Sockel') + 0.15, tLap = wt('Haus', 2) - 0.25;
    const truckZ = 31, truckStop = 8;
    const truckX = (t) => { const u = cl((t - (SEG.start - 0.5)) / (tArr - SEG.start + 0.5)); return -45 + (truckStop + 45) * (1 - (1 - u) * (1 - u)); };
    // Pose der Last: auf dem Tieflader (Flügel liegt quer) -> angehoben -> über dem Kern -> eingesetzt
    const bedPose = (t) => ({ p: V(truckX(t) + 2.2 - CORE - WL / 2, 0.4, truckZ), ry: 0 });
    const finalPose = { p: V(0, 0, 0), ry: 0 };
    T.rotation.y = Math.PI / 2;
    ANIM.push((t) => {
      T.position.set(truckX(t), 0, truckZ);
      extraW.visible = t < tLift + 0.2; if (extraW.visible) { extraW.position.set(truckX(t) - 3.8 - CORE - WL / 2, 0.4, truckZ); extraW.rotation.y = 0; }
      // Flügel-Transformation
      let p, ry; const bp = bedPose(Math.min(t, tLift));
      const u1 = sm(tLift, tLift + 1.2, t), u2 = sm(tLift + 1.0, tSet - 0.4, t), u3 = sm(tSet - 0.4, tSet, t);
      const up = V(bp.p.x, bp.p.y + 9 * u1, bp.p.z);
      const over = V(0, 7.5, 0);
      p = up.clone().lerp(over, u2); if (t >= tSet - 0.4) p.y = 7.5 * (1 - u3);
      ry = 0;
      if (t > tSet) { p.set(0, 0, 0); ry = 0; }
      liftW.position.copy(p); liftW.rotation.y = ry; liftW.visible = t < tSet;
      Wg[0].visible = t >= tSet;
      // weitere Flügel im Zeitraffer (fallen von oben ein + Klick)
      [1, 2, 3].forEach((i, k) => { const t0 = tLap + k * 0.22; const v = sm(t0 - 0.2, t0, t); Wg[i].visible = t > t0 - 0.2; Wg[i].position.y = 6 * (1 - v); });
      // Kran zielt auf die Mitte der Last
      const c = V(CORE + WL / 2, 0, 0).applyAxisAngle(V(0, 1, 0), ry).add(p); const topY = p.y + Y1 + 1.6;
      const lp = [[-2, -1.6], [2, -1.6], [-2, 1.6], [2, 1.6]].map(([a, b]) => V(CORE + WL / 2 + a, Y1 + 0.02, b).applyAxisAngle(V(0, 1, 0), ry).add(p));
      if (t < tSet + 0.3 && t > tLift - 0.6) C.userData.aim(c, topY, lp); else C.userData.aim(t <= tLift - 0.6 ? V(truckX(tLift) + 2.2, 0, truckZ) : V(9, 0, 6), t <= tLift - 0.6 ? 9 : 13, null);
    });
    bubbles(16, [-18, 18, 0.5, 14, -18, 18], 0.15, 0.4);
    const clickFx = [];
    CAMS = [
      { f: (u) => ({ pos: lerpV(V(-30, 24, -20), V(-26, 22, -17), u), at: V(3, 0, 9), fov: 44 }) },                                       // Totale: leeres Grundstück, Kran wartet, Lkw kommt
      { f: (u, t) => ({ pos: V(truckX(t) + 15, 0.9, 25.0), at: V(truckX(t) - 2, 2.2, 31), fov: 44 }) },                                  // Lkw fährt vor (tief, Hecke)
      { f: (u) => ({ pos: lerpV(V(-8, 3.5, 47), V(-6, 4, 46), u), at: V(8, 6.5, 28), fov: 46 }) },                                           // Kran hebt an
      { f: (u) => ({ pos: lerpV(V(-11, 9, -17), V(-9.5, 9.5, -15.5), u), at: V(1.5, 3.5, 1.5), fov: 46 }) },                                 // setzt auf den Sockel
      { f: (u) => ({ pos: lerpV(V(-22, 9, -21), V(-25, 8, -18), u), at: V(0, 2.5, 0), fov: 42 }) },                                          // Zeitraffer: Haus steht
    ];
  }

  if (IS('drinnen')) {
    const Hh = makeHouse({ interior: true });
    const tMw = SEG.start, tIc = wt('Gegensprechanlage,'), tTv = wt('Fernseher');
    ANIM.push((t) => { const on = t > tMw + 0.25 && t < tMw + 1.4; INT.mwIn.color.set(on ? '#ffb45a' : '#331a08'); INT.mwLight.intensity = on ? 3 : 0;
      INT.mw.children.forEach(() => {}); INT.potato.rotation.y = t * 2; INT.potato.material.color.set(t > tMw + 1.1 ? '#e8b46a' : '#c79a5a');
      INT.mwBtn.color.set(new THREE.Color(on ? '#ff8a3a' : '#5fd13a').multiplyScalar(1.6));
      const icOn = t > tIc - 0.05; INT.icL.color.set(icOn ? new THREE.Color('#5fd13a').multiplyScalar(2) : '#334');
      INT.icRings.forEach((r, k) => { const ph = ((t - tIc) * 1.6 + k / 3) % 1; r.material.opacity = icOn ? (1 - ph) * 0.9 : 0; r.scale.setScalar(0.6 + ph * 0.9); });
      drawTV(t, t > tTv + 0.1); });
    const ste = sparks(30, '#ffffff'); ANIM.push((t) => ste.userData.at(t, V(CORE + 2.02, Y0 + TH + 1.5, -1.6), t > tMw + 1.15 && t < tMw + 1.5, 0.15));
    CAMS = [
      { f: (u) => ({ pos: V(CORE + 3.7 - 0.3 * u, Y0 + 1.85, 0.7 - 0.2 * u), at: V(CORE + 2.0, Y0 + 1.25, -1.75), fov: 48, near: 0.03 }) },        // Mikrowelle
      { f: (u) => ({ pos: V(CORE + 1.2 - 0.1 * u, Y0 + 1.75, CORE - 1.7 - 0.15 * u), at: V(CORE + 0.9, Y0 + 1.6, CORE), fov: 44, near: 0.03 }) },      // Gegensprechanlage
      { len: 2, f: (u) => ({ pos: V(1.6 - 0.3 * u, Y0 + 1.9, -7.2 + 0.6 * u), at: V(0, Y0 + 1.45, -CORE), fov: 52, near: 0.03 }) },                  // Wohnzimmer + runder Fernseher
    ];
    composerOpts = { bloom: [0.3, 0.6, 1.1] };
  }

  if (IS('trick')) {
    const Hh = makeHouse();
    // Schichtmodell der Schale schwebt im Garten (Erklär-Totale): Gelcoat, Glasfasermatte, Harz, Innenschicht
    const SX = 10, SZ = -12; const sample = new THREE.Group(); sample.position.set(SX, 1.6, SZ); sample.rotation.y = -0.5; scene.add(sample);
    const mesh = canvasTex(512, 512, (g, w, h) => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(200,250,255,0.95)'; g.lineWidth = 3;
      for (let k = 0; k < w; k += 16) { g.beginPath(); for (let y = 0; y <= h; y += 8) g.lineTo(k + Math.sin(y * 0.2) * 3, y); g.stroke(); g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, k + Math.cos(x * 0.2) * 3); g.stroke(); } });
    const layersDef = [phys({ color: '#ffffff', roughness: 0.08, clearcoat: 1 }), new THREE.MeshBasicMaterial({ map: mesh, transparent: true, color: new THREE.Color('#8ff4ff').multiplyScalar(1.4), side: THREE.DoubleSide, depthWrite: false }),
      phys({ color: '#ffcf7a', roughness: 0.05, transparent: true, opacity: 0.6, clearcoat: 1 }), phys({ color: '#d8eef8', roughness: 0.4 })];
    const LG = layersDef.map((m, i) => { const g = new THREE.Group(); const geo = i === 1 ? new THREE.PlaneGeometry(1.5, 1.05) : rbox(1.5, 1.05, [0.05, 0, 0.09, 0.05][i], 0.02); const msh = new THREE.Mesh(geo, m); msh.castShadow = i !== 1; g.add(msh); sample.add(g); return g; });
    const t0 = SEG.start;
    ANIM.push((t) => { const k = sm(t0 + 0.2, t0 + 1.2, t); LG.forEach((g, i) => { g.position.set((1.5 - i) * 0.55 * k, (1.5 - i) * 0.1 * k, (1.5 - i) * 0.38 * k); }); sample.updateMatrixWorld(true); sample.position.y = 1.7 + Math.sin(t * 1.5) * 0.08; sample.visible = t < wt('wetterfest,') - 0.15; });
    const LB = labels(camera, [
      { text: 'Gelcoat<small>glatte Außenhaut</small>', p: () => LG[0].localToWorld(V(-0.4, 0.3, 0.03)), lx: 260, ly: 560 },
      { text: 'Glasfasermatte<small>trägt die Last</small>', p: () => LG[1].localToWorld(V(0.5, 0.35, 0)), lx: 800, ly: 640 },
      { text: 'Kunstharz<small>bindet alles</small>', p: () => LG[2].localToWorld(V(0.45, -0.3, 0.05)), lx: 800, ly: 1180 },
    ]);
    // Regen auf den Flügel (wetterfest)
    const tRain = wt('wetterfest,') - 0.15;
    const rn = 1600, rg = new THREE.BufferGeometry(), rp = new Float32Array(rn * 6); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
    const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#dff4ff', transparent: true, opacity: 0.7 })); rain.frustumCulled = false; scene.add(rain);
    const rs = Array.from({ length: rn }, () => [rnd() * 14 - 2, rnd() * 10 - 5, rnd()]);
    const drops = []; for (let i = 0; i < 70; i++) { const d = add(new THREE.Mesh(sphere(0.035, 10), phys({ color: '#e8f8ff', roughness: 0, transmission: 0.9, thickness: 0.05, clearcoat: 1 })), scene, null, null, null, false); drops.push([d, rnd() * (WL - 0.6) + CORE + 0.3, (rnd() - 0.5) * 2.6, rnd()]); }
    ANIM.push((t) => { const on = t > tRain && t < tRain + 1.5; rain.visible = on; drops.forEach(([d, x, z, ph]) => { d.visible = on; const s = ((t * 0.5 + ph) % 1); d.position.set(x, Y1 + 0.03 - 0.0, z * (1 + s * 0.4)); });
      if (on) { rs.forEach(([x, z, ph], i) => { const y = 9 - ((t * 14 + ph * 9) % 9); rp.set([x, y, z, x - 0.05, y + 0.45, z], i * 6); }); rg.attributes.position.needsUpdate = true; } });
    // Fabrik (gepresst wie Autoteile) – Halle weit weg bei x=-500
    const FX = -500; const fab = new THREE.Group(); fab.position.set(FX, 0, 0); scene.add(fab);
    const flr = paving(FX - 18, FX + 18, -30, 30, 2, '#c7ccce', 4);
    add(new THREE.Mesh(new THREE.BoxGeometry(36.6, 12.2, 60.6), phys({ color: '#eef4f8', roughness: 0.6, side: THREE.BackSide })), fab, [0, 6, 0], null, null, false);
    for (let z = -26; z <= 26; z += 8) add(new THREE.Mesh(new THREE.BoxGeometry(30, 0.1, 2.4), new THREE.MeshBasicMaterial({ color: new THREE.Color('#eaf8ff').multiplyScalar(1.6) })), fab, [0, 11.9, z], null, null, false);
    for (let z = -24; z <= 24; z += 8) [-14, 14].forEach((x) => add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 11.8, 0.5), aqua), fab, [x, 5.95, z]));
    // Presse
    const press = new THREE.Group(); fab.add(press);
    [-4.2, 4.2].forEach((x) => add(new THREE.Mesh(new THREE.BoxGeometry(1.2, 9.5, 1.6), phys({ color: '#2f8cff', roughness: 0.25, clearcoat: 1, metalness: 0.3 })), press, [x, 4.75, 0]));
    add(new THREE.Mesh(rbox(10, 1.6, 2.4, 0.2), phys({ color: '#2f8cff', roughness: 0.25, clearcoat: 1, metalness: 0.3 })), press, [0, 9.4, 0]);
    add(new THREE.Mesh(rbox(8, 1.0, 6.5, 0.15), greyPaint), press, [0, 0.5, 0]);
    const lowerMold = new THREE.Mesh(extrudeX(shp(rrPts(-2.6, 2.6, 0, 1.6, 1.1)), 2.4, -1.2), phys({ color: '#8a96a0', metalness: 0.7, roughness: 0.25 })); lowerMold.rotation.y = Math.PI / 2; lowerMold.position.y = 1.0; press.add(lowerMold);
    const upper = new THREE.Group(); press.add(upper); add(new THREE.Mesh(rbox(7.6, 1.2, 3.2, 0.15), phys({ color: '#b8c4cc', metalness: 0.8, roughness: 0.2 })), upper, [0, 0, 0]);
    [-2.8, 2.8].forEach((x) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 4, 16), chrome), upper, [x, 2.2, 0]));
    const shellPart = new THREE.Mesh(extrudeX(shp(rrPts(-2.7, 2.7, 0.0, 1.7, 1.15).filter(([z, y]) => y < 1.65)), 2.6, -1.3), phys({ color: '#ffffff', roughness: 0.1, clearcoat: 1 })); shellPart.rotation.y = Math.PI / 2; press.add(shellPart);
    // Förderband mit fertigen Schalen
    add(new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 40), phys({ color: '#3a4652', roughness: 0.5 })), fab, [9, 0.45, 0]);
    add(new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.05, 40), phys({ color: '#20262c', roughness: 0.7 })), fab, [9, 0.92, 0]);
    const parts = []; for (let k = 0; k < 6; k++) { const p = new THREE.Mesh(extrudeX(shp(rrPts(-1.3, 1.3, 0, 0.9, 0.6).filter(([z, y]) => y < 0.86)), 1.4, -0.7), phys({ color: '#ffffff', roughness: 0.1, clearcoat: 1 })); fab.add(p); parts.push(p); }
    const tPress = wt('gepresst') - 0.25;
    ANIM.push((t) => { const d = sm(tPress, tPress + 0.35, t) - sm(tPress + 0.7, tPress + 1.2, t); upper.position.set(0, 7.4 - 4.7 * d, 0); shellPart.position.y = 1.0 + 1.6 + 0.02 + (t > tPress + 0.4 ? sm(tPress + 0.9, tPress + 1.4, t) * 1.2 : 0); shellPart.visible = t > tPress + 0.33;
      parts.forEach((p, k) => p.position.set(9, 0.95, -20 + ((t * 2.2 + k * 6.7) % 40))); });
    const fw = [person(1, FX + 6.2, 5.5, -0.8, 1.8), person(4, FX + 5.5, -6, -0.6, 1.75)];
    const fl = new THREE.PointLight('#ffffff', 60, 40, 1.5); fl.position.set(FX, 10, 6); scene.add(fl);
    const fsp = sparks(50); ANIM.push((t) => fsp.userData.at(t, V(FX - 3.4, 2.6, 1.6), t > tPress + 0.3 && t < tPress + 0.75, 0.6));
    grassTufts([[12, -12], [9, 14]], { n: 5000, r: 6, h: 0.16 });
    const kids = [person(0, 7.0, 3.4, 2.0, 1.15), person(5, 4.6, 4.2, -1.2, 1.2)]; ANIM.push((t) => { kids[0].position.y = Math.abs(Math.sin(t * 4.2)) * 0.32; kids[1].position.y = Math.abs(Math.sin(t * 4.2 + 1.5)) * 0.32; });
    bubbles(18, [-18, 18, 0.5, 12, -18, 18], 0.15, 0.4);
    CAMS = [
      { len: 2, f: (u) => ({ pos: sample.localToWorld(V(-2.6 + 0.25 * u, 0.55, 2.5 - 0.2 * u)), at: sample.localToWorld(V(0.15, 0, 0)), fov: 46 }) },          // Schichtmodell + Beschriftungen
      { f: (u) => ({ pos: V(CORE + WL + 3.2 - 0.3 * u, Y1 + 0.5, 3.8), at: V(CORE + WL - 1.5, Y1 - 0.2, 0), fov: 46 }) },                         // Regen perlt ab
      { f: (u) => ({ pos: V(FX - 11 + 1.5 * u, 4.5, 12 - u), at: V(FX, 3.5, 0), fov: 50 }) },                                                     // Presse in der Fabrik
      { f: (u) => ({ pos: V(11.5 - 0.4 * u, 0.4, -6.2 + 0.3 * u), at: V(3, 2.4, 0), fov: 54 }) },                                              // unter dem Flügel, Kinder spielen
      { f: (u) => ({ pos: lerpV(V(-24, 7, 22), V(-21, 6, 25), u), at: V(0, 2.5, 0), fov: 44 }) },                                                // Garten-Totale
    ];
    LABELS = (t, ci) => LB.update(ci === 0, t - SEG.start - 0.9);
  }

  if (IS('heute')) {
    // ---------- Moderne Küche heute (Raum bei x=300, Blick durchs Fenster auf Orangenhaine) – Frutiger-Aero-Look ----------
    const KX = 300; const R = new THREE.Group(); R.position.set(KX, 0, 0); scene.add(R);
    const IW = 3.5, ID = 2.5, IH = 2.8, WT = 0.15;               // Innenmaße (halbe Breite/Tiefe), Höhe, Wandstärke
    // Texturen
    const oak = canvasTex(1024, 1024, (g, w, h) => { const cols = ['#d9b07a', '#cfa46c', '#e0b985', '#c99c62', '#dcb27c'];
      for (let r = 0; r < 8; r++) { let x = -((r * 397) % 1024); while (x < w) { const L = 380 + ((r * 131 + x) % 260); g.fillStyle = cols[(r + Math.abs(x)) % cols.length]; g.fillRect(x, r * 128, L, 128);
        for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(120,80,40,${0.05 + rnd() * 0.08})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); const yy = r * 128 + rnd() * 128; g.moveTo(x, yy); g.bezierCurveTo(x + L * 0.3, yy + (rnd() - 0.5) * 20, x + L * 0.6, yy + (rnd() - 0.5) * 20, x + L, yy + (rnd() - 0.5) * 10); g.stroke(); }
        g.fillStyle = 'rgba(90,60,30,0.55)'; g.fillRect(x, r * 128, 3, 128); x += L; } g.fillStyle = 'rgba(90,60,30,0.6)'; g.fillRect(0, r * 128, w, 3); } });
    oak.wrapS = oak.wrapT = THREE.RepeatWrapping; oak.repeat.set(2.4, 2.4);
    const tiles = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#9fd6e6'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 64) { const gr = g.createLinearGradient(0, y, 0, y + 30);
      const c = rnd() < 0.18 ? ['#bff3ff', '#5cc7e8'] : ['#ffffff', '#e2f4fa']; gr.addColorStop(0, c[0]); gr.addColorStop(1, c[1]); g.fillStyle = gr; g.fillRect(x + 2, y + 2, 60, 28); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(x + 5, y + 4, 54, 4); } });
    tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(4.5, 1.1);
    const paint = canvasTex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f4fbff'); gr.addColorStop(1, '#d9eef6'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { const v = 200 + rnd() * 55; g.fillStyle = `rgba(${v},${v},${v},0.08)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } });
    const bubbleWall = canvasTex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#e9f8ff'); gr.addColorStop(1, '#bfe7f5'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { const x = rnd() * w, y = rnd() * h, r = 10 + rnd() * 50; g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, 7); g.fill(); }
      g.strokeStyle = 'rgba(95,209,58,0.5)'; g.lineWidth = 6; for (let k = 0; k < 3; k++) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * 0.82 + k * 18 + Math.sin(x * 0.012 + k) * 14); g.stroke(); } });
    const stone = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#f3f5f6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { const v = 170 + rnd() * 70; g.fillStyle = `rgba(${v},${v + 5},${v + 8},0.35)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } });
    stone.wrapS = stone.wrapT = THREE.RepeatWrapping; stone.repeat.set(6, 1);
    const wallM = phys({ map: paint, roughness: 0.75 }), floorM = phys({ map: oak, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.15 });
    const cabM = phys({ color: '#fbfdff', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }), carcM = phys({ color: '#e8eef2', roughness: 0.4 });
    const topM = phys({ map: stone, roughness: 0.12, clearcoat: 1 }), handleM = phys({ color: '#3fc6ee', roughness: 0.1, clearcoat: 1, metalness: 0.2 });
    const steel = phys({ color: '#dfe6ea', metalness: 0.9, roughness: 0.22 });
    // Boden, Decke, Wände (Rückwand mit Fensteröffnung)
    add(new THREE.Mesh(new THREE.BoxGeometry(2 * IW, 0.06, 2 * ID), floorM), R, [0, 0.03, 0]);
    add(new THREE.Mesh(new THREE.BoxGeometry(2 * IW, 0.12, 2 * ID), phys({ color: '#f8fcff', roughness: 0.8 })), R, [0, IH + 0.06, 0]);
    const wall = (w, h, x, y, z, ry = 0, m = wallM) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, WT), m), R, [x, y, z], [0, ry, 0]);
    const WX0 = -1.3, WX1 = 1.3, WY0 = 1.2, WY1 = 2.45;          // Fensteröffnung
    wall(IW + WX0, IH + 0.12, (-IW + WX0) / 2, (IH + 0.12) / 2, -ID - WT / 2); wall(IW - WX1, IH + 0.12, (IW + WX1) / 2, (IH + 0.12) / 2, -ID - WT / 2);
    wall(WX1 - WX0, WY0, 0, WY0 / 2, -ID - WT / 2); wall(WX1 - WX0, IH + 0.12 - WY1, 0, (IH + 0.12 + WY1) / 2, -ID - WT / 2);
    const bw = phys({ map: bubbleWall, roughness: 0.5, clearcoat: 0.3 });
    wall(2 * ID + 2 * WT, IH + 0.12, -IW - WT / 2, (IH + 0.12) / 2, 0, Math.PI / 2, bw); wall(2 * ID + 2 * WT, IH + 0.12, IW + WT / 2, (IH + 0.12) / 2, 0, Math.PI / 2);
    wall(2 * IW, IH + 0.12, 0, (IH + 0.12) / 2, ID + WT / 2);
    // Fenster: Chromrahmen, Glas, Sprosse, Fensterbank
    add(new THREE.Mesh(new THREE.PlaneGeometry(WX1 - WX0, WY1 - WY0), winGlass), R, [0, (WY0 + WY1) / 2, -ID - WT / 2]);
    [[WX1 - WX0 + 0.1, 0.06, 0, WY0], [WX1 - WX0 + 0.1, 0.06, 0, WY1], [0.06, WY1 - WY0, WX0, (WY0 + WY1) / 2], [0.06, WY1 - WY0, WX1, (WY0 + WY1) / 2], [0.04, WY1 - WY0, 0, (WY0 + WY1) / 2]]
      .forEach(([w, h, x, y]) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), chrome), R, [x, y, -ID - 0.02]));
    // Unterschränke an der Rückwand (Spüle unter dem Fenster), Kühlschrank rechts
    const CZ0 = -ID, CZ1 = -ID + 0.6, CH = 0.86;
    add(new THREE.Mesh(new THREE.BoxGeometry(5.9, CH, 0.58), carcM), R, [-0.5, 0.06 + CH / 2, (CZ0 + CZ1) / 2 - 0.01]);
    for (let k = 0; k < 9; k++) { const x0 = -3.42 + k * 0.655; add(new THREE.Mesh(rbox(0.63, CH - 0.04, 0.025, 0.012), cabM), R, [x0 + 0.315, 0.06 + CH / 2, CZ1 + 0.012]);
      add(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.022, 0.03), handleM), R, [x0 + 0.315, 0.06 + CH - 0.09, CZ1 + 0.045]); }
    add(new THREE.Mesh(new THREE.BoxGeometry(5.98, 0.045, 0.68), topM), R, [-0.5, 0.06 + CH + 0.0225, (CZ0 + CZ1) / 2 + 0.03]);
    add(new THREE.Mesh(new THREE.BoxGeometry(5.98, 0.02, 0.012), aeroGreen), R, [-0.5, 0.06 + CH + 0.0225, CZ1 + 0.077]);
    const TOP = 0.06 + CH + 0.045;
    // Fliesenspiegel zwischen Arbeitsplatte und Oberschränken (vor der Wand, nicht bündig)
    add(new THREE.Mesh(new THREE.BoxGeometry(5.98, WY0 - 0.04 - TOP, 0.02), phys({ map: tiles, roughness: 0.08, clearcoat: 1 })), R, [-0.5, (TOP + WY0 - 0.04) / 2, -ID + 0.012]);
    [[-3.47 + (3.47 + WX0 - 0.06) / 2, -3.47, WX0 - 0.06], [WX1 + 0.06 + (2.52 - WX1 - 0.06) / 2, WX1 + 0.06, 2.52]].forEach(([cx, x0, x1]) =>
      add(new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, WY1 + 0.25 - WY0, 0.02), phys({ map: tiles, roughness: 0.08, clearcoat: 1 })), R, [cx, (WY0 + WY1 + 0.25) / 2 - 0.0, -ID + 0.012]));
    // Spülbecken + Armatur
    add(new THREE.Mesh(rbox(0.7, 0.03, 0.42, 0.01), steel), R, [0, TOP + 0.005, -ID + 0.3]);
    add(new THREE.Mesh(rbox(0.6, 0.02, 0.34, 0.01), phys({ color: '#9aa8b0', metalness: 0.8, roughness: 0.35 })), R, [0, TOP + 0.03, -ID + 0.3]);
    const faucet = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(0, 0, 0), V(0, 0.42, 0), V(0, 0.36, 0.2)), 16, 0.018, 10), chrome); faucet.position.set(0, TOP, -ID + 0.08); R.add(faucet);
    // Oberschränke links + rechts vom Fenster (Glastüren mit Aqua-Schimmer)
    [[-2.4, 1.9], [1.95, 1.1]].forEach(([cx, w]) => { add(new THREE.Mesh(new THREE.BoxGeometry(w, 0.75, 0.36), carcM), R, [cx, 2.05, -ID + 0.2]);
      const n = Math.round(w / 0.55); for (let k = 0; k < n; k++) { const dx = cx - w / 2 + (k + 0.5) * w / n;
        add(new THREE.Mesh(rbox(w / n - 0.02, 0.72, 0.022, 0.012), phys({ color: '#d9f4ff', roughness: 0.05, transparent: true, opacity: 0.75, clearcoat: 1 })), R, [dx, 2.05, -ID + 0.392]);
        add(new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.2, 0.03), handleM), R, [dx + (k % 2 ? -1 : 1) * (w / n / 2 - 0.07), 1.82, -ID + 0.42]); } });
    // Kühlschrank (Edelstahl) ganz rechts
    add(new THREE.Mesh(rbox(0.86, 2.1, 0.68, 0.03), steel), R, [3.0, 0.06 + 1.05, -ID + 0.36]);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.9, 0.04), chrome), R, [2.62, 1.2, -ID + 0.72]);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.01, 0.02), phys({ color: '#7f8a94', roughness: 0.4 })), R, [3.0, 1.45, -ID + 0.705]);
    // Mikrowelle heute (rechts auf der Arbeitsplatte)
    const mw2 = new THREE.Group(); mw2.position.set(1.75, TOP, -ID + 0.3); R.add(mw2);
    add(new THREE.Mesh(rbox(0.56, 0.34, 0.4, 0.03), phys({ color: '#26323c', roughness: 0.15, metalness: 0.5, clearcoat: 1 })), mw2, [0, 0.17, 0]);
    const mwIn2 = new THREE.MeshBasicMaterial({ color: '#ffb45a' }); add(new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.22), mwIn2), mw2, [-0.06, 0.17, 0.205], null, null, false);
    add(new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.26), phys({ color: '#0b1a26', roughness: 0.02, transparent: true, opacity: 0.45, clearcoat: 1 })), mw2, [-0.06, 0.17, 0.215], null, null, false);
    const disp = new THREE.MeshBasicMaterial({ color: new THREE.Color('#5fd13a').multiplyScalar(1.6) }); add(new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.035), disp), mw2, [0.19, 0.26, 0.205], null, null, false);
    const mwL = new THREE.PointLight('#ffb060', 1.5, 1.2, 2); mwL.position.set(-0.06, 0.17, 0.1); mw2.add(mwL);
    // Wasserkocher, Obstschale aus Glas mit Orangen, Schneidebrett
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.24, 24), phys({ color: '#5fd13a', roughness: 0.15, clearcoat: 1 })), R, [-1.9, TOP + 0.12, -ID + 0.3]);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), phys({ color: '#cff2ff', roughness: 0, transparent: true, opacity: 0.4, clearcoat: 1, side: THREE.DoubleSide })), R, [-1.0, TOP + 0.2, -ID + 0.34]);
    [[-1.05, 0.03], [-0.94, -0.04], [-1.0, 0.08], [-0.92, 0.06]].forEach(([x, z], i) => add(new THREE.Mesh(sphere(0.055, 20), phys({ color: '#ff9a1f', roughness: 0.35, clearcoat: 0.6 })), R, [x, TOP + 0.06 + (i === 2 ? 0.06 : 0), -ID + 0.34 + z]));
    add(new THREE.Mesh(rbox(0.42, 0.025, 0.28, 0.01), woodM), R, [-2.7, TOP + 0.013, -ID + 0.32]);
    // Pflanzen auf der Fensterbank (Topf + Blätter, stehen sichtbar AUF der Platte)
    const pot = (x, z, s2 = 1) => { add(new THREE.Mesh(new THREE.CylinderGeometry(0.075 * s2, 0.06 * s2, 0.13 * s2, 20), phys({ color: '#d9734a', roughness: 0.6 })), R, [x, TOP + 0.065 * s2, z]);
      for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28; const leaf = add(new THREE.Mesh(sphere(0.06 * s2, 12), phys({ color: '#4fb83a', roughness: 0.4, clearcoat: 0.6 })), R, [x + Math.cos(a) * 0.05 * s2, TOP + (0.17 + (k % 3) * 0.04) * s2, z + Math.sin(a) * 0.05 * s2], [0, a, 0.5], [0.6, 1.4, 0.35]); } };
    pot(-0.75, -ID + 0.12, 1.1); pot(0.7, -ID + 0.12, 0.9); pot(-3.15, -ID + 0.15, 1.3);
    // Hängeleuchten (Aero-Kuppeln) + Esstisch mit Stühlen vorne links
    const shade = phys({ color: '#3fc6ee', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85 });
    [[-2.75, 1.0], [-1.85, 1.0]].forEach(([x, z]) => { add(new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.7, 6), chrome), R, [x, IH - 0.35, z]);
      add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), shade), R, [x, IH - 0.72, z]);
      add(new THREE.Mesh(sphere(0.06, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff4d8').multiplyScalar(2) })), R, [x, IH - 0.74, z]);
      const pl = new THREE.PointLight('#ffe9c8', 1.6, 4, 1.8); pl.position.set(KX + x, IH - 0.85, z); scene.add(pl); });
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.04, 40), cabM), R, [-2.3, 0.76, 1.0]);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.7, 16), chrome), R, [-2.3, 0.41, 1.0]);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 32), chrome), R, [-2.3, 0.07, 1.0]);
    [[-3.05, 1.0, Math.PI / 2], [-1.5, 1.0, -Math.PI / 2], [-2.3, 1.85, Math.PI]].forEach(([x, z, r], i) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = r; R.add(c);
      add(new THREE.Mesh(rbox(0.42, 0.06, 0.42, 0.04), phys({ color: ['#ff8a3a', '#3fb6ff', '#5fd13a'][i], roughness: 0.2, clearcoat: 1 })), c, [0, 0.47, 0]);
      add(new THREE.Mesh(rbox(0.42, 0.42, 0.05, 0.04), phys({ color: ['#ff8a3a', '#3fb6ff', '#5fd13a'][i], roughness: 0.2, clearcoat: 1 })), c, [0, 0.72, -0.19]);
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 8), chrome), c, [0, 0.23, 0]); });
    // Wanduhr an der rechten Wand
    const clock = canvasTex(256, 256, (g) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#3fc6ee'; g.lineWidth = 12; g.stroke();
      g.fillStyle = '#1d2f40'; for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28; g.fillRect(128 + Math.cos(a) * 95 - 4, 128 + Math.sin(a) * 95 - 4, 8, 8); } g.lineWidth = 8; g.strokeStyle = '#1d2f40'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 60); g.moveTo(128, 128); g.lineTo(180, 140); g.stroke(); });
    add(new THREE.Mesh(new THREE.CircleGeometry(0.22, 40), new THREE.MeshBasicMaterial({ map: clock })), R, [IW - 0.03, 2.1, 0.6], [0, -Math.PI / 2, 0], null, false);
    // Glasmensch vor der Mikrowelle (steht frei im Raum, vor der Arbeitsplatte)
    const cook = person(0, KX + 2.25, -1.2, -2.7, 1.75);
    // Licht: eigene Sonne durchs Fenster (Schatten im Raum), gedämpftes Himmelslicht innen, Deckenfläche
    const SUN2 = sunLight([KX - 10, 11, -22], '#ffe2b8', 3.4, 6, [KX, 0.5, 0], 60); SUN2.visible = false;
    const ceil = new THREE.RectAreaLight('#fff6ea', 1.6, 4, 2.5); ceil.position.set(KX, IH - 0.02, 0); ceil.lookAt(KX, 0, 0); scene.add(ceil);
    const tKitchenEnd = SEG.start + 3.0, tPing = wt('Mikrowelle') + 0.4;
    ANIM.push((t) => { const inK = t < tKitchenEnd; SUN.visible = !inK; SUN2.visible = inK; HEMI.intensity = inK ? 0.45 : 1.1; ceil.visible = inK;
      const on = t < tPing; mwIn2.color.set(on ? '#ffb45a' : '#2a2018'); mwL.intensity = on ? 1.5 : 0; disp.color.set(new THREE.Color(on ? '#5fd13a' : '#ffffff').multiplyScalar(t > tPing && (t * 4 % 1) < 0.5 ? 2 : 1.4)); });
    bubbles(12, [KX - 3, KX + 3, 0.4, 2.6, -2, 2], 0.04, 0.1);
    CAMS = [
      { f: (u) => ({ pos: V(KX + 0.45 + 0.1 * u, 1.55, 0.35 - 0.12 * u), at: V(KX + 1.8, 1.2, -2.1), fov: 46, near: 0.05, far: 500 }) },  // Mikrowelle heute, Glasmensch daneben
      { f: (u) => ({ pos: V(KX - 1.1 + 0.3 * u, 1.75, 2.3 - 0.15 * u), at: V(KX + 0.3, 1.25, -2.2), fov: 54, near: 0.05, far: 500 }) },    // ganze Küche mit Fenster
      { f: (u) => ({ pos: V(-32, 5 + 22 * ease(u), 42), at: V(-32, 0, -30), fov: 46 }) },                                         // Kamera steigt über der Straße
      { f: (u) => ({ pos: V(-8 + 6 * u, 70, 48), at: V(0, 0, 0), fov: 42 }) },                                                       // nur gewöhnliche Häuser
    ];
  }
}

// =====================================================================
// LABOR (1954, MIT): Professor, Brief von Monsanto, Modell, Kalender, Geldzähler
// =====================================================================
if (IS('labor')) {
  const room = new THREE.Group(); scene.add(room);
  const wallM = phys({ color: '#f2f7fa', roughness: 0.6, side: THREE.BackSide });
  add(new THREE.Mesh(new THREE.BoxGeometry(12, 4.3, 9), wallM), room, [0, 2.1, 0], null, null, false);
  add(new THREE.Mesh(new THREE.BoxGeometry(11.9, 0.04, 8.9), phys({ map: (() => { const t = tileTex('#e9eef0', 'rgba(150,160,165,0.5)', 64); t.repeat.set(6, 4.5); return t; })(), roughness: 0.35, clearcoat: 0.6 })), room, [0, 0.03, 0], null, null, false);
  // Panoramafenster (Rückwand z=-4.5) mit Aero-Bild weit dahinter
  const bd = await new THREE.TextureLoader().loadAsync('./backdrop.jpg'); bd.colorSpace = THREE.SRGBColorSpace;
  const bdm = new THREE.Mesh(new THREE.PlaneGeometry(90, 56), new THREE.MeshBasicMaterial({ map: bd, color: new THREE.Color(1.25, 1.25, 1.25), fog: false })); bdm.position.set(0, 9, -45); scene.add(bdm);
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 2.6), winGlass); hole.position.set(0, 2.35, -4.38); scene.add(hole);
  // Rückwand mit Fensteröffnung: Wand als Rahmen (vier Teile vor der BackSide-Box)
  const fr = phys({ color: '#f2f7fa', roughness: 0.6 });
  add(new THREE.Mesh(new THREE.BoxGeometry(11.9, 1.0, 0.2), fr), room, [0, 0.55, -4.38]); add(new THREE.Mesh(new THREE.BoxGeometry(11.9, 0.55, 0.2), fr), room, [0, 3.875, -4.38]);
  add(new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.6, 0.2), fr), room, [-5.22, 2.35, -4.38]); add(new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.6, 0.2), fr), room, [5.22, 2.35, -4.38]);
  [-3, -1, 1, 3].forEach((x) => add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.6, 0.1), chrome), room, [x, 2.3, -4.35]));
  // dahinter: dunkle Box ausblenden – die Rückwand der Raum-Box hat ein Loch? -> Raum-Box hinten offen machen
  room.children[0].geometry = (() => { const g = new THREE.BoxGeometry(12, 4.3, 9); const idx = g.index.array; const keep = []; for (let i = 0; i < idx.length; i += 3) { const n = g.attributes.normal.getZ(idx[i]); if (n < -0.5) continue; keep.push(idx[i], idx[i + 1], idx[i + 2]); } g.setIndex(keep); return g; })();
  // Labortisch
  const tb = new THREE.Group(); tb.position.set(0.6, 0, -1.2); room.add(tb);
  add(new THREE.Mesh(rbox(3.4, 0.08, 1.4, 0.03), phys({ color: '#ffffff', roughness: 0.2, clearcoat: 1 })), tb, [0, 0.95, 0]);
  [[-1.55, -0.6], [1.55, -0.6], [-1.55, 0.6], [1.55, 0.6]].forEach(([x, z]) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.95, 10), chrome), tb, [x, 0.47, z]));
  // Modell des Hauses auf dem Tisch (Maßstab 1:40)
  const model = makeHouse({}); scene.remove(model); model.scale.setScalar(1 / 40); model.position.set(0.5, 1.029, 0); tb.add(model);
  const mWings = model.userData.wings; mWings.forEach((w) => (w.visible = false));
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.38, 0.03, 32), phys({ color: '#5fd13a', roughness: 0.3, clearcoat: 1 })), tb, [0.5, 1.008, 0]);
  // Glaskolben, Bücher
  [[-1.2, 0.2, '#5fd13a'], [-0.95, -0.25, '#3fb6ff'], [-1.4, -0.3, '#ff8a3a']].forEach(([x, z, c]) => { add(new THREE.Mesh(sphere(0.11, 24), phys({ color: '#e8f8ff', roughness: 0, transparent: true, opacity: 0.35, clearcoat: 1 })), tb, [x, 1.1, z]); add(new THREE.Mesh(sphere(0.085, 20), phys({ color: c, roughness: 0.1, transparent: true, opacity: 0.8 })), tb, [x, 1.08, z]); add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.18, 12), phys({ color: '#e8f8ff', transparent: true, opacity: 0.4 })), tb, [x, 1.27, z]); });
  // Tafel mit Kreuz-Grundriss (linke Wand)
  const board = canvasTex(1024, 640, (g, w, h) => { g.fillStyle = '#25543a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 6;
    const c = [w * 0.38, h * 0.5], s = 70; g.strokeRect(c[0] - s, c[1] - s, 2 * s, 2 * s); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { if (dx) g.strokeRect(c[0] + dx * s + (dx < 0 ? -2.2 * s : 0), c[1] - s, 2.2 * s, 2 * s); else g.strokeRect(c[0] - s, c[1] + dy * s + (dy < 0 ? -2.2 * s : 0), 2 * s, 2.2 * s); });
    g.fillStyle = 'white'; g.font = 'bold 54px Nunito, sans-serif'; g.fillText('HAUS AUS', w * 0.66, h * 0.32); g.fillText('KUNSTSTOFF', w * 0.66, h * 0.43); g.font = '40px Nunito, sans-serif'; g.fillText('119 m²', w * 0.7, h * 0.6); g.fillText('4 Flügel', w * 0.7, h * 0.7); });
  add(new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.25), new THREE.MeshPhysicalMaterial({ map: board, roughness: 0.6 })), room, [-5.9, 2.2, -0.5], [0, Math.PI / 2, 0], null, false);
  add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.4, 3.8), chrome), room, [-5.99, 2.2, -0.5]);
  // Kalender + Monitor (rechte Wand)
  const cal = {}; ['1954', '1955', '1956', '1957'].forEach((y) => (cal[y] = signTex([y, 'MIT · Cambridge'], { w: 512, h: 600, bg: '#ffffff', fg: '#c0392b', font: 160, sub: 44 })));
  const calM = new THREE.MeshBasicMaterial({ map: cal['1954'], color: '#dddddd' }); add(new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.64), calM), room, [5.95, 3.75, -2.2], [0, -Math.PI / 2, 0], null, false);
  const monC = document.createElement('canvas'); monC.width = 1024; monC.height = 640; const monT = new THREE.CanvasTexture(monC); monT.colorSpace = THREE.SRGBColorSpace;
  const drawMon = (val) => { const g = monC.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, '#9fe6ff'); gr.addColorStop(1, '#1d6fc0'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 640);
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.font = 'bold 64px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('FORSCHUNG', 512, 170);
    g.fillStyle = '#ffffff'; g.font = 'bold 150px Nunito, sans-serif'; g.fillText(val.toLocaleString('de-DE') + ' $', 512, 400); g.fillStyle = '#5fd13a'; g.fillRect(112, 470, 800 * Math.min(1, val / 1e6), 40); g.strokeStyle = 'white'; g.lineWidth = 4; g.strokeRect(112, 470, 800, 40); monT.needsUpdate = true; };
  const mon = new THREE.Group(); mon.position.set(5.9, 2.5, -2.2); mon.rotation.y = -Math.PI / 2; room.add(mon);
  add(new THREE.Mesh(rbox(2.3, 1.5, 0.1, 0.06), phys({ color: '#f6fafd', roughness: 0.2, clearcoat: 1 })), mon, [0, 0, 0]);
  add(new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.31), new THREE.MeshBasicMaterial({ map: monT, toneMapped: false })), mon, [0, 0, 0.075], null, null, false);
  // Aquarium-Regal hinten links
  add(new THREE.Mesh(rbox(1.6, 0.9, 0.6, 0.05), phys({ color: '#bfeeff', roughness: 0, transparent: true, opacity: 0.45, clearcoat: 1 })), room, [-4.2, 1.5, -3.6]);
  add(new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.05, 0.7), phys({ color: '#ffffff', roughness: 0.3 })), room, [-4.2, 0.52, -3.6]);
  // Brief von Monsanto (in der linken Hand des Professors, 'present')
  const letterT = canvasTex(512, 680, (g, w, h) => { g.fillStyle = '#fbfbf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a6fc0'; g.font = 'bold 54px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('MONSANTO', w / 2, 90);
    g.font = '28px Nunito, sans-serif'; g.fillText('Chemical Company · 1954', w / 2, 132); g.fillStyle = '#333'; g.font = 'bold 46px Nunito, sans-serif'; ['Könnt ihr', 'ein Haus aus', 'Plastik bauen?'].forEach((l, i) => g.fillText(l, w / 2, 290 + i * 70));
    g.fillStyle = 'rgba(0,0,0,0.2)'; for (let y = 520; y < 640; y += 24) g.fillRect(60, y, w - 120 - (y % 48), 6); });
  const P = { present: makeProfessor('present'), look: makeProfessor('look'), tinker: makeProfessor('tinker'), cheer: makeProfessor('cheer') };
  Object.values(P).forEach((p) => { p.position.set(-0.6, 0, -0.1); p.rotation.y = 0.35; scene.add(p); p.scale.setScalar(0.95); });
  P.tinker.position.set(0.7, 0, -2.45); P.tinker.rotation.y = 0.0;
  P.present.userData.la.traverse((c) => { if (c.isMesh && c.material.color && c.material.color.getHexString() === '2aa8e8') { c.material = new THREE.MeshPhysicalMaterial({ map: letterT, roughness: 0.6 }); c.scale.set(1.35, 1.35, 1); } });
  const tR = wt('Monsanto') - 0.1, tLook = SEG.start + 4.5, tTink = SEG.start + 6.0, tCal = wt('Jahre') - 0.3, tCheer = SEG.start + 9.0;
  const tsp = sparks(50);
  ANIM.push((t) => { const which = t < tLook ? 'present' : t < tTink ? 'look' : t < tCheer ? 'tinker' : 'cheer'; Object.entries(P).forEach(([k, p]) => (p.visible = k === which));
    if (which === 'cheer') { const w = Math.sin(t * 9) * 0.3; P.cheer.userData.la.rotation.z = -2.55 + w; P.cheer.userData.ra.rotation.z = 2.55 - w; }
    // Modell wächst beim Schrauben Flügel für Flügel
    mWings.forEach((w, i) => (w.visible = t > tTink + 0.25 + i * 0.35));
    tsp.userData.at(t, V(0.6 + 0.5 * 1 + 0.12, 1.12, -1.2 + 0.1), which === 'tinker' && t < tTink + 1.8, 0.35);
    const yy = t < tCal ? 1954 : 1954 + Math.min(3, Math.floor((t - tCal) / 0.35)); calM.map = cal[String(yy)];
    const v = t < wt('eine') - 0.3 ? 0 : Math.min(1e6, Math.round(1e6 * sm(wt('eine') - 0.3, tCheer, t) / 1000) * 1000); drawMon(v); });
  const L1 = new THREE.RectAreaLight('#ffffff', 2.2, 6, 3); L1.position.set(0, 4.15, 0.5); L1.lookAt(0, 0, 0.5); scene.add(L1);
  const sunL = sunLight([3, 9, -14], '#ffd9a0', 2.6, 8, [0, 0, 0], 40);
  scene.add(new THREE.HemisphereLight('#fff6e8', '#b8c4c8', 0.55)); renderer.toneMappingExposure = 0.8;
  const rimL = new THREE.SpotLight('#ffe7c2', 22, 10, 0.6, 0.6, 1.5); rimL.position.set(2.5, 3.6, -3); rimL.target.position.set(-0.5, 1.5, 0); scene.add(rimL, rimL.target);
  bubbles(10, [-5, 5, 0.5, 3.8, -3.5, 3], 0.05, 0.14);
  CAMS = [
    { f: (u) => ({ pos: lerpV(V(3.6, 1.9, 4.6), V(3.2, 1.85, 4.1), u), at: V(-0.3, 1.4, -1.0), fov: 46, near: 0.03 }) },               // Labor-Totale, Professor liest
    { f: (u) => ({ pos: V(0.9 - 0.1 * u, 1.5, 4.2 - 0.25 * u), at: V(-0.6, 1.35, -0.1), fov: 40, near: 0.03 }) },                       // Brief (Kopf + Schultern im Bild)
    { f: (u) => ({ pos: V(1.0 - 0.2 * u, 1.85, 2.8), at: V(-4.6, 1.9, -0.7), fov: 48, near: 0.03 }) },                                  // Tafel mit Kreuz-Grundriss – Professor im Bild
    { f: (u) => ({ pos: V(0.6, 1.75 - 0.05 * u, 3.6 - 0.25 * u), at: V(-0.6, 1.6, -0.1), fov: 40, near: 0.03 }) },                      // Professor schaut überrascht
    { f: (u) => ({ pos: V(1.9 - 0.15 * u, 1.75, 1.3 - 0.15 * u), at: V(0.8, 1.3, -1.7), fov: 46, near: 0.03 }) },                       // schraubt am Modell, Funken
    { f: (u) => ({ pos: V(1.6 + 0.3 * u, 2.7, -1.6), at: V(5.9, 2.95, -2.2), fov: 50, near: 0.03 }) },                                  // Kalender + Geldzähler
    { f: (u) => ({ pos: lerpV(V(2.2, 1.7, 3.3), V(2.0, 1.75, 3.0), u), at: V(-0.6, 1.5, -0.2), fov: 44, near: 0.03 }) },               // Jubel
  ];
  composerOpts = { cool: [-0.005, 0.0, 0.01], warm: [0.04, 0.02, -0.02], sat: 1.1 };
}

// =====================================================================
// FREIZEITPARK (park, bruch, abriss, beet) – generischer Park ohne Figuren/Logos
// =====================================================================
if (IS('park', 'bruch', 'abriss', 'beet')) {
  const BEET = S === 'beet';
  farmland();
  scene.add(new THREE.HemisphereLight(GREY ? '#c4ccd6' : '#cfeaff', '#6f8f5a', GREY ? 1.4 : 1.1));
  sunLight([-40, 55, 30], GREY ? '#d8dee6' : '#ffe2b8', GREY ? 2.6 : 4.2, 45, [0, 0, 0]);
  // Wegeflächen + Rasenstücke + Blumenbeete
  paving(-120, 120, -120, 120, 1, '#e4dccb', 4);
  [[-60, -14, 14, 60], [14, 60, 14, 60], [-60, -14, -60, -14], [14, 60, -60, -14], [-110, -70, -110, 110], [70, 110, -110, 110]].forEach(([a, b, c, d]) => lawn(a, b, c, d, 2, '#5aac38'));
  const pk = []; for (let i = 0; i < 260; i++) { const x = (rnd() - 0.5) * 230, z = (rnd() - 0.5) * 230; if (Math.abs(x) < 16 && Math.abs(z) < 16) continue; if (Math.abs(x) < 6 || Math.abs(z) < 6) continue; pk.push([x, z, 1 + rnd() * 6, rnd() < 0.5 ? 1 : 0]); }
  trees(pk);
  const pl = []; for (let k = -5; k <= 5; k++) { pl.push([k * 18, -9], [k * 18, 9], [-9, k * 18], [9, k * 18]); }
  pl.forEach(([x, z], i) => { if (Math.hypot(x, z) > 13) palm(x, z, 8 + (i % 4), 0.05 + (i % 3) * 0.04, i); });
  flowers(-30, 30, 6, 500); flowers(30, 30, 6, 500); flowers(-30, -30, 6, 500); flowers(30, -30, 6, 500);
  // Fahnen + Laternen entlang der Wege
  for (let k = -4; k <= 4; k++) [-1, 1].forEach((s) => { const x = k * 14, z = s * 6.5; if (Math.abs(x) < 15) return;
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 6, 8), chrome), scene, [x, 3, z]);
    const fl = add(new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.7), phys({ color: GREY ? '#a0acb8' : ['#ff5fa8', '#3fb6ff', '#ffd23a', '#5fd13a'][(k + 8) % 4], roughness: 0.5, side: THREE.DoubleSide })), scene, [x + 0.6, 5.6, z], null, null, false);
    ANIM.push((t) => { fl.rotation.y = Math.sin(t * 3 + k) * 0.25; }); });
  // entfernte Pavillons (generisch, keine Parkbauten nachgebaut)
  [[-55, -45, '#ffd6e8'], [60, -50, '#d8ecf6'], [-60, 52, '#e2f1d6'], [58, 55, '#fff4d6']].forEach(([x, z, c]) => { add(new THREE.Mesh(new THREE.CylinderGeometry(6, 6.5, 4, 24), phys({ color: GREY ? '#c4ccd4' : c, roughness: 0.4 })), scene, [x, 2, z]); add(new THREE.Mesh(new THREE.ConeGeometry(7.5, 4, 24), phys({ color: GREY ? '#8a96a2' : '#3fb6ff', roughness: 0.3, clearcoat: 1 })), scene, [x, 6, z]); });

  if (!BEET) {
    const Hh = makeHouse(); const Wg = Hh.userData.wings;
    hedge(-12, -8, 6); hedge(12, -8, 6); flowers(-8, 9, 2.2); flowers(9, 9, 2.2);
    if (IS('park', 'bruch')) {
      // Warteschlange: Glasmenschen laufen über die Treppe hinein
      const q = [[3.3, 30], [3.3, 14], [3.3, 7.5], [3.3, 3.0]];
      const stairY = (x, z) => Math.min(1, Math.max(0, (5.9 - z) / (5.9 - 3.05))) * 1.18;   // Stufen von z=5,9 (unten) bis Podest z=3,05 (oben)
      for (let i = 0; i < 18; i++) walker(i, [[3.3, 40], [3.3, 10], [3.3, 5.6], [3.3, 2.6]], 1.0, i * 2.4, 1.7 + (i % 3) * 0.08, stairY, (x, z) => z < 2.75);
      // Ausgang auf der anderen Seite: Menschen strömen weg
      for (let i = 0; i < 12; i++) walker(i + 20, [[-3.3, -3], [-3.3, -12], [-1, -30], [6, -60]], 1.1, i * 3.1, 1.75);
      // Besucherzähler-Schild am Eingang
      const cc = document.createElement('canvas'); cc.width = 1024; cc.height = 400; const ct = new THREE.CanvasTexture(cc); ct.colorSpace = THREE.SRGBColorSpace;
      const drawC = (n) => { const g = cc.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 400); gr.addColorStop(0, GREY ? '#c8d0d8' : '#9fe6ff'); gr.addColorStop(1, GREY ? '#6a7682' : '#1d6fc0'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 400);
        g.fillStyle = 'white'; g.textAlign = 'center'; g.font = 'bold 70px Nunito, sans-serif'; g.fillText('BESUCHER', 512, 110); g.font = 'bold 170px Nunito, sans-serif'; g.fillText(n.toLocaleString('de-DE'), 512, 310); ct.needsUpdate = true; };
      const sg = new THREE.Group(); sg.position.set(6.6, 0, 9); sg.rotation.y = -0.5; scene.add(sg);
      [-1.6, 1.6].forEach((x) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.4, 10), chrome), sg, [x, 1.7, 0]));
      add(new THREE.Mesh(rbox(3.6, 1.5, 0.15, 0.08), phys({ color: '#ffffff', roughness: 0.2, clearcoat: 1 })), sg, [0, 3.2, 0]);
      add(new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.29), new THREE.MeshBasicMaterial({ map: ct, toneMapped: false })), sg, [0, 3.2, 0.11], null, null, false);
      // Drehkreuz vor der Treppe
      const tk = new THREE.Group(); tk.position.set(3.3, 0, 9.5); scene.add(tk);
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 1.0, 16), chrome), tk, [0.8, 0.5, 0]);
      const arms = new THREE.Group(); arms.position.set(0.8, 0.9, 0); tk.add(arms); for (let k = 0; k < 3; k++) add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 8), aqua), arms, [0, 0, 0], [0, k * 2.09, Math.PI / 2]).geometry.translate(0, 0.4, 0);
      if (S === 'park') { const tc0 = wt('Über') - 0.2, tc1 = wt('hindurch.') + 0.2;
        ANIM.push((t) => { const v = t < tc0 ? Math.round(435000 * sm(SEG.start, tc0, t) / 100) * 100 : 435000 + Math.round((20000000 - 435000) * sm(tc0, tc1, t) ** 1.6 / 1000) * 1000; drawC(Math.min(20000000, v)); arms.rotation.y = -t * 6; }); }
      else drawC(20000000);
    }
    if (S === 'park') {
      const prof = makeProfessor('cheer'); prof.position.set(-2.2, 0, 11.5); prof.rotation.y = 0.25; scene.add(prof);
      ANIM.push((t) => { const w = Math.sin(t * 9) * 0.3; prof.userData.la.rotation.z = -2.55 + w; prof.userData.ra.rotation.z = 2.55 - w; });
      bubbles(20, [-16, 16, 0.5, 12, -10, 20], 0.15, 0.4);
      CAMS = [
        { f: (u) => ({ pos: lerpV(V(-24, 10, 30), V(-20, 9, 27), u), at: V(0, 2.5, 4), fov: 44 }) },                    // Haus im Park, Schlange
        { f: (u) => ({ pos: V(9.5 - 0.5 * u, 2.2, 16 - 1.0 * u), at: V(3.3, 1.4, 5), fov: 46 }) },                      // Schlange läuft hinein
        { f: (u) => ({ pos: V(9.5 + 0.3 * u, 3.0, 13.6 - 0.4 * u), at: V(6.6, 3.1, 9), fov: 42 }) },                   // Besucherzähler rast
        { f: (u) => ({ pos: V(-1.0, 1.7, 15.6 - 0.4 * u), at: V(-1.9, 1.5, 11.5), fov: 46, near: 0.05 }) },            // Professor jubelt
        { f: (u) => ({ pos: lerpV(V(18, 14, 22), V(20, 12, 20), u), at: V(0, 2, 4), fov: 42 }) },
      ];
    }
    if (S === 'bruch') {
      // Verkaufsstand „Bestellen Sie Ihr Haus" am Ausgang – niemand bleibt stehen
      const kx = -7.5, kz = -9; const k = new THREE.Group(); k.position.set(kx, 0, kz); k.rotation.y = Math.PI / 2 + 0.3; scene.add(k);
      add(new THREE.Mesh(rbox(3.2, 1.1, 1.0, 0.1), phys({ color: '#e9eef2', roughness: 0.3, clearcoat: 0.6 })), k, [0, 0.55, 0]);
      [-1.5, 1.5].forEach((x) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8), chrome), k, [x, 1.3, -0.4]));
      add(new THREE.Mesh(rbox(3.6, 0.8, 0.12, 0.05), phys({ color: '#ffffff', roughness: 0.2 })), k, [0, 2.75, -0.4]);
      { const sm2 = new THREE.MeshBasicMaterial({ map: signTex(['Bestellen Sie Ihr Haus!'], { w: 1024, h: 210, fg: '#1a3a5a', font: 100 }) }); add(new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.7), sm2), k, [0, 2.75, -0.31], null, null, false); add(new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.7), sm2), k, [0, 2.75, -0.49], [0, Math.PI, 0], null, false); }
      for (let i = 0; i < 8; i++) add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.42), phys({ color: '#d8e4ee', roughness: 0.4 })), k, [-1.2 + (i % 4) * 0.35, 1.12 + Math.floor(i / 4) * 0.02 + i * 0.004, 0.1 + (i % 2) * 0.04]);
      const prof = makeProfessor('present'); prof.position.set(kx - 0.2, 0, kz + 1.9); prof.rotation.y = -1.2; scene.add(prof);
      prof.userData.la.traverse((c) => { if (c.isMesh && c.material.color && c.material.color.getHexString() === '2aa8e8') c.material = new THREE.MeshPhysicalMaterial({ map: signTex(['HAUS', 'der Zukunft'], { w: 512, h: 640, fg: '#2a4a6a', font: 120, sub: 60 }), roughness: 0.5 }); });
      const sad = makeProfessor('sad'); sad.position.copy(prof.position); sad.rotation.y = -1.2; scene.add(sad);
      const tSad = wt('Kaum') + 0.6; ANIM.push((t) => { prof.visible = t < tSad; sad.visible = t >= tSad; });
      // Rohbau aus Holz (konventionell) bei x=260 auf eigener Wiese mit Straße
      lawn(230, 300, -40, 40, 3, '#5aac38'); road(232, -40, 232, 40, 9, 4); ranch(262, 0, -Math.PI / 2, 0, { frame: true }); ranch(262, 24, -Math.PI / 2, 1); ranch(262, -24, -Math.PI / 2, 2);
      const bw = [person(1, 254, 3, 1.2, 1.8), person(3, 255, -3.5, -0.6, 1.75), person(6, 258, 6.5, 2.4, 1.8)];
      // Schreibtisch mit Bauvorschriften bei x=-260 (Innenraum)
      const DX = -260; const of = new THREE.Group(); of.position.set(DX, 0, 0); scene.add(of);
      add(new THREE.Mesh(new THREE.BoxGeometry(8, 3.3, 8), phys({ color: '#e4e8ec', roughness: 0.7, side: THREE.BackSide })), of, [0, 1.6, 0], null, null, false);
      add(new THREE.Mesh(rbox(2.4, 0.08, 1.2, 0.03), phys({ color: '#9aa4ae', roughness: 0.3, clearcoat: 0.6 })), of, [0, 0.95, 0]);
      add(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.01, 0.9), new THREE.MeshPhysicalMaterial({ map: board2(), roughness: 0.6 })), of, [-0.1, 1.0, 0], [0, 0.1, 0]);
      const stack = new THREE.Group(); of.add(stack); for (let i = 0; i < 26; i++) add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.012, 0.6), phys({ color: i % 5 ? '#f2f2ee' : '#dde4ea', roughness: 0.6 })), stack, [(rnd() - 0.5) * 0.02, i * 0.013, (rnd() - 0.5) * 0.02], [0, (rnd() - 0.5) * 0.06, 0]);
      const cover = add(new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.004, 0.61), new THREE.MeshBasicMaterial({ map: signTex(['BAUVORSCHRIFTEN', '§ 1–437'], { w: 512, h: 720, bg: '#e8ecf0', fg: '#2a3440', font: 56, sub: 48 }) })), stack, [0, 26 * 0.013 + 0.01, 0]);
      const stamp = new THREE.Group(); of.add(stamp); add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.25, 16), woodM), stamp, [0, 0.2, 0]); add(new THREE.Mesh(rbox(0.3, 0.08, 0.2, 0.02), phys({ color: '#4a5560', roughness: 0.4 })), stamp, [0, 0.04, 0]);
      const mark = add(new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.2), new THREE.MeshBasicMaterial({ map: canvasTex(512, 160, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#7a2a2a'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#7a2a2a'; g.font = 'bold 96px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('ABGELEHNT', w / 2, 118); }), transparent: true, depthWrite: false })), of, [-0.3, 1.018, 0.05], [-Math.PI / 2, 0, 0.12], null, false);
      const tDrop = wt('klagte') - 0.15, tStamp = wt('Gewerkschaften.') - 0.05;
      ANIM.push((t) => { const d = sm(tDrop - 0.35, tDrop, t); stack.position.set(0.55, 1.0 + 0.8 * (1 - d) ** 2 * (d < 1 ? 1 : 0), -0.05); const s = sm(tStamp - 0.3, tStamp, t) - sm(tStamp + 0.25, tStamp + 0.6, t); stamp.position.set(-0.3, 1.0 + 0.6 * (1 - s), 0.05); mark.visible = t > tStamp; });
      const ol = new THREE.PointLight('#e8eef4', 18, 10, 1.5); ol.position.set(DX, 2.8, 1); scene.add(ol);
      extra.push((t) => { const sh = shake(t, tDrop, 0.02, 0.3).add(shake(t, tStamp, 0.025, 0.35)); camera.position.add(sh); });
      CAMS = [
        { f: (u) => ({ pos: lerpV(V(-15, 2.2, -20), V(-14, 2.1, -18.5), u), at: V(-6, 1.4, -8), fov: 44 }) },                 // Strom geht vorbei am Stand
        { f: (u) => ({ pos: V(kx - 3.2 + 0.2 * u, 1.75, kz + 5.4 - 0.3 * u), at: V(kx - 0.2, 1.5, kz + 1.9), fov: 44, near: 0.05 }) }, // Professor, keiner nimmt den Prospekt
        { f: (u) => ({ pos: V(246 + 1.5 * u, 3.2, 14 - u), at: V(262, 2.2, 0), fov: 46 }) },                                // Holz-Rohbau: konventionell
        { f: (u) => ({ pos: V(DX + 1.1, 1.75 - 0.05 * u, 1.2 - 0.1 * u), at: V(DX + 0.3, 1.05, -0.05), fov: 44, near: 0.03 }) }, // Vorschriften knallen auf den Tisch
        { f: (u) => ({ pos: V(DX - 0.25, 1.65, 0.55), at: V(DX - 0.3, 1.0, 0.05), fov: 40, near: 0.03 }) },                    // Stempel ABGELEHNT
      ];
    }
    if (S === 'abriss') {
      // Absperrung, Raupenkran mit Abrissbirne, Säge-Funken, Kette
      for (let a = 0; a < 24; a++) { const ang = a / 24 * Math.PI * 2, r = 12; add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 8), greyPaint), scene, [Math.cos(ang) * r, 0.55, Math.sin(ang) * r]); }
      const tape = new THREE.Mesh(new THREE.TorusGeometry(12, 0.04, 4, 96), phys({ color: '#d8c890', roughness: 0.5 })); tape.rotation.x = Math.PI / 2; tape.position.y = 1.0; scene.add(tape);
      const C = crane(); C.position.set(-17, 0, 9); C.rotation.y = 2.1;
      const ball = add(new THREE.Mesh(sphere(0.9, 32), phys({ color: '#3a3f44', roughness: 0.4, metalness: 0.7 })), scene);
      const chainM = add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), chrome), scene, null, null, null, false);
      const tImp = wt('prallt') + 0.05; const pivot = C.userData.aim(V(-8.85, 0, 0), 99, null).clone(); const Lc = pivot.y - 2.5;
      // Pendel: holt aus, trifft den -x-Flügel an der Spitze, prallt ab
      const W0 = Math.PI / 2 / 1.3, AMP = 0.8;   // Viertelperiode 1,3 s
      const angAt = (t) => { if (t < tImp) { const d = tImp - t; return d > 1.3 ? -AMP : -AMP * Math.sin(W0 * d); } const v = t - tImp; return -AMP * 0.28 * Math.sin(W0 * 1.1 * v) * Math.exp(-v * 0.5); };
      const wing2 = Wg[2]; const wHold = wing2.parent;
      const sawp = sparks(80); const chainPull = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 6), chrome); scene.add(chainPull);
      const tractor = new THREE.Group(); scene.add(tractor); add(new THREE.Mesh(rbox(2.2, 1.8, 3.6, 0.3), greyPaint), tractor, [0, 1.3, 0]); add(new THREE.Mesh(rbox(1.6, 1.2, 1.4, 0.2), darkGlass), tractor, [0, 2.6, -0.5]); [-1.2, 1.2].forEach((x) => add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.0, 4.2), phys({ color: '#20262c', roughness: 0.6 })), tractor, [x, 0.5, 0]));
      const tSaw = wt('Zwei') - 0.1, tChain = wt('Ketten') - 0.3;
      const prof = makeProfessor('sad'); prof.position.set(7.5, 0, 12.8); prof.rotation.y = -0.7; scene.add(prof);
      const dayC = document.createElement('canvas'); dayC.width = 512; dayC.height = 300; const dayT = new THREE.CanvasTexture(dayC); dayT.colorSpace = THREE.SRGBColorSpace;
      const drawDay = (d) => { const g = dayC.getContext('2d'); g.fillStyle = '#d6dce2'; g.fillRect(0, 0, 512, 300); g.fillStyle = '#3a4450'; g.textAlign = 'center'; g.font = 'bold 60px Nunito, sans-serif'; g.fillText('ABRISS', 256, 80); g.font = 'bold 140px Nunito, sans-serif'; g.fillText('Tag ' + d, 256, 240); dayT.needsUpdate = true; };
      const ds = new THREE.Group(); ds.position.set(9.5, 0, 11); ds.rotation.y = -0.6; scene.add(ds); add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8), chrome), ds, [0, 1.1, 0]); add(new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.94), new THREE.MeshBasicMaterial({ map: dayT })), ds, [0, 2.4, 0.04], null, null, false);
      ANIM.push((t) => { const a = angAt(t); const bp = V(pivot.x - Math.sin(-a) * Lc * 1, pivot.y - Math.cos(a) * Lc, 0); // schwingt in x
        bp.set(pivot.x + Math.sin(a) * Lc, pivot.y - Math.cos(a) * Lc, pivot.z); ball.position.copy(bp);
        const d = new THREE.Vector3().subVectors(pivot, bp); chainM.position.copy(bp).add(pivot).multiplyScalar(0.5); chainM.scale.set(1, d.length(), 1); chainM.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
        C.userData.aim(V(-8.85, 0, 0), pivot.y - 0.9, null); C.visible = t < tSaw; C.userData.parts.forEach((q) => (q.visible = t < tSaw)); chainM.visible = ball.visible = t < tSaw;
        drawDay(t < tSaw ? 1 : Math.min(14, 1 + Math.floor((t - tSaw) / 0.12)));
        sawp.userData.at(t, V(1.4, 2.4 + Math.sin(t * 5) * 0.8, CORE + 0.12), t > tSaw && t < tChain, 1.0);
        const pull = sm(tChain, tChain + 1.2, t); wing2.position.set(-0.0, 0, 0); wing2.rotation.set(0, 0, 0);
        if (t > tChain) { wing2.position.x = 2.2 * pull; wing2.position.y = -1.2 * pull * pull; wing2.rotation.z = -0.35 * pull; }
        tractor.position.set(-24 - 2.2 * pull, 0, 0); tractor.rotation.y = Math.PI / 2; chainPull.visible = t > tChain - 0.4;
        const w0 = V(-CORE - WL + 0.3 - 2.2 * pull, 2.0 - 1.0 * pull, 0), w1 = V(-22.2 - 2.2 * pull, 1.2, 0); const dd = new THREE.Vector3().subVectors(w1, w0); chainPull.position.copy(w0).add(w1).multiplyScalar(0.5); chainPull.scale.set(1, dd.length(), 1); chainPull.quaternion.setFromUnitVectors(V(0, 1, 0), dd.normalize()); });
      extra.push((t) => camera.position.add(shake(t, tImp, 0.35, 0.7)));
      const dust = sparks(120, '#cfd4d8'); ANIM.push((t) => dust.userData.at(t, V(-CORE - WL, 2.5, 0), t > tImp && t < tImp + 0.45, 1.6));
      CAMS = [
        { f: (u) => ({ pos: lerpV(V(14, 4, 22), V(12, 4.2, 20), u), at: V(-2, 3, 0), fov: 46 }) },                         // leeres Haus, Absperrung, Kran
        { f: (u) => ({ pos: V(-7 - 0.5 * u, 3.0, 23), at: V(-16, 6, 0), fov: 52 }) },                                        // Birne hängt ausgeholt, wird losgelassen
        { f: (u) => ({ pos: V(-12.5, 3.2, 9.5), at: V(-8.5, 2.6, 0), fov: 46 }) },                                          // DONG – prallt ab
        { f: (u) => ({ pos: V(12.5 - 0.3 * u, 2.0, 17.5 - 0.3 * u), at: V(2, 2.2, 3), fov: 50, near: 0.05 }) },          // Säge-Funken, Tag-Zähler, Professor traurig
        { f: (u) => ({ pos: lerpV(V(-14, 5, 16), V(-15, 5.2, 15), u), at: V(-10, 2, 0), fov: 46 }) },                      // Kette reißt den Flügel ab
      ];
    }
  }

  if (BEET) {
    // Garten-Ecke: grün gestrichener Sockel als Pflanzbeet, Farne, Blumen, Bäche; Geisterhaus erscheint kurz
    const green = phys({ color: '#4f9a4a', roughness: 0.55, clearcoat: 0.3 });
    lawn(-30, 30, -30, 30, 3, '#4ea434');
    add(new THREE.Mesh(new THREE.BoxGeometry(3.4, Y0 - 0.1, 3.4), green), scene, [0, (Y0 - 0.1) / 2, 0]);
    add(new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.12, 3.7), green), scene, [0, Y0 - 0.075, 0]);
    add(new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.06, 3.3), phys({ color: '#4a3424', roughness: 1 })), scene, [0, Y0 + 0.02, 0]);
    flowers(0, 0, 1.5, 180).position.y = Y0 - 0.1;
    // Farne/Büsche auf dem Sockel
    const fern = []; for (let i = 0; i < 16; i++) fern.push([(rnd() - 0.5) * 2.8, (rnd() - 0.5) * 2.8, 0.5 + rnd() * 0.4, 1]); trees(fern); scene.children.slice(-2).forEach((m) => { if (m.isInstancedMesh) m.position.y = Y0; });
    const gb = []; for (let i = 0; i < 160; i++) { const a = rnd() * 6.28, r = 4 + rnd() * 24; gb.push([Math.cos(a) * r, Math.sin(a) * r, 0.6 + rnd() * (r > 10 ? 7 : 1.2), r > 10 && rnd() < 0.5 ? 0 : 1]); } trees(gb);
    flowers(-5, 4, 2.4, 300); flowers(5, -4, 2.6, 300); flowers(4, 6, 2, 260); flowers(-6, -5, 2.2, 260);
    paving(-1.2, 1.2, 4.5, 30, 4, '#d8cfb8', 2); grassTufts([[3, 4], [-3, 5], [0, -4]], { n: 7000, r: 5, h: 0.16, exclude: (x, z) => Math.abs(x) < 1.9 && Math.abs(z) < 1.9 || (Math.abs(x) < 1.3 && z > 4.4) });
    const ghostM = phys({ color: '#dff4ff', roughness: 0.05, transparent: true, opacity: 0.0, depthWrite: false, clearcoat: 1, envMapIntensity: 1.6 });
    const ghost = makeHouse({ mat: ghostM, ghost: true, pedestalMat: green }); ghost.position.y = 0.06;
    ghost.traverse((c) => { if (c.isMesh && !Array.isArray(c.material) && c.material !== ghostM && c.material !== green) { c.material = c.material.clone(); c.material.transparent = true; c.material.depthWrite = false; c.material.opacity = 0; c.userData.ghost = true; } });
    const tG0 = wt('Würdest') - 0.2, tG1 = wt('Folge') + 0.2;
    // Professor gießt (Gießkanne an der rechten Hand)
    const prof = makeProfessor('tinker'); prof.position.set(2.6, 0, 2.6); prof.rotation.y = -2.3; scene.add(prof);
    prof.userData.ra.children.forEach((c) => { if (c.isGroup) c.visible = false; });
    const can = new THREE.Group(); can.position.set(0, -0.72, 0.12); can.rotation.set(1.3, 0, 0); prof.userData.ra.add(can);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.26, 20), aeroGreen), can, [0, 0, 0]); add(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.025, 0.32, 8), aeroGreen), can, [0, 0.12, 0.16], [0.9, 0, 0]);
    const wave = makeProfessor('cheer'); wave.position.copy(prof.position); wave.rotation.y = 0.7; scene.add(wave);
    const water = sparks(60, '#9fe6ff');
    ANIM.push((t) => { const g = sm(tG0, tG0 + 0.6, t) * (1 - sm(tG1 - 0.3, tG1 + 0.5, t)); ghostM.opacity = 0.32 * g; ghost.visible = g > 0.01;
      ghost.traverse((c) => { if (c.userData.ghost) c.material.opacity = 0.4 * g; });
      const waving = t > tG1 + 0.3; prof.visible = !waving; wave.visible = waving; if (waving) { const w = Math.sin(t * 9) * 0.3; wave.userData.la.rotation.z = -2.55 + w; wave.userData.ra.rotation.z = 2.55 - w; }
      const sp = new THREE.Vector3(); can.children[1].getWorldPosition(sp); water.userData.at(t, sp, !waving && t < tG0, 0.25); });
    bubbles(26, [-8, 8, 0.4, 8, -8, 8], 0.12, 0.35);
    CAMS = [
      { f: (u) => ({ pos: lerpV(V(-5.5, 2.4, 8), V(-4.6, 2.2, 6.6), u), at: V(0, 0.8, 0), fov: 44 }) },                       // grüner Sockel
      { f: (u) => ({ pos: V(2.4 + 0.2 * u, 2.1, 3.4), at: V(0.2, 1.0, 0.1), fov: 42, near: 0.05 }) },                            // Blumen im Sockel
      { f: (u) => ({ pos: V(5.6 - 0.2 * u, 1.8, 0.2 + 0.1 * u), at: V(2.2, 1.2, 2.0), fov: 46, near: 0.05 }) },                   // Professor gießt
      { len: 2, f: (u) => ({ pos: lerpV(V(-13, 5, 16), V(-11, 4.5, 13), u), at: V(0, 2.4, 0), fov: 44 }) },                    // Geisterhaus erscheint
      { len: 3, f: (u) => ({ pos: lerpV(V(8, 2.4, 9.5), V(13, 6, 18), ease(u)), at: V(1.5, 1.4, 1.5), fov: 44 }) },           // Professor winkt, Kamera fährt raus
      { f: (u) => ({ pos: lerpV(V(13, 6, 18), V(15, 7, 20), u), at: V(1.5, 1.4, 1.5), fov: 44 }) },
    ];
  }
}
function board2() { return canvasTex(512, 300, (g, w, h) => { g.fillStyle = '#e8ecf0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7a8692'; g.lineWidth = 3; g.strokeRect(40, 40, 140, 140); g.strokeRect(180, 75, 120, 70); g.strokeRect(-80 + 40, 75, 80, 70); g.fillStyle = '#7a8692'; g.font = '30px Nunito, sans-serif'; g.fillText('Plan', 330, 120); }); }

// =====================================================================
const desat = GREY ? 0.78 : 0;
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
window.__renderAt = (t) => { ANIM.forEach((f) => f(t)); const ci = camAt ? camAt(t) : 0; extra.forEach((f) => f(t)); skyG.position.set(camera.position.x, 0, camera.position.z); skyG.scale.setScalar(camera.far * 0.85 / 1000); if (LABELS) LABELS(t, ci); composer.render(); if (window.__updateSubs) window.__updateSubs(t); };
const q = new URLSearchParams(location.search);
await new Promise((r) => setTimeout(r, 1500));
const t0 = q.has('t') ? Number(q.get('t')) : SEG.start + 0.75;
window.__renderAt(t0);
if (!VIDEO && window.__updateSubs) window.__updateSubs(t0);
window.__done = true;
