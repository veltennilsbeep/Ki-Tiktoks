import * as THREE from 'three';
import { place, lerpPose } from './chars.js';
import { LIGHT, TR } from './art.js';
import { CAR, carX } from './world.js';

// ---------- Posen (Figurenraum: x = links der Figur, y = oben, z = vorne) ----------
const LEGS={ LupperLeg:[0.06,-1,0], RupperLeg:[-0.06,-1,0], LlowerLeg:[0.02,-1,-0.02], RlowerLeg:[-0.02,-1,-0.02], Lfoot:[0.08,-0.35,1], Rfoot:[-0.08,-0.35,1] };
const LEGS_BENT={ LupperLeg:[0.1,-1,0.35], RupperLeg:[-0.1,-1,0.35], LlowerLeg:[0.04,-1,-0.3], RlowerLeg:[-0.04,-1,-0.3], Lfoot:[0.08,-0.35,1], Rfoot:[-0.08,-0.35,1] };
const SIT_LEGS={ LupperLeg:[0.1,-0.08,1], RupperLeg:[-0.1,-0.08,1], LlowerLeg:[0.03,-1,0.08], RlowerLeg:[-0.03,-1,0.08], Lfoot:[0.04,-0.3,1], Rfoot:[-0.04,-0.3,1] };
export const P = {
  stand:  { aim:{ LupperArm:[0.14,-1,0.02], RupperArm:[-0.14,-1,0.02], LlowerArm:[0.05,-1,0.15], RlowerArm:[-0.05,-1,0.15], ...LEGS } },
  sit:    { sit:true, rot:{ head:[4,0,0] }, aim:{ LupperArm:[0.16,-1,0.22], RupperArm:[-0.16,-1,0.22], LlowerArm:[0.05,-0.25,1], RlowerArm:[-0.05,-0.25,1], ...SIT_LEGS } },
  sitLook:{ sit:true, rot:{ head:[-2,-45,0], neck:[0,-8,0], Chest:[0,-6,0] }, aim:{ LupperArm:[0.16,-1,0.22], RupperArm:[-0.16,-1,0.22], LlowerArm:[0.05,-0.25,1], RlowerArm:[-0.05,-0.25,1], ...SIT_LEGS } },
  sitWindow:{ sit:true, rot:{ head:[-4,-58,0], neck:[0,-12,0], Chest:[0,-10,0] }, aim:{ LupperArm:[0.35,-0.85,0.35], RupperArm:[-0.16,-1,0.22], LlowerArm:[0.1,0.2,1], RlowerArm:[-0.05,-0.25,1], ...SIT_LEGS } },
  sitScared:{ sit:true, rot:{ head:[-14,-40,0], Chest:[-8,-10,0] }, aim:{ LupperArm:[0.55,-0.7,0.45], RupperArm:[-0.55,-0.7,0.45], LlowerArm:[0.1,0.75,0.65], RlowerArm:[-0.1,0.75,0.65], ...SIT_LEGS } },
  sitShock:{ sit:true, rot:{ head:[-18,0,0], Chest:[-10,0,0] }, aim:{ LupperArm:[0.5,-0.6,0.6], RupperArm:[-0.5,-0.6,0.6], LlowerArm:[-0.3,0.85,0.4], RlowerArm:[0.3,0.85,0.4], ...SIT_LEGS } },
  sitCling:{ sit:true, rot:{ head:[-10,-20,0], Chest:[-6,0,0] }, aim:{ LupperArm:[0.75,-0.4,0.3], RupperArm:[-0.75,-0.4,0.3], LlowerArm:[0.6,-0.6,0.5], RlowerArm:[-0.6,-0.6,0.5], ...SIT_LEGS } },
  scared: { rot:{ head:[-12,-8,0], Chest:[-4,0,0] }, aim:{ LupperArm:[0.55,-0.75,0.35], LlowerArm:[0.15,0.55,0.85], RupperArm:[-0.55,-0.75,0.35], RlowerArm:[-0.25,0.35,0.9], ...LEGS_BENT } },
  shock:  { rot:{ head:[-16,0,0], Chest:[-8,0,0] }, aim:{ LupperArm:[0.6,-0.5,0.55], RupperArm:[-0.6,-0.5,0.55], LlowerArm:[-0.3,0.9,0.3], RlowerArm:[0.3,0.9,0.3], ...LEGS_BENT } },
  look:   { rot:{ head:[6,0,0], Chest:[0,0,0], middleBody:[10,0,0] }, aim:{ LupperArm:[0.3,-0.9,0.3], RupperArm:[-0.3,-0.8,0.45], LlowerArm:[0.1,-0.2,1], RlowerArm:[-0.1,0.0,1], ...LEGS } },
  press:  { rot:{ head:[10,0,0], middleBody:[12,0,0] }, aim:{ RupperArm:[-0.05,-0.25,1], RlowerArm:[0.05,-0.3,1], LupperArm:[0.35,-0.85,0.3], LlowerArm:[0.1,0.3,0.95], ...LEGS } },
  pressHi:{ rot:{ head:[4,0,0] }, aim:{ RupperArm:[-0.05,-0.05,1], RlowerArm:[0.05,0.05,1], LupperArm:[0.35,-0.85,0.3], LlowerArm:[0.1,0.3,0.95], ...LEGS } },
  hesitate:{ rot:{ head:[6,0,0] }, aim:{ RupperArm:[-0.15,-0.6,0.75], RlowerArm:[0.0,0.25,1], LupperArm:[0.3,-0.9,0.25], LlowerArm:[0.05,0.5,0.85], ...LEGS } },
  pull:   { rot:{ head:[-4,0,0], middleBody:[-6,0,0] }, aim:{ RupperArm:[-0.25,-0.6,0.8], RlowerArm:[-0.1,-0.2,1], LupperArm:[0.25,-0.6,0.8], LlowerArm:[0.1,-0.2,1], LupperLeg:[0.1,-1,0.25], RupperLeg:[-0.1,-1,-0.25], LlowerLeg:[0.05,-1,-0.1], RlowerLeg:[-0.05,-1,-0.1], Lfoot:[0.08,-0.35,1], Rfoot:[-0.08,-0.35,1] } },
  squeeze:{ rot:{ head:[0,-30,0], Chest:[0,-20,0] }, aim:{ RupperArm:[-0.9,-0.1,0.3], RlowerArm:[-0.9,0.3,0.2], LupperArm:[0.9,0.1,-0.2], LlowerArm:[0.9,0.3,-0.1], LupperLeg:[0.25,-1,0.1], RupperLeg:[-0.25,-1,0.0], LlowerLeg:[0.15,-1,0], RlowerLeg:[-0.15,-1,0], Lfoot:[0.08,-0.35,1], Rfoot:[-0.08,-0.35,1] } },
  leap:   { rot:{ head:[-10,0,0], middleBody:[-6,0,0] }, aim:{ LupperArm:[0.9,0.4,0.2], LlowerArm:[0.5,0.8,0.3], RupperArm:[-0.9,0.4,0.2], RlowerArm:[-0.5,0.8,0.3], LupperLeg:[0.15,-0.6,0.75], RupperLeg:[-0.15,-0.9,-0.3], LlowerLeg:[0.05,-1,-0.2], RlowerLeg:[-0.05,-0.4,-0.9], Lfoot:[0,-0.4,1], Rfoot:[0,-0.9,0.4] } },
  sprawl: { lie:'back', rot:{ head:[0,-20,0] }, aim:{ LupperArm:[1,0.3,-0.05], RupperArm:[-1,0.3,-0.05], LlowerArm:[0.6,0.8,0], RlowerArm:[-0.6,0.8,0], LupperLeg:[0.35,-1,0], RupperLeg:[-0.35,-1,0], LlowerLeg:[0.4,-1,0], RlowerLeg:[-0.4,-1,0], Lfoot:[0.4,0,-0.9], Rfoot:[-0.4,0,-0.9] } },
  // sitzt im Gras und hält das Bein (Knie angezogen)
  groundLeg:{ ground:true, rot:{ head:[16,-10,0], middleBody:[-8,0,0], Chest:[14,0,0] }, aim:{ LupperArm:[0.15,-0.6,0.8], RupperArm:[-0.15,-0.6,0.8], LlowerArm:[-0.25,-0.35,1], RlowerArm:[0.25,-0.3,1], LupperLeg:[0.15,0.55,1], RupperLeg:[-0.18,0.05,1], LlowerLeg:[0.05,-1,0.4], RlowerLeg:[-0.05,-0.05,1], Lfoot:[0.05,-0.2,1], Rfoot:[-0.05,0.6,0.8] } },
  groundTry:{ ground:true, rot:{ head:[-6,0,0], middleBody:[-4,0,0] }, aim:{ LupperArm:[0.5,-0.8,-0.35], RupperArm:[-0.5,-0.8,-0.35], LlowerArm:[0.1,-1,-0.1], RlowerArm:[-0.1,-1,-0.1], LupperLeg:[0.15,0.3,1], RupperLeg:[-0.18,0.05,1], LlowerLeg:[0.05,-1,0.1], RlowerLeg:[-0.05,-0.05,1], Lfoot:[0.05,-0.3,1], Rfoot:[-0.05,0.6,0.8] } },
  confused:{ rot:{ head:[14,22,8] }, aim:{ LupperArm:[0.3,-0.9,0.2], RupperArm:[-0.25,-0.5,0.6], LlowerArm:[-0.3,0.9,0.3], RlowerArm:[0.4,-0.2,0.9], ...LEGS } },
  shrug:  { rot:{ head:[6,-8,10] }, aim:{ LupperArm:[0.6,-0.75,0.1], RupperArm:[-0.6,-0.75,0.1], LlowerArm:[0.6,0.5,0.6], RlowerArm:[-0.6,0.5,0.6], ...LEGS } },
  standPole:{ rot:{ head:[0,15,0] }, aim:{ RupperArm:[-0.15,0.95,0.15], RlowerArm:[-0.05,1,0.05], LupperArm:[0.14,-1,0.02], LlowerArm:[0.05,-1,0.15], ...LEGS } },
};
export { lerpPose };

