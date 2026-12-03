import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
RectAreaLightUniformsLib.init();
export { THREE };
export const W = 1080, H = 1920;
export const SHOT = window.__sceneName || new URLSearchParams(location.search).get('shot') || 'hook';
export const SEGNAME = window.__segName || SHOT;

export function initRenderer() {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.getElementById('stage').prepend(renderer.domElement);
  return renderer;
}
export const phys = (o) => new THREE.MeshPhysicalMaterial(o);
export function add(mesh, parent, pos, rot, scl, shadows = true) {
  if (pos) mesh.position.set(...pos);
  if (rot) mesh.rotation.set(...rot);
  if (scl) mesh.scale.set(...scl);
  mesh.castShadow = shadows; mesh.receiveShadow = true;
  parent.add(mesh); return mesh;
}
export const sphere = (r, s = 48) => new THREE.SphereGeometry(r, s, s / 2);
export const capsule = (r, l) => new THREE.CapsuleGeometry(r, l, 12, 32);
export const rbox = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 4, r);
let seed = 11; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const canvasTex = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

// Materialien
export const white = phys({ color: '#f6fafd', roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 });
export const wallMat = phys({ color: '#eef5fa', roughness: 0.6 });
export const chrome = phys({ color: '#ffffff', metalness: 1, roughness: 0.1 });
export const aqua = phys({ color: '#27b9e8', roughness: 0.15, clearcoat: 1 });
export const aeroGreen = phys({ color: '#5fd13a', roughness: 0.18, clearcoat: 1 });
export const glowCyan = new THREE.MeshBasicMaterial({ color: new THREE.Color('#8ff4ff').multiplyScalar(2.0) });
export const glassPane = phys({ color: '#e6f7ff', roughness: 0.02, transparent: true, opacity: 0.03, envMapIntensity: 0.15, depthWrite: false });

// ---------- Posen des Professors ----------
// la/ra: Rotation der Schultergelenke (Arm hängt in Grundhaltung nach unten), head: Kopfneigung, brow: Augenbrauen-Winkel
const POSES = {
  point:   { la: [0, 0, -0.15], ra: [-0.25, 0.3, 1.9], head: [0.05, 0.28, 0.05], brow: 0.25, finger: true },
  tinker:  { la: [-1.1, 0, 0.22], ra: [-1.2, 0, -0.28], head: [0.42, 0.2, 0.0], brow: 0.15, tool: true },
  sad:     { la: [0.08, 0, -0.04], ra: [0.08, 0, 0.04], head: [0.45, -0.15, 0.06], brow: -0.4 },
  cheer:   { la: [0, 0, -2.55], ra: [0, 0, 2.55], head: [-0.2, 0.1, 0], brow: 0.45 },
  present: { la: [-0.5, 0, -0.25], ra: [-0.35, 0.2, 1.2], head: [-0.12, -0.25, 0], brow: 0.3, holdL: true },
  look:    { la: [0, 0, -0.12], ra: [-0.2, 0, 0.6], head: [-0.45, 0.1, 0], brow: 0.45 },
};

