// Folge 2 – Transrapid München. Außenwelt (1 Einheit = 100 m): Hbf im Glas, Trasse über Felder, S-Bahn, Autobahn, Flughafen; Nebel-Teststrecke; Shanghai
import { THREE, W, H, SHOT, SEGNAME, V, lerpV, ease, initRenderer, phys, add, sphere, capsule, rbox, rnd, canvasTex, white, chrome, aqua, aeroGreen, bubbleMaterial,
  makeProfessor, makeComposer, blob, labels } from './lib.js';
import { skyAndHorizon, ground, concreteTex, road, forest, forestMask, windTurbine, car, layer, grassTufts, cityGround, scatterTrees } from './world.js';

const renderer = initRenderer();
renderer.toneMappingExposure = SHOT === 'nebel' ? 0.8 : 0.9;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#0a4aa8');
const ANIM = [];
const VIDEO = new URLSearchParams(location.search).has('video');
const camera = new THREE.PerspectiveCamera(40, W / H, 0.006, 1700);
const TL = await (await fetch('./timeline.json')).json();
const RAW = TL.raw;
const wt = (w, n = 1) => { let k = 0; for (const x of RAW) if (x.w === w && ++k === n) return x.t; return 0; };
const SEG = window.__seg || TL.segments[0];
const sm = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const M = 0.01; // Meter -> Welteinheit

// ---------- Materialien ----------
const concrete = phys({ color: '#e4e8ea', roughness: 0.75 });
const beamMat = phys({ color: '#eef2f4', roughness: 0.55, clearcoat: 0.3 });
const darkGlass = phys({ color: '#0d3557', roughness: 0.04, metalness: 0.4, clearcoat: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
const skirtMat = phys({ color: '#9fd8f2', roughness: 0.2, clearcoat: 1 });
const statorGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color('#7ff0ff').multiplyScalar(1.6) });
const magnetGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color('#6dffb0').multiplyScalar(1.8) });
const roofGlass = phys({ color: '#bfe8ff', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.4 });
const wallGlass = phys({ color: '#9fd6f2', roughness: 0.04, metalness: 0.2, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.5 });

// ---------- Fahrweg (Meter, Ursprung = Trägeroberkante) ----------
const GH = 9; // Trägeroberkante über Grund in m
function guideway(x0, x1, gh = GH) {
  const g = new THREE.Group(); const L = x1 - x0, cx = (x0 + x1) / 2;
  add(new THREE.Mesh(new THREE.BoxGeometry(L, 0.5, 2.8), beamMat), g, [cx, gh - 0.25, 0]);              // Obergurt
  add(new THREE.Mesh(new THREE.BoxGeometry(L, 2.0, 1.5), beamMat), g, [cx, gh - 1.5, 0]);               // Hohlkasten
  add(new THREE.Mesh(new THREE.BoxGeometry(L, 0.08, 0.32), statorGlow), g, [cx, gh - 0.54, 1.22], null, null, false);  // Statorpakete unter dem Gurt
  add(new THREE.Mesh(new THREE.BoxGeometry(L, 0.08, 0.32), statorGlow), g, [cx, gh - 0.54, -1.22], null, null, false);
  add(new THREE.Mesh(new THREE.BoxGeometry(L, 0.06, 0.06), aeroGreen), g, [cx, gh - 0.02, 1.43], null, null, false);   // Seitenschiene grün
  add(new THREE.Mesh(new THREE.BoxGeometry(L, 0.06, 0.06), aeroGreen), g, [cx, gh - 0.02, -1.43], null, null, false);
  for (let x = x0 + 12; x < x1; x += 31) { // Stützen
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.0, gh - 2.5, 20), concrete), g, [x, (gh - 2.5) / 2, 0]);
    add(new THREE.Mesh(rbox(2.0, 0.6, 2.2, 0.2), concrete), g, [x, gh - 2.7, 0]);
  }
  g.scale.setScalar(M); scene.add(g); return g;
}

