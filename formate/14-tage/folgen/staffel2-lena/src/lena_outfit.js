// Staffel 2 Lena – Ausstattung für F9–F15: High Heels an den Füßen, Make-up (Clown-Fail / richtig mit Kontur), Kontaktlinsen-Glanz.
// Kopf-Koordinaten wie daniel.js: Schädel um (0, 0,16, 0), Augen bei (±0,056 | 0,185 | 0,128 + Augapfel), Mund-Gruppe bei z ≈ 0,15.
import * as THREE from 'three';
import { heelShoe } from './laeden.js';
import { SK } from './lena_look.js';
const V = (...a) => new THREE.Vector3(...a);

// High Heels: Figur mit schuhe 'barfuss' anlegen. Fuß wird gestreckt (Zehen nach unten, U.heelTilt), der Schuh bleibt aufrecht und sitzt unter dem Fuß.
// Lena steht dann um U.heelLift höher → place(d, [x, U.heelLift, z], …). Die Neigung wird nach jedem place()/update() neu gesetzt.
export function addHeels(d, col = 0xc81e2a) { const U = d.userData; U.heels = []; const TILT = 0.45; U.heelTilt = TILT;
  const c = Math.cos(-TILT), s2 = Math.sin(-TILT); const off = [0, -0.15, 0.05]; const py = off[1] * c - off[2] * s2, pz = off[1] * s2 + off[2] * c;   // Ankle→Schuh (welt-aufrecht) in Fuß-Koordinaten
  U.feet.forEach(f => { const sh = heelShoe(col); sh.position.set(0, py, pz); sh.rotation.x = -TILT; f.add(sh); U.heels.push(sh); });
  const up = U.update; U.update = (t) => { up(t); U.feet.forEach(f => { f.rotation.x = U.heelTilt; }); };
  U.heelLift = 0.1; return d; }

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
