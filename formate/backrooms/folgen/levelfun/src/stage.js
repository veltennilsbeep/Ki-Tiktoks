// Staging-Engine: Spuren (Wege) für Figuren, Posen-Keys, Shot-Liste, Licht pro Shot.
import * as THREE from 'three';
import { pose } from './explorer.js';
import { posePG } from './partygoer.js';

export const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
export const lerp = (a, b, k) => a + (b - a) * k;
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const angLerp = (a, b, k) => { let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * k; };

// keys: [[t, x, z, {y, ry, ease}]] – Position interpoliert; Blickrichtung aus Bewegung, sonst ry
export function makeTrack(keys, { stride = 1.35 } = {}) {
  const N = 2000, t0 = keys[0][0], t1 = keys[keys.length - 1][0];
  const at = t => {
    if (t <= keys[0][0]) return { x: keys[0][1], z: keys[0][2], y: keys[0][3]?.y ?? 0, k: 0 };
    for (let i = 0; i < keys.length - 1; i++) { const a = keys[i], b = keys[i + 1]; if (t <= b[0]) { const u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]); const e = (b[3]?.lin ? u : ease(u)); return { x: lerp(a[1], b[1], e), z: lerp(a[2], b[2], e), y: lerp(a[3]?.y ?? 0, b[3]?.y ?? 0, e), k: i }; } }
    const l = keys[keys.length - 1]; return { x: l[1], z: l[2], y: l[3]?.y ?? 0, k: keys.length - 1 };
  };
  // Distanz integrieren -> Schrittphase; Geschwindigkeit
  const dt = Math.max(1 / 120, (t1 - t0) / N); const samples = []; let dist = 0, prev = at(t0 - dt);
  for (let t = t0 - dt; t <= t1 + 1; t += dt) { const p = at(t); const d = Math.hypot(p.x - prev.x, p.z - prev.z); dist += d; samples.push([t, dist, d / dt, Math.atan2(p.x - prev.x, p.z - prev.z)]); prev = p; }
  const sample = t => { const i = Math.min(samples.length - 1, Math.max(0, Math.round((t - (t0 - dt)) / dt))); return samples[i]; };
  return t => {
    const p = at(t); const [, d, v, hd] = sample(t);
    // explizite Blickrichtung aus Key (ry) hat Vorrang, wenn langsam
    let ry = null; for (let i = keys.length - 1; i >= 0; i--) if (keys[i][0] <= t && keys[i][3]?.ry !== undefined) { ry = keys[i][3].ry; const nx = keys[i + 1]; if (nx && nx[3]?.ry !== undefined) { const u = ease((t - keys[i][0]) / (nx[0] - keys[i][0])); ry = angLerp(keys[i][3].ry, nx[3].ry, u); } break; }
    const moving = v > 0.15;
    const heading = moving && !(keys[p.k]?.[3]?.keepRy) ? hd : (ry ?? hd);
    return { x: p.x, y: p.y, z: p.z, v, ph: d / stride * Math.PI, heading, moving };
  };
}

// Posen-Keys: [[t, {param: wert}]] – lineare Interpolation pro Parameter (fehlende = 0)
export function makePoseKeys(keys) {
  return t => {
    const out = {}; const params = new Set(); keys.forEach(k => Object.keys(k[1]).forEach(p => params.add(p)));
    for (const p of params) {
      let a = null, b = null; for (const k of keys) { if (k[0] <= t) a = k; else { b = k; break; } }
      const va = a ? (a[1][p] ?? 0) : (b[1][p] ?? 0), vb = b ? (b[1][p] ?? 0) : va;
      if (!a) out[p] = vb; else if (!b) out[p] = va; else out[p] = lerp(va, vb, ease((t - a[0]) / (b[0] - a[0])));
    }
    return out;
  };
}

const smoothHeading = new Map();
export function placeActor(obj, track, poseKeys, t, off, isPage = false) {
  const s = track(t); obj.position.set(s.x + off[0], s.y + off[1], s.z + off[2]);
  const pk = poseKeys ? poseKeys(t) : {};
  obj.rotation.y = (pk.ry !== undefined && !s.moving) ? pk.ry : s.heading + (pk.dry || 0);
  const amp = Math.min(1, s.v / 1.1), run = Math.max(0, Math.min(1, (s.v - 2.2) / 1.5));
  if (isPage) posePG(obj, { walk: { ph: s.ph * 0.85, amp, run }, phase: (obj.id % 7), ...pk }, t);
  else pose(obj, { walk: { ph: s.ph, amp, run }, phase: obj.userData.id.charCodeAt(1), ...pk }, t);
  return s;
}

