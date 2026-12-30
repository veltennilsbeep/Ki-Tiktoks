// Prüfseite „Michael hebt sich ab“ (Nils 30.12.): vorher/nachher-Vergleich. node scripts/still.mjs abhebtest.html out/ab 540 960
// Nachher = Tiefenunschärfe (Hintergrund weich), Randlicht von hinten, Comic-Stinklinien mit dunkler Kontur, gelb-olive Stinkwolke, Dreckflecken, größere Fliegen.
import * as THREE from 'three';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { createEngine } from './engine.js';
import { buildHuette, HL } from './huette.js';
import { makeMichael } from './figuren.js';
import { onSkull } from './haare.js';
const E = await createEngine(); const H = buildHuette(E);
const out = document.createElement('canvas'); out.id = 'out'; out.width = E.W; out.height = E.H; document.body.prepend(out); const ox = out.getContext('2d');
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const A = makeMichael(), B = makeMichael(); E.scene.add(A, B);
// ---------- Aufwertung für B ----------
function aufwerten(d) { const U = d.userData;
  // Stinklinien: kräftiges Gelbgrün + dunkle Kontur (liest sich auf jedem Hintergrund)
  U.fx.userData.stink.forEach(m => { m.material = new THREE.MeshBasicMaterial({ color: 0xc6ff3a, transparent: true, opacity: 0.95, depthWrite: false }); m.scale.setScalar(1.5);
    const o = new THREE.Mesh(m.geometry.clone(), new THREE.MeshBasicMaterial({ color: 0x24320a, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.BackSide })); o.scale.set(1.0, 1.0, 1.0); o.renderOrder = -1;
    const pts = m.geometry.parameters.path.points; o.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.017, 6, false); m.add(o); m.userData.o = o; });
  // Stinkwolke: gelb-oliv, deutlich dichter
  U.stinkWolke.children.forEach(p => { p.material.color.set(0xd8d050); p.material.emissive.set(0x6a6a10); p.material.emissiveIntensity = 0.5; });
  const set = U.setStink; U.setStink = k => { set(k); U.stinkWolke.children.forEach(p => p.material.opacity = 0.2 * k); };
  // Fliegen größer
  U.fx.userData.flies.forEach(f => f.scale.setScalar(1.7));
  // Dreck: Flecken auf Stirn, Wange, Nase, Armen; Matsch an der Hose
  const dtex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 26; i++) { const r = 8 + Math.random() * 22, px = 64 + (Math.random() - 0.5) * 60, py = 64 + (Math.random() - 0.5) * 60; const g = x.createRadialGradient(px, py, 1, px, py, r); g.addColorStop(0, 'rgba(48,38,28,0.55)'); g.addColorStop(1, 'rgba(48,38,28,0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); } for (let i = 0; i < 400; i++) { x.fillStyle = 'rgba(30,24,16,0.5)'; const a = Math.random() * 7, rr = Math.random() * 50; x.fillRect(64 + Math.cos(a) * rr, 64 + Math.sin(a) * rr, 2, 2); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const dm = new THREE.MeshStandardMaterial({ map: dtex, color: 0xffffff, transparent: true, opacity: 1, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  for (const [th, el, r] of [[0.42, 0.12, 0.03], [-0.5, 0.18, 0.034], [0.15, 0.5, 0.024], [0.6, 0.35, 0.022], [-0.3, 0.45, 0.02], [-0.7, -0.05, 0.026]]) { const p = onSkull(th, el, 0.016); const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.6, r * 2.6), dm); m.position.copy(p); m.lookAt(p.clone().add(p.clone().sub(V(0, 0.16, 0)))); m.scale.y = 0.75; U.head.add(m); }
  for (const g of [...U.elbows, ...U.arms]) for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03 + i * 0.006, 10, 8), dm); m.scale.set(1, 1.6, 0.35); m.position.set((i - 1) * 0.02, -0.08 - i * 0.07, 0.035); g.add(m); }
  for (const g of U.legs) for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshStandardMaterial({ color: 0x4a3218, roughness: 1, transparent: true, opacity: 0.7, depthWrite: false })); m.scale.set(1.2, 0.8, 0.4); m.position.set((i % 2 - 0.5) * 0.06, -0.45 - i * 0.08, 0.075); g.add(m); }
}
aufwerten(B);
const spot = new THREE.SpotLight(0xffe2c0, 0, 7, 0.42, 0.7, 1.4); E.scene.add(spot, spot.target);
const kalk = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#e6dccb'; x.fillRect(0, 0, 512, 256); for (let i = 0; i < 12; i++) { x.fillStyle = 'rgba(120,100,70,0.18)'; x.fillRect(0, i * 22, 512, 2); } for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '90,70,40' : '255,250,240'},0.06)`; x.fillRect(Math.random() * 512, Math.random() * 256, 3, 2); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const wand = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 2.6), new THREE.MeshStandardMaterial({ map: kalk, roughness: 0.95 })); wand.position.set(0, H.FY + 1.3, -6.12); wand.receiveShadow = true; E.scene.add(wand); wand.visible = false;
const dof = new BokehPass(E.scene, E.cam, { focus: 2.0, aperture: 0.0, maxblur: 0.0 }); E.composer.insertPass(dof, 1);
const C = (p, t, fov = 36, shadow = 4) => ({ pos: V(...p), target: V(...t), fov, shadow });
const shots = [
  ['hof_nah', [-0.6, 0, 4.4], 0.1, C([-0.35, 1.62, 6.3], [-0.6, 1.5, 4.4], 36), HL.TAG],
  ['hof_ganz', [0, 0, 5.2], 0.2, C([1.3, 1.4, 8.0], [0, 1.2, 5.2], 42, 6), HL.TAG],
  ['abend_nah', [0, 0, 5.2], 0.2, C([-0.25, 1.6, 7.0], [0, 1.45, 5.2], 36), HL.ABEND],
  ['huette_innen', [0.2, H.FY, -3.8], -0.25, C([0.05, H.FY + 1.55, -1.75], [0.2, H.FY + 1.4, -3.8], 38), { ...HL.INNEN, exp: 1.08 }],
];
window.VIEWS = []; shots.forEach(s => { window.VIEWS.push({ name: s[0] + '_vorher' }, { name: s[0] + '_nachher' }); });
window.renderView = async (q) => { const [n, p, ry, c, mode] = shots[q >> 1]; const nach = q & 1; const d = nach ? B : A; A.visible = !nach; B.visible = !!nach;
  d.position.set(...p); d.rotation.set(0, ry, 0); d.userData.setFace('neutral'); d.userData.setStink(1); d.userData.update(1.3); d.updateMatrixWorld(true);
  if (nach) d.userData.fx.userData.stink.forEach(m => { if (m.userData.o) m.userData.o.material.opacity = Math.min(0.9, m.material.opacity * 1.1); });
  if (q >> 1 === 3) H.setInnen(true); else H.setInnen(false);
  let m = { ...mode };
  if (nach) { const dist = c.pos.distanceTo(d.localToWorld(V(0, 1.3, 0))); dof.enabled = true; dof.uniforms.focus.value = dist; dof.uniforms.aperture.value = 0.02; dof.uniforms.maxblur.value = 0.022;
    const tgt = d.localToWorld(V(0, 1.25, 0)); spot.target.position.copy(tgt); spot.position.copy(c.pos).add(V(-1.2, 1.0, 0.3)); spot.intensity = 14; m.hemi = [m.hemi[0], m.hemi[1], m.hemi[2] * 0.8]; wand.visible = (q >> 1) === 3;
    const toCam = c.pos.clone().sub(c.target).normalize(); m.rim = [0xfff2e0, 4.0]; m.rimDir = [-toCam.x + 0.3, 0.6, -toCam.z]; m.vig = (m.vig ?? 0.2) + 0.12; }
  else { dof.enabled = false; spot.intensity = 0; wand.visible = false; }
  const mm = E.setMode('day', m); E.render(c, mm); ox.clearRect(0, 0, E.W, E.H); ox.drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
