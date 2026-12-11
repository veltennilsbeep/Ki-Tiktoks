// Standbild-Renderer „Die Fernbedienung“: ?scene=<name>&w=&h=
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { N8AOPass } from 'n8ao';
import { MODES, GRADE } from './art.js';
import { loadTextures } from './assets.js';
import { buildPlaces } from './places.js';
import { bindScenes, stage, SCENES } from './scenes.js';
import { loadTimeline } from './timeline.js';
import { bindStory, computeStory, frameAt, SHOTS } from './story.js';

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

const scene = new THREE.Scene();
// Himmelskuppel (folgt der Kamera) mit Sonnenglühen
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunCol: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 vp; void main(){ vp=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform vec3 top,hor,sunCol,sunDir; varying vec3 vp; void main(){ vec3 d=normalize(vp); float h=clamp(d.y,0.,1.);
    vec3 c=mix(hor,top,pow(h,0.5)); if(d.y<0.) c=mix(hor,hor*0.75,clamp(-d.y*4.,0.,1.));
    float s=max(dot(d,normalize(sunDir)),0.); c+=sunCol*(pow(s,6.)*0.25+pow(s,60.)*0.5+pow(s,900.)*2.5);
    gl_FragColor=vec4(c,1.); }` }));
sky.renderOrder = -1; scene.add(sky);
const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
const key = new THREE.DirectionalLight(0xffffff, 1); key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.radius = 3; scene.add(key, key.target);
const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1); scene.add(hemi);
const rim = new THREE.DirectionalLight(0xffffff, 0.3); scene.add(rim);

await loadTimeline();
const WD = buildPlaces(scene); WD.makeShafts(MODES); bindScenes(WD); bindStory(WD); computeStory();
const cam = new THREE.PerspectiveCamera(46, W / H, 0.05, 2000);
const composer = new EffectComposer(renderer); if (q.get("rp") === "1") composer.addPass(new RenderPass(scene, cam));
const ao = new N8AOPass(scene, cam, W, H); Object.assign(ao.configuration, { aoRadius: 0.8, distanceFalloff: 0.4, intensity: 1.5, gammaCorrection: false, halfRes: false, aoSamples: 12, denoiseSamples: 6 }); composer.addPass(ao);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), GRADE.bloom, 0.5, 0.82); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, c: { value: GRADE.contrast }, s: { value: GRADE.saturation }, v: { value: GRADE.vignette }, sep: { value: 0 }, warm: { value: GRADE.warm }, fl: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float c,s,v,sep,warm,fl; varying vec2 vUv;
  void main(){ vec3 col=texture2D(tDiffuse,vUv).rgb; col=(col-.5)*c+.5; float l=dot(col,vec3(.299,.587,.114)); col=mix(vec3(l),col,s);
   col*=mix(vec3(1.0-warm*0.5,1.0,1.0+warm*0.5), vec3(1.0+warm,1.0,1.0-warm), smoothstep(0.2,0.8,l));
   if(sep>0.){ vec3 sp=vec3(l*1.07+.08,l*.94+.05,l*.76+.02); col=mix(col,sp,sep); }
   vec2 d=vUv-.5; d.x*=.75; col*=1.-v*smoothstep(.25,.85,length(d)*1.4);
   col=mix(col,vec3(1.),fl); gl_FragColor=vec4(clamp(col,0.,1.),1.); }`
}); composer.addPass(grade);
if (q.get('aa') !== 'none') composer.addPass(new SMAAPass(W, H));

function setMode(m) {
  const L = MODES[m];
  key.color.set(L.key[0]); key.intensity = L.key[1]; hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2];
  rim.color.set(L.rim[0]); rim.intensity = L.rim[1]; scene.environmentIntensity = L.env;
  skyU.top.value.set(L.sky[0]); skyU.hor.value.set(L.sky[1]); skyU.sunCol.value.set(L.sky[2]); skyU.sunDir.value.set(...L.keyDir);
  WD.hallLights.forEach(l => l.visible = m === 'hall'); WD.officeLights.forEach(l => l.visible = m === 'day');
  WD.deskLamp.intensity = m === 'night' ? 3.5 : 0; WD.cityOffice.userData.setNight(m === 'night'); WD.cityHall.userData.setNight(false);
  WD.shaftsHall.visible = m === 'hall'; WD.shaftsOffice.visible = m === 'day';
  renderer.toneMappingExposure = L.exposure; ao.configuration.intensity = L.ao ?? 1.5; grade.uniforms.v.value = L.vignette; bloom.strength = L.bloom; grade.uniforms.c.value = L.contrast; grade.uniforms.s.value = L.saturation; grade.uniforms.warm.value = L.warm;
  return L;
}
function draw(c) {
  const L = setMode(c.mode);
  cam.position.copy(c.pos); sky.position.copy(c.pos); cam.fov = c.fov || 46; cam.aspect = W / H;
  const dist = c.pos.distanceTo(c.target); cam.near = THREE.MathUtils.clamp(dist * 0.01, 0.02, 1); cam.far = 2000; cam.updateProjectionMatrix(); cam.up.set(0, 1, 0); cam.lookAt(c.target);
  const fx = c.fx || {}; if (fx.shake) { const t = c.t || 0; cam.rotateZ(Math.sin(t * 90) * 0.012 * fx.shake); cam.rotateX(Math.sin(t * 73) * 0.01 * fx.shake); }
  grade.uniforms.fl.value = fx.flash || 0; grade.uniforms.sep.value = fx.sep || 0;
  const sh = c.shot; let center = c.target, sd = dist;
  if (sh) { if (!sh.shadowC) { sh.shadowC = c.target.clone(); sh.shadowD = dist; } center = sh.shadowC; sd = sh.shadowD; }
  const size = THREE.MathUtils.clamp(sd * 2.6, 10, 26); const dir = new THREE.Vector3(...L.keyDir).normalize();
  key.target.position.copy(center); key.position.copy(center).addScaledVector(dir, 60);
  Object.assign(key.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 140 }); key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = (2 * size / 4096) * 1.6; key.shadow.bias = -0.0002;
  rim.position.copy(c.target).add(new THREE.Vector3(...L.rimDir).multiplyScalar(30)); rim.target.position.copy(c.target); scene.add(rim.target);
  ao.configuration.aoRadius = THREE.MathUtils.clamp(dist * 0.1, 0.35, 2.2); ao.configuration.distanceFalloff = ao.configuration.aoRadius * 0.5;
  composer.render();
}
window.renderScene = (name) => { const c = stage(name); draw(c); };
window.renderFrame = (n) => { const t = n / 30; const c = frameAt(t); c.t = t; draw(c); return { shot: c.shot.idx }; };
window.SHOTS_INFO = () => SHOTS().map(s => [s.t0, s.t1, s.idx, 0, false]);
window.SCENE_NAMES = Object.keys(SCENES);
window.ready = true;
