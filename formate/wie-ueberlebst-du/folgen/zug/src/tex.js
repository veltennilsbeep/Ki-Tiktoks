import * as THREE from 'three';
import { PAL, LIGHT } from './art.js';

// Poly-Haven-Texturen (Farbe, Normal, ARM); Kachelgröße in Metern über Welt-UVs
// Verfügbare Poly-Haven-Texturen (assets/textures/available.json, von scripts/tex_index.sh erzeugt)
const AVAIL = await fetch('/assets/textures/available.json').then(r=>r.json()).catch(()=>({}));
const pick = (...ids)=>{ for(const i of ids) if(AVAIL[i]) return i; return ids[ids.length-1]; };
const resOf = id => AVAIL[id] || '1k';
// Poly-Haven-Texturen (Farbe, Normal, ARM); Kachelgröße in Metern über Welt-UVs
const T = (ids, o)=>{ const id=pick(...ids); return { id, res:resOf(id), ...o }; };
export const TEX = {
  paintRed:  T(['painted_metal_02','metal_plate_02'], { tile:2.0, tint:PAL.trainRed, metal:true, rough:0.45, flatten:0.9, nscale:0.12, brushed:true }),
  paintWhite:T(['painted_metal_02','metal_plate_02'], { tile:2.0, tint:PAL.trainWhite, metal:true, rough:0.45, flatten:0.92, nscale:0.12, brushed:true }),
  paintGrey: T(['metal_plate_02'], { tile:1.6, tint:PAL.trainGrey, metal:true, rough:0.55, flatten:0.8, nscale:0.2 }),
  roof:      T(['metal_plate_02'], { tile:1.2, tint:PAL.roof, metal:true, rough:0.6, flatten:0.6 }),
  under:     T(['metal_plate','metal_plate_02'], { tile:0.8, tint:PAL.under, metal:true, rough:0.7, flatten:0.5 }),
  dark:      T(['metal_plate'], { tile:0.6, tint:PAL.trainDark, metal:true, rough:0.55, flatten:0.7 }),
  wallIn:    T(['plaster_grey_04'], { tile:1.8, tint:PAL.wallIn, flatten:0.75 }),
  wallInLow: T(['metal_plate_02'], { tile:1.4, tint:PAL.wallInLow, metal:true, rough:0.6, flatten:0.85 }),
  ceiling:   T(['ceiling_interior'], { tile:1.4, tint:PAL.ceiling }),
  floor:     T(['rubber_tiles','dirty_carpet'], { tile:1.2, tint:PAL.floor }),
  seat:      T(['fabric_pattern_07','poly_wool_herringbone'], { tile:0.5, tint:PAL.seat }),
  seatRed:   T(['fabric_pattern_07','poly_wool_herringbone'], { tile:0.5, tint:PAL.seatAccent }),
  seatShell: T(['metal_plate_02'], { tile:1.0, tint:PAL.seatShell, metal:true, rough:0.5, flatten:0.85 }),
  steel:     T(['metal_plate_02'], { tile:1.0, tint:PAL.pole, metal:true, rough:0.35, flatten:0.92, nscale:0.1, brushed:true }),
  desk:      T(['metal_plate'], { tile:0.6, tint:PAL.desk, rough:0.7, flatten:0.8 }),
  deskTop:   T(['metal_plate'], { tile:0.5, tint:PAL.deskTop, rough:0.6, flatten:0.8 }),
  cabSeat:   T(['fabric_leather_01'], { tile:0.4, tint:PAL.cabSeat }),
  rail:      T(['rusty_metal_02','metal_plate'], { tile:0.8, tint:PAL.rail, metal:true, rough:0.55, flatten:0.4 }),
  sleeper:   T(['brown_planks_03','dark_wood'], { tile:1.0, tint:PAL.sleeper, rough:0.9 }),
  ballast:   T(['rocks_ground_02','granite_tile'], { tile:1.6, tint:PAL.ballast }),
  ground:    T(['leaves_forest_ground','forest_ground_04','granite_tile'], { tile:3.0, tint:0xffffff }),
  bark:      T(['bark_platanus','japanese_camphor_bark','dark_wood'], { tile:1.2, tint:0xffffff }),
  rock:      T(['coast_sand_rocks_02','granite_tile'], { tile:2.0, tint:PAL.rock }),
};
const L = new THREE.TextureLoader(); const cache = {};
function load(path, srgb){ if(cache[path]) return cache[path];
  const t = L.load(path); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=8; if(srgb) t.colorSpace=THREE.SRGBColorSpace; return cache[path]=t; }
