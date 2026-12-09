// Klassischer 6-Block-Avatar (aus dem Kit) – Hierarchie root → hip → upper (= torso) → Rumpf, Arme, Kopf
// Neu fürs Schul-Format: top 'sweater' (Strickpulli mit Kragen), spec.scarf (Schal), spec.helmet nicht nötig
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { faceTex } from './faces.js';
import { createHair } from './hair.js';
import { clothTex, ribTex, printTex } from './clothes.js';

const S = 0.36;
const mat = (color, map, o = {}) => new THREE.MeshStandardMaterial({ color: map ? 0xffffff : color, map: map || null, roughness: 0.78, metalness: 0, envMapIntensity: 0.3, ...o });
function block(w, h, d, m, r = 0.06) { const mesh = new THREE.Mesh(new RoundedBoxGeometry(w * S, h * S, d * S, 3, r * S), m); mesh.castShadow = mesh.receiveShadow = true; return mesh; }
function put(parent, w, h, d, m, x, y, z, rot, r) { const b = block(w, h, d, m, r ?? Math.min(0.06, w / 3, h / 3, d / 3)); b.position.set(x * S, y * S, z * S); if (rot) b.rotation.set(...rot); parent.add(b); return b; }
function plane(parent, w, h, tex, x, y, z) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w * S, h * S), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false })); m.position.set(x * S, y * S, z * S); parent.add(m); return m; }

