// Tag-Nacht-Übergang fürs lange Video (16:9), Nils 13.12.: Mamas Haus mit Vorgarten, Kamera gerade / leicht von oben, schnell (1,8 s):
// Tag → Abend → Nacht (Mond, Sterne, Fenster leuchten) → Morgen → Tag in einem Zug. „TAG n“ + Ansage kommen im Schnitt dazu.
// window.TNV = 'zyklus' (1,8 s) oder 'abend' (1,4 s: Tag → Abendrot, für „Das Date“ / „Die Frage“).
import * as THREE from 'three';
import { createEngine, MODES } from './engine.js';
import { buildHaus, HSX } from './haus.js';
const E = await createEngine(); const { W, H } = E; const V = (x, y, z) => new THREE.Vector3(x, y, z);
const out = document.createElement('canvas'); out.id = 'out'; out.width = W; out.height = H; document.body.prepend(out); const ox = out.getContext('2d');
const HS = buildHaus(E);
E.scene.traverse(o => { if (o.isMesh && o.geometry?.parameters?.radius === 26) o.visible = false; });   // Engine-Mond aus, eigener Mond
const sun = new THREE.Mesh(new THREE.SphereGeometry(6, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff2b0, fog: false })); E.scene.add(sun);
const halo = new THREE.Mesh(new THREE.SphereGeometry(12, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffe080, transparent: true, opacity: 0.25, fog: false, depthWrite: false })); sun.add(halo);
const moon = new THREE.Mesh(new THREE.SphereGeometry(5, 24, 16), new THREE.MeshBasicMaterial({ color: 0xf4f0e0, fog: false })); E.scene.add(moon);
const lerpC = (a, b, f) => new THREE.Color(a).lerp(new THREE.Color(b), f).getHex();
function mix(a, b, f) { const n = (x, y) => x + (y - x) * f, c = (x, y) => lerpC(x, y, f); return { ...(f < 0.5 ? a : b), skyTop: c(a.skyTop, b.skyTop), skyHor: c(a.skyHor, b.skyHor), fog: c(a.fog, b.fog), fogD: n(a.fogD, b.fogD), key: [c(a.key[0], b.key[0]), n(a.key[1], b.key[1]), a.key[2]], hemi: [c(a.hemi[0], b.hemi[0]), c(a.hemi[1], b.hemi[1]), n(a.hemi[2], b.hemi[2])], fill: n(a.fill, b.fill), rim: [c(a.rim[0], b.rim[0]), n(a.rim[1], b.rim[1])], env: n(a.env, b.env), vig: n(a.vig, b.vig), bloom: n(a.bloom, b.bloom), exp: n(a.exp, b.exp), sat: n(a.sat, b.sat), con: n(a.con, b.con), stars: (a.stars && f < 0.7) || (b.stars && f > 0.3), clouds: f < 0.5 ? a.clouds : b.clouds }; }
const DAY = { ...MODES.day, fogD: 0.004, clouds: true, stars: false, bloom: 0.12 }, DUSK = { ...MODES.dusk, fogD: 0.004, clouds: true, stars: false }, NIGHT = { ...MODES.night, fogD: 0.006, stars: true, clouds: false, exp: 0.85, key: [0x9ab0ff, 0.55, [0.5, 0.8, -0.4]], hemi: [0x5a6ab8, 0x1a1a30, 0.5], fill: 0.12, env: 0.15, bloom: 0.4 }, DAWN = { ...MODES.dawn, fogD: 0.004, stars: false };
const V_ = window.TNV || 'zyklus';
const DUR = V_ === 'zyklus' ? 2.0 : 1.4, FPS = 120;   // Nils 13.12.: 120 Bilder/s rendern, im Schnitt zu 30 fps mit Bewegungsunschärfe gemittelt
const CX = HSX - 1.2; const C = { pos: V(CX + 0.6, 5.2, 19.5), target: V(CX, 4.3, 0) };
const sm = x => x * x * (3 - 2 * x);
function state(t) { const u = t / DUR;
  if (V_ === 'abend') { const f = sm(Math.min(1, u * 1.15)); return { m: mix(DAY, DUSK, f), sunA: 0.55 + 0.4 * f, moonA: -1, glowI: Math.max(0, f - 0.5) * 2.0 }; }
  // 0–0,22 Tag→Abend, 0,22–0,36 Abend→Nacht, 0,36–0,58 Nacht, 0,58–0,74 Nacht→Morgen, 0,74–1 Morgen→Tag
  // Nils 13.12.: Start mit Sonne oben, 0–0,2 Tag→Abend, 0,2–0,32 Abend→Nacht, 0,32–0,55 Nacht, 0,55–0,72 Nacht→Morgen, 0,72–0,86 Morgen→Tag, ab 0,86 Sonne wieder oben und stehen bleiben
  let m; if (u < 0.2) m = mix(DAY, DUSK, sm(u / 0.2)); else if (u < 0.32) m = mix(DUSK, NIGHT, sm((u - 0.2) / 0.12)); else if (u < 0.55) m = NIGHT; else if (u < 0.72) m = mix(NIGHT, DAWN, sm((u - 0.55) / 0.17)); else if (u < 0.86) m = mix(DAWN, DAY, sm((u - 0.72) / 0.14)); else m = DAY;
  const glowI = u > 0.18 && u < 0.74 ? Math.min(1, (u - 0.18) / 0.08, (0.74 - u) / 0.08) * 1.6 : 0;
  const sunA = u < 0.3 ? 0.5 + u / 0.3 * 0.55 : u > 0.6 ? Math.min(0.5, -0.05 + sm(Math.min(1, (u - 0.6) / 0.26)) * 0.55) : -1; const moonA = u > 0.24 && u < 0.7 ? (u - 0.24) / 0.46 : -1;
  return { m, sunA, moonA, glowI }; }
function arc(a) { const x = -95 + 190 * a; const y = 14 + 34 * Math.sin(Math.PI * Math.min(1, Math.max(0, a))); return V(CX + x, y, -170); }
window.renderFrame = (fr) => { const t = fr / FPS; const s = state(t);
  sun.visible = s.sunA >= 0 && s.sunA <= 1; if (sun.visible) sun.position.copy(arc(s.sunA));
  moon.visible = s.moonA >= 0; if (moon.visible) moon.position.copy(arc(s.moonA));
  HS.A.glows.forEach(g => g.emissiveIntensity = s.glowI); HS.A.lamps.forEach(g => g.emissiveIntensity = 0.1 + s.glowI * 1.5); const m = E.setMode('day', s.m);
  const src = sun.visible ? sun : moon.visible ? moon : null; if (src) { const d = src.position.clone().sub(C.target).normalize(); m._dir = [d.x, Math.max(0.25, d.y), Math.max(0.2, d.z + 0.6)]; }
  E.render({ pos: C.pos, target: C.target, fov: 40, shadow: 22, shadowCenter: V(CX, 0, 2) }, m); ox.drawImage(E.renderer.domElement, 0, 0); };
window.FRAMES = Math.round(DUR * FPS); window.VIEWS = [0, 0.18, 0.3, 0.45, 0.66, 0.98].map((f, i) => ({ name: 'v' + i, t: f * DUR })); window.renderView = async q => window.renderFrame(Math.round(window.VIEWS[q].t * FPS)); window.ready = true;