export function texSet(id,res){ const b=`/assets/textures/${id}/${id}_`;
  return { map:load(`${b}diff_${res}.jpg`,true), normal:load(`${b}nor_gl_${res}.jpg`), arm:load(`${b}arm_${res}.jpg`) }; }
const matCache={};
export function texMat(key, extra={}){
  const k=key+JSON.stringify(extra); if(matCache[k]) return matCache[k];
  const d=TEX[key], t=texSet(d.id,d.res);
  const m=new THREE.MeshStandardMaterial({ flatShading:!!d.flatShade, map:t.map, normalMap:t.normal, aoMap:t.arm, roughnessMap:t.arm,
    metalnessMap:d.metal?t.arm:null, metalness:d.metal?1:0, roughness:d.rough??1, color:d.tint??0xffffff,
    envMapIntensity:LIGHT.env, aoMapIntensity:0.8, normalScale:new THREE.Vector2(0.8,0.8), ...extra });
  if(d.brushed){ m.roughnessMap=null; m.aoMap=null; m.metalnessMap=null; m.metalness=0.85; }
  if(d.flatten){ m.onBeforeCompile=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\n '+(d.brushed?'float br=fract(sin(floor(vMapUv.x*1400.)*12.9898+floor(vMapUv.y*6.)*3.1)*43758.5453); float br2=fract(sin(floor(vMapUv.x*260.)*7.13)*1234.5);':'float br=0.5,br2=0.5;')+' diffuseColor.rgb=mix(diffuseColor.rgb, diffuse*(0.82+0.5*(dot(diffuseColor.rgb,vec3(.333))/max(dot(diffuse,vec3(.333)),.01)-0.5)*0.0), '+d.flatten.toFixed(2)+'); diffuseColor.rgb*=0.93+0.07*br+0.06*br2;'); };
    m.customProgramCacheKey=()=>'flat'+key; m.aoMapIntensity=0.4; m.normalScale.set(d.nscale??0.4,d.nscale??0.4); }
  m.userData.tile=d.tile; return matCache[k]=m; }

// Welt-UVs: planare Projektion je Fläche nach dominanter Normalenachse, in Metern / Kachel
export function worldUV(geo, tile){
  const g = geo.index ? geo.toNonIndexed() : geo;
  const p=g.attributes.position, n=g.attributes.normal, uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){ const ax=Math.abs(n.getX(i)), ay=Math.abs(n.getY(i)), az=Math.abs(n.getZ(i));
    let u,v; if(ay>=ax&&ay>=az){u=p.getX(i);v=p.getZ(i);} else if(ax>=az){u=p.getZ(i);v=p.getY(i);} else {u=p.getX(i);v=p.getY(i);}
    uv[2*i]=u/tile; uv[2*i+1]=v/tile; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv,2)); return g; }

// Box in Metern mit Textur (Mittelpunkt x,y,z)
export function tbox(key, w,h,d, x,y,z, extra){ const m=texMat(key,extra);
  const g=worldUV(new THREE.BoxGeometry(w,h,d).translate(x,y,z), m.userData.tile);
  const mesh=new THREE.Mesh(g,m); mesh.castShadow=mesh.receiveShadow=true; return mesh; }

// Graustufen-Detailkarte (Mittelwert 0.5) aus einer Stofftextur – für getönte Kleidung
const detailCache={};
export function detailTex(id){ if(detailCache[id]) return detailCache[id];
  const img=new Image(); const cv=document.createElement('canvas'); const t=new THREE.CanvasTexture(cv);
  t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=8;
  t.ready=new Promise(res=>{ img.onload=()=>{ cv.width=img.width; cv.height=img.height; const c=cv.getContext('2d'); c.drawImage(img,0,0);
    const d=c.getImageData(0,0,cv.width,cv.height); const a=d.data; let s=0; const n=a.length/4; const lum=new Float32Array(n);
    for(let i=0;i<n;i++){ lum[i]=0.299*a[4*i]+0.587*a[4*i+1]+0.114*a[4*i+2]; s+=lum[i]; } const mean=s/n;
    for(let i=0;i<n;i++){ const v=Math.max(0,Math.min(255, 128+ (lum[i]-mean)*1.0)); a[4*i]=a[4*i+1]=a[4*i+2]=v; }
    c.putImageData(d,0,0); t.needsUpdate=true; res(); }; });
  img.src=`/assets/textures/${id}/${id}_diff_1k.jpg`; return detailCache[id]=t; }
export function detailReady(){ return Promise.all(Object.values(detailCache).map(t=>t.ready)); }
