// Gemeinsamer Renderer fürs Schul-Format: Himmel, Licht-Modi, Post (N8AO, Bloom, Grading, Vignette, Schlüsselloch-Maske)
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { N8AOPass } from 'n8ao';

// Licht-Modi (Roblox-hell mit leicht cinematischem Licht; Grusel-Modi bleiben lesbar)
export const MODES = {
  day:      { skyTop: 0x4fa3f0, skyHor: 0xcfe9ff, fog: 0xdcecff, fogD: 0.0035, key: [0xfff1dc, 2.8, [-0.55, 0.75, 0.5]], hemi: [0xd8ecff, 0xb8a890, 1.1], fill: 0.35, rim: [0xcfe0ff, 0.5], env: 0.8, clouds: true, stars: false, vig: 0.17, bloom: 0.17, exp: 1.0, sat: 1.12, con: 1.06 },
  inside:   { skyTop: 0x4fa3f0, skyHor: 0xcfe9ff, fog: 0xdcecff, fogD: 0.002, key: [0xfff1dc, 2.4, [-0.4, 0.55, 0.7]], hemi: [0xeaf2ff, 0xc8b49a, 1.05], fill: 0.4, rim: [0xcfe0ff, 0.3], env: 0.8, clouds: true, stars: false, vig: 0.17, bloom: 0.18, exp: 1.0, sat: 1.1, con: 1.06 },
  tunnel:   { skyTop: 0x05060a, skyHor: 0x0a0c12, fog: 0x0a0c12, fogD: 0.02, key: [0xffe6c0, 0.0, [0, 1, 0]], hemi: [0x8090b0, 0x302820, 0.35], fill: 0.0, rim: [0x9ab0ff, 0.0], env: 0.25, clouds: false, stars: false, vig: 0.28, bloom: 0.3, exp: 1.0, sat: 1.0, con: 1.08 },
  fogday:   { skyTop: 0xbccfc8, skyHor: 0xdfe8e0, fog: 0xd6e2da, fogD: 0.024, key: [0xfff4e0, 1.6, [-0.4, 0.85, 0.4]], hemi: [0xe6f0ea, 0x8a9a78, 1.25], fill: 0.35, rim: [0xe0eeff, 0.35], env: 0.7, clouds: false, stars: false, vig: 0.2, bloom: 0.2, exp: 1.02, sat: 1.05, con: 1.04 },
  fognight: { skyTop: 0x0c1428, skyHor: 0x1e2c48, fog: 0x24344f, fogD: 0.028, key: [0xa8bcff, 1.3, [0.4, 0.9, 0.3]], hemi: [0x7080b8, 0x2a2c38, 1.0], fill: 0.2, rim: [0xa8b8ff, 0.55], env: 0.3, clouds: false, stars: false, vig: 0.28, bloom: 0.35, exp: 1.05, sat: 1.0, con: 1.06 },
  night:    { skyTop: 0x070d24, skyHor: 0x24305e, fog: 0x161e3e, fogD: 0.006, key: [0x9ab0ff, 1.1, [0.5, 0.8, -0.4]], hemi: [0x5a6ab8, 0x1a1a30, 0.7], fill: 0.25, rim: [0xa8b8ff, 0.5], env: 0.3, clouds: false, stars: true, vig: 0.25, bloom: 0.35, exp: 1.05, sat: 1.0, con: 1.06 },
  storm:    { skyTop: 0x46525e, skyHor: 0x9aa4aa, fog: 0x8a949a, fogD: 0.007, key: [0xdde4ea, 1.1, [-0.4, 0.8, 0.4]], hemi: [0xb8c4cc, 0x5a5a50, 1.15], fill: 0.3, rim: [0xcfe0ff, 0.35], env: 0.5, clouds: false, stars: false, vig: 0.24, bloom: 0.2, exp: 1.0, sat: 0.98, con: 1.06 },
  dusk:     { skyTop: 0x3a4a8a, skyHor: 0xffa070, fog: 0xe0a080, fogD: 0.0035, key: [0xffa060, 2.2, [0.9, 0.22, -0.45]], hemi: [0xb8a8d8, 0x6a4a40, 0.95], fill: 0.25, rim: [0xffc890, 0.7], env: 0.5, clouds: true, stars: false, vig: 0.22, bloom: 0.32, exp: 1.0, sat: 1.12, con: 1.05 },
  under:    { skyTop: 0x0a3a4a, skyHor: 0x1a6a80, fog: 0x13586c, fogD: 0.028, key: [0x9ae0ff, 1.2, [0.1, 1, 0.2]], hemi: [0x6ac0d8, 0x0a2a34, 1.3], fill: 0.2, rim: [0x9ae0ff, 0.4], env: 0.4, clouds: false, stars: false, vig: 0.3, bloom: 0.3, exp: 1.05, sat: 1.0, con: 1.04 },
  dawn:     { skyTop: 0x6a8ad0, skyHor: 0xffc89a, fog: 0xf0d0b8, fogD: 0.004, key: [0xffc890, 2.2, [0.8, 0.3, -0.3]], hemi: [0xd8d0f0, 0x9a8070, 1.0], fill: 0.3, rim: [0xffd8b0, 0.6], env: 0.6, clouds: true, stars: false, vig: 0.2, bloom: 0.25, exp: 1.0, sat: 1.1, con: 1.05 },
};

