import * as THREE from 'three';
import { PAL, LIGHT, CLOTH } from './art.js';
import { texMat, worldUV, detailTex } from './tex.js';

// ---------- Handy im Kamera-Modus: Bildschirm zeigt das echte Bild einer Handy-Kamera (Render-Target) + REC-Oberfläche ----------
export function makePhone(){ const g=new THREE.Group();
  const body=new THREE.Mesh(new THREE.BoxGeometry(0.074,0.152,0.009),new THREE.MeshStandardMaterial({ color:PAL.phone, roughness:0.35, metalness:0.4, envMapIntensity:0.6 })); body.castShadow=true; g.add(body);
  const lens=new THREE.Mesh(new THREE.CylinderGeometry(0.006,0.006,0.003,10),new THREE.MeshStandardMaterial({ color:0x050505, roughness:0.1, metalness:0.5 })); lens.rotation.x=Math.PI/2; lens.position.set(-0.024,0.058,-0.0055); g.add(lens);
  const rt=new THREE.WebGLRenderTarget(216,444,{ colorSpace:THREE.SRGBColorSpace }); const cam=new THREE.PerspectiveCamera(62,216/444,0.1,1500);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(0.068,0.14),new THREE.MeshBasicMaterial({ map:rt.texture, toneMapped:false })); scr.position.z=0.0052; g.add(scr);
  const c=document.createElement('canvas'); c.width=216; c.height=444; const x=c.getContext('2d'); const F='"DejaVu Sans",sans-serif';
  x.clearRect(0,0,216,444); x.fillStyle='rgba(0,0,0,0.45)'; x.fillRect(0,0,216,34); x.fillRect(0,380,216,64);
  x.fillStyle='#ff2a2a'; x.beginPath(); x.arc(20,17,7,0,7); x.fill(); x.fillStyle='#fff'; x.font='bold 15px '+F; x.fillText('REC  00:07',34,23);
  x.strokeStyle='#fff'; x.lineWidth=5; x.beginPath(); x.arc(108,412,24,0,7); x.stroke(); x.fillStyle='#ff2a2a'; x.beginPath(); x.arc(108,412,17,0,7); x.fill();
  x.strokeStyle='rgba(255,255,255,0.8)'; x.lineWidth=2; for(const [cx,cy,dx,dy] of [[14,48,1,1],[202,48,-1,1],[14,368,1,-1],[202,368,-1,-1]]){ x.beginPath(); x.moveTo(cx,cy+dy*18); x.lineTo(cx,cy); x.lineTo(cx+dx*18,cy); x.stroke(); }
  const ui=new THREE.CanvasTexture(c); ui.colorSpace=THREE.SRGBColorSpace;
  const uiM=new THREE.Mesh(new THREE.PlaneGeometry(0.068,0.14),new THREE.MeshBasicMaterial({ map:ui, transparent:true, toneMapped:false, depthWrite:false })); uiM.position.z=0.0056; g.add(uiM);
  g.userData={ rt, cam, screen:scr, live:false }; g.visible=false; return g; }
// Handy-Kamera rendern (vor dem Hauptbild aufrufen)
export function renderPhone(S){ const ph=S.phone; if(!ph.visible||!ph.userData.live) return; const u=ph.userData; ph.updateMatrixWorld(true);
  u.cam.position.setFromMatrixPosition(ph.matrixWorld); const q=new THREE.Quaternion().setFromRotationMatrix(ph.matrixWorld); u.cam.quaternion.copy(q);
  u.cam.updateMatrixWorld(true); const r=S.renderer; const old=r.getRenderTarget(); ph.visible=false; r.setRenderTarget(u.rt); r.render(S.scene,u.cam); r.setRenderTarget(old); ph.visible=true; }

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
