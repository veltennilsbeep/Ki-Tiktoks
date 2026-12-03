import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';

function depth(o){let d=0;while(o.parent){d++;o=o.parent;}return d;}
const loader = new FBXLoader();

// Kette: Knochen -> Kind (für Richtungs-Posen)
const CHILD = { LupperArm:'LlowerArm', LlowerArm:'Lhand', RupperArm:'RlowerArm', RlowerArm:'Rhand',
  LupperLeg:'LlowerLeg', LlowerLeg:'Lfoot', Lfoot:'LlowerFoot', RupperLeg:'RlowerLeg', RlowerLeg:'Rfoot', Rfoot:'RlowerFoot' };
const AIM_ORDER = ['LupperArm','RupperArm','LupperLeg','RupperLeg','LlowerArm','RlowerArm','LlowerLeg','RlowerLeg','Lfoot','Rfoot'];

// Lädt eine Figur aus FBX und baut ein eigenes, sauberes Skelett:
// Rohgeometrie (A-Pose) wird in Meter/Weltachsen gebacken (y oben, Blick +z, links +x),
// Gelenkpositionen aus den Skin-Gewichten (Übergang Knochen/Elternknochen) geschätzt,
// Ruhepose = Identität -> Posen sind stabil und für alle Figuren gleich.
export async function loadChar(url, height=1.75, opts={}){
  const src = await loader.loadAsync(url); src.updateMatrixWorld(true);
  const skinned=[]; src.traverse(c=>{ if(c.isSkinnedMesh) skinned.push(c); });
  // Elternbeziehungen über Namen
  const parentOf={}; src.traverse(c=>{ if(!c.isBone) return; let p=c.parent; while(p&&p.isBone&&p.name===c.name) p=p.parent; const pn=p&&p.isBone?p.name:null; if(!(c.name in parentOf)||parentOf[c.name]===null) parentOf[c.name]=pn; });
  // Geometrie backen
  const box=new THREE.Box3(); const geos=skinned.map(m=>{ const g=m.geometry.clone(); g.applyMatrix4(m.matrixWorld); g.computeBoundingBox(); box.union(g.boundingBox); return g; });
  const sc=height/(box.max.y-box.min.y), off=new THREE.Vector3(-(box.max.x+box.min.x)/2, -box.min.y, 0);
  geos.forEach(g=>{ g.translate(off.x,off.y,off.z); g.scale(sc,sc,sc); });
  // Gelenke schätzen
  const names=Object.keys(parentOf); const idx={}; names.forEach((n,i)=>idx[n]=i);
  const acc=names.map(()=>({p:new THREE.Vector3(),w:0, c:new THREE.Vector3(), cw:0}));
  const v=new THREE.Vector3();
  skinned.forEach((m,mi)=>{ const g=geos[mi], pos=g.attributes.position, si=g.attributes.skinIndex, sw=g.attributes.skinWeight; const bn=m.skeleton.bones.map(b=>b.name);
    for(let i=0;i<pos.count;i++){ v.fromBufferAttribute(pos,i); const ws={};
      for(let k=0;k<4;k++){ const w=sw.getComponent(i,k); if(w>0.001){ const n=bn[si.getComponent(i,k)]; ws[n]=(ws[n]||0)+w; } }
      for(const n in ws){ const a=acc[idx[n]]; a.c.addScaledVector(v,ws[n]); a.cw+=ws[n]; const pa=parentOf[n]; if(pa&&ws[pa]){ const w=Math.min(ws[n],ws[pa]); a.p.addScaledVector(v,w); a.w+=w; } } } });
  const joint={};
  for(const n of names){ const a=acc[idx[n]]; joint[n]= a.w>1e-4 ? a.p.clone().divideScalar(a.w) : null; }
  // Fallback: ohne Übergangszone -> Anfang des eigenen Bereichs in Richtung Eltern
  for(const n of names){ if(joint[n]) continue; const a=acc[idx[n]]; const c=a.cw>0?a.c.clone().divideScalar(a.cw):null; const pa=parentOf[n];
    joint[n]= c ? c : (pa&&joint[pa]?joint[pa].clone():new THREE.Vector3()); }
  // Symmetrie erzwingen (x gespiegelt mitteln)
  for(const n of names){ if(n[0]==='L'&&joint['R'+n.slice(1)]){ const L=joint[n], R=joint['R'+n.slice(1)]; const x=(L.x-R.x)/2, y=(L.y+R.y)/2, z=(L.z+R.z)/2; L.set(x,y,z); R.set(-x,y,z);} else if(n[0]!=='L'&&n[0]!=='R') joint[n].x=0; }
  // Knochen bauen
  const holder=new THREE.Group(); const root=new THREE.Group(); holder.add(root);
  const bone={}; for(const n of names){ const b=new THREE.Bone(); b.name=n; bone[n]=b; }
  for(const n of names){ const pa=parentOf[n]; if(pa){ bone[pa].add(bone[n]); bone[n].position.subVectors(joint[n],joint[pa]); } else { root.add(bone[n]); bone[n].position.copy(joint[n]); } }
  // Masken-Hilfsknochen (für die rutschende Skimaske)
  const maskBone=new THREE.Bone(); maskBone.name='maskSlip'; bone.head.add(maskBone); bone.maskSlip=maskBone; names.push('maskSlip');
  holder.updateMatrixWorld(true);
  const list=names.map(n=>bone[n]); const nidx={}; list.forEach((b,i)=>nidx[b.name]=i);
  const skeleton=new THREE.Skeleton(list);
  const meshes={}, mats={};
  skinned.forEach((m,mi)=>{ const g=geos[mi]; const bn=m.skeleton.bones.map(b=>b.name); const si=g.attributes.skinIndex;
    const isMask=/^Maske$/.test(m.name);
    for(let i=0;i<si.count;i++) for(let k=0;k<4;k++){ const n=bn[si.getComponent(i,k)]; si.setComponent(i,k, isMask? nidx.maskSlip : nidx[n]); }
    si.needsUpdate=true;
    const mat=(Array.isArray(m.material)?m.material:[m.material]).map(x=>{ mats[x.name]=x; return x; });
    const sm=new THREE.SkinnedMesh(g, Array.isArray(m.material)?mat:mat[0]); sm.name=m.name; sm.castShadow=sm.receiveShadow=true; sm.frustumCulled=false;
    root.add(sm); sm.bind(skeleton, new THREE.Matrix4()); meshes[m.name]=sm; });
  for(const n of names) bone[n].userData.rest=bone[n].quaternion.clone();
  const bones={}; for(const n of names) bones[n]=[bone[n]];
  return { holder, root, bones, primary:bone, meshes, mats, skeleton, joint };
}

