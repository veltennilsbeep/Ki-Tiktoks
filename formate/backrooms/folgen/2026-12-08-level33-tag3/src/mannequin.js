// Die Puppen: Renderpeople „Eric“ (CC BY 4.0), umgebaut zur weißen Schaufensterpuppe (glatter Lack, keine Haut-/Kleidungstextur).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

let base = null; let MAT = null;
export async function loadMannequin() {
  const g = await new GLTFLoader().loadAsync('./assets/eric.glb'); base = g.scene;
  let nor = null; base.traverse(o => { if (o.isMesh && o.material.normalMap) nor = o.material.normalMap; });
  // Lack-Weiß mit leichtem Elfenbein, glänzend; Normal-Map nur schwach (Stoff-Falten wie gegossen)
  MAT = new THREE.MeshPhysicalMaterial({ color: 0xe9e4da, roughness: 0.32, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.25, normalMap: nor, normalScale: new THREE.Vector2(0.35, 0.35), envMapIntensity: 0.6 });
}
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _ax = new THREE.Vector3();
const B = { hip: 'hip_02', sp1: 'spine_01_03', sp2: 'spine_02_04', sp3: 'spine_03_05', neck: 'neck_06', head: 'head_07', shL: 'shoulder_l_023', uaL: 'upperarm_l_024', laL: 'lowerarm_l_025', hL: 'hand_l_026', shR: 'shoulder_r_048', uaR: 'upperarm_r_049', laR: 'lowerarm_r_050', hR: 'hand_r_051', ulL: 'upperleg_l_074', llL: 'lowerleg_l_075', fL: 'foot_l_076', ulR: 'upperleg_r_081', llR: 'lowerleg_r_082', fR: 'foot_r_083' };
export function createMannequin(seed = 1) {
  const root = new THREE.Group(); const m = SkeletonUtils.clone(base); m.scale.setScalar(0.0098); root.add(m);
  const bones = {}, rest = {};
  m.traverse(o => { if (o.isBone) { bones[o.name] = o; rest[o.name] = o.quaternion.clone(); } if (o.isMesh) { o.material = MAT; o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
  // Kopf: Augen/Mund-Knochen nicht benutzt. Höhe ~1,8 m (Modell in cm mit eigenem Skalierungsknoten)
  root.userData = { model: m, bones, rest, seed };
  return root;
}
function rotW(mq, key, axis, ang) {
  if (!ang) return; const b = mq.userData.bones[B[key]]; if (!b) return;
  b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(_pq);
  _ax.copy(axis).normalize(); _q.setFromAxisAngle(_ax, ang); _q2.copy(_pq).invert().multiply(_q).multiply(_pq); b.quaternion.premultiply(_q2);
}
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
// p: { walk:{ph,amp}, headYaw, headPitch, headTilt, armL, armR (nach vorn heben), elbowL/R, armOut, stiff(0..1), lean, twist, stepUp }
export function poseMannequin(mq, p = {}) {
  const { bones, rest } = mq.userData; for (const k in bones) bones[k].quaternion.copy(rest[k]);
  mq.updateMatrixWorld(true);
  const rq = mq.getWorldQuaternion(new THREE.Quaternion()); const AX = X.clone().applyQuaternion(rq), AY = Y.clone().applyQuaternion(rq), AZ = Z.clone().applyQuaternion(rq);
  const w = p.walk || { ph: 0, amp: 0 }; const amp = w.amp || 0; const s = Math.sin(w.ph || 0), c = Math.cos(w.ph || 0);
  // Arme aus der A-Pose nach unten (steif, Puppen-typisch leicht abgespreizt)
  const down = 0.62 - (p.armOut || 0);
  rotW(mq, 'uaL', AZ, -down); rotW(mq, 'uaR', AZ, down);
  const st = 0.25 * amp; // steifes Pendeln
  rotW(mq, 'uaL', AX, -(p.armL || 0) + s * st); rotW(mq, 'uaR', AX, -(p.armR || 0) - s * st);
  rotW(mq, 'laL', AX, -(p.elbowL ?? 0.1)); rotW(mq, 'laR', AX, -(p.elbowR ?? 0.1));
  // Beine: steifer Gang, kaum Knie
  const stride = amp * 0.42; const up = p.stepUp || 0;
  const sit = p.sit || 0;
  rotW(mq, 'ulL', AX, -s * stride - up * 0.9 - sit * 1.5); rotW(mq, 'ulR', AX, s * stride - sit * 1.5);
  rotW(mq, 'llL', AX, Math.max(0, -c) * amp * 0.35 + up * 1.1 + sit * 1.45); rotW(mq, 'llR', AX, Math.max(0, c) * amp * 0.35 + sit * 1.45);
  rotW(mq, 'fL', AX, -sit * 0.1); rotW(mq, 'fR', AX, -sit * 0.1);
  // Oberkörper / Kopf
  rotW(mq, 'sp1', AX, (p.lean || 0) - sit * 0.08); rotW(mq, 'sp2', AY, (p.twist || 0) + s * amp * 0.04);
  rotW(mq, 'neck', AY, (p.headYaw || 0) * 0.45); rotW(mq, 'head', AY, (p.headYaw || 0) * 0.55);
  rotW(mq, 'neck', AX, (p.headPitch || 0) * 0.5); rotW(mq, 'head', AX, (p.headPitch || 0) * 0.5);
  rotW(mq, 'head', AZ, p.headTilt || 0);
}
