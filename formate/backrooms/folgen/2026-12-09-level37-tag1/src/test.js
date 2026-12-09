// Look-Check: feste Kameras (t = Index der Ansicht)
import * as THREE from 'three';
export function build(ctx) {
  const { camera, crew, pose, water, shade, poseMannequin } = ctx;
  const V = [
    { p: [-6.5, 1.5, 2.0], l: [2, 1.2, 20], fov: 50 },        // Halle H1 lang, Säulen, Bogen hinten
    { p: [3.2, 1.0, 9.0], l: [-1.0, 1.1, 13.0], fov: 45 },     // Forscher im Wasser
    { p: [6.4, 1.5, 15.8], l: [21.5, 1.3, 16], fov: 48 },      // Gang mit Lichtende
    { p: [0, 2.2, 20.0], l: [0, 1.0, 40], fov: 52 },           // Durch den Bogen in H2
    { p: [-1.5, 3.6, 8.0], l: [0, 0.5, 1.5], fov: 50 },        // Treppe + Fahrstuhl
    { p: [2.4, 1.55, 12.0], l: [3.63, 1.5, 12.05], fov: 40 },  // Zettel
    { p: [-2.0, 0.55, 6.0], l: [1.0, 1.4, 22.0], fov: 44 },    // tief über dem Wasser, Spiegelung
    { p: [5.0, 3.2, 3.0], l: [-2.0, 0.6, 14.0], fov: 50 },     // von oben, Sonnenflecken
    { p: [0, 1.6, 6.0], l: [0.5, 4.5, 12.0], fov: 60 },        // Decke
    { p: [9.5, 1.5, 15.7], l: [23.0, 1.3, 16.0], fov: 38 },  // Gang: Gestalt am Knick
    { p: [-3.0, 0.45, 9.0], l: [0.5, 1.0, 20.0], fov: 46, calm: 1 }, // stilles Wasser (Spiegel)
  ];
  crew.du.position.set(-1.0, 0.02, 13.0); crew.du.rotation.y = 2.6; crew.blau.position.set(0.2, 0.02, 14.2); crew.blau.rotation.y = 3.0;
  function apply(t) {
    const v = V[Math.min(V.length - 1, Math.floor(t))];
    camera.position.set(...v.p); camera.lookAt(...v.l); camera.fov = v.fov; camera.updateProjectionMatrix();
    pose(crew.du, { walk: { ph: 0, amp: 0, run: 0 }, phase: 1 }, 0); pose(crew.blau, { walk: { ph: 0, amp: 0, run: 0 }, phase: 2, lookYaw: 0.4 }, 0);
    water.material.uniforms.calm.value = v.calm ?? 0; ctx.CAUS.still.value = v.calm ?? 0;
    shade.visible = Math.floor(t) === 9; if (shade.visible) { shade.position.set(22.6, 0.26, 16.2); shade.rotation.y = 1.4; poseMannequin(shade, { walk: { ph: 0.8, amp: 0.8 }, headYaw: -0.6, lean: 0.05 }); }
    if (Math.floor(t) === 10) { crew.du.position.set(-0.6, 0.02, 13.5); crew.du.rotation.y = 3.0; crew.blau.position.set(0.8, 0.02, 14.4); crew.blau.rotation.y = -2.8; }
  }
  return { DUR: V.length, SHOTS: V.map((v, i) => ({ t0: i, t1: i + 1, name: 'v' + i })), apply };
}
