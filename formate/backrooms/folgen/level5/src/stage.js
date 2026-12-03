// Staging-Engine: Spuren (Wege) für Figuren, Posen-Keys, Shot-Liste, Licht pro Shot.
import * as THREE from 'three';
import { pose } from './explorer.js';
import { posePage } from './page.js';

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
  if (isPage) posePage(obj, { walk: { ph: s.ph * 0.8, amp }, ...pk }, t);
  else pose(obj, { walk: { ph: s.ph, amp, run }, phase: obj.userData.id.charCodeAt(1), ...pk }, t);
  return s;
}

// Kamera: Shot {t0,t1,loc,p:[a,b],l:[a,b],fov,shake}
const _t = new THREE.Vector3();
export function camShot(cam, s, t, off) {
  const k = ease((t - s.t0) / (s.t1 - s.t0)) * 0.85 + ((t - s.t0) / (s.t1 - s.t0)) * 0.15;
  const pp = lerp3(s.p[0], s.p[1] || s.p[0], k), ll = lerp3(s.l[0], s.l[1] || s.l[0], k);
  cam.position.set(pp[0] + off[0], pp[1] + off[1], pp[2] + off[2]); _t.set(ll[0] + off[0], ll[1] + off[1], ll[2] + off[2]);
  if (s.shake) { const a = s.shake * Math.max(0, 1 - (t - s.t0) / (s.shakeDur || 0.4)); cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; _t.x += Math.sin(t * 47 + 2) * a * 0.6; }
  cam.lookAt(_t); if (s.roll) cam.rotation.z += s.roll;
  cam.fov = Array.isArray(s.fov) ? lerp(s.fov[0], s.fov[1], k) : (s.fov || 45); cam.updateProjectionMatrix();
}

export function checkShots(SHOTS, DUR) {
  const errs = []; let prev = SHOTS[0].t0;
  SHOTS.forEach((s, i) => { if (Math.abs(s.t0 - prev) > 1e-3) errs.push(`Lücke/Überlappung vor Shot ${i} ${s.name}`); if (s.t1 - s.t0 > 1.55 && !s.long) errs.push(`Shot ${i} ${s.name} zu lang: ${(s.t1 - s.t0).toFixed(2)}`); prev = s.t1; });
  if (Math.abs(prev - DUR) > 0.05) errs.push(`Ende ${prev} != DUR ${DUR}`);
  const avg = SHOTS.reduce((a, s) => a + s.t1 - s.t0, 0) / SHOTS.length;
  return { errs, avg, n: SHOTS.length };
}

export async function makeStage(ctx, part) {
  const mod = part === 1 ? await import('./p1.js') : await import('./p2.js');
  return mod.build(ctx);
}
