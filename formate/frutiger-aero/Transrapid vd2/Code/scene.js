import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
RectAreaLightUniformsLib.init();
import { makeProfessor, SHOT, SEGNAME, makeAirship, makeComposer, cutter, V, lerpV, ease } from './lib.js';
const VIDEO = new URLSearchParams(location.search).has('video');
const ANIM = []; let model = null; let drops = null;

const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = SHOT === 'labor' ? 0.92 : 1.1;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').prepend(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, W / H, 0.3, 70);
const CAMS0 = {
  hook:  { pos: [0.3, 1.8, 8.9], at: [0.3, 1.75, 0], fov: 50 },
  bruch: { pos: [0.45, 1.75, 7.8], at: [0.5, 1.55, 0], fov: 48 },
  labor: { pos: [0.35, 1.6, 5.9], at: [0.95, 1.4, 0], fov: 44 },
};
const CAM = CAMS0[SHOT] || CAMS0.hook;
camera.fov = CAM.fov; camera.updateProjectionMatrix();
camera.position.set(...CAM.pos); camera.lookAt(...CAM.at);

// ---------- Helfer ----------
const phys = (o) => new THREE.MeshPhysicalMaterial(o);
function add(mesh, parent, pos, rot, scl, shadows = true) {
  if (pos) mesh.position.set(...pos);
  if (rot) mesh.rotation.set(...rot);
  if (scl) mesh.scale.set(...scl);
  mesh.castShadow = shadows; mesh.receiveShadow = true;
  parent.add(mesh); return mesh;
}
const sphere = (r, s = 48) => new THREE.SphereGeometry(r, s, s / 2);
const capsule = (r, l) => new THREE.CapsuleGeometry(r, l, 12, 32);
const rbox = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 4, r);
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const canvasTex = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

// Materialien
const white = phys({ color: '#f6fafd', roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 });
const wallMat = phys({ color: '#eef5fa', roughness: 0.6 });
const chrome = phys({ color: '#ffffff', metalness: 1, roughness: 0.1 });
const aqua = phys({ color: '#27b9e8', roughness: 0.15, clearcoat: 1 });
const aeroGreen = phys({ color: '#5fd13a', roughness: 0.18, clearcoat: 1 });
const glowCyan = new THREE.MeshBasicMaterial({ color: new THREE.Color('#8ff4ff').multiplyScalar(2.0) });
const glassPane = phys({ color: '#e6f7ff', roughness: 0.02, transparent: true, opacity: 0.03, envMapIntensity: 0.15, depthWrite: false });

