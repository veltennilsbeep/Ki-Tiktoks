// Testbühne: renderAt(i) zeigt Kamera i
import * as THREE from 'three';
import { rampY } from './kino.js';
export function build(ctx) {
  const { camera, crew, dolls, pose, poseMannequin, pool, key, rim, hemi, L, scrL, lamps } = ctx; const U = L.kino.userData;
  const cams = [
    [[0.3, 1.3, 4.2], [0, 2.6, 12.5]],   // Hook: von unten zum Eingang
    [[-3.0, 3.4, 5.0], [0.5, 1.0, 9.0]], // Reihen seitlich
    [[0.9, 4.3, 12.4], [0, 3.2, 0.3]],   // hinten über alles zur Leinwand
    [[0.6, 2.2, 10.5], [0, 1.4, 7.0]],   // hinter dem Trio
    [[0, 1.6, 4.0], [0, 1.6, 9.0]],      // Gang von vorn
    [[1.2, 1.6, 1.0], [3.3, 1.2, 1.7]],  // Notausgang
  ];
  function apply(t) {
    const i = Math.min(cams.length - 1, Math.round(t)); const c = cams[i];
    camera.position.set(...c[0]); camera.lookAt(...c[1]); camera.fov = 50; camera.updateProjectionMatrix();
    const z = 7.4; crew.du.position.set(0.25, rampY(z), z); crew.blau.position.set(-0.3, rampY(z + 0.5), z + 0.5);
    for (const n in crew) { crew[n].rotation.y = Math.PI; pose(crew[n], { phase: 1, reachR: 0.6 }, 0); }
    U.seats.forEach((s, k) => { const m = dolls[k]; if (!m) return; m.position.set(s.x, s.y - 0.42, s.z + 0.02); m.rotation.y = Math.PI; poseMannequin(m, { sit: 1, headTilt: 0.05 }); });
    for (const n of ['du', 'blau']) { const l = lamps[n]; const hp = crew[n].userData.bones.wristR.getWorldPosition(new THREE.Vector3()); l.position.copy(hp); l.lookAt(hp.x, hp.y - 0.3, hp.z - 4); l.userData.setOn(i >= 3 ? 1 : 0); }
    U.setScreen('title', 1.0); scrL.intensity = 40;
    const tg = new THREE.Vector3(...c[1]);
    pool.forEach((l, k) => { const p = U.lamps[k % U.lamps.length]; l.position.set(p[0], p[1], p[2]); l.intensity = 2; l.color.set(0xffc890); });
    key.position.set(c[0][0] + 2, c[0][1] + 2.5, c[0][2] + 1); key.target.position.copy(tg); key.intensity = 6;
    rim.position.set(tg.x - 1, tg.y + 3, tg.z + 3); rim.target.position.copy(tg); rim.intensity = 6; hemi.intensity = 0.1;
  }
  return { DUR: 8, apply };
}
