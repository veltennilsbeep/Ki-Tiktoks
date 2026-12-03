import * as THREE from 'three';
import { PAL, LIGHT, CLOTH } from './art.js';
import { texMat, worldUV, detailTex } from './tex.js';

// ---------- Handy mit Unwetter-Warnung (Bildschirm zeigt nach +z) ----------
export function makePhone(){ const g=new THREE.Group();
  const body=new THREE.Mesh(new THREE.BoxGeometry(0.074,0.152,0.009),new THREE.MeshStandardMaterial({ color:PAL.phone, roughness:0.35, metalness:0.4, envMapIntensity:0.6 })); body.castShadow=true; g.add(body);
  const c=document.createElement('canvas'); c.width=360; c.height=740; const x=c.getContext('2d');
  const F='"DejaVu Sans","Arial",sans-serif';
  x.fillStyle='#14171b'; x.fillRect(0,0,360,740);
  x.fillStyle='#d8261c'; x.fillRect(0,0,360,250);
  x.fillStyle='#fff'; x.font='bold 30px '+F; x.fillText('12:47',22,44); x.font='24px '+F; x.fillText('▮▮▮  87%',220,44);
  // Warndreieck
  x.beginPath(); x.moveTo(180,70); x.lineTo(250,190); x.lineTo(110,190); x.closePath(); x.fillStyle='#ffd21f'; x.fill(); x.lineWidth=8; x.strokeStyle='#1a1a1a'; x.stroke();
  x.fillStyle='#1a1a1a'; x.font='bold 84px '+F; x.textAlign='center'; x.fillText('!',180,182);
  x.fillStyle='#fff'; x.font='bold 34px '+F; x.fillText('EXTREME GEFAHR',180,236);
  x.fillStyle='#ffd21f'; x.font='bold 64px '+F; x.fillText('TORNADO',180,340);
  x.fillStyle='#fff'; x.font='bold 40px '+F; x.fillText('WARNUNG',180,395);
  x.fillStyle='#c9ced6'; x.font='28px '+F; ['Ein Tornado nähert','sich deinem','Standort.'].forEach((l,i)=>x.fillText(l,180,470+i*40));
  x.fillStyle='#d8261c'; x.beginPath(); x.roundRect?x.roundRect(60,620,240,70,35):x.rect(60,620,240,70); x.fill(); x.fillStyle='#fff'; x.font='bold 32px '+F; x.fillText('OK',180,667);
  const tex=new THREE.CanvasTexture(c); tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=8;
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(0.068,0.14),new THREE.MeshStandardMaterial({ color:0x000000, emissive:0xffffff, emissiveMap:tex, emissiveIntensity:1.15, roughness:0.2 }));
  scr.position.z=0.0052; g.add(scr); g.userData.screen=scr; g.visible=false; return g; }

// ---------- Kleidung/Haut der Figuren: Standard-Material + triplanare Poly-Haven-Stoffstruktur ----------
export function dressChar(ch, recolor={}, hide=[]){
  for(const mesh of Object.values(ch.meshes)){
    const list=Array.isArray(mesh.material)?mesh.material:[mesh.material];
    const out=list.map(old=>{
      const col=recolor[old.name]!==undefined? new THREE.Color(recolor[old.name]) : old.color.clone();
      const skin=/Haut|Skin|Lippen/.test(old.name), eye=/Augen|Iris|Pupille/.test(old.name), glass=/Brille/.test(old.name);
      const glow=/Glas|LED/.test(old.name);
      const m=new THREE.MeshStandardMaterial({ color:col, flatShading:!skin && !eye, roughness: eye?0.25: skin?0.7:0.9, metalness:0, envMapIntensity:LIGHT.env,
        emissive: glow? new THREE.Color(/LED/.test(old.name)?0xff3010:0xfff0c8):0x000000, emissiveIntensity: glow?0:0 });
      if(glow) m.userData.glow=true;
      m.name=old.name; if(hide.some(h=>h.test(old.name))) m.visible=false;
      const cl=glow?null:CLOTH.find(([re])=>re.test(old.name));
      if(cl){ const det=detailTex(cl[1]); const str=cl[2]; const tile=cl[3]??(cl[1]==='denim_fabric'?0.12:0.16);
        m.onBeforeCompile=(sh)=>{ sh.uniforms.uDet={value:det}; sh.uniforms.uStr={value:str}; sh.uniforms.uTile={value:1/tile};
          sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vTP; varying vec3 vTN;')
            .replace('#include <begin_vertex>','#include <begin_vertex>\nvTP=position; vTN=normal;');
          sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uDet; uniform float uStr; uniform float uTile; varying vec3 vTP; varying vec3 vTN;')
            .replace('#include <map_fragment>',`#include <map_fragment>
              { vec3 bw=pow(abs(normalize(vTN)),vec3(4.)); bw/=dot(bw,vec3(1.));
                float d=texture2D(uDet,vTP.zy*uTile).r*bw.x+texture2D(uDet,vTP.xz*uTile).r*bw.y+texture2D(uDet,vTP.xy*uTile).r*bw.z;
                diffuseColor.rgb*=1.+(d-0.5)*2.*uStr; }`); };
        m.customProgramCacheKey=()=>'cloth'+cl[1]; }
      return m; });
    mesh.material = Array.isArray(mesh.material)? out : out[0];
  }
}

// Objekt an eine Hand heften: Ausrichtung entlang des Unterarms (Ellbogen -> Hand)
const _a=new THREE.Vector3(), _b=new THREE.Vector3(), _m=new THREE.Matrix4(), _up=new THREE.Vector3();
export function attachToHand(obj, ch, side='R', opt={}){
  const lo=ch.primary[side+'lowerArm'], ha=ch.primary[side+'hand']; lo.getWorldPosition(_a); ha.getWorldPosition(_b);
  const fwd=_b.clone().sub(_a).normalize();
  if(opt.hang){ obj.position.copy(_b).addScaledVector(fwd,0.06); obj.position.y-=opt.hang; obj.quaternion.identity(); obj.rotation.y=opt.ry||0; return; }
  _up.set(0,1,0); if(Math.abs(fwd.y)>0.9) _up.set(0,0,1);
  _m.lookAt(new THREE.Vector3(), fwd.clone().negate(), _up); obj.quaternion.setFromRotationMatrix(_m);
  obj.position.copy(_b).addScaledVector(fwd, opt.out??0.07); if(opt.dy) obj.position.y+=opt.dy;
}