const _q=new THREE.Quaternion(), _q2=new THREE.Quaternion(), _e=new THREE.Euler();
const _a=new THREE.Vector3(), _b=new THREE.Vector3(), _d=new THREE.Vector3(), _t=new THREE.Vector3();
function sync(ch,n){ const p=ch.primary[n]; for(const b of ch.bones[n]) if(b!==p) b.quaternion.copy(p.quaternion); }

// pose = { rot:{bone:[x,y,z] Grad (lokal)}, aim:{bone:[x,y,z] Richtung im Figurenraum: x=links der Figur, y=oben, z=vorne} }
export function setPose(ch, pose={}){
  for (const n in ch.bones) for (const b of ch.bones[n]) b.quaternion.copy(b.userData.rest);
  const rot=pose.rot||{}, aim=pose.aim||{};
  for (const n in rot){ const r=rot[n]; const p=ch.primary[n]; if(!p) continue;
    _e.set(r[0]*Math.PI/180, r[1]*Math.PI/180, r[2]*Math.PI/180, 'XYZ'); _q.setFromEuler(_e);
    p.quaternion.copy(p.userData.rest).multiply(_q); sync(ch,n); }
  const rootQ=new THREE.Quaternion(); ch.holder.updateMatrixWorld(true); ch.root.getWorldQuaternion(rootQ);
  for (const n of AIM_ORDER){ if(!aim[n]) continue; const b=ch.primary[n], c=ch.primary[CHILD[n]]; if(!b||!c) continue;
    ch.holder.updateMatrixWorld(true);
    b.getWorldPosition(_a); c.getWorldPosition(_b); _d.subVectors(_b,_a).normalize();
    _t.fromArray(aim[n]).normalize().applyQuaternion(rootQ);
    _q.setFromUnitVectors(_d,_t);                 // Welt-Delta
    b.getWorldQuaternion(_q2); _q2.premultiply(_q); // neue Welt-Orientierung
    const pq=new THREE.Quaternion(); b.parent.getWorldQuaternion(pq);
    b.quaternion.copy(pq.invert().multiply(_q2)); sync(ch,n); }
  ch.holder.updateMatrixWorld(true);
}