// Kamera: Shot {t0,t1,loc,p:[a,b],l:[a,b],fov,shake}
const _t = new THREE.Vector3();
export function camShot(cam, s, t, off) {
  const k = ease((t - s.t0) / (s.t1 - s.t0)) * 0.85 + ((t - s.t0) / (s.t1 - s.t0)) * 0.15;
  let pp, ll; if (s.fn) { const r = s.fn(k, t); pp = r.p; ll = r.l; if (r.fov) s = { ...s, fov: r.fov }; } else { pp = lerp3(s.p[0], s.p[1] || s.p[0], k); ll = lerp3(s.l[0], s.l[1] || s.l[0], k); }
  cam.position.set(pp[0] + off[0], pp[1] + off[1], pp[2] + off[2]); _t.set(ll[0] + off[0], ll[1] + off[1], ll[2] + off[2]);
  if (s.shake && t >= (s.shakeAt ?? s.t0)) { const a = s.shake * Math.max(0, 1 - (t - (s.shakeAt ?? s.t0)) / (s.shakeDur || 0.4)); cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; _t.x += Math.sin(t * 47 + 2) * a * 0.6; }
  cam.lookAt(_t); if (s.roll) cam.rotation.z += s.roll;
  cam.fov = Array.isArray(s.fov) ? lerp(s.fov[0], s.fov[1], k) : (s.fov || 45); cam.updateProjectionMatrix();
  return ll;
}

export function checkShots(SHOTS, DUR) {
  const errs = []; let prev = SHOTS[0].t0;
  SHOTS.forEach((s, i) => { if (Math.abs(s.t0 - prev) > 1e-3) errs.push(`Lücke/Überlappung vor Shot ${i} ${s.name}`); if (s.t1 - s.t0 > 1.55 && !s.long) errs.push(`Shot ${i} ${s.name} zu lang: ${(s.t1 - s.t0).toFixed(2)}`); prev = s.t1; });
  if (Math.abs(prev - DUR) > 0.05) errs.push(`Ende ${prev} != DUR ${DUR}`);
  const avg = SHOTS.reduce((a, s) => a + s.t1 - s.t0, 0) / SHOTS.length;
  return { errs, avg, n: SHOTS.length };
}

// Licht pro Shot (cinematisch): Lichtinseln unter wenigen Lampen, seitliches warmes Führungslicht mit Schatten,
// kühles Kantenlicht von hinten, kaum Grundhelligkeit, farbiger Dunst. o.mood 0 = Party, 1 = Bedrohung.
const _v = new THREE.Vector3();
const WARM = new THREE.Color(0xffd6c4), PINK = new THREE.Color(0xff8fb8), RED = new THREE.Color(0xff5a5a), COOL = new THREE.Color(0x7fd0ff);
export function shotLights(ctx, loc, tgtLocal, o = {}) {
  const { L, OFF, pool, key, rim, hemi, camera, scene } = ctx; const off = OFF[loc]; const lamps = L[loc].userData.lamps;
  const k = o.k ?? 1, mood = o.mood ?? 0;
  const tgt = new THREE.Vector3(...tgtLocal);
  const lampCol = new THREE.Color(o.col ?? 0xfff0f2).lerp(PINK, 0.25 + 0.35 * mood);
  const sorted = lamps.map(p => [p, _v.set(...p).distanceTo(tgt)]).sort((a, b) => a[1] - b[1]);
  const pk = [1.0, 0.5, 0.16, 0.06, 0, 0];
  pool.forEach((l, i) => { const e = sorted[i]; if (!e) { l.intensity = 0; return; } l.position.set(e[0][0] + off[0], e[0][1] + off[1], e[0][2] + off[2]); l.color.copy(lampCol); l.intensity = (o.lamp ?? 7) * (1 - 0.45 * mood) * k * pk[i] * (o.lampK?.[i] ?? 1); l.distance = 5; l.decay = 2; });
  // Führungslicht: 50° seitlich der Blickachse, hoch, warm
  const tw = new THREE.Vector3(tgt.x + off[0], tgt.y + off[1], tgt.z + off[2]);
  const view = new THREE.Vector3().subVectors(tw, camera.position).setY(0); const dist = Math.max(0.5, view.length()); view.normalize();
  const side = new THREE.Vector3(-view.z, 0, view.x).multiplyScalar(o.keySide ?? 1);
  key.position.copy(tw).addScaledVector(view, -1.6).addScaledVector(side, 2.2).add(new THREE.Vector3(0, 2.0, 0));
  key.target.position.copy(tw); key.color.copy(WARM).lerp(RED, 0.35 * mood); key.angle = 0.42; key.penumbra = 0.75;
  key.intensity = (o.key ?? 18) * k; key.distance = 14; key.decay = 1.6;
  // Kantenlicht: kühl, von hinten oben
  rim.position.copy(tw).addScaledVector(view, 2.6).addScaledVector(side, -1.0).add(new THREE.Vector3(0, 1.9, 0)); rim.target.position.copy(tw);
  rim.color.copy(COOL); rim.intensity = (o.rim ?? 12) * k; rim.angle = 0.5; rim.penumbra = 0.7; rim.distance = 10;
  hemi.color.copy(lampCol); hemi.groundColor.setHex(0x1a0c22); hemi.intensity = (o.hemi ?? 0.07) * k;
  scene.environmentIntensity = (0.1 - 0.04 * mood) * Math.max(0.2, k);
  scene.fog.color.setHex(mood > 0.5 ? 0x0c0408 : 0x140a12); scene.fog.density = o.fog ?? (0.06 + 0.025 * mood);
}
