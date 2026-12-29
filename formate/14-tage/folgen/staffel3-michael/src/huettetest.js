// Prüfseite Michaels Grundstück: node scripts/still.mjs huettetest.html out/ht 540 960
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { buildHuette, HL } from './huette.js';
const E = await createEngine(); const H = buildHuette(E);
const out = document.createElement('canvas'); out.id = 'out'; out.width = E.W; out.height = E.H; document.body.prepend(out); const ox = out.getContext('2d');
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const C = (p, t, fov = 50, shadow) => ({ pos: V(...p), target: V(...t), fov, shadow });
const views = [
  ['tor_total', () => ({ c: C([0.6, 2.0, 15.5], [0, 1.6, -2], 55, 18), m: HL.TAG })],
  ['luft', () => ({ c: C([7, 12, 13], [0, 0, -2], 55, 22), m: HL.TAG })],
  ['huette_front', () => ({ c: C([2.2, 1.7, 6.5], [0, 2.0, -2.5], 50, 9), m: HL.TAG })],
  ['veranda', () => ({ c: C([-1.2, 1.5, 3.2], [-2, 1.3, 0], 50, 6), m: HL.TAG })],
  ['gehege', () => ({ c: C([3.2, 1.6, 9.6], [7.2, 0.6, 4.2], 50, 8), m: HL.TAG })],
  ['ziege', () => ({ c: C([5.4, 1.0, 6.6], [7.0, 0.6, 4.6], 45, 4), m: HL.TAG })],
  ['dusche', () => ({ c: C([-6.0, 1.6, -3.4], [-8.6, 1.6, -6.9], 50, 6), m: HL.TAG })],
  ['klo', () => ({ c: C([6.6, 1.5, -4.8], [8.8, 1.2, -7.6], 50, 6), m: HL.TAG })],
  ['feuer', () => ({ c: C([-2.2, 1.5, 7.6], [-5, 0.5, 4.2], 50, 7), m: HL.TAG })],
  ['blick_raus', () => ({ c: C([0, 1.6, 1.0], [0, 1.4, 20], 60, 14), m: HL.TAG })],
  ['hinten', () => ({ c: C([-5, 2.0, -9.2], [0, 1.8, -3], 60, 12), m: HL.TAG })],
  ['innen', () => { H.setInnen(true); return { c: C([1.6, FYc(1.55), -1.3], [-1.5, FYc(1.0), -5.0], 62, 6), m: HL.INNEN }; }],
  ['abend', () => ({ c: C([-3, 1.7, 9.5], [0, 1.8, -2], 55, 16), m: HL.ABEND, feuer: true })],
];
function FYc(y) { return H.FY + y; }
window.VIEWS = views.map(([n]) => ({ name: n }));
window.renderView = async (q) => { H.setInnen(false); H.setFeuer(false); H.setStrahlen(true); const v = views[q][1](); if (v.m !== HL.TAG) H.setStrahlen(false); if (v.feuer) H.setFeuer(true); const md = E.setMode('day', v.m); E.render(v.c, md); ox.clearRect(0, 0, E.W, E.H); ox.drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
