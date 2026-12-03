// Erfindungen bauen #03 v3 – Der Rucksack-Schirm im Zack-D-Films-Stil
// Farbverlauf ohne Raum, schwebende Objekte, keine Hände, eine Kamerafahrt pro Stufe, Teile fliegen ein und rasten ein.
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { RoundedBoxGeometry as RBG } from 'three/addons/geometries/RoundedBoxGeometry.js';
const { THREE, scene, lamp, sun, front, camera, renderer, canvasTex, composer } = window.dbg;
const RoundedBoxGeometry = RBG;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = x => Math.min(1, Math.max(0, x)), seg = (t, a, b) => cl((t - a) / (b - a));
const eIO = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eOut = x => 1 - Math.pow(1 - x, 3), eIn = x => x * x * x;
const eBk = (x, k = 1.2) => { x = cl(x); const c3 = k + 1; return 1 + c3 * Math.pow(x - 1, 3) + k * Math.pow(x - 1, 2); };
const eSpring = (x, f = 3, d = 5) => { x = cl(x); return 1 - Math.exp(-d * x) * Math.cos(f * Math.PI * x) * (1 - x * 0.0) ; };
const L = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const lerp = (a, b, u) => a + (b - a) * u;
const WY = 0; // Boden (unsichtbar, nur Schatten)
window.DURATION = 81.6;
let sd = 7; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
const E = (rx = 0, ry = 0, rz = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'));
const qFromTo = (a, b) => new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize());
const qAx = (ax, a) => new THREE.Quaternion().setFromAxisAngle(ax.clone().normalize(), a);
const phys = o => new THREE.MeshPhysicalMaterial(o);
const std = (c, r = 0.6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const mk = (g, m, parent, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; (parent || scene).add(o); return o; };
const grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); (parent || scene).add(g); return g; };
const UNITCYL = new THREE.CylinderGeometry(1, 1, 1, 10);
function rod(mat, r, parent) { const o = mk(UNITCYL, mat, parent); o.userData.r = r; return o; }
function setRod(o, a, b) { const d = b.clone().sub(a); const l = Math.max(1e-5, d.length()); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.copy(qFromTo(V(0, 1, 0), d)); o.scale.set(o.userData.r, l, o.userData.r); }
const W2 = (o, x, y, z) => { o.updateMatrixWorld(true); return V(x, y, z).applyMatrix4(o.matrixWorld); };
const reparent = (o, p) => { if (o.parent !== p) p.add(o); };

