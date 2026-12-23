// Staffel 2 Lena – Ausstattung für F9–F15: High Heels an den Füßen, Make-up (Clown-Fail / richtig mit Kontur), Kontaktlinsen-Glanz.
// Kopf-Koordinaten wie daniel.js: Schädel um (0, 0,16, 0), Augen bei (±0,056 | 0,185 | 0,128 + Augapfel), Mund-Gruppe bei z ≈ 0,15.
import * as THREE from 'three';
import { SK } from './lena_look.js';
const V = (...a) => new THREE.Vector3(...a);

// High Heels (v3, 23.12.): Figur mit schuhe 'barfuss' anlegen. Der barfuß-Fuß wird ausgeblendet und durch einen eigenen Fuß im Pumps ersetzt
// (Ferse hoch, Ballen + Zehen am Boden, Spann frei, Zehenkappe, Fersenkappe, Stiletto). Lena steht um U.heelLift höher → place(d, [x, U.heelLift, z], …).
const LIFT = 0.085;
function taper(pts, r0, rf, mat, seg = 32, rad = 12) { const cur = new THREE.CatmullRomCurve3(pts); const g = new THREE.TubeGeometry(cur, seg, r0, rad, false); const pa = g.attributes.position;
  for (let i = 0; i < pa.count; i++) { const u = Math.floor(i / (rad + 1)) / seg; const c = cur.getPoint(u); const v = V(pa.getX(i), pa.getY(i), pa.getZ(i)); v.sub(c).multiplyScalar(rf(u)).add(c); pa.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = true; return m; }
export function pumpFoot(skin, col = 0xc81e2a, o = {}) { const g = new THREE.Group(); const red = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.22, clearcoat: 0.9, clearcoatRoughness: 0.15, side: THREE.DoubleSide });
  const blk = new THREE.MeshStandardMaterial({ color: 0x161214, roughness: 0.45 }); const G0 = -0.047 - LIFT;
  // Fuß (Haut): von der Ferse schräg runter zum Ballen, Zehen flach
  if (!o.leer) {
  const fp = [V(0, 0.01, -0.035), V(0, -0.03, -0.05), V(0, -0.052, 0.0), V(0, -0.078, 0.05), V(0, -0.098, 0.1), V(0, -0.104, 0.15)];
  const foot = taper(fp, 0.03, u => (u < 0.15 ? 1.0 : 1 - 0.28 * (u - 0.15)), skin); foot.scale.x = 1.45; g.add(foot);
  const heelBall = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), skin); heelBall.position.set(0, -0.03, -0.052); heelBall.scale.set(1.45, 1, 1); g.add(heelBall);
  const toeEnd = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), skin); toeEnd.position.set(0, -0.104, 0.15); toeEnd.scale.set(1.45, 1, 1); g.add(toeEnd); }
  // Sohle: schräger Teil (Ferse → Ballen) + flacher Teil (Ballen → Spitze)
  const A = V(0, -0.058, -0.085), B = V(0, G0 + 0.004, 0.085), C = V(0, G0 + 0.004, 0.19);
  const seg = (p, q, w, h, mat) => { const d = q.clone().sub(p); const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d.length()), mat); m.position.copy(p).add(q).multiplyScalar(0.5); m.rotation.x = -Math.atan2(d.y, d.z); m.castShadow = true; return m; };
  const inner = o.leer ? new THREE.MeshStandardMaterial({ color: 0xe8c8b0, roughness: 0.6 }) : blk; g.add(seg(A, B, 0.07, 0.008, inner)); g.add(seg(B, C, 0.078, 0.008, inner));
  if (o.leer) { g.add(seg(A.clone().add(V(0, -0.006, 0)), B.clone().add(V(0, -0.006, 0)), 0.072, 0.005, blk)); g.add(seg(B.clone().add(V(0, -0.006, 0)), C.clone().add(V(0, -0.006, 0)), 0.08, 0.005, blk)); }
  const tipS = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.039, 0.008, 20, 1, false, -Math.PI / 2, Math.PI), blk); tipS.position.set(0, G0 + 0.004, 0.19); tipS.scale.z = 0.6; g.add(tipS);
  // Zehenkappe (glänzend rot, spitz zulaufend), Oberkante als Rand über dem Spann
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.05, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), red); cap.scale.set(0.86, 0.82, 1.75); cap.position.set(0, G0 + 0.008, 0.122); cap.rotation.x = -0.1; g.add(cap);
  // Fersenkappe um die Ferse + seitliche Flanken bis zur Zehenkappe
  const back = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.044, 0.045, 24, 1, true, -Math.PI * 0.72, Math.PI * 1.44), red); back.rotation.y = Math.PI; back.position.set(0, -0.048, -0.05); back.scale.set(1.0, 1, 0.9); g.add(back);
  if (!o.leer) for (const sx of [-1, 1]) { const fl = seg(V(sx * 0.044, -0.055, -0.04), V(sx * 0.044, G0 + 0.03, 0.09), 0.004, 0.03, red); g.add(fl); }
  // Stiletto unter der Ferse
  const hh = -0.062 - G0; const heel = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.0045, hh, 12), red); heel.position.set(0, G0 + hh / 2, -0.078); heel.rotation.x = 0.06; g.add(heel);
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.006, 10), blk); tip.position.set(0, G0 + 0.003, -0.08); g.add(tip);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
// Einzelner Schuh (Regal/Podest): Boden bei y 0, Spitze nach +z
export function pumpShoe(col = 0xc81e2a) { const w = new THREE.Group(); const p = pumpFoot(null, col, { leer: true }); p.position.y = 0.047 + LIFT; w.add(p); return w; }
export function addHeels(d, col = 0xc81e2a) { const U = d.userData; U.heels = []; U.heelTilt = 0;
  const skin = (() => { let m = null; U.feet[0].traverse(o => { if (!m && o.isMesh) m = o.material; }); return m; })();
  U.feet.forEach(f => { f.children.forEach(c => { if (!c.isGroup || !U.feet.includes(c)) c.visible = false; }); const sh = pumpFoot(skin, col); f.add(sh); U.heels.push(sh); });
  U.heelLift = LIFT; return d; }

