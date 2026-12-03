import * as THREE from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { buildWorld } from './world.js';
import { loadChar } from './chars.js';
import { dressChar, makePhone } from './props.js';
import { buildPost } from './post.js';
import { GRADE, PAL } from './art.js';
import { detailReady } from './tex.js';
import { decorateHero } from './cast.js';
import { SHOTS } from './shots.js';

const params=new URLSearchParams(location.search);
const W=+(params.get('w')||1080), H=+(params.get('h')||1920);
const renderer=new THREE.WebGLRenderer({ antialias:true, preserveDrawingBuffer:true });
renderer.setPixelRatio(1); renderer.setSize(W,H,false); document.body.appendChild(renderer.domElement);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=GRADE.exposure; renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene(); scene.background=new THREE.Color(PAL.skyHor);
const camera=new THREE.PerspectiveCamera(40, W/H, 0.05, 1200);

// Nachbarn: Grundmodelle des Polygonmenschen, umgefärbt (alltägliche Kleidung)
const NEIGHBORS = [
  ['youngman.fbx',1.8,{ Pullover_Weiss:0x3d6f9f, Pullover_Bund:0x2d4f73, Jeans_Blau:0x4a4a52, Cappy_Rot:0x2f5a3a, Haare_Braun:0x3a2414 }],
  ['woman_3dface.fbx',1.68,{ Bluse_Pink:0x3f8f8a, Hose:0x2b3550, Schuhe:0x3a2a20, Haare:0x6b3a1e }],
];
async function init(){
  const pm=new THREE.PMREMGenerator(renderer);
  const hdrFile=params.get('hdr')||'/assets/hdri/brown_photostudio_02_1k.hdr';
  const hdr=await new HDRLoader().loadAsync(hdrFile); hdr.mapping=THREE.EquirectangularReflectionMapping;
  scene.environment=pm.fromEquirectangular(hdr).texture; scene.environmentIntensity=0.8;
  const world=await buildWorld(scene);
  const U='/assets/chars/';
  const hero=await loadChar(U+'zug_held.fbx',1.78);
  dressChar(hero,{ Jacke_Gelb:PAL.jacket, Jacke_Bund:PAL.jacketRib, Hose_Dunkel:PAL.pantsDark, Schuhe_Weiss:PAL.shoeWhite, Sohle:PAL.soleGrey, Haare_Dunkel:PAL.hairDark });
  decorateHero(hero);
  const nb=[]; for(const [f,h,col] of NEIGHBORS){ const c=await loadChar(U+f,h); dressChar(c,col); nb.push(c); scene.add(c.holder); }
  scene.add(hero.holder); const phone=makePhone(); scene.add(phone);
  const post=buildPost(renderer, scene, camera, W, H);
  window.S={ scene, camera, renderer, world, C:{ hero, man:nb[0], woman:nb[1] }, phone, post, fade:0 };
  await new Promise(r=>{ const chk=()=>{ let pending=0; scene.traverse(o=>{ if(o.material){ (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ for(const k of ['map','normalMap','aoMap']) if(m[k]&&m[k].image===undefined) pending++; }); } }); pending?setTimeout(chk,200):r(); }; chk(); });
  await detailReady();
  window.ready=true;
}
function finish(){ renderer.toneMappingExposure=window.S.exposure??GRADE.exposure; window.S.post.grade.uniforms.uFade.value=window.S.fade||0; window.S.post.composer.render(); }
window.renderShot=(name,t=0,q=0.92)=>{ window.S.exposure=null; SHOTS[name](window.S,t); finish(); return renderer.domElement.toDataURL('image/jpeg',q); };
window.renderList=(list)=>list.map(([n,t])=>window.renderShot(n,t));
let filmFrame=null, setTL=null;
window.loadFilm=async()=>{ const m=await import('./film.js'); filmFrame=m.filmFrame; setTL=m.setTimeline; return true; };
window.setTimeline=(tl)=>setTL(tl);
function frame(time){ window.S.exposure=null; filmFrame(window.S,time); finish(); }
let _px=null;
window.renderRaw=(time)=>{ frame(time); const gl=renderer.getContext(); _px=_px||new Uint8Array(W*H*4); gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,_px);
  let s=''; const CH=0x8000; for(let i=0;i<_px.length;i+=CH) s+=String.fromCharCode.apply(null,_px.subarray(i,i+CH)); return btoa(s); };
window.renderTime=(time,q=0.9)=>{ frame(time); return renderer.domElement.toDataURL('image/jpeg',q); };
window.renderTimes=(ts)=>ts.map(t=>window.renderTime(t));
init().catch(e=>{ console.log('[log] INIT ERROR '+e.stack); });
