// Klassischer 6-Block-Avatar (Kopf, Rumpf, 2 Arme, 2 Beine) – eigenes Design
// Erweiterung (dieses Video): spec.bag = { color, strap } -> kleine Umhängetasche
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { faceTex } from './faces.js';
import { createHair } from './hair.js';
import { clothTex, ribTex, printTex } from './clothes.js';

const S = 0.36; // 1 "Stud" in Metern -> Figur ca. 1,8 m

const mat = (color, map, o = {}) => new THREE.MeshStandardMaterial({ color: map ? 0xffffff : color, map: map || null, roughness: 0.78, metalness: 0, envMapIntensity: 0.3, ...o });
function block(w, h, d, m, r = 0.06) { const mesh = new THREE.Mesh(new RoundedBoxGeometry(w * S, h * S, d * S, 3, r * S), m); mesh.castShadow = mesh.receiveShadow = true; return mesh; }
function put(parent, w, h, d, m, x, y, z, rot, r) { const b = block(w, h, d, m, r ?? Math.min(0.06, w / 3, h / 3, d / 3)); b.position.set(x * S, y * S, z * S); if (rot) b.rotation.set(...rot); parent.add(b); return b; }
function plane(parent, w, h, tex, x, y, z) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w * S, h * S), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false })); m.position.set(x * S, y * S, z * S); parent.add(m); return m; }

