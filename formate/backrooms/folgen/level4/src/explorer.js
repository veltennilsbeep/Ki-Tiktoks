// Forscher im gelben Schutzanzug: Laden, Klonen, Band + Nummer, prozedurale Posen inkl. Gehen/Rennen/Klettern.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { textTex } from './tex.js';

let base = null;
export async function loadExplorer() { base = (await new GLTFLoader().loadAsync('./assets/hazmat.glb')).scene; }
export const SCALE = 0.9;

const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _ax = new THREE.Vector3();

export function createExplorer({ id = '01', tape = null } = {}) {
  const root = new THREE.Group();
  const m = SkeletonUtils.clone(base); m.scale.setScalar(SCALE); root.add(m);
  const bones = {}, rest = {};
  m.traverse(o => {
    if (o.isBone) { bones[o.name] = o; rest[o.name] = o.quaternion.clone(); }
    if (o.isMesh) {
      o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
      o.material = o.material.clone(); o.material.envMapIntensity = 0.45; o.material.side = THREE.DoubleSide;
      o.material.transparent = true; o.material.depthWrite = true; o.material.alphaTest = 0.02;
      o.renderOrder = o.material.name === 'gas mask' ? 2 : (o.material.name === 'Hazmat' ? 1 : 0);
      if (o.material.name === 'Hazmat') o.material.roughness = 0.6;
    }
  });
  m.updateMatrixWorld(true); const bs = 1 / bones.chest.getWorldScale(new THREE.Vector3()).x;
  if (tape !== null) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.112, 0.075, 28, 1, true), new THREE.MeshStandardMaterial({ color: tape, roughness: 0.7, side: THREE.DoubleSide, envMapIntensity: 0.3 }));
    ring.position.set(0, 0.09 * bs, 0); ring.scale.setScalar(bs); bones.upper_armL.add(ring);
    const ring2 = ring.clone(); bones.upper_armR.add(ring2);
  }
  const num = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.16), new THREE.MeshStandardMaterial({
    map: textTex(256, 192, (c, w, h) => { c.clearRect(0, 0, w, h); c.font = 'bold 150px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(25,25,25,0.92)'; c.fillText(id, w / 2, h / 2 + 6); }),
    transparent: true, roughness: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  root.add(num);
  root.userData = { model: m, bones, rest, id, bs, num };
  return root;
}

function rotW(ex, name, axis, ang) {
  if (!ang) return; const b = ex.userData.bones[name]; if (!b) return;
  b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(_pq);
  _ax.copy(axis).normalize(); _q.setFromAxisAngle(_ax, ang);
  _q2.copy(_pq).invert().multiply(_q).multiply(_pq);
  b.quaternion.premultiply(_q2);
}
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);