export function makeProfessor(pose = 'point') {
  const P = new THREE.Group();
  const skin = phys({ color: '#f5c9a3', roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3, sheen: 0.3, sheenColor: new THREE.Color('#ffd9c0') });
  const nose = phys({ color: '#f2a98c', roughness: 0.35, clearcoat: 0.5 });
  const coat = phys({ color: '#fbfdff', roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.15, side: THREE.DoubleSide });
  const lapel = phys({ color: '#ffffff', roughness: 0.28, clearcoat: 0.8, side: THREE.DoubleSide });
  const seam = phys({ color: '#d4e1ec', roughness: 0.4, side: THREE.DoubleSide });
  const shirt = phys({ color: '#bfe4ff', roughness: 0.3, clearcoat: 0.5, side: THREE.DoubleSide });
  const tie = phys({ color: '#4fcf2f', roughness: 0.15, clearcoat: 1, side: THREE.DoubleSide });
  const pants = phys({ color: '#35577f', roughness: 0.4, clearcoat: 0.4 });
  const shoe = phys({ color: '#4b2d1c', roughness: 0.15, clearcoat: 1 });
  const hair = phys({ color: '#ffffff', roughness: 0.55, sheen: 1, sheenColor: new THREE.Color('#e6f4ff'), sheenRoughness: 0.4 });
  const eyeW = phys({ color: '#ffffff', roughness: 0.05, clearcoat: 1 });
  const pupil = phys({ color: '#1b2a3c', roughness: 0.05, clearcoat: 1 });
  const lens = phys({ color: '#e8f8ff', roughness: 0, transparent: true, opacity: 0.2, depthWrite: false });

  [-0.13, 0.13].forEach((x) => {
    add(new THREE.Mesh(capsule(0.105, 0.42), pants), P, [x, 0.36, 0]);
    add(new THREE.Mesh(sphere(0.12), shoe), P, [x, 0.07, 0.06], null, [1, 0.6, 1.55]);
  });
  // Kittel-Körper (Lathe) + Funktion, die Details auf die Oberfläche legt
  const profPts = [[0.0, 0.5], [0.46, 0.5], [0.45, 0.62], [0.41, 0.9], [0.37, 1.15], [0.36, 1.28], [0.3, 1.37], [0.16, 1.42], [0.0, 1.43]];
  add(new THREE.Mesh(new THREE.LatheGeometry(profPts.map(([r, y]) => new THREE.Vector2(r, y)), 64), coat), P);
  const rAt = (y) => {
    for (let i = 0; i < profPts.length - 1; i++) {
      const [r0, y0] = profPts[i], [r1, y1] = profPts[i + 1];
      if (y >= y0 && y <= y1) return r0 + (r1 - r0) * (y - y0) / (y1 - y0 || 1);
    }
    return 0.36;
  };
  // legt eine Fläche zwischen x0(y)..x1(y) exakt auf den Kittel (Abstand off)
  function onCoat(yTop, yBot, span, off, mat, segY = 28, segX = 10) {
    const pos = [], idx = [];
    for (let i = 0; i <= segY; i++) {
      const y = yTop + (yBot - yTop) * i / segY; const [a, b] = span(y); const r = rAt(y) + off;
      for (let j = 0; j <= segX; j++) { const x = a + (b - a) * j / segX; pos.push(x, y, Math.sqrt(Math.max(r * r - x * x, 0))); }
    }
    for (let i = 0; i < segY; i++) for (let j = 0; j < segX; j++) {
      const k = i * (segX + 1) + j; idx.push(k, k + segX + 1, k + 1, k + 1, k + segX + 1, k + segX + 2);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return add(new THREE.Mesh(g, mat), P, null, null, null, false);
  }
  const vTop = 1.36, vBot = 0.97, vW = (y) => 0.14 * Math.max(y - vBot, 0) / (vTop - vBot);
  onCoat(vTop, vBot, (y) => [-vW(y), vW(y)], 0.002, shirt);                                         // Hemd im V-Ausschnitt
  onCoat(vTop + 0.02, vBot, (y) => [-vW(y) - 0.085 * (0.4 + 0.6 * (y - vBot) / (vTop - vBot)), -vW(y)], 0.012, lapel); // Revers links
  onCoat(vTop + 0.02, vBot, (y) => [vW(y), vW(y) + 0.085 * (0.4 + 0.6 * (y - vBot) / (vTop - vBot))], 0.012, lapel);   // Revers rechts
  // Hemdkragen-Spitzen
  onCoat(1.37, 1.29, (y) => [-0.07 - (1.37 - y) * 0.4, -0.015], 0.006, shirt, 6, 4);
  onCoat(1.37, 1.29, (y) => [0.015, 0.07 + (1.37 - y) * 0.4], 0.006, shirt, 6, 4);
  // Krawatte
  const tW = (y) => (y > 1.29 ? 0.032 : y > 1.06 ? 0.018 + 0.027 * (1.29 - y) / 0.23 : 0.045 * Math.max(y - 1.0, 0) / 0.06);
  onCoat(1.33, 1.0, (y) => [-tW(y), tW(y)], 0.008, tie, 30, 6);
  // Mittelnaht, Taschen, Knöpfe
  onCoat(vBot, 0.52, () => [-0.005, 0.005], 0.003, seam, 10, 1);
  onCoat(1.13, 1.03, () => [-0.27, -0.13], 0.004, seam, 4, 4);
  onCoat(1.13, 1.12, () => [-0.27, -0.13], 0.007, lapel, 1, 4);
  [[-0.32, -0.15], [0.15, 0.32]].forEach((sp) => { onCoat(0.76, 0.63, () => sp, 0.004, seam, 4, 4); onCoat(0.76, 0.75, () => sp, 0.007, lapel, 1, 4); });
  [0.9, 0.76, 0.62].forEach((y) => { const r = rAt(y); add(new THREE.Mesh(sphere(0.022, 16), chrome), P, [0.035, y, Math.sqrt(r * r - 0.035 * 0.035) + 0.008], null, [1, 1, 0.5]); });
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.12, 12), phys({ color: '#2f8cff', clearcoat: 1, roughness: 0.2 })), P, [-0.17, 1.15, Math.sqrt(rAt(1.15) ** 2 - 0.17 ** 2) + 0.012]);
  // Schultern (verbinden Arme sauber mit dem Kittel)
  [-1, 1].forEach((s) => add(new THREE.Mesh(sphere(0.115, 32), coat), P, [0.33 * s, 1.3, 0]));
  // Arme (beide hängen in Grundhaltung entlang -y, Pose dreht die Schultergelenke)
  const pz = POSES[pose] || POSES.point;
  const arm = (s) => {
    const g = new THREE.Group(); g.position.set(0.35 * s, 1.3, 0); P.add(g);
    add(new THREE.Mesh(capsule(0.095, 0.5), coat), g, [0, -0.3, 0]);
    add(new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 10, 32), lapel), g, [0, -0.56, 0], [Math.PI / 2, 0, 0]);
    add(new THREE.Mesh(sphere(0.085), skin), g, [0, -0.64, 0.0]);
    return g;
  };
  const la = arm(-1), ra = arm(1);
  la.rotation.set(...pz.la); ra.rotation.set(...pz.ra); P.userData.la = la; P.userData.ra = ra;
  if (pz.finger) add(new THREE.Mesh(capsule(0.026, 0.08), skin), ra, [0, -0.74, 0.0]);
  if (pz.tool) { // Schraubenschlüssel in der rechten Hand
    const w = new THREE.Group(); w.position.set(0, -0.66, 0.05); w.rotation.set(1.3, 0, 0.3); ra.add(w);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.3, 0.015), chrome), w, [0, -0.12, 0]);
    add(new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.015, 8, 24, Math.PI * 1.5), chrome), w, [0, -0.29, 0], [0, 0, -Math.PI * 0.25]);
  }
  if (pz.holdL) { // linke Hand hält eine Mappe / Tablet
    add(new THREE.Mesh(rbox(0.26, 0.34, 0.02, 0.01), phys({ color: '#2aa8e8', roughness: 0.2, clearcoat: 1 })), la, [0.02, -0.7, 0.1], [0.3, 0, 0]);
  }
  // Hals + Kopf
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.14, 24), skin), P, [0, 1.46, 0]);
  const head = new THREE.Group(); head.position.set(0, 1.86, 0); P.add(head);
  add(new THREE.Mesh(sphere(0.4, 64), skin), head, [0, 0, 0], null, [1, 0.97, 0.95]);
  [-1, 1].forEach((s) => add(new THREE.Mesh(sphere(0.08), skin), head, [0.39 * s, -0.03, 0], null, [0.6, 1, 0.8]));
  add(new THREE.Mesh(sphere(0.085), nose), head, [0, -0.07, 0.39]);
  [-1, 1].forEach((s) => {
    add(new THREE.Mesh(sphere(0.078), eyeW), head, [0.14 * s, 0.07, 0.32]);
    add(new THREE.Mesh(sphere(0.042), pupil), head, [0.14 * s + 0.01, 0.07, 0.385]);
    add(new THREE.Mesh(sphere(0.013, 12), eyeW), head, [0.14 * s + 0.025, 0.09, 0.425]);
    add(new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 12, 48), chrome), head, [0.15 * s, 0.07, 0.405]);
    add(new THREE.Mesh(new THREE.CircleGeometry(0.105, 32), lens), head, [0.15 * s, 0.07, 0.408], null, null, false);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.36, 8), chrome), head, [0.255 * s, 0.07, 0.24], [Math.PI / 2, 0, 0]);
    add(new THREE.Mesh(capsule(0.04, 0.12), hair), head, [0.15 * s, 0.22, 0.34], [0, 0, Math.PI / 2 + pz.brow * s]);
    add(new THREE.Mesh(sphere(1, 40), hair), head, [0.12 * s, -0.18, 0.35], [0, -0.25 * s, 0.32 * s], [0.17, 0.075, 0.09]);
    add(new THREE.Mesh(sphere(1, 32), hair), head, [0.26 * s, -0.12, 0.3], [0, -0.5 * s, 0.9 * s], [0.07, 0.045, 0.05]);
    add(new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.022, 12, 32, Math.PI * 1.3), hair), head, [0.3 * s, -0.06, 0.27], [0, -0.6 * s, s > 0 ? -1.2 : 4.35]);
  });
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.08, 8), chrome), head, [0, 0.08, 0.41], [0, 0, Math.PI / 2]);
  [[0.36, 0.05, -0.05, 0.12], [0.33, 0.13, -0.17, 0.11], [0.34, -0.06, -0.14, 0.12], [0.26, 0.09, -0.29, 0.12], [0.24, -0.04, -0.31, 0.12], [0.12, 0.05, -0.37, 0.12], [0.0, -0.02, -0.39, 0.12], [0.37, 0.18, 0.04, 0.08]]
    .forEach(([x, y, z, r]) => [-1, 1].forEach((s) => add(new THREE.Mesh(sphere(r, 32), hair), head, [x * s, y, z])));
  add(new THREE.Mesh(sphere(0.07, 24), hair), head, [0.06, 0.4, -0.02]);
  add(new THREE.Mesh(sphere(0.055, 24), hair), head, [-0.03, 0.42, 0.03]);
  head.rotation.set(...pz.head); P.userData.head = head; P.userData.pose = pz;
  return P;
}

