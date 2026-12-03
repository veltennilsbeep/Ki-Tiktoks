import * as THREE from 'three';
import { CAB, PAL } from './art.js';
import { gh } from './world.js';
import { tbox } from './tex.js';
// Platziert die Poly-Haven-Modelle (Hütte innen + Umgebung) in echten Maßen.
export function furnish(W){ const M=W.M, cab=W.cabin; const inside=cab.inside; const FT=cab.FY+0.03; const out=W.props;
  const ground=(o,y)=>{ o.updateMatrixWorld(true); const b=new THREE.Box3().setFromObject(o); o.position.y+=y-b.min.y; o.updateMatrixWorld(true); };
  // Tisch an der Ostwand (Längsseite entlang z), etwas höher skaliert
  // Rustikaler Holztisch (selbst gebaut, Poly-Haven-Holz)
  const TT=FT+0.76; const tx=CAB.x1-0.5, tz=CAB.doorZ-0.25; const table=new THREE.Group(); inside.add(table);
  table.add(tbox('wood',0.72,0.05,1.35,tx,TT-0.025,tz,{ color:0xb09880 }));
  for(const [dx,dz] of [[-0.3,-0.6],[0.3,-0.6],[-0.3,0.6],[0.3,0.6]]) table.add(tbox('wood',0.06,TT-FT-0.05,0.06,tx+dx,(TT+FT)/2-0.025,tz+dz,{ color:0x9a8270 }));
  table.add(tbox('wood',0.04,0.06,1.1,tx-0.3,FT+0.18,tz,{ color:0x9a8270 }));
  // Funkgerät (verstaubt): Pivot-Gruppe, damit es in die Hände genommen werden kann
  const radio=new THREE.Group(); const r=M.radio; r.scale.setScalar(0.55); r.position.set(0.05*0.55,0,-0.07*0.55); radio.add(r);
  r.traverse(m=>{ if(m.isMesh){ const ms=Array.isArray(m.material)?m.material:[m.material]; ms.forEach(x=>{ x.color=x.color||new THREE.Color(1,1,1); x.color.lerp(new THREE.Color(0xd8d0c0),0.3); x.envMapIntensity=0.5; x.roughness=Math.min(1,(x.roughness??0.8)+0.2); }); } });
  const dial=new THREE.Mesh(new THREE.PlaneGeometry(0.11,0.045),new THREE.MeshStandardMaterial({ color:0x101208, emissive:0x9cff6a, emissiveIntensity:0, roughness:0.3 })); dial.position.set(-0.02,0.14,0.13); radio.add(dial);
  const led=new THREE.Mesh(new THREE.SphereGeometry(0.008,8,6),new THREE.MeshStandardMaterial({ color:0x200000, emissive:0xff3010, emissiveIntensity:0 })); led.position.set(0.08,0.14,0.13); radio.add(led);
  const rlight=new THREE.PointLight(0xc8ff8a,0,1.6,2); rlight.position.set(0,0.18,0.3); radio.add(rlight);
  // Staubschicht oben auf dem Gerät
  const dust=new THREE.Mesh(new THREE.BoxGeometry(0.27,0.004,0.18),new THREE.MeshStandardMaterial({ color:0xb8b0a0, roughness:1, transparent:true, opacity:0.55 })); dust.visible=false;
  radio.userData.home={ p:new THREE.Vector3(CAB.x1-0.5,TT,CAB.doorZ-0.62), ry:-Math.PI/2 }; radio.position.copy(radio.userData.home.p); radio.rotation.y=-Math.PI/2; inside.add(radio);
  // Öllampe auf dem Tisch
  const oil=M.oil; oil.scale.setScalar(0.5); oil.position.set(CAB.x1-0.36,0,CAB.doorZ+0.36); inside.add(oil); ground(oil,TT);
  cab.lamp.position.set(oil.position.x-0.35,TT+0.75,oil.position.z); cab.lampSpot.position.set(oil.position.x-0.05,TT+0.3,oil.position.z); cab.lampSpot.target.position.set(CAB.x0-1,0.2,CAB.doorZ+0.2);
  const flame=new THREE.Mesh(new THREE.SphereGeometry(0.018,8,6),new THREE.MeshBasicMaterial({ color:0xffc070 })); flame.scale.set(1,1.8,1); flame.position.set(oil.position.x,TT+0.2,oil.position.z); inside.add(flame);
  // Schaukelstuhl in der Nordost-Ecke, schaut in den Raum (Pivot an den Kufen)
  const chair=new THREE.Group(); const c=M.chair; chair.add(c); c.position.y=-0.1; chair.position.set(CAB.x1-0.85,FT,CAB.z1-0.75); chair.rotation.y=Math.atan2(-1,-0.9); inside.add(chair);
  const rock=new THREE.Group(); chair.remove(c); chair.add(rock); rock.add(c);
  // Ofen (Südost-Ecke) mit Rohr, Bücherregal an der Südwand, Eimer, Kiste
  const stove=M.stove; stove.position.set(CAB.x1-0.55,0,CAB.z0+0.55); inside.add(stove); ground(stove,FT);
  { const pipe=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,1.6,10),new THREE.MeshStandardMaterial({ color:0x2a2c30, roughness:0.6 })); pipe.position.set(CAB.x1-0.55,FT+1.6,CAB.z0+0.55); inside.add(pipe); }
  const shelf=M.shelf; shelf.position.set(CAB.x0+1.1,0,CAB.z0+0.38); inside.add(shelf); ground(shelf,FT);
  const bucket=M.bucket; bucket.scale.setScalar(0.8); bucket.position.set(CAB.x1-1.25,0,CAB.z0+0.45); inside.add(bucket); ground(bucket,FT);
  // Draußen: Baumstumpf mit Axt, Laterne neben der Tür, umgestürzter Stamm
  const stump=M.stump; stump.scale.setScalar(0.55); stump.position.set(CAB.x0-1.6,0,CAB.z0-0.4); out.add(stump); ground(stump,gh(CAB.x0-1.6,CAB.z0-0.4)-0.05);
  const axe=M.axe; axe.scale.setScalar(1.4); axe.rotation.set(0.5,0.4,0.2); axe.position.set(CAB.x0-1.55,0,CAB.z0-0.4); out.add(axe); ground(axe,gh(CAB.x0-1.6,CAB.z0-0.4)+0.15);
  const lan=M.lantern; lan.position.set(CAB.x0-0.12,0,CAB.doorZ+0.85); out.add(lan); ground(lan,1.75);
  const log=M.log; log.scale.setScalar(0.9); log.rotation.y=0.6; log.position.set(1.0,0,-10.5); out.add(log); ground(log,gh(1,-10.5)-0.25);
  return Object.assign(W,{ radio, dial, led, rlight, chair, rock, flame, TT });
}