// ================= DRAUSSEN: Wiese, Himmel, Skyline =================
function makeSky(radius) {
  return new THREE.Mesh(new THREE.SphereGeometry(radius, 64, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { sunDir: { value: new THREE.Vector3(-0.45, 0.5, -0.75).normalize() } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 sunDir; varying vec3 vDir;
      void main(){ float h = vDir.y;
        vec3 c = mix(vec3(0.80,0.94,1.0), vec3(0.22,0.62,0.98), smoothstep(-0.01, 0.06, h));
        c = mix(c, vec3(0.02,0.30,0.80), smoothstep(0.06, 0.45, h));
        float s = max(dot(vDir, sunDir), 0.0);
        c += vec3(1.0,0.97,0.85) * (pow(s, 600.0)*8.0 + pow(s, 14.0)*0.3);
        gl_FragColor = vec4(c, 1.0); }`,
  }));
}
scene.add(makeSky(1200));
const skyEnv = (() => { const pm = new THREE.PMREMGenerator(renderer); const es = new THREE.Scene(); es.add(makeSky(50));
  const gp = new THREE.Mesh(new THREE.CircleGeometry(45, 32), new THREE.MeshBasicMaterial({ color: '#6fcf45' })); gp.rotation.x = -Math.PI / 2; gp.position.y = -1; es.add(gp);
  return pm.fromScene(es, 0.02).texture; })();
const outdoor = [];

const meadow = phys({ color: '#58c932', roughness: 0.55, sheen: 0.6, sheenColor: new THREE.Color('#d9ffb0') });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), meadow);
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground); outdoor.push(ground);
[[-180, -520, 220, 50], [120, -560, 260, 60], [360, -480, 200, 45], [-420, -460, 200, 48]].forEach(([x, z, r, h]) => {
  const m = new THREE.Mesh(sphere(1, 64), meadow); m.position.set(x, -h * 0.2, z); m.scale.set(r, h, r * 0.6); scene.add(m);
});
// See
const lake = new THREE.Mesh(new THREE.CircleGeometry(1, 64), phys({ color: '#2ab0ec', roughness: 0.03, metalness: 0.2, clearcoat: 1 }));
lake.rotation.x = -Math.PI / 2; lake.position.set(30, 0.0, -150); lake.scale.set(70, 25, 1); scene.add(lake); outdoor.push(lake);

// Skyline: Glastürme mit runden Formen
const towerGlass = [
  phys({ color: '#7fd3f2', metalness: 0.7, roughness: 0.06, clearcoat: 1, envMapIntensity: 1.6 }),
  phys({ color: '#9fe8d4', metalness: 0.7, roughness: 0.06, clearcoat: 1, envMapIntensity: 1.6 }),
  phys({ color: '#5fb6ee', metalness: 0.75, roughness: 0.05, clearcoat: 1, envMapIntensity: 1.6 }),
];
const bandTex = canvasTex(64, 512, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#8fd0f0'; for (let y = 6; y < h; y += 16) g.fillRect(0, y, w, 4);
});
bandTex.wrapS = bandTex.wrapT = THREE.RepeatWrapping;
const towers = new THREE.Group(); scene.add(towers); outdoor.push(towers);
const towerDefs = [
  [-95, -330, 8, 16.8, 'cyl'], [-70, -360, 10, 24.4, 'box'], [-45, -310, 7, 14.3, 'cyl'], [-18, -380, 12, 30.2, 'cyl'],
  [8, -340, 8, 21.0, 'box'], [32, -370, 9, 26.0, 'cyl'], [55, -320, 6.5, 12.6, 'cyl'], [78, -360, 10, 21.8, 'box'],
  [-120, -380, 9, 15.1, 'box'], [105, -330, 7, 16.8, 'cyl'], [-5, -460, 15, 23.1, 'cyl'], [60, -470, 13, 26.9, 'box'],
];
towerDefs.forEach(([x, z, r, h, kind], i) => {
  const mat = towerGlass[i % 3].clone();
  mat.map = bandTex.clone(); mat.map.needsUpdate = true; mat.map.repeat.set(2, h / 10);
  const geo = kind === 'cyl' ? new THREE.CylinderGeometry(r, r * 1.05, h, 48) : rbox(r * 1.8, h, r * 1.8, r * 0.35);
  const t = new THREE.Mesh(geo, mat); t.position.set(x, h / 2, z); towers.add(t);
  if (kind === 'cyl') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), towerGlass[(i + 1) % 3]);
    cap.position.set(x, h, z); towers.add(cap);
  }
  if (i % 4 === 1) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.25, r * 0.08, 12, 64), aeroGreen);
    ring.rotation.x = Math.PI / 2; ring.position.set(x, h * 0.72, z); towers.add(ring);
  }
  if (i === 3) {
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.9, 25, 12), chrome); sp.position.set(x, h + r + 12, z); towers.add(sp);
  }
});
// Bäume
const leaf = phys({ color: '#4fbf2a', roughness: 0.4, clearcoat: 0.5, sheen: 0.5, sheenColor: new THREE.Color('#e0ffb8') });
for (let i = 0; i < 26; i++) {
  const x = -70 + rnd() * 140, z = -45 - rnd() * 90;
  if (Math.abs(x - 30) < 75 && Math.abs(z + 150) < 28) continue;
  const s = 1.2 + rnd() * 1.4;
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.15 * s, 0.2 * s, 1.6 * s, 10), phys({ color: '#8a5a35', roughness: 0.6 }));
  tr.position.set(x, 0.8 * s, z); scene.add(tr);
  const cr = new THREE.Mesh(sphere(1.0 * s, 32), leaf); cr.position.set(x, 2.3 * s, z); scene.add(cr);
}
// Wolken
const cloudTex = () => canvasTex(256, 256, (g) => {
  for (let i = 0; i < 9; i++) {
    const x = 80 + rnd() * 96, y = 115 + rnd() * 30, r = 30 + rnd() * 25;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
});
[[-160, 150, -700, 160], [140, 210, -760, 180], [-20, 290, -820, 170], [260, 120, -650, 130]].forEach(([x, y, z, s]) => {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex(), transparent: true, depthWrite: false, toneMapped: false }));
  sp.position.set(x, y, z); sp.scale.set(s, s * 0.6, 1); scene.add(sp);
});

// 3D-Außenwelt ausblenden: stattdessen Ians Aero-Landschaftsbild hinter dem Fenster
for (let i = 1; i < scene.children.length; i++) scene.children[i].visible = false;
const bdTex = await new THREE.TextureLoader().loadAsync('./backdrop.jpg');
bdTex.colorSpace = THREE.SRGBColorSpace; bdTex.anisotropy = 8;
const BD_W = 64, BD_H = BD_W * 438 / 701;
const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(BD_W, BD_H), new THREE.MeshBasicMaterial({ map: bdTex, color: SHOT === 'bruch' ? new THREE.Color(0.75, 0.8, 0.9) : new THREE.Color(1.35, 1.35, 1.35) }));
backdrop.position.set(-9.5, -0.35 + (0.68 - 0.5) * BD_H, -40); scene.add(backdrop);
let outTrain = null;
if (SHOT === 'labor') { // Teststrecke Emsland draußen vor dem Fenster
  const bm = new THREE.MeshStandardMaterial({ color: '#f4f7f9', roughness: 0.5, emissive: new THREE.Color('#9fb4c4'), emissiveIntensity: 0.35 }); const og = new THREE.Group(); og.position.set(0, -0.35, -24); og.rotation.y = 0.12; scene.add(og);
  add(new THREE.Mesh(new THREE.BoxGeometry(200, 0.5, 2.8), bm), og, [0, 4.75, 0]);
  add(new THREE.Mesh(new THREE.BoxGeometry(200, 2.0, 1.5), bm), og, [0, 3.5, 0]);
  for (let x = -96; x < 100; x += 31) add(new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.0, 2.6, 16), bm), og, [x, 1.3, 0]);
}


// ================= DAS LABOR =================
const room = new THREE.Group(); scene.add(room);
const RX = 5.2, ZB = -4, ZF = 14, RH = 5.0;
// Boden: weiße Fliesen, glänzend
const floorTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#f4f9fc'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#d3e3ee'; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); }
});
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(RX * 2 / 2.4, (ZF - ZB) / 2.4);
const floor = add(new THREE.Mesh(new THREE.PlaneGeometry(RX * 2, ZF - ZB), phys({ map: floorTex, color: '#f3f1ee', roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.15, envMapIntensity: 0.6 })), room, [0, 0, (ZF + ZB) / 2], [-Math.PI / 2, 0, 0]);
floor.castShadow = false;
// Decke mit runden Lampen
add(new THREE.Mesh(new THREE.BoxGeometry(RX * 2 + 0.6, 0.2, ZF - ZB), wallMat), room, [0, RH + 0.1, (ZF + ZB) / 2]).receiveShadow = false;
const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffffff').multiplyScalar(1.6) });
[[-2, 0], [2, 0], [-2, 4], [2, 4], [0, -2.5]].forEach(([x, z]) => {
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.04, 48), lampMat), room, [x, RH - 0.02, z], null, null, false);
  add(new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.03, 12, 64), chrome), room, [x, RH - 0.03, z], [Math.PI / 2, 0, 0], null, false);
});
// Seitenwände mit Aqua-Streifen
[-1, 1].forEach((s) => {
  add(new THREE.Mesh(new THREE.BoxGeometry(0.2, RH, ZF - ZB), wallMat), room, [(RX + 0.1) * s, RH / 2, (ZF + ZB) / 2]);
  add(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, ZF - ZB), aqua), room, [RX * s - 0.02 * s, 1.05, (ZF + ZB) / 2], null, null, false);
  add(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, ZF - ZB), aeroGreen), room, [RX * s - 0.02 * s, 1.2, (ZF + ZB) / 2], null, null, false);
  add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, ZF - ZB), white), room, [RX * s - 0.03 * s, 0.06, (ZF + ZB) / 2], null, null, false);
});
// Rückwand mit großem Panoramafenster
const winL = -4.6, winR = 4.6, winB = 0.75, winT = 4.75;
const backW = (x0, x1, y0, y1) => add(new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.3), wallMat), room, [(x0 + x1) / 2, (y0 + y1) / 2, ZB], null, null, true);
backW(-RX, winL, 0, RH); backW(winR, RX, 0, RH); backW(winL, winR, 0, winB); backW(winL, winR, winT, RH);
// Fensterrahmen: Aluminium-Profile wie bei echten Bürofenstern
const alu = phys({ color: '#d9e0e6', metalness: 0.75, roughness: 0.32, clearcoat: 0.3 });
const gasket = phys({ color: '#3a4148', roughness: 0.7 });
const frameBar = (w, h, d, x, y, z = ZB) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), alu), room, [x, y, z]);
frameBar(winR - winL + 0.2, 0.1, 0.22, 0, winT + 0.05); frameBar(winR - winL + 0.2, 0.1, 0.22, 0, winB + 0.08);
frameBar(0.1, winT - winB, 0.22, winL - 0.05, (winB + winT) / 2); frameBar(0.1, winT - winB, 0.22, winR + 0.05, (winB + winT) / 2);
[-2.3, 0, 2.3].forEach((x) => {
  frameBar(0.055, winT - winB, 0.16, x, (winB + winT) / 2);
  [-0.032, 0.032].forEach((o) => add(new THREE.Mesh(new THREE.BoxGeometry(0.008, winT - winB - 0.1, 0.02), gasket), room, [x + o, (winB + winT) / 2, ZB + 0.075], null, null, false));
});
frameBar(winR - winL, 0.055, 0.16, 0, 3.05);
// Laibung (Wandstärke sichtbar) + Fensterbank
add(new THREE.Mesh(new THREE.BoxGeometry(winR - winL + 0.3, 0.05, 0.42), white), room, [0, winB + 0.02, ZB + 0.22]);
add(new THREE.Mesh(new THREE.PlaneGeometry(winR - winL, winT - winB), glassPane), room, [0, (winB + winT) / 2, ZB + 0.02], null, null, false);
// Aqua-Streifen auf der Rückwand unter dem Fenster
add(new THREE.Mesh(new THREE.BoxGeometry(winR - winL + 1.2, 0.08, 0.02), aqua), room, [0, 0.45, ZB + 0.16], null, null, false);

// ---------- Aquarium (links hinten) ----------
const aq = new THREE.Group(); aq.position.set(-2.9, 0, -2.85); aq.rotation.y = 0.25; room.add(aq);
add(new THREE.Mesh(rbox(1.9, 0.75, 0.8, 0.08), white), aq, [0, 0.375, 0]);
add(new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.05, 0.82), aqua), aq, [0, 0.77, 0]);
const tW = 1.8, tH = 1.05, tD = 0.7, tY = 0.8;
add(new THREE.Mesh(new THREE.BoxGeometry(tW - 0.04, 0.14, tD - 0.04), phys({ color: '#f1dfb0', roughness: 0.8 })), aq, [0, tY + 0.07, 0]);
add(new THREE.Mesh(new THREE.BoxGeometry(tW - 0.04, tH * 0.82, tD - 0.04), phys({ color: '#3cc6f0', roughness: 0.05, transparent: true, opacity: 0.35, depthWrite: false })), aq, [0, tY + 0.14 + tH * 0.41 - 0.07, 0], null, null, false);
add(new THREE.Mesh(new THREE.BoxGeometry(tW, tH, tD), phys({ color: '#ffffff', roughness: 0.0, transparent: true, opacity: 0.1, envMapIntensity: 2, depthWrite: false })), aq, [0, tY + tH / 2, 0], null, null, false);
add(new THREE.Mesh(rbox(tW + 0.06, 0.08, tD + 0.06, 0.03), chrome), aq, [0, tY + tH + 0.03, 0]);
// Pflanzen
const plantMat = phys({ color: '#3fcf5a', roughness: 0.3, clearcoat: 0.8 });
for (let i = 0; i < 9; i++) {
  const h = 0.25 + rnd() * 0.45;
  add(new THREE.Mesh(capsule(0.03, h), plantMat), aq, [-0.8 + rnd() * 1.6, tY + 0.14 + h / 2, -0.25 + rnd() * 0.3], [0, 0, (rnd() - 0.5) * 0.5]);
}
// Fische
const fishCols = ['#ff8a1f', '#ffcf2a', '#ff5a7a', '#2f8cff', '#ff8a1f'];
fishCols.forEach((c, i) => {
  const f = new THREE.Group(); const m = phys({ color: c, roughness: 0.2, clearcoat: 1 });
  add(new THREE.Mesh(sphere(1, 32), m), f, [0, 0, 0], null, [0.1, 0.06, 0.035]);
  const tail = add(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.08, 16), m), f, [-0.12, 0, 0], [0, 0, -Math.PI / 2], [1, 1, 0.4]);
  add(new THREE.Mesh(sphere(0.012, 12), phys({ color: '#111' })), f, [0.06, 0.015, 0.03]);
  f.position.set(-0.6 + i * 0.3, tY + 0.35 + rnd() * 0.5, -0.1 + rnd() * 0.3); f.rotation.y = rnd() > 0.5 ? 0 : Math.PI; aq.add(f);
});
// Luftblasen im Aquarium
const bubbleMat = phys({ color: '#ffffff', roughness: 0, transparent: true, opacity: 0.35, iridescence: 1, iridescenceIOR: 1.33, envMapIntensity: 2.5, depthWrite: false });
for (let i = 0; i < 22; i++) {
  const b = new THREE.Mesh(sphere(0.015 + rnd() * 0.03, 16), bubbleMat);
  b.position.set(0.6 + rnd() * 0.15, tY + 0.2 + i * 0.038, rnd() * 0.15); aq.add(b);
}

// ---------- Regal mit Glaskolben (rechts hinten) ----------
const sh = new THREE.Group(); sh.position.set(3.0, 0, -3.1); sh.rotation.y = -0.3; room.add(sh);
add(new THREE.Mesh(rbox(1.5, 2.6, 0.55, 0.06), white), sh, [0, 1.3, 0]);
add(new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.4, 0.1), phys({ color: '#d8f1fb', roughness: 0.3 })), sh, [0, 1.35, 0.06]);
const liquids = ['#3ad0ff', '#6bea3a', '#ffb02a', '#b07aff', '#2ae0c0', '#ff6a9a'];
[0.55, 1.25, 1.95].forEach((y, row) => {
  add(new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.04, 0.45), chrome), sh, [0, y, 0.12]);
  for (let k = 0; k < 4; k++) {
    const x = -0.5 + k * 0.33, col = liquids[(row * 4 + k) % liquids.length];
    const fl = new THREE.Group(); fl.position.set(x, y + 0.02, 0.15); sh.add(fl);
    const round = (k + row) % 2 === 0;
    add(new THREE.Mesh(round ? sphere(0.11, 32) : new THREE.CylinderGeometry(0.07, 0.07, 0.28, 24), phys({ color: '#ffffff', transparent: true, opacity: 0.2, roughness: 0, depthWrite: false })), fl, [0, round ? 0.11 : 0.14, 0]);
    add(new THREE.Mesh(round ? new THREE.SphereGeometry(0.095, 32, 16, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55) : new THREE.CylinderGeometry(0.06, 0.06, 0.16, 24),
      phys({ color: col, roughness: 0.1, clearcoat: 1, emissive: new THREE.Color(col), emissiveIntensity: 0.25 })), fl, [0, round ? 0.11 : 0.09, 0]);
    if (round) add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 16), phys({ color: '#ffffff', transparent: true, opacity: 0.25, roughness: 0 })), fl, [0, 0.26, 0]);
  }
});

// ---------- Labortisch mit Monitor & Glaskugel (rechts) ----------
const tb = new THREE.Group(); tb.position.set(1.35, 0, 0.1); tb.rotation.y = -0.22; room.add(tb);
add(new THREE.Mesh(rbox(2.1, 0.08, 1.0, 0.03), white), tb, [0, 0.92, 0]);
add(new THREE.Mesh(rbox(1.95, 0.84, 0.85, 0.08), white), tb, [0, 0.44, 0]);
add(new THREE.Mesh(new THREE.BoxGeometry(1.97, 0.05, 0.87), aqua), tb, [0, 0.8, 0]);
[[-0.5], [0.45]].forEach(([x]) => add(new THREE.Mesh(capsule(0.015, 0.25), chrome), tb, [x, 0.6, 0.44], [0, 0, Math.PI / 2], null, false));
// Monitor mit Aero-Oberfläche + Blaupause
// Monitor-Bildschirme (wechseln mit dem Voiceover)
const TLW = await (await fetch('./timeline.json')).json(); const wt = (w, n = 1) => { let k = 0; for (const x of TLW.raw) if (x.w === w && ++k === n) return x.t; return 0; };
const FONT = (s) => `bold ${s}px "Nunito","Open Sans","Fira Sans",sans-serif`;
function screen(title, draw, red = false) { return canvasTex(1024, 640, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); if (red) { gr.addColorStop(0, '#5a6a7c'); gr.addColorStop(1, '#8a98a8'); } else { gr.addColorStop(0, '#0d6fd8'); gr.addColorStop(1, '#46c3ff'); }
  g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(200,245,255,0.25)'; g.lineWidth = 1;
  for (let x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 70); g.lineTo(x, h); g.stroke(); } for (let y = 70; y <= h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  const bar = g.createLinearGradient(0, 0, 0, 70); bar.addColorStop(0, '#e8fbff'); bar.addColorStop(0.5, '#8fdcff'); bar.addColorStop(0.52, '#4cb8f0'); bar.addColorStop(1, '#9fe4ff');
  g.fillStyle = bar; g.fillRect(0, 0, w, 70); g.fillStyle = '#063f7a'; g.font = FONT(40); g.fillText(title, 24, 50); g.fillStyle = '#ffffff'; g.strokeStyle = '#ffffff'; draw(g, w, h); }); }
const pill = (g, x, y, txt, s = 44, col = '#5fd13a') => { g.font = FONT(s); const tw = g.measureText(txt).width; g.fillStyle = col; g.beginPath(); g.roundRect(x - tw / 2 - 24, y - s, tw + 48, s * 1.45, s * 0.7); g.fill(); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.fillText(txt, x, y + s * 0.12); g.textAlign = 'left'; };
const scrEms = (n) => screen('Teststrecke Emsland · seit 1984', (g) => { g.lineWidth = 12; g.lineJoin = 'round'; g.beginPath(); g.ellipse(330, 330, 120, 190, 0, Math.PI * 0.5, Math.PI * 1.5); g.lineTo(700, 140); g.ellipse(700, 330, 120, 190, 0, -Math.PI * 0.5, Math.PI * 0.5); g.closePath(); g.stroke();
  g.fillStyle = '#5fd13a'; g.beginPath(); g.roundRect(470, 125, 110, 30, 14); g.fill(); g.fillStyle = '#ffffff'; g.font = FONT(36); g.fillText('31,5 km Rundkurs', 380, 600);
  pill(g, 512, 380, n, 54); g.font = FONT(30); g.textAlign = 'center'; g.fillText('Besucher sind mitgefahren', 512, 450); g.textAlign = 'left'; });
const scrPlan = screen('München · Planung 2007', (g) => { g.lineWidth = 10; g.setLineDash([]); g.beginPath(); g.moveTo(150, 520); g.bezierCurveTo(400, 480, 520, 260, 860, 150); g.stroke();
  g.fillStyle = '#ffffff'; [[150, 520], [860, 150]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill(); }); g.font = FONT(36); g.fillText('Hbf', 110, 590); g.fillText('Flughafen', 700, 120); g.fillText('37 km · 10 min', 470, 420); pill(g, 330, 220, '1,85 Mrd. €', 64); });
const scrFest = screen('Freistaat Bayern', (g) => { pill(g, 512, 330, 'Wir halten fest!', 70); g.font = FONT(36); g.textAlign = 'center'; g.fillText('Transrapid München · 2007', 512, 450); g.textAlign = 'left'; }, true);
const scrDemo = screen('München · Nov. 2007', (g) => { for (let i = 0; i < 9; i++) { const x = 120 + i * 100, y = 330 + (i % 2) * 40; g.fillStyle = '#ffffff'; g.fillRect(x - 3, y, 6, 150); g.beginPath(); g.roundRect(x - 44, y - 70, 88, 70, 10); g.fill(); g.fillStyle = '#5a6a7c'; g.font = FONT(30); g.textAlign = 'center'; g.fillText('NEIN', x, y - 24); }
  g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = FONT(46); g.fillText('13.000 protestieren', 512, 170); g.font = FONT(34); g.fillText('Stadt will lieber Express-S-Bahn', 512, 230); g.textAlign = 'left'; }, true);
const scrCost = (k) => screen('Kosten Transrapid München', (g) => { const base = 560, sc = 110; g.fillStyle = '#ffffff';
  g.beginPath(); g.roundRect(220, base - 1.85 * sc, 180, 1.85 * sc, 16); g.fill(); g.font = FONT(44); g.textAlign = 'center'; g.fillText('1,85', 310, base - 1.85 * sc - 20); g.font = FONT(30); g.fillText('geplant', 310, 610);
  const v = 1.85 + (3.4 - 1.85) * k; g.fillStyle = '#ff6a6a'; g.beginPath(); g.roundRect(620, base - v * sc, 180, v * sc, 16); g.fill(); g.fillStyle = '#ffffff'; g.font = FONT(56); g.fillText(v.toFixed(2).replace('.', ',') + ' Mrd. €', 710, base - v * sc - 24); g.font = FONT(30); g.fillText('März 2008', 710, 610); g.textAlign = 'left'; }, true);
const scrStop = screen('27.03.2008', (g) => { pill(g, 512, 330, 'PROJEKT GESTOPPT', 76, '#ff5a5a'); g.font = FONT(36); g.textAlign = 'center'; g.fillText('Bund + Bayern: nicht bezahlbar', 512, 460); g.textAlign = 'left'; }, true);
const fmt = (n) => Math.round(n).toLocaleString('de-DE');
const SCR = SHOT === 'bruch' ? [[0, scrFest], [wt('Aber') - 0.1, scrDemo], [wt('Und') - 0.1, scrCost(0)], [wt('Bund') - 0.2, scrStop]]
  : [[0, scrEms('0')], [wt('Bayern') - 0.15, scrPlan]];
const costTex = SHOT === 'bruch' ? Array.from({ length: 13 }, (_, i) => scrCost(i / 12)) : null;
const emsTex = SHOT === 'labor' ? Array.from({ length: 11 }, (_, i) => scrEms(fmt(i * 50000))) : null;
const screenTex = SCR[0][1];
const mon = new THREE.Group(); mon.position.set(SHOT === 'labor' ? 0.75 : 0.35, 0.96, -0.2); mon.rotation.y = SHOT === 'labor' ? -0.5 : -0.15; tb.add(mon);
add(new THREE.Mesh(rbox(1.15, 0.78, 0.08, 0.06), phys({ color: '#e9f3fa', roughness: 0.15, clearcoat: 1 })), mon, [0, 0.62, 0]);
const scrMat = new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false });
add(new THREE.Mesh(new THREE.PlaneGeometry(1.03, 0.64), scrMat), mon, [0, 0.62, 0.042], null, null, false);
ANIM.push((t) => { let m = SCR[0][1]; SCR.forEach(([a, tx]) => { if (t >= a) m = tx; });
  if (costTex && m === SCR[2][1]) m = costTex[Math.round(12 * Math.min(1, Math.max(0, (t - wt('explodiert')) / (wt('Milliarden.') - wt('explodiert')))))];
  if (emsTex && m === SCR[0][1]) m = emsTex[Math.round(10 * Math.min(1, Math.max(0, (t - wt('eine') + 0.1) / 1.5)))];
  if (scrMat.map !== m) { scrMat.map = m; scrMat.needsUpdate = true; } });
add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.22, 16), chrome), mon, [0, 0.13, -0.02]);
add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.03, 32), chrome), mon, [0, 0.02, -0.02]);
// Glaskugel mit Luftschiff-Modell
const sr = 0.42, sPos = [-0.45, 0.96, 0.15];
const ped = new THREE.Group(); ped.position.set(...sPos); tb.add(ped); ped.visible = SHOT !== 'labor';
add(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.1, 48), white), ped, [0, 0.05, 0]);
add(new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.018, 12, 64), glowCyan), ped, [0, 0.1, 0], [Math.PI / 2, 0, 0], null, false);
const glass = phys({ color: '#ffffff', transmission: 1, thickness: 0.2, roughness: 0.02, ior: 1.4, iridescence: 0.4, iridescenceIOR: 1.3, envMapIntensity: 1.6 });
add(new THREE.Mesh(sphere(sr, 96), glass), ped, [0, 0.1 + sr, 0], null, null, false);
function miniTrain(sc, withWay = true, len = 3) { // Transrapid-Modell: Maßstab sc (1 = echte Meter)
  const G = new THREE.Group(); const body = phys({ color: '#ffffff', roughness: 0.15, clearcoat: 1 }); const dg = phys({ color: '#0d3557', roughness: 0.05, clearcoat: 1 });
  const sk = phys({ color: '#9fd8f2', roughness: 0.2, clearcoat: 1 }); const SL = 24.8;
  for (let i = 0; i < len; i++) { const x = (i - (len - 1) / 2) * 25.5;
    add(new THREE.Mesh(rbox(SL, 2.85, 3.7, 0.75), body), G, [x, 1.6, 0]); add(new THREE.Mesh(new THREE.BoxGeometry(SL - 2.4, 0.85, 3.78), dg), G, [x, 2.15, 0]);
    add(new THREE.Mesh(new THREE.BoxGeometry(SL - 1.6, 0.16, 3.8), aeroGreen), G, [x, 1.32, 0]); [-1, 1].forEach((z) => add(new THREE.Mesh(new THREE.BoxGeometry(SL - 0.8, 1.45, 0.3), sk), G, [x, -0.3, 1.7 * z])); }
  [-1, 1].forEach((d) => { const nx = d * ((len - 1) / 2 * 25.5 + SL / 2); add(new THREE.Mesh(sphere(1, 48), body), G, [nx, 1.6, 0], null, [6.2, 1.43, 1.85]); add(new THREE.Mesh(sphere(1, 32), dg), G, [nx + d * 2.6, 2.05, 0], null, [3.0, 0.78, 1.52]); });
  if (withWay) { const wl = len * 25.5 + 30; add(new THREE.Mesh(new THREE.BoxGeometry(wl, 0.5, 2.8), white), G, [0, -0.25, 0]); add(new THREE.Mesh(new THREE.BoxGeometry(wl, 2.0, 1.5), white), G, [0, -1.5, 0]);
    add(new THREE.Mesh(new THREE.BoxGeometry(wl, 0.08, 0.3), glowCyan), G, [0, -0.54, 1.22], null, null, false); add(new THREE.Mesh(new THREE.BoxGeometry(wl, 0.08, 0.3), glowCyan), G, [0, -0.54, -1.22], null, null, false); }
  G.scale.setScalar(sc); return G; }
function miniTrainLate() { const t = miniTrain(1, false, 3); t.position.set(-120, -0.35 + 5.0 + 0.04, -24); t.rotation.y = 0.12; scene.add(t); return t; }
if (SHOT === 'labor' && !outTrain) outTrain = miniTrainLate();
const ship = miniTrain(0.0105, true, 2); ship.position.set(0, 0.1 + sr - 0.03, 0); ship.rotation.set(0.0, -0.5, 0.0); ped.add(ship);
if (SHOT === 'labor') {
  // großes Werkstattmodell auf Montageböcken, Professor schraubt daran
  model = miniTrain(0.012, true, 2); model.position.set(-0.25, 0.96 + 0.2, 0.12); tb.add(model);
  [-0.75, -0.25, 0.25].forEach((x) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.135, 16), white), tb, [x, 1.03, 0.12]));
  // Werkzeug + Bauplan auf dem Tisch
  add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.004, 0.34), phys({ color: '#d9efff', roughness: 0.6 })), tb, [0.45, 0.962, 0.28], [0, 0.2, 0]);
  add(new THREE.Mesh(capsule(0.012, 0.14), phys({ color: '#ff9a1f', roughness: 0.3, clearcoat: 1 })), tb, [0.62, 0.975, 0.36], [0, 0, Math.PI / 2]);
  // Funken an der Schraubstelle
  const spark = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd27a').multiplyScalar(6) });
  const sparks = []; for (let i = 0; i < 12; i++) sparks.push(add(new THREE.Mesh(sphere(0.004 + rnd() * 0.005, 8), spark), tb, [0.05 + (rnd() - 0.5) * 0.2, 1.2 + rnd() * 0.18, 0.3 + rnd() * 0.1], null, null, false));
  const sp0 = sparks.map((m) => m.position.clone()), sv = sparks.map(() => V((rnd() - 0.5) * 0.4, 0.2 + rnd() * 0.4, 0.1 + rnd() * 0.3));
  ANIM.push((t) => sparks.forEach((m, i) => { const k = ((t * 1.7 + i * 0.13) % 1); m.position.copy(sp0[i]).addScaledVector(sv[i], k * 0.5); m.position.y -= k * k * 0.25; m.visible = Math.sin(t * 9 + i) > -0.2; }));
}
if (SHOT === 'bruch') {
  // Sprung im Glas: Linien-Textur als Hülle um die Kugel
  const crack = canvasTex(1024, 512, (g, w, h) => {
    g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 3; g.lineCap = 'round';
    const branch = (x, y, a, len, d) => { if (d > 5 || len < 8) return; const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); branch(x2, y2, a + (rnd() - 0.5) * 0.9, len * 0.75, d + 1); if (rnd() > 0.45) branch(x2, y2, a + (rnd() > 0.5 ? 0.9 : -0.9), len * 0.55, d + 1); };
    for (let i = 0; i < 9; i++) branch(560, 200, i / 9 * Math.PI * 2, 70 + rnd() * 50, 0);
  });
  add(new THREE.Mesh(new THREE.SphereGeometry(sr * 1.004, 96, 48), new THREE.MeshBasicMaterial({ map: crack, transparent: true, depthWrite: false })), ped, [0, 0.1 + sr, 0], [0, -1.2, 0], null, false);
  // zerplatzende Blase: Tröpfchen fliegen auseinander
  const drop = phys({ color: '#ffffff', roughness: 0, transparent: true, opacity: 0.45, iridescence: 1, envMapIntensity: 2.5, depthWrite: false });
  drops = [];
  for (let i = 0; i < 26; i++) { const a = rnd() * Math.PI * 2, e = (rnd() - 0.3) * 1.2, r = 0.62 + rnd() * 0.35;
    const dir = V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e) * 0.6);
    drops.push({ m: add(new THREE.Mesh(sphere(0.008 + rnd() * 0.018, 16), drop), ped, [0, 0, 0], null, null, false), dir, r }); }
  ANIM.push((t) => { const seg = window.__seg || { start: 0 }; const k = Math.min(1, Math.max(0, (t - seg.start) / 1.2)); const kk = 1 - Math.pow(1 - k, 3);
    drops.forEach(({ m, dir, r }) => { m.position.set(0, 0.1 + sr + 0.25, 0).addScaledVector(dir, 0.15 + r * kk); m.position.y -= (t - seg.start) * 0.05; }); });
}
let lever = null;
if (SHOT === 'bruch') { // rote Notbremse auf dem Tisch
  const nb = new THREE.Group(); nb.position.set(0.62, 0.96, 0.3); tb.add(nb);
  add(new THREE.Mesh(rbox(0.22, 0.12, 0.16, 0.03), phys({ color: '#ffd23a', roughness: 0.3, clearcoat: 1 })), nb, [0, 0.06, 0]);
  lever = new THREE.Group(); lever.position.set(0, 0.12, 0); nb.add(lever);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 12), chrome), lever, [0, 0.1, 0]);
  add(new THREE.Mesh(capsule(0.03, 0.1), phys({ color: '#ff2a2a', roughness: 0.2, clearcoat: 1 })), lever, [0, 0.22, 0], [0, 0, Math.PI / 2]);
  const lbl = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#ff2a2a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.font = 'bold 40px "Nunito","Open Sans",sans-serif'; g.textAlign = 'center'; g.fillText('NOTBREMSE', w / 2, 46); });
  add(new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.05), new THREE.MeshBasicMaterial({ map: lbl })), nb, [0, 0.06, 0.081], null, null, false);
  ANIM.push((t) => { const k = Math.min(1, Math.max(0, (t - wt('ziehen', 2) - 0.1) / 0.35)); lever.rotation.x = -0.5 + 1.6 * (1 - Math.pow(1 - k, 3)); });
}
// Kleinkram auf dem Tisch
const beaker = new THREE.Group(); beaker.position.set(0.95, 0.96, 0.25); tb.add(beaker);
add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.2, 24, 1, true), phys({ color: '#fff', transparent: true, opacity: 0.25, roughness: 0, side: THREE.DoubleSide })), beaker, [0, 0.1, 0]);
add(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.11, 24), phys({ color: '#6bea3a', roughness: 0.1, clearcoat: 1, emissive: new THREE.Color('#6bea3a'), emissiveIntensity: 0.25 })), beaker, [0, 0.06, 0]);

// ---------- Pflanze im weißen Topf (rechts vorne) ----------
const pot = new THREE.Group(); pot.position.set(3.1, 0, 2.2); room.add(pot);
add(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.6, 40), white), pot, [0, 0.3, 0]);
add(new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.025, 10, 48), aeroGreen), pot, [0, 0.5, 0], [Math.PI / 2, 0, 0]);
for (let i = 0; i < 14; i++) {
  const a = rnd() * Math.PI * 2, rr = rnd() * 0.22;
  add(new THREE.Mesh(sphere(0.17 + rnd() * 0.1, 32), leaf), pot, [Math.cos(a) * rr, 0.75 + rnd() * 0.55, Math.sin(a) * rr], null, [1, 1.3, 1]);
}

// ================= DER PROFESSOR (aus lib.js) =================
const prof = makeProfessor({ hook: 'point', labor: 'tinker', bruch: 'sad' }[SHOT] || 'point');
const PP = { hook: [[-0.75, 0, 1.1], 0.3], bruch: [[-0.55, 0, 1.2], 0.15], labor: [[1.12, 0, -0.78], -0.2] }[SHOT] || [[-0.75, 0, 1.1], 0.3];
prof.position.set(...PP[0]); prof.rotation.y = PP[1]; prof.scale.setScalar(1.05);
scene.add(prof);

// Kontaktschatten (weiche dunkle Flecken direkt unter Objekten, wie echte Umgebungsverdeckung)
const blobTex = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const blob = (x, z, sx, sz, rotY = 0, op = 1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: op }));
  m.rotation.set(-Math.PI / 2, 0, rotY); m.position.set(x, 0.004, z); m.scale.set(sx, sz, 1); scene.add(m); };
blob(PP[0][0], PP[0][2] + 0.05, 1.3, 1.0, 0, 0.9);                                 // Professor
blob(1.35, 0.1, 2.6, 1.4, 0.22, 0.85);                               // Labortisch
blob(-2.9, -2.85, 2.4, 1.2, -0.25, 0.8);                             // Aquarium
blob(3.0, -3.1, 2.0, 0.9, 0.3, 0.8);                                 // Regal
blob(3.1, 2.2, 1.0, 1.0, 0, 0.8);                                    // Pflanze
// dunkle Kante an der Wand/Boden-Fuge
const edge = canvasTex(4, 128, (g) => { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(0,0,0,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 128); });
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(RX * 2, 0.8), new THREE.MeshBasicMaterial({ map: edge, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(0, 0.003, ZB + 0.55); scene.add(m); }

// ================= LICHT =================
// 1) Sonne: kommt von hinten rechts durchs Fenster, wirft die Rahmen-Schatten auf den Boden
const sunTarget = new THREE.Vector3(0.5, 0, 1.5);
const sunDir = new THREE.Vector3(5, 4.2, -9).normalize();
const sunL = new THREE.DirectionalLight(SHOT === 'bruch' ? '#c8d4e4' : SHOT === 'labor' ? '#ffcf90' : '#ffd9a8', SHOT === 'bruch' ? 0.9 : 6.0);
sunL.position.copy(sunTarget).addScaledVector(sunDir, 30); sunL.target.position.copy(sunTarget); scene.add(sunL.target);
sunL.castShadow = true; sunL.shadow.mapSize.set(4096, 4096);
Object.assign(sunL.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 5, far: 70 });
sunL.shadow.radius = 3; sunL.shadow.bias = -0.0003; sunL.shadow.normalBias = 0.02; scene.add(sunL);
// 2) Himmelslicht durchs Fenster: großes, kühles Flächenlicht in der Fensteröffnung (weich, ohne harte Schatten)
const skyPanel = new THREE.RectAreaLight('#cfe9ff', 3.0, winR - winL, winT - winB);
skyPanel.position.set(0, (winB + winT) / 2, ZB + 0.25); skyPanel.lookAt(0, 1.2, 6); scene.add(skyPanel);
// 3) Deckenlampen: neutralweißes Flächenlicht von oben
[[-2, 0], [2, 0], [-2, 4], [2, 4], [0, -2.5]].forEach(([x, z]) => {
  const l = new THREE.RectAreaLight('#f3f8ff', 3.0, 0.8, 0.8); l.position.set(x, RH - 0.06, z); l.lookAt(x, 0, z); scene.add(l);
});
// 4) Dezentes Aufhelllicht von vorne (wie eine Reflektor-Bounce am Set) + Raumgrundhelligkeit
const bounce = new THREE.RectAreaLight('#fff1e0', 2.0, 3, 2.4); bounce.position.set(0.5, 1.8, 7); bounce.lookAt(-0.5, 1.5, 0); scene.add(bounce);
scene.add(new THREE.HemisphereLight('#dff1ff', '#e9e2d6', 0.12));
// Kantenlicht (Rim) von hinten rechts: trennt den Professor cinematisch vom Fenster
const rimL = new THREE.SpotLight('#ffe7c2', 70, 9, 0.5, 0.6, 1.5); rimL.position.set(2.2, 3.4, -2.6); rimL.target.position.set(PP[0][0], 1.5, PP[0][2]); if (SHOT === 'bruch') rimL.intensity = 12; scene.add(rimL, rimL.target);

// Lichtstrahlen (leichter Dunst im Sonnenlicht)
{
  const corners = [[winL, winB], [winR, winB], [winR, winT], [winL, winT]].map(([x, y]) => new THREE.Vector3(x, y, ZB + 0.1));
  const ground = corners.map((c) => c.clone().addScaledVector(sunDir, -c.y / sunDir.y));
  const v = [...corners, ...ground]; const pos = []; const alpha = [];
  const quad = (a, b, c, d) => [a, b, c, a, c, d].forEach((i) => { pos.push(v[i].x, v[i].y, v[i].z); alpha.push(i < 4 ? 1 : 0); });
  quad(0, 1, 5, 4); quad(1, 2, 6, 5); quad(2, 3, 7, 6); quad(3, 0, 4, 7);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(alpha, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'attribute float a; varying float va; void main(){ va = a; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'varying float va; void main(){ gl_FragColor = vec4(vec3(1.0,0.93,0.78) * 0.018 * va, 1.0); }' });
  scene.add(new THREE.Mesh(g, m));
}

// Umgebungs-Map aus dem Raum selbst (echte Spiegelungen)
const cubeRT = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType });
const cubeCam = new THREE.CubeCamera(0.1, 500, cubeRT); cubeCam.position.set(0.2, 1.6, 2.5);
cubeCam.update(renderer, scene);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromCubemap(cubeRT.texture).texture;
cubeCam.update(renderer, scene);
scene.environment = pmrem.fromCubemap(cubeRT.texture).texture;
scene.environmentIntensity = 0.32;

outdoor.forEach((o) => o.traverse((m) => { if (m.material && m.material.isMeshStandardMaterial) { m.material.envMap = skyEnv; m.material.envMapIntensity = 1.0; } }));
// ================= RENDER =================
const GRADE = {
  hook:  {},
  labor: { warm: [0.05, 0.02, -0.035], cool: [0.0, -0.005, 0.01], sat: 1.08, bloom: [0.15, 0.5, 1.6] },                                  // wärmer, goldenes Licht
  bruch: { desat: 0.72, contrast: 1.05, cool: [-0.02, 0.0, 0.05], warm: [-0.01, 0.0, 0.02], vignette: 0.55, bloom: [0.1, 0.4, 1.6] }, // grau-blau, entsättigt
}[SHOT] || {};
const focusP = new THREE.Vector3(PP[0][0], 1.6, PP[0][2]);
const composer = makeComposer(renderer, scene, camera, { focus: VIDEO ? null : camera.position.distanceTo(focusP), ...GRADE });
scene.updateMatrixWorld(true);
const TB = (x, y, z) => tb.localToWorld(V(x, y, z));
const MON = (x, y, z) => mon.localToWorld(V(x, y, z));
const head = V(PP[0][0], 1.9 * 1.05, PP[0][2]);
const la = prof.userData.la, ra = prof.userData.ra, hd = prof.userData.head, h0 = hd.rotation.clone(), ra0 = ra.rotation.clone(), la0 = la.rotation.clone();
let CAMS = null;
if (SHOT === 'labor') {
  ANIM.push((t) => { ra.rotation.x = ra0.x + Math.sin(t * 8) * 0.12; ra.rotation.z = ra0.z + Math.sin(t * 8 + 1) * 0.06; la.rotation.x = la0.x + Math.sin(t * 2.3) * 0.05; hd.rotation.y = h0.y + Math.sin(t * 1.4) * 0.12; });
  const ML = (x, y, z) => model.localToWorld(V(x, y, z));
  ANIM.push((t) => { if (outTrain) outTrain.position.x = -20 + (t - ((window.__seg || { start: 0 }).start + 3.75)) * 55; });
  CAMS = [
    { f: (u) => ({ pos: lerpV(V(0.35, 1.6, 5.9), V(0.45, 1.6, 5.3), u), at: V(0.95, 1.4, 0), fov: 44 }) },                       // Totale Labor
    { f: (u) => ({ pos: MON(0.08, 0.75, 2.85 - 0.25 * u), at: MON(0.02, 0.55, 0), fov: 40 }) },                                   // Monitor: Teststrecke 1984
    { f: (u) => ({ pos: lerpV(V(-1.2, 1.7, 3.2), V(-1.0, 1.75, 2.6), u), at: V(-1.5, 2.6, -24), fov: 46 }) },                     // Fenster: Transrapid fährt draußen vorbei
    { f: (u) => ({ pos: TB(0.65, 1.45, 1.3 - 0.15 * u), at: TB(-0.1, 1.2, 0.1), fov: 30 }) },                                  // Hände + Funken am Modell
    { f: (u) => ({ pos: MON(-0.3, 0.7, 2.2 - 0.2 * u), at: MON(0, 0.55, 0), fov: 40 }) },                                    // Besucherzähler
    { f: (u) => ({ pos: MON(0.1, 0.8, 2.85 - 0.25 * u), at: MON(0.02, 0.55, 0), fov: 40 }) },                                     // Plan Hbf -> Flughafen
    { f: (u) => ({ pos: V(0.8 - 0.08 * u, 1.8, 2.5), at: head.clone().add(V(0, -0.3, 0)), fov: 36 }) },                        // Professor
    { f: (u) => ({ pos: MON(-0.05, 0.7, 1.75 - 0.2 * u), at: MON(-0.05, 0.62, 0), fov: 38 }) },                              // 1,85 Mrd. €
    { f: (u) => ({ pos: TB(0.6 - 0.6 * u, 1.24, 0.75), at: TB(-0.25 - 0.4 * u, 1.18, 0.12), fov: 34 }) },                       // am Modell entlang
  ];
}

if (SHOT === 'bruch') {
  ANIM.push((t) => { const seg = window.__seg || { start: 0, end: 10 }; const u = Math.min(1, (t - seg.start) / (seg.end - seg.start)); hd.rotation.x = h0.x + 0.15 * u; hd.rotation.y = h0.y + Math.sin(t * 0.7) * 0.05; });
  const SC = TB(-0.45, 0.96 + 0.1 + 0.42, 0.15);
  const LV = () => lever.getWorldPosition(V(0, 0, 0));
  CAMS = [
    { f: (u) => ({ pos: MON(0.08, 0.75, 2.85 - 0.25 * u), at: MON(0.02, 0.55, 0), fov: 40 }) },                                       // Bayern hält fest
    { f: (u) => ({ pos: MON(-0.3, 0.7, 2.3 - 0.2 * u), at: MON(0, 0.55, 0), fov: 40 }) },                                      // München protestiert
    { f: (u) => ({ pos: V(-0.2, 1.7, 5.6 - 0.3 * u), at: head.clone().add(V(0, -0.45, 0)), fov: 34 }) },                         // traurig, nah
    { f: (u) => { const a = 0.25 + 0.3 * u; return { pos: SC.clone().add(V(Math.sin(a) * 1.4, 0.15, Math.cos(a) * 1.4)), at: SC, fov: 36 }; } }, // Riss in der Kugel
    { f: (u) => ({ pos: MON(0.06, 0.72, 2.8 - 0.25 * u), at: MON(0.02, 0.55, 0), fov: 40 }) },                                      // Kosten explodieren
    { f: (u) => ({ pos: lerpV(V(0.45, 1.75, 7.8), V(0.4, 1.72, 7.0), u), at: V(0.5, 1.55, 0), fov: 48 }) },                     // Totale, Push
    { f: (u) => ({ pos: MON(0.1, 0.68, 1.75 - 0.2 * u), at: MON(0.05, 0.58, 0), fov: 38 }) },                                    // 3,4 Mrd.
    { f: (u) => ({ pos: V(-0.1, 0.8, 4.4 - 0.15 * u), at: V(-0.55, 1.45, 1.2), fov: 44 }) },                                   // Untersicht Professor
    { f: (u) => ({ pos: LV().add(V(0.25, 0.12, 0.45 - 0.05 * u)), at: LV().add(V(0, 0.08, 0)), fov: 36 }) },                    // Notbremse
    { f: (u) => ({ pos: MON(-0.25, 0.75, 2.4), at: MON(0, 0.55, 0), fov: 40 }) },                                                 // GESTOPPT
  ];
}

const camAt = CAMS ? cutter(camera, CAMS, (window.__seg || { start: 0 }).start) : null;
window.__renderAt = (t) => { ANIM.forEach((f) => f(t)); if (camAt) camAt(t); composer.render(); if (window.__updateSubs) window.__updateSubs(t); };
const q = new URLSearchParams(location.search);
if (q.has('raw')) { renderer.render(scene, camera); } else if (VIDEO) { window.__renderAt(window.__seg.start); } else { composer.render(); composer.render(); }
if (!VIDEO && window.__updateSubs) window.__updateSubs(99);
window.__done = true;