// ---------- Das Luftschiff CL160 (1 Einheit = 100 m, Länge 2,6) ----------
export function makeAirship({ cargo = true, scale = 1, cable = 0.32 } = {}) {
  const G = new THREE.Group();
  const L = 2.6, R = 0.325;
  const hullTex = canvasTex(2048, 256, (g, w, h) => {
    g.fillStyle = '#f4f8fb'; g.fillRect(0, 0, w, h);
    const band = (u0, u1, c) => { g.fillStyle = c; g.fillRect(u0 * w, 0, (u1 - u0) * w, h); };
    band(0.69, 0.715, '#4fd02e'); band(0.72, 0.735, '#1f8fe0'); band(0.19, 0.215, '#4fd02e'); band(0.22, 0.235, '#1f8fe0');
    // leichte Paneel-Nähte entlang der Hülle
    g.strokeStyle = 'rgba(150,175,195,0.35)'; g.lineWidth = 2; for (let u = 0; u < w; u += 64) { g.beginPath(); g.moveTo(u, 0); g.lineTo(u, h); g.stroke(); }
    for (let v = 0; v < h; v += 32) { g.beginPath(); g.moveTo(0, v); g.lineTo(w, v); g.stroke(); }
  });
  const pts = [];
  const shape = (t) => Math.pow(t, 0.42) * Math.pow(1 - t, 0.62); let mx = 0; for (let i = 0; i <= 200; i++) mx = Math.max(mx, shape(i / 200));
  for (let i = 0; i <= 64; i++) { const t = i / 64; const r = R * shape(t) / mx; pts.push(new THREE.Vector2(Math.max(r, 0.0001), t * L - L / 2)); }
  const hullMat = phys({ color: '#ffffff', map: hullTex, roughness: 0.22, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 0.3 });
  const hull = add(new THREE.Mesh(new THREE.LatheGeometry(pts, 96), hullMat), G, [0, 0, 0], [0, 0, -Math.PI / 2]);
  hull.rotation.x = 0.0;
  // Schriftzug
  const label = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, w, h);
    g.font = 'bold 170px "Nunito","Open Sans","Fira Sans",sans-serif'; g.fillStyle = '#1a6fc0'; g.textAlign = 'center'; g.fillText('CL160', w / 2, 190); });
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.155), new THREE.MeshPhysicalMaterial({ map: label, transparent: true, roughness: 0.3, clearcoat: 1, depthWrite: false }));
  lbl.position.set(0.25, 0.05, R * 1.0 + 0.002); G.add(lbl);
  // Kiel (trägt Fracht, Antrieb, Leitwerk)
  const keelMat = phys({ color: '#dfe7ee', roughness: 0.35, metalness: 0.5, clearcoat: 0.5 });
  add(new THREE.Mesh(rbox(1.8, 0.06, 0.09, 0.025), keelMat), G, [-0.05, -R * 0.97, 0]);
  // Cockpit-Gondel
  add(new THREE.Mesh(capsule(0.045, 0.16), white), G, [0.78, -R * 0.93, 0], [0, 0, Math.PI / 2]);
  add(new THREE.Mesh(capsule(0.047, 0.07), phys({ color: '#0c3a5c', roughness: 0.05, metalness: 0.3, clearcoat: 1 })), G, [0.84, -R * 0.92, 0], [0, 0, Math.PI / 2], [1, 1, 0.98]);
  // Leitwerk: vier Flossen im Kreuz
  const finShape = new THREE.Shape(); finShape.moveTo(0, 0); finShape.lineTo(0.42, 0); finShape.lineTo(0.36, 0.2); finShape.lineTo(0.1, 0.22); finShape.lineTo(0, 0.05);
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3 }); finGeo.translate(-0.42, 0.05, -0.006);
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Group(); f.position.set(-L / 2 + 0.52, 0, 0); f.rotation.x = Math.PI / 4 + i * Math.PI / 2; G.add(f);
    add(new THREE.Mesh(finGeo, hullMat), f, [0, 0.04, 0]);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.016), aeroGreen), f, [-0.37, 0.24, 0]);
  }
  // Antriebe mit Propellern am Kiel
  const propMat = phys({ color: '#d7e2ea', metalness: 0.8, roughness: 0.2 }); G.userData.props = [];
  [[0.45, 1], [0.45, -1], [-0.5, 1], [-0.5, -1]].forEach(([x, s]) => {
    const e = new THREE.Group(); e.position.set(x, -R * 0.9, 0.13 * s); G.add(e);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.09, 8), keelMat), e, [0, 0, -0.06 * s], [Math.PI / 2, 0, 0]);
    add(new THREE.Mesh(capsule(0.022, 0.06), white), e, [0, 0, 0], [0, 0, Math.PI / 2]);
    add(new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.007, 10, 40), aqua), e, [0.05, 0, 0], [0, Math.PI / 2, 0]);
    const rot = new THREE.Group(); rot.position.set(0.055, 0, 0); e.add(rot); G.userData.props.push(rot);
    for (let b = 0; b < 3; b++) add(new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.07, 0.012), propMat), rot, [0, 0, 0], [b * Math.PI * 2 / 3, 0, 0.0]);
  });
  // Lastrahmen + Seile + Fracht (Turbinengehäuse)
  if (cargo) {
    add(new THREE.Mesh(rbox(0.55, 0.035, 0.12, 0.012), chrome), G, [0.0, -R * 1.07, 0]);
    const cl = cable; const cables = [];
    [[-0.22, -0.045], [-0.22, 0.045], [0.22, -0.045], [0.22, 0.045]].forEach(([x, z]) => cables.push(add(new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, cl, 6), chrome), G, [x * 0.9, -R * 1.07 - cl / 2, z], null, null, false)));
    const c = new THREE.Group(); c.position.set(0, -R * 1.07 - cl - 0.05, 0); G.add(c);
    G.userData.cargo = c;
    G.userData.setCable = (len) => { cables.forEach((m) => { m.scale.y = len / cl; m.position.y = -R * 1.07 - len / 2; }); if (c.parent === G) c.position.y = -R * 1.07 - len - 0.05; };
    add(new THREE.Mesh(capsule(0.05, 0.42), white), c, [0, 0, 0], [0, 0, Math.PI / 2]);
    add(new THREE.Mesh(new THREE.TorusGeometry(0.051, 0.008, 10, 40), aeroGreen), c, [0.12, 0, 0], [0, Math.PI / 2, 0]);
    add(new THREE.Mesh(new THREE.TorusGeometry(0.051, 0.008, 10, 40), aeroGreen), c, [-0.12, 0, 0], [0, Math.PI / 2, 0]);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.05, 32), aqua), c, [0.27, 0, 0], [0, 0, Math.PI / 2]);
    add(new THREE.Mesh(rbox(0.38, 0.02, 0.09, 0.008), chrome), c, [0, 0.055, 0]);
  }
  G.scale.setScalar(scale);
  return G;
}

