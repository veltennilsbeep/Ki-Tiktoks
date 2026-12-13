// Tag-Nacht-Übergang fürs lange Video (16:9): Mamas Haus von der anderen Straßenseite, Sonne wandert, Dämmerung, Mond + Sterne, Morgen.
// ?v=zyklus (4 s: Tag → Nacht → Tag) oder ?v=abend (3 s: Tag → Abend). Beschriftung „TAG n“ kommt im Schnitt (ffmpeg drawtext).
import * as THREE from 'three';
import { createEngine, MODES } from './engine.js';
import { buildKueche, KX } from './kueche.js';
import { M, sphere } from './tex.js';
const E = await createEngine(); const { W, H } = E; const V = (x, y, z) => new THREE.Vector3(x, y, z);
const out = document.createElement('canvas'); out.id = 'out'; out.width = W; out.height = H; document.body.prepend(out); const ox = out.getContext('2d');
const KU = buildKueche(E);
// Fenster leuchten nachts: warme Flächen vor den Fenstern der Häuser
const glow = new THREE.MeshStandardMaterial({ color: 0x302010, emissive: 0xffc070, emissiveIntensity: 0 });
KU.root.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === 0x8ab0c8) { o.material = glow; } });
// Sonne + Mond (eigene Kugeln, Engine-Mond aus)
E.scene.traverse(o => { if (o.isMesh && o.geometry?.parameters?.radius === 26) o.visible = false; });
const sun = new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff2b0, fog: false })); E.scene.add(sun);
const halo = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffe080, transparent: true, opacity: 0.25, fog: false, depthWrite: false })); sun.add(halo);
const moon = new THREE.Mesh(new THREE.SphereGeometry(22, 24, 16), new THREE.MeshBasicMaterial({ color: 0xf4f0e0, fog: false })); E.scene.add(moon);
const lerpC = (a, b, f) => new THREE.Color(a).lerp(new THREE.Color(b), f).getHex();
function mix(a, b, f) { const n = (x, y) => x + (y - x) * f, c = (x, y) => lerpC(x, y, f); return { ...(f < 0.5 ? a : b), skyTop: c(a.skyTop, b.skyTop), skyHor: c(a.skyHor, b.skyHor), fog: c(a.fog, b.fog), fogD: n(a.fogD, b.fogD), key: [c(a.key[0], b.key[0]), n(a.key[1], b.key[1]), a.key[2]], hemi: [c(a.hemi[0], b.hemi[0]), c(a.hemi[1], b.hemi[1]), n(a.hemi[2], b.hemi[2])], fill: n(a.fill, b.fill), rim: [c(a.rim[0], b.rim[0]), n(a.rim[1], b.rim[1])], env: n(a.env, b.env), vig: n(a.vig, b.vig), bloom: n(a.bloom, b.bloom), exp: n(a.exp, b.exp), sat: n(a.sat, b.sat), con: n(a.con, b.con), stars: (a.stars && f < 0.7) || (b.stars && f > 0.3), clouds: f < 0.5 ? a.clouds : b.clouds }; }
const DAY = { ...MODES.day, clouds: true, stars: false }, DUSK = { ...MODES.dusk, clouds: true, stars: false }, NIGHT = { ...MODES.night, stars: true, clouds: false, exp: 0.8, key: [0x9ab0ff, 0.5, [0.5, 0.8, -0.4]], hemi: [0x5a6ab8, 0x1a1a30, 0.45], fill: 0.1, env: 0.15, bloom: 0.35 }, DAWN = { ...MODES.dawn, stars: false };
const V_ = window.TNV || 'zyklus';
const DUR = V_ === 'zyklus' ? 4.0 : 3.0, FPS = 30;
const C = { pos: V(KX + 3.0, 1.5, 12.2), target: V(KX + 2.2, 10.5, 2.4) };
const ease = x => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
function state(t) { const u = t / DUR;
  if (V_ === 'abend') { const f = ease(u); return { m: mix(DAY, DUSK, Math.min(1, f * 1.3)), sunA: 0.45 + 0.5 * f, moonA: -1, glowI: Math.max(0, f - 0.6) * 2.5 }; }
  // zyklus: 0–0.3 Tag→Abend, 0.3–0.45 Abend→Nacht, 0.45–0.7 Nacht, 0.7–0.85 Nacht→Morgen, 0.85–1 Morgen→Tag
  let m, glowI = 0; if (u < 0.3) m = mix(DAY, DUSK, ease(u / 0.3)); else if (u < 0.45) m = mix(DUSK, NIGHT, ease((u - 0.3) / 0.15)); else if (u < 0.7) m = NIGHT; else if (u < 0.85) m = mix(NIGHT, DAWN, ease((u - 0.7) / 0.15)); else m = mix(DAWN, DAY, ease((u - 0.85) / 0.15));
  if (u > 0.3 && u < 0.85) glowI = Math.min(1, (u - 0.3) / 0.1, (0.85 - u) / 0.1) * 1.1;
  const sunA = u < 0.42 ? 0.5 + u / 0.38 * 0.55 : u > 0.75 ? -0.1 + (u - 0.75) / 0.25 * 0.6 : -1; const moonA = u > 0.38 && u < 0.85 ? (u - 0.38) / 0.47 : -1;
  return { m, sunA, moonA, glowI }; }
function arc(a, R = 260, top = 200) { const x = -R + 2 * R * a; const y = 440 + top * Math.sin(Math.PI * Math.min(1, Math.max(0, a))); return V(KX + 2 + x, y, -250); }
window.renderFrame = (fr) => { const t = fr / FPS; const s = state(t);
  sun.visible = s.sunA >= 0 && s.sunA <= 1; if (sun.visible) sun.position.copy(arc(s.sunA));
  moon.visible = s.moonA >= 0; if (moon.visible) moon.position.copy(arc(s.moonA));
  glow.emissiveIntensity = s.glowI; const m = E.setMode('day', s.m);
  if (sun.visible) { const d = sun.position.clone().sub(C.target).normalize(); m._dir = [d.x, Math.max(0.15, d.y), d.z]; } else if (moon.visible) { const d = moon.position.clone().sub(C.target).normalize(); m._dir = [d.x, Math.max(0.2, d.y), d.z]; }
  E.render({ pos: C.pos, target: C.target, fov: 64, shadow: 30 }, m); ox.drawImage(E.renderer.domElement, 0, 0); };
window.FRAMES = Math.round(DUR * FPS); window.VIEWS = [0, 0.25, 0.4, 0.55, 0.8, 0.97].map((f, i) => ({ name: 'v' + i, t: f * DUR })); window.renderView = async q => window.renderFrame(Math.round(window.VIEWS[q].t * FPS)); window.ready = true;
