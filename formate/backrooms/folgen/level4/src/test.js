// Testszene: Kamera-Positionen per t (0..n) zum Prüfen von Welt, Figuren, Licht.
import * as THREE from 'three';
import { shotLights } from './stage.js';
export function build(ctx) {
  const { camera, L, OFF, crew, man, pose, poseSuit, setDoors } = ctx;
  const o = L.office.userData;
  const V = [
    ['office', [0.9, 1.5, -3.0], [-0.6, 1.3, 1.0]],    // 0 Fahrstuhl + AB
    ['office', [0, 1.6, -1], [0, 1.4, 20]],             // 1 Flur Richtung Mann
    ['office', [-0.5, 1.6, 2], [0.8, 1.4, -10]],        // 2 Flur Richtung Fenster
    ['office', [-0.6, 1.5, -10.5], [1.4, 1.4, -13.5]],  // 3 Spiegel-Fenster + Tür
    ['office', [-2.2, 1.6, -18.0], [-5.2, 1.0, -21.0]], // 4 Toilette Kabinen
    ['office', [0, 1.6, 21], [0, 1.4, 26]],             // 5 Finale-Fahrstuhl
    ['pit', [-3, 2.2, 1.2], [0.4, 0.0, 8]],             // 6 Großraumbüro
    ['pit', [3.5, 1.5, 4.0], [0.4, -2.5, 8]],           // 7 in die Tiefe
    ['office', [0.3, 1.6, 4.6], [0, 1.3, 8]],            // 8 Mann nah
    ['office', [0.0, 1.93, 7.25], [0, 1.9, 8]],            // 9 Kopf nah
    ['office', [-1.2, 1.2, 7.0], [0, 1.2, 8]],           // 10 Mann Profil
  ];
  return { DUR: V.length, apply(t) {
    const i = Math.min(V.length - 1, Math.floor(t)); const [loc, p, l] = V[i]; const off = OFF[loc];
    setDoors(o.elA, 1); setDoors(o.elF, 1);
    camera.position.set(p[0] + off[0], p[1], p[2] + off[2]); camera.lookAt(l[0] + off[0], l[1], l[2] + off[2]); camera.fov = 50; camera.updateProjectionMatrix();
    crew.du.position.set(0.1, 0, 1.0); crew.du.rotation.y = 0; pose(crew.du, {}, 0);
    crew.blau.position.set(-0.5, 0, 0.4); crew.blau.rotation.y = 0.3; pose(crew.blau, {}, 0);
    crew.rot.position.set(0.6, 0, 0.3); crew.rot.rotation.y = -0.3; pose(crew.rot, {}, 0);
    man.position.set(0, 0, i === 4 ? -20.8 : 8); if (i === 4) { man.position.x = -3.9; man.rotation.y = -Math.PI / 2; } else man.rotation.y = Math.PI; poseSuit(man, { headTilt: 0.25 });
    if (loc === 'pit') { man.position.set(60.4, 0, 2); man.rotation.y = 0; }
    shotLights(ctx, loc, l, {});
  } };
}