const TOPS = {
  wrap(t, o) { const m = mat(0, o.map, { roughness: 0.9 }); t.torsoM = m; t.sleeveM = m; t.cuffM = m; t.add = () => {}; },
  hoodie(t, o) { const m = mat(0, clothTex(o.color, 'knit', 1)); const rib = mat(0, ribTex(o.color));
    t.torsoM = m; t.sleeveM = m; t.cuffM = rib;
    t.add = (T) => {
      put(T, 2.02, 0.22, 1.02, rib, 0, 2.11, 0);
      put(T, 1.15, 0.6, 0.08, m, 0, 2.62, 0.52, null, 0.03);
      [-0.22, 0.22].forEach(x => { put(T, 0.06, 0.75, 0.06, mat(0xf2f2f2), x, 3.5, 0.54); });
      put(T, 1.5, 0.55, 0.5, m, 0, 3.95, -0.45, [0.25, 0, 0], 0.2);
      put(T, 1.55, 0.22, 1.1, m, 0, 4.02, 0, null, 0.1);
      if (o.print) plane(T, 0.85, 0.85, printTex(o.print, o.printColor ?? 0xffd23f), 0, 3.25, 0.505);
      if (o.zip) put(T, 0.06, 1.75, 0.05, mat(0xd8d8d8, null, { metalness: 0.6, roughness: 0.3 }), 0, 3.0, 0.52, null, 0.02);
    } },
  jacket(t, o) { const m = mat(0, clothTex(o.color, o.kind || 'denim', 2)); const inner = mat(0, clothTex(o.inner ?? 0xf0f0f0, 'cotton', 3));
    t.torsoM = m; t.sleeveM = m; t.cuffM = m;
    t.add = (T) => {
      put(T, 0.62, 1.95, 0.06, inner, 0, 3.0, 0.5, null, 0.02);
      [-1, 1].forEach(sd => {
        put(T, 0.5, 0.75, 0.08, m, sd * 0.42, 3.62, 0.52, [0, 0, sd * 0.35], 0.03);
        put(T, 0.42, 0.36, 0.06, m, sd * 0.62, 3.25, 0.52, null, 0.03);
        [2.4, 2.8].forEach(y => put(T, 0.07, 0.07, 0.05, mat(0xc8a050, null, { metalness: 0.7, roughness: 0.3 }), sd * 0.4, y, 0.53));
      });
      put(T, 2.03, 0.2, 1.03, m, 0, 2.1, 0);
    } },
  shirt(t, o) { const m = mat(0, clothTex(o.color, 'cotton', 5, { folds: 4 })); const tie = mat(0, clothTex(o.tie ?? 0x3a3a6a, 'cotton', 6, { folds: 1 }));
    t.torsoM = m; t.sleeveM = m; t.cuffM = m;
    t.add = (T) => {
      [-1, 1].forEach(sd => put(T, 0.42, 0.26, 0.1, m, sd * 0.2, 3.88, 0.5, [0, 0, sd * 0.5], 0.03));
      if (o.tie !== null) { put(T, 0.22, 0.2, 0.1, tie, 0, 3.82, 0.54, null, 0.04); put(T, 0.3, 1.4, 0.06, tie, 0, 3.0, 0.53, null, 0.03); }
      put(T, 2.03, 0.18, 1.03, mat(0x2a2220, null, { roughness: 0.5 }), 0, 2.1, 0);
    } },
  tee(t, o) { const m = mat(0, clothTex(o.color, 'cotton', 7)); t.torsoM = m; t.sleeveM = m; t.cuffM = mat(0, ribTex(o.color)); t.short = true;
    t.add = (T) => { if (o.print) plane(T, 1.25, 1.25, printTex(o.print, o.printColor ?? 0xffd23f), 0, 3.1, 0.505); put(T, 0.8, 0.1, 0.4, t.cuffM, 0, 3.98, 0.3, null, 0.03); } },
  flannel(t, o) { const m = mat(0, clothTex(o.color, 'plaid', 8)); const inner = mat(0, clothTex(o.inner ?? 0x222222, 'cotton', 9));
    t.torsoM = m; t.sleeveM = m; t.cuffM = m;
    t.add = (T) => { put(T, 0.55, 1.95, 0.06, inner, 0, 3.0, 0.5, null, 0.02); [-1, 1].forEach(sd => { put(T, 0.38, 0.6, 0.08, m, sd * 0.36, 3.7, 0.52, [0, 0, sd * 0.3], 0.03); }); } },
  sweater(t, o) { const m = mat(0, clothTex(o.color, 'knit', 10)); const rib = mat(0, ribTex(o.color));
    t.torsoM = m; t.sleeveM = m; t.cuffM = rib;
    t.add = (T) => { put(T, 2.02, 0.24, 1.02, rib, 0, 2.11, 0); put(T, 0.9, 0.2, 0.9, rib, 0, 4.0, 0, null, 0.08);
      if (o.inner) [-1, 1].forEach(sd => put(T, 0.36, 0.22, 0.1, mat(o.inner), sd * 0.18, 3.86, 0.5, [0, 0, sd * 0.5], 0.03)); } },
  coat(t, o) { const m = mat(0, clothTex(o.color, 'cotton', 12, { folds: 6 }));
    t.torsoM = m; t.sleeveM = m; t.cuffM = m;
    t.add = (T) => { [-1, 1].forEach(sd => { put(T, 0.5, 0.8, 0.08, m, sd * 0.4, 3.6, 0.52, [0, 0, sd * 0.32], 0.03); [2.3, 2.75, 3.2].forEach(y => put(T, 0.1, 0.1, 0.05, mat(0x2a2220), sd * 0.3, y, 0.53)); });
      put(T, 2.06, 0.9, 1.06, m, 0, 1.75, 0, null, 0.05); } },
  raincoat(t, o) { const m = mat(o.color, null, { roughness: 0.32, metalness: 0.05 });
    t.torsoM = m; t.sleeveM = m; t.cuffM = m;
    t.add = (T) => { [-1, 1].forEach(sd => { put(T, 0.5, 0.8, 0.08, m, sd * 0.4, 3.6, 0.52, [0, 0, sd * 0.32], 0.03); [2.4, 2.9, 3.4].forEach(y => put(T, 0.12, 0.12, 0.05, mat(0x2a2220), sd * 0.18, y, 0.53)); });
      put(T, 2.06, 0.9, 1.06, m, 0, 1.75, 0, null, 0.05); put(T, 1.55, 0.6, 0.55, m, 0, 3.95, -0.5, [0.3, 0, 0], 0.2); put(T, 1.6, 0.24, 1.12, m, 0, 4.02, 0, null, 0.1); } },
};
const BOTTOMS = {
  wrap(o) { return { m: mat(0, o.map, { roughness: 0.9 }) }; },
  jeans(o) { return { m: mat(0, clothTex(o.color ?? 0x3b5b8c, 'denim', 11, { knee: true, folds: 5 })), belt: true }; },
  cargo(o) { return { m: mat(0, clothTex(o.color ?? 0x7a7350, 'cotton', 12, { knee: true })), pockets: true }; },
  jogger(o) { return { m: mat(0, clothTex(o.color ?? 0x55585e, 'knit', 13, { knee: true })), stripe: o.stripe ?? 0xffffff, cuff: true }; },
  shorts(o) { return { m: mat(0, clothTex(o.color ?? 0x2d2d33, 'mesh', 14, { folds: 4 })), shorts: true, stripe: o.stripe }; },
  slacks(o) { return { m: mat(0, clothTex(o.color ?? 0x2b2f3a, 'cotton', 15, { folds: 3 })), crease: true }; },
  skirt(o) { return { m: mat(0, clothTex(o.color ?? 0x5a3a4a, 'cotton', 16, { folds: 6 })), skirt: true }; },
};

