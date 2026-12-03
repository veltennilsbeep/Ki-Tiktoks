import * as THREE from 'three';
import { place, lerpPose, cycle } from './chars.js';
import { LIGHT, GRADE } from './art.js';

// ---------- Posen (Figurenraum: x = links der Figur, y = oben, z = vorne) ----------
const LEGS={ LupperLeg:[0.06,-1,0], RupperLeg:[-0.06,-1,0], LlowerLeg:[0.02,-1,-0.02], RlowerLeg:[-0.02,-1,-0.02], Lfoot:[0.08,-0.35,1], Rfoot:[-0.08,-0.35,1] };
const LEGS_BENT={ LupperLeg:[0.1,-1,0.35], RupperLeg:[-0.1,-1,0.35], LlowerLeg:[0.04,-1,-0.3], RlowerLeg:[-0.04,-1,-0.3], Lfoot:[0.08,-0.35,1], Rfoot:[-0.08,-0.35,1] };
const LEGS_SQUAT={ LupperLeg:[0.25,-0.35,1], RupperLeg:[-0.25,-0.35,1], LlowerLeg:[0.05,-1,-0.35], RlowerLeg:[-0.05,-1,-0.35], Lfoot:[0.1,-0.3,1], Rfoot:[-0.1,-0.3,1] };
const SIT_LEGS={ LupperLeg:[0.1,-0.08,1], RupperLeg:[-0.1,-0.08,1], LlowerLeg:[0.03,-1,0.08], RlowerLeg:[-0.03,-1,0.08], Lfoot:[0.04,-0.3,1], Rfoot:[-0.04,-0.3,1] };
const ARMS={ LupperArm:[0.14,-1,0.02], RupperArm:[-0.14,-1,0.02], LlowerArm:[0.05,-1,0.15], RlowerArm:[-0.05,-1,0.15] };
// Handy vor der Brust (rechte Hand), Kopf geneigt
const PHONE_ARMS={ RupperArm:[-0.25,-0.9,0.35], RlowerArm:[0.15,0.35,1], LupperArm:[0.14,-1,0.05], LlowerArm:[0.05,-1,0.15] };
const ARMS_CARRY={ LupperArm:[0.3,-0.65,0.7], RupperArm:[-0.3,-0.65,0.7], LlowerArm:[-0.55,0.15,0.85], RlowerArm:[0.55,0.15,0.85] };
const LEGS_STR={ LupperLeg:[0.08,-0.06,1], RupperLeg:[-0.08,-0.06,1], LlowerLeg:[0.06,-0.04,1], RlowerLeg:[-0.06,-0.04,1], Lfoot:[0.1,1,0.2], Rfoot:[-0.1,1,0.2] };
export const P = {
  // im Bett: liegend (auf dem Rücken, lie:'back'), aufgesetzt mit gestreckten Beinen
  bedLie: { lie:'back', rot:{ head:[8,-25,0] }, aim:{ LupperArm:[0.16,-1,0.02], RupperArm:[-0.16,-1,0.02], LlowerArm:[0.06,-1,0.12], RlowerArm:[-0.06,-1,0.12], LupperLeg:[0.08,-1,0], RupperLeg:[-0.04,-1,0], LlowerLeg:[0.06,-1,0], RlowerLeg:[-0.04,-1,0.05], Lfoot:[0.1,-0.2,1], Rfoot:[-0.1,-0.2,1] } },
  bedSit: { rot:{ middleBody:[-4,0,0], head:[-14,0,0] }, aim:{ LupperArm:[0.45,-0.85,-0.3], RupperArm:[-0.45,-0.85,-0.3], LlowerArm:[0.15,-1,0.3], RlowerArm:[-0.15,-1,0.3], ...LEGS_STR } },
  kneelTest: { aim:{ LupperArm:[0.14,-1,0.02], RupperArm:[-0.14,-1,0.02], LlowerArm:[0.05,-1,0.15], RlowerArm:[-0.05,-1,0.15], LupperLeg:[0.12,-1,0.05], RupperLeg:[-0.12,-1,0.05], LlowerLeg:[0.05,-0.08,-1], RlowerLeg:[-0.05,-0.08,-1], Lfoot:[0,-0.25,-1], Rfoot:[0,-0.25,-1] } },
  carry: { rot:{ head:[6,0,0] }, aim:{ ...ARMS_CARRY, ...LEGS } },
  sink: { rot:{ middleBody:[16,0,0], head:[14,0,0] }, aim:{ LupperArm:[0.25,-0.55,0.8], RupperArm:[-0.25,-0.55,0.8], LlowerArm:[-0.5,0.0,0.85], RlowerArm:[0.5,0.0,0.85], ...LEGS } },
  stuff: { rot:{ middleBody:[42,0,0], Chest:[14,0,0], head:[-8,0,0] }, aim:{ LupperArm:[0.35,-0.75,0.6], RupperArm:[-0.35,-0.75,0.6], LlowerArm:[0.2,-0.85,0.5], RlowerArm:[-0.2,-0.85,0.5],
    LupperLeg:[0.14,-1,0.05], RupperLeg:[-0.14,-1,0.05], LlowerLeg:[0.05,-0.08,-1], RlowerLeg:[-0.05,-0.08,-1], Lfoot:[0,-0.25,-1], Rfoot:[0,-0.25,-1] } },
  phoneEar: { rot:{ head:[6,-12,-10] }, aim:{ RupperArm:[-0.32,-0.55,0.75], RlowerArm:[0.12,0.85,-0.5], LupperArm:[0.3,-0.9,0.3], LlowerArm:[-0.2,0.15,1], ...LEGS } },
  recoil: { rot:{ middleBody:[-14,0,0], head:[-18,0,0] }, aim:{ LupperArm:[0.5,-0.2,0.75], RupperArm:[-0.5,-0.2,0.75], LlowerArm:[-0.3,0.9,0.3], RlowerArm:[0.3,0.9,0.3], LupperLeg:[0.1,-1,0.25], RupperLeg:[-0.1,-1,-0.25], LlowerLeg:[0.05,-1,-0.1], RlowerLeg:[-0.05,-1,-0.25], Lfoot:[0.08,-0.35,1], Rfoot:[-0.08,-0.35,1] } },
  tired: { rot:{ middleBody:[10,0,0], head:[14,0,0] }, aim:{ LupperArm:[0.25,-1,0.05], RupperArm:[-0.14,-1,0.1], LlowerArm:[0.1,-1,0.2], RlowerArm:[-0.05,-1,0.25], ...LEGS } },
  ffLead: { rot:{ head:[4,0,0] }, aim:{ LupperArm:[0.2,-0.55,0.8], LlowerArm:[0.0,-0.1,1], RupperArm:[-0.15,-1,0.1], RlowerArm:[-0.05,-1,0.25], ...LEGS } },
  ffReach: { rot:{ middleBody:[16,0,0], head:[8,0,0] }, aim:{ LupperArm:[0.15,-0.35,0.95], LlowerArm:[0.0,-0.2,1], RupperArm:[-0.15,-0.4,0.9], RlowerArm:[0.0,-0.3,1], ...LEGS_BENT } },

  stand:  { aim:{ ...ARMS, ...LEGS } },
  look:   { rot:{ head:[-8,0,0] }, aim:{ ...ARMS, ...LEGS } },
  lookUp: { rot:{ head:[-22,0,0], Chest:[-6,0,0] }, aim:{ LupperArm:[0.25,-1,0.15], RupperArm:[-0.25,-1,0.15], LlowerArm:[0.1,-0.6,0.6], RlowerArm:[-0.1,-0.6,0.6], ...LEGS } },
  phone:  { rot:{ head:[24,0,0], neck:[8,0,0] }, aim:{ ...PHONE_ARMS, ...LEGS } },
  phoneUp:{ rot:{ head:[-6,0,0] }, aim:{ ...PHONE_ARMS, ...LEGS } },
  scared: { rot:{ head:[-12,-8,0], Chest:[-4,0,0] }, aim:{ LupperArm:[0.55,-0.75,0.35], LlowerArm:[0.15,0.55,0.85], RupperArm:[-0.55,-0.75,0.35], RlowerArm:[-0.25,0.35,0.9], ...LEGS_BENT } },
  shock:  { rot:{ head:[-16,0,0], Chest:[-8,0,0] }, aim:{ LupperArm:[0.6,-0.5,0.55], RupperArm:[-0.6,-0.5,0.55], LlowerArm:[-0.3,0.9,0.3], RlowerArm:[0.3,0.9,0.3], ...LEGS_BENT } },
  // ans Autofenster gebeugt, bittend (Hände gefaltet)
  beg:    { rot:{ middleBody:[22,0,0], Chest:[8,0,0], head:[-14,0,0] }, aim:{ LupperArm:[0.25,-0.6,0.8], RupperArm:[-0.25,-0.6,0.8], LlowerArm:[-0.55,0.35,0.8], RlowerArm:[0.55,0.35,0.8], ...LEGS_BENT } },
  beg2:   { rot:{ middleBody:[24,0,0], Chest:[8,0,0], head:[-10,8,0] }, aim:{ LupperArm:[0.25,-0.55,0.85], RupperArm:[-0.25,-0.55,0.85], LlowerArm:[-0.5,0.45,0.75], RlowerArm:[0.5,0.45,0.75], ...LEGS_BENT } },
  leap:   { rot:{ head:[-10,0,0], middleBody:[18,0,0] }, aim:{ LupperArm:[0.3,0.2,1], LlowerArm:[0.1,0.2,1], RupperArm:[-0.3,0.2,1], RlowerArm:[-0.1,0.2,1], LupperLeg:[0.15,-0.4,0.9], RupperLeg:[-0.15,-0.9,-0.3], LlowerLeg:[0.05,-1,-0.2], RlowerLeg:[-0.05,-0.4,-0.9], Lfoot:[0,-0.4,1], Rfoot:[0,-0.9,0.4] } },
  sit:    { sit:true, rot:{ head:[4,0,0] }, aim:{ LupperArm:[0.16,-1,0.22], RupperArm:[-0.16,-1,0.22], LlowerArm:[0.05,-0.25,1], RlowerArm:[-0.05,-0.25,1], ...SIT_LEGS } },
  drive:  { sit:true, rot:{ head:[2,0,0] }, aim:{ LupperArm:[0.18,-0.6,0.8], RupperArm:[-0.18,-0.6,0.8], LlowerArm:[-0.1,0.25,1], RlowerArm:[0.1,0.25,1], ...SIT_LEGS } },
  sitTurn:{ sit:true, rot:{ head:[0,70,0], neck:[0,15,0], Chest:[0,20,0] }, aim:{ LupperArm:[0.16,-1,0.22], RupperArm:[-0.16,-1,0.22], LlowerArm:[0.05,-0.25,1], RlowerArm:[-0.05,-0.25,1], ...SIT_LEGS } },
  sitTurnR:{ sit:true, rot:{ head:[0,-70,0], neck:[0,-15,0], Chest:[0,-20,0] }, aim:{ LupperArm:[0.16,-1,0.22], RupperArm:[-0.16,-1,0.22], LlowerArm:[0.05,-0.25,1], RlowerArm:[-0.05,-0.25,1], ...SIT_LEGS } },
  sitShock:{ sit:true, rot:{ head:[-18,0,0], Chest:[-10,0,0] }, aim:{ LupperArm:[0.5,-0.6,0.6], RupperArm:[-0.5,-0.6,0.6], LlowerArm:[-0.3,0.85,0.4], RlowerArm:[0.3,0.85,0.4], ...SIT_LEGS } },
  // im Keller: zusammengekauert, Hände an den Ohren
  cower:  { rot:{ middleBody:[30,0,0], Chest:[16,0,0], head:[4,0,0] }, aim:{ LupperArm:[0.2,-0.7,0.7], RupperArm:[-0.2,-0.7,0.7], LlowerArm:[-0.3,-0.3,0.9], RlowerArm:[0.3,-0.3,0.9], ...LEGS_SQUAT } },
  cowerEars:{ rot:{ middleBody:[34,0,0], Chest:[18,0,0], head:[18,0,0] }, aim:{ LupperArm:[0.55,-0.15,0.8], RupperArm:[-0.55,-0.15,0.8], LlowerArm:[-0.8,0.6,0.05], RlowerArm:[0.8,0.6,0.05], ...LEGS_SQUAT } },
  pushDoor:{ rot:{ head:[6,0,0], middleBody:[10,0,0] }, aim:{ RupperArm:[-0.15,-0.55,0.8], RlowerArm:[0.0,-0.45,0.9], LupperArm:[0.14,-1,0.05], LlowerArm:[0.05,-1,0.15], ...LEGS } },
  pullDoor:{ rot:{ head:[0,-20,0], middleBody:[-4,0,0] }, aim:{ LupperArm:[0.2,-0.3,-0.9], LlowerArm:[0.0,-0.1,-1], RupperArm:[-0.14,-1,0.05], RlowerArm:[-0.05,-1,0.15], ...LEGS } },
  peek:   { rot:{ head:[-6,0,0], middleBody:[12,0,0] }, aim:{ RupperArm:[-0.15,-0.2,1], RlowerArm:[0,0.1,1], LupperArm:[0.2,-0.9,0.3], LlowerArm:[0.1,-0.3,0.9], ...LEGS_BENT } },
  confused:{ rot:{ head:[14,22,8] }, aim:{ LupperArm:[0.3,-0.9,0.2], RupperArm:[-0.25,-0.5,0.6], LlowerArm:[-0.3,0.9,0.3], RlowerArm:[0.4,-0.2,0.9], ...LEGS } },
  confusedPhone:{ rot:{ head:[6,-30,10], neck:[0,-8,0] }, aim:{ ...PHONE_ARMS, LupperArm:[0.35,-0.85,0.1], LlowerArm:[0.4,0.6,0.5], ...LEGS } },
  shrug:  { rot:{ head:[6,-8,10] }, aim:{ LupperArm:[0.6,-0.75,0.1], RupperArm:[-0.6,-0.75,0.1], LlowerArm:[0.6,0.5,0.6], RlowerArm:[-0.6,0.5,0.6], ...LEGS } },
};
// Fahrrad fahren: sitzt auf dem Sattel, Hände am Lenker, Beine folgen den Pedalen (Phase ph)
export function bikePose(ph, hectic=1, fly=0){ const s=Math.sin(ph), c=Math.cos(ph);
  const leg=(sg)=>{ const a=ph+(sg>0?0:Math.PI); const up=0.55+0.35*Math.cos(a); const fw=0.55+0.35*Math.sin(a);
    return { up:[sg*0.08,-1+up*0.9,0.35+fw*0.55], lo:[sg*0.03,-1,-0.35+0.55*Math.sin(a)], ft:[0,-0.35,1] }; };
  const L=leg(1), R=leg(-1);
  return { bike:true, rot:{ middleBody:[24+4*hectic*Math.sin(ph*2),0,6*hectic*s], Chest:[8,0,-4*hectic*s], head:[-18-fly*14,(fly?18*Math.sin(ph*0.5):0),0] },
    aim:{ LupperArm:[0.22,-0.35,1], RupperArm:[-0.22,-0.35,1], LlowerArm:[0.05,-0.35,1], RlowerArm:[-0.05,-0.35,1],
      LupperLeg:L.up, RupperLeg:R.up, LlowerLeg:L.lo, RlowerLeg:R.lo, Lfoot:L.ft, Rfoot:R.ft } }; }