// p: { walk:{ph,amp,run}, crouch, brace, lean, flinch, lookYaw, lookPitch, armsUp, reachR, reachL, climb, hang, twist, breathe, phase }
export function pose(ex, p, t) {
  const { bones, rest } = ex.userData;
  for (const k in bones) bones[k].quaternion.copy(rest[k]);
  ex.updateMatrixWorld(true);
  const rq = ex.getWorldQuaternion(new THREE.Quaternion());
  const AX = X.clone().applyQuaternion(rq), AY = Y.clone().applyQuaternion(rq), AZ = Z.clone().applyQuaternion(rq);
  const br = Math.sin(t * 2.1 + (p.phase || 0)) * 0.5 + 0.5; const breathe = (p.breathe ?? 1) * br;
  const crouch = p.crouch || 0, brace = p.brace || 0, flinch = p.flinch || 0;
  const w = p.walk || { ph: 0, amp: 0, run: 0 }; const amp = w.amp || 0, run = w.run || 0;
  const s = Math.sin(w.ph || 0), c = Math.cos(w.ph || 0);
  const stride = amp * (0.42 + 0.3 * run);
  // Beine
  const knee = crouch * 0.9 + brace * 0.35; const sit = p.sit || 0;
  rotW(ex, 'upper_legL', AX, -sit * 1.5); rotW(ex, 'upper_legR', AX, -sit * 1.5); rotW(ex, 'lower_legL', AX, sit * 1.5); rotW(ex, 'lower_legR', AX, sit * 1.5);
  const kneeL = Math.max(0, -c) * amp * (0.55 + 0.6 * run) + 0.05 * amp;
  const kneeR = Math.max(0, c) * amp * (0.55 + 0.6 * run) + 0.05 * amp;
  rotW(ex, 'upper_legL', AX, -knee * 0.75 - s * stride - (p.climb || 0) * 0.6 * Math.max(0, Math.sin(t * 6)));
  rotW(ex, 'upper_legR', AX, -knee * 0.75 + s * stride - (p.climb || 0) * 0.6 * Math.max(0, -Math.sin(t * 6)));
  rotW(ex, 'lower_legL', AX, knee * 1.45 + kneeL + (p.climb || 0) * 0.9 * Math.max(0, Math.sin(t * 6)));
  rotW(ex, 'lower_legR', AX, knee * 1.45 + kneeR + (p.climb || 0) * 0.9 * Math.max(0, -Math.sin(t * 6)));
  rotW(ex, 'footL', AX, -knee * 0.7); rotW(ex, 'footR', AX, -knee * 0.7);
  // Oberkörper
  rotW(ex, 'spine', AX, 0.03 * breathe + crouch * 0.25 + brace * 0.12 + (p.lean || 0) + run * amp * 0.22);
  rotW(ex, 'chest', AX, -0.02 * breathe + flinch * -0.15);
  rotW(ex, 'spine', AY, (p.twist || 0) + s * amp * 0.06);
  // Arme
  const up = p.armsUp || 0, hang = p.hang || 0, climb = p.climb || 0;
  const down = 0.62 * (1 - brace * 0.75) - up * 0.9;
  rotW(ex, 'upper_armL', AZ, -down + 0.04 * breathe + 0.08); rotW(ex, 'upper_armR', AZ, down - 0.04 * breathe - 0.08);
  const swing = amp * (0.35 + 0.45 * run);
  const reachR = p.reachR || 0, reachL = p.reachL || 0;
  const climbL = climb * (1.9 + 0.5 * Math.sin(t * 6)), climbR = climb * (1.9 - 0.5 * Math.sin(t * 6));
  rotW(ex, 'upper_armL', AX, -0.08 - brace * 0.25 - flinch * 0.5 + s * swing - reachL * 1.35 - climbL - hang * 2.6);
  rotW(ex, 'upper_armR', AX, -0.08 - brace * 0.25 - flinch * 0.5 - s * swing - reachR * 1.35 - climbR);
  const elbow = 0.25 + brace * 0.6 + flinch * 0.9 + run * amp * 0.9;
  rotW(ex, 'lower_armL', AX, -elbow * 0.6 * (1 - reachL * 0.7) - climb * 0.3);
  rotW(ex, 'lower_armR', AX, -elbow * 0.6 * (1 - reachR * 0.7) - climb * 0.3);
  for (const sd of ['L', 'R']) for (const f of ['pointer', 'middle', 'ring', 'pinky']) for (const j of ['', '001', '002']) rotW(ex, f + j + sd, AX, -0.35 - brace * 0.2 - (climb + hang) * 0.6);
  // Kopf
  rotW(ex, 'neck', AY, (p.lookYaw || 0) * 0.4); rotW(ex, 'head', AY, (p.lookYaw || 0) * 0.6);
  rotW(ex, 'neck', AX, (p.lookPitch || 0) * 0.4 + flinch * 0.15); rotW(ex, 'head', AX, (p.lookPitch || 0) * 0.6);
  // Rückennummer an die Brust heften
  const ch = bones.chest; ch.updateWorldMatrix(true, false);
  const num = ex.userData.num; const inv = new THREE.Matrix4().copy(ex.matrixWorld).invert();
  const m = new THREE.Matrix4().multiplyMatrices(inv, ch.matrixWorld);
  num.position.copy(new THREE.Vector3(0, 0.03 * ex.userData.bs, 0.275 * ex.userData.bs).applyMatrix4(m));
  num.quaternion.setFromRotationMatrix(m);
}