export function createAvatar(spec) {
  const root = new THREE.Group();
  const skinM = spec.skinTex ? mat(0, spec.skinTex, { roughness: 0.85 }) : mat(spec.skin, null, { roughness: 0.6 });
  const top = {}; TOPS[spec.top?.type || 'tee'](top, spec.top || { color: 0xd8402f });
  const bot = BOTTOMS[spec.bottom?.type || 'jeans'](spec.bottom || {});
  const sh = spec.shoes || {}; const shoeM = mat(sh.color ?? 0x2a2a2a), soleM = mat(sh.sole ?? 0xf2f2f2);
  const boots = !!sh.boots;
  const legs = [-0.5, 0.5].map(x => {
    const p = new THREE.Group(); p.position.set(x * S, 2 * S, 0);
    if (bot.shorts) { put(p, 1.0, 0.95, 1.0, bot.m, 0, -0.47, 0); put(p, 0.96, 0.85, 0.96, skinM, 0, -1.3, 0); }
    else if (bot.skirt) { put(p, 0.96, 1.7, 0.96, mat(sh.tights ?? 0x2a2a34), 0, -0.85, 0); }
    else put(p, 0.98, 1.75, 0.98, bot.m, 0, -0.875, 0);
    if (bot.cuff) put(p, 1.0, 0.16, 1.0, mat(0, ribTex(spec.bottom.color ?? 0x55585e)), 0, -1.66, 0);
    if (bot.stripe) put(p, 0.06, bot.shorts ? 0.9 : 1.6, 0.18, mat(bot.stripe), Math.sign(x) * 0.495, bot.shorts ? -0.48 : -0.85, 0, null, 0.02);
    if (bot.pockets) put(p, 0.08, 0.5, 0.5, bot.m, Math.sign(x) * 0.51, -0.85, 0, null, 0.02);
    if (boots) { put(p, 1.06, 0.9, 1.06, shoeM, 0, -1.5, 0.02, null, 0.06); put(p, 1.08, 0.14, 1.16, soleM, 0, -1.93, 0.05, null, 0.04); }
    else {
      put(p, 1.02, 0.12, 1.12, soleM, 0, -1.94, 0.05, null, 0.04);
      put(p, 1.0, 0.2, 1.0, shoeM, 0, -1.78, 0, null, 0.05);
      put(p, 0.96, 0.14, 0.2, soleM, 0, -1.83, 0.55, null, 0.05);
    }
    root.add(p); return p;
  });
  const hip = new THREE.Group(); hip.position.y = 2 * S; root.add(hip);
  const upper = new THREE.Group(); hip.add(upper);
  const T = new THREE.Group(); T.position.y = -2 * S; upper.add(T);
  put(T, 2, 2, 1, top.torsoM, 0, 3, 0);
  top.add(T);
  if (bot.skirt) put(T, 2.2, 0.85, 1.2, bot.m, 0, 1.62, 0, null, 0.08);
  if (bot.belt) { put(T, 2.03, 0.16, 1.03, mat(0x3a2a1e, null, { roughness: 0.55 }), 0, 2.08, 0); }
  if (spec.scarf) { const sm = mat(0, clothTex(spec.scarf, 'knit', 33)); put(T, 1.7, 0.36, 1.25, sm, 0, 3.9, 0, null, 0.12); put(T, 0.42, 1.2, 0.14, sm, 0.42, 3.15, 0.58, [0, 0, 0.08], 0.06); }
  if (spec.bag) { const bm = mat(0, clothTex(spec.bag.color, 'cotton', 31, { folds: 2 })), stm = mat(spec.bag.strap ?? 0x2a2420);
    [-0.65, 0.65].forEach(x => put(T, 0.22, 1.9, 0.06, stm, x, 3.0, 0.53, null, 0.02)); put(T, 1.6, 1.7, 0.6, bm, 0, 2.95, -0.82, null, 0.12); }
  const arms = [-1.5, 1.5].map(x => {
    const p = new THREE.Group(); p.position.set(x * S, 1.85 * S, 0);
    if (top.short) { put(p, 0.99, 0.8, 0.99, top.sleeveM, 0, -0.38, 0); put(p, 1.0, 0.1, 1.0, top.cuffM, 0, -0.78, 0); put(p, 0.96, 1.15, 0.96, skinM, 0, -1.37, 0); }
    else { put(p, 0.98, 1.6, 0.98, top.sleeveM, 0, -0.8, 0); put(p, 1.0, 0.16, 1.0, top.cuffM, 0, -1.6, 0); put(p, 0.96, 0.3, 0.96, skinM, 0, -1.84, 0); }
    upper.add(p); return p;
  });
  const headP = new THREE.Group(); headP.position.y = 2 * S; upper.add(headP);
  const head = new THREE.Mesh(new RoundedBoxGeometry(1.25 * S, 1.2 * S, 1.25 * S, 5, 0.34 * S), skinM); head.position.y = 0.62 * S; head.castShadow = head.receiveShadow = true; headP.add(head);
  put(headP, 0.6, 0.18, 0.6, skinM, 0, 0.04, 0);
  const fm = new THREE.MeshStandardMaterial({ map: faceTex(spec.face || 'smile'), transparent: true, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.1 * S, 1.1 * S), fm); face.position.set(0, 0.6 * S, 0.628 * S); headP.add(face);
  if (spec.hair) headP.add(createHair(spec.hair.style, spec.hair.color));
  if (spec.glasses) { const gm = mat(spec.glasses, null, { roughness: 0.4 }); [-0.28, 0.28].forEach(x => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.2 * S, 0.035 * S, 8, 20), gm); r.position.set(x * S, 0.68 * S, 0.66 * S); headP.add(r); }); put(headP, 0.18, 0.05, 0.05, gm, 0, 0.7, 0.66, null, 0.02); }
  const st = { face: spec.face || 'smile', open: false };
  const apply = () => { fm.map = faceTex(st.face, st.open); };
  root.userData = { legs, arms, head: headP, face, torso: upper, hip,
    setFace: (k) => { if (k !== st.face) { st.face = k; apply(); } },
    setMouthOpen: (o) => { if (o !== st.open) { st.open = o; apply(); } } };
  return root;
}

