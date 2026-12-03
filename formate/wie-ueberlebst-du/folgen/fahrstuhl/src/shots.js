import * as THREE from 'three';
import { POSES, place, lerpPose } from './chars.js';
import { attachToHand } from './props.js';
import { LIGHT, GRADE } from './art.js';
import { CAB, HALL } from './world.js';

// ---------- Posen (Figurenraum: x = links der Figur, y = oben, z = vorne) ----------
const LEGS={ LupperLeg:[0.06,-1,0], RupperLeg:[-0.06,-1,0], LlowerLeg:[0.02,-1,-0.02], RlowerLeg:[-0.02,-1,-0.02], Lfoot:[0.08,-0.35,1], Rfoot:[-0.08,-0.35,1] };
const LEGS_BENT={ LupperLeg:[0.1,-1,0.35], RupperLeg:[-0.1,-1,0.35], LlowerLeg:[0.04,-1,-0.3], RlowerLeg:[-0.04,-1,-0.3], Lfoot:[0.08,-0.35,1], Rfoot:[-0.08,-0.35,1] };
const LEGS_SQUAT={ LupperLeg:[0.3,-0.15,1], RupperLeg:[-0.3,-0.15,1], LlowerLeg:[0.08,-1,-0.75], RlowerLeg:[-0.08,-1,-0.75], Lfoot:[0.1,-0.5,1], Rfoot:[-0.1,-0.5,1] };
export const P = {
  phone:  { rot:{ head:[26,0,0], neck:[6,0,0] }, aim:{ LupperArm:[0.13,-1,0.0], LlowerArm:[0.04,-1,0.12], RupperArm:[-0.1,-1,0.22], RlowerArm:[0.32,0.42,0.85], ...LEGS } },
  scared: { rot:{ head:[-12,-8,0], Chest:[-4,0,0] }, aim:{ LupperArm:[0.55,-0.75,0.35], LlowerArm:[0.15,0.55,0.85], RupperArm:[-0.55,-0.75,0.35], RlowerArm:[-0.25,0.35,0.9], ...LEGS_BENT } },
  hammer: { rot:{ head:[6,0,0], Chest:[0,8,0] }, aim:{ RupperArm:[0.05,0.05,1], RlowerArm:[0.1,0.18,1], LupperArm:[0.3,-0.6,0.75], LlowerArm:[-0.1,0.3,1], LupperLeg:[0.08,-1,0.1], RupperLeg:[-0.08,-1,-0.12], LlowerLeg:[0.03,-1,-0.05], RlowerLeg:[-0.03,-1,-0.08], Lfoot:[0.08,-0.35,1], Rfoot:[-0.08,-0.35,1] } },
  watch:  { rot:{ head:[-22,0,0] }, aim:{ LupperArm:[0.35,-0.9,0.2], LlowerArm:[0.1,-0.4,0.9], RupperArm:[-0.35,-0.9,0.2], RlowerArm:[-0.1,-0.4,0.9], ...LEGS_BENT } },
  jump:   { rot:{ head:[-10,0,0] }, aim:{ LupperArm:[0.9,0.1,0.25], LlowerArm:[0.6,0.6,0.4], RupperArm:[-0.9,0.1,0.25], RlowerArm:[-0.6,0.6,0.4], LupperLeg:[0.12,-0.55,0.8], RupperLeg:[-0.12,-0.65,0.7], LlowerLeg:[0.05,-0.7,-0.7], RlowerLeg:[-0.05,-0.75,-0.65], Lfoot:[0.05,-0.9,0.3], Rfoot:[-0.05,-0.9,0.3] } },
  dazed:  { lie:'back', rot:{ head:[0,-30,8] }, aim:{ LupperArm:[1,0.1,-0.05], RupperArm:[-0.9,-0.4,-0.1], LlowerArm:[0.4,0.9,-0.1], RlowerArm:[-0.6,-0.7,0.1], LupperLeg:[0.12,-1,0.02], RupperLeg:[-0.12,-1,0.18], LlowerLeg:[0.2,-1,0], RlowerLeg:[-0.15,-1,-0.25], Lfoot:[0.5,-0.1,-0.85], Rfoot:[-0.5,-0.1,-0.85] } },
  out:    { lie:'back', rot:{ head:[0,25,0] }, aim:{ LupperArm:[0.9,-0.45,-0.1], RupperArm:[-1,0.2,-0.1], LlowerArm:[0.5,-0.85,0], RlowerArm:[-0.4,0.9,-0.1], LupperLeg:[0.05,-1,0], RupperLeg:[-0.2,-1,0], LlowerLeg:[0.05,-1,0], RlowerLeg:[-0.35,-1,0], Lfoot:[0.4,0,-0.9], Rfoot:[-0.7,0,-0.7] } },
  talk:   { rot:{ head:[14,0,0], Chest:[8,0,0], middleBody:[8,0,0] }, aim:{ RupperArm:[-0.05,-0.45,0.9], RlowerArm:[0.12,-0.15,1], LupperArm:[0.2,-1,0.1], LlowerArm:[0.1,-0.8,0.6], ...LEGS } },
  cover:  { rot:{ middleBody:[32,0,0], Chest:[14,0,0], head:[30,0,0] }, aim:{ LupperArm:[0.6,0.7,0.35], RupperArm:[-0.6,0.7,0.35], LlowerArm:[-0.75,0.55,0.25], RlowerArm:[0.75,0.55,0.25], LupperLeg:[0.12,-1,0.05], RupperLeg:[-0.12,-1,0.05], LlowerLeg:[0.05,-0.08,-1], RlowerLeg:[-0.05,-0.08,-1], Lfoot:[0,-0.25,-1], Rfoot:[0,-0.25,-1] } },
  relief: { rot:{ head:[-6,8,0] }, aim:{ LupperArm:[0.15,-1,0.05], LlowerArm:[0.05,-1,0.15], RupperArm:[-0.12,-1,0.3], RlowerArm:[0.75,0.3,0.6], ...LEGS } },
  support:{ rot:{ head:[4,-25,0] }, aim:{ LupperArm:[0.15,-1,0.05], LlowerArm:[0.05,-1,0.2], RupperArm:[-0.55,-0.7,0.45], RlowerArm:[-0.35,-0.2,1], ...LEGS } },
  guide:  { rot:{ head:[4,25,0] }, aim:{ RupperArm:[-0.15,-1,0.05], RlowerArm:[-0.05,-1,0.2], LupperArm:[0.5,-0.7,0.5], LlowerArm:[0.3,-0.1,1], ...LEGS } },
};

