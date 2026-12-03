import * as THREE from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { buildWorld } from './world.js';
import { loadChar } from './chars.js';
import { dressChar, makePhone } from './props.js';
import { buildPost } from './post.js';
import { GRADE, PAL } from './art.js';
import { detailReady } from './tex.js';

const params=new URLSearchParams(location.search);
const W=+(params.get('w')||1080), H=+(params.get('h')||1920);
const renderer=new THREE.WebGLRenderer({ antialias:true, preserveDrawingBuffer:true });
renderer.setPixelRatio(1); renderer.setSize(W,H,false); document.body.appendChild(renderer.domElement);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=GRADE.exposure; renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene(); scene.background=new THREE.Color(PAL.skyHor);
const camera=new THREE.PerspectiveCamera(40, W/H, 0.05, 1500);

// Strandbesucher: 6 Polygonmenschen (eigene Modelle), zusätzlich umgefärbte Kopien für eine größere Menge
const CROWD = [
  ['gast_m1.fbx',1.80,{}], ['gast_f1.fbx',1.68,{}], ['gast_m2.fbx',1.84,{}], ['gast_f2.fbx',1.66,{}], ['gast_k.fbx',1.45,{}],
  ['gast_m1.fbx',1.76,{ Shirt:0x2f7fa8, Shirt_Kragen:0x255f80, Hose:0x3a3a40, Hose_Saum:0x2c2c30, Cappy:0xe0483a, Haare:0x111111 }],
  ['gast_f1.fbx',1.7,{ Shirt:0x3aa38a, Hose:0x2f3f6a, Hose_Saum:0x24305a, Haare:0x3a2010 }],
  ['gast_m2.fbx',1.78,{ Shirt:0xf2b53a, Hose:0x5a6b3a, Hose_Saum:0x485a2c, Haut:0xd09a78 }],
  ['gast_f2.fbx',1.62,{ Shirt:0xf5efe2, Shirt_Kragen:0xd8d0c0, Hose:0xe0483a, Hose_Saum:0xb83a30, Haare:0x8a5a2a, Haut:0xe8b898 }],
  ['gast_k.fbx',1.35,{ Shirt:0xf2b53a, Shirt_Kragen:0xd09a30, Hose:0x2f7fa8, Hose_Saum:0x255f80, Haare:0x111111, Haut:0x9a6a4a }],
  ['held.fbx',1.82,{ Shirt:0x9a4fc0, Shirt_Kragen:0x7a3fa0, Hose:0x2b2b30, Hose_Saum:0x202024, Haare:0x6a4020, Blume_Lila:0x2b2b30, Blume_Violett:0x2b2b30, Blume_Mitte:0x2b2b30 }],
  ['gast_m1.fbx',1.82,{ Shirt:0x6a7a3a, Hose:0xc9b48a, Hose_Saum:0xa8946a, Cappy:0x2b2b30, Haut:0x7a5038 }],
];
async function init(){
  const pm=new THREE.PMREMGenerator(renderer);
  const hdr=await new HDRLoader().loadAsync('/assets/hdri/brown_photostudio_02_1k.hdr'); hdr.mapping=THREE.EquirectangularReflectionMapping;
  scene.environment=pm.fromEquirectangular(hdr).texture; scene.environmentIntensity=0.8;
  const world=await buildWorld(scene);
  const U='/assets/chars/';
  const hero=await loadChar(U+'held.fbx',1.78); dressChar(hero,{ Shirt:0xe9e7e1, Shirt_Kragen:0xcfccc4 }); scene.add(hero.holder);
  const cafe=await loadChar(U+'cafe.fbx',1.74); dressChar(cafe,{}); scene.add(cafe.holder);
  const crowd=[]; for(const [f,h,col] of CROWD){ const c=await loadChar(U+f,h); dressChar(c,col); crowd.push(c); scene.add(c.holder); }
  const phone=makePhone(); scene.add(phone);
  // Material-Zugriff für „nass“ (dunkler, glänzender)
  hero.wetMats=[]; hero.holder.traverse(o=>{ if(o.isMesh){ (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ if(!/Augen|Iris|Pupille/.test(m.name)) hero.wetMats.push({ m, c:m.color.clone(), r:m.roughness }); }); } });
  hero.setWet=(k)=>{ for(const w of hero.wetMats){ w.m.color.copy(w.c).multiplyScalar(1-0.28*k*(/Shirt|Hose|Haare/.test(w.m.name)?1:0.4)); w.m.roughness=w.r-(w.r-0.3)*k; } };
  const post=buildPost(renderer, scene, camera, W, H);
  window.S={ scene, camera, renderer, world, C:{ hero, cafe, crowd }, phone, post, fade:0 };
  await new Promise(r=>{ const chk=()=>{ let pending=0; scene.traverse(o=>{ if(o.material){ (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ for(const k of ['map','normalMap','aoMap']) if(m[k]&&m[k].image===undefined) pending++; }); } }); pending?setTimeout(chk,200):r(); }; chk(); });
  await detailReady();
  window.ready=true;
}
function finish(){ renderer.toneMappingExposure=window.S.exposure??GRADE.exposure; window.S.post.grade.uniforms.uFade.value=window.S.fade||0; window.S.post.composer.render(); }
let filmFrame=null, setTL=null;
window.loadFilm=async()=>{ const m=await import('./film.js'); filmFrame=m.filmFrame; setTL=m.setTimeline; return true; };
window.setTimeline=(tl)=>setTL(tl);
function frame(time){ window.S.exposure=null; filmFrame(window.S,time); finish(); }
let _px=null;
window.renderRaw=(time)=>{ frame(time); const gl=renderer.getContext(); _px=_px||new Uint8Array(W*H*4); gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,_px);
  let s=''; const CH=0x8000; for(let i=0;i<_px.length;i+=CH) s+=String.fromCharCode.apply(null,_px.subarray(i,i+CH)); return btoa(s); };
window.renderTime=(time,q=0.9)=>{ frame(time); return renderer.domElement.toDataURL('image/jpeg',q); };
window.renderTimes=(ts)=>ts.map(t=>window.renderTime(t));
// freie Testkamera: renderCam(time,[pos],[tgt],fov) – Szene nach Film-Zeit, Kamera überschrieben
window.renderCam=(time,pos,tgt,fov=40)=>{ window.S.exposure=null; filmFrame(window.S,time); const c=window.S.camera; c.position.set(...pos); c.up.set(0,1,0); c.lookAt(...tgt); c.fov=fov; c.updateProjectionMatrix(); finish(); return renderer.domElement.toDataURL('image/jpeg',0.9); };
init().catch(e=>{ console.log('[log] INIT ERROR '+e.stack); });
