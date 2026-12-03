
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
