import * as THREE from 'three';
import { PAL, LIGHT, CLOTH } from './art.js';
import { texMat, worldUV, detailTex } from './tex.js';

// ---------- Pistole (Low-Poly, ~0.2 m) – Lauf zeigt entlang +z ----------
export function makeGun(){
  const g=new THREE.Group(); const m=texMat('metalDark',{ color:PAL.gun, roughness:0.5 });
  const part=(w,h,d,x,y,z,rx=0)=>{ const b=new THREE.Mesh(worldUV(new THREE.BoxGeometry(w,h,d),0.3),m); b.position.set(x,y,z); b.rotation.x=rx; b.castShadow=true; g.add(b); return b; };
  part(0.032,0.036,0.19, 0,0.012,0.03);             // Schlitten
  part(0.03,0.1,0.042, 0,-0.05,-0.035, 0.28);       // Griff
  part(0.008,0.03,0.05, 0,-0.022,0.02);             // Abzugsbügel
  const muzzle=new THREE.Object3D(); muzzle.position.set(0,0.012,0.13); g.add(muzzle); g.userData.muzzle=muzzle;
  return g; }
// Mündungsfeuer (kurzer heller Stern + Licht)
export function makeFlash(){ const g=new THREE.Group();
  const mat=new THREE.MeshBasicMaterial({ color:PAL.flash, transparent:true, opacity:0.95, blending:THREE.AdditiveBlending, depthWrite:false, fog:false });
  for(let i=0;i<3;i++){ const c=new THREE.Mesh(new THREE.ConeGeometry(0.035,0.22,6),mat); c.rotation.x=Math.PI/2; c.rotation.z=i*1.05; c.position.z=0.1; g.add(c); }
  const s=new THREE.Mesh(new THREE.SphereGeometry(0.05,10,8),mat); g.add(s);
  const l=new THREE.PointLight(0xffc070, 1.2, 2.5, 2); g.add(l); g.scale.setScalar(0.6); g.visible=false; return g; }

// ---------- Geldsack ----------
export function makeBag(){ const g=new THREE.Group();
  const pts=[]; const prof=[[0,0],[0.12,0.01],[0.19,0.07],[0.21,0.17],[0.18,0.27],[0.1,0.33],[0.045,0.37],[0.06,0.43],[0.03,0.45],[0,0.45]];
  for(const [r,y] of prof) pts.push(new THREE.Vector2(r,y));
  const geo=worldUV(new THREE.LatheGeometry(pts,9),0.5); const sack=new THREE.Mesh(geo, texMat('sack',{ flatShading:true })); sack.castShadow=sack.receiveShadow=true; g.add(sack);
  const tie=new THREE.Mesh(new THREE.TorusGeometry(0.05,0.014,6,12), texMat('leather',{ color:PAL.bagTie })); tie.rotation.x=Math.PI/2; tie.position.y=0.37; g.add(tie);
  return g; }

// ---------- Blutlache (klein, flach) ----------
export function makeBlood(seed=3){ const N=28, pts=[]; let a=seed;
  const rnd=()=>{ a=(a*16807)%2147483647; return a/2147483647; };
  for(let i=0;i<N;i++){ const t=i/N*Math.PI*2; const r=0.16*(0.75+0.35*rnd()); pts.push(new THREE.Vector2(Math.cos(t)*r*1.25, Math.sin(t)*r)); }
  const shape=new THREE.Shape(new THREE.SplineCurve([...pts,pts[0]]).getPoints(80));
  const geo=new THREE.ShapeGeometry(shape); geo.rotateX(-Math.PI/2);
  const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({ color:PAL.blood, roughness:0.25, metalness:0, envMapIntensity:0.3 }));
  m.receiveShadow=true; m.position.y=0.004; return m; }

// ---------- Kleidung/Haut der Figuren: Standard-Material + triplanare Poly-Haven-Stoffstruktur ----------
export function dressChar(ch, recolor={}, hide=[]){
  for(const mesh of Object.values(ch.meshes)){
    const list=Array.isArray(mesh.material)?mesh.material:[mesh.material];
    const out=list.map(old=>{
      const col=recolor[old.name]!==undefined? new THREE.Color(recolor[old.name]) : old.color.clone();
      const skin=/Haut|Skin|Lippen/.test(old.name), eye=/Augen|Iris|Pupille/.test(old.name), glass=/Brille/.test(old.name);
      const m=new THREE.MeshStandardMaterial({ color:col, flatShading:!skin && !eye, roughness: eye?0.25: skin?0.7:0.9, metalness:0, envMapIntensity:LIGHT.env });
      m.name=old.name; if(hide.some(h=>h.test(old.name))) m.visible=false;
      const cl=CLOTH.find(([re])=>re.test(old.name));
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
