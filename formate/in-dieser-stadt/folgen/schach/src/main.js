import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { N8AOPass } from 'n8ao';
import { PAL, LIGHT, GRADE, FOG } from './art.js';
import { loadTextures } from './assets.js';
import { loadTimeline } from './timeline.js';
import { buildWorld } from './world.js';
import { computeCues, stageFrame, C } from './story.js';
import { buildShots, camAt, bindWorld, SHOTS } from './shots.js';

const q = new URLSearchParams(location.search);
const W = +(q.get('w') || 1080), H = +(q.get('h') || 1920);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true });   // SwiftShader-Tiefenpuffer ist grob -> log. Tiefe gegen Z-Fighting/Streifen
const SS = +(q.get('ss') || 1); renderer.setSize(W, H); renderer.setPixelRatio(SS);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = GRADE.exposure;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

await loadTextures();
await loadTimeline();

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(FOG.color, FOG.density);
// Roblox-Himmel: hellblauer Verlauf + weiße Wolken
const bg = new THREE.Mesh(new THREE.SphereGeometry(3800, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, fog: false, depthWrite: false,
  uniforms: { top: { value: new THREE.Color(PAL.skyTop) }, hor: { value: new THREE.Color(PAL.skyHor) } },
  vertexShader: 'varying vec3 vp; void main(){ vp=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform vec3 top,hor; varying vec3 vp; void main(){ float h=clamp(vp.y*1.4,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,0.6)),1.); }'
}));
scene.add(bg);
{ const cm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.55, fog: false }); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2 + r() * 0.2, R = 2600 + r() * 500, y = 350 + r() * 700; const g = new THREE.Group(); g.position.set(Math.cos(a) * R, y, Math.sin(a) * R);
    for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(70 + r() * 70, 12, 8), cm); m.position.set((k - 2.5) * 70 + r() * 30, r() * 40, r() * 60); m.scale.y = 0.65; g.add(m); } g.lookAt(0, y, 0); scene.add(g); } }
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = LIGHT.env;

// Licht
const key = new THREE.DirectionalLight(LIGHT.keyColor, LIGHT.key);
key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.04; key.shadow.radius = 3;
scene.add(key, key.target);
scene.add(new THREE.HemisphereLight(LIGHT.hemiSky, LIGHT.hemiGround, LIGHT.hemi));
const fill = new THREE.DirectionalLight(LIGHT.fillColor, LIGHT.fill); fill.position.set(...LIGHT.fillDir).multiplyScalar(100); scene.add(fill);
const rim = new THREE.DirectionalLight(LIGHT.rimColor, LIGHT.rim); rim.position.set(...LIGHT.rimDir).multiplyScalar(100); scene.add(rim);

const WD = buildWorld(scene);
// Innenlicht im Rathaus (Hängelampe)
const inner = new THREE.PointLight(0xffc080, 0, 11, 1.6); WD.towns.pawn.rathaus.group.add(inner); inner.position.set(0, 2.9, -0.4);
// Material der Damen-Stadt-Fenster eigenständig machen (damit nur dort Lichter ausgehen)
WD.towns.queen.group.traverse(o => { if (o.isMesh && o.material.emissive && o.material.emissiveIntensity > 0) { o.material = o.material.clone(); o.material.userData.queenOwned = true; } });

computeCues(); bindWorld(WD); buildShots();
window.SHOTS_INFO = () => SHOTS.map(s => [s.t0, s.t1, s.sent, s.idx, s.reused]);
window.CUES = () => C;

