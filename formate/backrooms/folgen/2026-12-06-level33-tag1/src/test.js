// Testbühne: renderAt(i) zeigt Kamera i
import * as THREE from 'three';
export function build(ctx) {
  const { camera, crew, dolls, pose, poseMannequin, pool, key, rim, hemi, L } = ctx; const U = L.mall.userData;
  const cams = [
    [[0, 1.7, -19], [0, 1.4, -10]], [[0, 7.5, -22], [0, 0.5, -8]], [[4.5, 1.6, -15], [-7, 1.6, -10]], [[2.8, 1.5, -13.4], [2.3, 1.45, -12]],
    [[-3, 2.2, -3], [0, 2.5, 6]], [[8.5, 2.2, 10], [14, 1.0, 10]], [[-1, 1.6, -13], [0, 1.0, -7]], [[16.5, 3.5, 6.0], [17.9, 2.0, 12]], [[-4.5, 1.6, -9.5], [-9.5, 1.3, -10]], [[-5.5, 1.3, -10], [-9.6, 1.6, -10]],
  ];
  const D = 0;
  function apply(t) {
    const i = Math.round(t); const c = cams[Math.min(cams.length - 1, i)];
    camera.position.set(...c[0]); camera.lookAt(...c[1]); camera.fov = 50; camera.updateProjectionMatrix();
    crew.du.position.set(0, 0, -11); crew.blau.position.set(-0.8, 0, -11.6); crew.rot.position.set(0.8, 0, -11.5);
    for (const n in crew) { crew[n].rotation.y = 0; pose(crew[n], { phase: 1 }, 0); }
    U.displays.forEach((d, k) => d.spots.forEach((s, j) => { const m = dolls[k * 3 + j]; if (!m) return; m.position.copy(s); m.rotation.y = d.face; poseMannequin(m, { headTilt: 0.1 }); }));
    U.escalator.setTime(t); U.setDoors(1);
    const tg = new THREE.Vector3(...c[1]); const lamps = U.lamps.map(p => [p, tg.distanceTo(new THREE.Vector3(p[0], p[1], p[2]))]).sort((a, b) => a[1] - b[1]);
    pool.forEach((l, k) => { const p = lamps[k][0]; l.position.set(p[0], p[1], p[2]); l.intensity = [8, 5, 3, 2, 1, 1][k]; l.color.set(p[3] === 'warm' ? 0xffd9a8 : 0xeef4ff); });
    key.position.set(c[0][0] + 2, c[0][1] + 2.5, c[0][2] + 1); key.target.position.copy(tg); key.intensity = 14;
    rim.position.set(tg.x - 1, tg.y + 3, tg.z + 3); rim.target.position.copy(tg); rim.intensity = 10; hemi.intensity = 0.12;
  }
  return { DUR: 8, apply };
}