// ---------- Der Transrapid (Meter, y=0 = Trägeroberkante) ----------
const glassMode = false;
function makeTrain() {
  const T = new THREE.Group();
  const bodyMat = glassMode ? phys({ color: '#eaf7ff', roughness: 0.05, transparent: true, opacity: 0.22, depthWrite: false, envMapIntensity: 1.5 })
                            : phys({ color: '#ffffff', roughness: 0.18, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.06 });
  const secs = []; const SL = 24.8, GAP = 0.7;
  const label = canvasTex(1024, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = 'bold 92px "Nunito","Open Sans","Fira Sans",sans-serif'; g.fillStyle = '#1a6fc0'; g.textAlign = 'center'; g.fillText('TRANSRAPID', w / 2, 100); });
  const lblMat = new THREE.MeshBasicMaterial({ map: label, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -16 });
  for (let i = 0; i < 3; i++) {
    const s = new THREE.Group(); s.position.x = (i - 1) * (SL + GAP); T.add(s); secs.push(s);
    add(new THREE.Mesh(rbox(SL, 2.85, 3.7, 0.75), bodyMat), s, [0, 1.6, 0], null, null, !glassMode);
    if (!glassMode) {
      add(new THREE.Mesh(new THREE.BoxGeometry(SL - 2.4, 0.85, 3.76), darkGlass), s, [0, 2.15, 0]);          // Fensterband
      add(new THREE.Mesh(new THREE.BoxGeometry(SL - 1.6, 0.16, 3.8), aeroGreen), s, [0, 1.32, 0]);          // grüner Streifen
      [-1, 1].forEach((z) => { const l = add(new THREE.Mesh(new THREE.PlaneGeometry(8, 1), lblMat), s, [i === 1 ? 0 : 4 * (i - 1), 0.85, 1.88 * z], [0, z > 0 ? 0 : Math.PI, 0], null, false); });
      for (let d = -1; d <= 1; d += 2) [-1, 1].forEach((z) => add(new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.0, 3.84), phys({ color: '#dfeaf2', roughness: 0.2, clearcoat: 1, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12 })), s, [d * 7, 1.45, 0]));  // Türen
    }
    // Schürze links/rechts mit Haken unter den Gurt
    [-1, 1].forEach((z) => {
      add(new THREE.Mesh(new THREE.BoxGeometry(SL - 0.8, 1.45, 0.3), skirtMat), s, [0, -0.3, 1.7 * z]);
      add(new THREE.Mesh(new THREE.BoxGeometry(SL - 0.8, 0.42, 0.75), skirtMat), s, [0, -0.84, 1.5 * z]);
      add(new THREE.Mesh(new THREE.BoxGeometry(SL - 1.2, 0.06, 0.5), magnetGlow), s, [0, -0.6, 1.4 * z], null, null, false);   // Tragmagnete (Oberseite Haken)
      if (glassMode) for (let k = -11; k <= 11; k += 1.5) add(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.3, 0.55), magnetGlow), s, [k, -0.78, 1.5 * z], null, null, false);
    });
    if (glassMode) { // Sitze im gläsernen Zug
      for (let k = -10; k <= 10; k += 1.6) [-1, 1].forEach((z) => add(new THREE.Mesh(rbox(0.6, 0.9, 1.0, 0.15), phys({ color: '#2aa8e8', roughness: 0.3, clearcoat: 1 })), s, [k, 0.85, 0.85 * z]));
      add(new THREE.Mesh(new THREE.BoxGeometry(SL - 0.4, 0.12, 3.5), phys({ color: '#f4f8fb', roughness: 0.4 })), s, [0, 0.36, 0]);
    }
  }
  // Nasen vorne + hinten
  [-1, 1].forEach((d) => {
    const nx = d * (SL + GAP + SL / 2);
    add(new THREE.Mesh(sphere(1, 64), bodyMat), T, [nx, 1.6, 0], null, [6.2, 1.43, 1.85], !glassMode);
    if (!glassMode) add(new THREE.Mesh(sphere(1, 48), darkGlass), T, [nx + d * 2.6, 2.05, 0], null, [3.0, 0.78, 1.52]);
    add(new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.45, 0.3), skirtMat), T, [nx - d * 1.2, -0.3, 1.7]);
    add(new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.45, 0.3), skirtMat), T, [nx - d * 1.2, -0.3, -1.7]);
    if (!glassMode) [-1, 1].forEach((z) => add(new THREE.Mesh(sphere(0.18, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fffbe8').multiplyScalar(d > 0 ? 3 : 0.6) })), T, [nx + d * 5.6, 1.2, 0.9 * z], null, null, false));
  });
  T.userData.len = 3 * SL + 2 * GAP + 2 * 6;
  T.scale.setScalar(M); scene.add(T); return T;
}

// ---------- Bahnhof aus Glas (Meter) ----------
function station(cx, len = 140, name = 'München Hbf', sub = 'Flughafen · 10 min') {
  const S = new THREE.Group(); S.position.x = cx * M;
  const PL = GH + 0.3; // Unterkante Belag (Platte 0.4 m darunter)
  // Unterbau: weiße Halle mit Glasband (Verteilerebene)
  const winTex = canvasTex(1024, 128, (g, w, h) => { g.fillStyle = '#f6f9fb'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 30, 0, 96); gr.addColorStop(0, '#6cc4f0'); gr.addColorStop(1, '#1a6fb0');
    g.fillStyle = gr; g.fillRect(0, 30, w, 66); g.fillStyle = '#e4ecf2'; for (let x = 0; x < w; x += 28) g.fillRect(x, 30, 3, 66); g.fillStyle = '#5fd13a'; g.fillRect(0, 108, w, 8); });
  winTex.wrapS = THREE.RepeatWrapping; winTex.repeat.set(len / 30, 1);
  const baseM = phys({ map: winTex, roughness: 0.35, clearcoat: 0.6 });
  [-1, 1].forEach((z) => add(new THREE.Mesh(new THREE.BoxGeometry(len, PL - 0.4, 9.5), [baseM, baseM, white, white, baseM, baseM]), S, [0, (PL - 0.4) / 2, z * 8.35]));
  // Bahnsteige (Belag + Blindenleitstreifen)
  const tile = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#eef1f2'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(150,160,170,0.5)'; g.lineWidth = 2; for (let k = 0; k <= w; k += 64) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, h); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(w, k); g.stroke(); } });
  tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(len / 4, 2.5);
  [-1, 1].forEach((z) => {
    add(new THREE.Mesh(new THREE.BoxGeometry(len, 0.7, 11.0), [concrete, concrete, phys({ map: tile, roughness: 0.35, clearcoat: 0.4 }), concrete, concrete, concrete]), S, [0, PL - 0.05, z * 7.6]);
    add(new THREE.Mesh(new THREE.BoxGeometry(len, 0.02, 0.4), phys({ color: '#ffffff', roughness: 0.4 })), S, [0, PL + 0.31, z * 2.75]);
    add(new THREE.Mesh(new THREE.BoxGeometry(len, 0.03, 0.18), aeroGreen), S, [0, PL + 0.31, z * 2.3]);
    // Bahnsteigtüren aus Glas (Aero-Rahmen)
  });
  // Glasdach: Tonnengewölbe mit weißen Rippen
  const R = 15, top = PL + 0.3;
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(R, R, len, 64, 1, true, 0, Math.PI), roofGlass); roof.geometry.rotateZ(Math.PI / 2); roof.position.set(0, top, 0); roof.renderOrder = 2; S.add(roof);
  for (let x = -len / 2; x <= len / 2 + 0.1; x += 10) add(new THREE.Mesh(new THREE.TorusGeometry(R, 0.22, 8, 48, Math.PI), white), S, [x, top, 0], [0, Math.PI / 2, 0]);
  for (let a = 0.15; a < Math.PI; a += Math.PI / 9) add(new THREE.Mesh(new THREE.BoxGeometry(len, 0.18, 0.18), white), S, [0, top + Math.sin(a) * R, Math.cos(a) * R], null, null, false);
  // Seitenwände aus Glas
  [-1, 1].forEach((z) => { const w = add(new THREE.Mesh(new THREE.PlaneGeometry(len, 0.01 + 0.0), wallGlass), S, [0, top, z * R], null, null, false); w.visible = false; });
  // Schild + Anzeige
  const sign = canvasTex(1024, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#e9fbff'); gr.addColorStop(0.5, '#8fdcff'); gr.addColorStop(0.52, '#3aa6e8'); gr.addColorStop(1, '#7fd2ff');
    g.fillStyle = gr; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 60); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.stroke();
    g.fillStyle = '#ffffff'; g.font = 'bold 110px "Nunito","Open Sans","Fira Sans",sans-serif'; g.textAlign = 'center'; g.shadowColor = 'rgba(0,50,110,0.6)'; g.shadowBlur = 10; g.fillText(name, w / 2, 140);
    g.font = 'bold 56px "Nunito","Open Sans","Fira Sans",sans-serif'; g.fillText(sub, w / 2, 215); });
  [-1, 1].forEach((z) => {
    const sg = new THREE.Group(); sg.position.set(-len * 0.18, PL + 6.5, z * 5.5); S.add(sg);
    add(new THREE.Mesh(new THREE.PlaneGeometry(8, 2), new THREE.MeshBasicMaterial({ map: sign, transparent: true, toneMapped: false })), sg, [0, 0, 0.01 * z], [0, z > 0 ? Math.PI : 0, 0], null, false);
    add(new THREE.Mesh(new THREE.BoxGeometry(8.2, 2.1, 0.12), white), sg, [0, 0, -0.06 * z]);
    [-3, 3].forEach((x) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 6, 6), chrome), sg, [x, 4, 0], null, null, false));
  });
  // Bahnhofsuhren
  const clock = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#1a6fc0'; g.lineWidth = 10; g.stroke();
    g.fillStyle = '#1d2f40'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillRect(128 + Math.sin(a) * 96 - 4, 128 - Math.cos(a) * 96 - 10, 8, 20); }
    g.strokeStyle = '#1d2f40'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 50); g.stroke(); g.lineWidth = 14; g.beginPath(); g.moveTo(128, 128); g.lineTo(188, 128); g.stroke();
    g.fillStyle = '#5fd13a'; g.beginPath(); g.arc(128, 128, 12, 0, 7); g.fill(); });
  [-1, 1].forEach((z) => { const c = add(new THREE.Mesh(new THREE.CircleGeometry(1.1, 48), new THREE.MeshBasicMaterial({ map: clock })), S, [len * 0.18, PL + 5.2, z * 5.0 - z * 0.08], [0, z > 0 ? Math.PI : 0, 0], null, false);
    add(new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.12, 12, 48), chrome), S, [len * 0.18, PL + 5.2, z * 5.0], [0, 0, 0]); add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 6.5, 6), chrome), S, [len * 0.18, PL + 9.4, z * 5.0]); });
  // Pflanzen-Kübel + Bänke
  for (let i = 0; i < 6; i++) [-1, 1].forEach((z) => { const x = -len / 2 + 15 + i * (len - 30) / 5; const p = new THREE.Group(); p.position.set(x, PL + 0.3, z * 10.5); S.add(p);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.7, 1.0, 24), white), p, [0, 0.5, 0]); add(new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.06, 8, 32), aeroGreen), p, [0, 0.85, 0], [Math.PI / 2, 0, 0]);
    for (let k = 0; k < 5; k++) add(new THREE.Mesh(sphere(0.55 + rnd() * 0.3, 20), phys({ color: '#4fbf2a', roughness: 0.4, clearcoat: 0.5, sheen: 0.5 })), p, [(rnd() - 0.5) * 0.8, 1.5 + rnd() * 0.9, (rnd() - 0.5) * 0.8]); });
  S.userData.PL = PL + 0.3;
  S.scale.setScalar(M); scene.add(S); return S;
}

// ---------- Mii-Fahrgäste (Meter) ----------
const shirtCols = ['#2f8cff', '#ff8a1f', '#ffcf2a', '#ff5a7a', '#2ae0c0', '#b07aff', '#ffffff', '#1d2f40'];
// Glasmensch (Ians Frutiger-Aero-Charakter, FBX) – eingefärbt, glänzend, halbtransparent
const { FBXLoader } = await import('three/addons/loaders/FBXLoader.js');
const GLAS = await (async () => { const o = await new FBXLoader().loadAsync('./assets/glasmensch.fbx'); o.updateMatrixWorld(true); const geos = [];
  o.traverse((c) => { if (c.isMesh) { const g = c.geometry.clone(); g.applyMatrix4(c.matrixWorld); geos.push(g); } });
  const bb = new THREE.Box3(); geos.forEach((g) => { g.computeBoundingBox(); bb.union(g.boundingBox); });
  const ctr = bb.getCenter(new THREE.Vector3()), hgt = bb.max.y - bb.min.y; geos.forEach((g) => { g.translate(-ctr.x, -bb.min.y, -ctr.z); g.scale(1 / hgt, 1 / hgt, 1 / hgt); g.computeVertexNormals(); });
  return geos; })();
const glasCols = ['#3fb6ff', '#ff8a3a', '#ff5fa8', '#b07aff', '#ffd23a', '#2ae0c0', '#7fd0ff', '#ff6a6a'];
const glasMat = {};
function glassMat(col) { return glasMat[col] ||= new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.68,
  iridescence: 0.6, iridescenceIOR: 1.4, sheen: 0.5, sheenColor: new THREE.Color('#ffffff'), envMapIntensity: 1.7, depthWrite: false }); }
function person(i, h = 1.75, col) {
  const p = new THREE.Group(); const m = glassMat(col || glasCols[i % glasCols.length]);
  GLAS.forEach((g) => { const k = new THREE.Mesh(g, m); k.castShadow = true; k.renderOrder = 1; p.add(k); });
  p.scale.setScalar(h * (0.92 + ((i * 37) % 17) / 100) * M); scene.add(p); return p;
}

