// Partygoer (Modell: FilinMinv, Sketchfab) – Laden, Klonen, Partyhut, Tröte, prozedurale Posen auf dem CC-Rig.
import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

let base = null;
const TL = new THREE.TextureLoader();
const tx = (n, srgb = true) => { const t = TL.load('./assets/pg/' + n + '.jpg'); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const PG_SCALE = 0.0094; // 217 cm -> ~2,04 m

let skinMat, balloonMat;
export async function loadPartygoer() {
  base = await new FBXLoader().loadAsync('./assets/pg/PartygoerByFilinMinv.fbx');
  // etwas entsättigt/ockerfarbener als der Anzug, damit das Gelb des Forschers heraussticht
  skinMat = new THREE.MeshStandardMaterial({ map: tx('Partygoer_LP_BaseColor'), normalMap: tx('Partygoer_LP_Normal', false), roughnessMap: tx('Partygoer_LP_Roughness', false), aoMap: tx('Partygoer_LP_AO', false), color: new THREE.Color(1.0, 0.93, 0.74), roughness: 1, metalness: 0, envMapIntensity: 0.35 });
  balloonMat = new THREE.MeshPhysicalMaterial({ map: tx('Baloon_red_albedo'), roughnessMap: tx('Baloon_red_roughness', false), roughness: 1, clearcoat: 1, clearcoatRoughness: 0.15, envMapIntensity: 0.9 });
}

const hatCols = [[0xe0337a, 0xffd23a], [0x2f8fe8, 0xfff1f1], [0x35b85a, 0xff5a3a], [0x9a4ae0, 0x3ae0d0], [0xff8a1f, 0x2a62e0]];
export function makeHat(i = 0) {
  const [a, b] = hatCols[i % hatCols.length];
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#' + a.toString(16).padStart(6, '0'); g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#' + b.toString(16).padStart(6, '0'); for (let k = -4; k < 12; k++) { g.save(); g.translate(k * 40, 0); g.rotate(0.5); g.fillRect(0, -50, 14, 400); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const hat = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.26, 28, 1, true), new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, side: THREE.DoubleSide, envMapIntensity: 0.6 }));
  cone.position.y = 0.13; cone.castShadow = true; hat.add(cone);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10), new THREE.MeshStandardMaterial({ color: b, roughness: 0.95 })); pom.position.y = 0.27; hat.add(pom);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.008, 8, 28), new THREE.MeshStandardMaterial({ color: b, roughness: 0.6 })); rim.rotation.x = Math.PI / 2; hat.add(rim);
  return hat;
}

export function makeHorn(col = 0xff3a7a) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.45, metalness: 0.1, envMapIntensity: 0.7, side: THREE.DoubleSide });
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 12), m); tube.rotation.x = Math.PI / 2; tube.position.z = 0.07; g.add(tube);
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.012, 0.13, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xffd23a, roughness: 0.4, metalness: 0.4, side: THREE.DoubleSide })); bell.rotation.x = Math.PI / 2; bell.position.z = 0.2; g.add(bell);
  return g;
}

export function createPartygoer({ hat = 0, balloon = false, horn = false } = {}) {
  const root = new THREE.Group();
  const m = SkeletonUtils.clone(base); m.scale.setScalar(PG_SCALE); root.add(m);
  const bones = {}, rest = {};
  m.traverse(o => {
    if (o.isBone) { bones[o.name.replace('CC_Base_', '')] = o; rest[o.name.replace('CC_Base_', '')] = o.quaternion.clone(); }
    if (o.isMesh) {
      o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
      if (o.name === 'Baloon_red') { o.material = balloonMat; o.visible = balloon; }
      else { o.material = skinMat; if (o.geometry.attributes.uv && !o.geometry.attributes.uv2) o.geometry.setAttribute('uv2', o.geometry.attributes.uv); }
    }
  });
  m.updateMatrixWorld(true);
  const bs = 1 / bones.Head.getWorldScale(new THREE.Vector3()).x; // Meter -> Knochen-Einheiten
  if (hat !== null) { const h = makeHat(hat); h.scale.setScalar(bs); h.position.set(0, 0.13 * bs, 0.0); h.rotation.z = -0.15; bones.Head.add(h); root.userData.hat = h; }
  const hornObj = makeHorn(); hornObj.scale.setScalar(bs); hornObj.visible = horn; bones.Head.add(hornObj); hornObj.position.set(0, -0.03 * bs, 0.08 * bs);
  root.userData = { ...root.userData, model: m, bones, rest, bs, horn: hornObj };
  return root;
}

