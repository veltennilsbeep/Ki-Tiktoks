import { P, cam, setup, W, put, seatPos, placePax, putWorld } from './stage.js';
import { HERO_SEAT } from './world.js';

// Testeinstellungen (Standbilder) zum Prüfen von Welt, Licht, Figuren
export const SHOTS = {
  innen(S){ setup(S,{ front:-160 }); placePax(S,0); const sp=seatPos(2,1,0); put(S,S.hero,P.sitWindow,1,sp.x,sp.z,sp.ry);
    S.world.lights.focus(...W(S,1,0,1,0),12); cam(S,W(S,1,-7.6,1.65,-0.2),W(S,1,-0.5,1.15,0.5),50); },
  held(S){ setup(S,{ front:-160 }); placePax(S,0); const sp=seatPos(2,1,0); put(S,S.hero,P.sitWindow,1,sp.x,sp.z,sp.ry);
    S.world.lights.focus(...W(S,1,0,1,0),8); cam(S,W(S,1,0.6,1.45,0.35),W(S,1,-0.85,1.25,1.1),42); },
  aussen(S){ setup(S,{ front:-60, inside:false }); S.world.lights.focus(-25,2,0,40); cam(S,[-6,2.4,7.5],[-40,2.0,0],42); },
  nobeam(S){ SHOTS.innen(S); S.scene.getObjectByName('wire').visible=false; },
  nobeam2(S){ SHOTS.innen(S); S.scene.getObjectByName('wire').visible=true; S.world.beams.beams.forEach(b=>b.visible=false); },
  baum(S){ setup(S,{ front:-60, inside:false }); S.world.lights.focus(0,1,0,16); cam(S,[-14,3.0,5],[0,1.2,-1],40); },
  fuehrer(S){ setup(S,{ front:-150, car:0 });  S.world.lights.focus(...W(S,0,7,1,0),8); cam(S,W(S,0,6.4,1.7,0.6),W(S,0,8.9,1.0,-0.1),55); },
  knopf(S){ setup(S,{ front:-150, car:2 }); S.world.lights.focus(...W(S,2,6,1,0),8); cam(S,W(S,2,6.9,1.45,-0.2),W(S,2,8.5,1.25,-0.75),48); },
  vonvorne(S){ setup(S,{ front:-40, inside:false }); S.world.lights.focus(-20,2,0,40); cam(S,[-2,1.6,-2.8],[-30,2.0,0.4],40); },
};
SHOTS.dbg1=(S)=>{ SHOTS.innen(S); S.post.ao.enabled=false; };
SHOTS.dbg2=(S)=>{ SHOTS.innen(S); S.post.ao.enabled=true; S.scene.children.forEach(o=>{ if(o.isGroup && !o.children.some(c=>c.name&&c.name.startsWith('car'))) o.visible=false; }); };
SHOTS.dbg3=(S)=>{ SHOTS.innen(S); S.scene.children.forEach(o=>{ o.visible=true; }); S.world.lights.sun.castShadow=false; };
SHOTS.dbg4=(S)=>{ SHOTS.innen(S); S.scene.traverse(o=>{ if(o.name==='railtop') o.visible=false; }); };
SHOTS.dbg5=(S)=>{ SHOTS.innen(S); S.scene.traverse(o=>{ if(o.name==='railtop') o.visible=true; if(o.name==='rail') o.visible=false; }); };
SHOTS.cabside=(S)=>{ SHOTS.fuehrer(S); cam(S,W(S,0,7.2,1.3,1.2),W(S,0,8.9,0.6,-0.6),60); };
SHOTS.pax=(S)=>{ SHOTS.innen(S); cam(S,W(S,1,2.2,1.5,0.0),W(S,1,-3.5,0.9,-0.9),55); };
SHOTS.heroside=(S)=>{ SHOTS.held(S); cam(S,W(S,1,-0.9,1.3,-0.2),W(S,1,-0.9,1.0,1.1),55); };
SHOTS.herofront=(S)=>{ SHOTS.held(S); cam(S,W(S,1,0.35,1.45,0.75),W(S,1,-0.9,1.3,1.13),50); };
SHOTS.beam=(S)=>{ SHOTS.innen(S); cam(S,W(S,1,3.0,1.6,-1.0),W(S,1,-1.5,0.6,0.3),60); };
SHOTS.baum2=(S)=>{ setup(S,{ front:-60, inside:false }); S.world.lights.focus(0,1,0,16); cam(S,[-16,2.4,3.5],[0,1.8,-2],38); };
SHOTS.cabdoor=(S)=>{ setup(S,{ front:-150, car:0 }); S.world.train.cars[0].gangDoors.front.userData.open(1); S.world.lights.focus(...W(S,0,7,1,0),8); cam(S,W(S,0,3.9,1.75,-0.3),W(S,0,8.05,0.95,-0.45),44); };
SHOTS.cabdoor2=(S)=>{ SHOTS.cabdoor(S); S.world.train.cars[0].gangDoors.front.visible=false; };
