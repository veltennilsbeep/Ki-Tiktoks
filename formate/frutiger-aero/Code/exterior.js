import { THREE, W, H, SHOT, SEGNAME, cutter, V, lerpV, ease, initRenderer, phys, add, sphere, capsule, rbox, rnd, canvasTex, white, chrome, aqua, aeroGreen, bubbleMaterial,
  makeProfessor, makeAirship, makeComposer, blob, labels } from './lib.js';
import { skyAndHorizon, ground, concreteTex, asphaltTex, road, forest, forestMask, windTurbine, car, lamp, layer } from './world.js';

const renderer = initRenderer();
renderer.toneMappingExposure = 0.9;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#0a4aa8');
const ANIM = []; // Animations-Callbacks (t in Sekunden)
const VIDEO = new URLSearchParams(location.search).has('video');
const camera = new THREE.PerspectiveCamera(40, W / H, 0.5, 4000);

// ---------- Hilfen ----------
const bdTex = await new THREE.TextureLoader().loadAsync('./backdrop.jpg');
bdTex.colorSpace = THREE.NoColorSpace; bdTex.anisotropy = 8; bdTex.wrapS = THREE.ClampToEdgeWrapping;
const IMG_AR = 438 / 701;
// Ians Aero-Bild, nach oben mit Himmelsblau und nach unten mit Wiese verlängert (fürs Hochformat)
function aeroBackdrop({ width, horizonY, z, x = 0, eTop = 1.2, eBot = 0.8, bright = 1.25, sat = 1, faceTo = null, mask = null, fade = false }) {
  const h = width * IMG_AR, total = h * (1 + eTop + eBot);
  const mat = new THREE.ShaderMaterial({
    uniforms: { map: { value: bdTex }, eTop: { value: eTop }, eBot: { value: eBot }, bright: { value: bright }, sat: { value: sat }, maskOn: { value: mask ? 1 : 0 }, fade: { value: fade ? 1 : 0 }, mr: { value: new THREE.Vector2(...(mask || [1, 1])) }, offY: { value: 0 } },
    vertexShader: 'varying vec2 vUv; varying vec3 vP; void main(){ vUv = uv; vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D map; uniform float eTop, eBot, bright, sat, maskOn, offY, fade; uniform vec2 mr; varying vec2 vUv; varying vec3 vP;
      vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
      void main(){
        if (maskOn > 0.5) { vec2 q = vec2(vP.x / mr.x, (vP.y + offY) / mr.y); if (dot(q, q) > 1.0) discard; }
        float v = vUv.y * (1.0 + eTop + eBot) - eBot;
        vec3 top = lin(vec3(12.0,85.0,187.0)/255.0);
        vec3 c;
        if (v > 1.0) { c = mix(top, top * vec3(0.55,0.6,0.8), smoothstep(1.0, 1.0 + eTop, v)); }
        else if (v < 0.0) { vec3 edge = lin(texture2D(map, vec2(vUv.x, 0.004)).rgb); vec3 g = lin(vec3(80.0,130.0,20.0)/255.0); float nz = fract(sin(dot(floor(vUv * vec2(900.0, 1600.0)), vec2(12.9898, 78.233))) * 43758.5453); c = mix(edge, g * (0.85 + 0.3 * nz), smoothstep(0.0, -0.025, v)); }
        else { c = lin(texture2D(map, vec2(vUv.x, v)).rgb); }
        float l = dot(c, vec3(0.299,0.587,0.114)); c = mix(vec3(l), c, sat) * bright;
        float a = 1.0;
        if (fade > 0.5) { a = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x); if (v > 1.0) a *= 1.0 - smoothstep(1.0, 1.0 + eTop * 0.7, v); }
        gl_FragColor = vec4(c, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  if (fade) { mat.transparent = true; mat.depthWrite = false; }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(width, total), mat); if (fade) m.renderOrder = -1.5;
  // Bild-Horizont liegt bei 68 % von oben (v = 0.32 im Bild)
  const vH = (eBot + 0.32) / (1 + eTop + eBot);
  m.position.set(x, horizonY + (0.5 - vH) * total, z);
  mat.uniforms.offY.value = m.position.y;
  if (faceTo) { m.lookAt(faceTo.x, m.position.y, faceTo.z); }
  scene.add(m); return m;
}
function skyEnv() {
  const es = new THREE.Scene();
  es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide,
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'varying vec3 d; void main(){ float h = d.y; vec3 c = mix(vec3(0.55,0.6,0.5), vec3(0.85,0.95,1.0), smoothstep(-0.2, 0.02, h)); c = mix(c, vec3(0.1,0.4,0.95), smoothstep(0.02, 0.7, h)); gl_FragColor = vec4(c*1.2, 1.0); }' })));
  const sun = new THREE.Mesh(new THREE.SphereGeometry(4, 16, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.95, 0.85).multiplyScalar(30) })); sun.position.set(25, 30, 15); es.add(sun);
  return new THREE.PMREMGenerator(renderer).fromScene(es, 0.03).texture;
}
scene.environment = skyEnv();
const bubbleMat = phys({ color: '#ffffff', roughness: 0, transparent: true, opacity: 0.25, iridescence: 1, iridescenceIOR: 1.33, iridescenceThicknessRange: [200, 600], envMapIntensity: 2.5, depthWrite: false });
function bubbles(n, box, rMin, rMax) {
  for (let i = 0; i < n; i++) { const b = new THREE.Mesh(sphere(rMin + rnd() * (rMax - rMin), 48), bubbleMaterial);
    b.position.set(box[0] + rnd() * (box[1] - box[0]), box[2] + rnd() * (box[3] - box[2]), box[4] + rnd() * (box[5] - box[4])); scene.add(b);
    const p0 = b.position.clone(), sp = 0.08 + rnd() * 0.12, ph = rnd() * 6; ANIM.push((t) => b.position.set(p0.x + Math.sin(t * 0.8 + ph) * 0.05, p0.y + t * sp, p0.z)); }
}
function sunLight(pos, color = '#fff1d6', int = 3.2, size = 12) {
  const s = new THREE.DirectionalLight(color, int); s.position.set(...pos); s.castShadow = true; s.shadow.mapSize.set(4096, 4096);
  Object.assign(s.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.5, far: 400 }); s.shadow.bias = -0.0003; s.shadow.normalBias = 0.02;
  scene.add(s, s.target); return s;
}
let composerOpts = {};
let CAMS = null, LABELS = null;
// Himmelskuppel mit Verlauf + Wolken rundherum (für Nahaufnahmen, in denen das Bild nicht im Blick ist)
function skyDome(center) {
  const dome = new THREE.Mesh(new THREE.SphereGeometry(900, 64, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `varying vec3 d; vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
      void main(){ float h = d.y; vec3 c = mix(lin(vec3(0.75,0.9,1.0)), lin(vec3(0.15,0.52,0.92)), smoothstep(-0.05, 0.25, h)); c = mix(c, lin(vec3(0.04,0.3,0.72)), smoothstep(0.25, 0.85, h));
        gl_FragColor = vec4(c * 1.1, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  dome.renderOrder = -2; scene.add(dome);
  const cloudTex = () => canvasTex(256, 256, (g) => { for (let i = 0; i < 10; i++) { const x = 70 + rnd() * 116, y = 110 + rnd() * 40, r = 28 + rnd() * 30;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
  const texs = [cloudTex(), cloudTex(), cloudTex()];
  for (let i = 0; i < 40; i++) { const a = rnd() * Math.PI * 2, e = -0.25 + rnd() * 0.9, r = 18 + rnd() * 30;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texs[i % 3], transparent: true, depthWrite: false, toneMapped: false, opacity: 0.95 }));
    sp.position.set(center.x + Math.cos(a) * Math.cos(e) * r, center.y + Math.sin(e) * r, center.z + Math.sin(a) * Math.cos(e) * r);
    const sc = 6 + rnd() * 8; sp.scale.set(sc, sc * 0.6, 1); sp.renderOrder = -1; scene.add(sp);
    // keine Wolken direkt vor der Haupt-Kamera
    if (sp.position.z > center.z - 5 && Math.abs(sp.position.x) < 6 && sp.position.y < 6) sp.position.z = center.z - 25;
  }
}

// =====================================================================
if (SHOT === 'liefer') {
  // Die Vision als echte Lieferung: Anflug übers Land -> Schweben über dem Werk -> Halteseil -> Turbine ablassen -> abladen -> weiterfliegen
  skyAndHorizon(scene, renderer);
  const onYard = (x, z) => Math.abs(x + 0.05) < 1.5 && Math.abs(z + 0.25) < 1.25;
  const onHigh = (x, z) => Math.abs(z - 2.2) < 0.28;
  const onLake = (x, z) => ((x + 5.2) / 2.8) ** 2 + ((z - 1.6) / 1.4) ** 2 < 1.15;
  const camSpots = [[-0.6, -1.0], [0.7, 2.75], [-2.2, 1.6], [0.15, 4.6], [1.6, 1.9], [1.25, 0.62], [2.8, 3.6]];
  const nearCam = (x, z) => camSpots.some(([a, b]) => Math.hypot(x - a, z - b) < 0.9) || (x > -0.3 && x < 0.6 && z > 2.3 && z < 5.0);
  const fx = (x, z) => onYard(x, z) || onHigh(x, z) || onLake(x, z) || nearCam(x, z) || (Math.abs(x - 1.07) < 0.15 && z > 0.9 && z < 2.2);
  ground(scene, { forestFn: (x, z) => !fx(x, z) && forestMask(x, z, 0.52) });
  // Werkshof: Betonplatten mit Fugen
  const ct = concreteTex(64); ct.repeat.set(3.0 / 0.8, 2.5 / 0.8);
  add(new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.5), layer(phys({ map: ct, roughness: 0.9 }), 2)), scene, [-0.05, 0.0015, -0.25], [-Math.PI / 2, 0, 0]).castShadow = false;
  // Landemarkierung: Aero-Ring + Kreuz
  const mark = (geo, col, y) => add(new THREE.Mesh(geo, layer(new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 }), 4)), scene, [0, y, 0], [-Math.PI / 2, 0, 0], null, false);
  mark(new THREE.RingGeometry(0.42, 0.45, 96), '#2fc0ee', 0.0025); mark(new THREE.RingGeometry(0.47, 0.48, 96), '#ffffff', 0.0025);
  [[0.7, 0.012], [0.012, 0.7]].forEach(([w, h]) => add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), layer(new THREE.MeshStandardMaterial({ color: '#f4f4ee', roughness: 0.6 }), 5)), scene, [0, 0.0028, 0], [-Math.PI / 2, 0, 0], null, false));
  // Schwerlast-Transporter (wartet unter dem Luftschiff)
  const tr = new THREE.Group(); scene.add(tr);
  add(new THREE.Mesh(rbox(0.62, 0.022, 0.13, 0.006), white), tr, [0, 0.025, 0]);
  add(new THREE.Mesh(new THREE.BoxGeometry(0.622, 0.006, 0.132), aeroGreen), tr, [0, 0.018, 0]);
  const tyre = phys({ color: '#22272c', roughness: 0.7 });
  for (let i = 0; i < 14; i++) [-0.05, 0.05].forEach((z) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.014, 12), tyre), tr, [-0.29 + i * 0.044, 0.009, z], [Math.PI / 2, 0, 0]));
  add(new THREE.Mesh(rbox(0.05, 0.045, 0.12, 0.008), white), tr, [0.345, 0.045, 0]);
  add(new THREE.Mesh(rbox(0.02, 0.025, 0.11, 0.004), phys({ color: '#123a5c', roughness: 0.05, clearcoat: 1 })), tr, [0.37, 0.055, 0]);
  [[-0.2, 1], [0.2, 1], [-0.2, -1], [0.2, -1]].forEach(([x, s]) => add(new THREE.Mesh(rbox(0.02, 0.03, 0.012, 0.003), phys({ color: '#ffb02a', roughness: 0.4 })), tr, [x, 0.05, 0.058 * s]));
  // Fabrik im Aero-Stil: weiße Halle mit Glasband, Solardach, Glasturm
  const winTex = canvasTex(1024, 128, (g, w, h) => { g.fillStyle = '#f4f7f9'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 40, 0, 88); gr.addColorStop(0, '#5fb6e8'); gr.addColorStop(1, '#1d6fae');
    g.fillStyle = gr; g.fillRect(0, 40, w, 48); g.fillStyle = '#dfe7ee'; for (let x = 0; x < w; x += 32) g.fillRect(x, 40, 3, 48); g.fillStyle = '#5fd13a'; g.fillRect(0, 108, w, 8); });
  winTex.wrapS = THREE.RepeatWrapping; winTex.repeat.set(4, 1);
  const hallM = phys({ map: winTex, roughness: 0.35, clearcoat: 0.6 });
  const fab = new THREE.Group(); fab.position.set(-0.15, 0, -1.05); scene.add(fab);
  add(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.16, 0.55), [hallM, hallM, white, white, hallM, hallM]), fab, [0, 0.08, 0]);
  const solar = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#c8d0d6'; g.fillRect(0, 0, w, h); for (let x = 8; x < w; x += 64) for (let y = 8; y < h; y += 40) { g.fillStyle = '#1b3f7a'; g.fillRect(x, y, 56, 32); g.strokeStyle = '#6f93c9'; g.strokeRect(x + 1, y + 1, 54, 30); } });
  solar.wrapS = solar.wrapT = THREE.RepeatWrapping; solar.repeat.set(6, 2);
  add(new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.48), phys({ map: solar, roughness: 0.25, metalness: 0.3, clearcoat: 1 })), fab, [0, 0.162, 0], [-Math.PI / 2, 0, 0], null, false);
  const glassTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#7fcbe8'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.75)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 3, h); for (let y = 0; y < h; y += 40) g.fillRect(0, y, w, 3); });
  add(new THREE.Mesh(rbox(0.3, 0.42, 0.3, 0.04), phys({ map: glassTex, metalness: 0.55, roughness: 0.08, clearcoat: 1 })), scene, [1.15, 0.21, -0.95]);
  add(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 8, 48), aeroGreen), scene, [1.15, 0.3, -0.95], [Math.PI / 2, 0, 0]);
  // Lagerfläche: Rotorblätter + Gondeln (Turbinenwerk)
  for (let i = 0; i < 4; i++) add(new THREE.Mesh(rbox(0.6, 0.012, 0.035, 0.005), white), scene, [-0.95, 0.008 + i * 0.013, 0.55 + i * 0.002]);
  for (let i = 0; i < 3; i++) add(new THREE.Mesh(capsule(0.028, 0.07), white), scene, [-0.55 + i * 0.09, 0.03, 0.7], [0, 0, Math.PI / 2]);
  // Ankermast für das Halteseil
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.012, 0.05, 12), chrome), scene, [0.62, 0.025, 0]);
  add(new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.003, 8, 20), phys({ color: '#ffb02a' })), scene, [0.62, 0.052, 0], [Math.PI / 2, 0, 0]);
  // Straßen: Zufahrt + Autobahn mit Verkehr
  road(scene, 0.9, 0.95, 1.25, 2.2, 0.08); road(scene, -70, 2.2, 70, 2.2, 0.26);
  const cars = []; for (let i = 0; i < 26; i++) { const dir = i % 2 ? 1 : -1; const c = car(scene, -8 + rnd() * 16, 2.2 + dir * 0.06, dir > 0 ? Math.PI / 2 : -Math.PI / 2, i); cars.push({ c, x0: c.position.x, v: dir * (0.25 + rnd() * 0.1) }); }
  ANIM.push((t) => cars.forEach(({ c, x0, v }) => { c.position.x = ((x0 + v * t + 8) % 16 + 16) % 16 - 8; }));
  // See + Wald + Windräder
  const lake = add(new THREE.Mesh(new THREE.CircleGeometry(1, 96), phys({ color: '#1f9ad6', roughness: 0.04, metalness: 0.2, clearcoat: 1, envMapIntensity: 1.3 })), scene, [-5.2, 0.004, 1.6], [-Math.PI / 2, 0, 0], [2.8, 1.4, 1]); lake.castShadow = false;
  forest(scene, { n: 30000, rMin: 1.2, rMax: 30, density: 0.52, exclude: fx });
  const wts = [[-7, -5], [-3, -8], [3, -9], [8, -6], [11, 2], [-11, -1], [6, 7], [-8, 6]].map(([x, z], i) => windTurbine(scene, x, z, 1.0, rnd() * 0.6));
  ANIM.push((t) => wts.forEach((w, i) => (w.userData.hub.rotation.z = t * 0.9 + i)));
  // Luftschiff + Ablauf
  const ship = makeAirship({ cargo: true, cable: 0.35 }); scene.add(ship);
  ship.traverse((m) => { if (m.material && m.material.isMeshStandardMaterial) m.material.envMapIntensity = 0.7; });
  const R0 = 0.325, HY = 1.33, T_ARR = 17.2, T_LEAVE = 25.9;
  const rope = add(new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 1, 6), phys({ color: '#ffb02a', roughness: 0.4 })), scene, [0, 0, 0], null, null, false);
  const shipX = (t) => { if (t < T_ARR) { const s = T_ARR - t; return -(s < 4 ? 0.25 * s * s / 8 : 0.25 * (s - 2)); } if (t > T_LEAVE) { const u = t - T_LEAVE; return u < 2 ? 0.25 * u * u / 4 : 0.25 + 0.25 * (u - 2); } return 0; };
  const sm = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
  let detached = false;
  const cargo = ship.userData.cargo;
  ANIM.push((t) => {
    ship.position.set(shipX(t), HY + Math.sin(t * 0.9) * 0.006, 0); ship.updateMatrixWorld(true);
    ship.userData.props.forEach((r) => (r.rotation.x = t * 18));
    // Winden: Fracht ablassen, absetzen, Seile wieder einholen
    let len = 0.35 + (0.845 - 0.35) * sm(21.6, 24.9, t);
    if (t >= 25.0 && !detached) { detached = true; scene.attach(cargo); cargo.position.set(0, 0.087, 0); cargo.rotation.set(0, 0, 0); }
    if (t >= 25.0) len = 0.845 - (0.845 - 0.12) * sm(25.0, 25.8, t);
    ship.userData.setCable(len);
    // Halteseil: fällt nach unten, wird am Mast festgemacht, später gelöst
    const a = ship.localToWorld(V(0.6, -0.345, 0)); const mast = V(0.62, 0.052, 0);
    let end; const drop = sm(19.3, 20.6, t), rel = sm(25.6, 26.2, t);
    if (t < 25.6) end = a.clone().lerp(V(a.x, mast.y, a.z), drop).lerp(mast, drop >= 1 ? 1 : 0); else end = mast.clone().lerp(a, rel);
    const L = a.distanceTo(end); rope.visible = L > 0.01; rope.scale.set(1, Math.max(L, 0.001), 1); rope.position.copy(a).add(end).multiplyScalar(0.5);
    rope.quaternion.setFromUnitVectors(V(0, 1, 0), end.clone().sub(a).normalize());
  });
  const s = sunLight([6, 9, 4], '#fff0d2', 3.2, 3.5); s.target.position.set(0, 0, 0);
  scene.add(new THREE.HemisphereLight('#dff1ff', '#b8c2b0', 0.55));
  bubbles(10, [-1.5, 1.5, 0.6, 2.2, 1.5, 3.5], 0.012, 0.04);
  composerOpts = { bloom: [0.2, 0.6, 1.7], vignette: 0.25 };
  const L = (x, y, z) => ship.localToWorld(V(x, y, z));
  const cargoW = () => cargo.getWorldPosition(V(0, 0, 0));
  if (SEGNAME === 'vision') CAMS = [
    { f: (u) => ({ pos: L(-3.2, 1.0, 2.2), at: L(0.8, -0.4, 0), fov: 42 }) },                                          // Verfolger von hinten oben, übers Land
    { f: (u) => ({ pos: L(0.3 - 0.3 * u, -0.3, 3.0), at: L(0, -0.3, 0), fov: 38 }) },                                   // seitlich mitfliegen
    { f: (u) => ({ pos: L(0.78 - 0.06 * u, -0.22, 0.5), at: L(0.47, -R0 * 0.9, 0.13), fov: 34 }) },                      // Propeller
    { f: (u) => ({ pos: L(0.25, 3.0, 0.45), at: L(0, 0, 0), fov: 48 - 4 * u }) },                                       // von oben über den Wald
    { f: (u) => ({ pos: V(-0.6, 0.025, -1.0), at: L(0, -0.1, 0), fov: 56 }) },                                          // vom Boden: es schwebt über einen hinweg
    { f: (u) => ({ pos: L(0.42, -0.7, 0.62 - 0.08 * u), at: L(0, -0.75, 0), fov: 38 }) },                               // Turbine am Haken
    { f: (u) => ({ pos: V(1.9 - 0.2 * u, 0.3, 2.0), at: V(-0.2, 0.55, -0.2), fov: 46 }) },                              // Werk, Luftschiff kommt an
    { f: (u) => ({ pos: V(0.7, 0.03, 2.75), at: V(0, 0.75, 1.0), fov: 52 }) },                                         // „Ohne Straßen“: Autobahn darunter
    { f: (u) => ({ pos: lerpV(V(2.8, 1.6, 3.6), V(2.5, 1.4, 3.2), u), at: V(0, 0.45, 0), fov: 42 }) },                    // „Ohne Häfen“: von oben
    { f: (u) => ({ pos: V(0.45, 0.1, 0.55), at: V(0, 0.35, 0), fov: 50 }) },                                            // Transporter wartet, Blick nach oben
  ];
  else if (SEGNAME === 'funktion') {
    const LB = labels(camera, [
      { p: () => L(-0.5, -0.345, 0).toArray(), text: 'schwebt in ca. 100 m Höhe', lx: 300, ly: 330 },
      { p: () => [0.61, 0.5, 0], text: 'nur 1 Halteseil<small>am Boden festgemacht</small>', lx: 820, ly: 560 },
      { p: () => L(0, -0.36, 0.06).toArray(), text: 'Winden<small>senken die Fracht ab</small>', lx: 250, ly: 560 },
      { p: () => cargoW().toArray(), text: 'bis 160 t Fracht', lx: 290, ly: 1060 },
    ]);
    CAMS = [
      { len: 2, f: (u) => ({ pos: V(0.15, 0.85, 4.6), at: V(0.15, 0.62, 0), fov: 38 - 2 * u }) },                       // Erklär-Totale mit Beschriftungen
      { f: (u) => ({ pos: V(1.25, 0.12, 0.62 - 0.05 * u), at: V(0.45, 0.38, 0), fov: 48 }) },                                     // Halteseil am Mast
      { f: (u) => ({ pos: L(0.38, -0.45, 0.8 - 0.1 * u), at: L(0, -0.55, 0), fov: 38 }) },                              // Winden, Seile laufen ab
      { f: (u) => ({ pos: V(0.42, 0.1, 0.48), at: V(0, 0.12, 0), fov: 42 }) },                                         // Turbine setzt auf dem Transporter auf
      { f: (u) => ({ pos: V(1.6, 0.22, 1.9), at: V(0.4, 0.5, 0), fov: 48 }) },                                         // Luftschiff fliegt weiter
    ];
    LABELS = (t, ci) => LB.update(ci === 0, t - (window.__seg || { start: 0 }).start);
  } else CAMS = [
    { f: (u) => ({ pos: V(-2.2, 0.03, 1.6), at: L(0, -0.2, 0), fov: 40 - 6 * ease(u) }) },                              // Totale vom Boden, Zoom
    { f: (u) => ({ pos: L(0.35 - 0.1 * u, -0.95, 0.95 - 0.15 * u), at: L(0, -0.75, 0), fov: 38 }) },                    // Fracht am Haken
    { f: (u) => ({ pos: L(0.95 - 0.45 * u, 0.12, 1.0), at: L(0.45 - 0.45 * u, 0.06, 0.3), fov: 36 }) },                  // an der Hülle entlang
  ];
  camera.near = 0.006; camera.far = 1700; camera.fov = 40; camera.position.set(-2.2, 0.03, 1.6); camera.lookAt(-3, 1.2, 0); camera.updateProjectionMatrix();
}

// =====================================================================
if (SHOT === 'halle') {
  // Die Werfthalle in Brand (360 x 210 x 107 m) mitten im Kiefernwald, mit Vorfeld, Parkplätzen und Straßen
  skyAndHorizon(scene, renderer);
  const ROT = -0.15, cR = Math.cos(ROT), sR = Math.sin(ROT);
  const loc = (x, z) => [x * cR + z * sR, -x * sR + z * cR];   // Welt -> Hallen-Koordinaten
  const onApron = (x, z) => { const [a, b] = loc(x, z); return Math.abs(a) < 1.9 && Math.abs(b) < 2.6; };
  const onPark = (x, z) => x > 0.6 && x < 2.3 && z > 1.2 && z < 2.6;
  const onRoad = (x, z) => Math.abs((x - 1.25) - (z - 1.6) * 0.42) < 0.12 || Math.abs(z - 3.2) < 0.15;
  const hx = (x, z) => onApron(x, z) || onPark(x, z) || onRoad(x, z) || Math.hypot(x - 2.1, z - 0.4) < 0.4 || Math.hypot(x - 2.05, z - 3.9) < 1.1 || Math.hypot(x - 6.2, z - 9.4) < 1.2 || (x > 0.3 && x < 2.4 && z > 0.6 && z < 4.6);
  ground(scene, { forestFn: (x, z) => !hx(x, z) && forestMask(x, z, 0.75) });
  // Vorfeld aus Betonplatten (gedreht wie die Halle), mit Rasenkante
  const ct = concreteTex(64); ct.repeat.set(3.8 / 0.8, 5.2 / 0.8);
  add(new THREE.Mesh(new THREE.PlaneGeometry(3.8, 5.2), layer(phys({ map: ct, roughness: 0.9 }), 2)), scene, [0, 0.0015, 0], [-Math.PI / 2, 0, ROT]).castShadow = false;
  // Markierungen auf dem Vorfeld (Rollwege für Luftschiffe)
  const lineM = layer(new THREE.MeshStandardMaterial({ color: '#f2c94c', roughness: 0.6 }), 4);
  const ap = new THREE.Group(); ap.rotation.y = ROT; scene.add(ap);
  [-1.4, 1.4].forEach((z) => add(new THREE.Mesh(new THREE.PlaneGeometry(0.01, 0.9), lineM), ap, [0, 0.0025, z * 1.55], [-Math.PI / 2, 0, 0], null, false));
  add(new THREE.Mesh(new THREE.RingGeometry(0.28, 0.3, 64), layer(new THREE.MeshStandardMaterial({ color: '#2fc0ee' }), 4)), ap, [0, 0.0025, 2.15], [-Math.PI / 2, 0, 0], null, false);
  // Parkplatz mit Autos
  const pt = asphaltTex(); pt.repeat.set(3, 2);
  add(new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.4), layer(phys({ map: pt, roughness: 0.85 }), 3)), scene, [1.45, 0.002, 1.9], [-Math.PI / 2, 0, 0]).castShadow = false;
  let k = 0; for (let r = 0; r < 5; r++) for (let c = 0; c < 22; c++) if (rnd() > 0.35) car(scene, 0.72 + c * 0.072, 1.35 + r * 0.26, 0, k++);
  road(scene, 0.55, 0.6, 1.95, 3.9, 0.09); road(scene, -40, 3.2, 40, 3.2, 0.12);
  const cars = []; for (let i = 0; i < 8; i++) { const c = car(scene, 0.9 + i * 0.06, 2.2 + i * 0.15, 0.4 + Math.PI, i + 3); cars.push(c); }
  for (let i = 0; i < 14; i++) lamp(scene, 0.62 + (i % 7) * 0.26, i < 7 ? 1.25 : 2.6, 0.08);
  // Menschen am Rand des Vorfelds
  const people = phys({ color: '#3a4a5a', roughness: 0.6 });
  [[1.05, 2.0], [1.065, 2.02], [1.1, 1.92], [0.95, 2.35], [0.97, 2.37]].forEach(([x, z]) => { add(new THREE.Mesh(capsule(0.0022, 0.012), people), scene, [x, 0.0085, z]); add(new THREE.Mesh(sphere(0.0024, 10), phys({ color: '#f1c7a0' })), scene, [x, 0.019, z]); });
  // Halle: silberne Membran-Paneele, Rippen, Sockel, segmentierte Tore
  const panelTex = canvasTex(2048, 512, (g, w, h) => { g.fillStyle = '#e8edf1'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 48) { const v = 220 + rnd() * 25; g.fillStyle = `rgb(${v},${v + 4},${v + 8})`; g.fillRect(x + 3, 0, 42, h); }
    g.fillStyle = '#b8c3cc'; for (let x = 0; x < w; x += 48) g.fillRect(x, 0, 3, h); g.fillStyle = 'rgba(255,255,255,0.6)'; for (let y = 0; y < h; y += 96) g.fillRect(0, y, w, 2); });
  panelTex.wrapS = panelTex.wrapT = THREE.RepeatWrapping; panelTex.repeat.set(5, 1);
  const hullM = phys({ map: panelTex, roughness: 0.42, metalness: 0.25, clearcoat: 0.3, clearcoatRoughness: 0.3, envMapIntensity: 1.0 });
  const doorTex = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#c9d2da'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 128) { g.fillStyle = '#c3ccd4'; g.fillRect(x, 0, 6, h); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x + 10, 0, 50, h); } });
  const doorM = phys({ map: doorTex, roughness: 0.6, metalness: 0.15, clearcoat: 0.1 });
  const hall = new THREE.Group(); hall.rotation.y = ROT; scene.add(hall);
  const Rh = 1.05, Lb = 2.1, sy = 1.07 / 1.05;
  const vault = (r, l, mat) => { const g = new THREE.CylinderGeometry(r, r, l, 200, 1, true, -Math.PI / 2, Math.PI); g.rotateX(-Math.PI / 2); return new THREE.Mesh(g, mat); };
  add(vault(Rh, Lb, hullM), hall, [0, 0, 0], null, [1, sy, 1]);
  [1, -1].forEach((sgn) => {
    add(new THREE.Mesh(new THREE.SphereGeometry(Rh, 128, 64, 0, Math.PI, 0, Math.PI / 2), doorM), hall, [0, 0, sgn * Lb / 2], [0, sgn > 0 ? 0 : Math.PI, 0], [1, sy, 0.72]);
    add(new THREE.Mesh(new THREE.TorusGeometry(Rh + 0.006, 0.018, 8, 160, Math.PI), aeroGreen), hall, [0, 0, sgn * (Lb / 2 + 0.002)], null, [1, sy, 1]);
  });
  const ribM = phys({ color: '#ffffff', roughness: 0.25, metalness: 0.4, clearcoat: 1 });
  for (let i = -3; i <= 3; i++) add(new THREE.Mesh(new THREE.TorusGeometry(Rh + 0.004, 0.01, 8, 160, Math.PI), ribM), hall, [0, 0, i * Lb / 6], null, [1, sy, 1]);
  // Betonsockel entlang der Längsseiten
  [-1, 1].forEach((s) => add(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, Lb + 1.5), phys({ color: '#bfc4c6', roughness: 0.8 })), hall, [s * (Rh + 0.01), 0.01, 0]));
  // CL75 AirCrane am Mast
  const ball = add(new THREE.Mesh(sphere(0.305, 96), phys({ color: '#f6f8fa', roughness: 0.25, clearcoat: 1, sheen: 0.4, iridescence: 0.15 })), scene, [2.1, 1.0, 0.4]);
  add(new THREE.Mesh(new THREE.TorusGeometry(0.306, 0.01, 8, 96), aeroGreen), scene, [2.1, 1.0, 0.4], [Math.PI / 2, 0, 0]);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.68, 6), chrome), scene, [2.1, 0.35, 0.4], null, null, false);
  add(new THREE.Mesh(rbox(0.14, 0.04, 0.14, 0.01), white), scene, [2.1, 0.02, 0.4]);
  // Kiefernwald rundherum (Brandenburg)
  forest(scene, { n: 32000, rMin: 2.0, rMax: 30, density: 0.75, exclude: hx });
  const s = sunLight([6, 7, 5], '#fff0d2', 3.3, 4); s.target.position.set(0.5, 0, 1.0);
  scene.add(new THREE.HemisphereLight('#dff1ff', '#b8c2b0', 0.55));
  blob(scene, 0, 0, 3.0, 4.4, ROT, 0.5, 0.003);
  composerOpts = { bloom: [0.2, 0.6, 1.4], vignette: 0.3 };
  const H1 = { f: (u) => ({ pos: lerpV(V(2.05, 0.022, 3.9), V(1.95, 0.022, 3.6), u), at: V(0.15, 0.06, 0), fov: 44 }) };            // Augenhöhe, Autos davor
  const H2 = { f: (u) => ({ pos: V(1.35, 0.018, 1.9 - 0.08 * u), at: V(0.55, 0.75, 0.4), fov: 52 }) };                                // steil nach oben am Tor
  const H3 = { f: (u) => { const a = 0.55 + 0.12 * u; return { pos: V(Math.sin(a) * 9.5, 2.4, Math.cos(a) * 9.5), at: V(0, 0.3, 0), fov: 36 }; } }; // Luftbild über dem Wald
  const H5 = { f: (u) => ({ pos: V(1.1, 0.008, 2.05), at: V(0.85, 0.03, 1.55), fov: 40 }) };                                           // Parkplatz nah, Halle dahinter
  CAMS = SEGNAME === 'verkauf' ? [H3, { f: (u) => ({ pos: lerpV(V(3.0, 0.5, 5.5), V(4.5, 1.2, 8.5), ease(u)), at: V(0, 0.4, 0), fov: 40 }) }, H1] : [H1, H2, H5, H3];
  camera.near = 0.006; camera.far = 1700; camera.fov = 44; camera.position.set(2.05, 0.022, 3.9); camera.lookAt(0.15, 0.06, 0); camera.updateProjectionMatrix();
}

// =====================================================================
if (SHOT === 'tropical') {
  // Heute: Tropical Islands in der Halle (in Metern gebaut). Strand, Lagune, Palmen, künstlicher Himmel an der Stirnwand
  camera.fov = 66; camera.near = 0.1; camera.position.set(0.4, 1.6, 10.5); camera.lookAt(0.0, 11, -40); camera.updateProjectionMatrix();
  renderer.toneMappingExposure = 0.74;
  const RH = 105, LEN = 360, SY = 107 / 105;
  // Gewölbe von innen: helle, lichtdurchlässige Membran-Paneele + Stahlrippen
  const roofTex = canvasTex(2048, 1024, (g, w, h) => { g.fillStyle = '#dfe9f0'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 128) { const gr = g.createLinearGradient(x, 0, x + 128, 0); gr.addColorStop(0, '#c4d3de'); gr.addColorStop(0.5, '#f7fbff'); gr.addColorStop(1, '#c4d3de'); g.fillStyle = gr; g.fillRect(x, 0, 128, h); }
    g.fillStyle = '#9fb0bd'; for (let x = 0; x < w; x += 128) g.fillRect(x, 0, 6, h); for (let y = 0; y < h; y += 170) g.fillRect(0, y, w, 4); });
  roofTex.wrapS = roofTex.wrapT = THREE.RepeatWrapping; roofTex.repeat.set(4, 3);
  const roofM = phys({ map: roofTex, side: THREE.BackSide, roughness: 0.6, emissive: new THREE.Color('#eaf6ff'), emissiveMap: roofTex, emissiveIntensity: 0.35 });
  const roofG = new THREE.CylinderGeometry(RH, RH, LEN, 160, 1, true, -Math.PI / 2, Math.PI); roofG.rotateX(-Math.PI / 2);
  const roof = new THREE.Mesh(roofG, roofM); roof.position.z = -LEN / 2 + 40; roof.scale.set(1, SY, 1); scene.add(roof);
  const ribM = phys({ color: '#f2f5f7', roughness: 0.3, metalness: 0.5 });
  for (let i = 0; i < 12; i++) add(new THREE.Mesh(new THREE.TorusGeometry(RH - 0.5, 0.9, 8, 128, Math.PI), ribM), scene, [0, 0, 30 - i * 30], null, [1, SY, 1], false);
  // Stirnwand: der „künstliche Himmel“ (Ians Aero-Bild)
  aeroBackdrop({ width: 230, horizonY: 8, z: -139, eTop: 0.45, eBot: 0.15, bright: 1.1, mask: [104, 106] });
  // Sand + Lagune
  const sandTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#f2ddb0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${150 + rnd() * 100},${120 + rnd() * 80},${70 + rnd() * 50},0.18)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } });
  sandTex.wrapS = sandTex.wrapT = THREE.RepeatWrapping; sandTex.repeat.set(40, 40);
  add(new THREE.Mesh(new THREE.PlaneGeometry(220, 300), phys({ map: sandTex, roughness: 0.95 })), scene, [0, 0, -100], [-Math.PI / 2, 0, 0]).castShadow = false;
  const lagoonFloor = add(new THREE.Mesh(new THREE.CircleGeometry(1, 96), phys({ color: '#7fdccf', roughness: 0.9 })), scene, [-4, -0.9, -48], [-Math.PI / 2, 0, 0], [34, 30, 1]); lagoonFloor.castShadow = false;
  const rip = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 600; i++) { const x = rnd() * w, y = rnd() * h, r = 6 + rnd() * 22; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } });
  rip.wrapS = rip.wrapT = THREE.RepeatWrapping; rip.repeat.set(10, 10);
  const water = add(new THREE.Mesh(new THREE.CircleGeometry(1, 96), phys({ color: '#22c8d8', roughness: 0.04, transparent: true, opacity: 0.72, clearcoat: 1, bumpMap: rip, bumpScale: 0.6, envMapIntensity: 1.4 })), scene, [-4, 0.03, -48], [-Math.PI / 2, 0, 0], [33.6, 29.6, 1]);
  water.castShadow = false;
  // Palmen
  const trunkTex = canvasTex(64, 512, (g, w, h) => { g.fillStyle = '#a77b4f'; g.fillRect(0, 0, w, h); g.fillStyle = '#7d5634'; for (let y = 0; y < h; y += 22) g.fillRect(0, y, w, 6); });
  trunkTex.wrapS = trunkTex.wrapT = THREE.RepeatWrapping;
  const trunkM = phys({ map: trunkTex, roughness: 0.8 });
  const frondM = phys({ color: '#3fbf35', roughness: 0.45, clearcoat: 0.6, side: THREE.DoubleSide, sheen: 0.5, sheenColor: new THREE.Color('#d6ff9a') });
  function palm(x, z, h, lean, rotY) {
    const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = rotY; scene.add(p);
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(lean * 0.3, h * 0.4, 0), new THREE.Vector3(lean * 0.75, h * 0.75, 0), new THREE.Vector3(lean, h, 0)]);
    const tube = new THREE.TubeGeometry(curve, 32, h * 0.025, 12); const tr = add(new THREE.Mesh(tube, trunkM), p); trunkTex.repeat.set(1, h / 3);
    const top = curve.getPoint(1);
    for (let i = 0; i < 9; i++) {
      const leafG = new THREE.PlaneGeometry(h * 0.42, h * 0.09, 24, 2); const pos = leafG.attributes.position;
      for (let k = 0; k < pos.count; k++) { const u = (pos.getX(k) / (h * 0.42)) + 0.5; pos.setX(k, u * h * 0.42); pos.setY(k, pos.getY(k) * Math.sin(Math.PI * Math.min(u * 1.2, 1)) ); pos.setZ(k, -Math.pow(u, 2) * h * 0.18 + Math.abs(pos.getY(k)) * 0.3); }
      leafG.computeVertexNormals();
      const lf = add(new THREE.Mesh(leafG, frondM), p, [top.x, top.y, top.z]); lf.rotation.set(-Math.PI / 2 + 0.25, 0, i / 9 * Math.PI * 2); lf.rotation.order = 'ZXY';
    }
    for (let i = 0; i < 3; i++) add(new THREE.Mesh(sphere(h * 0.025, 16), phys({ color: '#6b4a2a', roughness: 0.6 })), p, [top.x + Math.cos(i * 2) * h * 0.03, top.y - h * 0.03, Math.sin(i * 2) * h * 0.03]);
  }
  [[-5.5, 3.5, 9, 1.6, 0.25], [6.5, 1.5, 10, -1.8, 2.9], [-9, -6, 11, 2.2, 0.3], [-14, -22, 14, 3, 0.2], [8.5, -9, 12, -2.5, 2.9], [16, -26, 15, -3, 3.0], [-24, -40, 13, 2, 0.1], [22, -48, 14, -2, 3.1], [-6, -70, 15, 1.5, 0.4], [10, -78, 13, -1.5, 2.8], [-30, -60, 12, 2, 0.2], [30, -64, 13, -2, 3]].forEach((a) => palm(...a));
  // Liegen + Sonnenschirm (Aero-Farben)
  const lounger = (x, z, r) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = r; scene.add(g);
    add(new THREE.Mesh(rbox(0.7, 0.08, 1.9, 0.03), white), g, [0, 0.35, 0]); add(new THREE.Mesh(rbox(0.7, 0.08, 0.7, 0.03), white), g, [0, 0.6, -0.95], [0.6, 0, 0]);
    add(new THREE.Mesh(rbox(0.62, 0.05, 1.7, 0.02), phys({ color: '#33b6ee', roughness: 0.4, clearcoat: 0.6 })), g, [0, 0.41, 0.05]);
    [[-0.3, 0.8], [0.3, 0.8], [-0.3, -0.8], [0.3, -0.8]].forEach(([a, b]) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.34, 8), chrome), g, [a, 0.17, b])); };
  lounger(2.6, 4.2, -0.35); lounger(3.8, 3.1, -0.35);
  const um = new THREE.Group(); um.position.set(3.0, 0, 1.4); scene.add(um);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 8), chrome), um, [0, 1.3, 0]);
  add(new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.55, 16, 1, true), phys({ color: '#5fd13a', roughness: 0.5, side: THREE.DoubleSide })), um, [0, 2.55, 0]);
  // Professor freut sich (im Kittel am Strand)
  const prof = makeProfessor('cheer'); prof.position.set(-0.6, 0, 5.0); prof.rotation.y = 0.1; scene.add(prof);
  blob(scene, -0.6, 5.05, 1.2, 0.9, 0, 0.6, 0.01);
  // Licht: warmes Hallenlicht durchs Dach + Himmel
  const s = sunLight([25, 80, 30], '#fff0d0', 3.0, 30); s.target.position.set(0, 0, -10);
  scene.add(new THREE.HemisphereLight('#e8f6ff', '#f2ddb0', 0.9));
  bubbles(10, [-3, 3, 0.8, 4.5, 3, 7], 0.04, 0.12);
  composerOpts = { bloom: [0.25, 0.6, 1.2], warm: [0.035, 0.015, -0.02], vignette: 0.28 };
  const la = prof.userData.la, ra = prof.userData.ra, hd = prof.userData.head;
  ANIM.push((t) => { la.rotation.z = -2.55 + Math.sin(t * 7) * 0.25; ra.rotation.z = 2.55 - Math.sin(t * 7 + 1) * 0.25; hd.rotation.z = Math.sin(t * 3.5) * 0.08; });
  CAMS = [
    { f: (u) => ({ pos: lerpV(V(0.4, 1.6, 10.5), V(0.3, 1.6, 9.6), u), at: V(0, 11, -40), fov: 66 }) },                                   // Totale Strand + Dach
    { f: (u) => ({ pos: V(-0.25 + 0.1 * u, 1.6, 8.3 - 0.3 * u), at: V(-0.6, 1.55, 5), fov: 40 }) },                                       // Professor jubelt
    { f: (u) => ({ pos: V(2, 1.4, 4), at: V(-2 + 3 * u, 26, -30), fov: 72 }) },                                                           // Blick hoch ins Gewölbe
    { f: (u) => ({ pos: V(3 - 1.5 * u, 0.55, -14), at: V(-6, 2, -48), fov: 55 }) },                                                       // Lagune
    { f: (u) => ({ pos: V(-3.2, 5.5 + 0.6 * u, 7.5), at: V(-4.2, 8.8, 3.5), fov: 48 }) },                                                  // Palmwedel
    { f: (u) => ({ pos: V(5.2 - 0.4 * u, 1.1, 6.8), at: V(3.0, 0.6, 3.0), fov: 45 }) },                                                    // Liegen + Schirm
    { f: (u) => ({ pos: V(0, 3, 0), at: V(0, 32, -139), fov: 32 - 4 * ease(u) }) },                                                       // künstlicher Himmel
    { f: (u) => { const e = ease(u); return { pos: lerpV(V(0.2, 1.8, 7.8), V(0.6, 4.5, 17), e), at: V(0, 8, -40), fov: 64 }; } },          // Rückflug, Schluss
  ];
}

// ---------- Rendern ----------
const composer = makeComposer(renderer, scene, camera, composerOpts);
const camAt = CAMS ? cutter(camera, CAMS, (window.__seg || { start: 0 }).start) : null;
window.__renderAt = (t) => { ANIM.forEach((f) => f(t)); const ci = camAt ? camAt(t) : 0; if (LABELS) LABELS(t, ci); composer.render(); if (window.__updateSubs) window.__updateSubs(t); };
if (VIDEO) window.__renderAt((window.__seg || { start: 0 }).start); else { composer.render(); composer.render(); }
if (!VIDEO && window.__updateSubs) window.__updateSubs(99);
window.__done = true;
