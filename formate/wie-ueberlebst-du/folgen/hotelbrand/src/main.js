import * as THREE from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { buildWorld } from './world.js';
import { loadChar } from './chars.js';
import { dressChar, makePhone } from './props.js';
import { buildPost } from './post.js';
import { GRADE, PAL } from './art.js';
import { detailReady } from './tex.js';
import { decorateHero } from './cast.js';
import { decorateFirefighter } from './gear.js';

const params=new URLSearchParams(location.search);
const W=+(params.get('w')||1080), H=+(params.get('h')||1920);
const renderer=new THREE.WebGLRenderer({ antialias:true, preserveDrawingBuffer:true });
renderer.setPixelRatio(1); renderer.setSize(W,H,false); document.body.appendChild(renderer.domElement);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=GRADE.exposure; renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene(); scene.background=new THREE.Color(PAL.skyHor);
const camera=new THREE.PerspectiveCamera(40, W/H, 0.03, 1500);

async function init(){
  const pm=new THREE.PMREMGenerator(renderer);
  const hdr=await new HDRLoader().loadAsync('/assets/hdri/brown_photostudio_02_1k.hdr'); hdr.mapping=THREE.EquirectangularReflectionMapping;
  scene.environment=pm.fromEquirectangular(hdr).texture; scene.environmentIntensity=0.5;
  const world=await buildWorld(scene);
  const U='/assets/chars/';
  const hero=await loadChar(U+'zug_held.fbx',1.78);
  dressChar(hero,{ Jacke_Gelb:PAL.jacket, Jacke_Bund:PAL.jacketRib, Hose_Dunkel:PAL.pantsDark, Schuhe_Weiss:PAL.shoeWhite, Sohle:PAL.soleGrey, Haare_Dunkel:PAL.hairDark });
  decorateHero(hero); scene.add(hero.holder);
  const ff=[]; for(let i=0;i<2;i++){ const c=await loadChar(U+'youngman.fbx',1.84);
    dressChar(c,{ Pullover_Weiss:PAL.ffRed, Pullover_Bund:PAL.ffRedDark, Jeans_Blau:PAL.ffRedDark, Schuhe_Braun:PAL.ffBlack, Schuhe:PAL.ffBlack, Sohle:0x111111 },[/Cappy/,/Haare/]);
    decorateFirefighter(c); scene.add(c.holder); ff.push(c); }
  const phone=makePhone(); scene.add(phone);
  const post=buildPost(renderer, scene, camera, W, H);
  window.S={ scene, camera, renderer, world, C:{ hero, ff1:ff[0], ff2:ff[1] }, phone, post, fade:0 };
  window.matNames=[hero,ff[0]].map(c=>Object.values(c.meshes).map(m=>m.name+':'+(Array.isArray(m.material)?m.material:[m.material]).map(x=>x.name).join(',')));
  await new Promise(r=>{ const chk=()=>{ let pending=0; scene.traverse(o=>{ if(o.material){ (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ for(const k of ['map','normalMap','aoMap']) if(m[k]&&m[k].image===undefined) pending++; }); } }); pending?setTimeout(chk,200):r(); }; chk(); });
  await detailReady();
  window.ready=true;
}
function finish(){ renderer.toneMappingExposure=window.S.exposure??GRADE.exposure; window.S.post.grade.uniforms.uFade.value=window.S.fade||0; window.S.post.composer.render(); }
let filmFrame=null, setTL=null, shots=null;
window.loadFilm=async()=>{ const m=await import('./film.js'); filmFrame=m.filmFrame; setTL=m.setTimeline; shots=m.SHOTS; return true; };
window.setTimeline=(tl)=>setTL(tl);
window.renderShot=async(name,t=0,q=0.92)=>{ if(!shots) await window.loadFilm(); window.S.exposure=null; shots[name](window.S,t); finish(); return renderer.domElement.toDataURL('image/jpeg',q); };
window.renderList=async(list)=>{ const o=[]; for(const [n,t] of list) o.push(await window.renderShot(n,t)); return o; };
function frame(time){ window.S.exposure=null; filmFrame(window.S,time); finish(); }
let _px=null;
window.renderRaw=(time)=>{ frame(time); const gl=renderer.getContext(); _px=_px||new Uint8Array(W*H*4); gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,_px);
  let s=''; const CH=0x8000; for(let i=0;i<_px.length;i+=CH) s+=String.fromCharCode.apply(null,_px.subarray(i,i+CH)); return btoa(s); };
window.renderTime=(time,q=0.9)=>{ frame(time); return renderer.domElement.toDataURL('image/jpeg',q); };
window.renderTimes=(ts)=>ts.map(t=>window.renderTime(t));
init().catch(e=>{ console.log('[log] INIT ERROR '+e.stack); });
