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
import { computeCues, stageFrame, C, FREEZES } from './story.js';
import { buildShots, camAt, bindWorld, SHOTS } from './shots.js';

const q = new URLSearchParams(location.search);
const W = +(q.get('w') || 1080), H = +(q.get('h') || 1920);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = GRADE.exposure;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.localClippingEnabled = true;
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
key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.04; key.shadow.radius = 3;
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
const ao = new N8AOPass(scene, cam, W, H); ao.configuration.aoRadius = 1.0; ao.configuration.distanceFalloff = 0.5; ao.configuration.intensity = 2.2; ao.configuration.gammaCorrection = false; ao.configuration.halfRes = false; ao.configuration.aoSamples = 16; ao.configuration.denoiseSamples = 8;
composer.addPass(ao);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), GRADE.bloom, 0.5, 0.86); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, c: { value: GRADE.contrast }, s: { value: GRADE.saturation }, v: { value: GRADE.vignette }, b: { value: 1 }, sep: { value: 0 }, fl: { value: 0 }, bd: { value: 0 }, asp: { value: W / H } },
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float c,s,v,b,sep,fl,bd,asp; varying vec2 vUv;
  float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){ vec2 uv=vUv;
   // Foto-Standbild: Bild leicht verkleinert in weißem Rand
   if(bd>0.){ float m=0.045*bd; vec2 mm=vec2(m, m*asp); uv=(vUv-mm)/(1.-2.*mm); }
   vec3 col=texture2D(tDiffuse,uv).rgb*b; col=(col-.5)*c+.5; float l=dot(col,vec3(.299,.587,.114)); col=mix(vec3(l),col,s);
   // Sepia / vergilbtes Foto (Rückblende)
   if(sep>0.){ float L=dot(col,vec3(.299,.587,.114)); vec3 sp=vec3(L*1.07+.10,L*.92+.06,L*.72+.02); sp=mix(sp,vec3(.93,.86,.70),.12); sp+= (hash(vUv*vec2(1080.,1920.))-.5)*.05; col=mix(col,sp,sep); }
   vec2 d=vUv-.5; d.x*=.75; col*=1.-(v+sep*.25)*smoothstep(.25,.85,length(d)*1.4);
   col=mix(col,vec3(1.),fl);
   if(bd>0.){ float m=0.045*bd; vec2 mm=vec2(m, m*asp); if(vUv.x<mm.x||vUv.x>1.-mm.x||vUv.y<mm.y*1.6||vUv.y>1.-mm.y) col=vec3(.965,.955,.93); }
   gl_FragColor=vec4(clamp(col,0.,1.),1.); }`
});
composer.addPass(grade);

// Licht-Modus: 'day' (draußen) | 'hallDay' | 'hallNight' | 'room' (Abend) | 'indoor' (Oma, Tag)
const cDay = { top: new THREE.Color(PAL.skyTop), hor: new THREE.Color(PAL.skyHor), fog: new THREE.Color(FOG.color) };
const cNight = { top: new THREE.Color(PAL.nightTop), hor: new THREE.Color(PAL.nightHor), fog: new THREE.Color(PAL.nightFog) };
function setMode(m) {
  const night = m === 'hallNight' || m === 'room'; const L = night ? NIGHT : LIGHT;
  skyU.top.value.copy(night ? cNight.top : cDay.top); skyU.hor.value.copy(night ? cNight.hor : cDay.hor); scene.fog.color.copy(night ? cNight.fog : cDay.fog);
  scene.fog.density = m === 'day' ? FOG.density : 0.0; clouds.visible = !night; stars.visible = night;
  key.color.set(L.keyColor); key.intensity = m === 'room' || m === 'indoor' ? 0.0 : m === 'hallNight' ? 1.6 : L.key;
  hemi.color.set(L.hemiSky); hemi.groundColor.set(L.hemiGround); hemi.intensity = m === 'room' ? 0.55 : m === 'indoor' ? 0.75 : m === 'hallDay' ? 1.0 : m === 'hallNight' ? 0.42 : L.hemi;
  fill.color.set(L.fillColor); fill.intensity = m === 'indoor' ? 0.45 : L.fill; rim.color.set(L.rimColor); rim.intensity = m === 'day' ? L.rim : 0.25;
  scene.environmentIntensity = m === 'hallNight' ? 0.2 : m === 'room' ? 0.3 : L.env; bloom.strength = night ? 0.32 : GRADE.bloom; grade.uniforms.v.value = night ? 0.24 : GRADE.vignette;
  WD.roomLamp.intensity = m === 'room' ? 5 : 0; WD.roomFill.intensity = m === 'room' ? 1.6 : 0;
  WD.hallLamps.forEach(o => { if (o.isLight) o.intensity = m === 'hallDay' ? 9 : 0; else o.material.emissiveIntensity = m === 'hallDay' ? 1.0 : 0.05; });
  WD.hallSky.material.color.set(m === 'hallNight' ? 0x1a2550 : 0xcfe4ff);
  WD.omaLights.forEach(l => l.intensity = m === 'indoor' ? 3.5 : 0);
  return L;
}

window.renderFrame = (n) => {
  let t = n / 30;
  for (const [a, d] of FREEZES) if (t >= a && t < a + d) { t = a; break; }   // Foto-Standbild
  const st = stageFrame(WD, n / 30, t);   // { mode, shake, blackout, sepia, flash, border }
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
  grade.uniforms.b.value = st.blackout ?? 1; grade.uniforms.sep.value = st.sepia || 0; grade.uniforms.fl.value = st.flash || 0; grade.uniforms.bd.value = st.border || 0;
  WD.updateLeaves(n / 30, sh.shadow.center, st.leaves ?? false);
  composer.render();
  return { shot: [c.shot.sent, c.shot.idx] };
};
window.WD = WD; window.SCENE = scene; window.ready = true;
