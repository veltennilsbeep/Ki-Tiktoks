import { P, cam, put, bikePose, face } from './stage.js';
import { SPOT, CELLAR } from './world.js';
import { HOUSE } from './art.js';
function base(S,{ mood=1, ruin=false, tor=[30,-90] }={}){ const W=S.world; W.lights.mood(mood); W.sky.material.uniforms.uDark.value=mood;
  for(const c of Object.values(S.C)) c.holder.visible=false; S.phone.visible=false;
  W.hero.g.visible=!ruin; W.hero.ruin.visible=ruin; W.debris.visible=ruin; W.hero.bulb.intensity=0; W.hero.hallLamp.intensity=0; W.hero.stairL.intensity=0;
  W.tornado.set(tor[0],tor[1],2.0); W.bike.position.set(SPOT.bike[0],0.14,SPOT.bike[1]); W.bike.rotation.set(0,0.15,0.12);
  W.car.position.set(SPOT.car[0],0.02,SPOT.car[1]); W.car.rotation.set(0,Math.PI,0); W.flyTree.position.set(...[SPOT.tree[0],0,SPOT.tree[1]]); }
export const SHOTS = {
  street(S){ base(S); put(S.C.hero,P.stand,SPOT.hero[0],0.14,SPOT.hero[1],Math.PI); S.world.lights.focus(0,1,2,24); cam(S,[4.5,1.7,1.0],[0.3,1.4,5.6],42); },
  tornado(S){ base(S); put(S.C.hero,P.lookUp,SPOT.hero[0],0.14,SPOT.hero[1],Math.PI); S.world.lights.focus(0,1,0,24); cam(S,[1.6,1.5,8.4],[10,22,-80],40); },
  wide(S){ base(S); put(S.C.hero,P.stand,SPOT.hero[0],0.14,SPOT.hero[1],Math.PI); S.world.lights.focus(0,1,5,30); cam(S,[-14,6,-6],[2,3,8],45); },
  car(S){ base(S); put(S.C.hero,P.beg,-8.6,0.14,4.0,Math.PI); const c=S.world.car; put(S.C.man,P.drive,c.position.x,0.02,c.position.z+0.38,-Math.PI/2,{seatY:0.95}); put(S.C.woman,P.sit,c.position.x,0.02,c.position.z-0.38,-Math.PI/2,{seatY:0.95});
    S.world.lights.focus(-9,1,2,10); cam(S,[-6.5,1.6,6.5],[-9,1.1,2],40); },
  bike(S){ base(S); const b=S.world.bike; b.position.set(-6,0.0,1.2); b.rotation.set(0,Math.PI,0); put(S.C.hero,bikePose(0.6),-6.0,0.0,1.2,-Math.PI/2,{seatY:0.95}); S.world.lights.focus(-6,1,1,10); cam(S,[-6.2,1.3,-3.2],[-6,0.9,1.2],40); },
  cellar(S){ base(S); put(S.C.hero,P.cowerEars,2.9,CELLAR.y,16.5,Math.PI); S.world.hero.bulb.intensity=1.2; S.world.lights.focus(0,-1,14,10); cam(S,[0.2,CELLAR.y+1.6,14.6],[2.6,CELLAR.y+0.7,16.4],52); },
  stairs(S){ base(S); put(S.C.hero,P.stand,1.6,CELLAR.y+1.3,12.2,0); S.world.hero.hallLamp.intensity=1.5; S.world.hero.stairL.intensity=1; S.world.lights.focus(1.6,0,11,8); cam(S,[1.6,1.9,9.0],[1.6,-0.5,13.0],55); },
  ruin(S){ base(S,{ruin:true}); put(S.C.hero,P.confused,1.0,0.3,12,Math.PI); S.world.lights.focus(0,1,10,20); cam(S,[-5,2.5,5],[1,1,12],45); },
};
SHOTS.torfar=(S)=>{ SHOTS.tornado(S); S.world.tornado.set(60,-170,2.0); cam(S,[1.6,1.5,8.4],[20,25,-80],42); };
SHOTS.stairs2=(S)=>{ SHOTS.stairs(S); S.world.hero.g.visible=false; };
SHOTS.stairs3=(S)=>{ SHOTS.stairs(S); cam(S,[1.6,1.2,10.6],[1.6,-0.5,13.0],55); };
SHOTS.tor3=(S)=>{ SHOTS.tornado(S); S.world.tornado.set(70,-260,2.0); cam(S,[1.6,2.2,8.4],[25,30,-80],42); };
SHOTS.tor4=(S)=>{ SHOTS.tornado(S); S.world.tornado.set(40,-150,2.0); cam(S,[-3,6,12],[20,25,-80],45); };
SHOTS.doorOpen=(S)=>{ SHOTS.stairs(S); S.world.hero.doorLeaf.rotation.y=-1.6; cam(S,[1.6,1.7,8.6],[1.6,0.2,12.5],50); };
SHOTS.carA=(S)=>{ SHOTS.car(S); S.C.hero.holder.visible=false; cam(S,[-4.5,2.6,5.5],[-9,0.9,1.75],40); };
SHOTS.carB=(S)=>{ SHOTS.car(S); S.C.hero.holder.visible=false; cam(S,[-14.5,1.4,-2.5],[-9,0.9,1.75],40); };
SHOTS.carC=(S)=>{ SHOTS.car(S); S.C.hero.holder.visible=false; const c=S.world.car; cam(S,[-8.1,1.35,1.75],[-14,0.9,1.6],58); };