// Treppe steigen (runter/hoch): Gehzyklus mit gebeugten Knien
export function stairPose(ph,down=true){ const p=cycle('walk',ph,{ rot:{ middleBody:[down?8:16,0,0], head:[down?14:-4,0,0] } }); return p; }
export { lerpPose, cycle };
// Klettern am Rohr (Blick zur Wand), ph = Phase: Arme greifen abwechselnd, Knie gebeugt an der Wand
export function climbPose(ph,{ fear=0 }={}){ const s=Math.sin(ph); const L=0.5+0.5*s, R=0.5-0.5*s;
  return { rot:{ head:[-20+fear*25,0,0], middleBody:[6,0,0] }, aim:{
    LupperArm:[0.18,0.35+0.45*L,0.75], RupperArm:[-0.18,0.35+0.45*R,0.75], LlowerArm:[-0.25,0.55+0.4*L,0.6], RlowerArm:[0.25,0.55+0.4*R,0.6],
    LupperLeg:[0.18,-0.45-0.25*R,0.75], RupperLeg:[-0.18,-0.45-0.25*L,0.75], LlowerLeg:[0.08,-1,-0.15], RlowerLeg:[-0.08,-1,-0.15], Lfoot:[0.1,-0.2,1], Rfoot:[-0.1,-0.2,1] } }; }
