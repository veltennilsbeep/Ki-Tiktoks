import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { N8AOPass } from 'n8ao';
import { PAL, LIGHT, NIGHT, GRADE, FOG } from './art.js';
import { loadTextures } from './assets.js';
import { loadTimeline } from './timeline.js';
import { buildWorld } from './world.js';
import { computeCues, stageFrame, C } from './story.js';
import { buildShots, camAt, bindWorld, SHOTS } from './shots.js';

const q = new URLSearchParams(location.search);
const W = +(q.get('w') || 1080), H = +(q.get('h') || 1920);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = GRADE.exposure;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

await document.fonts.load('bold 80px Poppins').catch(() => {});
await loadTextures();
await loadTimeline();

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(FOG.color, FOG.density);
const skyU = { top: { value: new THREE.Color(PAL.skyTop) }, hor: { value: new THREE.Color(PAL.skyHor) } };
const bg = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, fog: false, depthWrite: false, uniforms: skyU,
  vertexShader: 'varying vec3 vp; void main(){ vp=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform vec3 top,hor; varying vec3 vp; void main(){ float h=clamp(vp.y*1.4,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,0.6)),1.); }'
}));
scene.add(bg);
const clouds = new THREE.Group(); scene.add(clouds);
{ const cm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.55, fog: false }); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2 + r() * 0.2, R = 600 + r() * 150, y = 110 + r() * 180; const g = new THREE.Group(); g.position.set(Math.cos(a) * R, y, Math.sin(a) * R);
    for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(18 + r() * 18, 12, 8), cm); m.position.set((k - 2.5) * 18 + r() * 8, r() * 10, r() * 15); m.scale.y = 0.65; g.add(m); } g.lookAt(0, y, 0); clouds.add(g); } }
// Sterne + Mond (nur nachts)
const stars = new THREE.Group(); scene.add(stars);
{ let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const sm = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
  for (let i = 0; i < 260; i++) { const th = r() * Math.PI * 2, ph = 0.12 + r() * 1.3; const m = new THREE.Mesh(new THREE.SphereGeometry(0.6 + r() * 1.1, 5, 4), sm); m.position.set(Math.cos(th) * Math.cos(ph) * 800, Math.sin(ph) * 800, Math.sin(th) * Math.cos(ph) * 800); stars.add(m); }
  const moon = new THREE.Mesh(new THREE.SphereGeometry(26, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff4d6, fog: false })); moon.position.set(-300, 420, -560); stars.add(moon); }
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = LIGHT.env;

const key = new THREE.DirectionalLight(LIGHT.keyColor, LIGHT.key);
key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.04; key.shadow.radius = 3;
scene.add(key, key.target);
const hemi = new THREE.HemisphereLight(LIGHT.hemiSky, LIGHT.hemiGround, LIGHT.hemi); scene.add(hemi);
const fill = new THREE.DirectionalLight(LIGHT.fillColor, LIGHT.fill); fill.position.set(...LIGHT.fillDir).multiplyScalar(100); scene.add(fill);
const rim = new THREE.DirectionalLight(LIGHT.rimColor, LIGHT.rim); rim.position.set(...LIGHT.rimDir).multiplyScalar(100); scene.add(rim);

const WD = buildWorld(scene);
computeCues(); bindWorld(WD); buildShots();
window.SHOTS_INFO = () => SHOTS.map(s => [s.t0, s.t1, s.sent, s.idx, s.reused]);
window.CUES = () => C;