export function pose(av, p = {}) {
  const { legs, arms, head, torso } = av.userData;
  const w = p.walk != null ? Math.sin(p.walk) * (p.amp ?? 0.6) : 0;
  legs[0].rotation.x = w; legs[1].rotation.x = -w;
  arms[0].rotation.x = -w * 0.9; arms[1].rotation.x = w * 0.9;
  arms[0].rotation.z = -0.05; arms[1].rotation.z = 0.05;
  if (p.wave) { arms[1].rotation.z = 2.6; arms[1].rotation.x = 0; }
  if (p.point) { arms[1].rotation.x = -1.5; }
  if (p.reach) { arms[0].rotation.x = -1.3; arms[1].rotation.x = -1.3; }
  if (p.desk) { arms[0].rotation.x = -1.2; arms[1].rotation.x = -1.2; arms[0].rotation.z = 0.25; arms[1].rotation.z = -0.25; }
  if (p.hug) { arms[0].rotation.x = -0.4; arms[1].rotation.x = -0.4; arms[0].rotation.z = 0.5; arms[1].rotation.z = -0.5; }
  if (p.sit) { legs.forEach(l => l.rotation.x = -1.57); }
  torso.rotation.x = p.lean ?? 0;
  head.rotation.y = p.look ?? 0;
  head.rotation.x = p.nod ?? 0;
}