// ================================================================ BÜHNE: Farbverlauf, Licht, Schattenboden
renderer.toneMappingExposure = 0.92;
window.GARAGE.visible = false;
const glb = scene.children.find(c => c.name === 'Scene' && c.children.length > 20); if (glb) glb.visible = false;
const BG = canvasTex(512, 910, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * 0.42, 10, w / 2, h * 0.5, h * 0.62); gr.addColorStop(0, '#86e0f6'); gr.addColorStop(0.45, '#2a9fc8'); gr.addColorStop(1, '#06324f'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let k = 0; k < 3000; k++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.02})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } });
BG.colorSpace = THREE.SRGBColorSpace;
scene.background = BG; scene.environmentIntensity = 0.32;
lamp.intensity = 0; sun.intensity = 0; front.intensity = 0;
scene.children.forEach(o => { if (o.isHemisphereLight) { o.intensity = 0.45; o.color.set('#e9f6ff'); o.groundColor.set('#3a3330'); } if (o.isPointLight) o.intensity = 0; });
const key = new THREE.SpotLight('#fff0dc', 30, 12, 0.55, 0.85, 1.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 8; key.shadow.bias = -0.0002; key.shadow.normalBias = 0.015; scene.add(key, key.target);
const rim = new THREE.SpotLight('#a8e6ff', 38, 12, 0.6, 0.9, 1.2); scene.add(rim, rim.target);
const fill = new THREE.DirectionalLight('#ffffff', 0.35); fill.position.set(2, 1.5, 3); scene.add(fill);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.2 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
composer.passes.forEach(p => { if (p.constructor && /GTAO/.test(p.constructor.name)) p.enabled = false; });
const bokeh = new BokehPass(scene, camera, { focus: 1.0, aperture: 0.006, maxblur: 0.012 }); composer.insertPass(bokeh, composer.passes.length - 1);
// Arme (aus ws.js) nie zeigen
scene.traverse(o => { if (o.isSkinnedMesh) o.visible = false; });

// ================================================================ TEXTUREN
const noiseTex = (base, amt, w = 256, rep = [1, 1]) => canvasTex(w, w, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); for (let k = 0; k < W * H / 6; k++) { const v = rnd() > 0.5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},${rnd() * amt})`; g.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2, 1 + rnd() * 2); } }, rep);
function weaveNormal(rep = [8, 8]) { const t = canvasTex(128, 128, (g, w, h) => { g.fillStyle = 'rgb(128,128,255)'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { const o = ((x + y) / 4) % 2; g.fillStyle = o ? 'rgb(150,128,240)' : 'rgb(128,150,240)'; g.fillRect(x, y, 3, 3); } }, rep); t.colorSpace = THREE.NoColorSpace; return t; }
const brushed = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#9aa0a6'; g.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { const v = 130 + rnd() * 90; g.strokeStyle = `rgba(${v},${v},${v + 4},0.35)`; g.beginPath(); const y = rnd() * h; g.moveTo(0, y); g.lineTo(w, y + rnd() * 2 - 1); g.stroke(); } });
const chrome = phys({ color: '#e8ecf0', metalness: 1, roughness: 0.12 });
const steel = phys({ color: '#cfd4da', metalness: 1, roughness: 0.28, map: brushed });
const zinc = phys({ color: '#c9d1d8', metalness: 1, roughness: 0.35, map: brushed });
const darkSteel = phys({ color: '#4a4f56', metalness: 1, roughness: 0.38 });
const blackM = phys({ color: '#141518', roughness: 0.45, clearcoat: 0.2 });
const rubber = phys({ color: '#1b1c1f', roughness: 0.85 });
const oakTex = canvasTex(256, 1024, (g, w, h) => { g.fillStyle = '#9a6a3a'; g.fillRect(0, 0, w, h); for (let k = 0; k < 160; k++) { const x = rnd() * w; g.strokeStyle = `rgba(${60 + rnd() * 40},${35 + rnd() * 25},${15 + rnd() * 12},${0.25 + rnd() * 0.35})`; g.lineWidth = 1 + rnd() * 3; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= h; y += 32) g.lineTo(x + Math.sin(y * 0.01 + k) * 6 + (rnd() - 0.5) * 2, y); g.stroke(); } for (let k = 0; k < 4; k++) { const cx = rnd() * w, cy = rnd() * h; for (let r = 3; r < 22; r += 3) { g.strokeStyle = 'rgba(70,40,15,0.35)'; g.beginPath(); g.ellipse(cx, cy, r * 0.6, r * 1.8, 0, 0, 7); g.stroke(); } } });
const oak = phys({ map: oakTex, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.5 });
const dropM = phys({ color: '#e6f7ff', roughness: 0.02, transmission: 0.8, transparent: true, opacity: 0.85, thickness: 0.01 });

// ================================================================ SCHRAUBE mit Gewinde (Ursprung = Kopf-Oberseite, Achse −y)
function makeScrew(len = 0.022, d = 0.0035, mat = zinc) {
  const g = grp(); const r = d / 2;
  const head = mk(new THREE.CylinderGeometry(r * 2.0, r * 0.95, r * 1.4, 24), mat, g, 0, -r * 0.7, 0);
  for (const a of [0, Math.PI / 2]) { const c = mk(new THREE.BoxGeometry(r * 2.4, r * 0.6, r * 0.45), blackM, g, 0, -r * 0.2, 0); c.rotation.y = a; }
  mk(new THREE.CylinderGeometry(r * 0.72, r * 0.72, len, 12), mat, g, 0, -r * 1.4 - len / 2, 0);
  mk(new THREE.ConeGeometry(r * 0.72, r * 2.2, 12), mat, g, 0, -r * 1.4 - len - r * 1.1, 0).rotation.x = Math.PI;
  const pts = []; const turns = len / (r * 0.9); for (let i = 0; i <= turns * 24; i++) { const a = i / 24 * Math.PI * 2; pts.push(V(Math.cos(a) * r * 0.85, -r * 1.6 - i / 24 * r * 0.9, Math.sin(a) * r * 0.85)); }
  mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.ceil(turns * 24), r * 0.22, 5), mat, g);
  g.userData.len = len + r * 1.4; g.traverse(o => o.castShadow = false); return g;
}
function makeNut(d = 0.006, mat = zinc) { const g = grp(); const n = mk(new THREE.CylinderGeometry(d * 0.92, d * 0.92, d * 0.8, 6), mat, g); mk(new THREE.CylinderGeometry(d * 0.5, d * 0.5, d * 0.82, 16), darkSteel, g); const ch = mk(new THREE.TorusGeometry(d * 0.85, d * 0.08, 4, 6), mat, g, 0, d * 0.4, 0); ch.rotation.x = Math.PI / 2; return g; }
function makeBolt(len = 0.03, d = 0.005, mat = zinc) { const g = grp(); mk(new THREE.CylinderGeometry(d * 0.95, d * 0.95, d * 0.65, 6), mat, g, 0, d * 0.32, 0); mk(new THREE.CylinderGeometry(d * 0.5, d * 0.5, len, 14), mat, g, 0, -len / 2, 0); const pts = []; for (let i = 0; i <= len / (d * 0.3) * 20; i++) { const a = i / 20 * Math.PI * 2; pts.push(V(Math.cos(a) * d * 0.5, -i / 20 * d * 0.3 - 0.001, Math.sin(a) * d * 0.5)); } mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length, d * 0.08, 4), mat, g); return g; }

// ================================================================ REGENSCHIRM (rot, mit Naht, Saum, Innenseite)
const UR = 0.42, NR = 8, SUB = 8, MS = 16, HUB = 0.80, VENT = 0.105;
const canTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#a8121c'; g.fillRect(0, 0, w, h); for (let k = 0; k < 3000; k++) { const v = rnd() > 0.5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},0.04)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } g.fillStyle = 'rgba(70,0,8,0.55)'; g.fillRect(0, 0, 3, h); g.fillRect(w - 3, 0, 3, h); g.fillStyle = '#f3efe6'; g.fillRect(0, h - 26, w, 14); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, h - 12, w, 2); });
const canW = weaveNormal([6, 12]);
const canOut = phys({ map: canTex, normalMap: canW, normalScale: new THREE.Vector2(0.25, 0.25), roughness: 0.62, side: THREE.FrontSide });
const canIn = phys({ map: canTex, color: '#7a5a5a', roughness: 0.8, side: THREE.BackSide });
function ribTheta(st, f) { const closed = [Math.PI - 0.05, 0], open = [1.38, 0.85], inv = [0.55, -0.25]; let a = lerp(closed[0], open[0], st.open), c = lerp(closed[1], open[1], st.open); a = lerp(a, inv[0], st.inv); c = lerp(c, inv[1], st.inv); return a + c * f; }
function canopyPoint(st, phi, s, out) {
  const n = 12, ds = s / n; let r = 0, y = 0;
  for (let k = 0; k < n; k++) { const th = ribTheta(st, (k + 0.5) * ds / UR); r += Math.sin(th) * ds; y += Math.cos(th) * ds; }
  const u = ((phi / (2 * Math.PI / NR)) % 1 + 1) % 1, f = s / UR, bul = Math.sin(Math.PI * u);
  const op = cl(st.open);
  const rr = r * (1 - 0.055 * bul * f * op * (1 - st.inv)) + (1 - op) * 0.014 * bul * Math.sqrt(f) + st.inv * 0.03 * bul * f;
  let yy = y - 0.018 * bul * f * op * (1 - st.inv);
  if (st.flap) yy += st.flap * Math.sin(st.time * 31 + phi * 3 + f * 7) * f;
  return out.set(Math.cos(phi) * rr, HUB + yy, Math.sin(phi) * rr);
}
function canGeo(s0, s1, a0 = 0, a1 = Math.PI * 2) { const NU = Math.max(4, Math.round(NR * SUB * (a1 - a0) / (Math.PI * 2))), g = new THREE.BufferGeometry(); const pos = new Float32Array((NU + 1) * (MS + 1) * 3), uv = new Float32Array((NU + 1) * (MS + 1) * 2), idx = []; for (let j = 0; j <= MS; j++) for (let i = 0; i <= NU; i++) { const k = j * (NU + 1) + i; uv[k * 2] = (a0 + (a1 - a0) * i / NU) / (Math.PI * 2) * NR; uv[k * 2 + 1] = 1 - (s0 + (s1 - s0) * j / MS) / UR; } for (let j = 0; j < MS; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, c, b, b, c, d); } g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.userData = { s0, s1, a0, a1, NU }; return g; }
const _p = V();
function updCan(g, st, lift = 0, scaleS = 1) { const { s0, s1, a0, a1, NU } = g.userData, p = g.attributes.position; for (let j = 0; j <= MS; j++) { const s = (s0 + (s1 - s0) * j / MS) * scaleS; for (let i = 0; i <= NU; i++) { canopyPoint(st, a0 + (a1 - a0) * i / NU, s, _p); p.setXYZ(j * (NU + 1) + i, _p.x, _p.y + lift, _p.z); } } p.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); }
function buildUmbrella() {
  const U = grp(); const api = { U, st: { open: 0, inv: 0, flap: 0, time: 0 }, cutProg: 0, plugOff: 0, capIn: 0, capOn: false, tieK: [], handleOn: true };
  const shaftM = phys({ color: '#26282c', metalness: 0.85, roughness: 0.3 });
  api.shaft = mk(new THREE.CylinderGeometry(0.0055, 0.0055, 0.86, 16), shaftM, U, 0, 0.43, 0);
  mk(new THREE.CylinderGeometry(0.004, 0.0075, 0.06, 16), chrome, U, 0, 0.835, 0); mk(new THREE.SphereGeometry(0.005, 12, 8), chrome, U, 0, 0.866, 0);
  mk(new THREE.CylinderGeometry(0.013, 0.012, 0.024, 20), blackM, U, 0, HUB + 0.004, 0);
  api.runner = mk(new THREE.CylinderGeometry(0.0115, 0.0115, 0.048, 20), blackM, U, 0, 0.5, 0);
  mk(new THREE.TorusGeometry(0.0062, 0.0015, 6, 20), chrome, U, 0, 0.002, 0).rotation.x = Math.PI / 2;
  const handle = grp(U); api.handle = handle; const woodM = phys({ map: oakTex, color: '#b07040', roughness: 0.3, clearcoat: 0.8 });
  mk(new THREE.CylinderGeometry(0.0075, 0.0075, 0.012, 16), chrome, handle, 0, -0.004, 0);
  mk(new THREE.CylinderGeometry(0.014, 0.012, 0.11, 20), woodM, handle, 0, -0.065, 0);
  const hook = mk(new THREE.TorusGeometry(0.045, 0.014, 14, 28, Math.PI), woodM, handle, 0.045, -0.12, 0); hook.rotation.z = Math.PI;
  // Dach: Außen- und Innenseite, Stopfen (Mitte, wird später ausgeschnitten), Deckel (zweites Dach)
  api.gOut = canGeo(VENT, UR); api.gPlug = canGeo(0.012, VENT); api.gCap = canGeo(0.012, 0.165); api.gCut = null;
  api.canO = mk(api.gOut, canOut, U); api.canI = mk(api.gOut, canIn, U); api.canI.castShadow = false;
  api.plug = grp(U); api.plugO = mk(api.gPlug, canOut, api.plug); api.plugI = mk(api.gPlug, canIn, api.plug);
  api.cap = grp(U); api.capO = mk(api.gCap, canOut, api.cap); api.capI = mk(api.gCap, canIn, api.cap); api.cap.visible = false;
  const capRing = mk(new THREE.TorusGeometry(1, 0.0016, 6, 64), phys({ color: '#f3efe6', roughness: 0.8 }), api.cap); capRing.rotation.x = Math.PI / 2; api.capRing = capRing;
  // Schnittkante (helle, dünne Stoffkante – kein schwarzer Ring)
  api.cutEdge = mk(new THREE.BufferGeometry(), phys({ color: '#f1d9d6', roughness: 0.9 }), U); api.cutEdge.visible = false; api.cutEdge.castShadow = false;
  const ribM = phys({ color: '#1d1e22', metalness: 0.75, roughness: 0.35 });
  api.ribs = []; api.strs = []; api.tips = []; api.ties = [];
  for (let i = 0; i < NR; i++) { api.ribs.push([0, 1, 2, 3].map(() => rod(ribM, 0.0017, U))); api.strs.push(rod(ribM, 0.0014, U)); const tip = mk(new THREE.CylinderGeometry(0.0035, 0.0045, 0.014, 10), blackM, U); api.tips.push(tip);
    const tie = grp(U); const loop = mk(new THREE.TorusGeometry(0.012, 0.0012, 5, 20), blackM, tie); loop.scale.set(0.6, 1.25, 1); const head = mk(new RoundedBoxGeometry(0.006, 0.005, 0.007, 2, 0.001), blackM, tie, 0.006, 0.014, 0); const tail = mk(new THREE.BoxGeometry(0.0025, 0.0011, 1), blackM, tie, 0.006, 0.0165, 0.0); tie.userData = { loop, head, tail }; tie.visible = false; api.ties.push(tie); }
  api.update = function () {
    const s = this.st; updCan(this.gOut, s); this.canI.geometry = this.gOut;
    this.plug.visible = this.plugOff < 1; if (this.plug.visible) { updCan(this.gPlug, s); }
    this.cap.visible = this.capOn; if (this.capOn) { const cs = { ...s, flap: s.flap * 0.4 }; updCan(this.gCap, cs, 0.03); const p = canopyPoint(cs, 0, 0.165, V()); capRing.position.y = p.y + 0.03 - 0.001; capRing.scale.set(Math.hypot(p.x, p.z), Math.hypot(p.x, p.z), 1); }
    if (this.cutProg > 0 && this.cutProg < 1 && this.plugOff === 0) { const pts = []; const n = Math.max(2, Math.round(64 * this.cutProg)); for (let i = 0; i <= n; i++) pts.push(canopyPoint(s, i / 64 * Math.PI * 2, VENT, V()).add(V(0, 0.0012, 0))); this.cutEdge.geometry.dispose(); this.cutEdge.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, 0.0013, 4); this.cutEdge.visible = true; } else this.cutEdge.visible = false;
    const ry = lerp(0.36, HUB - 0.21, cl(s.open)) + s.inv * 0.03 + Math.max(0, s.open - 1) * 0.1; this.runner.position.y = ry;
    for (let i = 0; i < NR; i++) { const ph = i / NR * Math.PI * 2; const P = [0.03, 0.33, 0.66, 1.0].map(f => canopyPoint(s, ph, f * UR, V()).add(V(0, -0.0035, 0)));
      for (let k = 0; k < 3; k++) setRod(this.ribs[i][k], P[k], P[k + 1]); this.ribs[i][3].visible = false;
      const tp = canopyPoint(s, ph, UR + 0.006, V()); this.tips[i].position.copy(tp); this.tips[i].quaternion.copy(qFromTo(V(0, -1, 0), tp.clone().sub(P[3])));
      setRod(this.strs[i], V(0, ry + 0.012, 0), canopyPoint(s, ph, 0.42 * UR, V()).add(V(0, -0.005, 0)));
      const tie = this.ties[i], k = this.tieK[i] || 0; tie.visible = k > 0; if (tie.visible) { const p = canopyPoint(s, ph, 0.14, V()); tie.position.copy(p).add(V(0, 0.012, 0)); tie.rotation.set(0, -ph, 0); tie.userData.loop.scale.set(0.6, 1.25 * Math.max(0.3, 1 - (k > 1 ? 0 : 0)), 1); const tl = k < 1 ? 0.03 : Math.max(0.004, 0.03 * (2 - k)); tie.userData.tail.scale.z = tl; tie.userData.tail.position.z = tl / 2; } }
  };
  return api;
}

// ================================================================ BASECAP (schwebt) + KLEBEBAND
const CAP = grp(); { const navy = phys({ color: '#1a2440', roughness: 0.85, sheen: 0.15, sheenColor: new THREE.Color('#3a4a6a'), normalMap: weaveNormal([10, 10]), normalScale: new THREE.Vector2(0.4, 0.4) });
  const crownTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { const x = i * w / 6; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(0,0,0,0.5)'; g.beginPath(); g.arc(i * w / 6 + w / 12, h * 0.35, 4, 0, 7); g.fill(); } g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(0, h - 14, w, 14); });
  navy.map = crownTex;
  const crown = mk(new THREE.SphereGeometry(0.09, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), navy, CAP); crown.scale.set(1, 0.92, 1.08);
  mk(new THREE.SphereGeometry(0.009, 14, 10), navy, CAP, 0, 0.083, 0);
  const inner = mk(new THREE.SphereGeometry(0.088, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), phys({ color: '#d9d4c7', roughness: 0.9, side: THREE.BackSide }), CAP); inner.scale.set(1, 0.92, 1.08);
  const sh = new THREE.Shape(); sh.absellipse(0, 0, 0.098, 0.17, 0, Math.PI, false); sh.lineTo(-0.098, 0); const hole = new THREE.Path(); hole.absellipse(0, 0, 0.089, 0.096, 0, Math.PI * 2, true); sh.holes.push(hole);
  const bg = new THREE.ExtrudeGeometry(sh, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.0012, bevelSegments: 2, curveSegments: 48 });
  const bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), y = bp.getY(i); bp.setZ(i, bp.getZ(i) - (x * x) * 2.2 - Math.max(0, y) * 0.05); } bg.computeVertexNormals();
  const brim = mk(bg, phys({ color: '#1f2d4f', roughness: 0.8, sheen: 0.4 }), CAP); brim.rotation.x = -Math.PI / 2; brim.position.set(0, 0.002, 0);
  for (let i = 0; i < 5; i++) { const st = mk(new THREE.TorusGeometry(0.11 + i * 0.012, 0.0008, 4, 40, Math.PI * 0.9), phys({ color: '#c9c3b5', roughness: 0.9 }), CAP); st.rotation.x = -Math.PI / 2; st.rotation.z = Math.PI * 0.05; st.position.set(0, 0.006, 0); st.scale.set(0.82 - i * 0.04, 1.35, 1); st.visible = false; }
}
const tapeTex = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#c5cad0'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,85,92,0.35)'; for (let x = 0; x < w; x += 4) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }, [8, 1]);
const tapeM = phys({ map: tapeTex, metalness: 0.55, roughness: 0.42, side: THREE.DoubleSide });
// Band aus Punkten + Außennormalen, wird bis zur Länge `prog` (0..1) gezeichnet
function ribbonGeo(pts, nrm, w, prog) { const n = Math.max(2, Math.round(pts.length * prog)); const pos = [], idx = [], uv = []; let acc = 0; for (let i = 0; i < n; i++) { const p = pts[i], t = (pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)])).normalize(); const sv = t.clone().cross(nrm[i]).normalize().multiplyScalar(w / 2); const q = p.clone().addScaledVector(nrm[i], 0.0012); pos.push(...q.clone().add(sv).toArray(), ...q.clone().sub(sv).toArray()); if (i) acc += p.distanceTo(pts[i - 1]); uv.push(acc * 8, 0, acc * 8, 1); if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
const TAPE_PTS = [], TAPE_N = [];
{ // Runde um die Krone (h = 0.035), dann über den Griff nach oben und hinten wieder runter, zweite halbe Runde
  const rC = (y) => 0.092 * Math.sqrt(Math.max(0.02, 1 - Math.pow(y / 0.083, 2)));
  const h0 = 0.032; for (let i = 0; i <= 80; i++) { const a = Math.PI / 2 + i / 80 * Math.PI * 2; const p = V(Math.cos(a) * rC(h0) * 1.0, h0, Math.sin(a) * rC(h0) * 1.08); TAPE_PTS.push(p); TAPE_N.push(V(Math.cos(a), 0.15, Math.sin(a)).normalize()); }
  const ry = 0.083 * 0.92, rz = 0.097 * 1.0, th0 = Math.asin(h0 / ry); for (let i = 1; i <= 60; i++) { const th = th0 + i / 60 * (Math.PI - 2 * th0); const bump = Math.exp(-Math.pow((th - Math.PI / 2) / 0.28, 2)) * 0.014; const y = ry * Math.sin(th), z = rz * Math.cos(th); const n = V(0, y / (ry * ry), z / (rz * rz)).normalize(); TAPE_PTS.push(V(0, y, z).addScaledVector(n, 0.002 + bump)); TAPE_N.push(n); }
}
const TAPE = mk(new THREE.BufferGeometry(), tapeM, CAP); TAPE.castShadow = false;
const TAPEROLL = grp(); { mk(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 40, 1, true), tapeM, TAPEROLL).rotation.x = Math.PI / 2; for (const z of [-0.015, 0.015]) { const r = mk(new THREE.RingGeometry(0.03, 0.045, 40), phys({ color: '#9aa1a8', metalness: 0.4, roughness: 0.5, side: THREE.DoubleSide }), TAPEROLL, 0, 0, z); } mk(new THREE.CylinderGeometry(0.03, 0.03, 0.031, 40, 1, true), phys({ color: '#b88c58', roughness: 0.9, side: THREE.DoubleSide }), TAPEROLL).rotation.x = Math.PI / 2; } TAPEROLL.visible = false;

// ================================================================ WERKZEUGE (schweben, keine Hände)
// Bügelsäge: Ursprung = Mitte der Zahnkante, Sägerichtung lokal x, Bügel oben (+y)
const HACKSAW = grp(); { const fr = phys({ color: '#1f6fd0', metalness: 0.3, roughness: 0.35, clearcoat: 0.6 }); const bl = phys({ color: '#d9dde2', metalness: 1, roughness: 0.2 });
  mk(new THREE.BoxGeometry(0.3, 0.012, 0.0007), bl, HACKSAW, 0, 0.006, 0); const teeth = mk(new THREE.BoxGeometry(0.3, 0.002, 0.0012), darkSteel, HACKSAW, 0, 0.0, 0);
  const pts = [V(-0.16, 0.012, 0), V(-0.16, 0.09, 0), V(0.16, 0.09, 0), V(0.16, 0.012, 0)]; for (let i = 0; i < 3; i++) { const r = rod(fr, 0.0055, HACKSAW); setRod(r, pts[i], pts[i + 1]); }
  for (const x of [-0.16, 0.16]) mk(new THREE.CylinderGeometry(0.004, 0.004, 0.012, 10), chrome, HACKSAW, x, 0.012, 0).rotation.x = Math.PI / 2;
  const gh = mk(new RoundedBoxGeometry(0.03, 0.1, 0.028, 3, 0.012), phys({ color: '#1b1c1f', roughness: 0.7 }), HACKSAW, 0.19, 0.03, 0); gh.rotation.z = -0.5; }
HACKSAW.visible = false;
// Akkuschrauber: Ursprung = Bitspitze, Achse lokal +y (Bit zeigt nach −y), Griff nach −z
const DRILL = grp(); const DRILLBIT = grp(DRILL); { const y = phys({ color: '#f2b705', roughness: 0.35, clearcoat: 0.5 }), k = phys({ color: '#1d1e21', roughness: 0.55 });
  mk(new THREE.CylinderGeometry(0.0032, 0.0032, 0.05, 6), chrome, DRILLBIT, 0, 0.025, 0); for (const a of [0, Math.PI / 2]) { const c = mk(new THREE.BoxGeometry(0.0055, 0.008, 0.0012), chrome, DRILLBIT, 0, 0.004, 0); c.rotation.y = a; }
  mk(new THREE.CylinderGeometry(0.011, 0.014, 0.04, 20), k, DRILL, 0, 0.07, 0); for (let i = 0; i < 12; i++) { const r = mk(new THREE.BoxGeometry(0.002, 0.03, 0.002), darkSteel, DRILL, Math.cos(i / 12 * 6.28) * 0.0135, 0.072, Math.sin(i / 12 * 6.28) * 0.0135); }
  mk(new THREE.CylinderGeometry(0.026, 0.024, 0.1, 28), y, DRILL, 0, 0.14, 0); mk(new THREE.CylinderGeometry(0.027, 0.027, 0.012, 28), k, DRILL, 0, 0.1, 0);
  mk(new RoundedBoxGeometry(0.036, 0.04, 0.12, 3, 0.012), k, DRILL, 0, 0.16, -0.075); mk(new RoundedBoxGeometry(0.06, 0.07, 0.07, 3, 0.012), y, DRILL, 0, 0.16, -0.15); mk(new RoundedBoxGeometry(0.01, 0.018, 0.014, 2, 0.003), phys({ color: '#d42020', roughness: 0.4 }), DRILL, 0, 0.13, -0.035); }
DRILL.visible = false;
// Cuttermesser: Ursprung = Klingenspitze, Achse +y Richtung Griff
const CUTTER = grp(); { const bl = new THREE.Shape(); bl.moveTo(0, 0); bl.lineTo(0.009, 0.014); bl.lineTo(0.009, 0.034); bl.lineTo(-0.003, 0.034); bl.lineTo(-0.003, 0.01); bl.lineTo(0, 0); mk(new THREE.ExtrudeGeometry(bl, { depth: 0.0006, bevelEnabled: false }), phys({ color: '#e1e5ea', metalness: 1, roughness: 0.15 }), CUTTER, -0.003, 0, -0.0003); for (let i = 1; i < 3; i++) { const l = mk(new THREE.BoxGeometry(0.0004, 0.014, 0.0008), darkSteel, CUTTER, 0.002, 0.012 + i * 0.006, 0); l.rotation.z = 0.6; }
  mk(new RoundedBoxGeometry(0.021, 0.14, 0.013, 3, 0.005), phys({ color: '#f5c400', roughness: 0.3, clearcoat: 0.6 }), CUTTER, 0.002, 0.1, 0); mk(new RoundedBoxGeometry(0.012, 0.02, 0.004, 2, 0.0015), blackM, CUTTER, 0.002, 0.07, 0.0075); mk(new THREE.BoxGeometry(0.016, 0.1, 0.0016), rubber, CUTTER, 0.002, 0.11, -0.0066); }
CUTTER.visible = false;
// Seitenschneider fürs Kabelbinder-Ende
const SNIP = grp(); { const r = phys({ color: '#d42020', roughness: 0.45 }); for (const s of [-1, 1]) { const h = mk(new RoundedBoxGeometry(0.012, 0.09, 0.008, 2, 0.003), r, SNIP, s * 0.012, 0.07, 0); h.rotation.z = s * 0.12; mk(new THREE.BoxGeometry(0.008, 0.024, 0.006), darkSteel, SNIP, s * 0.004, 0.012, 0).rotation.z = -s * 0.15; } mk(new THREE.CylinderGeometry(0.005, 0.005, 0.01, 12), chrome, SNIP, 0, 0.024, 0).rotation.x = Math.PI / 2; } SNIP.visible = false;

// ================================================================ HOLZLEISTE + ROHRSCHELLEN (Leiste: Ursprung unten, Länge +y, Vorderseite +z)
const LEISTE = grp(); mk(new RoundedBoxGeometry(0.045, 0.5, 0.016, 2, 0.0025), oak, LEISTE, 0, 0.25, 0);
const CLAMP_Y = [0.38, 0.48]; const SHAFT_Z = 0.008 + 0.017; // Stockmitte vor der Leiste
function makeClamp() {
  const c = grp(); const band = mk(new THREE.CylinderGeometry(0.0098, 0.0098, 0.013, 32, 1, true, Math.PI * 0.62, Math.PI * 1.76), zinc, c, 0, 0, SHAFT_Z - 0.008); band.material = zinc.clone(); band.material.side = THREE.DoubleSide;
  const liner = mk(new THREE.CylinderGeometry(0.0072, 0.0072, 0.012, 32, 1, true, Math.PI * 0.62, Math.PI * 1.76), phys({ color: '#18191b', roughness: 0.9, side: THREE.DoubleSide }), c, 0, 0, SHAFT_Z - 0.008);
  const plate = mk(new RoundedBoxGeometry(0.05, 0.013, 0.0022, 2, 0.0008), zinc, c, 0, 0, 0.0011);
  for (const x of [-0.019, 0.019]) mk(new THREE.CylinderGeometry(0.0021, 0.0021, 0.0026, 14), darkSteel, c, x, 0, 0.0011).rotation.x = Math.PI / 2;
  const fl = []; for (const s of [-1, 1]) { const f = mk(new RoundedBoxGeometry(0.0022, 0.013, 0.012, 2, 0.0006), zinc, c, s * 0.0042, 0, SHAFT_Z - 0.008 + 0.0155); fl.push(f); }
  const bolt = makeBolt(0.022, 0.0034); c.add(bolt); bolt.rotation.z = Math.PI / 2; bolt.position.set(-0.009, 0, SHAFT_Z - 0.008 + 0.017);
  const nut = makeNut(0.0036); c.add(nut); nut.rotation.z = Math.PI / 2; c.userData = { fl, bolt, nut, band };
  return c;
}
const CLAMPS = CLAMP_Y.map(() => makeClamp()); CLAMPS.forEach(c => LEISTE.add(c));
const CSCREWS = []; for (let i = 0; i < 4; i++) { const s = makeScrew(0.018, 0.0035); LEISTE.add(s); CSCREWS.push(s); }

// ================================================================ RUCKSACK (Ursprung Boden-Mitte, vorne +z)
const BP = grp();
const BPW = 0.30, BPH = 0.44, BPD = 0.17;
const bpFab = phys({ color: '#c46f04', roughness: 0.78, sheen: 0.6, sheenColor: new THREE.Color('#ffd98a'), normalMap: weaveNormal([14, 20]), normalScale: new THREE.Vector2(0.5, 0.5) });
const bpDark = phys({ color: '#2b2f36', roughness: 0.8, sheen: 0.4, sheenColor: new THREE.Color('#7b8494'), normalMap: weaveNormal([14, 20]), normalScale: new THREE.Vector2(0.5, 0.5) });
const bpWet = phys({ color: '#7a5410', roughness: 0.4, clearcoat: 0.4, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
function bulgeBox(w, h, d, r, bulgeF, bulgeB) { const g = new RoundedBoxGeometry(w, h, d, 6, r); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const fx = 1 - Math.pow(x / (w / 2), 2), fy = 1 - Math.pow(y / (h / 2), 2); const k = Math.max(0, fx) * Math.max(0, fy); if (z > 0) p.setZ(i, z + bulgeF * k); else p.setZ(i, z - bulgeB * k); const top = y > h / 2 - r * 1.5 ? 1 : 0; p.setX(i, x * (1 - 0.06 * (y / h + 0.5))); } g.computeVertexNormals(); return g; }
{ const body = mk(bulgeBox(BPW, BPH, BPD, 0.07, 0.018, 0.006), bpFab, BP, 0, BPH / 2, 0); BP.userData.body = body;
  mk(bulgeBox(BPW * 0.99, 0.05, BPD * 0.99, 0.024, 0.004, 0.002), bpDark, BP, 0, 0.026, 0);
  const pocket = mk(bulgeBox(0.23, 0.17, 0.05, 0.035, 0.012, 0), bpDark, BP, 0, 0.12, BPD / 2 + 0.012); BP.userData.pocket = pocket;
  // Paspel um die Front und Reißverschlüsse
  const pip = phys({ color: '#2b2f36', roughness: 0.6 }); const loop = (w, h, r, z, y0, segs = 80) => { const pts = []; for (let i = 0; i < segs; i++) { const a = i / segs * Math.PI * 2; const cx = Math.cos(a), cy = Math.sin(a); pts.push(V(Math.sign(cx) * Math.min(Math.abs(cx) * (w / 2) * 1.4, w / 2 - r + r * Math.abs(cx)), y0 + Math.sign(cy) * Math.min(Math.abs(cy) * (h / 2) * 1.4, h / 2 - r + r * Math.abs(cy)), z)); } return new THREE.CatmullRomCurve3(pts, true); };
  mk(new THREE.TubeGeometry(loop(BPW * 0.93, BPH * 0.95, 0.07, BPD / 2 + 0.006, BPH / 2), 160, 0.0035, 6, true), pip, BP);
  const zipTex = canvasTex(256, 16, (g, w, h) => { g.fillStyle = '#1a1b1e'; g.fillRect(0, 0, w, h); g.fillStyle = '#9aa0a6'; for (let x = 0; x < w; x += 4) g.fillRect(x, 4, 2, 8); }, [30, 1]);
  const zipM = phys({ map: zipTex, roughness: 0.5, metalness: 0.4 });
  const arc = []; for (let i = 0; i <= 40; i++) { const a = Math.PI * 0.08 + i / 40 * Math.PI * 0.84; arc.push(V(Math.cos(a) * -0.13, BPH * 0.58 + Math.sin(a) * 0.16, BPD / 2 + 0.017 * Math.sin(a) + 0.004)); }
  mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arc), 80, 0.003, 6), zipM, BP);
  const zp = mk(new THREE.BoxGeometry(0.18, 0.006, 0.003), zipM, BP, 0, 0.19, BPD / 2 + 0.04);
  for (const [x, y, z] of [[0.08, 0.19, BPD / 2 + 0.043], [0.11, BPH * 0.73, BPD / 2 + 0.018]]) { const pl = grp(BP, x, y, z); mk(new RoundedBoxGeometry(0.008, 0.016, 0.004, 2, 0.0015), chrome, pl, 0, -0.006, 0); const cord = rod(phys({ color: '#d42020', roughness: 0.7 }), 0.0018, pl); setRod(cord, V(0, -0.012, 0.001), V(0.002, -0.035, 0.004)); }
  // Logo-Patch (Leder)
  const logo = canvasTex(128, 96, (g, w, h) => { g.fillStyle = '#7a4a26'; g.fillRect(0, 0, w, h); g.setLineDash([5, 4]); g.strokeStyle = '#e8d2b0'; g.lineWidth = 3; g.strokeRect(8, 8, w - 16, h - 16); g.setLineDash([]); g.fillStyle = '#f2e2c4'; g.font = '900 30px sans-serif'; g.textAlign = 'center'; g.fillText('RAIN', w / 2, 58); });
  mk(new RoundedBoxGeometry(0.05, 0.036, 0.003, 2, 0.001), phys({ map: logo, roughness: 0.6 }), BP, 0, 0.27, BPD / 2 + 0.019).rotation.x = -0.05;
  // Tragegriff oben, Schultergurte hinten
  { const pts = [V(-0.03, BPH - 0.005, -0.035), V(-0.026, BPH + 0.02, -0.035), V(0, BPH + 0.03, -0.035), V(0.026, BPH + 0.02, -0.035), V(0.03, BPH - 0.005, -0.035)]; const hg = mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.005, 8), bpDark, BP); hg.scale.z = 1; }
  for (const s of [-1, 1]) { const pts = [V(s * 0.06, BPH - 0.04, -BPD / 2 - 0.004), V(s * 0.07, BPH * 0.7, -BPD / 2 - 0.03), V(s * 0.085, BPH * 0.35, -BPD / 2 - 0.035), V(s * 0.11, 0.07, -BPD / 2 - 0.01)]; mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.016, 10), bpDark, BP).scale.set(1, 1, 1); mk(new RoundedBoxGeometry(0.03, 0.02, 0.008, 2, 0.003), blackM, BP, s * 0.105, 0.09, -BPD / 2 - 0.012); }
  // Seitentasche aus Netz (rechts, +x)
  const meshTex = canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#2b2f36'; g.lineWidth = 3; for (let x = -w; x < w * 2; x += 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke(); g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.stroke(); } }, [2, 2]);
  const side = mk(bulgeBox(0.035, 0.16, 0.13, 0.015, 0.0, 0.0), phys({ map: meshTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.8 }), BP, BPW / 2 + 0.008, 0.1, 0); BP.userData.side = side;
  mk(new THREE.BoxGeometry(0.036, 0.008, 0.13), bpDark, BP, BPW / 2 + 0.008, 0.18, 0);
  mk(new THREE.BoxGeometry(0.2, 0.005, 0.01), new THREE.MeshBasicMaterial({ color: '#0c0d0f' }), BP, 0, BPH - 0.006, -0.068); // Schlitz Laptopfach
  // Nässe: dunkle Flecken als Textur-Overlay auf der Front
  const wetTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let k = 0; k < 26; k++) { const x = rnd() * w, y = rnd() * h * 0.9, r = 10 + rnd() * 30; const gr = g.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, '#fff'); gr.addColorStop(0.7, '#aaa'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillRect(x - 2, y, 4, r * 1.5 * rnd()); } });
  bpWet.alphaMap = wetTex; const wet = mk(bulgeBox(BPW + 0.004, BPH + 0.004, BPD + 0.004, 0.07, 0.018, 0.006), bpWet, BP, 0, BPH / 2, 0); wet.castShadow = false; BP.userData.wet = wet;
}

// ================================================================ KUGELGELENK, WINDFAHNE, SENSOR, MOTOR, POWERBANK, KABEL
const JOINT = grp(); { mk(new THREE.CylinderGeometry(0.0055, 0.0055, 0.16, 16), steel, JOINT, 0, -0.08, 0); const sock = mk(new THREE.CylinderGeometry(0.014, 0.011, 0.026, 28), blackM, JOINT, 0, 0.0, 0); for (let i = 0; i < 24; i++) { const r = mk(new THREE.BoxGeometry(0.0016, 0.018, 0.0016), darkSteel, JOINT, Math.cos(i / 24 * 6.28) * 0.0138, 0.001, Math.sin(i / 24 * 6.28) * 0.0138); }
  mk(new THREE.SphereGeometry(0.0125, 28, 20), chrome, JOINT, 0, 0.02, 0); mk(new THREE.CylinderGeometry(0.0085, 0.0085, 0.022, 20), steel, JOINT, 0, 0.038, 0);
  const knob = grp(JOINT, 0.016, 0.003, 0); mk(new THREE.CylinderGeometry(0.003, 0.003, 0.012, 10), steel, knob, 0.004, 0, 0).rotation.z = Math.PI / 2; const wing = mk(new RoundedBoxGeometry(0.004, 0.02, 0.01, 2, 0.002), phys({ color: '#d42020', roughness: 0.4, clearcoat: 0.5 }), knob, 0.011, 0, 0); JOINT.userData.knob = knob; }
const PIVOT_LOCAL = 0.02; // Kugelmitte über dem Gelenk-Ursprung
const VANE = grp(); { const al = phys({ color: '#c9ced4', metalness: 1, roughness: 0.3, map: brushed }); const clampR = mk(new THREE.TorusGeometry(0.0078, 0.0022, 8, 24), al, VANE, 0, 0.012, 0); clampR.rotation.x = Math.PI / 2; const b = makeBolt(0.012, 0.0028); VANE.add(b); b.rotation.x = -Math.PI / 2; b.position.set(0, 0.012, 0.016);
  const a1 = rod(al, 0.0028, VANE); setRod(a1, V(0, 0.012, 0.008), V(0, 0.012, 0.1)); const a2 = rod(al, 0.0028, VANE); setRod(a2, V(0, 0.012, 0.1), V(0, -0.13, 0.1)); mk(new THREE.SphereGeometry(0.0034, 12, 8), al, VANE, 0, 0.012, 0.1);
  const plT = canvasTex(128, 160, (g, w, h) => { g.fillStyle = '#ff7a00'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < 4; i++) { g.save(); g.translate(0, 30 + i * 34); g.fillRect(10, 0, w - 20, 10); g.restore(); } });
  const pl = mk(new RoundedBoxGeometry(0.085, 0.1, 0.0035, 3, 0.0015), phys({ map: plT, roughness: 0.45, clearcoat: 0.6 }), VANE, 0, -0.095, 0.1); VANE.userData.plate = pl;
  for (const [x, y] of [[-0.03, -0.06], [0.03, -0.06], [-0.03, -0.13], [0.03, -0.13]]) mk(new THREE.SphereGeometry(0.0028, 10, 6), al, VANE, x * 0 + 0.0, y, 0.1 + 0.002).scale.set(1, 1, 0.5); }
const SENSOR = grp(); { mk(new RoundedBoxGeometry(0.04, 0.016, 0.034, 3, 0.005), blackM, SENSOR, 0, 0.008, 0); mk(new THREE.SphereGeometry(0.012, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), phys({ color: '#20262e', roughness: 0.05, transmission: 0.3, transparent: true, opacity: 0.9, clearcoat: 1 }), SENSOR, 0, 0.016, 0).scale.set(1, 0.45, 1); const led = mk(new THREE.SphereGeometry(0.0022, 10, 8), new THREE.MeshStandardMaterial({ color: '#300', emissive: '#ff2020', emissiveIntensity: 0 }), SENSOR, 0.014, 0.0165, 0.011); SENSOR.userData.led = led; mk(new RoundedBoxGeometry(0.036, 0.003, 0.03, 2, 0.001), phys({ color: '#4fa3ff', roughness: 0.2, transmission: 0.4, transparent: true, opacity: 0.8 }), SENSOR, 0, -0.0012, 0); }
const MOTOR = grp(); { const y = phys({ color: '#f2c400', roughness: 0.3, transmission: 0.15, clearcoat: 0.5 }); mk(new RoundedBoxGeometry(0.022, 0.05, 0.02, 2, 0.003), y, MOTOR, 0.022, 0, 0); mk(new THREE.CylinderGeometry(0.0095, 0.0095, 0.026, 20), phys({ color: '#c9ced4', metalness: 1, roughness: 0.3, map: brushed }), MOTOR, 0.022, -0.035, 0); mk(new THREE.CylinderGeometry(0.0032, 0.0032, 0.03, 10), phys({ color: '#f5f5f5', roughness: 0.4 }), MOTOR, 0.022, 0.012, 0.0).rotation.x = Math.PI / 2;
  const spool = mk(new THREE.CylinderGeometry(0.008, 0.008, 0.008, 20), phys({ color: '#d42020', roughness: 0.4 }), MOTOR, 0.022, 0.012, 0.016); spool.rotation.x = Math.PI / 2; MOTOR.userData.spool = spool;
  const strap = mk(new THREE.TorusGeometry(0.0075, 0.0018, 6, 24), zinc, MOTOR, 0, 0.012, 0); strap.rotation.x = Math.PI / 2; const strap2 = mk(new THREE.TorusGeometry(0.0075, 0.0018, 6, 24), zinc, MOTOR, 0, -0.016, 0); strap2.rotation.x = Math.PI / 2;
  for (const yy of [0.012, -0.016]) { const s = makeScrew(0.006, 0.0022, chrome); MOTOR.add(s); s.rotation.z = Math.PI / 2; s.position.set(0.0125, yy, 0); s.scale.setScalar(0.9); } }
const PBANK = grp(); { mk(new RoundedBoxGeometry(0.068, 0.11, 0.022, 3, 0.007), phys({ color: '#f4f4f2', roughness: 0.3, clearcoat: 0.7 }), PBANK); for (let i = 0; i < 4; i++) { const l = mk(new THREE.SphereGeometry(0.0018, 8, 6), new THREE.MeshStandardMaterial({ color: '#033', emissive: '#22d3ff', emissiveIntensity: 0 }), PBANK, -0.012 + i * 0.008, 0.03, 0.0115); l.userData.led = 1; } mk(new RoundedBoxGeometry(0.01, 0.0035, 0.004, 2, 0.0015), blackM, PBANK, 0, 0.0555, 0); }
const USBC = grp(); { mk(new RoundedBoxGeometry(0.012, 0.022, 0.007, 2, 0.003), blackM, USBC, 0, 0.011, 0); mk(new RoundedBoxGeometry(0.0085, 0.008, 0.0028, 2, 0.0012), chrome, USBC, 0, -0.004, 0); }
let CABLE = null; function setCable(pts) { if (CABLE) CABLE.geometry.dispose(); else CABLE = mk(new THREE.BufferGeometry(), blackM, scene); CABLE.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.0019, 6); CABLE.visible = true; }
const STRING = rod(phys({ color: '#f0ece0', roughness: 0.9 }), 0.0009); STRING.visible = false;
const SCABLE = rod(blackM, 0.0012); SCABLE.visible = false;

// ================================================================ TÜRRAHMEN (für „überall hängen bleiben“)
const DOOR = grp(); { const w = phys({ color: '#cfc8bb', roughness: 0.6 }); mk(new RoundedBoxGeometry(0.09, 2.1, 0.12, 2, 0.01), w, DOOR, -0.48, 1.05, 0); mk(new RoundedBoxGeometry(0.09, 2.1, 0.12, 2, 0.01), w, DOOR, 0.48, 1.05, 0); mk(new RoundedBoxGeometry(1.05, 0.1, 0.12, 2, 0.01), w, DOOR, 0, 2.1, 0); for (const s of [-1, 1]) mk(new RoundedBoxGeometry(0.02, 2.15, 0.14, 2, 0.006), w, DOOR, s * 0.535, 1.075, 0); } DOOR.visible = false;

// ================================================================ STURMSCHIRM-DEMO (halbiert, Schnittansicht)
const DEMO = grp(); { const dm = phys({ color: '#b0182a', roughness: 0.6, side: THREE.DoubleSide }); const st = { open: 1, inv: 0, flap: 0, time: 0 }; const g1 = canGeo(VENT, UR, 0, Math.PI), g2 = canGeo(0.012, 0.165, 0, Math.PI); updCan(g1, st); updCan(g2, st, 0.03); mk(g1, dm, DEMO); mk(g2, phys({ color: '#e04050', roughness: 0.6, side: THREE.DoubleSide }), DEMO); mk(new THREE.CylinderGeometry(0.0055, 0.0055, 0.86, 12), darkSteel, DEMO, 0, 0.43, 0); for (let i = 0; i <= 4; i++) { const ph = i / 4 * Math.PI; const P = [0.03, 0.5, 1].map(f => canopyPoint(st, ph, f * UR, V()).add(V(0, -0.004, 0))); for (let k = 0; k < 2; k++) { const r = rod(darkSteel, 0.0018, DEMO); setRod(r, P[k], P[k + 1]); } } }
DEMO.visible = false;
const AIR = []; for (let i = 0; i < 40; i++) { const a = mk(new THREE.SphereGeometry(0.004, 8, 6), new THREE.MeshBasicMaterial({ color: '#dff6ff', transparent: true, opacity: 0.85 }), scene); a.castShadow = false; a.visible = false; AIR.push({ a, ph: rnd(), s: rnd() }); }

// ================================================================ PARTIKEL
const SHAV = []; for (let i = 0; i < 40; i++) { const c = mk(new THREE.BoxGeometry(0.0025, 0.0008, 0.004), chrome, scene); c.castShadow = false; c.visible = false; SHAV.push({ c, d: V(rnd() - 0.5, rnd() * 0.8 + 0.2, rnd() - 0.5).normalize(), ph: rnd() }); }
const DUST = []; for (let i = 0; i < 40; i++) { const c = mk(new THREE.BoxGeometry(0.002, 0.002, 0.002), phys({ color: '#c79a5a', roughness: 0.9 }), scene); c.castShadow = false; c.visible = false; DUST.push({ c, d: V(rnd() - 0.5, rnd() * 0.6 + 0.3, rnd() - 0.5).normalize(), ph: rnd() }); }
const DROPS = []; for (let i = 0; i < 110; i++) { const d = mk(new THREE.SphereGeometry(0.004, 10, 8), dropM, scene); d.castShadow = false; d.visible = false; DROPS.push({ d, ph: rnd(), o: V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5), k: rnd() }); }
const streakM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.0, depthWrite: false });
const STREAKS = []; for (let i = 0; i < 50; i++) { const s = mk(new THREE.BoxGeometry(0.0016, 0.0016, 1), streakM, scene); s.castShadow = s.receiveShadow = false; s.visible = false; STREAKS.push({ s, ph: rnd(), o: V((rnd() - 0.5) * 0.9, (rnd() - 0.5) * 0.6, (rnd() - 0.5) * 0.6) }); }

// ================================================================ STUFE 1 NEU: Griffbogen liegt auf der Krone, 3 Streifen spannen sich darüber, ein Band um die Krone hält die Enden
const CRX = 0.09, CRY = 0.09 * 0.92, CRZ = 0.09 * 1.08, H0 = 0.03;
const UMX = -0.045, UMC = CRY + 0.179 - 0.004; // Schirm-Ursprung in der Kappe (Griffbogen-Mitte über der Kronenmitte)
const JC = UMC - 0.12; // Mitte des Griffbogens (Kappen-Koordinaten, x = 0)
function crownY(x, z) { const k = 1 - (x * x) / (CRX * CRX) - (z * z) / (CRZ * CRZ); return k > 0 ? CRY * Math.sqrt(k) : -1; }
function stripPath(xi) { const pts = [], nrm = []; const yc = JC - Math.sqrt(Math.max(0, 0.045 * 0.045 - xi * xi));
  let zEnd = CRZ * Math.sqrt(Math.max(0, 1 - (xi * xi) / (CRX * CRX) - (H0 * H0) / (CRY * CRY)));
  const N = 90; for (let i = 0; i <= N; i++) { const z = zEnd - 2 * zEnd * i / N; const ys = crownY(xi, z); const env = yc + 0.0152 - 11 * z * z; pts.push(V(xi * (1 + 0.04 * Math.abs(z) / zEnd), Math.max(ys + 0.0022, env), z)); }
  for (let i = 0; i <= N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)]; const tg = b.clone().sub(a).normalize(); nrm.push(V(1, 0, 0).cross(tg).normalize()); }
  return { pts, nrm }; }
const TAPESEGS = [-0.028, 0, 0.028].map(x => stripPath(x));
{ const pts = [], nrm = []; const rB = (ang) => { const c = Math.cos(ang), s = Math.sin(ang); const r = 1 / Math.sqrt((c * c) / (CRX * CRX) + (s * s) / (CRZ * CRZ)); return r * Math.sqrt(1 - (H0 * H0) / (CRY * CRY)); };
  for (let i = 0; i <= 96; i++) { const a = Math.PI / 2 + 0.3 + i / 96 * Math.PI * 2.1; const r = rB(a) + 0.0025; pts.push(V(Math.cos(a) * r, H0, Math.sin(a) * r)); nrm.push(V(Math.cos(a) / CRX, 0.25, Math.sin(a) / CRZ).normalize()); } TAPESEGS.push({ pts, nrm, band: true }); }
tapeM.polygonOffset = true; tapeM.polygonOffsetFactor = -2; tapeM.polygonOffsetUnits = -2;
TAPESEGS.forEach(sg => { sg.mesh = mk(new THREE.BufferGeometry(), tapeM, CAP); sg.mesh.castShadow = false; sg.mesh.visible = false; });
TAPE.visible = false;
// Zeitplan der Streifen (Rolle fährt jede Bahn ab)
const TAPE_T = [[1.45, 1.95], [2.02, 2.42], [2.48, 2.88], [2.95, 3.5]];
function capPose(t) {
  const ry = 0.35 + eIO(seg(t, 4.0, 5.9)) * 0.9 + t * 0.02;
  let rx = 0, rz = 0; if (t >= 5.8 && t < 7.15) rx = Math.sin(seg(t, 5.95, 7.0) * Math.PI) * 0.3; if (t >= 7.15) rz = eIn(seg(t, 7.15, 7.75)) * 1.2 + (t > 7.75 ? Math.sin(seg(t, 7.75, 8.7) * Math.PI * 2) * 0.06 * (1 - seg(t, 7.75, 8.7)) : 0);
  const qP = qAx(V(1, 0, 0), rx).multiply(qAx(V(0, 0, 1), -rz)), q = qP.clone().multiply(qAx(V(0, 1, 0), ry));
  const pivot = CAPP.clone().add(V(0, -0.12 + Math.sin(t * 2) * 0.008, 0));
  const p = pivot.clone().add(V(0, 0.12, 0).applyQuaternion(qP));
  return { p, q };
}
const UMLOC = V(UMX, UMC, 0);
function umOnCapWorld(t) { const c = capPose(t); return { p: c.p.clone().add(UMLOC.clone().applyQuaternion(c.q)), q: c.q.clone() }; }

// ================================================================ HUND (lokal: vorne = +z, Ursprung am Boden unter der Körpermitte)
const furTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#93602f'; g.fillRect(0, 0, w, h); for (let k = 0; k < 9000; k++) { const q = rnd(); g.strokeStyle = `rgba(${90 + q * 90},${55 + q * 55},${25 + q * 25},0.45)`; g.lineWidth = 1 + rnd(); const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 3 - 1.5, y + 5 + rnd() * 7); g.stroke(); } }, [2, 2]);
const furN = canvasTex(256, 256, (g, w, h) => { g.fillStyle = 'rgb(128,128,255)'; g.fillRect(0, 0, w, h); for (let k = 0; k < 5000; k++) { const v = 100 + rnd() * 56; g.strokeStyle = `rgb(${v},${255 - v},255)`; g.lineWidth = 1; const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 1, y + 6); g.stroke(); } }, [3, 3]); furN.colorSpace = THREE.NoColorSpace;
const furM = phys({ map: furTex, normalMap: furN, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.85, sheen: 1, sheenColor: new THREE.Color('#d9a066'), sheenRoughness: 0.6 });
const furLight = phys({ color: '#efe0c8', roughness: 0.9, sheen: 1, sheenColor: new THREE.Color('#fff2dc'), normalMap: furN, normalScale: new THREE.Vector2(0.5, 0.5) });
const furDark = phys({ map: furTex, color: '#7a5a40', roughness: 0.8, sheen: 0.8, sheenColor: new THREE.Color('#b07a48'), normalMap: furN });
const DRY = { c: new THREE.Color('#ffffff'), r: 0.85, cc: 0 }, WET = { c: new THREE.Color('#6d5a4a'), r: 0.6, cc: 0.25 };
function setWet(k) { for (const m of [furM, furDark]) { m.color.copy(DRY.c).lerp(WET.c, k); m.roughness = lerp(DRY.r, WET.r, k); m.clearcoat = WET.cc * k; m.clearcoatRoughness = 0.4; m.sheen = 1 - 0.6 * k; } furLight.color.set('#efe0c8').lerp(new THREE.Color('#9e8e7a'), k); furLight.roughness = lerp(0.9, 0.6, k); }
function buildDog() {
  const D = new THREE.Group(); scene.add(D);
  const body = new THREE.Group(); body.position.set(0, 0.45, 0); D.add(body);
  const torso = mk(new THREE.CapsuleGeometry(0.115, 0.3, 8, 24), furM, body); torso.rotation.x = Math.PI / 2; torso.scale.set(1, 1, 1.08);
  mk(new THREE.SphereGeometry(0.128, 24, 18), furM, body, 0, 0.0, 0.15).scale.set(0.95, 1.05, 1);
  mk(new THREE.SphereGeometry(0.1, 20, 14), furLight, body, 0, -0.035, 0.2).scale.set(0.85, 1.0, 0.7); // heller Brustlatz
  mk(new THREE.SphereGeometry(0.12, 24, 18), furM, body, 0, 0.005, -0.16).scale.set(1, 1, 1.05);
  mk(new THREE.SphereGeometry(0.11, 20, 14), furDark, body, 0, 0.06, -0.02).scale.set(0.9, 0.55, 1.9); // Sattelfleck
  // Hals + Kopf
  const neck = mk(new THREE.CapsuleGeometry(0.07, 0.12, 6, 18), furM, body, 0, 0.1, 0.25); neck.rotation.x = 0.75;
  const collar = mk(new THREE.TorusGeometry(0.075, 0.012, 8, 28), phys({ color: '#d0201b', roughness: 0.45 }), body, 0, 0.1, 0.255); collar.rotation.x = 0.75 - Math.PI / 2;
  mk(new THREE.CylinderGeometry(0.014, 0.014, 0.003, 16), phys({ color: '#f2c40f', metalness: 1, roughness: 0.25 }), body, 0, 0.035, 0.3).rotation.x = Math.PI / 2 - 0.3;
  const head = new THREE.Group(); head.position.set(0, 0.2, 0.32); body.add(head);
  mk(new THREE.SphereGeometry(0.085, 28, 20), furM, head).scale.set(1, 0.95, 1.05);
  const muz = mk(new THREE.CapsuleGeometry(0.046, 0.07, 6, 18), furLight, head, 0, -0.03, 0.085); muz.rotation.x = Math.PI / 2; muz.scale.set(1, 1, 0.85);
  mk(new THREE.SphereGeometry(0.022, 16, 12), phys({ color: '#141414', roughness: 0.25, clearcoat: 1 }), head, 0, -0.012, 0.155).scale.set(1.2, 0.85, 1);
  mk(new THREE.BoxGeometry(0.05, 0.004, 0.02), blackM, head, 0, -0.06, 0.12);
  const tongue = mk(new THREE.SphereGeometry(0.018, 12, 8), phys({ color: '#e0607a', roughness: 0.35, clearcoat: 0.6 }), head, 0, -0.07, 0.115); tongue.scale.set(1, 0.4, 1.4); tongue.visible = false;
  const eyeM = phys({ color: '#1a0f08', roughness: 0.05, clearcoat: 1 });
  for (const x of [-0.038, 0.038]) { mk(new THREE.SphereGeometry(0.014, 16, 12), eyeM, head, x, 0.022, 0.072); mk(new THREE.SphereGeometry(0.004, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), head, x + 0.004, 0.028, 0.085); }
  const ears = [];
  for (const sx of [-1, 1]) { const e = new THREE.Group(); e.position.set(sx * 0.068, 0.045, -0.005); head.add(e); const m = mk(new THREE.SphereGeometry(0.05, 18, 14), furDark, e, sx * 0.012, -0.045, 0); m.scale.set(0.32, 1.05, 0.72); e.rotation.z = sx * 0.25; ears.push(e); }
  // Beine
  const legs = [];
  for (const [x, z, front] of [[-0.075, 0.17, 1], [0.075, 0.17, 1], [-0.075, -0.17, 0], [0.075, -0.17, 0]]) {
    const hip = new THREE.Group(); hip.position.set(x, -0.03, z); body.add(hip);
    mk(new THREE.CapsuleGeometry(front ? 0.036 : 0.045, 0.14, 6, 14), furM, hip, 0, -0.09, 0);
    const knee = new THREE.Group(); knee.position.set(0, -0.19, 0); hip.add(knee);
    mk(new THREE.CapsuleGeometry(0.027, 0.15, 6, 12), furM, knee, 0, -0.09, 0);
    const paw = mk(new THREE.SphereGeometry(0.034, 14, 10), furLight, knee, 0, -0.2, 0.012); paw.scale.set(1, 0.6, 1.3);
    legs.push({ hip, knee, front, side: x > 0 ? 1 : -1 });
  }
  const tail = new THREE.Group(); tail.position.set(0, 0.04, -0.27); body.add(tail);
  let par = tail; const tsegs = []; for (let i = 0; i < 4; i++) { const g = new THREE.Group(); g.position.set(0, i ? 0.055 : 0, 0); par.add(g); mk(new THREE.CapsuleGeometry(0.022 - i * 0.003, 0.04, 4, 10), furM, g, 0, 0.03, 0); g.rotation.x = i ? -0.25 : -0.9; tsegs.push(g); par = g; }
  return { D, body, head, ears, legs, tail, tsegs, tongue };
}
const DOG = buildDog(); DOG.D.visible = false;
const shakeDrops = []; for (let i = 0; i < 70; i++) { const d = mk(new THREE.SphereGeometry(0.006 + rnd() * 0.004, 8, 6), dropM, scene); d.castShadow = false; d.visible = false; shakeDrops.push({ d, a: rnd() * Math.PI * 2, z: (rnd() - 0.5) * 0.5, v: 1 + rnd() * 1.5, up: 0.4 + rnd() * 1.2, ph: rnd() }); }
// Pose: walk = Phase (rad), shake 0..1, sit 0..1, tilt (Kopf schief), look (Kopf hoch)
function poseDog(o) {
  const { body, head, ears, legs, tsegs } = DOG; const t = o.time || 0;
  const sh = o.shake || 0, sit = o.sit || 0, wp = o.walk;
  body.position.set(0, 0.45 + (wp !== undefined ? 0.012 * Math.sin(wp * 2) : 0) - sit * 0.12, -sit * 0.06);
  body.rotation.set(-sit * 0.55, 0, 0);
  const roll = sh * 0.55 * Math.sin(t * 46);
  body.rotateZ(roll);
  head.rotation.set(-(o.look || 0) * 0.6 + sit * 0.45, (o.turn || 0), (o.tilt || 0) * 0.45 - roll * 1.3);
  ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.set(0, 0, s * (0.25 + sh * 0.9 * Math.abs(Math.sin(t * 46 + i))) + (o.tilt || 0) * 0.2); });
  legs.forEach((l, i) => {
    let a = 0, k = 0;
    if (wp !== undefined) { const ph = wp + (i === 0 || i === 3 ? 0 : Math.PI); a = 0.42 * Math.sin(ph); k = (l.front ? -1 : 1) * Math.max(0, Math.sin(ph + 1.2)) * 0.6; }
    if (!l.front && sit) { a = lerp(a, -1.45 + 0.55, sit); k = lerp(k, 1.75, sit); }
    if (l.front && sit) { a = lerp(a, 0.55, sit); k = lerp(k, 0, sit); }
    l.hip.rotation.set(a, 0, 0); l.knee.rotation.set(k, 0, 0);
  });
  const wag = o.wag ?? 0.4; tsegs.forEach((g, i) => { g.rotation.z = Math.sin(t * 14 + i * 0.6) * wag * (i ? 0.35 : 0.25); });
  setWet(o.wet || 0);
  DOG.tongue.visible = !!o.tongue;
  // Schüttel-Tropfen
  DOG.D.updateMatrixWorld(true); const c = V(0, 0, 0).applyMatrix4(body.matrixWorld);
  shakeDrops.forEach((p, i) => { p.d.visible = sh > 0.05; if (!p.d.visible) return; const u = ((t * p.v * 1.6 + p.ph) % 1); const dir = V(Math.cos(p.a), 0.35 + p.up * 0.3, Math.sin(p.a) * 0.6); const side = V(1, 0, 0).applyQuaternion(DOG.D.quaternion); const fw = V(0, 0, 1).applyQuaternion(DOG.D.quaternion); const w = side.clone().multiplyScalar(dir.x).add(V(0, dir.y, 0)).add(fw.clone().multiplyScalar(dir.z + p.z)).normalize(); p.d.position.copy(c).addScaledVector(fw, p.z * 0.6).addScaledVector(w, 0.12 + u * 0.55).add(V(0, -u * u * 0.5, 0)); p.d.scale.set(1, 1.5, 1); });
}

// ================================================================ HINTERHOF (Payoff, x = 40), rundum geschlossen
const CX = 40; const YARD = new THREE.Group(); YARD.position.set(CX, 0, 0); scene.add(YARD); YARD.visible = false;
const cobble = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#2a2b2c'; g.fillRect(0, 0, w, h); const n = 8; for (let j = 0; j < n; j++) for (let i = -1; i < n; i++) { const x = (i + (j % 2) * 0.5) * w / n, y = j * h / n; const v = 62 + rnd() * 34; g.fillStyle = `rgb(${v},${v - 1},${v - 4})`; g.beginPath(); g.roundRect(x + 5, y + 5, w / n - 10, h / n - 10, 22); g.fill(); for (let q = 0; q < 60; q++) { const c = rnd() > 0.5 ? 255 : 0; g.fillStyle = `rgba(${c},${c},${c},0.05)`; g.fillRect(x + 8 + rnd() * (w / n - 20), y + 8 + rnd() * (h / n - 20), 6, 6); } } }, [3, 5]);
const cobbleN = canvasTex(512, 512, (g, w, h) => { g.fillStyle = 'rgb(128,128,255)'; g.fillRect(0, 0, w, h); const n = 8; for (let j = 0; j < n; j++) for (let i = -1; i < n; i++) { const x = (i + (j % 2) * 0.5) * w / n, y = j * h / n, s2 = w / n; g.fillStyle = 'rgb(128,170,230)'; g.fillRect(x + 2, y + 2, s2 - 4, 5); g.fillStyle = 'rgb(128,86,230)'; g.fillRect(x + 2, y + s2 - 7, s2 - 4, 5); g.fillStyle = 'rgb(86,128,230)'; g.fillRect(x + 2, y + 2, 5, s2 - 4); g.fillStyle = 'rgb(170,128,230)'; g.fillRect(x + s2 - 7, y + 2, 5, s2 - 4); } }, [3, 5]); cobbleN.colorSpace = THREE.NoColorSpace;
mk(new THREE.PlaneGeometry(7, 12), phys({ map: cobble, normalMap: cobbleN, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 }), YARD, 0, 0, 2).rotation.x = -Math.PI / 2;
function facade(base, seedv) { return canvasTex(1024, 2048, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let k = 0; k < 6000; k++) { const q = rnd(); g.fillStyle = `rgba(${q > 0.5 ? 255 : 0},${q > 0.5 ? 255 : 0},${q > 0.5 ? 255 : 0},0.04)`; g.fillRect(rnd() * w, rnd() * h, 4, 4); } g.fillStyle = 'rgba(60,50,40,0.25)'; g.fillRect(0, h - 260, w, 260); for (let fl = 0; fl < 5; fl++) { const y = h - 260 - (fl + 1) * 330 + 60; g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0, y + 250, w, 14); for (let i = 0; i < 4; i++) { const x = 70 + i * 240; g.fillStyle = '#e9e4da'; g.fillRect(x - 12, y - 12, 164, 244); const lit = rnd() < 0.25; g.fillStyle = lit ? '#e9c27a' : '#2b3440'; g.fillRect(x, y, 140, 220); g.fillStyle = '#e9e4da'; g.fillRect(x + 66, y, 8, 220); g.fillRect(x, y + 70, 140, 8); g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 60, y); g.lineTo(x, y + 90); g.fill(); } } }); }
const walls = [['#c9b48e', [0, 6, -3, 0], 7], ['#a9b3b8', [3.5, 6, 2, -Math.PI / 2], 12], ['#c7a184', [-3.5, 6, 2, Math.PI / 2], 12], ['#b8b0a2', [0, 6, 8, Math.PI], 7]];
for (const [c, [x, y, z, ry], wd] of walls) { const tx = facade(c); tx.repeat.set(wd / 4, 1); const m = mk(new THREE.PlaneGeometry(wd, 12), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.92 }), YARD, x, y, z); m.rotation.y = ry; }
const skyY = mk(new THREE.PlaneGeometry(8, 12), new THREE.MeshBasicMaterial({ color: '#aeb7c2' }), YARD, 0, 12, 2); skyY.rotation.x = Math.PI / 2; skyY.castShadow = false;
// Hauseingang mit Vordach (an der Wand z = −3)
const doorM = phys({ color: '#24513f', roughness: 0.45, clearcoat: 0.4 });
mk(new THREE.BoxGeometry(1.3, 2.5, 0.08), std('#e9e4da', 0.8), YARD, 0, 1.25, -2.97);
mk(new THREE.BoxGeometry(1.1, 2.35, 0.06), doorM, YARD, 0, 1.175, -2.93);
for (const y of [0.6, 1.6]) mk(new THREE.BoxGeometry(0.8, 0.7, 0.02), phys({ color: '#1d4433', roughness: 0.5 }), YARD, 0, y, -2.895);
mk(new THREE.BoxGeometry(0.04, 0.2, 0.04), steel, YARD, 0.42, 1.05, -2.88);
mk(new THREE.BoxGeometry(0.6, 0.15, 0.25), std('#8c8c8c', 0.9), YARD, 0, 0.075, -2.85); // Stufe
const VD_Y = 2.95;
mk(new THREE.BoxGeometry(1.7, 0.03, 1.2), phys({ color: '#dfe8ee', roughness: 0.08, transmission: 0.5, transparent: true, opacity: 0.55 }), YARD, 0, VD_Y, -2.4);
for (const x of [-0.85, 0.85]) { const b = rod(darkSteel, 0.012, YARD); setRod(b, V(x, VD_Y, -1.8), V(x, VD_Y + 0.55, -2.98)); mk(new THREE.BoxGeometry(0.03, 0.05, 1.2), darkSteel, YARD, x, VD_Y - 0.01, -2.4); }
mk(new THREE.BoxGeometry(1.74, 0.05, 0.03), darkSteel, YARD, 0, VD_Y - 0.01, -1.8);
mk(new THREE.SphereGeometry(0.08, 16, 12), new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#ffd48a', emissiveIntensity: 1.8 }), YARD, 0.8, 2.55, -2.9).castShadow = false;
// Mülltonnen, Fahrräder, Fallrohr, Pflanzen
for (const [x, z, c] of [[2.9, -1.8, '#2a6fdb'], [2.9, -1.0, '#3aa856'], [2.9, -0.2, '#3a3d42'], [2.9, 0.6, '#f2b705']]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = -Math.PI / 2; YARD.add(g); const m = phys({ color: c, roughness: 0.45, clearcoat: 0.3 }); mk(new THREE.BoxGeometry(0.58, 1.0, 0.7), m, g, 0, 0.52, 0); mk(new THREE.BoxGeometry(0.62, 0.05, 0.74), m, g, 0, 1.045, 0.01); for (const sx of [-0.22, 0.22]) mk(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 16), blackM, g, sx, 0.08, -0.36).rotation.z = Math.PI / 2; }
for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(-3.1, 0.38, -1.2 + i * 0.75); g.rotation.y = Math.PI / 2 + 0.15; YARD.add(g); const cm = std(['#2a6fdb', '#d4141c', '#3a3d42'][i], 0.4, 0.4); for (const x of [-0.5, 0.5]) mk(new THREE.TorusGeometry(0.33, 0.022, 8, 36), blackM, g, x, 0, 0); const tube = (a, b) => { const o = rod(cm, 0.018, g); setRod(o, a, b); }; const bb = V(-0.05, -0.02, 0), st = V(-0.15, 0.45, 0), hd = V(0.4, 0.45, 0); tube(bb, st); tube(bb, hd); tube(st, hd); tube(bb, V(-0.5, 0, 0)); tube(st, V(-0.5, 0, 0)); tube(hd, V(0.5, 0, 0)); tube(hd, V(0.36, 0.62, 0)); mk(new THREE.BoxGeometry(0.05, 0.02, 0.42), blackM, g, 0.36, 0.63, 0); mk(new THREE.BoxGeometry(0.22, 0.04, 0.08), blackM, g, -0.18, 0.5, 0); }
{ const p = rod(std('#8a8f94', 0.4, 0.6), 0.05, YARD); setRod(p, V(-1.2, 0, -2.94), V(-1.2, 12, -2.94)); }
for (const [x, z] of [[-2.8, 5.5], [2.6, 4.2], [-1.0, -2.6]]) { mk(new THREE.CylinderGeometry(0.25, 0.2, 0.45, 20), std('#b5562f', 0.8), YARD, x, 0.225, z); mk(new THREE.IcosahedronGeometry(0.38, 1), new THREE.MeshStandardMaterial({ color: '#2f7a28', roughness: 0.9, flatShading: true }), YARD, x, 0.7, z); }
// Pfützen mit Tropfenringen
const puddleM = phys({ color: '#1c2228', roughness: 0.02, metalness: 0.1, clearcoat: 1, transparent: true, opacity: 0.85 });
const ripples = [];
for (const [x, z, s] of [[0.5, 3.2, 0.9], [-0.7, 1.4, 0.7], [0.3, -0.6, 0.8], [-0.4, 4.6, 0.6], [1.2, 1.0, 0.5]]) { const p = mk(new THREE.CircleGeometry(s * 0.5, 32), puddleM, YARD, x, 0.004, z); p.rotation.x = -Math.PI / 2; p.scale.set(1, 0.6 + rnd() * 0.3, 1); p.castShadow = false; for (let k = 0; k < 4; k++) { const r = mk(new THREE.RingGeometry(0.9, 1, 24), new THREE.MeshBasicMaterial({ color: '#cfd8e0', transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }), YARD, x + (rnd() - 0.5) * s * 0.6, 0.006, z + (rnd() - 0.5) * s * 0.3); r.rotation.x = -Math.PI / 2; r.castShadow = false; r.scale.setScalar(0.001); ripples.push({ r, ph: rnd() }); } }
function updateRipples(t) { ripples.forEach(o => { const u = (t * 1.3 + o.ph) % 1; o.r.scale.setScalar(0.02 + u * 0.16); o.r.material.opacity = 0.55 * (1 - u); }); }
// Regen (dünne Striche um die Kamera)
const RAIN_N = 700; const rainM = new THREE.MeshBasicMaterial({ color: '#dfe7ef', transparent: true, opacity: 0.38, depthWrite: false });
const rainI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.0022, 0.28, 0.0022), rainM, RAIN_N); rainI.castShadow = rainI.receiveShadow = false; rainI.frustumCulled = false; scene.add(rainI); rainI.visible = false;
const rainP = []; for (let i = 0; i < RAIN_N; i++) rainP.push([rnd(), rnd(), rnd(), 0.7 + rnd() * 0.6]);
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V(1, 1, 1);
function updateRain(t, cpos, dens = 1, tiltX = 0.12, uPos = null, uOpen = 0) { rainI.visible = dens > 0; if (!dens) return; _q.setFromEuler(new THREE.Euler(0, 0, tiltX)); let n = 0; for (let i = 0; i < RAIN_N; i++) { const [a, b, c, sp] = rainP[i]; if (a > dens) continue; const x = cpos.x + (b - 0.5) * 6, z = cpos.z + (c - 0.5) * 6 - 1.0; let y = 4.5 - ((t * 7.5 * sp + a * 40) % 5); const under = z < -1.8 && z > -3.0 && Math.abs(x - CX) < 0.85 && y < VD_Y; if (under) y = -5; if (uPos && uOpen > 0.5 && Math.hypot(x - uPos.x, z - uPos.z) < 0.48 && y < uPos.y + 0.85) y = -5; _m4.compose(V(x - (4.5 - y) * tiltX * 0.3, y, z), _q, _s); rainI.setMatrixAt(n++, _m4); } rainI.count = n; rainI.instanceMatrix.needsUpdate = true; }
// Kaffeebecher + Leine
const CUP = new THREE.Group(); scene.add(CUP);
{ mk(new THREE.CylinderGeometry(0.043, 0.032, 0.13, 28), phys({ color: '#f7f5f0', roughness: 0.6 }), CUP, 0, 0.065, 0); mk(new THREE.CylinderGeometry(0.044, 0.04, 0.05, 28), std('#9a6a3c', 0.9), CUP, 0, 0.07, 0); mk(new THREE.CylinderGeometry(0.046, 0.045, 0.014, 28), phys({ color: '#1f1f1f', roughness: 0.4 }), CUP, 0, 0.136, 0); }
CUP.visible = false;
const LEASH_HANDLE = new THREE.Group(); scene.add(LEASH_HANDLE); { const t = mk(new THREE.TorusGeometry(0.04, 0.007, 8, 24), phys({ color: '#d0201b', roughness: 0.5 }), LEASH_HANDLE); t.scale.set(1, 1.6, 1); } LEASH_HANDLE.visible = false;
let leash = null; const leashM = phys({ color: '#d0201b', roughness: 0.5 });
function setLeash(a, b) { const mid = a.clone().lerp(b, 0.5); mid.y -= 0.18; const pts = [a, a.clone().lerp(mid, 0.5).add(V(0, -0.05, 0)), mid, mid.clone().lerp(b, 0.5).add(V(0, -0.03, 0)), b]; if (leash) leash.geometry.dispose(); else leash = mk(new THREE.BufferGeometry(), leashM, scene); leash.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.005, 6); leash.visible = true; }

// ================================================================ RÖNTGEN-SET Windschutzscheibe (x = −40)
const WX = -40; const WSET = new THREE.Group(); WSET.position.set(WX, 1.5, 0); scene.add(WSET); WSET.visible = false;
{ const bg = mk(new THREE.SphereGeometry(4, 24, 16), new THREE.MeshBasicMaterial({ color: '#0b1220', side: THREE.BackSide }), WSET); bg.castShadow = bg.receiveShadow = false;
  for (let i = 0; i < 40; i++) { const l = mk(new THREE.BoxGeometry(0.002, 0.002, 3), new THREE.MeshBasicMaterial({ color: '#1d3b66', transparent: true, opacity: 0.6 }), WSET, -1.5 + i * 0.075, -0.5, 0); l.castShadow = false; } }
const glassSlab = new THREE.Group(); WSET.add(glassSlab); glassSlab.rotation.x = -0.5;
mk(new THREE.BoxGeometry(0.6, 0.03, 0.36), phys({ color: '#9ed4ff', roughness: 0.05, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }), glassSlab);
const xSensor = mk(new RoundedBoxGeometry(0.46, 0.03, 0.06, 2, 0.008), blackM, glassSlab, 0, -0.032, 0);
const beamM = new THREE.MeshBasicMaterial({ color: '#ff3a3a', transparent: true, opacity: 0.95, depthTest: false });
const beams = []; for (let i = 0; i < 9; i++) { const b = rod(beamM, 0.004, glassSlab); b.castShadow = false; b.renderOrder = 10; beams.push(b); }
const escBeam = rod(new THREE.MeshBasicMaterial({ color: '#ff3a3a', transparent: true, opacity: 0.8 }), 0.0025, glassSlab); escBeam.castShadow = false;
const wsDrop = mk(new THREE.SphereGeometry(0.03, 24, 16), phys({ color: '#e8f6ff', roughness: 0.02, transmission: 0.8, transparent: true, opacity: 0.8, thickness: 0.02 }), glassSlab, 0.0, 0.006, 0); wsDrop.scale.set(1, 0.45, 1);
const ledTx = mk(new THREE.SphereGeometry(0.006, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff3a3a' }), glassSlab, -0.2, -0.016, 0), ledRx = mk(new THREE.SphereGeometry(0.006, 10, 8), new THREE.MeshBasicMaterial({ color: '#40ff80' }), glassSlab, 0.2, -0.016, 0);
function updateWS(dropK) { // Zickzack im Glas zwischen Ober- und Unterseite; ab der Tropfenstelle verlässt das Licht das Glas
  const n = beams.length; let cut = dropK > 0.5;
  for (let i = 0; i < n; i++) { const x0 = -0.2 + 0.4 * i / n, x1 = -0.2 + 0.4 * (i + 1) / n; const y0 = i % 2 ? 0.013 : -0.013, y1 = i % 2 ? -0.013 : 0.013; beams[i].visible = !(cut && x0 >= -0.005); setRod(beams[i], V(x0, y0, 0), V(x1, y1, 0)); }
  escBeam.visible = cut; if (cut) setRod(escBeam, V(0, 0.013, 0), V(0.04, 0.2, 0));
  wsDrop.visible = dropK > 0; wsDrop.position.y = 0.017 + (1 - cl(dropK * 2)) * 0.25; ledRx.material.color.set(cut ? '#103018' : '#40ff80');
}

// ================================================================ LICHT Hinterhof
const yLight = new THREE.DirectionalLight('#dfe6f0', 0); yLight.position.set(CX + 2, 9, 4); yLight.target.position.set(CX, 0, 1); yLight.castShadow = true; yLight.shadow.mapSize.set(2048, 2048); const sc = yLight.shadow.camera; sc.left = sc.bottom = -5; sc.right = sc.top = 5; sc.far = 30; yLight.shadow.radius = 8; yLight.shadow.bias = -0.0005; scene.add(yLight, yLight.target);
const yFill = new THREE.HemisphereLight('#c9d4e2', '#3a3c40', 0); scene.add(yFill);
const wsLight = new THREE.PointLight('#ffffff', 0, 4, 1.5); wsLight.position.set(WX + 0.3, 2.3, 0.8); scene.add(wsLight);

// ================================================================ v3 ABLAUF
const UM = buildUmbrella();
const T = { s2: 10.25, s3: 23.25, s4: 37.7, s5: 52.6, pay: 68.95, end: 77.85 };
const BPP = V(0, 0, 0);
const LEISTE_IN = V(0, 0.10, -0.072);
const WIND = V(-1, -0.05, -0.15).normalize(); // Wind kommt von rechts (+x)
const D_FAN = V(-WIND.x, 0, -WIND.z).normalize();
const TILT_AX = V(0, 1, 0).cross(D_FAN).normalize();
VANE.rotation.y = Math.atan2(D_FAN.x, D_FAN.z);
const CAPP = V(0, 1.05, 0);
const UM_ON_CAP = 0.255; // Schirm-Ursprung über der Kappe (Griffbogen liegt auf der Krone)
const UH = V(0.3, 1.0, 0); // Schirm liegt waagerecht (Stufe 2, Säge)
const LIFT = 0.65; // Leiste schwebt so hoch über ihrer Endposition im Rucksack
// Flug ins Bild: Bogen von `from` nach `to`, mit Überschwinger am Ende
function fly(t, t0, t1, from, to, k = 1.0, arc = 0.15) { const u = seg(t, t0, t1); const e = eBk(u, k); const p = from.clone().lerp(to, e); p.y += Math.sin(Math.min(1, u) * Math.PI) * arc; return p; }
// Glühen der gerade genannten Teile (Material-Kopien)
function glowify(g) { const ms = []; g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); ms.push(o.material); } }); g.userData.glowM = ms; }
function setGlow(g, k) { (g.userData.glowM || []).forEach(m => { if (m.emissive) { m.emissive.set('#ffd21a'); m.emissiveIntensity = k * 0.9; } }); }
CLAMPS.forEach(glowify); glowify(JOINT); glowify(VANE); glowify(SENSOR); glowify(MOTOR); glowify(PBANK);
const GLOWS = [[CLAMPS[0], 13.04, 13.7], [CLAMPS[1], 13.04, 13.7], [JOINT, 38.6, 39.5], [VANE, 41.9, 42.7], [SENSOR, 54.1, 55.0], [SENSOR, 59.8, 60.4], [MOTOR, 62.5, 63.1], [PBANK, 64.5, 65.2]];
// Windschutzscheibe (im Nichts bei x = 3), Sensor sitzt dahinter am Spiegelfuß
const WSP = V(3, 1.3, 0);
const WS = grp(scene, WSP.x, WSP.y, WSP.z); WS.rotation.x = -0.55;
{ const glassM = phys({ color: '#3d6a88', roughness: 0.04, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.FrontSide, metalness: 0.1 });
  WS.userData.glass = mk(new RoundedBoxGeometry(1.2, 0.012, 0.6, 2, 0.004), glassM, WS); const frit = canvasTex(256, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#0c0d10'; g.fillRect(0, 0, w, 20); for (let x = 0; x < w; x += 8) for (let y = 20; y < 34; y += 8) { g.beginPath(); g.arc(x + 4, y, 2.6 * (1 - (y - 20) / 14), 0, 7); g.fill(); } });
  const fr = mk(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshStandardMaterial({ map: frit, transparent: true, roughness: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }), WS, 0, -0.0095, 0); fr.rotation.x = Math.PI / 2; fr.renderOrder = 2; WS.userData.glass.renderOrder = 1; fr.castShadow = fr.receiveShadow = WS.userData.glass.castShadow = WS.userData.glass.receiveShadow = false; // feste Reihenfolge: sonst tauschen Glas und Siebdruck je nach Kamerawinkel die Sortierung = Flackern
  const paint = phys({ color: '#b5121b', metalness: 0.6, roughness: 0.25, clearcoat: 1 }); for (const s of [-1, 1]) { const p = mk(new RoundedBoxGeometry(0.06, 0.05, 0.7, 3, 0.02), paint, WS, s * 0.63, 0, 0); }
  const mount = mk(new RoundedBoxGeometry(0.07, 0.012, 0.05, 3, 0.004), blackM, WS, 0, -0.012, -0.12); const stem = rod(blackM, 0.006, WS); setRod(stem, V(0, -0.015, -0.12), V(0, -0.12, -0.04)); mk(new RoundedBoxGeometry(0.22, 0.065, 0.03, 4, 0.012), blackM, WS, 0, -0.14, -0.02).rotation.x = 0.4; }
const WS_SENSOR_LOCAL = V(0, -0.0065, -0.22); // Unterseite der Scheibe
const BEAMS = []; const irM = new THREE.MeshBasicMaterial({ color: '#ff3a3a', transparent: true, opacity: 0.95, depthTest: false }); for (let i = 0; i < 10; i++) { const b = rod(irM, 0.0022, WS); b.renderOrder = 10; b.visible = false; BEAMS.push(b); } const ESC = rod(irM, 0.0022, WS); ESC.renderOrder = 10; ESC.visible = false;
const WSDROP = mk(new THREE.SphereGeometry(0.018, 24, 14), dropM, WS); WSDROP.scale.set(1, 0.45, 1); WSDROP.visible = false;

function S(t) {
  const s = { stage: t < T.s2 ? 1 : t < T.s3 ? 2 : t < T.s4 ? 3 : t < T.s5 ? 4 : t < T.pay ? 5 : t < T.end ? 6 : 7 };
  s.um = { open: 0, inv: 0, flap: 0 }; s.umMode = 'hide'; s.wind = 0; s.wet = 0; s.tilt = 0;
  // ---------------- STUFE 1: Schirm landet auf der schwebenden Kappe, Band wickelt sich herum
  if (t < T.s2) {
    s.cap = capPose(t); s.umMode = t < 8.9 ? 'cap' : 'free';
    { const u = seg(t, 0.0, 1.15); s.umDrop = Math.pow(1 - u, 2) + (t > 1.15 ? Math.abs(Math.sin(seg(t, 1.15, 1.45) * Math.PI)) * 0.012 * (1 - seg(t, 1.15, 1.45)) : 0); }
    s.tape = TAPE_T.map(([a, b]) => t < 8.75 ? eIO(seg(t, a, b)) : 1 - eIn(seg(t, 8.75, 9.05)));
    s.roll = t >= 1.15 && t < 3.85;
    s.um.open = t < 3.35 ? 0 : eBk(seg(t, 3.35, 3.85), 2.2);
    if (t >= 9.0) s.capFly = eIn(seg(t, 9.0, 9.9));
    if (t >= 8.9) { s.free = eIO(seg(t, 9.05, 10.25)); s.um.open = 1 - eIO(seg(t, 9.2, 9.8)); }
  }
  // ---------------- STUFE 2
  if (t >= T.s2 && t < 16.65) { s.umMode = 'lie'; s.handleOff = t < 12.05 ? 0 : seg(t, 12.05, 12.9); }
  if (t >= 10.25 && t < 12.35) { s.saw = true; s.sawIn = seg(t, 10.3, 11.2); s.sawCut = seg(t, 11.25, 12.05); s.sawOut = seg(t, 12.1, 12.35); }
  if (t >= 12.0) s.leiste = 'float';
  if (t >= 12.0 && t < 12.6) s.leisteIn = eBk(seg(t, 12.0, 12.55), 0.8); else if (t >= 12.6) s.leisteIn = 1;
  if (t >= 12.35) { s.clampIn = [seg(t, 12.45, 12.9), seg(t, 13.25, 13.7)]; s.screwIn = [0, 1, 2, 3].map(i => { const a = [12.9, 13.2, 13.75, 14.05][i]; return { fly: seg(t, a - 0.15, a), drive: seg(t, a, a + 0.32) }; }); }
  s.drill = t >= 12.75 && t < 14.6;
  if (t >= 14.85) { s.bp = { p: BPP.clone().add(V(lerp(-1.4, 0, eBk(seg(t, 14.85, 15.65), 0.9)), 0, 0)), q: new THREE.Quaternion() }; }
  if (t >= 15.75) { s.leiste = 'in'; s.leisteDown = eBk(seg(t, 15.8, 16.55), 0.6); }
  if (t >= 16.65 && t < T.s4) { s.umMode = 'mount'; s.umBase = 0.355 + (1 - eBk(seg(t, 16.7, 17.5), 0.5)) * 0.55; s.upright = eIO(seg(t, 16.6, 17.1)); }
  if (t >= 17.55) s.nutTight = seg(t, 17.6, 18.6);
  if (t >= 18.75 && t < T.s3) { s.um.open = eBk(seg(t, 18.8, 19.3), 2.2); s.wind = seg(t, 19.6, 20.2); }
  if (t >= 20.2 && t < T.s3) { s.um.flap = 0.02 * seg(t, 20.2, 20.5); s.um.inv = eIO(seg(t, 20.75, 21.3)); }
  if (t >= 21.65 && t < T.s3) { const a = eOut(seg(t, 21.7, 22.6)) * 0.5 + eOut(seg(t, 22.5, 23.2)) * 0.25; const q = qAx(V(0, 1, 0).cross(WIND).normalize(), a); const edge = BPP.clone().addScaledVector(V(WIND.x, 0, WIND.z).normalize(), 0.085); s.bp.q = q; s.bp.p = edge.clone().add(BPP.clone().sub(edge).applyQuaternion(q)).addScaledVector(V(WIND.x, 0, WIND.z).normalize(), eOut(seg(t, 22.4, 23.2)) * 0.25); }
  // ---------------- STUFE 3
  if (t >= T.s3 && t < T.s4) { s.um.open = 1; s.um.inv = 1 - eBk(seg(t, 23.35, 23.95), 1.2); if (t < 24.2) { const k = 1 - eBk(seg(t, 23.3, 24.1), 0.8); const q = qAx(V(0, 1, 0).cross(WIND).normalize(), 0.75 * k); s.bp.q = q; s.bp.p = BPP.clone().addScaledVector(V(WIND.x, 0, WIND.z).normalize(), 0.25 * k); } }
  s.demo = t >= 24.2 && t < 26.4; s.demoIn = seg(t, 24.2, 24.7); s.demoOut = seg(t, 25.9, 26.4);
  s.cutter = t >= 26.2 && t < 28.6; s.cutIn = seg(t, 26.2, 26.65); s.cutOut = seg(t, 28.25, 28.6);
  if (t >= 26.6) UM.cutProg = 0; s.cutProg = t < 26.7 ? 0 : t < 28.2 ? eIO(seg(t, 26.7, 28.2)) : 1;
  s.plugOff = t < 28.2 ? 0 : seg(t, 28.2, 28.9);
  s.capOn = t >= 28.45; s.capIn = eBk(seg(t, 28.5, 29.5), 0.7);
  s.tieK = [...Array(8)].map((_, i) => t < 29.75 ? 0 : t < 31.0 ? seg(t, 29.8 + i * 0.14, 29.95 + i * 0.14) : t < 32.15 ? 1 + seg(t, 31.1 + i * 0.12, 31.2 + i * 0.12) : 2);
  s.snip = t >= 31.0 && t < 32.2;
  if (t >= 32.15 && t < T.s4) { s.wind = seg(t, 32.2, 32.6); s.um.flap = 0.012; s.air = t < 33.95; }
  if (t >= 33.95 && t < T.s4) { s.drops = 'under'; }
  if (t >= 34.4 && t < T.s4) s.wet = seg(t, 34.5, 37.0);
  // ---------------- STUFE 4
  if (t >= T.s4 && t < T.pay) { s.um.open = 1; s.capOn = true; s.capIn = 1; s.plugOff = 1; s.cutProg = 1; s.tieK = Array(8).fill(2); }
  if (t >= T.s4 && t < 39.75) { s.umMode = 'mount'; s.umBase = 0.355 + eIO(seg(t, 37.8, 38.5)) * 0.42; }
  if (t >= 38.6) { s.joint = true; s.jointIn = eBk(seg(t, 38.65, 39.45), 0.9); s.knob = seg(t, 39.3, 39.7); }
  if (t >= 39.75) { s.umMode = 'joint'; s.umDown = eBk(seg(t, 39.8, 40.6), 0.7); }
  if (t >= 40.75) { s.vane = true; s.vaneIn = eBk(seg(t, 40.8, 41.6), 1.1); }
  if (t >= 41.6 && t < 42.75) s.tilt = 0.08 * Math.sin((t - 41.6) * 9) * (1 - seg(t, 41.6, 42.75));
  if (t >= 42.75 && t < 48.5) { s.wind = seg(t, 42.8, 43.2); s.tilt = eIO(seg(t, 43.2, 44.8)) * 0.32 + 0.015 * Math.sin(t * 7); }
  if (t >= 44.9 && t < 48.05) s.drops = 'canopy';
  if (t >= 48.05 && t < 50.0) { s.tilt = 0.32 * (1 - eIO(seg(t, 48.4, 49.5))); s.drops = 'rim'; }
  if (t >= 49.9 && t < T.s5) { s.door = true; s.doorIn = eBk(seg(t, 49.95, 50.55), 0.8); const u = eIO(seg(t, 50.6, 51.35)); s.bpX = -0.32 * u; if (t > 51.35) { const k = t - 51.35; s.bpX = -0.32 + 0.025 * Math.exp(-k * 4) * Math.sin(k * 24); s.snag = Math.exp(-k * 2.5) * Math.sin(k * 16) * 0.05; } }
  // ---------------- STUFE 5
  if (t >= T.s5 && t < T.pay) { s.um.open = 0; s.umMode = 'joint'; s.umDown = 1; s.joint = true; s.jointIn = 1; s.knob = 1; s.vane = true; s.vaneIn = 1; }
  if (t >= T.s5 && t < 59.0) { s.wsOn = true; s.sens = 'ws'; }
  if (t >= 56.4 && t < 59.0) { s.xray = seg(t, 56.4, 56.8); s.wsDrop = seg(t, 56.9, 57.4); }
  if (t >= 59.0) { s.sens = t < 60.4 ? 'fly' : 'on'; s.sensFly = eIO(seg(t, 59.0, 60.2)); s.sensSquash = t >= 60.2 && t < 61.0 ? Math.sin(seg(t, 60.2, 60.9) * Math.PI) : 0; }
  if (t >= 61.6) { s.motor = true; s.motorIn = eBk(seg(t, 61.65, 62.5), 1.0); s.motorScrew = seg(t, 62.4, 62.9); s.string = seg(t, 62.95, 63.6); }
  if (t >= 63.8) { s.pbank = true; s.pbankIn = eBk(seg(t, 63.85, 64.6), 0.8); s.plug = eBk(seg(t, 64.6, 65.15), 0.6); s.leds = seg(t, 65.15, 65.5); }
  if (t >= 65.6 && t < 67.3) { s.topDrop = seg(t, 65.65, 66.1); s.sensLed = t > 66.1 ? 1 : 0; s.um.open = eBk(seg(t, 66.3, 66.85), 2.2); s.spool = seg(t, 66.3, 66.85); }
  if (t >= 67.3 && t < T.pay) { s.um.open = 1 - eIO(seg(t, 68.1, 68.75)); s.evap = seg(t, 67.35, 68.0); s.sensLed = t < 68.0 ? 1 : 0; s.spool = 1 - seg(t, 68.1, 68.75); }
  // ---------------- PAYOFF / SCHLUSS
  if (t >= T.pay && t < T.end) { s.umMode = 'ego'; s.um.open = 1; if (t >= 70.4 && t < 71.7) s.tilt = eIO(seg(t, 70.8, 71.3)) * 0.22; if (t >= 72.65 && t < 74.1) s.um.open = 1 - eIO(seg(t, 72.85, 73.45)); if (t >= 73.45 && t < 76.6) s.um.open = 0; if (t >= 76.6) s.um.open = eBk(seg(t, 76.75, 77.25), 2.2); s.capOn = true; s.capIn = 1; s.plugOff = 1; s.tieK = Array(8).fill(2); }
  if (t >= T.end) { s.umMode = 'joint'; s.umDown = 1; s.joint = true; s.jointIn = 1; s.knob = 1; s.vane = true; s.vaneIn = 1; s.motor = true; s.motorIn = 1; s.motorScrew = 1; s.string = 1; s.pbank = true; s.pbankIn = 1; s.plug = 1; s.leds = 1; s.sens = 'on'; s.um.open = t < 78.5 ? 0 : eBk(seg(t, 78.5, 79.0), 2.2); s.capOn = true; s.capIn = 1; s.plugOff = 1; s.tieK = Array(8).fill(2); s.bp = { p: BPP.clone(), q: new THREE.Quaternion() }; s.leiste = 'in'; s.leisteDown = 1; s.nutTight = 1; }
  if (t >= 16.65 && t < T.pay && !s.bp) s.bp = { p: BPP.clone().add(V(s.bpX || 0, 0, 0)), q: new THREE.Quaternion() };
  if (s.bp && s.bpX !== undefined && t >= 49.9) s.bp.p = BPP.clone().add(V(s.bpX, 0, 0));
  if (t >= T.s3 && t < T.pay && s.leiste === undefined) { s.leiste = 'in'; s.leisteDown = 1; s.nutTight = 1; }
  if (t >= 18.6 && s.nutTight === undefined) s.nutTight = 1;
  return s;
}

// ---------------------------------------------------------------- anwenden
const rollM = new THREE.Matrix4();
function apply(t) {
  const s = S(t);
  // Kappe + Band
  CAP.visible = !!s.cap; TAPEROLL.visible = false; TAPESEGS.forEach(sg => sg.mesh.visible = false);
  if (s.cap) { CAP.position.copy(s.cap.p); CAP.quaternion.copy(s.cap.q);
    if (s.capFly) { CAP.position.add(V(s.capFly * 0.9, -s.capFly * 1.1 + Math.sin(s.capFly * Math.PI) * 0.15, s.capFly * 0.4)); CAP.quaternion.multiply(E(s.capFly * 3, s.capFly * 5, s.capFly * 1.5)); }
    TAPESEGS.forEach((sg, k) => { const pr = s.tape[k]; sg.mesh.visible = pr > 0.01; if (sg.mesh.visible) { sg.mesh.geometry.dispose(); sg.mesh.geometry = ribbonGeo(sg.pts, sg.nrm, sg.band ? 0.022 : 0.02, pr); } });
    if (s.roll) { CAP.updateMatrixWorld(true); let k = TAPE_T.findIndex(([a, b]) => t < b); if (k < 0) k = 3; const [a, b] = TAPE_T[k]; const sg = TAPESEGS[k]; const pr = Math.max(0.02, s.tape[k]); const i = Math.max(1, Math.min(sg.pts.length - 1, Math.round((sg.pts.length - 1) * pr))); const p = sg.pts[i], n = sg.nrm[i], tg = sg.pts[i].clone().sub(sg.pts[i - 1]).normalize(); const w = tg.clone().cross(n).normalize();
      let lp = p.clone().addScaledVector(n, 0.047).applyMatrix4(CAP.matrixWorld); const away = n.clone().transformDirection(CAP.matrixWorld);
      const hop = t < a ? 1 - eOut(seg(t, a - 0.08, a)) : 0; const enter = 1 - eOut(seg(t, 1.15, 1.45)); const leave = eIn(seg(t, 3.5, 3.85));
      lp.addScaledVector(away, hop * 0.05).add(V(0.35, 0.25, 0.3).multiplyScalar(enter)).addScaledVector(away, leave * 0.5);
      TAPEROLL.visible = true; TAPEROLL.position.copy(lp); TAPEROLL.quaternion.copy(qFromTo(V(0, 0, 1), w.clone().transformDirection(CAP.matrixWorld))).multiply(qAx(V(0, 0, 1), -(s.tape.reduce((x, y) => x + y, 0)) * 25)); } }
  // Schirm
  UM.U.visible = s.umMode !== 'hide'; UM.handle.visible = !(t >= 12.9);
  if (s.umMode === 'cap') { reparent(UM.U, CAP); UM.U.position.copy(UMLOC).add(V(0, s.umDrop * 1.3, 0)); UM.U.quaternion.identity(); }
  if (s.umMode === 'free') { reparent(UM.U, scene); const w0 = umOnCapWorld(8.9); const qLie = qAx(V(0, 0, 1), Math.PI / 2); const mid = w0.p.clone().lerp(UH, 0.5).add(V(0, 0.25, 0)); const u = s.free; const p = w0.p.clone().lerp(mid, Math.min(1, u * 2)).lerp(UH, Math.max(0, u * 2 - 1)); UM.U.position.copy(p); UM.U.quaternion.copy(w0.q).slerp(qLie, u); }
  const UHP = V(1.7, 1.7, -0.9);
  if (s.umMode === 'lie') { reparent(UM.U, scene); UM.U.position.copy(UH).lerp(UHP, eIO(seg(t, 12.35, 13.0))); UM.U.quaternion.copy(qAx(V(0, 0, 1), Math.PI / 2)); }
  UM.handle.position.set(0, 0, 0); UM.handle.rotation.set(0, 0, 0); if (s.handleOff > 0) { UM.handle.position.set(-s.handleOff * 0.02, -s.handleOff * 0.1, 0); UM.handle.rotation.set(0, 0, s.handleOff * 1.2); UM.handle.position.x -= s.handleOff * s.handleOff * 0.4; }
  // Rucksack + Leiste
  BP.visible = !!s.bp; if (s.bp) { BP.position.copy(s.bp.p); BP.quaternion.copy(s.bp.q); BP.userData.wet.material.opacity = 0.6 * s.wet; }
  LEISTE.visible = !!s.leiste;
  if (s.leiste === 'float') { reparent(LEISTE, scene); LEISTE.quaternion.identity(); LEISTE.position.copy(LEISTE_IN).add(V(0, LIFT, 0)).add(V(0.9 * (1 - s.leisteIn), 0.4 * (1 - s.leisteIn), 0)); }
  if (s.leiste === 'in') { reparent(LEISTE, BP); LEISTE.quaternion.identity(); LEISTE.position.copy(LEISTE_IN).add(V(0, (1 - s.leisteDown) * LIFT, 0)); }
  CLAMPS.forEach((c, i) => { const k = s.clampIn ? s.clampIn[i] : (t >= T.s3 ? 1 : 0); c.visible = !!s.leiste && k > 0; const e = eBk(k, 1.0); c.position.set(0, CLAMP_Y[i], 0.008 + (1 - e) * 0.25); c.rotation.set(0, (1 - e) * 2.5, 0); const nt = s.nutTight || 0; c.userData.nut.position.x = 0.0065 + (1 - nt) * 0.008; c.userData.nut.rotation.x = nt * 18; c.userData.fl[0].position.x = -0.0042 + nt * 0.0004; c.userData.fl[1].position.x = 0.0042 - nt * 0.0004; });
  CSCREWS.forEach((sc, i) => { const si = s.screwIn ? s.screwIn[i] : { fly: t >= T.s3 ? 1 : 0, drive: t >= T.s3 ? 1 : 0 }; sc.visible = !!s.leiste && si.fly > 0; const x = i % 2 ? 0.019 : -0.019, y = CLAMP_Y[i >> 1]; const zTop = 0.008 + 0.0022 + 0.0006; const out = (1 - si.drive) * 0.019 + (1 - eOut(si.fly)) * 0.18; sc.position.set(x + (1 - eOut(si.fly)) * 0.1, y, zTop + out); sc.quaternion.copy(qAx(V(1, 0, 0), Math.PI / 2)).multiply(qAx(V(0, 1, 0), si.drive * 26)); });
  // Gelenk, Fahne
  JOINT.visible = !!s.joint && !!s.leiste; if (JOINT.visible) { reparent(JOINT, LEISTE); JOINT.position.set(0, 0.535 + (1 - s.jointIn) * 0.35, SHAFT_Z); JOINT.rotation.set(0, (1 - s.jointIn) * 3, 0); JOINT.userData.knob.rotation.x = (s.knob || 0) * 12; }
  if (s.umMode === 'mount') { if (s.upright !== undefined && s.upright < 1) { reparent(UM.U, scene); LEISTE.updateMatrixWorld(true); const mw = V(0, s.umBase, SHAFT_Z).applyMatrix4(LEISTE.matrixWorld); UM.U.position.copy(UHP).lerp(mw, s.upright); UM.U.quaternion.copy(qAx(V(0, 0, 1), Math.PI / 2)).slerp(new THREE.Quaternion(), s.upright); } else { reparent(UM.U, LEISTE); UM.U.position.set(0, s.umBase, SHAFT_Z); UM.U.quaternion.identity(); } }
  if (s.umMode === 'joint') { reparent(UM.U, LEISTE); const piv = V(0, 0.535 + PIVOT_LOCAL, SHAFT_Z); const q = qAx(TILT_AX, s.tilt + (s.snag || 0)); const base = V(0, 0.535 + 0.05 + (1 - s.umDown) * 0.16, SHAFT_Z); UM.U.quaternion.copy(q); UM.U.position.copy(piv).add(base.sub(piv).applyQuaternion(q)); }
  VANE.visible = !!s.vane && UM.U.visible && s.umMode !== 'ego'; if (VANE.visible) { reparent(VANE, UM.U); VANE.position.set(0, 0.0, 0).addScaledVector(D_FAN, (1 - s.vaneIn) * 0.3).add(V(0, (1 - s.vaneIn) * 0.1, 0)); }
  // Schirm-Zustand
  Object.assign(UM.st, s.um, { time: t }); UM.capOn = !!s.capOn; UM.plugOff = s.plugOff || 0; UM.cutProg = s.cutProg || 0; UM.tieK = s.tieK || [];
  UM.cap.position.y = (1 - (s.capIn ?? 1)) * 0.35; UM.cap.rotation.y = (1 - (s.capIn ?? 1)) * 1.5;
  UM.plug.position.set(s.plugOff * 0.12, s.plugOff * 0.35, 0); UM.plug.rotation.set(s.plugOff * 1.5, s.plugOff * 2, 0);
  UM.update();
  // Sensor, Motor, Powerbank, Kabel
  SENSOR.visible = !!s.sens; WS.visible = !!s.wsOn;
  if (s.sens === 'ws') { reparent(SENSOR, WS); SENSOR.position.copy(WS_SENSOR_LOCAL); SENSOR.rotation.set(Math.PI, 0, 0); }
  if (s.sens === 'fly') { reparent(SENSOR, scene); WS.updateMatrixWorld(true); UM.U.updateMatrixWorld(true); const a = WS_SENSOR_LOCAL.clone().applyMatrix4(WS.matrixWorld), b = V(0, 0.866, 0).applyMatrix4(UM.U.matrixWorld); const p = a.clone().lerp(b, s.sensFly); p.y += Math.sin(s.sensFly * Math.PI) * 0.35; SENSOR.position.copy(p); SENSOR.quaternion.copy(E(Math.PI * (1 - s.sensFly), s.sensFly * Math.PI * 2, 0)); }
  if (s.sens === 'on') { reparent(SENSOR, UM.U); SENSOR.position.set(0, 0.866, 0); SENSOR.rotation.set(0, 0, 0); SENSOR.scale.set(1 + (s.sensSquash || 0) * 0.15, 1 - (s.sensSquash || 0) * 0.25, 1 + (s.sensSquash || 0) * 0.15); } else SENSOR.scale.setScalar(1);
  SENSOR.userData.led.material.emissiveIntensity = (s.sensLed || 0) * 3;
  MOTOR.visible = !!s.motor && UM.U.visible; if (MOTOR.visible) { reparent(MOTOR, UM.U); MOTOR.position.set((1 - s.motorIn) * 0.25, 0.1 + (1 - s.motorIn) * 0.1, 0); MOTOR.rotation.set(0, (1 - s.motorIn) * 3, 0); MOTOR.userData.spool.rotation.y = (s.spool || 0) * 14; }
  STRING.visible = MOTOR.visible && (s.string || 0) > 0; if (STRING.visible) { reparent(STRING, UM.U); const a = V(0.022, 0.112, 0.016), b = V(0.011, UM.runner.position.y - 0.022, 0.004); setRod(STRING, a, a.clone().lerp(b, s.string)); }
  SCABLE.visible = MOTOR.visible && s.sens === 'on'; if (SCABLE.visible) { reparent(SCABLE, UM.U); setRod(SCABLE, V(0.008, 0.866, 0.006), V(0.012, 0.125, 0.006)); }
  PBANK.visible = !!s.pbank && BP.visible; if (PBANK.visible) { reparent(PBANK, BP); PBANK.position.set(BPW / 2 + 0.011, 0.13 + (1 - s.pbankIn) * 0.35, (1 - s.pbankIn) * 0.15); PBANK.rotation.set(0, Math.PI / 2, (1 - s.pbankIn) * 1.5); PBANK.children.forEach(c => { if (c.userData.led) c.material.emissiveIntensity = (s.leds || 0) * 3; }); }
  USBC.visible = false; if (CABLE) CABLE.visible = false;
  if (PBANK.visible && (s.plug || 0) > 0 && MOTOR.visible) { scene.updateMatrixWorld(true); const port = V(0, 0.056, 0).applyMatrix4(PBANK.matrixWorld); const up = V(0, 1, 0).transformDirection(PBANK.matrixWorld); const pc = port.clone().addScaledVector(up, 0.004 + (1 - s.plug) * 0.08); USBC.visible = true; USBC.position.copy(pc); USBC.quaternion.copy(qFromTo(V(0, 1, 0), up)); const m = V(0.03, 0.03, 0).applyMatrix4(MOTOR.matrixWorld); const top = pc.clone().addScaledVector(up, 0.022); setCable([top, top.clone().add(V(0.02, 0.06, 0.02)), m.clone().lerp(top, 0.4).add(V(0.05, 0.02, 0.03)), m]); }
  // Tür
  DOOR.visible = !!s.door; if (DOOR.visible) { DOOR.position.set(-0.62, 0, 0); DOOR.rotation.set(0, Math.PI / 2, 0); DOOR.position.y = (1 - s.doorIn) * 2.5; DOOR.scale.set(0.72, 1, 1); }
  // Werkzeuge
  HACKSAW.visible = !!s.saw; if (s.saw) { const cut = V(0.29, 1.0, 0); const base = cut.clone().add(V(0, 0.0055 - s.sawCut * 0.012, 0.0)); const stroke = Math.sin((t - 11.25) * 15) * 0.06 * (s.sawCut > 0 && s.sawCut < 1 ? 1 : 0); const p = base.clone().add(V(0, 0, stroke)).add(V(0.4, 0.5, 0.2).multiplyScalar(1 - eBk(s.sawIn, 0.6))).add(V(0, s.sawOut * 0.6, 0)); HACKSAW.position.copy(p); HACKSAW.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, 1), V(0, 1, 0), V(-1, 0, 0))); }
  DRILL.visible = !!s.drill; if (s.drill) { let k = -1; const si = s.screwIn; for (let i = 0; i < 4; i++) if (si[i].fly > 0 && si[i].drive < 1) k = i; if (k < 0) for (let i = 3; i >= 0; i--) if (si[i].drive >= 1) { k = i; break; } if (k < 0) k = 0; LEISTE.updateMatrixWorld(true); CSCREWS[k].updateMatrixWorld(true); const head = V(0, 0.0, 0).applyMatrix4(CSCREWS[k].matrixWorld); const ax = V(0, 0, 1); const engaged = si[k].fly >= 1 && si[k].drive < 1; DRILL.position.copy(head).addScaledVector(ax, engaged ? 0.0005 : 0.03).add(V(0, 0, (1 - eOut(seg(t, 12.75, 12.95))) * 0.4)).add(V(0, eIn(seg(t, 14.35, 14.6)) * 0.5, 0)); DRILL.quaternion.copy(qFromTo(V(0, 1, 0), ax)); DRILLBIT.rotation.y = engaged ? t * 60 : 0; }
  CUTTER.visible = !!s.cutter; if (s.cutter) { const a = s.cutProg * Math.PI * 2; UM.U.updateMatrixWorld(true); const p = canopyPoint(UM.st, a, VENT, V()).applyMatrix4(UM.U.matrixWorld); const ax = V(0.3, 1, 0.3).normalize(); const pp = p.clone().addScaledVector(ax, -0.004).add(V(0.4, 0.35, 0.3).multiplyScalar(1 - eBk(s.cutIn, 0.7))).add(V(0, eIn(s.cutOut) * 0.5, 0)); CUTTER.position.copy(pp); CUTTER.quaternion.copy(qFromTo(V(0, 1, 0), ax)).multiply(qAx(V(0, 1, 0), -a)); }
  SNIP.visible = !!s.snip; if (s.snip) { const i = Math.min(7, Math.floor(seg(t, 31.1, 32.1) * 8)); const tie = UM.ties[i]; tie.updateMatrixWorld(true); const p = V(0.006, 0.0165, 0.006).applyMatrix4(tie.matrixWorld); SNIP.position.copy(p).add(V(0, 0.02, 0)).add(V(0.3, 0.3, 0.2).multiplyScalar(1 - eOut(seg(t, 31.0, 31.15)) + eIn(seg(t, 32.0, 32.2)))); SNIP.quaternion.copy(qFromTo(V(0, 1, 0), V(0.2, 1, 0.3))); }
  // Sturmschirm-Demo
  DEMO.visible = !!s.demo; if (s.demo) { const c = W2(UM.U, 0, 0, 0); DEMO.position.set(1.1, 0.455, 0.4).add(V(1.2, 0.4, 0).multiplyScalar(1 - eBk(s.demoIn, 0.8))).add(V(-1.4, 0.2, 0).multiplyScalar(eIn(s.demoOut))); DEMO.rotation.set(0, Math.PI + 0.25, 0); }
  AIR.forEach(a => a.a.visible = false);
  if (s.demo && s.demoIn > 0.6) { DEMO.updateMatrixWorld(true); AIR.forEach((a, i) => { const u = (t * 0.9 + a.ph) % 1; const side = i % 2 ? 1 : -1; let p; if (u < 0.6) { const v = u / 0.6; p = V(side * lerp(0.5, 0.11, v), lerp(0.62, 0.84, v), (a.s - 0.5) * 0.04); } else { const v = (u - 0.6) / 0.4; p = V(side * lerp(0.11, 0.25, v), lerp(0.84, 0.95, v), (a.s - 0.5) * 0.04); } a.a.position.copy(p.applyMatrix4(DEMO.matrixWorld)); a.a.visible = true; }); }
  if (s.air) { UM.U.updateMatrixWorld(true); AIR.forEach((a, i) => { const u = (t * 1.1 + a.ph) % 1; const ph = a.s * Math.PI * 2; let p; if (u < 0.55) { const v = u / 0.55; p = canopyPoint(UM.st, ph, lerp(0.4, 0.12, v), V()).add(V(0, -0.02, 0)); } else { const v = (u - 0.55) / 0.45; p = canopyPoint(UM.st, ph, lerp(0.11, 0.2, v), V()).add(V(0, 0.015 + v * 0.03, 0)); } a.a.position.copy(p.applyMatrix4(UM.U.matrixWorld)); a.a.visible = true; }); }
  // Glühen
  [...CLAMPS, JOINT, VANE, SENSOR, MOTOR, PBANK].forEach(g => setGlow(g, 0)); GLOWS.forEach(([g, a, b]) => { if (t >= a && t < b) setGlow(g, Math.sin(seg(t, a, b) * Math.PI)); });
  // Partikel
  SHAV.forEach(p => p.c.visible = false); DUST.forEach(p => p.c.visible = false); DROPS.forEach(d => d.d.visible = false); STREAKS.forEach(o => o.s.visible = false);
  if (s.saw && s.sawCut > 0 && s.sawCut < 1) SHAV.forEach(p => { const u = (t * 3 + p.ph) % 1; p.c.visible = true; p.c.position.set(0.29, 1.0, 0).addScaledVector(p.d, u * 0.08).add(V(0, -u * u * 0.2, 0)); p.c.rotation.set(t * 20, t * 13 + p.ph * 5, 0); });
  if (s.drill) { const si = s.screwIn; let any = -1; for (let i = 0; i < 4; i++) if (si[i].drive > 0 && si[i].drive < 1) any = i; if (any >= 0) { const h = W2(CSCREWS[any], 0, 0, 0); DUST.forEach(p => { const u = (t * 3.5 + p.ph) % 1; p.c.visible = true; p.c.position.copy(h).addScaledVector(p.d, u * 0.05).add(V(0, -u * u * 0.08, 0)); p.c.rotation.set(t * 10, p.ph * 7, 0); }); } }
  if (s.wind > 0.3 && s.stage <= 5) { UM.U.updateMatrixWorld(true); const c = W2(UM.U, 0, 0.6, 0); streakM.opacity = 0.28 * s.wind; STREAKS.forEach(o => { const u = (t * 1.3 + o.ph) % 1; o.s.visible = true; o.s.position.copy(c).add(V(1.1, 0.1, 0.2)).addScaledVector(WIND, u * 2.2).add(o.o); o.s.quaternion.copy(qFromTo(V(0, 0, 1), WIND)); o.s.scale.set(1, 1, 0.25 + 0.25 * Math.sin(u * Math.PI)); }); }
  if (s.drops) { UM.U.updateMatrixWorld(true); BP.updateMatrixWorld(true); DROPS.forEach((d, i) => { let src, tgt; const u = (t * 1.6 + d.ph) % 1; if (s.drops === 'under') { tgt = V(-0.1 + d.o.x * 0.25 + 0.1, 0.12 + (d.o.y + 0.5) * 0.3, 0.1).applyMatrix4(BP.matrixWorld); src = tgt.clone().add(V(1.0, 0.35, 0.15)); } else if (s.drops === 'canopy') { const ph = (d.k - 0.5) * 2.4 + Math.atan2(D_FAN.z, D_FAN.x); tgt = canopyPoint(UM.st, ph, UR * (0.45 + (d.o.y + 0.5) * 0.5), V()).applyMatrix4(UM.U.matrixWorld); src = tgt.clone().add(V(1.0, 0.45, 0.12)); } else { if (i % 3) return; const ph = (d.k - 0.5) * 3 + Math.atan2(D_FAN.z, D_FAN.x); const st = canopyPoint(UM.st, ph, UR, V()).applyMatrix4(UM.U.matrixWorld); d.d.position.copy(st).add(V(0, -u * u * 1.0 - 0.006, 0)); d.d.visible = true; d.d.scale.set(1, 1.6, 1); return; } const p = src.clone().lerp(tgt, u); p.y += -u * u * 0.05; d.d.position.copy(p); d.d.visible = true; d.d.scale.set(0.8, 0.8, 2.2); d.d.quaternion.copy(qFromTo(V(0, 0, 1), tgt.clone().sub(src))); }); }
  if (s.topDrop !== undefined || s.evap !== undefined) { const d = DROPS[0].d; const top = V(0, 0.885, 0).applyMatrix4((UM.U.updateMatrixWorld(true), UM.U.matrixWorld)); d.visible = true; d.quaternion.identity(); if (s.topDrop !== undefined) { const u = eIn(s.topDrop); d.position.copy(top).add(V(0, (1 - u) * 0.6, 0)); d.scale.set(u < 1 ? 1.4 : 2.2, u < 1 ? 2.0 : 0.7, u < 1 ? 1.4 : 2.2); } else { const k = 1 - s.evap; d.position.copy(top).add(V(0, -0.002, 0)); d.scale.set(2.2 * k + 0.001, 0.7 * k + 0.001, 2.2 * k + 0.001); } }
  // Windschutzscheibe: Infrarot-Zickzack im Glas
  BEAMS.forEach(b => b.visible = false); ESC.visible = false; WSDROP.visible = false;
  if (s.wsOn && s.xray > 0) { irM.opacity = 0.95 * s.xray; const cut = s.wsDrop >= 1; for (let i = 0; i < BEAMS.length; i++) { const x0 = -0.2 + 0.4 * i / BEAMS.length, x1 = -0.2 + 0.4 * (i + 1) / BEAMS.length; const y0 = i % 2 ? 0.005 : -0.005, y1 = i % 2 ? -0.005 : 0.005; BEAMS[i].visible = !(cut && x0 >= -0.01); setRod(BEAMS[i], V(x0, y0, -0.22), V(x1, y1, -0.22)); } ESC.visible = cut; if (cut) setRod(ESC, V(0, 0.005, -0.22), V(0.03, 0.15, -0.22)); WSDROP.visible = s.wsDrop > 0; WSDROP.position.set(0, 0.008 + (1 - eIn(cl(s.wsDrop))) * 0.3, -0.22); }
  return s;
}

// ================================================================ v3 KAMERA: eine Fahrt pro Stufe (centripetale Catmull-Rom), Payoff = Ego-Shots
const K = (t, p, tg, f) => ({ t, p, tg, f });
const PATHS = [
  [0, T.s2, [K(0.0, [-0.32, 1.5, 0.8], [0, 1.3, 0], 50), K(1.35, [-0.27, 1.2, 0.3], [0, 1.11, 0], 46), K(2.3, [0.0, 1.27, 0.36], [0, 1.11, 0], 46), K(3.3, [0.27, 1.22, 0.3], [0, 1.12, 0], 46), K(4.3, [0.55, 1.55, 1.5], [0, 1.55, 0], 52), K(5.7, [-0.45, 1.55, 1.5], [0, 1.6, 0], 52), K(6.6, [-0.55, 1.2, 0.8], [0, 1.12, 0], 48), K(7.15, [-0.05, 1.4, 1.7], [0.1, 1.3, 0], 54), K(7.9, [0.55, 1.25, 2.5], [0.5, 1.08, 0], 58), K(8.75, [0.38, 1.12, 0.45], [0.08, 0.98, 0], 46), K(9.6, [0.2, 1.3, 1.15], [0.15, 1.08, 0.25], 52), K(10.25, [0.0, 1.25, 0.95], [0.1, 1.0, 0], 50)]],
  [T.s2, T.s3, [K(10.25, [-0.05, 1.2, 0.75], [0.2, 1.0, 0], 48), K(11.6, [0.12, 1.08, 0.32], [0.29, 1.0, 0], 48), K(12.3, [0.15, 1.22, 0.65], [0.1, 1.05, -0.04], 50), K(12.95, [-0.13, 1.17, 0.13], [-0.005, 1.13, -0.055], 46), K(13.75, [-0.13, 1.26, 0.14], [0, 1.23, -0.055], 46), K(14.6, [-0.3, 1.28, 0.42], [0, 1.18, -0.05], 50), K(15.3, [-0.6, 0.85, 1.35], [0, 0.6, 0], 52), K(16.0, [-0.85, 0.85, 0.15], [0, 0.6, -0.05], 50), K(16.8, [-0.35, 0.8, -0.72], [0, 0.58, -0.07], 50), K(17.6, [-0.6, 0.95, 0.55], [0, 0.72, -0.04], 52), K(18.4, [-0.2, 0.72, 0.26], [0, 0.66, -0.04], 46), K(19.4, [-0.7, 1.35, 2.2], [0, 1.15, 0], 54), K(20.9, [-0.4, 0.9, 1.3], [0, 1.3, 0], 56), K(22.2, [-0.3, 1.1, 2.4], [-0.2, 0.85, 0], 54), K(23.25, [-0.6, 1.0, 2.2], [-0.25, 0.8, 0], 54)]],
  [T.s3, T.s4, [K(23.25, [-0.5, 1.2, 2.0], [0, 1.0, 0], 54), K(24.7, [1.1, 1.55, 1.5], [1.1, 1.15, 0.4], 50), K(25.8, [0.95, 1.5, 1.4], [1.05, 1.15, 0.4], 50), K(26.3, [0.1, 1.62, 0.95], [0, 1.3, -0.04], 48), K(27.4, [0.35, 1.62, 0.6], [0, 1.3, -0.04], 46), K(28.6, [-0.3, 1.62, 0.7], [0, 1.32, -0.04], 46), K(30.3, [-0.25, 1.5, 0.42], [0, 1.33, -0.04], 46), K(31.6, [0.2, 1.5, 0.42], [0, 1.33, -0.04], 46), K(32.9, [-0.5, 1.3, 1.6], [0, 1.15, 0], 54), K(34.6, [0.55, 0.9, 1.5], [0, 0.65, 0], 54), K(36.2, [0.12, 0.45, 0.8], [0, 0.3, 0.05], 48), K(37.7, [-0.4, 0.9, 1.6], [0, 0.8, 0], 54)]],
  [T.s4, T.s5, [K(37.7, [-0.45, 1.05, 1.3], [0, 1.0, -0.04], 52), K(39.1, [-0.2, 0.74, 0.34], [0, 0.68, -0.04], 46), K(40.2, [-0.4, 0.95, 0.8], [0, 0.85, -0.04], 50), K(41.2, [-0.15, 0.72, 0.44], [0.04, 0.64, 0.0], 46), K(42.3, [-0.12, 0.66, 0.4], [0.06, 0.6, 0.0], 44), K(43.6, [-0.6, 1.1, 1.9], [0, 1.05, 0], 54), K(44.5, [-0.05, 0.67, 0.47], [0.06, 0.6, 0], 44), K(45.8, [-0.8, 1.1, 1.6], [0, 1.1, 0], 54), K(47.0, [-0.3, 1.3, 1.7], [0.15, 1.2, 0], 54), K(48.6, [-0.2, 0.55, 1.1], [0, 0.4, 0], 48), K(49.6, [-0.4, 1.4, 1.15], [0, 1.2, 0], 48), K(50.6, [-0.4, 1.3, 2.4], [-0.4, 1.0, 0], 56), K(51.6, [-0.9, 1.6, 1.25], [-0.55, 1.25, 0], 50), K(52.6, [-1.0, 1.5, 1.3], [-0.55, 1.2, 0], 52)]],
  [T.s5, 59.0, [K(52.6, [3.0, 1.85, 1.1], [3, 1.3, 0], 50), K(54.4, [3.18, 1.48, 0.12], [3, 1.19, -0.18], 44), K(56.6, [3.08, 1.5, 0.02], [3, 1.19, -0.18], 42), K(59.0, [2.92, 1.5, 0.05], [3, 1.19, -0.18], 42)]],
  [59.0, T.pay, [K(59.0, [2.92, 1.5, 0.05], [3, 1.19, -0.18], 42), K(60.65, [0.22, 1.72, 0.42], [0, 1.56, -0.04], 46), K(61.3, [-0.2, 1.7, 0.42], [0, 1.56, -0.04], 44), K(62.2, [-0.13, 0.84, 0.2], [0.02, 0.79, -0.04], 44), K(63.3, [-0.15, 1.0, 0.36], [0.01, 0.92, -0.04], 46), K(64.2, [0.55, 0.45, 0.47], [0.17, 0.2, 0], 46), K(65.0, [0.5, 0.55, 0.37], [0.17, 0.3, 0], 46), K(65.9, [0.2, 1.75, 0.45], [0, 1.56, -0.04], 46), K(66.9, [-0.6, 1.2, 2.0], [0, 1.0, 0], 54), K(67.8, [-0.2, 1.72, 0.45], [0, 1.56, -0.04], 46), K(68.95, [-0.6, 1.2, 2.0], [0, 1.0, 0], 54)]],
  [T.end, 81.7, [K(77.85, [-0.7, 0.95, 2.3], [0.15, 0.75, 0.1], 52), K(79.3, [0.45, 0.7, 2.0], [0.15, 0.8, 0.1], 52), K(80.5, [0.25, 0.75, 1.85], [0.15, 0.82, 0.1], 50), K(81.7, [0.15, 0.78, 1.75], [0.15, 0.82, 0.1], 49)]],
];
// Übergänge ohne Schnitt: erster Key = letzter Key der vorigen Fahrt (sonst Ruck)
for (let i = 1; i < PATHS.length; i++) { const A = PATHS[i - 1][2], B = PATHS[i][2]; const la = A[A.length - 1]; if (Math.abs(la.t - B[0].t) < 0.01 && ![T.s5].includes(B[0].t)) B[0] = { ...la }; }
PATHS.forEach(P => { const ks = P[2]; P.cp = new THREE.CatmullRomCurve3(ks.map(k => V(...k.p)), false, 'centripetal'); P.ct = new THREE.CatmullRomCurve3(ks.map(k => V(...k.tg)), false, 'centripetal'); });
function pathCam(P, t) { const ks = P[2]; let i = 0; while (i < ks.length - 2 && t >= ks[i + 1].t) i++; const a = ks[i], b = ks[i + 1] || a; let u = cl((t - a.t) / Math.max(1e-3, b.t - a.t)); u = u * u * (3 - 2 * u) * 0.5 + u * 0.5; const g = (i + u) / (ks.length - 1); return { pos: P.cp.getPoint(g).toArray(), t: P.ct.getPoint(g).toArray(), fov: lerp(a.f, b.f, u) }; }
// Hinterhof (aus v1/v2 übernommen)
const SH = []; const Cm = (p, t, fov) => ({ p, t, fov });
function mv(A, type, k) { const P = V(...A.p), Tg = V(...A.t); if (type === 'push') return { p: P.lerp(Tg, k).toArray(), t: A.t, fov: A.fov }; if (type === 'orbit') { const d = P.clone().sub(Tg); d.applyAxisAngle(V(0, 1, 0), k); return { p: Tg.clone().add(d).toArray(), t: A.t, fov: A.fov }; } if (type === 'slide') { const f = Tg.clone().sub(P).normalize(); const r = f.cross(V(0, 1, 0)).normalize().multiplyScalar(k); return { p: P.add(r).toArray(), t: Tg.add(r).toArray(), fov: A.fov }; } return A; }
const shot = (t0, t1, A, B, o = {}) => SH.push({ t0, t1, A, B: Array.isArray(B) ? mv(A, B[0], B[1]) : B, o });
const Y = (x, y, z) => [CX + x, y, z];
shot(T.pay, 70.4, Cm(Y(0.05, 1.62, 4.6), Y(0.12, 0.25, 3.0), 62), Cm(Y(0.05, 1.62, 3.6), Y(0.12, 0.25, 2.0), 62), { ego: 1 });
shot(70.4, 71.7, Cm(Y(0, 1.62, 3.2), Y(0.05, 2.6, 2.75), 74), Cm(Y(0, 1.62, 2.7), Y(0.1, 2.6, 2.2), 74), { ego: 1, up: 1 });
shot(71.7, 72.65, Cm(Y(0, 1.62, 0.2), Y(0, 2.1, -3), 66), Cm(Y(0, 1.62, -1.2), Y(0, 2.3, -3.6), 66), { ego: 1 });
shot(72.65, 74.1, Cm(Y(0, 1.62, -2.0), Y(0.02, 2.8, -2.35), 74), ['orbit', 0.15], { ego: 1, up: 1 });
shot(74.1, 74.9, Cm(Y(0.75, 0.55, -0.85), Y(0.28, 0.5, -2.25), 50), ['slide', 0.06]);
shot(74.9, 75.65, Cm(Y(0.62, 0.78, -1.45), Y(0.38, 0.68, -1.98), 40), ['push', 0.06]);
shot(75.65, 76.6, Cm(Y(1.1, 0.7, -0.95), Y(0.3, 0.45, -2.2), 52), ['orbit', 0.2]);
shot(76.6, T.end, Cm(Y(0, 1.62, -2.0), Y(0.05, 2.8, -2.4), 74), ['orbit', -0.15], { ego: 1, up: 1 });
function camAt(t) {
  const P = PATHS.find(([a, b]) => t >= a && t < b);
  if (P) { const c = pathCam(P, t); c.pos[0] += Math.sin(t * 0.9) * 0.004; c.pos[1] += Math.sin(t * 1.3 + 1) * 0.003; c.yard = false; c.o = {}; return c; }
  let s = SH.find(x => t >= x.t0 && t < x.t1) || SH[SH.length - 1]; const u = cl((t - s.t0) / (s.t1 - s.t0)); const e = s.o.ego ? u : eOut(u);
  const c = { pos: L(s.A.p, s.B.p, e), t: L(s.A.t, s.B.t, e), fov: lerp(s.A.fov, s.B.fov, e), yard: true, o: s.o }; if (s.o.ego) { c.pos[1] += Math.sin(t * 11) * 0.012; c.pos[0] += Math.sin(t * 5.5) * 0.008; } return c;
}

// ================================================================ OVERLAYS
const STAGES = [[0, 1, 'BASECAP'], [T.s2, 2, 'RUCKSACK'], [T.s3, 3, 'DOPPELDACH'], [T.s4, 4, 'WINDFAHNE'], [T.s5, 5, 'REGENSENSOR']];
const proj = (p, w, h) => { const q = p.clone().project(camera); return [(q.x + 1) / 2 * w, (1 - q.y) / 2 * h]; };
const txt = (g, s, x, y, size, col = '#fff', align = 'center') => { g.save(); g.font = `900 ${size}px "DejaVu Sans", sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.lineWidth = size * 0.16; g.strokeStyle = 'rgba(0,0,0,0.75)'; g.strokeText(s, x, y); g.fillStyle = col; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 10; g.fillText(s, x, y); g.restore(); };
function arrow(g, x0, y0, x1, y1, col, wd = 14) { const a = Math.atan2(y1 - y0, x1 - x0); g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 8; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - Math.cos(a) * wd * 1.6, y1 - Math.sin(a) * wd * 1.6); g.stroke(); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(a - 0.5) * wd * 3, y1 - Math.sin(a - 0.5) * wd * 3); g.lineTo(x1 - Math.cos(a + 0.5) * wd * 3, y1 - Math.sin(a + 0.5) * wd * 3); g.fill(); g.restore(); }
function overlay(t, cam, s) {
  return (g, w, h) => {
    const vg = g.createRadialGradient(w / 2, h * 0.47, h * 0.28, w / 2, h * 0.5, h * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.32)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
    if (t < T.pay) { let st = STAGES[0]; for (const S2 of STAGES) if (t >= S2[0]) st = S2; const pop = 1 + 0.35 * Math.max(0, 1 - (t - st[0]) / 0.35);
      g.save(); g.translate(64, 250); g.scale(pop, pop); g.font = '900 60px "DejaVu Sans", sans-serif'; g.textBaseline = 'middle'; const tx = 'STUFE ' + st[1], tw = g.measureText(tx).width; g.font = '800 32px "DejaVu Sans", sans-serif'; const sw = g.measureText(st[2]).width;
      g.fillStyle = 'rgba(6,30,48,0.55)'; g.beginPath(); g.roundRect(-18, -44, Math.max(tw, sw) + 36, 134, 18); g.fill();
      g.font = '900 60px "DejaVu Sans", sans-serif'; g.fillStyle = '#ffd21a'; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 12; g.fillText(tx, 0, 2); g.font = '800 32px "DejaVu Sans", sans-serif'; g.fillStyle = '#fff'; g.fillText(st[2], 0, 60); g.restore(); }
    if (s.wind > 0.5 && t < T.pay && ((t >= 19.6 && t < 21.0) || (t >= 32.2 && t < 33.5) || (t >= 42.9 && t < 44.0))) { const c = W2(UM.U, 0, 0.75, 0).add(V(0.7, 0, 0)); const [x0, y0] = proj(c, w, h), [x1, y1] = proj(c.clone().add(WIND.clone().multiplyScalar(0.35)), w, h); const k = (t * 2) % 1; for (let i = 0; i < 3; i++) arrow(g, x0, y0 - 70 + i * 70, lerp(x0, x1, 0.4 + 0.6 * k), lerp(y0, y1, 0.4 + 0.6 * k) - 70 + i * 70, '#ffffff', 12); txt(g, 'WIND', x0, y0 - 150, 56); }
    if (s.demo && s.demoIn > 0.7 && s.demoOut < 0.2) { txt(g, 'STURMSCHIRM', w / 2, 560, 62, '#ffd21a'); txt(g, 'Luft entweicht durch den Spalt', w / 2, 630, 36); }
    if (t >= 35.7 && t < 37.6) { const k = eOut(seg(t, 35.7, 35.95)); g.save(); g.globalAlpha = k; txt(g, 'NASS!', w / 2, 560, 110, '#ff3b30'); g.restore(); }
    if (t >= 44.9 && t < 46.4) { const pv = W2(JOINT, 0, PIVOT_LOCAL, 0), pl = W2(VANE.userData.plate, 0, 0, 0), top = W2(UM.U, 0, 0.84, 0); const [px, py] = proj(pv, w, h), [lx, ly] = proj(pl, w, h), [tx, ty] = proj(top, w, h); const [lx2, ly2] = proj(pl.clone().add(WIND.clone().multiplyScalar(0.12)), w, h), [tx2, ty2] = proj(top.clone().add(D_FAN.clone().multiplyScalar(0.25)), w, h);
      g.save(); g.strokeStyle = 'rgba(255,255,255,0.85)'; g.setLineDash([16, 12]); g.lineWidth = 6; g.beginPath(); g.moveTo(lx, ly); g.lineTo(tx, ty); g.stroke(); g.restore(); g.save(); g.fillStyle = '#ffd21a'; g.beginPath(); g.arc(px, py, 18, 0, 7); g.fill(); g.restore(); arrow(g, lx, ly, lx2, ly2, '#ff7a00', 14); arrow(g, tx, ty, tx2, ty2, '#ffffff', 16); txt(g, 'HEBEL', px - 40, py, 50, '#ffd21a', 'right'); }
    if (s.wsOn && t < 56.4) txt(g, 'WINDSCHUTZSCHEIBE', w / 2, 560, 54);
    if (s.wsOn && s.xray > 0.5) { txt(g, 'INFRAROT', w / 2, 1260, 62, '#ff5a5a'); if (t >= 57.4) txt(g, 'LICHT WEG = REGEN', w / 2, 1340, 48); }
  };
}

