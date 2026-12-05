import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { N8AOPass } from 'n8ao';
import { AO, GRADE } from './art.js';

// Teal/Orange-Grading, Kontrast, Sättigung, Vignette (nach OutputPass, im sRGB-Raum)
const GradeShader = {
  uniforms:{ tDiffuse:{value:null}, uSat:{value:GRADE.saturation}, uCon:{value:GRADE.contrast}, uVig:{value:GRADE.vignette},
    uSh:{value:new THREE.Vector3(...GRADE.shadowTint)}, uHi:{value:new THREE.Vector3(...GRADE.highlightTint)}, uAspect:{value:9/16}, uFade:{value:0} },
  vertexShader:`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader:`uniform sampler2D tDiffuse; uniform float uSat,uCon,uVig,uAspect,uFade; uniform vec3 uSh,uHi; varying vec2 vUv;
    void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb; float l=dot(c,vec3(.2126,.7152,.0722));
      c=mix(vec3(l),c,uSat); c=(c-.5)*uCon+.5;
      float w=smoothstep(0.,1.,l); c*=mix(uSh,uHi,w);
      vec2 d=(vUv-.5)*vec2(1.,1./uAspect*0.5625*1.); float v=1.-uVig*pow(clamp(length(d*vec2(1.0,1.0))*1.25,0.,1.),2.2);
      c*=v; c=mix(c,vec3(0.),uFade); gl_FragColor=vec4(clamp(c,0.,1.),1.); }` };

export function buildPost(renderer, scene, camera, w, h){
  const composer=new EffectComposer(renderer); composer.setSize(w,h);
  const ao=new N8AOPass(scene, camera, w, h);
  ao.configuration.aoRadius=AO.radius; ao.configuration.distanceFalloff=AO.falloff; ao.configuration.intensity=AO.intensity;
  ao.configuration.gammaCorrection=false; ao.setQualityMode('High');
  composer.addPass(ao);
  // NaN/Inf-Schutz: einzelne kaputte Pixel (winzige Dreiecke) würden sonst über Bloom das ganze Bild schwärzen
  const clean=new ShaderPass({ uniforms:{ tDiffuse:{value:null} }, vertexShader:`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c=texture2D(tDiffuse,vUv); bvec4 n=bvec4(c.r!=c.r,c.g!=c.g,c.b!=c.b,c.a!=c.a); if(any(n)||any(greaterThan(abs(c),vec4(6e4)))) c=vec4(0.,0.,0.,1.); gl_FragColor=c; }` });
  composer.addPass(clean);
  const bloom=new UnrealBloomPass(new THREE.Vector2(w,h), GRADE.bloom, GRADE.bloomRadius, GRADE.bloomThreshold); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade=new ShaderPass(GradeShader); composer.addPass(grade);
  return { composer, ao, bloom, grade };
}
