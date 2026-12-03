import * as THREE from 'three';
import { PAL, LIGHT } from './art.js';

// Poly-Haven-Texturen (Farbe, Normal, ARM); Kachelgröße in Metern über Welt-UVs
export const TEX = {
  steel:    { id:'metal_plate_02',   res:'1k', tile:1.6, tint:PAL.steel, metal:true, rough:0.42, flatten:0.94, nscale:0.15, brushed:true },
  steelDoor:{ id:'metal_plate_02',   res:'1k', tile:1.6, tint:PAL.steelDoor, metal:true, rough:0.4, flatten:0.94, nscale:0.15, brushed:true },
  steelDark:{ id:'metal_plate_02',   res:'1k', tile:0.8, tint:PAL.steelDark, metal:true, rough:0.6, flatten:0.6 },
  panel:    { id:'metal_plate',      res:'1k', tile:0.6, tint:PAL.panel, metal:true, rough:0.5, flatten:0.85 },
  floor:    { id:'granite_tile',     res:'1k', tile:0.9, tint:PAL.floorTint, rough:0.6 },
  ceiling:  { id:'metal_plate_02',   res:'1k', tile:0.9, tint:PAL.ceilTint, metal:true, rough:0.7, flatten:0.6 },
  hallFloor:{ id:'marble_01',        res:'2k', tile:2.4, tint:PAL.hallFloor },
  hallWall: { id:'plaster_grey_04',  res:'2k', tile:2.6, tint:PAL.hallWall, flatten:0.72 },
  hallCeil: { id:'ceiling_interior', res:'1k', tile:1.8, tint:PAL.hallCeil },
  wood:     { id:'dark_wood',        res:'1k', tile:1.6, tint:PAL.wood, rough:0.75 },
  shaft:    { id:'plaster_grey_04',  res:'2k', tile:2.0, tint:PAL.shaft },
  carpet:   { id:'dirty_carpet',     res:'1k', tile:1.5, tint:0x6f7f95 },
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
  const m=new THREE.MeshStandardMaterial({ map:t.map, normalMap:t.normal, aoMap:t.arm, roughnessMap:t.arm,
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