// ---------- Kamera ----------
export function cam(S,pos,tgt,fov=40,roll=0){ const c=S.camera; c.position.set(...pos); c.up.set(0,1,0); c.lookAt(new THREE.Vector3(...tgt)); if(roll) c.rotateZ(roll*Math.PI/180); c.fov=fov; c.updateProjectionMatrix(); }

// ---------- Zustand zurücksetzen ----------
export function setup(S,{ front=-120, rearGap=0, car=1, inside=true, beams=1 }={}){
  const W=S.world; W.train.setPos(front,rearGap); S.front=front; S.rearGap=rearGap;
  for(const c of W.train.cars){ c.ledMat.emissiveIntensity=2.0; for(const d of c.sideDoors) d.open(0);
    for(const k in c.gangDoors) c.gangDoors[k].userData.open(0); for(const d of c.displays) d.userData.set({ text:'Nächster Halt: Waldheim', warn:false, blink:1, scroll:0 }); }
  const cab=W.train.cars[0].cab; for(const b of cab.buttons){ b.cap.material.emissiveIntensity=0; b.cap.position.y=b.side?0.018:0.016; } for(const l of cab.lamps) l.material.emissiveIntensity=0;
  for(const s of cab.screens) s.set({ warn:false, v:0.75, blink:1 });
  const rb=W.train.cars[2].redButton.userData; rb.press(0); rb.lit(0);
  W.train.bolts.forEach(b=>b.visible=false);
  W.train.lightsTo(car); for(const l of W.train.shared) l.intensity=inside?LIGHT.inner:0; W.train.shared[3].intensity=(inside&&car===0)?LIGHT.inner:0;
  W.beams.mat.uniforms.uS.value=LIGHT.beams*beams;
  S.hero=S.C.hero; S.hero.holder.visible=false; for(const p of S.pax) p.holder.visible=false;
  S.scene.environmentIntensity=0.8; S.exposure=null; S.fade=0;
}
// Welt-Koordinaten eines Punkts im Wagen i
export function W(S,i,x,y,z){ const c=S.world.train.cars[i].g; return [c.position.x+x, c.position.y+y, c.position.z+z]; }
// Figur im Wagen platzieren (x,z im Wagenraum; ry: 0 = Blick +x/vorne)
const _v=new THREE.Vector3();
export function put(S,ch,pose,i,x,z,ry=0,opts={}){
  const c=S.world.train.cars[i].g; ch.holder.visible=true;
  // place() erwartet Blickrichtung +z bei rotY=0; Wagen-vorne ist +x -> +PI/2
  place(ch,pose,c.position.x+x, z, ry+Math.PI/2, opts);
  ch.holder.position.y+= (opts.ground? 0 : c.position.y) + (opts.y||0);
  if(pose.sit){ // Hüfte auf Sitzhöhe setzen
    ch.holder.updateMatrixWorld(true); ch.primary.lowerBody.getWorldPosition(_v);
    ch.holder.position.y += (c.position.y+0.53) - _v.y; }
  if(pose.ground){ ch.holder.updateMatrixWorld(true); ch.primary.lowerBody.getWorldPosition(_v); ch.holder.position.y += (opts.gy??0.12) - _v.y; }
  ch.holder.updateMatrixWorld(true); return ch; }
