import * as THREE from 'three';
import { PAL, LIGHT } from './art.js';

// Stilisierter Low-Poly-Braunbär (facettiert, Vertex-Farben, Schnee auf dem Rücken). Blick +z, Füße bei y=0.
// Gelenke: Beine (Schulter/Hüfte) und Kopf als Pivots für Gehzyklus und Kopfbewegung.
const rnd=(s=>()=>{ s=(s*16807)%2147483647; return s/2147483647; });
function jit(g,a,seed){ const R=rnd(seed); const p=g.attributes.position; const map=new Map();
  for(let i=0;i<p.count;i++){ const k=`${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`; if(!map.has(k)) map.set(k,[(R()-0.5)*a,(R()-0.5)*a,(R()-0.5)*a]); const d=map.get(k); p.setXYZ(i,p.getX(i)+d[0],p.getY(i)+d[1],p.getZ(i)+d[2]); }
  g.computeVertexNormals(); return g; }
function part(geo,col,seed,{ snow=0.55, light=null }={}){ const g=jit(geo.toNonIndexed(),0.04,seed); const p=g.attributes.position, n=g.attributes.normal; const c=new Float32Array(p.count*3); const R=rnd(seed+1);
  const base=new THREE.Color(col), sn=new THREE.Color(0xe9eff5), lt=light?new THREE.Color(light):null, tmp=new THREE.Color();
  for(let t=0;t<p.count;t+=3){ const ny=(n.getY(t)+n.getY(t+1)+n.getY(t+2))/3; tmp.copy(base).multiplyScalar(0.85+R()*0.3);
    if(lt){ const nz=(n.getZ(t)+n.getZ(t+1)+n.getZ(t+2))/3; if(nz>0.3) tmp.lerp(lt,0.6); }
    if(ny>snow) tmp.lerp(sn,Math.min(1,(ny-snow)/0.3)*(0.5+R()*0.4));
    for(let k=0;k<3;k++){ c[(t+k)*3]=tmp.r; c[(t+k)*3+1]=tmp.g; c[(t+k)*3+2]=tmp.b; } }
  g.setAttribute('color',new THREE.BufferAttribute(c,3));
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({ vertexColors:true, flatShading:true, roughness:0.95, envMapIntensity:LIGHT.env })); m.castShadow=m.receiveShadow=true; return m; }

export function buildBear(scene){
  const g=new THREE.Group(); scene.add(g); const body=new THREE.Group(); g.add(body);
  // Rumpf + Schulterbuckel + Hinterteil
  const torso=part(new THREE.IcosahedronGeometry(0.62,1),PAL.bear,1); torso.scale.set(0.85,0.82,1.45); torso.position.set(0,1.02,0); body.add(torso);
  const hump=part(new THREE.IcosahedronGeometry(0.45,1),PAL.bear,2); hump.scale.set(0.95,0.8,1.0); hump.position.set(0,1.4,0.45); body.add(hump);
  const rump=part(new THREE.IcosahedronGeometry(0.5,1),PAL.bear,3); rump.scale.set(0.95,0.95,0.95); rump.position.set(0,1.05,-0.62); body.add(rump);
  // Kopf
  const neck=new THREE.Group(); neck.position.set(0,1.28,0.95); body.add(neck);
  const nk=part(new THREE.IcosahedronGeometry(0.34,1),PAL.bear,4); nk.scale.set(0.95,0.9,1.1); nk.position.set(0,-0.02,0.12); neck.add(nk);
  const head=new THREE.Group(); head.position.set(0,0.02,0.36); neck.add(head);
  const hd=part(new THREE.IcosahedronGeometry(0.3,1),PAL.bear,5); hd.scale.set(1.0,0.9,1.0); head.add(hd);
  const snout=part(new THREE.CylinderGeometry(0.11,0.17,0.32,8,1),PAL.bearLight,6,{ snow:2 }); snout.rotation.x=Math.PI/2; snout.position.set(0,-0.07,0.3); head.add(snout);
  const nose=new THREE.Mesh(new THREE.SphereGeometry(0.06,8,6),new THREE.MeshStandardMaterial({ color:PAL.bearNose, roughness:0.3, envMapIntensity:0.6 })); nose.scale.set(1.2,0.8,0.8); nose.position.set(0,-0.04,0.47); head.add(nose);
  for(const s of [-1,1]){ const ear=part(new THREE.IcosahedronGeometry(0.09,0),PAL.bear,7+s,{ snow:0.4 }); ear.scale.set(1,1,0.6); ear.position.set(s*0.19,0.22,-0.04); head.add(ear); }
  // Augen: dunkel, mit Reflex (leuchtet kurz im Licht auf)
  const eyeM=new THREE.MeshStandardMaterial({ color:0x080605, emissive:0xffe0a0, emissiveIntensity:0, roughness:0.15, envMapIntensity:1.0 });
  const eyes=[]; for(const s of [-1,1]){ const e=new THREE.Mesh(new THREE.SphereGeometry(0.035,8,6),eyeM); e.position.set(s*0.12,0.06,0.24); head.add(e); eyes.push(e); }
  // Beine: Pivot oben, Pranke unten
  const legs=[]; for(const [x,z,f] of [[-0.33,0.55,1],[0.33,0.55,1],[-0.32,-0.62,0],[0.32,-0.62,0]]){ const piv=new THREE.Group(); piv.position.set(x,1.0,z); body.add(piv);
    const up=part(new THREE.CylinderGeometry(f?0.17:0.2,0.14,0.62,7,1),PAL.bear,20+legs.length,{ snow:0.9 }); up.position.y=-0.3; piv.add(up);
    const knee=new THREE.Group(); knee.position.y=-0.6; piv.add(knee); const lo=part(new THREE.CylinderGeometry(0.14,0.13,0.36,7,1),PAL.bear,30+legs.length,{ snow:0.9 }); lo.position.y=-0.18; knee.add(lo);
    const paw=part(new THREE.BoxGeometry(0.26,0.1,0.32),0x3a2618,40+legs.length,{ snow:0.9 }); paw.position.set(0,-0.36,0.06); knee.add(paw); legs.push({ piv, knee, front:f }); }
  g.visible=false;
  const api={ g, body, neck, head, eyes, legs,
    // Pose: walk = Phase (rad), sp = Schrittweite 0..1, look = [yaw,pitch] Kopf, glint = Augenreflex 0..1, rear = 0..1 (Brust heben)
    pose({ walk=0, sp=0, look=[0,0], glint=0, sniff=0 }={}){ legs.forEach((l,i)=>{ const ph=walk+(i===0||i===3?0:Math.PI); const a=Math.sin(ph)*0.42*sp; l.piv.rotation.x=a; l.knee.rotation.x=Math.max(0,-Math.cos(ph))*0.5*sp*(l.front?0.6:1); });
      body.position.y=Math.abs(Math.sin(walk))*0.04*sp; body.rotation.z=Math.sin(walk)*0.03*sp;
      neck.rotation.set(look[1]+0.08*Math.sin(sniff),look[0],0); head.rotation.x=-0.1+0.06*Math.sin(sniff*1.7);
      eyeM.emissiveIntensity=glint*4; },
    set(x,y,z,ry){ g.visible=true; g.position.set(x,y,z); g.rotation.set(0,ry,0); } };
  api.pose(); return api; }