// ---------- Hilfen ----------
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
function cam(S,pos,tgt,fov=40,roll=0){ const c=S.camera; c.position.set(...pos); c.up.set(0,1,0); c.lookAt(new THREE.Vector3(...tgt)); if(roll) c.rotateZ(roll*Math.PI/180); c.fov=fov; c.updateProjectionMatrix(); }
function lerp3(a,b,t){ return a.map((v,i)=>v+(b[i]-v)*t); }
// Kabinenlicht: Zustand + Flackern (0..1)
export function cabinLight(S,state,flick=1){ const L=LIGHT.cabin[state], l=S.lights, c=S.cabin;
  c.ledMat.emissiveIntensity=3.2*L.led*flick; l.key.intensity=L.key*flick; l.k2.intensity=1.2*L.led*flick; l.front.intensity=0.6*L.led*flick;
  l.hemi.intensity=L.fill; l.hemi.color.setHex(L.fillCol); l.rim.intensity=L.rim; l.rim2.intensity=L.rim*0.5; l.disp.intensity=L.disp; l.coneMat.uniforms.uS.value=S.hall&&S.hall.g.visible?0:L.cone*flick; S.scene.environmentIntensity=L.env;
  c.ledMat.emissive.setHex(state==='alarm'?0xffd2a0:0xffe2b8); S.exposure=L.exposure; }
function scene(S,{hall=false,shaft=false,doors=0,cabY=0}={}){ S.hall.g.visible=hall; S.shaft.g.visible=shaft; S.cabin.cab.position.set(0,cabY,0);
  for(const d of S.cabin.doors) d.g.position.x=d.x0+d.s*doors*0.47; for(const d of S.hall.doors) d.g.position.x=d.x0+d.s*doors*0.47;
  S.lights.hemi.visible=!hall; for(const k in S.C) S.C[k].holder.visible=false; S.phone.visible=false;
  for(const k in S.cabin.buttons){ S.cabin.buttons[k].userData.lit(0); S.cabin.buttons[k].userData.press(0); } S.cabin.mic.material.emissiveIntensity=0; }
function hero(S,pose,x,z,ry=0,opts){ const h=S.C.hero; h.holder.visible=true; place(h,pose,x,z,ry,opts); h.holder.position.y+=S.cabin.cab.position.y; h.holder.updateMatrixWorld(true); return h; }
function phoneInHand(S){ S.phone.visible=true; attachToHand(S.phone,S.C.hero,'R',{out:0.06}); S.phone.rotateZ(Math.PI/2*0.0); S.phone.rotateX(-1.1); }