// ---------- Kontaktschatten ----------
let blobTex;
export function blob(scene, x, z, sx, sz, rotY = 0, op = 1, y = 0.004) {
  blobTex ||= canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: op, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -24 }));
  m.rotation.set(-Math.PI / 2, 0, rotY); m.position.set(x, y, z); m.scale.set(sx, sz, 1); scene.add(m); return m;
}

// ---------- Aero-Landschaftsbild als Hintergrund ----------
export async function backdrop(scene, { url = './backdrop.jpg', width = 40, x = 0, y = 0, z = -40, bright = 1.35, sat = 1 } = {}) {
  const t = await new THREE.TextureLoader().loadAsync(url); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8;
  const h = width * t.image.height / t.image.width;
  const mat = new THREE.ShaderMaterial({ uniforms: { map: { value: t }, bright: { value: bright }, sat: { value: sat } }, depthWrite: true,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D map; uniform float bright; uniform float sat; varying vec2 vUv;
      void main(){ vec3 c = pow(texture2D(map, vUv).rgb, vec3(2.2)); float l = dot(c, vec3(0.299,0.587,0.114)); c = mix(vec3(l), c, sat) * bright;
        gl_FragColor = vec4(c, 1.0); #include <colorspace_fragment> }` });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(width, h), mat); m.position.set(x, y, z); scene.add(m);
  return { mesh: m, h };
}

// ---------- Nachbearbeitung: Bloom, Tiefenunschärfe, Grading ----------
export function makeComposer(renderer, scene, camera, o = {}) {
  const { bloom = [0.22, 0.6, 1.25], focus = null, aperture = 0.0006, maxblur = 0.005,
    sat = 1.12, contrast = 1.12, cool = [-0.015, 0.0, 0.03], warm = [0.025, 0.01, -0.02], vignette = 0.35, desat = 0 } = o;
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  if (focus) composer.addPass(new BokehPass(scene, camera, { focus, aperture, maxblur }));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), ...bloom));
  composer.addPass(new OutputPass());
  composer.addPass(new ShaderPass({
    uniforms: { tDiffuse: { value: null }, sat: { value: sat }, contrast: { value: contrast }, cool: { value: new THREE.Vector3(...cool) }, warm: { value: new THREE.Vector3(...warm) }, vig: { value: vignette }, desat: { value: desat } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float sat; uniform float contrast; uniform vec3 cool; uniform vec3 warm; uniform float vig; uniform float desat; varying vec2 vUv;
      void main(){ vec4 c = texture2D(tDiffuse, vUv);
        float l = dot(c.rgb, vec3(0.299,0.587,0.114));
        c.rgb = mix(vec3(l), c.rgb, sat * (1.0 - desat));
        c.rgb = (c.rgb - 0.5) * contrast + 0.5;
        c.rgb += mix(cool, warm, smoothstep(0.2, 0.9, l));
        vec2 d = vUv - 0.5; d.x *= 0.75; c.rgb *= 1.0 - smoothstep(0.35, 0.85, length(d)) * vig;
        gl_FragColor = c; }`,
  }));
  return composer;
}

// ---------- HTML-Beschriftungen (Aero-Pillen mit Linie zum 3D-Punkt) ----------
export function labels(camera, items) {
  const stage = document.getElementById('stage');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', W); svg.setAttribute('height', H); svg.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none';
  stage.appendChild(svg);
  const els = items.map(({ text, lx, ly }) => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); svg.appendChild(g);
    g.innerHTML = `<line stroke="white" stroke-width="5" stroke-linecap="round" opacity=".95"/><circle r="13" fill="#5fd13a" stroke="white" stroke-width="5"/>`;
    const d = document.createElement('div'); d.className = 'callout'; d.innerHTML = text; d.style.left = lx + 'px'; d.style.top = ly + 'px'; stage.appendChild(d);
    return { g, d, line: g.querySelector('line'), dot: g.querySelector('circle') };
  });
  const api = {
    update(show = true, t0 = 0) {
      items.forEach((it, i) => { const e = els[i]; const p = typeof it.p === 'function' ? it.p() : it.p;
        const v = new THREE.Vector3(...p).project(camera); const px = (v.x + 1) / 2 * W, py = (1 - v.y) / 2 * H;
        e.line.setAttribute('x1', px); e.line.setAttribute('y1', py); e.line.setAttribute('x2', it.lx); e.line.setAttribute('y2', it.ly);
        e.dot.setAttribute('cx', px); e.dot.setAttribute('cy', py);
        const k = Math.min(1, Math.max(0, (t0 - i * 0.25) / 0.25)); const vis = show ? k : 0;
        e.g.style.opacity = vis; e.d.style.opacity = vis; e.d.style.transform = `translate(-50%,-50%) scale(${0.6 + 0.4 * vis})`; });
    },
  };
  api.update(true, 99); return api;
}

// ---------- Seifenblasen: Fresnel-Rand mit Regenbogenschimmer, Mitte durchsichtig ----------
export const bubbleMaterial = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.FrontSide,
  vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); n = normalize(normalMatrix*normal); v = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
  fragmentShader: `varying vec3 n; varying vec3 v;
    void main(){ float f = 1.0 - max(dot(n, v), 0.0); float fr = pow(f, 2.2);
      vec3 irid = 0.5 + 0.5 * cos(6.2831 * (f * 1.6 + vec3(0.0, 0.33, 0.67)));
      vec3 col = mix(vec3(0.85,0.95,1.0), irid, 0.55);
      vec3 L = normalize(vec3(0.5, 0.7, 0.6)); float spec = pow(max(dot(reflect(-L, n), v), 0.0), 60.0);
      float spec2 = pow(max(dot(reflect(-normalize(vec3(-0.6,-0.3,0.5)), n), v), 0.0), 25.0) * 0.4;
      gl_FragColor = vec4(col * (0.6 + fr) + vec3(spec * 2.5 + spec2), clamp(fr * 0.85 + 0.04 + spec + spec2, 0.0, 1.0)); }` });

// ---------- Schnitt-Steuerung: alle 1,5 s harter Schnitt auf die nächste Einstellung ----------
// cams: Liste von { len: Anzahl 1,5-s-Takte (Standard 1), f: (u, t) => ({ pos, at, fov }) }, u läuft 0..1 über die Einstellung
export function cutter(camera, cams, segStart, slot = 1.5) {
  const seq = []; cams.forEach((c, i) => seq.push({ ...c, len: c.len || 1, i }));
  const total = seq.reduce((a, c) => a + c.len, 0);
  return (t) => {
    let k = Math.floor(Math.max(0, t - segStart) / slot); const loop = Math.floor(k / total); k = k % total;
    let acc = 0; let c = seq[0];
    for (const x of seq) { if (k < acc + x.len) { c = x; break; } acc += x.len; }
    const u = (Math.max(0, t - segStart) - (loop * total + acc) * slot) / (c.len * slot);
    const v = c.f(Math.min(Math.max(u, 0), 1), t);
    camera.position.copy(v.pos); camera.fov = v.fov || 40; camera.updateProjectionMatrix(); camera.lookAt(v.at);
    return c.i;
  };
}
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const lerpV = (a, b, u) => a.clone().lerp(b, u);
export const ease = (u) => u * u * (3 - 2 * u);