// ---------- Posen-Bibliothek (Figurenraum: x=links, y=oben, z=vorne) ----------
const down=[0,-1,0];
const LEGS_STAND={ LupperLeg:[0.05,-1,0], RupperLeg:[-0.05,-1,0], LlowerLeg:[0.02,-1,-0.02], RlowerLeg:[-0.02,-1,-0.02], Lfoot:[0.05,-0.35,1], Rfoot:[-0.05,-0.35,1] };
const LEGS_KNEEL={ LupperLeg:[0.12,-1,0.05], RupperLeg:[-0.12,-1,0.05], LlowerLeg:[0.05,-0.08,-1], RlowerLeg:[-0.05,-0.08,-1], Lfoot:[0,-0.25,-1], Rfoot:[0,-0.25,-1] };
const ARMS_DOWN={ LupperArm:[0.14,-1,0.02], RupperArm:[-0.14,-1,0.02], LlowerArm:[0.05,-1,0.15], RlowerArm:[-0.05,-1,0.15] };
const ARMS_UP={ LupperArm:[0.85,0.55,0.05], RupperArm:[-0.85,0.55,0.05], LlowerArm:[0.12,1,0.05], RlowerArm:[-0.12,1,0.05] };
export const POSES = {
  stand:   { aim:{...ARMS_DOWN, ...LEGS_STAND} },
  standLook:{ rot:{ head:[0,-20,0], Chest:[0,-6,0] }, aim:{...ARMS_DOWN, ...LEGS_STAND} },
  handsUp: { rot:{ head:[-4,0,0] }, aim:{...ARMS_UP, ...LEGS_STAND} },
  kneelUp: { rot:{ head:[6,0,0] }, aim:{...ARMS_UP, ...LEGS_KNEEL} },
  kneelDown:{ rot:{ middleBody:[30,0,0], Chest:[15,0,0], head:[-10,0,0] }, aim:{ LupperArm:[0.3,-0.6,0.8], RupperArm:[-0.3,-0.6,0.8], LlowerArm:[0.1,-1,0.3], RlowerArm:[-0.1,-1,0.3], ...LEGS_KNEEL} },
  // liegend (Figur wird per lie:'prone' gedreht): Hände über dem Kopf
  prone:   { lie:'prone', rot:{ head:[-25,0,0] }, aim:{ LupperArm:[0.45,1,-0.1], RupperArm:[-0.45,1,-0.1], LlowerArm:[-0.2,1,-0.15], RlowerArm:[0.2,1,-0.15], LupperLeg:[0.1,-1,0], RupperLeg:[-0.1,-1,0], LlowerLeg:[0.1,-1,0], RlowerLeg:[-0.1,-1,0], Lfoot:[0,-0.1,-1], Rfoot:[0,-0.1,-1] } },
  proneLook:{ lie:'prone', rot:{ head:[-55,-10,0], Chest:[-12,0,0] }, aim:{ LupperArm:[0.6,0.6,-0.3], RupperArm:[-0.6,0.6,-0.3], LlowerArm:[-0.3,0.6,-0.5], RlowerArm:[0.3,0.6,-0.5], LupperLeg:[0.1,-1,0], RupperLeg:[-0.1,-1,0], LlowerLeg:[0.1,-1,0], RlowerLeg:[-0.1,-1,0], Lfoot:[0,-0.1,-1], Rfoot:[0,-0.1,-1] } },
  dead:    { lie:'back', rot:{ head:[0,35,0] }, aim:{ LupperArm:[1,0.15,-0.1], RupperArm:[-1,-0.5,-0.1], LlowerArm:[0.6,0.8,-0.1], RlowerArm:[-0.5,-1,0], LupperLeg:[0.18,-1,0], RupperLeg:[-0.05,-1,0], LlowerLeg:[0.35,-1,0], RlowerLeg:[-0.05,-1,0], Lfoot:[0.6,0,-0.8], Rfoot:[-0.4,0,-0.9] } },
  aim2h:   { rot:{ head:[4,0,0] }, aim:{ LupperArm:[-0.3,0.02,1], RupperArm:[0.2,0.05,1], LlowerArm:[-0.25,0.05,1], RlowerArm:[0.12,0.05,1], LupperLeg:[0.12,-1,0.12], RupperLeg:[-0.12,-1,-0.12], LlowerLeg:[0.1,-1,0], RlowerLeg:[-0.1,-1,-0.1], Lfoot:[0.2,-0.3,1], Rfoot:[-0.2,-0.3,1] } },
  aim1h:   { aim:{ RupperArm:[-0.05,0.05,1], RlowerArm:[0,0.05,1], LupperArm:[0.18,-1,0.05], LlowerArm:[0.1,-0.8,0.5], LupperLeg:[0.1,-1,0.08], RupperLeg:[-0.1,-1,-0.08], LlowerLeg:[0.05,-1,0], RlowerLeg:[-0.05,-1,-0.05], Lfoot:[0.1,-0.3,1], Rfoot:[-0.1,-0.3,1] } },
  drawGun: { rot:{ head:[10,0,0], Chest:[0,-8,0] }, aim:{ LupperArm:[0.14,-1,0.02], LlowerArm:[0.05,-1,0.15], RupperArm:[-0.25,-1,-0.25], RlowerArm:[0.1,-0.3,1], ...LEGS_STAND } },
  run:     { rot:{ middleBody:[12,0,0], head:[-6,0,0] }, aim:{ LupperArm:[0.15,-0.7,-0.7], RupperArm:[-0.15,-0.7,0.7], LlowerArm:[0.1,0.2,0.8], RlowerArm:[-0.1,0.4,1], LupperLeg:[0.05,-0.7,0.75], RupperLeg:[-0.05,-0.9,-0.45], LlowerLeg:[0.05,-1,-0.1], RlowerLeg:[-0.05,-0.3,-1], Lfoot:[0,-0.4,1], Rfoot:[0,-1,-0.4] } },
  walkGun: { aim:{ RupperArm:[-0.05,-0.2,1], RlowerArm:[0,0,1], LupperArm:[0.15,-1,-0.25], LlowerArm:[0.1,-0.8,0.3], LupperLeg:[0.05,-0.9,0.4], RupperLeg:[-0.05,-0.95,-0.3], LlowerLeg:[0.05,-1,0.05], RlowerLeg:[-0.05,-0.6,-0.8], Lfoot:[0,-0.3,1], Rfoot:[0,-0.9,0.4] } },
  hitFall: { rot:{ middleBody:[-18,0,10], head:[-25,0,0] }, aim:{ LupperArm:[0.8,0.3,-0.4], RupperArm:[-0.8,0.5,-0.3], LlowerArm:[0.5,0.6,-0.2], RlowerArm:[-0.4,0.8,0], ...LEGS_KNEEL } },
  register:{ rot:{ middleBody:[18,0,0], head:[20,0,0] }, aim:{ LupperArm:[0.05,-0.55,0.85], RupperArm:[-0.05,-0.55,0.85], LlowerArm:[-0.2,-0.3,1], RlowerArm:[0.2,-0.3,1], ...LEGS_STAND } },
  puzzled: { rot:{ head:[18,12,0] }, aim:{ LupperArm:[0.3,-0.9,0.2], RupperArm:[-0.25,-0.5,0.6], LlowerArm:[-0.3,0.9,0.3], RlowerArm:[0.4,-0.2,0.9], ...LEGS_STAND } },
  carryBag:{ aim:{ LupperArm:[0.14,-1,0.05], LlowerArm:[0.05,-1,0.15], RupperArm:[-0.3,-1,0.1], RlowerArm:[-0.15,-1,0.1], ...LEGS_STAND } },
  cheerBag:{ rot:{ head:[-12,0,0] }, aim:{ LupperArm:[0.14,-1,0.05], LlowerArm:[0.05,-1,0.15], RupperArm:[-0.6,0.8,0.1], RlowerArm:[-0.1,1,0.1], ...LEGS_STAND } },
  runBag:  { rot:{ middleBody:[12,0,0], head:[-6,0,0] }, aim:{ LupperArm:[0.15,-0.7,-0.7], RupperArm:[-0.35,-1,0.2], LlowerArm:[0.1,0.2,0.8], RlowerArm:[-0.2,-1,0.2], LupperLeg:[0.05,-0.7,0.75], RupperLeg:[-0.05,-0.9,-0.45], LlowerLeg:[0.05,-1,-0.1], RlowerLeg:[-0.05,-0.3,-1], Lfoot:[0,-0.4,1], Rfoot:[0,-1,-0.4] } },
  cower:   { rot:{ middleBody:[35,0,0], Chest:[20,0,0], head:[10,0,0] }, aim:{ LupperArm:[0.6,0.6,0.4], RupperArm:[-0.6,0.6,0.4], LlowerArm:[-0.5,0.7,0.2], RlowerArm:[0.5,0.7,0.2], ...LEGS_KNEEL } },
};
// Pose anwenden + Figur auf den Boden setzen (Fußpunkt bei holder.position)
const LIE={ prone:new THREE.Euler(Math.PI/2,0,0), back:new THREE.Euler(-Math.PI/2,0,0) };
export function place(ch, pose, x, z, rotY=0, opts={}){
  ch.holder.position.set(x,0,z); ch.holder.rotation.set(0,rotY,0);
  ch.root.rotation.set(0,0,0); ch.root.position.set(0,0,0);
  if (pose.lie) ch.root.rotation.copy(LIE[pose.lie]);
  if (pose.lieAngle!==undefined) ch.root.rotation.set(pose.lieAngle,0,0);
  ch.holder.updateMatrixWorld(true);
  setPose(ch, pose);
  // tiefsten Punkt über die Knochen bestimmen und auf Boden setzen
  let min=1e9; const v=new THREE.Vector3();
  for (const n in ch.primary){ ch.primary[n].getWorldPosition(v); min=Math.min(min,v.y); }
  const pad = pose.lie ? 0.11 : pose.lieAngle!==undefined ? lerp1(0.06,0.11,Math.abs(pose.lieAngle)/(Math.PI/2)) : (pose===POSES.kneelUp||pose.aim?.LlowerLeg?.[2]<-0.5 ? 0.06 : 0.035);
  ch.root.position.y += (pad - min)/ch.holder.scale.y + (opts.dy||0) + (pose.bob||0);
  ch.holder.updateMatrixWorld(true);
  const lw = pose.lie ? 1 : (pose.lieW||0);
  if (lw>0){ const pel=new THREE.Vector3(); ch.primary.middleBody.getWorldPosition(pel);
    ch.holder.position.x += (x-pel.x)*lw; ch.holder.position.z += (z-pel.z)*lw; ch.holder.updateMatrixWorld(true); }
}
const lerp1=(a,b,t)=>a+(b-a)*t;
// Übergang in eine liegende Pose (Körper kippt nach vorn/hinten um die Füße)
export function toLie(a,b,t){ const o=lerpPose(a,b,t); const ang=(b.lie==='back'?-1:1)*Math.PI/2;
  o.lieAngle=ang*t; o.lieW=t*t; return o; }
