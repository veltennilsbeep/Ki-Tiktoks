import * as THREE from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { buildCabin, buildCabinLights, buildHall, buildShaft } from './world.js';
import { loadChar } from './chars.js';
import { dressChar } from './props.js';
import { buildPost } from './post.js';
import { SHOTS, PREVIEW } from './shots.js';
import { filmFrame, setTimeline } from './film.js';
import { GRADE, PAL, LIGHT } from './art.js';
import { detailReady, detailTex } from './tex.js';
import { decorateHero, decorateMedic, makePhone } from './cast.js';

const params=new URLSearchParams(location.search);
const W=+(params.get('w')||1080), H=+(params.get('h')||1920);
const renderer=new THREE.WebGLRenderer({ antialias:true, preserveDrawingBuffer:true });
renderer.setPixelRatio(1); renderer.setSize(W,H,false); document.body.appendChild(renderer.domElement);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=GRADE.exposure; renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x1a1c20);
const camera=new THREE.PerspectiveCamera(40, W/H, 0.03, 90);

async function init(){
  const pm=new THREE.PMREMGenerator(renderer);
  const hdr=await new HDRLoader().loadAsync('/assets/hdri/brown_photostudio_02_1k.hdr'); hdr.mapping=THREE.EquirectangularReflectionMapping;
  scene.environment=pm.fromEquirectangular(hdr).texture; scene.environmentIntensity=1.0;
  const cabin=await buildCabin(scene); const lights=buildCabinLights(scene, cabin.cab);
  const hall=await buildHall(scene); const shaft=buildShaft(scene);
  // Figuren: einmal definiert, überall gleich
  const U='/assets/chars/Claude outputs/';
  const [hero, m1, m2]=await Promise.all([ loadChar(U+'bank_held.fbx',1.78), loadChar(U+'youngman.fbx',1.82), loadChar(U+'woman_3dface.fbx',1.70) ]);
  dressChar(hero,{ Pullover_Weiss:PAL.jacket, Pullover_Bund:PAL.jacketRib, Jeans_Blau:PAL.jeansBeige, Schuhe_Braun:PAL.shoeBlack, Sohle:PAL.soleW, Haare_Braun:PAL.hairDark }, [/Cappy/]);
  dressChar(m1,{ Pullover_Weiss:PAL.medicWhite, Pullover_Bund:PAL.medicRib, Jeans_Blau:PAL.medicWhite, Schuhe_Braun:PAL.medicShoe, Sohle:0x9a9a96, Haare_Braun:0x6b4a2a }, [/Cappy/]);
  dressChar(m2,{ Bluse_Pink:PAL.medicWhite, Hose:PAL.medicWhite, Schuhe:PAL.medicShoe, Haare:0x2b1a10 });
  decorateHero(hero); decorateMedic(m1); decorateMedic(m2);
  for(const c of [hero,m1,m2]) scene.add(c.holder);
  const phone=makePhone(); scene.add(phone);
  const post=buildPost(renderer, scene, camera, W, H);
  window.S={ scene, camera, renderer, cabin, lights, hall, shaft, C:{hero,m1,m2}, phone, post, fade:0 };
  await new Promise(r=>{ const chk=()=>{ let pending=0; scene.traverse(o=>{ if(o.material){ (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ for(const k of ['map','normalMap','aoMap']) if(m[k]&&m[k].image===undefined) pending++; }); } }); pending?setTimeout(chk,200):r(); }; chk(); });
  await detailReady();
  window.ready=true;
}
window.renderShot=(name,t,q=0.92)=>{ window.S.exposure=null; SHOTS[name](window.S,t); renderer.toneMappingExposure=window.S.exposure??GRADE.exposure; window.S.post.grade.uniforms.uFade.value=window.S.fade||0;
  window.S.post.composer.render(); return renderer.domElement.toDataURL('image/jpeg',q); };
window.renderList=(list)=>list.map(([n,t])=>window.renderShot(n,t));
window.PREVIEW=PREVIEW;
window.setTimeline=setTimeline;
function frame(time){ window.S.exposure=null; filmFrame(window.S,time); renderer.toneMappingExposure=window.S.exposure??GRADE.exposure;
  window.S.post.grade.uniforms.uFade.value=window.S.fade||0; window.S.post.composer.render(); }
let _px=null;
window.renderRaw=(time)=>{ frame(time); const gl=renderer.getContext(); _px=_px||new Uint8Array(W*H*4); gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,_px);
  let s=''; const CH=0x8000; for(let i=0;i<_px.length;i+=CH) s+=String.fromCharCode.apply(null,_px.subarray(i,i+CH)); return btoa(s); };
window.renderTime=(time,q=0.9)=>{ frame(time); return renderer.domElement.toDataURL('image/jpeg',q); };
window.renderTimes=(ts)=>ts.map(t=>window.renderTime(t));
init().catch(e=>{ console.log('[log] INIT ERROR '+e.stack); });
