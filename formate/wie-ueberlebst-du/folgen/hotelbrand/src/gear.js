import * as THREE from 'three';
import { PAL, LIGHT } from './art.js';

// Feuerwehr-Ausrüstung als echte 3D-Teile, starr an die Knochen des Polygonmenschen gehängt:
// Helm mit Visier und Nackenschutz, Vollmaske mit Lungenautomat, Pressluftflasche mit Gurten, Reflexstreifen, Handschuhe.
const M=(c,o={})=>new THREE.MeshStandardMaterial({ color:c, roughness:0.6, metalness:0, flatShading:true, envMapIntensity:LIGHT.env, ...o });
function boneIdx(ch,name){ return ch.skeleton.bones.findIndex(b=>b.name===name); }
// Vertices (Ruhepose, Figurenraum) deren stärkster Knochen 'name' ist
export function boneVerts(ch,name){ const bi=boneIdx(ch,name); const out=[]; const v=new THREE.Vector3();
  for(const m of Object.values(ch.meshes)){ const g=m.geometry, p=g.attributes.position, si=g.attributes.skinIndex, sw=g.attributes.skinWeight;
    for(let i=0;i<p.count;i++){ let best=-1,bw=0; for(let k=0;k<4;k++){ const w=sw.getComponent(i,k); if(w>bw){ bw=w; best=si.getComponent(i,k); } } if(best===bi) out.push(v.fromBufferAttribute(p,i).clone()); } }
  return out; }
function attach(ch,bone,obj,pos){ const j=ch.joint[bone]; obj.position.set(pos.x-j.x,pos.y-j.y,pos.z-j.z); ch.primary[bone].add(obj); obj.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } }); return obj; }
// Reflexband (gelb-silber-gelb) als offener Ring um eine Achse
function band(r,w,axis){ const g=new THREE.Group(); const y=M(PAL.reflect,{ emissive:PAL.reflect, emissiveIntensity:0.12, roughness:0.4 }), s=M(PAL.reflectSilver,{ roughness:0.25, metalness:0.6 });
  [[-w*0.36,w*0.28,y],[0,w*0.3,s],[w*0.36,w*0.28,y]].forEach(([o,ww,m])=>{ const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,ww,16,1,true),m); c.material.side=THREE.DoubleSide; c.position.y=o; g.add(c); });
  if(axis) g.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.clone().normalize()); return g; }
// Ring um einen Gliedmaßen-Knochen bei Anteil t (0 = Gelenk, 1 = Kindgelenk)
function limbBand(ch,bone,child,t,w=0.05,pad=0.012){ const a=ch.joint[bone], b=ch.joint[child]; const ax=b.clone().sub(a); const L=ax.length(); ax.normalize();
  const vs=boneVerts(ch,bone); const c=a.clone().addScaledVector(ax,L*t); let r=0,n=0; for(const v of vs){ const d=v.clone().sub(a).dot(ax); if(Math.abs(d-L*t)<w*0.8){ const rad=v.clone().sub(a).addScaledVector(ax,-d).length(); r+=rad; n++; } }
  r=n?r/n:0.05; const bd=band(r+pad,w,ax); attach(ch,bone,bd,c); return bd; }
// Ring um den Rumpf in Höhe y
function torsoBand(ch,y,w=0.06){ const vs=[...boneVerts(ch,'Chest'),...boneVerts(ch,'UpperChest'),...boneVerts(ch,'middleBody'),...boneVerts(ch,'lowerBody')].filter(v=>Math.abs(v.y-y)<0.02&&Math.abs(v.x)<0.3);
  let cx=0,cz=0; vs.forEach(v=>{ cx+=v.x; cz+=v.z; }); cx/=vs.length||1; cz/=vs.length||1; let rx=0,rz=0; vs.forEach(v=>{ rx=Math.max(rx,Math.abs(v.x-cx)); rz=Math.max(rz,Math.abs(v.z-cz)); });
  const b=band(1,w); b.scale.set(rx+0.015,1,rz+0.015); const bone=y>ch.joint.UpperChest.y?'UpperChest':y>ch.joint.Chest.y?'Chest':y>ch.joint.middleBody.y?'middleBody':'lowerBody'; attach(ch,bone,b,new THREE.Vector3(cx,y,cz)); return b; }