export function fromLie(a,b,t){ const o=lerpPose(a,b,t); const ang=(a.lie==='back'?-1:1)*Math.PI/2;
  o.lieAngle=ang*(1-t); o.lieW=(1-t)*(1-t); return o; }
// Lauf-/Geh-Zyklen (Phase in Radiant)
export function cycle(kind, ph, extra={}){ const s=Math.sin(ph), c=Math.cos(ph); const run=kind==='run';
  const A=run?0.75:0.38, K=run?0.9:0.45;
  const pose={ rot:{ middleBody:[run?12:3,0,0], head:[run?-6:0,0,0], ...(extra.rot||{}) }, aim:{
    LupperLeg:[0.05,-1,A*s], RupperLeg:[-0.05,-1,-A*s],
    LlowerLeg:[0.04,-1,-0.1-K*Math.max(0,-c)], RlowerLeg:[-0.04,-1,-0.1-K*Math.max(0,c)],
    Lfoot:[0,-0.35,1], Rfoot:[0,-0.35,1],
    LupperArm:[0.15,-1,-A*0.8*s], RupperArm:[-0.15,-1,A*0.8*s],
    LlowerArm:[0.08,-0.3,run?1:0.5], RlowerArm:[-0.08,-0.3,run?1:0.5], ...(extra.aim||{}) } };
  pose.bob = (run?0.05:0.02)*Math.abs(s); return pose; }
export function lerpPose(a,b,t){ const o={rot:{},aim:{}};
  for (const k of ['rot','aim']){ const A=a[k]||{}, B=b[k]||{}; const keys=new Set([...Object.keys(A),...Object.keys(B)]);
    for (const n of keys){ const va=A[n]||(k==='rot'?[0,0,0]:B[n]), vb=B[n]||(k==='rot'?[0,0,0]:A[n]); o[k][n]=va.map((v,i)=>v+(vb[i]-v)*t); } }
  return o; }
