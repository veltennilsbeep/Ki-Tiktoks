// Staffel 2 Lena – Figuren fürs Finale (Nils 23.12. abends):
//   makeNoah(person)   – Noah: braune, zerzauste Haare nach vorne, Sommersprossen, dunkelblauer Anzug, schmale dunkle Krawatte (schüchtern)
//   makeFreund(person) – Jonas' Kumpel (der mit der Wette): blonder Seitenscheitel, hellgrauer Anzug, weinrote Fliege
//   makeMieze(makeCat) – Brösels Begleitung: blaugraue Katze (Kartäuser-Look), gelbe Augen, rosa Halsband mit Schleife
import * as THREE from 'three';
import { NEBEN } from './serie.js';
import { addSmoking } from './jonas.js';
import { rng } from './tex.js';

function strand(g, pts, r0, mat, tip = 0.25) { const cur = new THREE.CatmullRomCurve3(pts); const seg = 18, rad = 7; const geo = new THREE.TubeGeometry(cur, seg, r0, rad, false); const pa = geo.attributes.position;
  for (let i = 0; i < pa.count; i++) { const sI = Math.floor(i / (rad + 1)) / seg; const c = cur.getPoint(sI); const v = new THREE.Vector3(pa.getX(i), pa.getY(i), pa.getZ(i)).sub(c); const f = 1 - (1 - tip) * sI; v.multiplyScalar(f); v.z *= 0.75; pa.setXYZ(i, c.x + v.x, c.y + v.y, c.z + v.z); }
  geo.computeVertexNormals(); const m = new THREE.Mesh(geo, mat); m.castShadow = true; g.add(m); return m; }
const HC = new THREE.Vector3(0, 0.165, -0.008);   // Kopfmitte (Schädel-Ellipsoid wie daniel.js)
const onHead = (dir, out = 0.0) => { const d = dir.clone().normalize(); return new THREE.Vector3(HC.x + d.x * (0.176 + out), HC.y + d.y * (0.186 + out), HC.z + d.z * (0.18 + out)); };
function hairCap(g, mat, rotX = -0.5, theta = 0.52) { const cap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 40, 22, 0, Math.PI * 2, 0, Math.PI * theta), mat); cap.scale.set(1.04, 1.08, 1.05); cap.position.copy(HC); cap.rotation.x = rotX; cap.castShadow = true; g.add(cap); return cap; }

// ---------- Noah ----------
export const NOAH = { ...NEBEN, frisur: 'ohne', oberteil: 'hemd', shirtFarbe: '#f6f6f2', hose: 'jeans', schuhe: 'sneaker', hautfarbe: 0.05, blass: 0.15, bauch: 0.0, brille: 'keine' };
export function addNoahHaare(d, col = 0x4a2c18) { const H = d.userData.head; const g = new THREE.Group(); H.add(g); const r = rng(77);
  const ms = [0.78, 0.95, 1.12].map(k => new THREE.MeshStandardMaterial({ color: new THREE.Color(col).multiplyScalar(k), roughness: 0.6, envMapIntensity: 0.5 }));
  hairCap(g, new THREE.MeshStandardMaterial({ color: new THREE.Color(col).multiplyScalar(0.7), roughness: 0.7 }), -0.6, 0.5);
  // Strähnen vom Wirbel (hinten oben) nach vorne, zerzaust: dicke Büschel mit Spitzen, die in alle Richtungen abstehen
  const crown = new THREE.Vector3(0.01, 0.335, -0.05);
  for (let i = 0; i < 120; i++) { const a = (r() - 0.5) * Math.PI * 1.75; const el = 0.1 + r() * 0.8;
    const dir = new THREE.Vector3(Math.sin(a) * Math.cos(el) * 1.1, 0.2 + Math.sin(el) * 0.6, Math.cos(a) * Math.cos(el) + 0.3);
    const end = onHead(dir, 0.014); const isFront = dir.z > 0.45 && Math.abs(dir.x) < 0.75; if (isFront) end.y = 0.25 + r() * 0.04;
    const start = crown.clone().add(new THREE.Vector3((r() - 0.5) * 0.07, (r() - 0.5) * 0.02, (r() - 0.5) * 0.07)); const mdir = start.clone().lerp(end, 0.5).sub(HC).normalize(); const m2 = onHead(mdir, 0.035 + r() * 0.025);
    const n = end.clone().sub(HC).normalize(); const tip = end.clone().addScaledVector(n, 0.012 + r() * 0.028).add(new THREE.Vector3((r() - 0.5) * 0.05, (isFront ? -0.02 : 0.01) + (r() - 0.5) * 0.03, (r() - 0.5) * 0.03));
    strand(g, [start, m2, end, tip], 0.016 + r() * 0.008, ms[(i % 3)], 0.08); }
  // ein paar abstehende Spitzen oben (zerzaust)
  for (let i = 0; i < 22; i++) { const p = crown.clone().add(new THREE.Vector3((r() - 0.5) * 0.14, -0.005, (r() - 0.3) * 0.14)); strand(g, [p, p.clone().add(new THREE.Vector3((r() - 0.5) * 0.06, 0.03 + r() * 0.03, (r() - 0.5) * 0.06))], 0.014, ms[i % 3], 0.08); }
  // Nacken/Seiten kurz
  for (let i = 0; i < 40; i++) { const a = Math.PI * (0.35 + r() * 1.3) * (r() > 0.5 ? 1 : -1); const p = onHead(new THREE.Vector3(Math.sin(a), 0.15 + r() * 0.3, Math.cos(a)), 0.005); strand(g, [p, onHead(new THREE.Vector3(Math.sin(a), -0.15, Math.cos(a)), 0.012)], 0.011, ms[1], 0.3); }
  return g; }