export function decorateFirefighter(ch){
  const hv=boneVerts(ch,'head'); const bb=new THREE.Box3().setFromPoints(hv); const hc=bb.getCenter(new THREE.Vector3()), hs=bb.getSize(new THREE.Vector3());
  const R=Math.max(hs.x,hs.z)/2;
  // ---- Helm ----
  const helm=new THREE.Group(); const hm=M(PAL.helmet,{ roughness:0.35, flatShading:false });
  const dome=new THREE.Mesh(new THREE.SphereGeometry(R*1.22,18,10,0,Math.PI*2,0,Math.PI*0.52),hm); dome.scale.set(1,1.0,1.1); helm.add(dome);
  const crest=new THREE.Mesh(new THREE.BoxGeometry(R*0.28,R*0.22,R*2.3),hm); crest.position.y=R*1.18; helm.add(crest);
  const rimG=new THREE.CylinderGeometry(R*1.3,R*1.36,R*0.14,20,1,true); const rim=new THREE.Mesh(rimG,M(PAL.ffBlack,{ side:THREE.DoubleSide })); rim.scale.set(1,1,1.1); rim.position.y=R*0.05; helm.add(rim);
  const hb=band(R*1.235,R*0.3); hb.position.y=R*0.42; hb.scale.set(1,1,1.1); helm.add(hb);
  // Visier (goldgetönt), hochgeklappt über der Stirn
  const vis=new THREE.Mesh(new THREE.SphereGeometry(R*1.3,18,8,-Math.PI*0.32-Math.PI/2,Math.PI*0.64,Math.PI*0.32,Math.PI*0.2),new THREE.MeshStandardMaterial({ color:0xb08a30, roughness:0.08, metalness:0.9, transparent:true, opacity:0.75, side:THREE.DoubleSide, envMapIntensity:1 }));
  vis.scale.set(1,1,1.12); helm.add(vis);
  // Nackenschutz
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(R*1.25,R*1.45,R*0.9,16,1,true,Math.PI*0.65,Math.PI*0.7),M(PAL.ffRedDark,{ side:THREE.DoubleSide })); neck.position.y=-R*0.35; helm.add(neck);
  // Helmlampe (seitlich), Lichtkegel nach vorne
  const lampM=new THREE.Mesh(new THREE.CylinderGeometry(R*0.16,R*0.16,R*0.35,10).rotateX(Math.PI/2),M(0x202020,{ metalness:0.5 })); lampM.position.set(R*1.05,R*0.25,R*0.35); helm.add(lampM);
  const lampLens=new THREE.Mesh(new THREE.CircleGeometry(R*0.13,12),new THREE.MeshBasicMaterial({ color:new THREE.Color(0xfff1d0).multiplyScalar(3) })); lampLens.position.set(R*1.05,R*0.25,R*0.53); helm.add(lampLens);
  const spot=new THREE.SpotLight(0xfff0d6,0,16,0.42,0.55,1.4); spot.position.set(R*1.05,R*0.25,R*0.55); const tgt=new THREE.Object3D(); tgt.position.set(R*1.05,-R*1.5,R*6); helm.add(spot); helm.add(tgt); spot.target=tgt;
  ch.lamp=spot; ch.lampLens=lampLens;
  attach(ch,'head',helm,new THREE.Vector3(hc.x,hc.y+hs.y*0.06,hc.z));
  // ---- Vollmaske ----
  const mask=new THREE.Group(); const front=bb.min.z; // Gesicht schaut nach -z im Grundmodell? -> im Figurenraum vorne = +z
  const fz=bb.max.z;
  const rub=M(0x1b1c1e,{ roughness:0.8 }); const seal=new THREE.Mesh(new THREE.TorusGeometry(R*0.62,R*0.1,8,18),rub); seal.scale.set(0.95,1.25,1); mask.add(seal);
  const lens=new THREE.Mesh(new THREE.SphereGeometry(R*0.66,16,10,0,Math.PI*2,0,Math.PI*0.5),new THREE.MeshStandardMaterial({ color:0x2a3a44, roughness:0.05, metalness:0.2, transparent:true, opacity:0.55, envMapIntensity:1.4 }));
  lens.rotation.x=Math.PI/2; lens.scale.set(0.92,0.42,1.22); mask.add(lens);
  const reg=new THREE.Mesh(new THREE.CylinderGeometry(R*0.2,R*0.24,R*0.3,12).rotateX(Math.PI/2),rub); reg.position.set(0,-R*0.55,R*0.32); mask.add(reg);
  const regC=new THREE.Mesh(new THREE.CylinderGeometry(R*0.12,R*0.12,R*0.05,12).rotateX(Math.PI/2),M(0xc0392b)); regC.position.set(0,-R*0.55,R*0.48); mask.add(regC);
  attach(ch,'head',mask,new THREE.Vector3(hc.x,hc.y-hs.y*0.06,fz+R*0.05));
  // ---- Pressluftflasche + Tragegestell (Rücken) ----
  const back=new THREE.Group(); const tankM=M(0xd9d4c6,{ roughness:0.35, metalness:0.4, flatShading:false });
  const tank=new THREE.Mesh(new THREE.CylinderGeometry(0.085,0.085,0.55,14),tankM); back.add(tank);
  const cap=new THREE.Mesh(new THREE.SphereGeometry(0.085,14,8,0,Math.PI*2,0,Math.PI/2),tankM); cap.position.y=0.275; back.add(cap);
  const valve=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,0.07,10),M(0x222222,{ metalness:0.6 })); valve.position.y=-0.3; back.add(valve);
  const plate=new THREE.Mesh(new THREE.BoxGeometry(0.26,0.5,0.03),M(PAL.ffBlack)); plate.position.z=0.1; back.add(plate);
  const cb=ch.joint.Chest.y+0.02; const bz=Math.max(...boneVerts(ch,'Chest').map(v=>-v.z)); 
  attach(ch,'Chest',back,new THREE.Vector3(0,cb,-(bz+0.13)));
  // Schultergurte vorne
  for(const s of [-1,1]){ const st=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.42,0.02),M(PAL.ffBlack)); const zf=Math.max(...boneVerts(ch,'UpperChest').filter(v=>Math.abs(v.x-s*0.1)<0.04).map(v=>v.z));
    attach(ch,'UpperChest',st,new THREE.Vector3(s*0.1,ch.joint.UpperChest.y-0.05,zf+0.012)); st.rotation.x=0.12; }
  // ---- Reflexstreifen ----
  torsoBand(ch,ch.joint.UpperChest.y-0.02,0.07); torsoBand(ch,ch.joint.middleBody.y-0.05,0.07);
  for(const s of ['L','R']){ limbBand(ch,s+'upperArm',s+'lowerArm',0.5,0.05); limbBand(ch,s+'lowerArm',s+'hand',0.55,0.05); limbBand(ch,s+'lowerLeg',s+'foot',0.35,0.06); limbBand(ch,s+'lowerLeg',s+'foot',0.7,0.06); }
  // ---- Handschuhe ----
  for(const s of ['L','R']){ const vs=boneVerts(ch,s+'hand'); const b=new THREE.Box3().setFromPoints(vs); const c=b.getCenter(new THREE.Vector3()), sz=b.getSize(new THREE.Vector3());
    const gl=new THREE.Mesh(new THREE.IcosahedronGeometry(0.5,1),M(0x1d1d1f,{ roughness:0.85 })); gl.scale.set(sz.x*1.25,sz.y*1.2,sz.z*1.3); attach(ch,s+'hand',gl,c); }
}