// ---------- Stadt / Gebäude ----------
function building(x, z, w, d, h, kind = 0) {
  const tex = canvasTex(256, 512, (g, W2, H2) => { g.fillStyle = kind % 2 ? '#f3f7fa' : '#dff0fa'; g.fillRect(0, 0, W2, H2);
    for (let y = 16; y < H2; y += 36) for (let xx = 10; xx < W2; xx += 30) { const gr = g.createLinearGradient(0, y, 0, y + 22); gr.addColorStop(0, '#7fcbef'); gr.addColorStop(1, '#2a7fbf'); g.fillStyle = gr; g.fillRect(xx, y, 22, 22); } });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(Math.max(1, w / 0.12), Math.max(1, h / 0.25));
  const m = phys({ map: tex, roughness: 0.2, metalness: 0.2, clearcoat: 1 });
  const b = add(new THREE.Mesh(kind === 2 ? new THREE.CylinderGeometry(w / 2, w / 2, h, 32) : rbox(w, h, d, Math.min(w, d) * 0.12), m), scene, [x, h / 2, z]);
  add(new THREE.Mesh(kind === 2 ? new THREE.CylinderGeometry(w / 2 + 0.002, w / 2 + 0.002, 0.006, 32) : new THREE.BoxGeometry(w + 0.004, 0.006, d + 0.004), aeroGreen), scene, [x, h * 0.92, z], null, null, false);
  return b;
}
function frauenkirche(x, z, rot = 0) { // Backstein-Kirche mit zwei Türmen und grünen Kuppeln (Maßstab Meter)
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
  const brick = phys({ color: '#b5563a', roughness: 0.7 }); const dome = phys({ color: '#4fb88a', roughness: 0.3, metalness: 0.3, clearcoat: 1 });
  add(new THREE.Mesh(new THREE.BoxGeometry(70, 32, 36), brick), g, [10, 16, 0]);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 26, 22, 4, 1), phys({ color: '#8a4a36', roughness: 0.6 })), g, [10, 43, 0], [0, Math.PI / 4, 0], [1.9, 1, 1]);
  [-1, 1].forEach((s) => { add(new THREE.Mesh(new THREE.BoxGeometry(17, 82, 17), brick), g, [-32, 41, 10 * s]);
    add(new THREE.Mesh(new THREE.CylinderGeometry(7.5, 8.5, 10, 8), brick), g, [-32, 87, 10 * s]);
    add(new THREE.Mesh(sphere(8.5, 32), dome), g, [-32, 94, 10 * s], null, [1, 1.35, 1]); add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 8, 6), chrome), g, [-32, 108, 10 * s]); });
  g.scale.setScalar(M); scene.add(g); return g;
}
function plane(x, y, z, rot = 0, pitch = 0) { // Verkehrsflugzeug (Meter)
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(0, rot, pitch, 'YXZ');
  const body = phys({ color: '#ffffff', roughness: 0.2, metalness: 0.2, clearcoat: 1 });
  add(new THREE.Mesh(capsule(2.0, 32), body), g, [0, 0, 0], [0, 0, Math.PI / 2]);
  add(new THREE.Mesh(new THREE.BoxGeometry(9, 0.4, 34), body), g, [1, -0.8, 0]);
  add(new THREE.Mesh(new THREE.BoxGeometry(5, 0.3, 12), body), g, [-16, 0.8, 0]);
  add(new THREE.Mesh(new THREE.BoxGeometry(6, 7, 0.4), aqua), g, [-16, 4, 0]);
  [-6, 6].forEach((zz) => add(new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.0, 3.5, 20), chrome), g, [3, -1.8, zz], [0, 0, Math.PI / 2]));
  add(new THREE.Mesh(new THREE.BoxGeometry(30, 0.5, 4.06), aeroGreen), g, [0, -0.2, 0]);
  g.scale.setScalar(M); scene.add(g); return g;
}

// ---------- Schnittmodell: Fahrweg + Zugquerschnitt (Meter), Schnittfläche zeigt nach +x ----------
function slice(xw, depth = 1.4) {
  const G = new THREE.Group(); G.position.set(xw, GHw, 0); G.scale.setScalar(M); scene.add(G);
  const ext = (pts, holes, capM, sideM, parent = G) => { const sh = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b)));
    (holes || []).forEach((h) => sh.holes.push(new THREE.Path(h.map(([a, b]) => new THREE.Vector2(a, b)))));
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 16 }); g.rotateY(-Math.PI / 2); const m = new THREE.Mesh(g, [capM, sideM]); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const rect = (z0, z1, y0, y1) => [[z0, y0], [z1, y0], [z1, y1], [z0, y1]];
  const cutC = phys({ color: '#d3dade', roughness: 0.6 });
  ext([[-1.4, 0], [1.4, 0], [1.4, -0.5], [0.75, -0.5], [0.75, -2.5], [-0.75, -2.5], [-0.75, -0.5], [-1.4, -0.5]], [rect(-0.45, 0.45, -0.75, -2.25)], cutC, beamMat);
  [-1, 1].forEach((z) => ext(rect(z * 1.06, z * 1.38, -0.58, -0.5), null, statorGlow, statorGlow));
  const T = new THREE.Group(); G.add(T);
  const cutT = phys({ color: '#bfe6fb', roughness: 0.25, clearcoat: 1 });
  const rr = (z0, z1, y0, y1, r) => { const p = []; const c = [[z1 - r, y1 - r, 0], [z0 + r, y1 - r, Math.PI / 2], [z0 + r, y0 + r, Math.PI], [z1 - r, y0 + r, Math.PI * 1.5]];
    c.forEach(([cz, cy, a0]) => { for (let i = 0; i <= 8; i++) { const a = a0 + i / 8 * Math.PI / 2; p.push([cz + Math.cos(a) * r, cy + Math.sin(a) * r]); } }); return p; };
  ext(rr(-1.85, 1.85, 0.175, 3.025, 0.75), [rr(-1.68, 1.68, 0.33, 2.86, 0.6).reverse()], cutT, phys({ color: '#ffffff', roughness: 0.18, clearcoat: 1 }), T);
  ext(rect(-1.68, 1.68, 0.33, 0.48), null, cutT, phys({ color: '#f4f8fb', roughness: 0.4 }), T);
  [-1, 1].forEach((z) => { ext(rect(z * 1.55, z * 1.85, -1.05, 0.4), null, cutT, skirtMat, T); ext(rect(z * 1.125, z * 1.875, -1.05, -0.63), null, cutT, skirtMat, T);
    ext(rect(z * 1.15, z * 1.65, -0.63, -0.56), null, magnetGlow, magnetGlow, T);
    [0.55, 1.05].forEach((zz) => { const seat = add(new THREE.Mesh(rbox(0.45, 0.9, 0.42, 0.1), phys({ color: '#2aa8e8', roughness: 0.3, clearcoat: 1 })), T, [-0.7, 0.95, z * zz]); }); });
  add(new THREE.Mesh(new THREE.BoxGeometry(depth, 0.5, 3.5), darkGlass), T, [-depth / 2 - 0.02, 2.2, 0]);
  return { G, T };
}

// ---------- Licht ----------
function sunLight(pos, color, int, size, target = [0, 0, 0]) {
  const s = new THREE.DirectionalLight(color, int); s.position.set(...pos); s.target.position.set(...target); s.castShadow = true; s.shadow.mapSize.set(4096, 4096);
  Object.assign(s.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.5, far: 60 }); s.shadow.bias = -0.0002; s.shadow.normalBias = 0.01;
  scene.add(s, s.target); return s;
}
function bubbles(n, box, rMin, rMax) {
  for (let i = 0; i < n; i++) { const b = new THREE.Mesh(sphere(rMin + rnd() * (rMax - rMin), 40), bubbleMaterial);
    b.position.set(box[0] + rnd() * (box[1] - box[0]), box[2] + rnd() * (box[3] - box[2]), box[4] + rnd() * (box[5] - box[4])); scene.add(b);
    const p0 = b.position.clone(), sp = (box[3] - box[2]) * (0.03 + rnd() * 0.05), ph = rnd() * 6; ANIM.push((t) => b.position.set(p0.x + Math.sin(t * 0.8 + ph) * (rMax * 2), p0.y + ((t * sp) % ((box[3] - box[2]) * 1.2)), p0.z)); }
}