// ---------- Einstellungen (Standbilder/Testframes) ----------
export const SHOTS = {
  // Vorschlag Einstieg: Kabine rast im Schacht nach unten (Kamera unten, Blick nach oben)
  intro_schacht(S,t=0){ scene(S,{shaft:true,cabY:3.2}); cabinLight(S,'alarm'); S.scene.environmentIntensity=0.5;
    S.shaft.pl.position.set(-0.6,1.0,0.6); S.shaft.cool.position.set(0.8,-2,-0.6); S.shaft.ropes.forEach(r=>{ r.scale.y=40; r.position.y=3.2+2.6+20; });
    S.cabin.cab.position.y=-3.4; S.shaft.pl.position.set(0.6,1.2,0.5); S.shaft.cool.position.set(-0.7,-1.5,-0.7);
    S.shaft.ropes.forEach(r=>{ r.scale.y=40; r.position.y=-3.4+2.6+20; });
    cam(S,[0.75,1.5,0.72],[-0.05,-2.4,-0.1],58,-10); S.exposure=1.2; },
  s1_anzeige(S,t=0){ scene(S); cabinLight(S,'normal'); S.cabin.display.userData.set({text:'12',dir:'up',arrowOn:true});
    hero(S,P.phone,0.12,0.12,Math.PI); phoneInHand(S);
    cam(S,[0.08,1.86,-0.5],[0.15,2.16,0.69],30); },
  s1_held(S,t=0){ scene(S); cabinLight(S,'normal'); S.cabin.display.userData.set({text:'12',dir:'up',arrowOn:true});
    hero(S,P.phone,0.12,0.12,Math.PI); phoneInHand(S);
    cam(S,[-0.05,1.55,-0.66],[0.12,1.2,0.4],56); },
  s2_ruckeln(S,t=0){ scene(S); cabinLight(S,'alarm',0.55); S.cabin.display.userData.set({text:'9',dir:'down',arrowOn:true});
    hero(S,P.scared,0.12,0.12,Math.PI); S.phone.visible=true; attachToHand(S.phone,S.C.hero,'R',{out:0.06}); S.phone.rotateX(-1.1);
    cam(S,[0.0,1.62,-0.42],[0.13,1.62,0.2],38,-4); },
  s2_anzeige(S,t=0){ scene(S); cabinLight(S,'alarm',0.4); S.cabin.display.userData.set({text:'10',dir:'down',arrowOn:true});
    hero(S,P.scared,0.12,0.12,Math.PI);
    cam(S,[0.05,1.75,-0.1],[0.15,2.18,0.69],34,6); },
  s3_knoepfe(S,t=0){ scene(S); cabinLight(S,'alarm',0.7); S.cabin.display.userData.set({text:'7',dir:'down',arrowOn:true});
    const b=S.cabin.buttons; b['8'].userData.lit(1); b['7'].userData.lit(1); b['6'].userData.lit(0.6); b['7'].userData.press(1);
    hero(S,P.hammer,-0.5,0.08,0);
    cam(S,[-0.3,1.5,0.22],[-0.55,1.3,0.69],34,-5); },
  s4_boden(S,t=0){ scene(S); cabinLight(S,'calm',0.8); S.cabin.display.userData.set({text:'4',dir:null,arrowOn:false});
    hero(S,P.dazed,0.0,0.05,Math.PI*0.5);
    cam(S,[0.05,2.22,-0.18],[0.0,0,0.06],62); },
  s5_sprung(S,t=0){ scene(S); cabinLight(S,'alarm',0.65); S.cabin.display.userData.set({text:'5',dir:'down',arrowOn:true});
    hero(S,P.jump,0.12,0.0,Math.PI,{dy:0.3});
    cam(S,[-0.68,1.15,-0.62],[0.2,1.35,0.3],78,-4); },
  s7_notruf(S,t=0){ scene(S); cabinLight(S,'alarm',0.75); S.cabin.display.userData.set({text:'4',dir:'down',arrowOn:true});
    const b=S.cabin.buttons; b.NOTRUF.userData.lit(1); b.NOTRUF.userData.press(1); S.cabin.mic.material.emissiveIntensity=3;
    hero(S,P.talk,-0.52,0.14,0);
    cam(S,[-0.42,1.06,0.4],[-0.55,1.03,0.69],30,0); },
  s7_gesicht(S,t=0){ scene(S); cabinLight(S,'alarm',0.75); S.cabin.buttons.NOTRUF.userData.lit(1); S.cabin.mic.material.emissiveIntensity=3;
    hero(S,P.talk,-0.52,0.14,0);
    cam(S,[0.25,1.45,0.45],[-0.5,1.3,0.35],50,0); },
  s8_schutz(S,t=0){ scene(S); cabinLight(S,'alarm',0.6); S.cabin.display.userData.set({text:'4',dir:'down',arrowOn:true});
    hero(S,P.cover,0.1,-0.2,0.35);
    cam(S,[-0.62,1.15,0.62],[0.1,0.5,-0.25],66,-3); },
  s10_rettung(S,t=0){ scene(S,{hall:true,doors:1}); cabinLight(S,'calm');
    const y=HALL.y; const h=S.C.hero, a=S.C.m1, b=S.C.m2;
    h.holder.visible=a.holder.visible=b.holder.visible=true;
    place(h,P.relief,0.12,1.5,0.15); h.holder.position.y+=y;
    place(a,P.support,-0.5,1.5,0.55); a.holder.position.y+=y;
    place(b,P.guide,0.78,1.6,-0.6); b.holder.position.y+=y;
    for(const c of [h,a,b]) c.holder.updateMatrixWorld(true);
    S.scene.environmentIntensity=0.8; S.exposure=0.95; cam(S,[1.25,y+1.4,3.45],[0.1,y+1.0,1.2],58,0); },
};
SHOTS.dbg_hall=(S)=>{ SHOTS.s10_rettung(S); const y=HALL.y; cam(S,[3.5,y+1.6,1.4],[-2,y+1.0,2.6],70); };
export const PREVIEW=Object.keys(SHOTS).map(k=>[k,0]);
export { cam, scene as setup, hero, phoneInHand };