const cam = new THREE.PerspectiveCamera(46, W / H, 0.05, 2000);
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, cam));
const ao = new N8AOPass(scene, cam, W, H); ao.configuration.aoRadius = 1.0; ao.configuration.distanceFalloff = 0.5; ao.configuration.intensity = 1.5; ao.configuration.gammaCorrection = false; ao.configuration.halfRes = true;
composer.addPass(ao);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), GRADE.bloom, 0.6, 0.82); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, c: { value: GRADE.contrast }, s: { value: GRADE.saturation }, v: { value: GRADE.vignette }, b: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float c,s,v,b; varying vec2 vUv;
  void main(){ vec3 col=texture2D(tDiffuse,vUv).rgb*b; col=(col-.5)*c+.5; float l=dot(col,vec3(.299,.587,.114)); col=mix(vec3(l),col,s);
   vec2 d=vUv-.5; d.x*=.75; col*=1.-v*smoothstep(.25,.85,length(d)*1.4); gl_FragColor=vec4(clamp(col,0.,1.),1.); }`
});
composer.addPass(grade);

// Licht-Modus: 'day' | 'night' | 'room' | 'tower'
const cDay = { top: new THREE.Color(PAL.skyTop), hor: new THREE.Color(PAL.skyHor), fog: new THREE.Color(FOG.color) };
const cNight = { top: new THREE.Color(PAL.nightTop), hor: new THREE.Color(PAL.nightHor), fog: new THREE.Color(PAL.nightFog) };
function setMode(m) {
  const night = m !== 'day'; const L = night ? NIGHT : LIGHT;
  skyU.top.value.copy(night ? cNight.top : cDay.top); skyU.hor.value.copy(night ? cNight.hor : cDay.hor); scene.fog.color.copy(night ? cNight.fog : cDay.fog);
  scene.fog.density = night ? 0.0075 : FOG.density;
  clouds.visible = !night; stars.visible = night;
  key.color.set(L.keyColor); key.intensity = m === 'room' || m === 'tower' ? 0.0 : L.key;
  hemi.color.set(L.hemiSky); hemi.groundColor.set(L.hemiGround); hemi.intensity = m === 'room' ? 0.7 : m === 'tower' ? 1.0 : L.hemi;
  fill.color.set(L.fillColor); fill.intensity = L.fill; rim.color.set(L.rimColor); rim.intensity = L.rim;
  scene.environmentIntensity = L.env; bloom.strength = night ? 0.35 : GRADE.bloom; grade.uniforms.v.value = night ? 0.22 : GRADE.vignette;
  WD.roomLamp.intensity = m === 'room' ? 4.5 : 0; WD.roomMoon.intensity = m === 'room' ? 30 : 0;
  WD.lampLights.forEach(l => l.intensity = m === 'night' ? 6 : 0);
  return L;
}

window.renderFrame = (n) => {
  const t = n / 30;
  const st = stageFrame(WD, t);           // { mode, shake, blackout }
  const L = setMode(st.mode);
  let c = camAt(t);
  if (q.get('cam')) { const v = q.get('cam').split(',').map(Number); c = { pos: new THREE.Vector3(v[0], v[1], v[2]), target: new THREE.Vector3(v[3], v[4], v[5]), fov: v[6] || 46, shot: c.shot }; }
  cam.position.copy(c.pos); cam.fov = c.fov || 46; cam.aspect = W / H;
  const dist = c.pos.distanceTo(c.target);
  cam.near = THREE.MathUtils.clamp(dist * 0.01, 0.03, 1.5); cam.far = 2000; cam.updateProjectionMatrix();
  cam.up.set(0, 1, 0); cam.lookAt(c.target);
  if (st.shake > 0) { cam.rotateZ(Math.sin(t * 90) * 0.014 * st.shake); cam.rotateX(Math.sin(t * 73) * 0.011 * st.shake); }
  // Schatten-Frustum pro Einstellung fest
  const sh = c.shot; if (!sh.shadow) { const mid = sh.gen(0.5); const d = mid.pos.distanceTo(mid.target); sh.shadow = { center: mid.target.clone(), size: THREE.MathUtils.clamp(d * 1.4, 14, 90) }; }
  const size = sh.shadow.size, dir = new THREE.Vector3(...L.keyDir).normalize();
  key.target.position.copy(sh.shadow.center); key.position.copy(sh.shadow.center).addScaledVector(dir, size * 2 + 60);
  Object.assign(key.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: size * 4 + 200 }); key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = (2 * size / key.shadow.mapSize.x) * 1.6; key.shadow.bias = -0.0002;
  ao.configuration.aoRadius = THREE.MathUtils.clamp(dist * 0.08, 0.3, 4); ao.configuration.distanceFalloff = ao.configuration.aoRadius * 0.5;
  grade.uniforms.b.value = st.blackout ?? 1;
  composer.render();
  return { shot: [c.shot.sent, c.shot.idx] };
};
window.WD = WD; window.SCENE = scene; window.ready = true;