function patchTex(text, col) { const c = document.createElement('canvas'); c.width = 256; c.height = 90; const x = c.getContext('2d');
  x.fillStyle = '#f4f2ec'; x.beginPath(); x.roundRect(2, 2, 252, 86, 14); x.fill(); x.strokeStyle = '#' + new THREE.Color(col).getHexString(); x.lineWidth = 6; x.stroke();
  x.fillStyle = '#' + new THREE.Color(col).getHexString(); x.font = 'bold 56px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 48);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
// --- Oberteile: bauen Rumpf + Ärmel-Material; Details am Rumpf (Front z=+0.5) ---
const TOPS = {
  // Strickpulli über Hemd (ordentlich): Rippbündchen, Hemdkragen + Hemdsaum sichtbar, weiße Manschetten
  sweater(t, o) { const m = mat(0, clothTex(o.color, 'knit', 51, { folds: 4 }), { roughness: 0.85 }); const rib = mat(0, ribTex(o.color));
    const shirt = mat(0, clothTex(o.shirt ?? 0xffffff, 'cotton', 52, { folds: 1 }));
    t.torsoM = m; t.sleeveM = m; t.cuffM = rib;
    t.add = (T) => {
      put(T, 2.03, 0.24, 1.03, rib, 0, 2.12, 0);                                                  // Bund
      put(T, 0.62, 0.3, 0.06, shirt, 0, 3.86, 0.5, null, 0.02);                                   // Hemd im Ausschnitt
      put(T, 0.8, 0.14, 0.08, rib, 0, 3.98, 0.5, null, 0.03);                                      // Rundhals-Rippe
      [-1, 1].forEach(sd => put(T, 0.36, 0.2, 0.08, shirt, sd * 0.17, 3.92, 0.55, [0, 0, sd * 0.6], 0.02)); // Kragenspitzen
      put(T, 1.2, 0.14, 0.3, rib, 0, 3.98, -0.35, null, 0.05);                                    // Rippe hinten
      [-1, 1].forEach(sd => put(T, 0.04, 1.6, 0.04, mat(new THREE.Color(o.color).multiplyScalar(0.8).getHex()), sd * 0.97, 3.0, 0.5, null, 0.01));
    } },
  // Anzug: Sakko mit fallendem Revers, Hemd, Krawatte (optional), Einstecktuch, Pattentaschen, Knöpfe, weiße Hemdmanschetten
  suit(t, o) { const m = mat(0, clothTex(o.color, 'cotton', 41, { folds: 3 }), { roughness: 0.7 }); const dark = mat(new THREE.Color(o.color).multiplyScalar(0.72).getHex(), null, { roughness: 0.7 });
    const shirt = mat(0, clothTex(o.shirt ?? 0xffffff, 'cotton', 42, { folds: 2 })); const btn = mat(0x1a1a1a, null, { roughness: 0.35 });
    t.torsoM = m; t.sleeveM = m; t.cuffM = shirt;
    t.add = (T) => {
      put(T, 0.72, 1.15, 0.06, shirt, 0, 3.42, 0.5, null, 0.02);                                   // Hemd im V
      [-1, 1].forEach(sd => put(T, 0.36, 0.22, 0.08, shirt, sd * 0.17, 3.9, 0.535, [0, 0, sd * 0.55], 0.02)); // Hemdkragen
      if (o.tie) { const tm = mat(0, clothTex(o.tie, 'cotton', 43, { folds: 1 }), { roughness: 0.45 });
        put(T, 0.2, 0.18, 0.1, tm, 0, 3.8, 0.56, null, 0.04); put(T, 0.25, 0.95, 0.06, tm, 0, 3.25, 0.555, null, 0.03); put(T, 0.18, 0.18, 0.06, tm, 0, 2.8, 0.555, [0, 0, Math.PI / 4], 0.02);
        if (o.clip) put(T, 0.34, 0.04, 0.08, mat(0xe8c060, null, { metalness: 0.9, roughness: 0.25 }), 0, 3.15, 0.59, null, 0.01); }
      else { put(T, 0.1, 0.1, 0.06, btn, 0, 3.55, 0.535); put(T, 0.08, 0.08, 0.06, btn, 0, 3.25, 0.535); }
      [-1, 1].forEach(sd => {
        put(T, 0.36, 1.05, 0.08, m, sd * 0.34, 3.36, 0.55, [0, 0, sd * 0.36], 0.03);              // Revers
        put(T, 0.3, 0.22, 0.08, m, sd * 0.53, 3.84, 0.56, [0, 0, -sd * 0.45], 0.03);              // Kerbe
        put(T, 0.5, 0.11, 0.07, dark, sd * 0.55, 2.42, 0.53, null, 0.02);                          // Pattentaschen
        put(T, 0.04, 1.9, 0.04, dark, sd * 0.98, 3.0, 0.5, null, 0.01);                            // Seitennaht
      });
      put(T, 0.36, 0.05, 0.05, dark, 0.55, 3.28, 0.525, null, 0.01);                               // Brusttasche
      if (o.pocket) put(T, 0.24, 0.13, 0.06, mat(o.pocket, null, { roughness: 0.4 }), 0.55, 3.35, 0.535, null, 0.02);
      [2.72, 2.4].forEach(y => put(T, 0.09, 0.09, 0.05, btn, 0, y, 0.53, null, 0.03));             // Knöpfe
      put(T, 2.04, 0.22, 1.04, m, 0, 2.05, 0);                                                     // Saum über dem Gürtel
      put(T, 0.04, 0.6, 0.05, dark, 0, 2.35, -0.52, null, 0.01);                                   // Rückenschlitz
      put(T, 1.2, 0.2, 0.25, m, 0, 3.95, -0.4, null, 0.06);                                        // Kragen hinten
    } },
  hoodie(t, o) { const m = mat(0, clothTex(o.color, 'knit', 1)); const rib = mat(0, ribTex(o.color));
    t.torsoM = m; t.sleeveM = m; t.cuffM = rib;
    t.add = (T) => {
      put(T, 2.02, 0.22, 1.02, rib, 0, 2.11, 0);                                 // Bund
      put(T, 1.15, 0.6, 0.08, m, 0, 2.62, 0.52, null, 0.03);                      // Bauchtasche
      put(T, 1.0, 0.05, 0.1, mat(o.color, null, { color: new THREE.Color(o.color).multiplyScalar(0.7) }), 0, 2.92, 0.53, null, 0.02);
      [-0.22, 0.22].forEach(x => { put(T, 0.06, 0.75, 0.06, mat(0xf2f2f2), x, 3.5, 0.54); put(T, 0.09, 0.12, 0.09, mat(0xb8b8b8, null, { metalness: 0.6, roughness: 0.35 }), x, 3.1, 0.54); });
      put(T, 1.5, 0.55, 0.5, m, 0, 3.95, -0.45, [0.25, 0, 0], 0.2);                 // Kapuze hinten
      put(T, 1.55, 0.22, 1.1, m, 0, 4.02, 0, null, 0.1);                            // Kragenrand
    } },
  jacket(t, o) { const m = mat(0, clothTex(o.color, o.kind || 'denim', 2)); const inner = mat(0, clothTex(o.inner ?? 0xf0f0f0, 'cotton', 3));
    t.torsoM = m; t.sleeveM = m; t.cuffM = m;
    t.add = (T) => {
      put(T, 0.62, 1.95, 0.06, inner, 0, 3.0, 0.5, null, 0.02);                       // T-Shirt sichtbar
      [-1, 1].forEach(sd => {
        put(T, 0.5, 0.75, 0.08, m, sd * 0.42, 3.62, 0.52, [0, 0, sd * 0.35], 0.03);    // Revers
        put(T, 0.42, 0.36, 0.06, m, sd * 0.62, 3.25, 0.52, null, 0.03);                // Brusttasche
        put(T, 0.46, 0.12, 0.08, m, sd * 0.62, 3.42, 0.54, null, 0.03);                // Klappe
        put(T, 0.07, 0.07, 0.05, mat(0xc8a050, null, { metalness: 0.7, roughness: 0.3 }), sd * 0.62, 3.38, 0.58);
        [2.4, 2.8].forEach(y => put(T, 0.07, 0.07, 0.05, mat(0xc8a050, null, { metalness: 0.7, roughness: 0.3 }), sd * 0.4, y, 0.53));
      });
      put(T, 2.03, 0.2, 1.03, m, 0, 2.1, 0);                                         // Bund
      if (o.bow) { const bm = mat(o.bow, null, { roughness: 0.5 }); [-1, 1].forEach(sd => put(T, 0.3, 0.24, 0.1, bm, sd * 0.18, 3.82, 0.56, [0, 0, sd * 0.25], 0.04)); put(T, 0.13, 0.15, 0.12, bm, 0, 3.82, 0.58, null, 0.04); }
    } },
  jersey(t, o) { const m = mat(0, clothTex(o.color, 'mesh', 4, { stripe: o.trim })); const trim = mat(o.trim);
    t.torsoM = m; t.sleeveM = m; t.cuffM = trim; t.short = true;
    t.add = (T) => {
      plane(T, 1.0, 1.0, printTex(o.number || '7', o.trim), 0, 2.9, 0.505);
      [-1, 1].forEach(sd => put(T, 0.5, 0.1, 0.08, trim, sd * 0.2, 3.85, 0.5, [0, 0, sd * 0.7], 0.02));
    } },
  shirt(t, o) { const m = mat(0, clothTex(o.color, 'cotton', 5, { folds: 4 })); const tie = mat(0, clothTex(o.tie, 'cotton', 6, { folds: 1 }));
    t.torsoM = m; t.sleeveM = m; t.cuffM = m;
    t.add = (T) => {
      [-1, 1].forEach(sd => put(T, 0.42, 0.26, 0.1, m, sd * 0.2, 3.88, 0.5, [0, 0, sd * 0.5], 0.03));   // Kragen
      if (o.bow) { [-1, 1].forEach(sd => put(T, 0.32, 0.26, 0.1, tie, sd * 0.2, 3.8, 0.55, [0, 0, sd * 0.25], 0.04)); put(T, 0.14, 0.16, 0.12, tie, 0, 3.8, 0.57, null, 0.04); }   // Fliege
      else { put(T, 0.22, 0.2, 0.1, tie, 0, 3.82, 0.54, null, 0.04);                 // Knoten
        put(T, 0.3, 1.4, 0.06, tie, 0, 3.0, 0.53, null, 0.03); }                     // Krawatte
      put(T, 0.36, 0.34, 0.05, m, 0.55, 3.35, 0.51, null, 0.02);                     // Brusttasche
      put(T, 2.03, 0.18, 1.03, mat(0x2a2220, null, { roughness: 0.5 }), 0, 2.1, 0);  // Gürtel
      put(T, 0.22, 0.16, 0.05, mat(0xcfc6b0, null, { metalness: 0.8, roughness: 0.3 }), 0, 2.1, 0.53);
    } },
  // Arbeits-Overall (Mechaniker): Reißverschluss, Brusttaschen mit Patten, Namensschild, Stehkragen, Kontraststreifen
  overall(t, o) { const m = mat(0, clothTex(o.color, 'cotton', 61, { folds: 5 }), { roughness: 0.9 }); const acc = mat(o.accent ?? 0xd8402f, null, { roughness: 0.7 });
    t.torsoM = m; t.sleeveM = m; t.cuffM = m;
    t.add = (T) => {
      put(T, 0.07, 1.9, 0.06, mat(0xb8bcc2, null, { metalness: 0.7, roughness: 0.35 }), 0, 2.98, 0.52, null, 0.02);           // Reißverschluss
      [-1, 1].forEach(sd => { put(T, 0.5, 0.42, 0.06, m, sd * 0.5, 3.3, 0.52, null, 0.02); put(T, 0.54, 0.14, 0.09, m, sd * 0.5, 3.52, 0.53, null, 0.02);   // Brusttaschen + Patten
        put(T, 0.42, 0.3, 0.12, m, sd * 0.36, 3.95, 0.4, [0, 0, sd * 0.3], 0.03); });                                           // Stehkragen
      put(T, 2.04, 0.12, 1.04, acc, 0, 2.6, 0, null, 0.02);                                                                      // Kontraststreifen
      if (o.patch) plane(T, 0.62, 0.22, patchTex(o.patch, o.accent ?? 0xd8402f), -0.5, 3.75, 0.565);                                                              // Namensschild
      put(T, 2.03, 0.16, 1.03, m, 0, 2.08, 0, null, 0.03);                                                                       // Bund
    } },
  tee(t, o) { const m = mat(0, clothTex(o.color, 'cotton', 7)); t.torsoM = m; t.sleeveM = m; t.cuffM = mat(0, ribTex(o.color)); t.short = true;
    t.add = (T) => { plane(T, 1.25, 1.25, printTex(o.print || 'bolt', o.printColor ?? 0xffd23f), 0, 3.1, 0.505); put(T, 0.8, 0.1, 0.4, t.cuffM, 0, 3.98, 0.3, null, 0.03); } },
  flannel(t, o) { const m = mat(0, clothTex(o.color, 'plaid', 8)); const inner = mat(0, clothTex(o.inner ?? 0x222222, 'cotton', 9));
    t.torsoM = m; t.sleeveM = m; t.cuffM = m;
    t.add = (T) => { put(T, 0.55, 1.95, 0.06, inner, 0, 3.0, 0.5, null, 0.02); [-1, 1].forEach(sd => { put(T, 0.38, 0.6, 0.08, m, sd * 0.36, 3.7, 0.52, [0, 0, sd * 0.3], 0.03); put(T, 0.4, 0.32, 0.06, m, sd * 0.62, 3.25, 0.52, null, 0.03); }); } },
};
// --- Hosen ---
const BOTTOMS = {
  jeans(o) { return { m: mat(0, clothTex(o.color ?? 0x3b5b8c, 'denim', 11, { knee: true, folds: 5 })), belt: true }; },
  cargo(o) { return { m: mat(0, clothTex(o.color ?? 0x7a7350, 'cotton', 12, { knee: true })), pockets: true }; },
  jogger(o) { return { m: mat(0, clothTex(o.color ?? 0x55585e, 'knit', 13, { knee: true })), stripe: o.stripe ?? 0xffffff, cuff: true }; },
  shorts(o) { return { m: mat(0, clothTex(o.color ?? 0x2d2d33, 'mesh', 14, { folds: 4 })), shorts: true, stripe: o.stripe }; },
  slacks(o) { return { m: mat(0, clothTex(o.color ?? 0x2b2f3a, 'cotton', 15, { folds: 3 })), crease: true }; },
};

/** spec: { skin, face, hair:{style,color}|null, cap?, top:{type,color,...}, bottom:{type,color,...}, shoes:{color,sole}, bag?:{color,strap} } */
export function createAvatar(spec) {
  const root = new THREE.Group();
  const skinM = mat(spec.skin, null, { roughness: 0.6 });
  const top = {}; TOPS[spec.top?.type || 'tee'](top, spec.top || { color: 0xd8402f });
  const bot = BOTTOMS[spec.bottom?.type || 'jeans'](spec.bottom || {});
  const sh = spec.shoes || {}; const shoeM = mat(sh.color ?? 0x2a2a2a), soleM = mat(sh.sole ?? 0xf2f2f2);

  // Beine
  const legs = [-0.5, 0.5].map(x => {
    const p = new THREE.Group(); p.position.set(x * S, 2 * S, 0);
    if (bot.shorts) { put(p, 1.0, 0.95, 1.0, bot.m, 0, -0.47, 0); put(p, 0.96, 0.85, 0.96, skinM, 0, -1.3, 0); }
    else put(p, 0.98, 1.75, 0.98, bot.m, 0, -0.875, 0);
    if (bot.cuff) put(p, 1.0, 0.16, 1.0, mat(0, ribTex(spec.bottom.color ?? 0x55585e)), 0, -1.66, 0);
    if (bot.stripe) put(p, 0.06, bot.shorts ? 0.9 : 1.6, 0.18, mat(bot.stripe), Math.sign(x) * 0.495, bot.shorts ? -0.48 : -0.85, 0, null, 0.02);
    if (bot.pockets) { put(p, 0.08, 0.5, 0.5, bot.m, Math.sign(x) * 0.51, -0.85, 0, null, 0.02); put(p, 0.1, 0.1, 0.52, bot.m, Math.sign(x) * 0.52, -0.58, 0, null, 0.02); }
    if (bot.crease) put(p, 0.03, 1.7, 0.03, mat(0, null, { color: 0x1c1f27 }), 0, -0.86, 0.49);
    if (sh.dress) { // Lederschuhe: glänzend, flache Sohle, runde Kappe
      const lm = mat(sh.color ?? 0x1a1a1a, null, { roughness: 0.28, envMapIntensity: 0.9 });
      put(p, 1.0, 0.08, 1.12, mat(0x141210, null, { roughness: 0.6 }), 0, -1.96, 0.06, null, 0.03);
      put(p, 1.0, 0.22, 1.02, lm, 0, -1.8, 0.0, null, 0.08); put(p, 0.9, 0.16, 0.3, lm, 0, -1.84, 0.5, null, 0.07);
      put(p, 0.6, 0.03, 0.3, mat(new THREE.Color(sh.color ?? 0x1a1a1a).multiplyScalar(0.6).getHex(), null, { roughness: 0.4 }), 0, -1.68, 0.2, null, 0.01);
    } else {
    // Sneaker: Sohle + Schaft + Zehenkappe + Schnürung
    put(p, 1.02, 0.12, 1.12, soleM, 0, -1.94, 0.05, null, 0.04);
    put(p, 1.0, 0.2, 1.0, shoeM, 0, -1.78, 0, null, 0.05);
    put(p, 0.96, 0.14, 0.2, soleM, 0, -1.83, 0.55, null, 0.05);
    [-1.73, -1.68].forEach(y => put(p, 0.5, 0.03, 0.04, soleM, 0, y, 0.505, null, 0.01)); }
    root.add(p); return p;
  });
  // Rumpf
  // Hierarchie (verbindlich): root -> hip (Hüfthöhe) -> upper (= userData.torso) -> Rumpf, Arme, Kopf
  const hip = new THREE.Group(); hip.position.y = 2 * S; root.add(hip);
  const upper = new THREE.Group(); hip.add(upper);
  const T = new THREE.Group(); T.position.y = -2 * S; upper.add(T);
  put(T, 2, 2, 1, top.torsoM, 0, 3, 0);
  top.add(T);
  if (bot.belt) { put(T, 2.03, 0.16, 1.03, mat(0x3a2a1e, null, { roughness: 0.55 }), 0, 2.08, 0); put(T, 0.2, 0.14, 0.05, mat(0xd6c28a, null, { metalness: 0.8, roughness: 0.3 }), 0, 2.08, 0.53); }
  // Umhängetasche: Riemen diagonal über Brust und Rücken, Tasche an der linken Hüfte
  if (spec.bag) {
    const bm = mat(0, clothTex(spec.bag.color, 'cotton', 31, { folds: 2 })), sm = mat(spec.bag.strap ?? 0x2a2420, null, { roughness: 0.6 });
    const ang = 0.72; // Riemen von rechter Schulter zur linken Hüfte
    put(T, 0.22, 2.75, 0.06, sm, 0.05, 3.0, 0.53, [0, 0, -ang], 0.02);
    put(T, 0.22, 2.75, 0.06, sm, 0.05, 3.0, -0.53, [0, 0, -ang], 0.02);
    put(T, 0.06, 0.4, 0.22, sm, 1.02, 3.75, 0, null, 0.02);
    put(T, 0.42, 0.7, 0.9, bm, -1.18, 2.15, 0.1, null, 0.08);                         // Tasche
    put(T, 0.46, 0.32, 0.94, bm, -1.2, 2.42, 0.1, null, 0.06);                        // Klappe
    put(T, 0.05, 0.1, 0.16, mat(0xc8a050, null, { metalness: 0.7, roughness: 0.3 }), -1.42, 2.3, 0.1);
  }
  // Arme
  const arms = [-1.5, 1.5].map(x => {
    const p = new THREE.Group(); p.position.set(x * S, 1.85 * S, 0);
    if (top.short) { put(p, 0.99, 0.8, 0.99, top.sleeveM, 0, -0.38, 0); put(p, 1.0, 0.1, 1.0, top.cuffM, 0, -0.78, 0); put(p, 0.96, 1.15, 0.96, skinM, 0, -1.37, 0); }
    else { put(p, 0.98, 1.6, 0.98, top.sleeveM, 0, -0.8, 0); put(p, 1.0, 0.16, 1.0, top.cuffM, 0, -1.6, 0); put(p, 0.96, 0.3, 0.96, skinM, 0, -1.84, 0); }
    upper.add(p); return p;
  });
  // Kopf
  const headP = new THREE.Group(); headP.position.y = 2 * S; upper.add(headP);
  const head = new THREE.Mesh(new RoundedBoxGeometry(1.25 * S, 1.2 * S, 1.25 * S, spec.lod ? 3 : 5, 0.34 * S), skinM); head.position.y = 0.62 * S; head.castShadow = head.receiveShadow = true; headP.add(head);
  put(headP, 0.6, 0.18, 0.6, skinM, 0, 0.04, 0);
  const fm = new THREE.MeshStandardMaterial({ map: faceTex(spec.face || 'smile'), transparent: true, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.1 * S, 1.1 * S), fm); face.position.set(0, 0.6 * S, 0.628 * S); headP.add(face);
  if (spec.hair) headP.add(createHair(spec.hair.style, spec.hair.color, spec.lod || 1));
  if (spec.cap) {
    const cm = mat(0, clothTex(spec.cap, 'cotton', 21, { folds: 2 }));
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.7 * S, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), cm); dome.scale.set(1, 0.62, 1); dome.position.y = 1.0 * S; dome.castShadow = true; headP.add(dome);
    put(headP, 1.3, 0.06, 0.65, cm, 0, 1.0, 0.85, [-0.12, 0, 0], 0.03);
    put(headP, 0.15, 0.08, 0.15, cm, 0, 1.44, 0, null, 0.04);
  }
  const st = { face: spec.face || 'smile', open: false };
  const apply = () => { fm.map = faceTex(st.face, st.open); };
  root.userData = { legs, arms, head: headP, face, torso: upper, hip,
    setFace: (k) => { if (k !== st.face) { st.face = k; apply(); } },          // Ausdruck wechseln (bleibt beim Sprechen erhalten)
    setMouthOpen: (o) => { if (o !== st.open) { st.open = o; apply(); } } };
  return root;
}

/** Posen: walk (Phase in rad), wave, point, sit, look */
export function pose(av, p = {}) {
  const { legs, arms, head } = av.userData;
  const w = p.walk != null ? Math.sin(p.walk) * (p.amp ?? 0.6) : 0;
  legs[0].rotation.x = w; legs[1].rotation.x = -w;
  arms[0].rotation.x = -w * 0.9; arms[1].rotation.x = w * 0.9;
  arms[0].rotation.z = -0.05; arms[1].rotation.z = 0.05;
  if (p.wave) { arms[1].rotation.z = 2.6; arms[1].rotation.x = 0; }
  if (p.point) { arms[1].rotation.x = -1.5; }
  if (p.sit) { legs.forEach(l => l.rotation.x = -1.57); }
  head.rotation.y = p.look ?? 0;
  head.rotation.x = p.nod ?? 0;
}