export async function createEngine() {
  const q = new URLSearchParams(location.search);
  const W = +(q.get('w') || 720), H = +(q.get('h') || 1280);
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true });
  renderer.setSize(W, H); renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  document.body.appendChild(renderer.domElement);
  await document.fonts.load('bold 80px Poppins').catch(() => {});

  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0xdcecff, 0.0035);
  const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, uniforms: skyU,
    vertexShader: 'varying vec3 vp; void main(){ vp=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top,hor; varying vec3 vp; void main(){ float h=clamp(vp.y*1.4,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,0.6)),1.); }' }));
  scene.add(sky);
  const clouds = new THREE.Group(); scene.add(clouds);
  { const cm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.55, fog: false }); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2 + r() * 0.2, R = 600 + r() * 150, y = 90 + r() * 160; const g = new THREE.Group(); g.position.set(Math.cos(a) * R, y, Math.sin(a) * R);
      for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(18 + r() * 18, 12, 8), cm); m.position.set((k - 2.5) * 18 + r() * 8, r() * 10, r() * 15); m.scale.y = 0.65; g.add(m); } g.lookAt(0, y, 0); clouds.add(g); } }
  const stars = new THREE.Group(); scene.add(stars);
  { let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const sm = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
    for (let i = 0; i < 260; i++) { const th = r() * Math.PI * 2, ph = 0.12 + r() * 1.3; const m = new THREE.Mesh(new THREE.SphereGeometry(0.6 + r() * 1.1, 5, 4), sm); m.position.set(Math.cos(th) * Math.cos(ph) * 800, Math.sin(ph) * 800, Math.sin(th) * Math.cos(ph) * 800); stars.add(m); }
    const moon = new THREE.Mesh(new THREE.SphereGeometry(26, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff4d6, fog: false })); moon.position.set(-300, 380, -560); stars.add(moon); }

  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 2.8); key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.radius = 3; scene.add(key, key.target);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1); scene.add(hemi);
  const fill = new THREE.DirectionalLight(0xf0f6ff, 0.35); fill.position.set(80, 45, 60); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xcfe0ff, 0.5); scene.add(rim);

  const cam = new THREE.PerspectiveCamera(46, W / H, 0.05, 1500);
  const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam));
  const ao = new N8AOPass(scene, cam, W, H); Object.assign(ao.configuration, { aoRadius: 1, distanceFalloff: 0.5, intensity: 1.5, gammaCorrection: false, halfRes: false, aoSamples: 16, denoiseSamples: 8 }); composer.addPass(ao);
  // Tiefenunschärfe (Nils 10.12.: Fokus soll automatisch auf das Wichtige fliegen) – nur in Nah-/Halbnah-Einstellungen, dezent
  // eigene Tiefen-Pass: lineare Kameradistanz in eine Float-Textur (funktioniert mit logarithmicDepthBuffer und Instancing)
  const depthRT = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const depthMat = new THREE.ShaderMaterial({ side: THREE.DoubleSide,
    vertexShader: '#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying float vD;\nvoid main(){\n#include <begin_vertex>\n#include <project_vertex>\nvD=-mvPosition.z;\n#include <logdepthbuf_vertex>\n}',
    fragmentShader: '#include <logdepthbuf_pars_fragment>\nvarying float vD;\nvoid main(){\n#include <logdepthbuf_fragment>\ngl_FragColor=vec4(vD/100.,0.,0.,1.);\n}' });
  const dof = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tDepth: { value: depthRT.texture }, focus: { value: 5 }, ap: { value: 0 }, maxb: { value: 0.006 }, asp: { value: W / H } },
    vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D tDiffuse,tDepth; uniform float focus,ap,maxb,asp; varying vec2 vUv;
    float coc(vec2 u){ float d=texture2D(tDepth,u).r*100.; return clamp(ap*abs(d-focus)/max(d,0.05),0.,maxb); }
    void main(){ float c0=coc(vUv); vec4 acc=texture2D(tDiffuse,vUv); float wsum=1.;
      for(int i=0;i<24;i++){ float a=float(i)*2.39996; float r=sqrt(float(i)+.5)/sqrt(24.); vec2 o=vec2(cos(a),sin(a)*asp)*r*c0; vec2 u=vUv+o;
        float cs=coc(u); float w=cs>=c0*r*0.8?1.:cs/(c0*r+1e-4); acc+=texture2D(tDiffuse,u)*w; wsum+=w; }
      gl_FragColor=acc/wsum; }` });
  dof.uniforms.tDepth.value = depthRT.texture; composer.addPass(dof);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.17, 0.5, 0.86); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, c: { value: 1.06 }, s: { value: 1.1 }, v: { value: 0.17 }, sep: { value: 0 }, key: { value: 0 }, asp: { value: W / H }, blackout: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float c,s,v,sep,key,asp,blackout; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec3 col=texture2D(tDiffuse,vUv).rgb; col=(col-.5)*c+.5; float l=dot(col,vec3(.299,.587,.114)); col=mix(vec3(l),col,s);
      col=mix(col, col*vec3(1.035,1.0,0.965), smoothstep(.45,1.,l)); col=mix(col, col*vec3(0.965,1.0,1.04), 1.-smoothstep(0.,.45,l)); col=mix(col, col*col*(3.-2.*col), 0.18);
      if(sep>0.){ float L=dot(col,vec3(.299,.587,.114)); vec3 sp=vec3(L*1.07+.08,L*.95+.05,L*.8+.02); sp+=(hash(vUv*vec2(1080.,1920.))-.5)*.04; col=mix(col,sp,sep); }
      vec2 d=vUv-.5; d.x*=.75; col*=1.-(v+sep*.2)*smoothstep(.25,.85,length(d)*1.4);
      if(key>0.){ vec2 p=(vUv-vec2(.5,.56)); p.y/=asp; float circ=length(p-vec2(0.,.06))-.2; vec2 q=p-vec2(0.,-.1); float slot=max(abs(q.x)-.07-q.y*(-.25), abs(q.y)-.16);
        float hole=min(circ,slot); float m=smoothstep(0.,.012,hole); col=mix(col, vec3(0.012,0.01,0.008), m*key); }
      col=mix(col, vec3(0.), blackout);
      gl_FragColor=vec4(clamp(col,0.,1.),1.); }` });
  composer.addPass(grade);

  function setMode(name, o = {}) {
    const m = { ...MODES[name], ...o };
    skyU.top.value.set(m.skyTop); skyU.hor.value.set(m.skyHor); scene.fog.color.set(m.fog); scene.fog.density = m.fogD;
    key.color.set(m.key[0]); key.intensity = m.key[1]; m._dir = m.key[2];
    hemi.color.set(m.hemi[0]); hemi.groundColor.set(m.hemi[1]); hemi.intensity = m.hemi[2];
    fill.intensity = m.fill; rim.color.set(m.rim[0]); rim.intensity = m.rim[1]; const rd = m.rimDir || [0.55, 0.55, -1]; rim.position.set(...rd).multiplyScalar(100);
    scene.environmentIntensity = m.env; clouds.visible = m.clouds; stars.visible = m.stars;
    grade.uniforms.v.value = m.vig; grade.uniforms.s.value = m.sat; grade.uniforms.c.value = m.con; grade.uniforms.sep.value = m.sep || 0;
    grade.uniforms.key.value = m.keyhole || 0; grade.uniforms.blackout.value = m.blackout || 0;
    bloom.strength = m.bloom; renderer.toneMappingExposure = m.exp;
    return m;
  }
  function render(c, m) {
    cam.position.copy(c.pos); cam.fov = c.fov || 46; cam.aspect = W / H;
    const dist = c.pos.distanceTo(c.target); cam.near = THREE.MathUtils.clamp(dist * 0.01, 0.05, 1.0); cam.far = 1500; cam.updateProjectionMatrix();
    cam.up.set(0, 1, 0); cam.lookAt(c.target); if (c.roll) cam.rotateZ(c.roll);
    if (m.rimCam) { const bd = c.target.clone().sub(c.pos).setY(0).normalize(); rim.position.copy(bd.multiplyScalar(100)).add(new THREE.Vector3(0, 70, 0)); }   // Gegenlicht immer von hinten (Figuren lösen sich vom Hintergrund)
    const size = c.shadow ?? THREE.MathUtils.clamp(dist * 1.4, 12, 90); const ctr = c.shadowCenter || c.target;
    const dir = new THREE.Vector3(...m._dir).normalize();
    key.target.position.copy(ctr); key.position.copy(ctr).addScaledVector(dir, size * 2 + 60);
    Object.assign(key.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: size * 4 + 200 }); key.shadow.camera.updateProjectionMatrix();
    key.shadow.normalBias = (2 * size / 4096) * 1.6; key.shadow.bias = -0.0002;
    ao.configuration.aoRadius = THREE.MathUtils.clamp(dist * 0.08, 0.3, 3); ao.configuration.distanceFalloff = ao.configuration.aoRadius * 0.5;
    // DOF: Fokus = Kamera-Ziel; Stärke nach Abstand, aus in Totalen (dist > 14) oder per c.dof = false / Zahl (Faktor)
    const df = c.dof === false ? 0 : (typeof c.dof === 'number' ? c.dof : 1);
    dof.enabled = df > 0 && dist < 16;
    if (dof.enabled) { dof.uniforms.focus.value = dist; dof.uniforms.ap.value = (window.DOFX || 1) * df * Math.min(0.016, 0.03 / dist); dof.uniforms.maxb.value = 0.0065;
      const ov = scene.overrideMaterial, bg = scene.background; scene.overrideMaterial = depthMat; renderer.setRenderTarget(depthRT); renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null); scene.overrideMaterial = ov; renderer.setClearColor(0x000000, 1); }
    composer.render();
  }
  return { scene, renderer, setMode, render, W, H, q };
}