// Figur frei in der Welt platzieren
export function putWorld(ch,pose,x,y,z,ry=0,opts={}){ ch.holder.visible=true; place(ch,pose,x,z,ry,opts); ch.holder.position.y+=y;
  if(pose.ground){ ch.holder.updateMatrixWorld(true); ch.primary.lowerBody.getWorldPosition(_v); ch.holder.position.y += y+(opts.gy??0.12) - _v.y; }
  ch.holder.updateMatrixWorld(true); return ch; }
// Sitzplatz-Koordinaten: Reihe r (0..5), Seite s (+1 Sonnenseite), Platz p (0 Fenster, 1 Gang)
export function seatPos(r,s,p=0){ const [x,dir]=CAR.rows[r]; const z=s*(p===0?1.13:0.69); return { x:x+dir*0.02, z, ry: dir>0?0:Math.PI }; }

// Fahrgäste: feste Plätze in Wagen 1 (+ wenige in Wagen 0/2)
export const PAX_SEATS = [ [1,0,1,0], [1,1,-1,0], [1,1,-1,1], [1,3,1,0], [1,4,-1,0], [1,5,1,1], [0,1,1,0], [2,3,-1,0] ];
export function placePax(S,mood=0,t=0){ // mood 0 = ruhig, 1 = erschrocken
  S.pax.forEach((ch,k)=>{ const [car,r,s,p]=PAX_SEATS[k]; const sp=seatPos(r,s,p);
    const base = k%3===0? P.sitLook : P.sit; const sc = k%2? P.sitScared : P.sitShock;
    const pose = mood>0 ? lerpPose(base, sc, mood) : base;
    if(mood>0){ const o=JSON.parse(JSON.stringify(pose)); o.sit=true; o.rot=o.rot||{}; o.rot.head=[(o.rot.head?.[0]||0)+3*Math.sin(t*9+k), (o.rot.head?.[1]||0)+10*Math.sin(t*3+k*2)*mood, 0]; put(S,ch,o,car,sp.x,sp.z,sp.ry); }
    else put(S,ch,pose,car,sp.x,sp.z,sp.ry); });
}
// Bodenhöhe des Zugs (für Ruckeln)
export const FLOOR=TR.floor;
export { carX };