// ================================================================ PRO FRAME
let hemi = null; scene.children.forEach(o => { if (o.isHemisphereLight && o !== yFill) hemi = o; });
const yardBg = new THREE.Color('#8f99a6');
window.frameCfg = t => {
  const s = apply(t);
  const cam = camAt(t);
  if (t >= 59.0 && t < 60.65) { const p = W2(SENSOR, 0, 0, 0); const sm = x => x * x * (3 - 2 * x); const k = sm(seg(t, 59.0, 59.4)) * (1 - sm(seg(t, 60.2, 60.65))); const off = V(0.2, 0.08, 0.32).lerp(V(0.22, 0.16, 0.46), seg(t, 60.0, 60.65)); cam.t = V(...cam.t).lerp(p, k).toArray(); cam.pos = V(...cam.pos).lerp(p.clone().add(off), k).toArray(); }
  const yard = cam.yard;
  YARD.visible = yard; WSET.visible = false; ground.visible = !yard && BP.visible;
  scene.background = yard ? yardBg : BG; yLight.intensity = yard ? 2.0 : 0; yFill.intensity = yard ? 1.1 : 0; if (hemi) hemi.intensity = yard ? 0.5 : 0.45;
  const tg = V(...cam.t), cp = V(...cam.pos);
  key.intensity = yard ? 0 : 30; rim.intensity = yard ? 0 : 34; key.position.copy(tg).add(V(-1.2, 1.7, 1.5)); key.target.position.copy(tg); rim.position.copy(tg).add(V(1.4, 1.0, -1.3)); rim.target.position.copy(tg);
  const fd = cp.distanceTo(tg); bokeh.uniforms.focus.value = fd; bokeh.uniforms.aperture.value = yard ? 0.0008 : (fd < 0.7 ? 0.007 : 0.0035); bokeh.uniforms.maxblur.value = 0.012;
  // Hund
  DOG.D.visible = yard || t >= T.end; if (leash) leash.visible = false; CUP.visible = false; LEASH_HANDLE.visible = false;
  if (yard) {
    [BP, CAP, DOOR, WS, DEMO].forEach(o => o.visible = false);
    if (t < 72.65) { const cz = cam.pos[2]; DOG.D.position.set(CX + 0.15, 0, cz - 1.25); DOG.D.rotation.set(0, Math.PI, 0); poseDog({ walk: t * 9, time: t, wet: 1, wag: 0.6 }); }
    else { DOG.D.position.set(CX + 0.28, 0, -2.25); DOG.D.rotation.set(0, 0.5, 0); const sh = t >= 75.65 && t < 76.7 ? Math.sin(seg(t, 75.7, 76.6) * Math.PI) : 0; poseDog({ time: t, wet: 1, look: t >= 74.1 && t < 75.65 ? 0.6 : 0.2, tilt: t >= 74.9 && t < 75.65 ? Math.sin(seg(t, 74.95, 75.5) * Math.PI) : 0, shake: sh, wag: 0.5, tongue: t > 76.6 }); }
    reparent(UM.U, scene); UM.U.visible = true; UM.U.position.set(cp.x, 1.72, cp.z + 0.14); UM.U.quaternion.copy(qAx(V(-1, 0, 0), s.tilt)); VANE.visible = false; reparent(SENSOR, UM.U); SENSOR.visible = true; SENSOR.position.set(0, 0.866, 0); SENSOR.rotation.set(0, 0, 0); SENSOR.scale.setScalar(1); reparent(MOTOR, UM.U); MOTOR.visible = true; MOTOR.position.set(0, 0.1, 0); MOTOR.rotation.set(0, 0, 0);
    Object.assign(UM.st, { open: s.um.open, inv: 0, flap: 0.004, time: t }); UM.update();
    if (cam.o.ego) { DOG.D.updateMatrixWorld(true); const fw = tg.clone().sub(cp); fw.y = 0; fw.normalize(); const rt = fw.clone().cross(V(0, 1, 0)).normalize(); const a = cp.clone().addScaledVector(fw, 0.15).addScaledVector(rt, -0.12).add(V(0, -0.85, 0)); setLeash(a, V(0, 0.1, 0.27).applyMatrix4(DOG.body.matrixWorld)); }
    updateRain(t, cp, 1, 0.1, UM.U.position, s.um.open); updateRipples(t);
  } else rainI.visible = false;
  if (t >= T.end) { DOG.D.position.set(0.5, 0, 0.32); DOG.D.rotation.set(0, -0.55, 0); const sh = t < 78.5 ? Math.sin(seg(t, 77.95, 78.5) * Math.PI) : 0; poseDog({ sit: 1, time: t, wet: 1, shake: sh, tilt: t > 79.3 ? Math.sin(seg(t, 79.4, 81.0) * Math.PI * 0.5) : 0, look: 0.45, wag: 0.7, tongue: true }); }
  return { pos: cam.pos, t: cam.t, fov: cam.fov, hands: {}, overlay: overlay(t, cam, s) };
};
window.VIDEO_READY = true;
