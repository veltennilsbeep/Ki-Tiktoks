import * as THREE from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { buildWorld } from './world.js';
import { loadChar } from './chars.js';
import { dressChar } from './props.js';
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

// Fahrgäste: Grundmodelle des Polygonmenschen, umgefärbt (alltägliche Kleidung)
const PASSENGERS = [
  ['woman_3dface.fbx',1.68,{ Bluse_Pink:0x3f8f8a, Hose:0x2b3550, Schuhe:0x3a2a20, Haare:0x6b3a1e }],
  ['oldman.fbx',1.74,{ Sakko_Schwarz:0x6b5844, Hose_Grau:0x4a4a4e, Hemd:0xe8e2d4, Krawatte_Rot:0x2a4f7a }],
  ['youngman.fbx',1.8,{ Pullover_Weiss:0x7a2f8f, Pullover_Bund:0x5a2068, Jeans_Blau:0x2b3d6b, Cappy_Rot:0x1f7a3a, Haare_Braun:0x3a2414 }],
  ['woman_3dface.fbx',1.66,{ Bluse_Pink:0xd9624a, Hose:0x3b3b42, Schuhe:0x111111, Haare:0x1a120c }],
  ['bank_verkaeufer.fbx',1.8,{ Sakko_Schwarz:0x2a3346, Hose_Grau:0x2a2a30, Hemd:0xcfe0f0, Krawatte_Rot:0x8a1b1b }],
  ['woman_3dface.fbx',1.7,{ Bluse_Pink:0xe8d27a, Hose:0x5b4636, Schuhe:0x6b3a1e, Haare:0xb98a4a }],
  ['youngman.fbx',1.76,{ Pullover_Weiss:0x3d7fbf, Pullover_Bund:0x2d5f8f, Jeans_Blau:0x3a3a3a, Cappy_Rot:0xd04020, Haare_Braun:0x1a120c }],
  ['oldman.fbx',1.72,{ Sakko_Schwarz:0x3b4a3a, Hose_Grau:0x6a6458, Hemd:0xf2efe6, Krawatte_Rot:0x7a5a1a }],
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
  const pax=[]; const noP=params.get('nopax');
  if(!noP) for(const [f,h,col] of PASSENGERS){ const c=await loadChar(U+f,h); dressChar(c,col); pax.push(c); scene.add(c.holder); }
  scene.add(hero.holder);
  const post=buildPost(renderer, scene, camera, W, H);
  window.S={ scene, camera, renderer, world, C:{ hero }, pax, post, fade:0 };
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
