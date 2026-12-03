import * as THREE from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { buildWorld } from './world.js';
import { loadChar } from './chars.js';
import { dressChar } from './props.js';
import { buildPost } from './post.js';
import { GRADE, PAL } from './art.js';
import { detailReady } from './tex.js';
import { furnish } from './furnish.js';

const params=new URLSearchParams(location.search);
const W=+(params.get('w')||1080), H=+(params.get('h')||1920);
const renderer=new THREE.WebGLRenderer({ antialias:true, preserveDrawingBuffer:true });
renderer.setPixelRatio(1); renderer.setSize(W,H,false); document.body.appendChild(renderer.domElement);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=GRADE.exposure; renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene(); scene.background=new THREE.Color(PAL.skyHor);
const camera=new THREE.PerspectiveCamera(40, W/H, 0.05, 1200);
const dk=(h,k=0.75)=>new THREE.Color(h).multiplyScalar(k).getHex();
const BOOT={ Schuhe_Weiss:PAL.boot, Schuhe:PAL.boot, Sohle:PAL.bootSole };
const CAST=[
  ['hero','held.fbx',1.80,{ Jacke_Gelb:PAL.jacket, Jacke_Bund:PAL.jacketRib, Hose_Dunkel:PAL.pantsDark, Haare_Dunkel:PAL.hairDark, Muetze:PAL.hat, Muetze_Bund:dk(PAL.hat), Handschuhe:PAL.glove, Rucksack:PAL.pack, ...BOOT }],
  ['w1','wanderer_m.fbx',1.84,{ Jacke_Gelb:PAL.w1Jacket, Jacke_Bund:dk(PAL.w1Jacket), Hose_Dunkel:0x2a2c34, Haare_Dunkel:0x2a1a10, Muetze:PAL.w1Hat, Muetze_Bund:dk(PAL.w1Hat), Rucksack:PAL.w1Pack, ...BOOT }],
  ['w2','wanderer_f.fbx',1.68,{ Bluse_Pink:PAL.w2Jacket, Hose:PAL.w2Pants, Haare:0x6b3a1e, Muetze:PAL.w2Hat, Muetze_Bund:dk(PAL.w2Hat), Rucksack:PAL.w2Pack, ...BOOT }],
  ['w3','wanderer_m.fbx',1.78,{ Jacke_Gelb:PAL.w3Jacket, Jacke_Bund:dk(PAL.w3Jacket), Hose_Dunkel:0x30343c, Haare_Dunkel:0x4a2a14, Muetze:PAL.w3Hat, Muetze_Bund:dk(PAL.w3Hat), Rucksack:PAL.w3Pack, Muetze_Bommel:0xd8c040, ...BOOT }],
];
async function init(){
  const pm=new THREE.PMREMGenerator(renderer);
  const hdr=await new HDRLoader().loadAsync('/assets/hdri/brown_photostudio_02_1k.hdr'); hdr.mapping=THREE.EquirectangularReflectionMapping;
  scene.environment=pm.fromEquirectangular(hdr).texture; scene.environmentIntensity=0.7;
  const world=await buildWorld(scene); furnish(world);
  const C={}; for(const [k,f,h,col] of CAST){ const c=await loadChar('/assets/chars/'+f,h); dressChar(c,col); C[k]=c; scene.add(c.holder); c.holder.visible=false; }
  const post=buildPost(renderer, scene, camera, W, H);
  window.S={ scene, camera, renderer, world, C, post, fade:0 };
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
window.info=()=>{ const o={}; for(const [k,v] of Object.entries(window.S.world.M)){ const b=new THREE.Box3().setFromObject(v); o[k]=[b.min.toArray().map(x=>+x.toFixed(2)),b.max.toArray().map(x=>+x.toFixed(2))]; }
  o.mats=Object.fromEntries(Object.entries(window.S.C).map(([k,c])=>[k,Object.keys(c.mats)])); return o; };
init().catch(e=>{ console.log('[log] INIT ERROR '+e.stack); });