const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _ax = new THREE.Vector3();
function rotW(ex, name, axis, ang) {
  if (!ang) return; const b = ex.userData.bones[name]; if (!b) return;
  b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(_pq);
  _ax.copy(axis).normalize(); _q.setFromAxisAngle(_ax, ang);
  _q2.copy(_pq).invert().multiply(_q).multiply(_pq);
  b.quaternion.premultiply(_q2);
}
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);

// p: { walk:{ph,amp,run}, tilt, headYaw, headPitch, reachR, reachL, offer, bow, hornUp, armsDown }
export function posePG(ex, p, t) {
  const { bones, rest } = ex.userData;
  for (const k in bones) bones[k].quaternion.copy(rest[k]);
  ex.updateMatrixWorld(true);
  const rq = ex.getWorldQuaternion(new THREE.Quaternion());
  const AX = X.clone().applyQuaternion(rq), AY = Y.clone().applyQuaternion(rq), AZ = Z.clone().applyQuaternion(rq);
  const w = p.walk || { ph: 0, amp: 0, run: 0 }; const amp = w.amp || 0, run = w.run || 0;
  const s = Math.sin(w.ph || 0), c = Math.cos(w.ph || 0);
  const br = Math.sin(t * 1.7 + (p.phase || 0)) * 0.5 + 0.5;
  const stride = amp * (0.4 + 0.3 * run);
  rotW(ex, 'L_Thigh', AX, -s * stride); rotW(ex, 'R_Thigh', AX, s * stride);
  rotW(ex, 'L_Calf', AX, Math.max(0, -c) * amp * (0.6 + 0.6 * run) + 0.04);
  rotW(ex, 'R_Calf', AX, Math.max(0, c) * amp * (0.6 + 0.6 * run) + 0.04);
  // Oberkörper: leicht vorgebeugt, ruckhaft
  rotW(ex, 'Spine01', AX, 0.06 + (p.bow || 0) * 0.5 + run * amp * 0.2 + 0.015 * br);
  rotW(ex, 'Spine02', AX, (p.bow || 0) * 0.3);
  rotW(ex, 'Spine01', AY, s * amp * 0.08 + (p.twist || 0));
  // Arme aus der T-/A-Pose nach unten
  const down = (p.armsDown ?? 0.42);
  const swing = amp * (0.3 + 0.5 * run);
  const rR = p.reachR || 0, rL = p.reachL || 0, off = p.offer || 0, hu = p.hornUp || 0;
  rotW(ex, 'L_Upperarm', AZ, -down); rotW(ex, 'R_Upperarm', AZ, down);
  rotW(ex, 'L_Upperarm', AX, s * swing - rL * 1.35 - 0.05);
  rotW(ex, 'R_Upperarm', AX, -s * swing - rR * 1.35 - off * 1.1 - hu * 1.3 - 0.05);
  rotW(ex, 'L_Forearm', AX, -0.25 - run * amp * 0.8 + rL * 0.15);
  rotW(ex, 'R_Forearm', AX, -0.25 - run * amp * 0.8 + rR * 0.15 - off * 0.35 - hu * 1.0);
  // Kopf: Schräglage = Markenzeichen
  rotW(ex, 'NeckTwist01', AZ, (p.tilt || 0) * 0.4); rotW(ex, 'Head', AZ, (p.tilt || 0) * 0.6);
  rotW(ex, 'NeckTwist01', AY, (p.headYaw || 0) * 0.4); rotW(ex, 'Head', AY, (p.headYaw || 0) * 0.6);
  rotW(ex, 'NeckTwist01', AX, (p.headPitch || 0) * 0.4); rotW(ex, 'Head', AX, (p.headPitch || 0) * 0.6);
  ex.userData.horn.visible = !!p.horn;
}
