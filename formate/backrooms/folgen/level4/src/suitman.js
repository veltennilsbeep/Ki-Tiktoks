// Der Abteilungsleiter: umgestaltetes Rigify-Modell (grauer Anzug, dunkle Krawatte, glatte gesichtslose Haut).
// Er wird nie in Bewegung gezeigt: jede Einstellung = eine statische Pose (Starrer).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

let base = null;
const tl = new THREE.TextureLoader();
function tex(n, srgb) { const t = tl.load('./assets/tex/' + n + '.jpg'); t.flipY = false; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }
let MATS = null;
export async function loadSuitman() {
  base = (await new GLTFLoader().loadAsync('./assets/suitman_raw.glb')).scene;
  MATS = {
    cloth: new THREE.MeshStandardMaterial({ map: tex('suit_col', true), normalMap: tex('suit_nor'), roughnessMap: tex('suit_rough'), roughness: 1, metalness: 0, envMapIntensity: 0.35 }),
    skin: new THREE.MeshPhysicalMaterial({ map: tex('skin_col', true), normalMap: tex('skin_nor'), roughnessMap: tex('skin_rough'), color: 0xe4dcd2, roughness: 0.8, clearcoat: 0.2, clearcoatRoughness: 0.45, envMapIntensity: 0.3, normalScale: new THREE.Vector2(0.6, 0.6) }),
  };
  await new Promise(r => setTimeout(r, 50));
}
export const SUIT_SCALE = 0.84;
export const GL = new THREE.Vector3(0, -0.004, 0.142), BD = new THREE.Vector3(0.095, 0.2, 0.15); // 2,44 m -> ~2,05 m

const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _ax = new THREE.Vector3();
export function createSuitman() {
  const root = new THREE.Group(); root.name = 'suitman';
  const m = SkeletonUtils.clone(base); m.scale.set(SUIT_SCALE * 1.18, SUIT_SCALE * 0.98, SUIT_SCALE * 1.18); root.add(m);
  const bones = {}, rest = {};
  m.traverse(o => {
    if (o.isBone) { const k = o.name.replace('DEF-', ''); bones[k] = o; rest[k] = o.quaternion.clone(); }
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; o.material = /skin/i.test(o.material.name) ? MATS.skin : MATS.cloth; }
  });
  // Unterscheidungsmerkmale: Hornbrille auf dem gesichtslosen Kopf, Namensschild, Stempelkarte in der Brusttasche
  root.updateMatrixWorld(true);
  const hb = bones.head; const hp = hb.getWorldPosition(new THREE.Vector3());
  const frame = new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.35, envMapIntensity: 0.8 });
  const lensM = new THREE.MeshPhysicalMaterial({ color: 0x111418, roughness: 0.05, transparent: true, opacity: 0.35, clearcoat: 1, envMapIntensity: 1.5 });
  const gl = new THREE.Group();
  for (const s of [-1, 1]) {
    const rimG = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.004, 8, 24), frame); rimG.scale.set(1.25, 0.9, 1); rimG.position.set(s * 0.036, 0, 0); gl.add(rimG);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.026, 20), lensM); lens.scale.set(1.25, 0.9, 1); lens.position.set(s * 0.036, 0, -0.001); gl.add(lens);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.005, 0.11), frame); arm.position.set(s * 0.068, 0.004, -0.055); gl.add(arm);
  }
  const br = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.004, 0.004), frame); br.position.set(0, 0.008, 0); gl.add(br);
  gl.scale.setScalar(0.85); gl.position.set(hp.x + GL.x, hp.y + GL.y, hp.z + GL.z); gl.traverse(o => o.castShadow = true); root.add(gl); hb.attach(gl);
  const badge = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.028), new THREE.MeshStandardMaterial({ roughness: 0.4, map: (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#f2f0e8'; x.fillRect(0, 0, 256, 96); x.fillStyle = '#2f4f7a'; x.fillRect(0, 0, 256, 22); x.fillStyle = '#111'; x.font = 'bold 24px Arial'; x.textAlign = 'center'; x.fillText('ABTEILUNGSLEITER', 128, 68); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() }));
  const cp = bones.chest.getWorldPosition(new THREE.Vector3()); badge.position.set(cp.x + BD.x, cp.y + BD.y, cp.z + BD.z); root.add(badge); bones.chest.attach(badge);
  root.userData = { bones, rest, glasses: gl, badge };
  return root;
}
function rotW(ex, name, axis, ang) {
  if (!ang) return; const b = ex.userData.bones[name]; if (!b) return;
  b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(_pq);
  _ax.copy(axis).normalize(); _q.setFromAxisAngle(_ax, ang);
  _q2.copy(_pq).invert().multiply(_q).multiply(_pq); b.quaternion.premultiply(_q2);
}
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
// p: { armDrop (default 1), reachR, reachL, headTilt, headPitch, headYaw, bow, lean, armsFwd, wide }
export function poseSuit(ex, p = {}) {
  const { bones, rest } = ex.userData;
  for (const k in bones) bones[k].quaternion.copy(rest[k]);
  ex.updateMatrixWorld(true);
  const rq = ex.getWorldQuaternion(new THREE.Quaternion());
  const AX = X.clone().applyQuaternion(rq), AY = Y.clone().applyQuaternion(rq), AZ = Z.clone().applyQuaternion(rq);
  const drop = (p.armDrop ?? 1) * 0.6;
  rotW(ex, 'spine', AX, (p.bow || 0) * 0.35 + (p.lean || 0));
  rotW(ex, 'chest', AX, (p.bow || 0) * 0.3);
  rotW(ex, 'upper_arm01L', AZ, -drop + (p.wide || 0)); rotW(ex, 'upper_arm01R', AZ, drop - (p.wide || 0));
  rotW(ex, 'upper_arm01L', AX, -(p.reachL || 0) * 1.45 - (p.armsFwd || 0)); rotW(ex, 'upper_arm01R', AX, -(p.reachR || 0) * 1.45 - (p.armsFwd || 0));
  rotW(ex, 'forearm01L', AX, -0.12 - (p.bendL || 0)); rotW(ex, 'forearm01R', AX, -0.12 - (p.bendR || 0));
  for (const s of ['L', 'R']) for (const f of ['f_index', 'f_middle', 'f_ring', 'f_pinky']) for (const j of ['01' + s + '01', '01' + s + '02', '02' + s, '03' + s]) rotW(ex, f + '.' + j, AX, 0);
  rotW(ex, 'neck', AZ, (p.headTilt || 0) * 0.4); rotW(ex, 'head', AZ, (p.headTilt || 0) * 0.6);
  rotW(ex, 'neck', AX, (p.headPitch || 0) * 0.4); rotW(ex, 'head', AX, (p.headPitch || 0) * 0.6);
  rotW(ex, 'neck', AY, (p.headYaw || 0) * 0.4); rotW(ex, 'head', AY, (p.headYaw || 0) * 0.6);
}