const cam = new THREE.PerspectiveCamera(46, W / H, 0.05, 9000);
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, cam));
const ao = new N8AOPass(scene, cam, W * SS, H * SS); ao.configuration.aoRadius = 1.0; ao.configuration.distanceFalloff = 0.5; ao.configuration.intensity = 1.5; ao.configuration.gammaCorrection = false; ao.configuration.halfRes = true;
composer.addPass(ao);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), GRADE.bloom, 0.6, 0.82); composer.addPass(bloom);
composer.addPass(new OutputPass());
composer.addPass(new ShaderPass({
  uniforms: { tDiffuse: { value: null }, c: { value: GRADE.contrast }, s: { value: GRADE.saturation }, v: { value: GRADE.vignette },
    st: { value: new THREE.Vector3(...GRADE.shadowTint) }, ht: { value: new THREE.Vector3(...GRADE.highlightTint) } },
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float c,s,v; uniform vec3 st,ht; varying vec2 vUv;
  void main(){ vec3 col=texture2D(tDiffuse,vUv).rgb; float l=dot(col,vec3(.299,.587,.114));
   col*=mix(st,ht,smoothstep(.15,.75,l)); col=(col-.5)*c+.5; l=dot(col,vec3(.299,.587,.114)); col=mix(vec3(l),col,s);
   vec2 d=vUv-.5; d.x*=.75; col*=1.-v*smoothstep(.25,.85,length(d)*1.4); gl_FragColor=vec4(clamp(col,0.,1.),1.); }`
}));

// Kamera-Shake nur bei harten Einschlägen (Landung des Springers, <= 0,3 s), wenn die Kamera in der Bauernstadt ist
function hardShake(t) { let s = 0; for (const te of [C.j1Land, C.j2Land, C.j3Land, C.rookMove1]) { const d = t - te; if (d >= 0 && d < 0.3) s = Math.max(s, (1 - d / 0.3)); } return s; }

window.renderFrame = (n) => {
  const t = n / 30;
  stageFrame(WD, t);
  let c = camAt(t);
  if (q.get('cam')) { const v = q.get('cam').split(',').map(Number); const P = new THREE.Vector3(); WD.pawn.userData.anchor.getWorldPosition(P); c = { pos: P.clone().add(new THREE.Vector3(v[0], v[1], v[2])), target: P.clone().add(new THREE.Vector3(v[3], v[4], v[5])), fov: v[6] || 46, shot: c.shot }; }
  cam.position.copy(c.pos); cam.fov = c.fov || 46; cam.aspect = W / H;
  const dist = c.pos.distanceTo(c.target);
  cam.near = THREE.MathUtils.clamp(dist * 0.01, 0.05, 2);   // Near-Ebene mit Abstand skalieren -> genug Tiefenauflösung, kein Flimmern cam.far = 9000; cam.updateProjectionMatrix();
  cam.up.set(0, 1, 0); cam.lookAt(c.target);
  const hs = hardShake(t) * (dist < 60 ? 1 : 0.4);
  if (hs > 0) { cam.rotateZ(Math.sin(t * 90) * 0.012 * hs); cam.rotateX(Math.sin(t * 73) * 0.01 * hs); }
  // Schatten-Frustum pro Einstellung FEST (Mitte der Einstellung) -> kein Flimmern/Streifen durch wanderndes Schattenraster
  const sh = c.shot; if (!sh.shadow) { const mid = sh.gen(0.5); const d = mid.pos.distanceTo(mid.target); sh.shadow = { center: mid.target.clone(), size: THREE.MathUtils.clamp(d * 1.5, 34, 560) }; }
  const size = sh.shadow.size, dir = new THREE.Vector3(...LIGHT.keyDir).normalize();
  key.target.position.copy(sh.shadow.center); key.position.copy(sh.shadow.center).addScaledVector(dir, size * 2 + 200);
  Object.assign(key.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: size * 4 + 600 }); key.shadow.camera.updateProjectionMatrix();
  const texel = 2 * size / key.shadow.mapSize.x;
  key.shadow.bias = -0.0002; key.shadow.normalBias = texel * 1.6;
  // Innenlicht im Rathaus nur wenn Kamera nah am Rathaus
  const rhw = new THREE.Vector3(); WD.towns.pawn.rathaus.group.getWorldPosition(rhw);
  inner.intensity = c.pos.distanceTo(rhw) < 9 ? 4 : 0;
  ao.configuration.aoRadius = THREE.MathUtils.clamp(dist * 0.08, 0.4, 12); ao.configuration.distanceFalloff = ao.configuration.aoRadius * 0.5;
  composer.render();
  return { shot: [c.shot.sent, c.shot.idx] };
};
if (q.get('noshadow')) key.castShadow = false;
if (q.get('noao')) ao.enabled = false;
window.WD = WD; window.SCENE = scene; window.ready = true;