// ---------- Kamera-Schnitte (wie cutter, aber mit near pro Einstellung) ----------
function cutter2(cams, segStart, slot = 1.5) {
  const seq = cams.map((c, i) => ({ ...c, len: c.len || 1, i })); const total = seq.reduce((a, c) => a + c.len, 0);
  return (t) => { let k = Math.floor(Math.max(0, t - segStart) / slot); const loop = Math.floor(k / total); k %= total; let acc = 0, c = seq[0];
    for (const x of seq) { if (k < acc + x.len) { c = x; break; } acc += x.len; }
    const u = Math.min(1, Math.max(0, (Math.max(0, t - segStart) - (loop * total + acc) * slot) / (c.len * slot))); const v = c.f(u, t);
    camera.position.copy(v.pos); camera.fov = v.fov || 40; camera.near = v.near || 0.006; camera.updateProjectionMatrix(); camera.lookAt(v.at); return c.i; };
}

let composerOpts = {}, CAMS = null, LABELS = null;
const GHw = GH * M;
// =====================================================================
if (SHOT === 'trasse' || SHOT === 'nebel') {
  const NEBEL = SHOT === 'nebel';
  skyAndHorizon(scene, renderer, { bright: NEBEL ? 0.85 : 1.15 });
  const STX = -0.5, AIRX = 26;
  const city = (x, z) => !NEBEL && x < 1.6 && x > -9;
  const nearLine = (x, z) => Math.abs(z) < 0.3 || Math.abs(z - 0.36) < 0.12 || Math.abs(z + 0.62) < 0.25;
  const airport = (x, z) => !NEBEL && x > 22 && x < 36 && z > -3 && z < 2.6;
  const fx = (x, z) => city(x, z) || nearLine(x, z) || airport(x, z);
  ground(scene, { forestFn: (x, z) => !fx(x, z) && forestMask(x, z, 0.5) });
  if (SEGNAME === 'trick') { guideway(-900, 798.3); guideway(862, 3300); } else guideway(NEBEL ? -1200 : -900, NEBEL ? 3200 : 3300);
  // S-Bahn-Gleis (Schotterband) + Autobahn
  const ballast = canvasTex(128, 1024, (g, w, h) => { g.fillStyle = '#9a958c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { const v = 110 + rnd() * 90; g.fillStyle = `rgba(${v},${v - 4},${v - 10},0.6)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
    g.fillStyle = '#6b4a30'; for (let y = 0; y < h; y += 16) g.fillRect(16, y, w - 32, 6); g.fillStyle = '#d6dde2'; g.fillRect(34, 0, 6, h); g.fillRect(w - 40, 0, 6, h); });
  ballast.wrapS = ballast.wrapT = THREE.RepeatWrapping; ballast.repeat.set(1, 45 / 0.06);
  add(new THREE.Mesh(new THREE.PlaneGeometry(0.06, 45), layer(phys({ map: ballast, roughness: 0.9 }), 1)), scene, [0.36, 0.0012, 0], [-Math.PI / 2, 0, -Math.PI / 2], null, false).position.set(13, 0.0012, 0.36);
  road(scene, -9, -0.62, 36, -0.62, 0.26, 0.0012, 1);
  const cars = []; for (let i = 0; i < 70; i++) { const dir = i % 2 ? 1 : -1; const c = car(scene, -6 + rnd() * 40, -0.62 + dir * 0.06, dir > 0 ? Math.PI / 2 : -Math.PI / 2, i); cars.push({ c, x0: c.position.x, v: dir * (0.3 + rnd() * 0.1) }); }
  ANIM.push((t) => cars.forEach(({ c, x0, v }) => { c.position.x = ((x0 + v * t + 6) % 40 + 40) % 40 - 6; }));
  forest(scene, { n: 34000, cx: 12, rMin: 0.3, rMax: 34, density: 0.5, exclude: fx });
  scatterTrees(scene, { n: 14000, cx: 10, rMin: 0.2, rMax: 30, exclude: (x, z) => fx(x, z) || (x > 0.8 && x < 4.6 && z > 0 && z < 0.62) });
  const wts = [[6, -4], [9, -6], [14, 3.5], [18, -5], [11, 5], [21, 4]].map(([x, z]) => windTurbine(scene, x, z, 1.0, rnd() * 0.6));
  ANIM.push((t) => wts.forEach((w, i) => (w.userData.hub.rotation.z = t * 0.9 + i)));
  // S-Bahn (rot/weiß, 3 Wagen)
  const sb = new THREE.Group(); scene.add(sb);
  for (let i = 0; i < 3; i++) { const w = new THREE.Group(); w.position.x = i * 23 * M; sb.add(w);
    add(new THREE.Mesh(rbox(22, 3.8, 3.0, 0.5), phys({ color: '#f6f8fa', roughness: 0.25, clearcoat: 1 })), w, [0, 2.3, 0]);
    add(new THREE.Mesh(new THREE.BoxGeometry(21.6, 0.9, 3.06), darkGlass), w, [0, 2.8, 0]); add(new THREE.Mesh(new THREE.BoxGeometry(21.8, 0.5, 3.04), phys({ color: '#e5332a', roughness: 0.3, clearcoat: 1 })), w, [0, 1.3, 0]);
    w.scale.setScalar(M); }
  if (NEBEL) { // Teststrecke Emsland 2006: abgestellter Werkstattwagen, Zug fährt auf, danach Gedenkort
    scene.fog = new THREE.Fog('#aab4bf', 1.0, 12);
    scene.children.filter((o) => o.isSprite || o.renderOrder <= -2).forEach((o) => (o.visible = false)); scene.background = new THREE.Color('#aeb8c3');
    sb.visible = false; cars.forEach(({ c }) => (c.visible = false));
    const XC = 1.9, PIL = 1.76; // Unfallstelle, Stütze mit Gedenkort
    // Versuchszentrum: weiße Halle mit Schild
    { const g = new THREE.Group(); g.position.set(0.2, 0, -0.75); scene.add(g);
      add(new THREE.Mesh(rbox(60, 12, 28, 1), phys({ color: '#f2f4f5', roughness: 0.4 })), g, [0, 6, 0]); add(new THREE.Mesh(new THREE.BoxGeometry(60.4, 1.2, 28.4), aeroGreen), g, [0, 10.5, 0]);
      add(new THREE.Mesh(new THREE.BoxGeometry(40, 3, 28.6), darkGlass), g, [0, 5, 0]);
      const sign = canvasTex(1024, 128, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a6fc0'; c.font = 'bold 64px "Nunito","Open Sans",sans-serif'; c.textAlign = 'center'; c.fillText('Transrapid Versuchsanlage Emsland', w / 2, 88); });
      add(new THREE.Mesh(new THREE.PlaneGeometry(40, 5), new THREE.MeshBasicMaterial({ map: sign })), g, [0, 15, 14.4], null, null, false); add(new THREE.Mesh(new THREE.BoxGeometry(40.6, 5.6, 0.4), white), g, [0, 15, 14.1]);
      add(new THREE.Mesh(new THREE.PlaneGeometry(90, 50), layer(phys({ map: (() => { const c = concreteTex(40); c.repeat.set(6, 3); return c; })(), roughness: 0.85 }), 2)), g, [0, 0.12, 4], [-Math.PI / 2, 0, 0], null, false);
      g.scale.setScalar(M); }
    // Werkstattwagen (Meter): gelber Kasten, umgreift den Fahrweg wie der Zug
    const ww = new THREE.Group(); scene.add(ww);
    { const yel = phys({ color: '#f2c230', roughness: 0.35, clearcoat: 0.6 });
      const stripe = canvasTex(256, 64, (c, w, h) => { for (let x = -64; x < w; x += 32) { c.fillStyle = '#1d1d1d'; c.beginPath(); c.moveTo(x, h); c.lineTo(x + 16, h); c.lineTo(x + 48, 0); c.lineTo(x + 32, 0); c.fill(); } }); stripe.wrapS = THREE.RepeatWrapping;
      const stM = new THREE.MeshStandardMaterial({ map: stripe, transparent: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12 });
      add(new THREE.Mesh(rbox(12, 3.0, 3.4, 0.3), yel), ww, [0, 1.7, 0]);
      add(new THREE.Mesh(new THREE.BoxGeometry(3, 1.0, 3.46), darkGlass), ww, [-4, 2.5, 0]);
      [-1, 1].forEach((z) => { add(new THREE.Mesh(new THREE.BoxGeometry(11.5, 1.45, 0.3), phys({ color: '#d9a51f', roughness: 0.4 })), ww, [0, -0.3, 1.6 * z]); add(new THREE.Mesh(new THREE.PlaneGeometry(12, 0.6), stM), ww, [0, 0.55, 1.72 * z], [0, z > 0 ? 0 : Math.PI, 0], null, false); });
      add(new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.6), stM), ww, [-6.02, 0.55, 0], [0, -Math.PI / 2, 0], null, false);
      add(new THREE.Mesh(sphere(0.3, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffae2a').multiplyScalar(2.5) })), ww, [2, 3.35, 0], null, null, false);
      ww.scale.setScalar(M); }
    // der Testzug
    const train = makeTrain(); const tImp = wt('Werkstattwagen.') + 0.35, v = 0.47, D0 = 0.5;
    const nose = train.children.filter((o) => o.position.x > 36); nose.forEach((o) => (o.userData.s0 = o.scale.clone(), o.userData.p0 = o.position.clone()));
    const debris = []; const dM = [phys({ color: '#ffffff', roughness: 0.3 }), phys({ color: '#f2c230', roughness: 0.4 }), skirtMat, darkGlass];
    for (let i = 0; i < 70; i++) { const m = add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), dM[i % 4]), scene, [0, 0, 0]); const sz = (0.2 + rnd() * 0.9) * M; m.scale.set(sz, sz * (0.3 + rnd()), sz * (0.5 + rnd()));
      debris.push({ m, v: V((0.05 + rnd() * 0.25) * (rnd() < 0.8 ? 1 : -0.6), 0.04 + rnd() * 0.12, (rnd() - 0.5) * 0.25), r: V(rnd() * 9, rnd() * 9, rnd() * 9) }); }
    const dust = []; for (let i = 0; i < 40; i++) { const m = add(new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: '#b9bfc4', roughness: 1, flatShading: true, transparent: true, opacity: 0, depthWrite: false })), scene, [0, 0, 0], null, null, false);
      dust.push({ m, o: V((rnd() - 0.3) * 0.04, (rnd() - 0.4) * 0.03, (rnd() - 0.5) * 0.05), g: 0.6 + rnd() }); }
    const tMem = SEG.start + 6.0 - 0.02; // ab hier: Gedenkort, später – Unfallstelle geräumt
    ANIM.push((t) => {
      const dt = t - tImp, k = dt > 0 ? 1 - Math.exp(-dt * 7) : 0;
      train.position.set(dt < 0 ? XC - D0 - v * -dt : XC - D0 + 0.035 * k, GHw + 0.04 * M, 0);
      train.rotation.set(0, -0.015 * k, 0.01 * k);
      nose.forEach((o) => { o.scale.set(o.userData.s0.x * (1 - 0.45 * k), o.userData.s0.y * (1 - 0.12 * k), o.userData.s0.z); o.position.x = o.userData.p0.x - 2.2 * k; });
      ww.position.set(XC + 0.07 * k, GHw + (0.04 + 1.2 * Math.sin(Math.min(1, k) * Math.PI) * 0.0) * M, 0.012 * k); ww.rotation.set(0.12 * k, 0.25 * k, -0.08 * k);
      const P0 = V(XC - 0.06, GHw + 0.02, 0);
      debris.forEach((d) => { d.m.visible = dt > 0 && t < tMem; if (!d.m.visible) return; const tt = Math.min(dt, 3);
        d.m.position.set(P0.x + d.v.x * tt * (1 - tt * 0.12), Math.max(0.001, P0.y + d.v.y * tt - 0.5 * 0.35 * tt * tt), P0.z + d.v.z * tt); d.m.rotation.set(d.r.x * Math.min(tt, 1.2), d.r.y * Math.min(tt, 1.2), d.r.z * Math.min(tt, 1.2)); });
      dust.forEach((d) => { const show = dt > 0 && t < tMem; d.m.visible = show; if (!show) return; const g = 1 - Math.exp(-dt * 2 * d.g); d.m.position.copy(P0).add(d.o.clone().multiplyScalar(0.5 + g)); d.m.scale.setScalar((0.003 + 0.011 * g) * d.g); d.m.material.opacity = 0.38 * Math.exp(-dt * 0.6); });
      const vis = t < tMem; train.visible = vis; ww.visible = vis;
    });
    // Gedenkort an der Stütze: Kranz, Blumen, Grabkerzen
    const wr = new THREE.Group(); wr.position.set(PIL, 0, 0.0105); scene.add(wr);
    add(new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.2, 12, 40), phys({ color: '#5aa84a', roughness: 0.5, sheen: 0.5 })), wr, [0, 0.62, 0], [0.25, 0, 0]);
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; add(new THREE.Mesh(sphere(0.12, 14), phys({ color: i % 3 ? '#ffffff' : '#ffe9a8', roughness: 0.45 })), wr, [Math.cos(a) * 0.55, 0.62 + Math.sin(a) * 0.55, 0.2]); }
    add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.7, 0.03), phys({ color: '#ffffff', roughness: 0.4 })), wr, [0.12, 0.25, 0.22], [0, 0, 0.2]);
    const flame = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd27a').multiplyScalar(3) }); const flames = [];
    for (let i = 0; i < 16; i++) { const a = -1.2 + i / 15 * 2.4, r = 1.0 + (i % 3) * 0.35, x = Math.sin(a) * r, z = 0.4 + Math.cos(a) * r * 0.8;
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.18, 14), phys({ color: i % 4 ? '#d4302a' : '#f4f0e6', roughness: 0.3, transparent: true, opacity: 0.92 })), wr, [x, 0.09, z]);
      flames.push(add(new THREE.Mesh(sphere(0.028, 8), flame), wr, [x, 0.2, z], null, [1, 1.6, 1], false)); }
    for (let i = 0; i < 5; i++) { const b = new THREE.Group(); b.position.set(-0.8 + i * 0.4, 0, 0.25 + (i % 2) * 0.2); b.rotation.set(-1.2, i, 0); wr.add(b);
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.05, 0.5, 8), aeroGreen), b, [0, 0.25, 0]); for (let k = 0; k < 6; k++) add(new THREE.Mesh(sphere(0.07, 10), phys({ color: ['#ffffff', '#ffe28a', '#f5c4d8'][i % 3], roughness: 0.5 })), b, [(rnd() - 0.5) * 0.15, 0.55 + rnd() * 0.08, (rnd() - 0.5) * 0.15]); }
    ANIM.push((t) => flames.forEach((f, i) => f.scale.set(1, 1.5 + 0.25 * Math.sin(t * 13 + i * 2.1), 1)));
    wr.scale.setScalar(M);
    const s = sunLight([8, 10, 5], '#c8d4e4', 1.0, 3); scene.add(new THREE.HemisphereLight('#c9d6e2', '#8d9690', 0.9));
    ANIM.push(() => { s.position.set(camera.position.x + 6, 9, 4); s.target.position.set(camera.position.x + 0.8, 0, 0); });
    composerOpts = { desat: 0.72, contrast: 1.05, cool: [-0.02, 0, 0.05], warm: [-0.01, 0, 0.02], vignette: 0.55, bloom: [0.1, 0.4, 1.6] };
    grassTufts(scene, [[PIL, 0.07], [PIL - 0.22, 0.1], [XC - 1.2, 0.14], [XC - 1.0, 0.2], [XC + 0.3, 0.3], [XC + 0.15, 0.15]], { h: 0.0028, exclude: (x, z) => Math.hypot(x - PIL, z - 0.016) < 0.022 || Math.abs(z) < 0.011 || Math.abs(z + 0.62) < 0.14 || Math.abs(z - 0.36) < 0.035 });
    const TR = (x, y, z) => train.localToWorld(V(x, y, z)); const T0 = SEG.start;
    const shake = (t) => { const d = t - tImp; return d > 0 && d < 0.5 ? V(Math.sin(d * 90) * 0.004, Math.sin(d * 70) * 0.003, 0).multiplyScalar(1 - d / 0.5) : V(0, 0, 0); };
    CAMS = [
      { f: (u) => ({ pos: lerpV(V(XC + 0.5, 0.06, 0.38), V(XC + 0.42, 0.065, 0.33), u), at: V(XC - 0.1, 0.09, 0), fov: 40 }) },             // Teststrecke, Werkstattwagen steht auf dem Fahrweg
      { f: (u, t) => ({ pos: V(XC - 1.2, 0.03, 0.15), at: TR(0, 1, 0), fov: 44 }) },                                                        // Zug rast heran
      { f: (u, t) => ({ pos: V(Math.min(train.position.x, XC - D0) - 0.3, 0.112, 0.085).add(shake(t)), at: V(XC + 0.02, 0.094, 0), fov: 34 }) },                    // von hinten: Werkstattwagen voraus – Aufprall
      { f: (u) => ({ pos: lerpV(V(XC + 0.35, 0.05, 0.3), V(XC + 0.3, 0.06, 0.27), u), at: V(XC - 0.15, 0.09, 0), fov: 40 }) },               // Stille danach, Staub
      { f: (u) => ({ pos: V(PIL - 0.03 + 0.01 * u, 0.011, 0.048), at: V(PIL, 0.006, 0.015), fov: 42, near: 0.002 }) },                       // Kranz + Kerzen an der Stütze
      { f: (u) => ({ pos: V(PIL + 0.025, 0.004 + 0.012 * u, 0.04), at: V(PIL - 0.2, 0.085 + 0.01 * u, 0), fov: 46, near: 0.002 }) },          // Blick an der Stütze hoch zum leeren Fahrweg
    ];
  } else {
    // ----- Stadt München rund um den Hbf -----
    const hbf = station(STX / M); const PLw = hbf.userData.PL * M;
    add(new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.4), layer(phys({ map: (() => { const c = concreteTex(48); c.repeat.set(10, 4); return c; })(), roughness: 0.85 }), 2)), scene, [STX, 0.0016, 0], [-Math.PI / 2, 0, 0], null, false);
    cityGround(scene, -8.5, 1.4, -4.2, -0.78); cityGround(scene, -8.5, 1.4, 0.5, 4.2);
    frauenkirche(-3.6, -1.6, 0.3);
    const B = [[-2.6, 1.3, 0.3, 0.25, 0.45], [-2.1, -1.1, 0.25, 0.3, 0.3], [-3.2, 0.9, 0.35, 0.2, 0.25], [-1.8, 1.6, 0.2, 0.2, 0.6, 2], [-4.6, 1.5, 0.4, 0.3, 0.35], [-5.0, -0.9, 0.3, 0.3, 0.5],
      [-1.3, -1.6, 0.35, 0.25, 0.22], [0.6, -1.4, 0.3, 0.3, 0.35], [0.9, 1.4, 0.25, 0.25, 0.4, 2], [-6.2, 0.4, 0.4, 0.4, 0.3], [-5.6, 2.4, 0.3, 0.3, 0.7, 2], [-2.9, -2.7, 0.35, 0.3, 0.4], [0.2, 2.3, 0.4, 0.3, 0.3], [-4.2, 3.0, 0.3, 0.3, 0.55]];
    B.forEach(([x, z, w, d, h, k], i) => building(x, z, w, d, h, k ?? i));
    for (let i = 0; i < 26; i++) { const x = -7 + rnd() * 8, z = (rnd() > 0.5 ? 1 : -1) * (0.95 + rnd() * 3); if (Math.abs(x + 3.6) < 0.8 && Math.abs(z + 1.6) < 0.6) continue; if (Math.abs(z + 0.62) < 0.25) continue; building(x, z, 0.12 + rnd() * 0.2, 0.12 + rnd() * 0.2, 0.08 + rnd() * 0.16, i); }
    // ----- Flughafen -----
    const air = station(AIRX / M, 120, 'Flughafen München', 'Hauptbahnhof · 10 min');
    const ct = concreteTex(64); ct.repeat.set(14 / 0.5, 1.2 / 0.5);
    add(new THREE.Mesh(new THREE.PlaneGeometry(14, 1.2), layer(phys({ map: ct, roughness: 0.9 }), 2)), scene, [29, 0.0016, -1.5], [-Math.PI / 2, 0, 0], null, false);
    const rw = concreteTex(32); rw.repeat.set(16 / 0.6, 1);
    add(new THREE.Mesh(new THREE.PlaneGeometry(16, 0.5), layer(phys({ map: rw, color: '#9aa2a8', roughness: 0.9 }), 2)), scene, [30, 0.0016, 1.7], [-Math.PI / 2, 0, 0], null, false);
    for (let x = 22.5; x < 38; x += 0.6) add(new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.012), layer(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }), 4)), scene, [x, 0.0022, 1.7], [-Math.PI / 2, 0, 0], null, false);
    const term = add(new THREE.Mesh(rbox(5, 0.22, 0.6, 0.05), phys({ color: '#9fd6f2', roughness: 0.05, metalness: 0.4, clearcoat: 1 })), scene, [29.5, 0.11, -1.9]);
    add(new THREE.Mesh(new THREE.BoxGeometry(5.04, 0.02, 0.64), white), scene, [29.5, 0.225, -1.9]); add(new THREE.Mesh(new THREE.BoxGeometry(5.04, 0.015, 0.64), aeroGreen), scene, [29.5, 0.03, -1.9]);
    const tw = new THREE.Group(); tw.position.set(27.6, 0, -1.0); scene.add(tw);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.7, 24), white), tw, [0, 0.35, 0]); add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.07, 0.08, 24), darkGlass), tw, [0, 0.74, 0]);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.015, 24), white), tw, [0, 0.79, 0]); add(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.008, 8, 32), aeroGreen), tw, [0, 0.7, 0], [Math.PI / 2, 0, 0]);
    [[28.4, -1.35, 0.4], [29.6, -1.35, -0.3], [30.8, -1.35, 0.2]].forEach(([x, z, r]) => plane(x / M, 4.5, z / M, Math.PI / 2 + r));
    const takeoff = plane(0, 0, 0); // startet auf der Bahn
    ANIM.push((t) => { const u = Math.max(0, t - wt('Du:') + 0.6); takeoff.position.set(25.5 + 0.9 * u + 0.25 * u * u, 0.045 + Math.max(0, u - 0.6) ** 2 * 0.09, 1.7); takeoff.rotation.set(0, 0, Math.min(0.22, Math.max(0, u - 0.6) * 0.25)); });
    // ----- Fahrgäste -----
    const crowd = []; for (let i = 0; i < 26; i++) { const p = person(i); const side = i % 2 ? 1 : -1; let x = STX + (rnd() - 0.5) * 1.1; if (x < STX - 0.25 && side > 0) x += 0.5; p.position.set(x, PLw, side * (0.045 + rnd() * 0.07)); p.rotation.y = side > 0 ? Math.PI + (rnd() - 0.5) : (rnd() - 0.5); crowd.push(p); }
    for (let i = 0; i < 14; i++) { const p = person(i + 3); const side = i % 2 ? 1 : -1; p.position.set(AIRX + (rnd() - 0.5) * 1.0, PLw, side * (0.04 + rnd() * 0.07)); p.rotation.y = rnd() * 6; }
    const du = person(0, 1.78, '#5fd13a'); // „Du“ – grünes Shirt
    const DOOR = V(STX + 7 * M, PLw, 0.0195);
    ANIM.push((t) => { const a = wt('steigst') - 0.5, b = wt('ein,') + 0.1; const u = sm(a, b, t);
      du.position.set(DOOR.x - 0.004 + 0.002 * u, PLw, 0.046 - (0.046 - 0.021) * u); du.rotation.y = Math.PI; du.visible = t < b + 0.15; });
    const onWay = (x, z) => Math.abs(z) < 0.016 || Math.abs(z - 0.36) < 0.035 || Math.abs(z + 0.62) < 0.14 || city(x, z) || (airport(x, z) && (z < -0.75 || Math.abs(z - 1.7) < 0.3 || (Math.abs(z) < 0.14 && Math.abs(x - 26) < 0.65)));
    grassTufts(scene, [[2.15, 0.2], [2.0, 0.12], [2.35, 0.12], [1.8, 0.2], [4.6, -0.15], [5.3, -0.15], [6.0, -0.15], [6.6, -0.15], [6.3, 0.2], [5.6, 0.2], [25.1, -0.36], [25.5, -0.3], [9.6, -0.1], [10.6, 0.15]], { exclude: onWay });
    // ----- Der Zug + Ablauf -----
    const train = makeTrain(); const SEGS_VISION = TL.segments.find((x) => x.name === 'vision').start;
    const VS = TL.segments.find((x) => x.name === 'vision').start, TS = TL.segments.find((x) => x.name === 'trick').start;
    const tArr = Math.min(4.8, VS - 0.4), tSit = Math.min(5.0, VS - 0.15), tLift = wt('hebt'), tDep = wt('ab') + 0.1, tFast = VS + 6.0, tAir = wt('Du:') - 1.4, tStop = wt('zehn.') + 0.9;
    const trainX = (t) => {
      if (t < 3.0) return 4.0 - 0.9 * t;                                // Hook: übers Land Richtung Stadt
      if (t < tArr) return STX + 0.5 * 0.68 * (tArr - t) ** 2;         // schwebt in den Glasbahnhof ein
      if (t < tDep) return STX;
      if (t < tFast) return STX + 0.5 * 1.5 * (t - tDep) ** 2;
      if (t < tAir) return 4 + 1.0 * (t - tFast);
      if (t < TS) return AIRX - 0.5 * 0.5 * Math.max(0, tStop - t) ** 2;
      return 10 + 0.12 * (t - TS);
    };
    const liftAt = (t) => (t < tSit ? 1 : t < tLift ? 1 - sm(tSit, tSit + 0.4, t) : sm(tLift, tLift + 0.5, t));
    const sbX = (t) => (t < tFast ? 2.2 + 0.25 * t * 0.0 + 0.25 * (t - tFast) : 5.0 + 0.25 * (t - tFast));
    ANIM.push((t) => { train.position.set(trainX(t), GHw + (-0.06 + 0.1 * liftAt(t)) * M, 0); train.rotation.y = t < SEGS_VISION ? Math.PI : 0; sb.position.set(sbX(t), 0, 0.36); });
    // Leuchten der Tragmagnete nur im Schwebezustand
    ANIM.push((t) => { const k = liftAt(t); magnetGlow.color.set('#6dffb0').multiplyScalar(0.25 + 1.6 * k); });
    // ----- Licht -----
    const s = sunLight([6, 9, 4], '#fff0d2', 3.2, 3.5); scene.add(new THREE.HemisphereLight('#dff1ff', '#b8c2b0', 0.55));
    ANIM.push(() => { const x = Math.min(Math.max(camera.position.x, -6), 34); s.position.set(x + 6, 9, 4); s.target.position.set(x + 0.8 * Math.sign(1), 0, 0); });
    composerOpts = { bloom: [0.2, 0.6, 1.7], vignette: 0.25 };
    const TR = (x, y, z) => train.localToWorld(V(x, y, z));
    bubbles(14, [STX - 0.6, STX + 0.6, PLw + 0.002, PLw + 0.12, -0.12, 0.12], 0.0025, 0.007);
    if (SEGNAME === 'hook') CAMS = [
      { f: (u, t) => { const x = trainX(t); return { pos: V(x - 0.5 + 0.08 * u, 0.12 - 0.02 * u, 0.3 - 0.04 * u), at: V(x + 0.05, 0.095, 0), fov: 40 }; } },  // Mitflug: Transrapid schwebt übers Land
      { f: (u, t) => ({ pos: V(2.15, 0.014, 0.17), at: V(trainX(t) + 0.05, 0.1, 0), fov: 48, near: 0.002 }) },                                // Gras vorn, Zug rauscht vorbei
      { f: (u) => ({ pos: lerpV(V(1.15, 0.17, 0.42), V(1.0, 0.15, 0.36), u), at: V(0.0, 0.1, 0), fov: 42 }) },                                   // gleitet in den Glasbahnhof
      { f: (u, t) => ({ pos: V(STX - 0.46 + 0.02 * u, PLw + 0.016, 0.03), at: V(trainX(t) - 0.05, PLw + 0.012, 0.015), fov: 46 }) },               // am Bahnsteig entlang, Zug hält
    ];
    else if (SEGNAME === 'vision') {
      const LB1 = labels(camera, [{ p: () => sb.position.clone().add(V(0.34, 0.045, 0)).toArray(), text: 'S-Bahn<small>45 min</small>', lx: 300, ly: 620 }]);
      const LB2 = labels(camera, [{ p: () => TR(0, 3.2, 0).toArray(), text: 'Transrapid<small>10 min</small>', lx: 760, ly: 560 }]);
      CAMS = [
        { f: (u) => ({ pos: lerpV(V(STX - 2.2, 1.6, 2.4), V(STX - 1.9, 1.35, 2.1), u), at: V(STX + 2.5, 0, -0.3), fov: 44 }) }, // Stadt + Trasse ins Land
        { f: (u) => ({ pos: V(DOOR.x + 0.018, PLw + 0.018, 0.075), at: V(DOOR.x - 0.004, PLw + 0.011, 0.025), fov: 42 }) },     // Du steigst ein
        { f: (u) => ({ pos: V(0.5 - 0.02 * u, GHw + 0.008, 0.045), at: TR(38, 0.5, 0), fov: 34, near: 0.003 }) },                // hebt ab: Spalt am Hallenende
        { f: (u) => ({ pos: TR(-60, 26, 34), at: TR(45, 0, 0), fov: 44 }) },                                                       // Verfolger: raus aus der Stadt
        { f: (u) => ({ pos: V(train.position.x - 0.3, 0.035, -0.22), at: V(train.position.x + 0.2, 0.06, 0.2), fov: 44 }) },          // vorbei an der S-Bahn
        { f: (u) => ({ pos: sb.position.clone().add(V(0.6 - 0.05 * u, 0.03, -0.2)), at: sb.position.clone().add(V(0.3, 0.02, 0)), fov: 42 }) }, // S-Bahn: 45 min
        { f: (u) => ({ pos: lerpV(V(AIRX - 0.9, 0.07, -0.42), V(AIRX - 0.8, 0.075, -0.4), u), at: V(AIRX + 0.5, 0.1, 0.8), fov: 46 }) }, // Flughafen, Flugzeug startet
      ];
      LABELS = (t, ci) => { LB1.update(ci === 5, (t - SEG.start) - 7.5); LB2.update(ci === 6, (t - SEG.start) - 9.0); };
    } else if (SEGNAME === 'trick') {
      const T0 = SEG.start; const SX = 8.0;
      const { G: SG, T: ST } = slice(SX);
      ANIM.push((t) => { const k = sm(wt('ziehen') - 0.1, wt('hoch') + 0.3, t); ST.position.y = -0.25 + 0.2 * k; });
      const SL = (z, y) => SG.localToWorld(V(0, y, z));
      // wanderndes Magnetfeld: Lichtwelle läuft in den Statoren nach vorn
      const wave = []; for (let k = 0; k < 14; k++) [-1, 1].forEach((z) => { const m = add(new THREE.Mesh(new THREE.BoxGeometry(3, 0.1, 0.36), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffffff').multiplyScalar(3) })), scene, [0, 0, 0], null, null, false); m.scale.setScalar(M); wave.push({ m, k, z }); });
      ANIM.push((t) => { const x0 = trainX(t); wave.forEach(({ m, k, z }) => { const ph = ((t - T0) * 40 + k * 12) % 168; m.position.set(x0 + (ph - 60) * M, GHw - 0.54 * M, 1.22 * z * M); m.visible = t > wt('Ein') - 0.2; }); });
      const LB = labels(camera, [
        { p: () => SL(1.4, -0.6 + ST.position.y * 0).toArray(), text: 'Tragmagnete<small>am Zug, unter dem Fahrweg</small>', lx: 770, ly: 1180 },
        { p: () => SL(-1.22, -0.54).toArray(), text: 'Fahrweg<small>zieht den Zug hoch</small>', lx: 290, ly: 1180 },
        { p: () => SL(0, 1.6).toArray(), text: 'kein Rad, keine Schiene', lx: 540, ly: 330 },
      ]);
      const LB2 = labels(camera, [{ p: () => SL(1.4, -0.53).toArray(), text: '1 cm Luft', lx: 330, ly: 760 }]);
      CAMS = [
        { f: (u) => ({ pos: TR(24 - 8 * u, -7, 13), at: TR(0, 0, 0), fov: 44 }) },                                                  // Der Trick: Zug schwebt übers Feld
        { len: 2, f: (u) => ({ pos: V(SX + 0.15 - 0.015 * u, GHw + 0.003, 0.0), at: V(SX, GHw + 0.0015, 0), fov: 30, near: 0.02 }) },  // Schnitt von vorn + Beschriftung
        { f: (u) => ({ pos: V(SX + 0.15 - 0.01 * u, GHw - 0.0015, 0.009), at: V(SX, GHw - 0.0035, 0.012), fov: 13, near: 0.02 }) }, // 1 cm Spalt frontal
        { f: (u) => ({ pos: TR(-10 + 8 * u, -3.2, 5.5), at: TR(8, -0.6, 1.2), fov: 46, near: 0.002 }) },                              // Wanderfeld unter dem Gurt
        { f: (u) => ({ pos: TR(-55, 6, 9), at: TR(30, -1, 0), fov: 46 }) },                                                         // Zug zieht davon
        { f: (u) => ({ pos: lerpV(TR(30, 1, 18), TR(10, 1, 14), u), at: TR(0, -0.3, 0), fov: 40 }) },
      ];
      LABELS = (t, ci) => { LB.update(ci === 1, (t - T0) - 1.6); LB2.update(ci === 2, 0.6); };
      ANIM.push((t) => { train.position.x = 10.2 + 0.35 * (t - T0) + 0.05 * Math.max(0, t - wt('vorn.') + 1.5) ** 2 * 10; });
    }
  }
}

// =====================================================================
if (SHOT === 'shanghai') {
  skyAndHorizon(scene, renderer, { bright: 1.2 });
  const city = (x, z) => x > 8;
  const fx = (x, z) => city(x, z) || Math.abs(z) < 0.3 || Math.abs(z + 0.62) < 0.25 || (x < -4.5);
  ground(scene, { forestFn: (x, z) => !fx(x, z) && forestMask(x, z, 0.35) });
  guideway(-900, 1400);
  road(scene, -9, -0.62, 20, -0.62, 0.26, 0.0012, 1);
  const cars = []; for (let i = 0; i < 50; i++) { const dir = i % 2 ? 1 : -1; const c = car(scene, -6 + rnd() * 26, -0.62 + dir * 0.06, dir > 0 ? Math.PI / 2 : -Math.PI / 2, i); cars.push({ c, x0: c.position.x, v: dir * (0.3 + rnd() * 0.1) }); }
  ANIM.push((t) => cars.forEach(({ c, x0, v }) => { c.position.x = ((x0 + v * t + 6) % 26 + 26) % 26 - 6; }));
  forest(scene, { n: 20000, cx: 0, rMin: 0.3, rMax: 30, density: 0.35, exclude: fx });
  scatterTrees(scene, { n: 10000, cx: 0, rMin: 0.2, rMax: 28, exclude: (x, z) => fx(x, z) || Math.hypot(x - 1.2, z - 0.7) < 0.18 || Math.hypot(x - 2.0, z - 0.1) < 0.2 });
  // Skyline (Pudong): Glastürme, Kugelturm, gedrehter Turm, Wasser
  const wTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#1c86c4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const x = rnd() * w, y = rnd() * h, l = 10 + rnd() * 40; g.strokeStyle = `rgba(${rnd() > 0.5 ? '200,240,255' : '10,70,130'},${0.25 + rnd() * 0.3})`; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 3, x + l, y); g.stroke(); } });
  wTex.wrapS = wTex.wrapT = THREE.RepeatWrapping; wTex.repeat.set(40 / 0.6, 3 / 0.6);
  const water = add(new THREE.Mesh(new THREE.PlaneGeometry(40, 3), phys({ map: wTex, roughness: 0.05, metalness: 0.25, clearcoat: 1, envMapIntensity: 1.3 })), scene, [20, -0.006, 5.1], [-Math.PI / 2, 0, 0], null, false);
  ANIM.push((t) => { wTex.offset.set(t * 0.02, t * 0.01); });
  // Kaimauer + Promenade: das Ufer fällt sauber zum Wasser ab
  add(new THREE.Mesh(new THREE.BoxGeometry(40, 0.012, 0.03), phys({ color: '#d9d4c8', roughness: 0.7 })), scene, [20, -0.0002, 3.6]);
  add(new THREE.Mesh(new THREE.BoxGeometry(40, 0.003, 0.004), chrome), scene, [20, 0.0068, 3.586]);
  cityGround(scene, 8.2, 20, -3.6, 3.585, { block: 0.55 });
  const tall = [[11, 1.2, 0.5, 4.9, 2], [12.2, 0.0, 0.45, 4.2], [13.5, 1.6, 0.4, 3.3, 2], [10.5, -1.3, 0.35, 2.6], [14.8, -0.9, 0.5, 2.9], [12.6, 2.6, 0.35, 2.3], [16, 1.8, 0.4, 2.0, 2], [9.4, 2.4, 0.3, 1.6], [15.2, 3.0, 0.3, 1.9]];
  tall.forEach(([x, z, w, h, k], i) => building(x, Math.min(z, 3.5 - w / 2), w, w, h, k ?? i));
  for (let i = 0; i < 40; i++) { const w = 0.15 + rnd() * 0.25; building(9 + rnd() * 10, -3.2 + rnd() * (6.6 - w), w, w, 0.3 + rnd() * 1.2, i); }
  { // Turm mit Kugeln
    const g = new THREE.Group(); g.position.set(11.6, 0, 3.1); scene.add(g); const pink = phys({ color: '#ff6fae', roughness: 0.15, metalness: 0.4, clearcoat: 1 });
    [-1, 0, 1].forEach((k) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 2.6, 16), white), g, [k * 0.12, 1.3, k === 0 ? 0.1 : -0.06]));
    add(new THREE.Mesh(sphere(0.28, 48), pink), g, [0, 0.95, 0]); add(new THREE.Mesh(sphere(0.18, 48), pink), g, [0, 2.6, 0]); add(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.02, 0.9, 12), chrome), g, [0, 3.2, 0]);
  }
  grassTufts(scene, [[1.2, 0.55], [0.9, 0.2], [1.5, 0.3], [0.6, 0.45]], { exclude: (x, z) => Math.abs(z) < 0.016 || Math.abs(z + 0.62) < 0.14 || (x > 1.25 && x < 2.75 && Math.abs(z) < 0.14) });
  const shTrain = makeTrain();
  const pud = station(2.0 / M, 120, 'Shanghai Pudong', 'Longyang Road · 8 min'); const PLw = pud.userData.PL * M;
  for (let i = 0; i < 10; i++) { const p = person(i + 5); p.position.set(2.0 + (rnd() - 0.5) * 1.0, PLw, (i % 2 ? 1 : -1) * (0.04 + rnd() * 0.07)); p.rotation.y = rnd() * 6; }
  const prof = makeProfessor('cheer'); prof.scale.setScalar(0.9 * M); prof.position.set(2.18, PLw, 0.05); prof.rotation.y = -0.4; scene.add(prof);
  const la = prof.userData.la, ra = prof.userData.ra, la0 = la.rotation.clone(), ra0 = ra.rotation.clone();
  ANIM.push((t) => { la.rotation.z = la0.z + Math.sin(t * 7) * 0.25; ra.rotation.z = ra0.z - Math.sin(t * 7) * 0.25; });
  const T0 = SEG.start;
  // Zug rast vorbei (431 km/h ≈ 1,2 Einheiten/s), mehrere Durchfahrten über die Schnitte
  ANIM.push((t) => { const u = (t - T0) % 6; shTrain.position.set(-3 + 1.2 * u * 1.0, GHw + 0.15 * M, 0); });
  const s = sunLight([6, 9, 4], '#fff0d2', 3.4, 3.5); scene.add(new THREE.HemisphereLight('#dff1ff', '#b8c2b0', 0.6));
  ANIM.push(() => { const x = Math.min(Math.max(camera.position.x, -6), 16); s.position.set(x + 6, 9, 4); s.target.position.set(x + 0.8, 0, 0); });
  composerOpts = { bloom: [0.22, 0.6, 1.6], vignette: 0.25 };
  bubbles(10, [1.4, 2.6, PLw + 0.002, PLw + 0.12, -0.12, 0.12], 0.0025, 0.007);
  const TR = (x, y, z) => shTrain.localToWorld(V(x, y, z));
  const LB = labels(camera, [{ p: () => TR(10, 3.4, 0).toArray(), text: '431 km/h', lx: 540, ly: 640 }]);
  CAMS = [
    { f: (u) => ({ pos: lerpV(V(4.5, 1.3, 4.2), V(4.2, 1.1, 3.7), u), at: V(11, 1.2, 0.5), fov: 44 }) },                    // Und heute? Skyline Pudong
    { f: (u) => ({ pos: TR(-55, 7, 12), at: TR(30, 0, 0), fov: 44 }) },                                                   // Zug fährt – in Shanghai
    { f: (u) => ({ pos: V(1.2, 0.04, 0.7), at: TR(0, 1, 0), fov: 40 }) },                                                  // Vorbeifahrt vom Boden
    { f: (u) => ({ pos: V(2.17 - 0.002 * u, PLw + 0.019, 0.083 - 0.003 * u), at: V(2.18, PLw + 0.016, 0.05), fov: 40, near: 0.002 }) },  // Professor winkt
    { f: (u) => ({ pos: TR(22, 5, -15), at: TR(0, 1, 0), fov: 40 }) },                                                     // 431 km/h
    { f: (u) => ({ pos: lerpV(V(-1.5, 0.5, 1.6), V(-1.2, 0.45, 1.4), u), at: V(2.0, 0.1, 0), fov: 42 }) },                // Station von außen
    { f: (u) => ({ pos: V(0.9, 0.012, 0.2), at: TR(0, -0.3, 0), fov: 44 }) },                                                // rast über einen hinweg
    { f: (u) => ({ pos: V(9.5 - 0.3 * u, 0.06, -1.6), at: V(12, 1.4, 1), fov: 50 }) },                                     // Türme von unten
    { f: (u) => ({ pos: V(2.13 + 0.01 * u, PLw + 0.014, 0.095), at: V(2.19, PLw + 0.013, 0.05), fov: 42, near: 0.002 }) },  // Professor halbnah
    { f: (u) => ({ pos: lerpV(V(0, 0.9, 2.6), V(0.3, 1.0, 2.4), u), at: V(6, 0.3, 0), fov: 46 }) },                          // Schluss-Totale
  ];
  LABELS = (t, ci) => LB.update(ci === 4, 0.6);
}

// =====================================================================
const composer = makeComposer(renderer, scene, camera, composerOpts);
const camAt = CAMS ? cutter2(CAMS, SEG.start) : null;
window.__renderAt = (t) => { ANIM.forEach((f) => f(t)); const ci = camAt ? camAt(t) : 0; if (LABELS) LABELS(t, ci); composer.render(); if (window.__updateSubs) window.__updateSubs(t); };
const q = new URLSearchParams(location.search);
await new Promise((r) => setTimeout(r, 1500)); // Texturen (Horizont-Bild) fertig laden lassen
const t0 = q.has('t') ? Number(q.get('t')) : SEG.start + 0.75;
window.__renderAt(t0);
if (!VIDEO && window.__updateSubs) window.__updateSubs(t0);
window.__done = true;