// Make-up. stil: 'clown' (zu viel Rouge, blauer Lidschatten bis zu den Brauen, Lippenstift über den Rand) | 'schoen' (Kontur, Highlight, Wimperntusche, Lippenstift) | null (aus)
export function addMakeup(d) { const U = d.userData, H = U.head; const G = new THREE.Group(); H.add(G); U.makeup = G;
  const onFace = (x, y, dz = 0.004) => V(x, y, SK(x, y) + dz);
  const disc = (col, op, r, x, y, sx = 1, sy = 1, dz = 0.006) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: op, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); const p = onFace(x, y, dz); m.position.copy(p); m.lookAt(p.clone().add(p.clone().sub(V(0, 0.16, 0)).normalize())); m.scale.set(sx, sy, 1); return m; };
  // Clown
  const clown = new THREE.Group(); G.add(clown); U.mkClown = clown;
  for (const sx of [-1, 1]) { clown.add(disc(0xff3a5a, 0.75, 0.035, sx * 0.085, 0.12, 1, 1, 0.012)); clown.add(disc(0x3a7aff, 0.7, 0.04, sx * 0.058, 0.215, 1.15, 0.85, 0.02)); }
  const lipC = new THREE.Mesh(new THREE.SphereGeometry(0.04, 20, 10), new THREE.MeshStandardMaterial({ color: 0xd8102a, roughness: 0.25, transparent: true, opacity: 0.85 })); lipC.scale.set(1.25, 0.55, 0.3); lipC.position.copy(onFace(0, 0.075, -0.004)); clown.add(lipC);
  // Schön: Kontur (dunkler Puder unter den Wangenknochen, hell auf Stirn/Nasenrücken), Wimperntusche, Lippenstift Rosé
  const nice = new THREE.Group(); G.add(nice); U.mkSchoen = nice;
  for (const sx of [-1, 1]) { const c = disc(0xa86a58, 0.16, 0.045, sx * 0.11, 0.105, 1.7, 0.32, 0.012); c.rotation.z += sx * -0.5; nice.add(c); nice.add(disc(0xfff0e4, 0.12, 0.025, sx * 0.07, 0.155, 1.3, 0.6, 0.012)); }
  nice.add(disc(0xfff0e4, 0.1, 0.035, 0, 0.27, 1.6, 0.7, 0.008));
  U.eyes.forEach((g, i) => { const lm = new THREE.MeshStandardMaterial({ color: 0x0a0606, roughness: 0.5 }); const s = i ? 1 : -1; const ls = new THREE.Group(); g.add(ls); nice.userData['lash' + i] = ls; for (let k = 0; k < 5; k++) { const a = 0.15 + k * 0.22; const l = new THREE.Mesh(new THREE.BoxGeometry(0.0035, 0.02, 0.0035), lm); l.position.set(s * (-0.01 + k * 0.01), 0.036 - Math.abs(k - 2) * 0.003, 0.026 - Math.abs(k - 2) * 0.004); l.rotation.z = -s * (a - 0.6); l.rotation.x = -0.4; ls.add(l); } });
  U.makeupSet = (stil, k = 1) => { clown.visible = stil === 'clown'; nice.visible = stil === 'schoen'; Object.keys(nice.userData).forEach(key => { nice.userData[key].visible = stil === 'schoen'; });
    const lip = U.lipU?.material, lipL = U.lipL?.material; if (stil === 'schoen') { lip && lip.color.set(0xc8506a); lipL && lipL.color.set(0xc8506a); }
    clown.children.forEach(m => { if (m.material) m.material.opacity = m.material.userData?.op0 ?? m.material.opacity; }); };
  // Kontur macht das Gesicht schmaler: Kopf ganz leicht schmaler skalieren (nur bei 'schoen' als dauerhafter Stand ab F12)
  U.slim = (on) => { H.scale.x = on ? 0.94 : 1; H.scale.z = on ? 0.98 : 1; };
  U.makeupSet(null); return G; }

// Kontaktlinsen: ohne Brille; kleiner Glanzpunkt mehr auf der Iris
export function contactShine(d) { d.userData.eyes.forEach(g => { const hl = new THREE.Mesh(new THREE.SphereGeometry(0.003, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); hl.position.set(0.006, -0.006, 0.039); g.add(hl); }); }
