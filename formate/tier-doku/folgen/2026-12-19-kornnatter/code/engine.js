// Tier-Doku render engine: flat pastel shading + geometry-based outlines (id / depth / crease) + grading.
import * as THREE from 'three';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';

export const OUT_W = 1080, OUT_H = 1920;

export function createEngine({ ss = 2, linePx = 5.0, smaa = true, msaa = +(new URLSearchParams(globalThis.location?.search || '').get('msaa') || 0) } = {}) {
  const W = Math.round(OUT_W * ss), H = Math.round(OUT_H * ss);
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#bfe0f0');
  const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 60);

  const rtColor = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: msaa });   // 4× MSAA im Final-Render (Nils 18.12.: ?msaa=4)
  const nearest = { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
  const rtND = new THREE.WebGLRenderTarget(W, H, nearest);
  const rtID = new THREE.WebGLRenderTarget(W, H, nearest);

  const ndMat = new THREE.ShaderMaterial({
    vertexShader: `varying vec3 vN; varying float vZ;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vZ = -mv.z; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying vec3 vN; varying float vZ;
      void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n, vZ); }`,
    side: THREE.DoubleSide
  });
  const idVS = `void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
  const idFS = `uniform float uId; void main(){ gl_FragColor = vec4(uId, 0., 0., 1.); }`;
  const groupIds = {}; let nextId = 1;
  const idMatFor = (o) => {
    if (o.userData.idMat) return o.userData.idMat;
    const g = o.userData.lineGroup;
    const id = g ? (groupIds[g] ??= nextId++) : nextId++;
    o.userData.idMat = new THREE.ShaderMaterial({ uniforms: { uId: { value: id } }, vertexShader: idVS, fragmentShader: idFS, side: THREE.DoubleSide });
    return o.userData.idMat;
  };

  const post = new THREE.ShaderMaterial({
    uniforms: {
      tColor: { value: rtColor.texture }, tND: { value: rtND.texture }, tID: { value: rtID.texture },
      res: { value: new THREE.Vector2(W, H) }, radius: { value: linePx * ss * 0.5 },
      lineCol: { value: new THREE.Vector3(0.10, 0.10, 0.13) },
      grade: { value: new THREE.Vector3(1, 1, 1) }, gradeAdd: { value: new THREE.Vector3(0, 0, 0) },
      frame: { value: 0 }
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,0.,1.); }`,
    fragmentShader: `
      uniform sampler2D tColor, tND, tID; uniform vec2 res; uniform float radius; uniform vec3 lineCol, grade, gradeAdd; uniform float frame;
      varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      vec3 toSRGB(vec3 c){ c = clamp(c,0.,1.); return mix(c*12.92, 1.055*pow(c, vec3(1./2.4)) - 0.055, step(0.0031308, c)); }
      void main(){
        vec4 nd = texture2D(tND, vUv); float id = texture2D(tID, vUv).r;
        vec3 n = nd.xyz; float z = nd.w; if(z <= 0.0) z = 100.0;
        float idHit = 0.0, inner = 0.0;
        for(int ring=1; ring<=2; ring++){
          float r = radius * float(ring) * 0.5;
          for(int i=0;i<12;i++){
            float a = float(i)/12.0*6.2831853 + float(ring)*0.26;
            vec2 o = vec2(cos(a), sin(a)) * r / res;
            vec4 s = texture2D(tND, vUv+o); float sid = texture2D(tID, vUv+o).r;
            float sz = s.w; if(sz <= 0.0) sz = 100.0;
            if(abs(sid-id) > 0.5) idHit = 1.0;
            else if(abs(sz - z) / min(sz, z) > 0.05) inner += 1.0;
            else if(length(s.xyz) > 0.1 && length(n) > 0.1 && dot(normalize(s.xyz), normalize(n)) < 0.5) inner += 1.0;
          }
        }
        float edge = max(idHit, step(1.5, inner));
        vec3 col = toSRGB(texture2D(tColor, vUv).rgb);
        col = col * grade + gradeAdd;
        col += (hash(floor(vUv*res)) - 0.5) * (2.0/255.0);   // statisches Dithering statt Papierkorn (Nils 10.12.)
        col = mix(col, lineCol, edge);
        gl_FragColor = vec4(col, 1.0);
      }`
  });
  // SMAA als letzter Pass (Nils 12.12.: Render-Qualität wie „Die Fernbedienung“)
  const rtPost = new THREE.WebGLRenderTarget(W, H, { type: THREE.UnsignedByteType });
  const smaaPass = smaa ? new SMAAPass(W, H) : null; if (smaaPass) smaaPass.renderToScreen = true;
  const quadScene = new THREE.Scene();
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  quadScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));

  function render(frame = 0) {
    post.uniforms.frame.value = frame;
    renderer.shadowMap.needsUpdate = true;
    renderer.setRenderTarget(rtColor); renderer.render(scene, camera);
    const bg = scene.background; scene.background = null;
    const hidden = [];
    scene.traverse(o => { if (o.userData.noPass && o.visible) { o.visible = false; hidden.push(o); } });
    renderer.setClearColor(0x000000, 0);
    scene.overrideMaterial = ndMat;
    renderer.setRenderTarget(rtND); renderer.clear(); renderer.render(scene, camera);
    scene.overrideMaterial = null;
    const orig = [];
    scene.traverse(o => { if (o.isMesh && o.visible) { orig.push([o, o.material]); o.material = idMatFor(o); } });
    renderer.setRenderTarget(rtID); renderer.clear(); renderer.render(scene, camera);
    orig.forEach(([o, m]) => o.material = m);
    hidden.forEach(o => o.visible = true);
    scene.background = bg;
    if (smaaPass) { renderer.setRenderTarget(rtPost); renderer.render(quadScene, quadCam); smaaPass.render(renderer, null, rtPost); }
    else { renderer.setRenderTarget(null); renderer.render(quadScene, quadCam); }
  }

  return { THREE, renderer, scene, camera, render, post, W, H };
}

// ---------- building helpers ----------
const matCache = new Map();
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(Object.keys(opts).length ? Object.keys(opts) : '') ;
  if (!Object.keys(opts).length && matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshLambertMaterial({ color, ...opts });
  if (!Object.keys(opts).length) matCache.set(key, m);
  return m;
}
export function add(parent, geo, material, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1], opts = {}) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos); m.rotation.set(...rot);
  if (typeof scl === 'number') m.scale.setScalar(scl); else m.scale.set(...scl);
  m.castShadow = opts.cast ?? true;
  m.receiveShadow = opts.receive ?? true;
  if (opts.group) m.userData.lineGroup = opts.group;
  if (opts.noPass) m.userData.noPass = true;
  parent.add(m);
  return m;
}
export function group(parent, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1) {
  const g = new THREE.Group(); g.position.set(...pos); g.rotation.set(...rot);
  if (typeof scl === 'number') g.scale.setScalar(scl); else g.scale.set(...scl);
  parent.add(g); return g;
}
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export function canvasTex(w, h, draw, repeat = null) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
// seeded random
export function rng(seed = 1) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
// easing / helpers
export const clamp01 = x => Math.max(0, Math.min(1, x));
export const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const easeOutBack = x => { x = clamp01(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export const lerp = (a, b, t) => a + (b - a) * t;
