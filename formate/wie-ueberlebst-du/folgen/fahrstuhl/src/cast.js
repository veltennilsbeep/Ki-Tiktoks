import * as THREE from 'three';
import { PAL, LIGHT } from './art.js';

// Hilfen: Körpergeometrie in Ruhepose (Meter, Figurenraum: x links, y oben, z vorne)
function bodyGeo(ch){ const ms=Object.values(ch.meshes).filter(m=>!/Detail|Kopf|Haare|Gesicht/.test(m.name)); return ms[0].geometry; }
const _rc=new THREE.Raycaster(); const _hitMesh=new WeakMap();
function hitMesh(ch){ if(_hitMesh.has(ch)) return _hitMesh.get(ch); const m=new THREE.Mesh(bodyGeo(ch),new THREE.MeshBasicMaterial({side:THREE.DoubleSide})); m.updateMatrixWorld(true); _hitMesh.set(ch,m); return m; }
function cast(ch,x,y,dir){ _rc.set(new THREE.Vector3(x,y,dir*2),new THREE.Vector3(0,0,-dir)); const h=_rc.intersectObject(hitMesh(ch),false); return h.length?h[0].point.z:null; }
export function frontZ(ch,y,x=0){ const z=cast(ch,x,y,1); return z??-1; }
export function backZ(ch,y,x=0){ const z=cast(ch,x,y,-1); return z??1; }
function ring(ch,y,dy=0.012){ const p=bodyGeo(ch).attributes.position; let sx=0,sz=0,n=0,r=0; const pts=[];
  for(let i=0;i<p.count;i++){ if(Math.abs(p.getY(i)-y)<dy && Math.abs(p.getX(i))<0.13){ pts.push([p.getX(i),p.getZ(i)]); sx+=p.getX(i); sz+=p.getZ(i); n++; } }
  const cx=sx/n, cz=sz/n; for(const [x,z] of pts) r+=Math.hypot(x-cx,z-cz); return { cx, cz, r:r/n }; }
// Objekt starr an einen Knochen hängen (Ruhepose-Position in Figurenraum)
function attach(ch,bone,obj,pos){ const j=ch.joint[bone]; obj.position.set(pos.x-j.x,pos.y-j.y,pos.z-j.z); ch.primary[bone].add(obj); obj.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } }); return obj; }
function boneFor(ch,y){ return y>ch.joint.UpperChest.y ? 'UpperChest' : y>ch.joint.Chest.y ? 'Chest' : 'middleBody'; }

// Hauptfigur: Pullover wird zur Jacke – 3D-Reißverschluss, Stehkragen, Brusttaschen-Klappen
export function decorateHero(ch){
  const jm=new THREE.MeshStandardMaterial({ color:PAL.jacket, roughness:0.85, flatShading:true, envMapIntensity:LIGHT.env });
  const rib=new THREE.MeshStandardMaterial({ color:PAL.jacketRib, roughness:0.9, flatShading:true, envMapIntensity:LIGHT.env });
  const zipM=new THREE.MeshStandardMaterial({ color:0x2a2d30, roughness:0.4, metalness:0.6, envMapIntensity:LIGHT.env });
  const pull=new THREE.MeshStandardMaterial({ color:0xc9ced3, roughness:0.3, metalness:0.9, envMapIntensity:LIGHT.env });
  const yTop=ch.joint.neck.y-0.035, yBot=ch.joint.middleBody.y-0.12;
  const N=22; for(let i=0;i<N;i++){ const y=yTop-(yTop-yBot)*(i+0.5)/N; const z=frontZ(ch,y)+0.004; if(z<0) continue;
    const seg=new THREE.Mesh(new THREE.BoxGeometry(0.011,(yTop-yBot)/N*1.35,0.006),zipM); attach(ch,boneFor(ch,y),seg,new THREE.Vector3(0,y,z)); }
  const zp=new THREE.Mesh(new THREE.BoxGeometry(0.018,0.032,0.008),pull); const yp=yTop-0.11; attach(ch,'UpperChest',zp,new THREE.Vector3(0,yp,frontZ(ch,yp)+0.009));
  /* Kragen kommt aus dem Modell (Bund am Hals) */
  if(false){
  const yc=ch.joint.neck.y-0.005, rg=ring(ch,yc);
  const col=new THREE.Mesh(new THREE.CylinderGeometry(rg.r+0.012,rg.r+0.02,0.06,18,1,true,Math.PI*0.14,Math.PI*1.72),rib); col.material.side=THREE.DoubleSide;
  attach(ch,'UpperChest',col,new THREE.Vector3(rg.cx,yc+0.01,rg.cz)); }
  // Brusttaschen-Klappen links/rechts
  for(const s of [-1,1]){ const y=ch.joint.UpperChest.y-0.1, x=s*0.1; const z=frontZ(ch,y,x)+0.003;
    const f=new THREE.Mesh(new THREE.BoxGeometry(0.085,0.026,0.008),jm); f.rotation.x=-0.18; attach(ch,'UpperChest',f,new THREE.Vector3(x,y,z)); }
  // Seitentaschen (Schräge Paspel) unten
  for(const s of [-1,1]){ const y=yBot+0.09, x=s*0.12; const z=frontZ(ch,y,x); if(z<0) continue;
    const f=new THREE.Mesh(new THREE.BoxGeometry(0.012,0.1,0.007),rib); f.rotation.z=s*0.35; attach(ch,'middleBody',f,new THREE.Vector3(x,y,z+0.002)); }
}

// Rettungskraft: großes rotes Kreuz vorne und hinten (3D-Platten)
export function decorateMedic(ch){
  const red=new THREE.MeshStandardMaterial({ color:PAL.medicCross, roughness:0.6, envMapIntensity:LIGHT.env });
  const cross=()=>{ const g=new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.12,0.038,0.007),red)); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.038,0.12,0.007),red)); return g; };
  const y=ch.joint.UpperChest.y-0.04;
  attach(ch,'UpperChest',cross(),new THREE.Vector3(0,y,frontZ(ch,y,0)+0.005));
  const yb=y+0.02; attach(ch,'UpperChest',cross(),new THREE.Vector3(0,yb,backZ(ch,yb,0)-0.005));
}

export function makePhone(){ const g=new THREE.Group();
  const body=new THREE.Mesh(new THREE.BoxGeometry(0.072,0.008,0.15),new THREE.MeshStandardMaterial({color:0x15171a,roughness:0.35,metalness:0.4,envMapIntensity:LIGHT.env})); g.add(body);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(0.064,0.138),new THREE.MeshStandardMaterial({color:0x000000,emissive:0x8fc3ff,emissiveIntensity:1.6})); scr.rotation.x=-Math.PI/2; scr.position.y=0.0042; g.add(scr);
  g.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); return g; }