export function freckles(d) { const H = d.userData.head; const m = new THREE.MeshStandardMaterial({ color: 0x9a5a38, roughness: 0.8 }); const r = rng(5);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = s * (0.035 + r() * 0.055), y = 0.13 + r() * 0.04; const z = 0.16 * Math.sqrt(Math.max(0.05, 1 - (x / 0.16) ** 2 - ((y - 0.16) / 0.17) ** 2)) + 0.0015; const f = new THREE.Mesh(new THREE.SphereGeometry(0.0032 + r() * 0.0018, 8, 6), m); f.position.set(x, y, z); f.scale.z = 0.3; f.lookAt(f.position.clone().multiplyScalar(2)); H.add(f); } }
export function makeNoah(person) { const d = person(NOAH); addNoahHaare(d); freckles(d); addSmoking(d, false, { jacket: '#1c2744', lapel: [30, 42, 72], sleeve: 0x1e2946, pants: 0x1c2540, krawatte: 0x1a1a22 }); d.userData.isNoah = true; return d; }

// ---------- Jonas' Kumpel ----------
export const FREUND = { ...NEBEN, frisur: 'ohne', oberteil: 'hemd', shirtFarbe: '#f6f6f2', hose: 'jeans', schuhe: 'sneaker', hautfarbe: 0.0, blass: 0.05, bauch: 0.1, brille: 'keine' };
export function addSeitenscheitel(d, col = 0xe4c26a) { const H = d.userData.head; const g = new THREE.Group(); H.add(g); const r = rng(13);
  const ms = [0.88, 1.0, 1.08].map(k => new THREE.MeshStandardMaterial({ color: new THREE.Color(col).multiplyScalar(k), roughness: 0.45, envMapIntensity: 0.7 }));
  hairCap(g, ms[0], -0.55, 0.5);
  const PX = 0.055;   // Scheitel rechts (vom Betrachter links), Haare werden zur anderen Seite gekämmt
  for (let i = 0; i < 120; i++) { const t = r(); const z0 = 0.13 - t * 0.26; const startDir = new THREE.Vector3(PX / 0.17, 0.95, z0 / 0.18); const start = onHead(startDir, 0.006);
    const side = -1; const sweep = 0.6 + r() * 0.9; const front = z0 > 0.05;
    const endDir = new THREE.Vector3(side * sweep, front ? 0.55 : 0.25 - r() * 0.15, z0 / 0.18 + (front ? 0.35 : 0)); const end = onHead(endDir, 0.008); const mid = onHead(startDir.clone().lerp(endDir, 0.45).add(new THREE.Vector3(0, front ? 0.35 : 0.15, 0)), front ? 0.045 : 0.025);
    strand(g, [start, mid, end], 0.013 + r() * 0.004, ms[1 + (i % 2)], 0.3); }
  // kurze Seite auf der Scheitelseite, glatt nach hinten
  for (let i = 0; i < 40; i++) { const t = r(); const z0 = 0.12 - t * 0.25; const start = onHead(new THREE.Vector3(PX / 0.17 + 0.05, 0.9, z0 / 0.18), 0.006); const end = onHead(new THREE.Vector3(0.95, 0.1, z0 / 0.18 - 0.1), 0.006); strand(g, [start, onHead(new THREE.Vector3(0.7, 0.6, z0 / 0.18), 0.014), end], 0.011, ms[1], 0.4); }
  return g; }
export function makeFreund(person) { const d = person(FREUND); addSeitenscheitel(d); d.userData.brows?.forEach(b => b.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.set(0xa8823c); } })); addSmoking(d, false, { jacket: '#8a8d93', lapel: [110, 112, 118], sleeve: 0x8a8d93, pants: 0x7d8086, bow: 0x5a0c1c }); d.userData.isFreund = true; return d; }

// ---------- Brösels Begleitung ----------
export function makeMieze(makeCat) { const c = makeCat(); c.name = 'Mieze'; const blue = 0x7d8796, blueD = 0x5e6876, light = 0xc6ccd6;
  const done = new Map(); c.traverse(o => { if (!o.isMesh || !o.material?.color) return; const m = o.material; if (done.has(m)) { o.material = done.get(m); return; } const n = m.clone(); const h = m.color.getHex();
    if (m.map) { n.map = null; n.color.set(blue); } else if (h === 0xe8963a) n.color.set(blue); else if (h === 0xb05a1a) n.color.set(blueD); else if (h === 0xf6e2c0) n.color.set(light); else if (h === 0x9ad03a) n.color.set(0xf0c030);
    done.set(m, n); o.material = n; });
  const head = c.userData.head; const col = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.009, 8, 24), new THREE.MeshStandardMaterial({ color: 0xf07aa8, roughness: 0.4 })); col.rotation.x = Math.PI / 2 + 0.4; col.position.set(0, -0.075, -0.02); head.add(col);
  const bowM = new THREE.MeshStandardMaterial({ color: 0xf07aa8, roughness: 0.4 }); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.034, 12), bowM); w.rotation.z = s * Math.PI / 2; w.position.set(s * 0.018, 0.085, 0.02); head.add(w); } head.add(new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), bowM)).children.at(-1).position.set(0, 0.085, 0.02);
  c.scale.setScalar(0.92); return c; }