// Sturz: Arme rudern, Beine strampeln
export function fallPose(t){ const a=Math.sin(t*14), b=Math.cos(t*11);
  return { rot:{ head:[-25,0,0], middleBody:[-10,0,0] }, aim:{ LupperArm:[0.8,0.5+0.3*a,0.2], RupperArm:[-0.8,0.5-0.3*a,0.2], LlowerArm:[0.3,0.9,0.2+0.4*b], RlowerArm:[-0.3,0.9,0.2-0.4*b],
    LupperLeg:[0.2,-0.8,0.4+0.3*b], RupperLeg:[-0.2,-0.8,0.1-0.3*b], LlowerLeg:[0.1,-1,-0.3], RlowerLeg:[-0.1,-1,-0.5], Lfoot:[0,-0.3,1], Rfoot:[0,-0.3,1] } }; }
// Über das Geländer steigen
export const OVER={ rot:{ middleBody:[20,0,0], head:[-10,0,0] }, aim:{ LupperArm:[0.3,-0.6,0.75], RupperArm:[-0.3,-0.6,0.75], LlowerArm:[0.05,-0.9,0.4], RlowerArm:[-0.05,-0.9,0.4], LupperLeg:[0.5,-0.2,0.85], RupperLeg:[-0.08,-1,0.05], LlowerLeg:[0.2,-1,0.2], RlowerLeg:[-0.04,-1,0], Lfoot:[0.1,-0.35,1], Rfoot:[-0.08,-0.35,1] } };

// ---------- Kamera ----------
export function cam(S,pos,tgt,fov=40,roll=0){ const c=S.camera; c.position.set(...pos); c.up.set(0,1,0); c.lookAt(new THREE.Vector3(...tgt)); if(roll) c.rotateZ(roll*Math.PI/180); c.fov=fov; c.updateProjectionMatrix(); }

// ---------- Figur platzieren (Welt; ry: 0 = Blick +z) ----------
const _v=new THREE.Vector3();
export function put(ch,pose,x,y,z,ry=0,opts={}){ ch.holder.visible=true; place(ch,pose,x,z,ry,opts); ch.holder.position.y+=y;
  if(pose.sit||pose.bike){ ch.holder.updateMatrixWorld(true); ch.primary.lowerBody.getWorldPosition(_v); ch.holder.position.y += (opts.seatY??(y+0.53)) - _v.y; }
  ch.holder.updateMatrixWorld(true); return ch; }
// Blickrichtung -> ry (Figur schaut bei ry=0 nach +z)
export const face=(dx,dz)=>Math.atan2(dx,dz);
