// =====================================================================
const desat = GREY ? 0.78 : 0;
const renderFeeds = (t) => { for (const f of RTS) { if (!f.on(t)) continue; f.hide.forEach((m) => (m.visible = false)); renderer.setRenderTarget(f.rt); renderer.render(scene, f.cam); renderer.setRenderTarget(null); f.hide.forEach((m) => (m.visible = true)); } };
// ---------- Flacker-Prüfung: koplanare / fast koplanare Flächen verschiedener Meshes ----------
window.__audit = (tolD = 0.012) => {
  scene.updateMatrixWorld(true); const buckets = new Map(); let mid = 0; const info = [];
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  scene.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o === skyG || skyG.children.includes(o)) return;
    const g = o.geometry; if (!g || !g.attributes.position) return; const pos = g.attributes.position; const idx = g.index ? g.index.array : null;
    const n = idx ? idx.length : pos.count; if (n > 60000) return; const id = mid++;
    const mats = Array.isArray(o.material) ? o.material : [o.material]; const m0 = mats[0];
    const wp = new THREE.Vector3(); o.getWorldPosition(wp);
    info[id] = { name: (m0.color ? '#' + m0.color.getHexString() : m0.type) + (m0.map ? '+tex' : ''), geo: g.type, at: wp.toArray().map((v) => +v.toFixed(2)), side: m0.side, off: m0.polygonOffset ? m0.polygonOffsetFactor : 0, transp: !!m0.transparent };
    for (let i = 0; i < n; i += 3) {
      const ia = idx ? idx[i] : i, ib = idx ? idx[i + 1] : i + 1, ic = idx ? idx[i + 2] : i + 2;
      A.fromBufferAttribute(pos, ia).applyMatrix4(o.matrixWorld); B.fromBufferAttribute(pos, ib).applyMatrix4(o.matrixWorld); C.fromBufferAttribute(pos, ic).applyMatrix4(o.matrixWorld);
      e1.subVectors(B, A); e2.subVectors(C, A); N.crossVectors(e1, e2); const area = N.length() / 2; if (area < 2e-4) continue; N.normalize();
      // Normale vereinheitlichen (Vorzeichen), damit Rücken an Rücken auch gefunden wird
      let sgn = 1; if (N.x < -1e-6 || (Math.abs(N.x) < 1e-6 && (N.y < -1e-6 || (Math.abs(N.y) < 1e-6 && N.z < 0)))) { sgn = -1; N.negate(); }
      const d = N.dot(A); const nk = [N.x, N.y, N.z].map((v) => Math.round(v * 50)).join(',');
      // Ebenen-Achsen für 2D-Box
      const u = Math.abs(N.y) < 0.9 ? new THREE.Vector3(0, 1, 0).cross(N).normalize() : new THREE.Vector3(1, 0, 0).cross(N).normalize(); const v = N.clone().cross(u);
      const us = [A.dot(u), B.dot(u), C.dot(u)], vs = [A.dot(v), B.dot(v), C.dot(v)];
      const key = nk + '|' + Math.round(d / tolD);
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push({ id, d, sgn, box: [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)] });
    }
  });
  const hits = new Map();
  for (const [key, list] of buckets) {
    const [nk, di] = key.split('|'); const nb = [list, buckets.get(nk + '|' + (+di + 1)) || []];
    for (const a of list) for (const L of nb) for (const b of L) {
      if (a.id >= b.id && L === list) continue; if (a.id === b.id) continue; if (Math.abs(a.d - b.d) > tolD) continue;
      const ox = Math.min(a.box[1], b.box[1]) - Math.max(a.box[0], b.box[0]), oy = Math.min(a.box[3], b.box[3]) - Math.max(a.box[2], b.box[2]);
      if (ox <= 0.005 || oy <= 0.005) continue;
      const k2 = Math.min(a.id, b.id) + '-' + Math.max(a.id, b.id); const h = hits.get(k2) || { a: info[a.id], b: info[b.id], gap: 1e9, area: 0, same: a.sgn === b.sgn };
      h.gap = Math.min(h.gap, Math.abs(a.d - b.d)); h.area = Math.max(h.area, ox * oy); hits.set(k2, h);
    }
  }
  return [...hits.values()].filter((h) => h.area > 0.002 && (h.same || h.a.side !== 0 || h.b.side !== 0)).sort((x, y) => y.area - x.area).slice(0, 400).map((h) => `${h.same ? 'gleich' : 'gegen'} gap=${h.gap.toFixed(4)} A=${h.area.toFixed(3)} | ${h.a.name} ${h.a.geo} ${JSON.stringify(h.a.at)} off${h.a.off} <> ${h.b.name} ${h.b.geo} ${JSON.stringify(h.b.at)} off${h.b.off}`);
};
const composer = makeComposer(renderer, scene, camera, Object.assign({ desat, ...(GREY ? { cool: [-0.01, 0.0, 0.035], warm: [0.0, 0.005, 0.02], contrast: 1.05 } : {}) }, composerOpts));
const camAt = CAMS ? cutter2(CAMS, SEG.start) : null;
window.__renderAt = (t) => { ANIM.forEach((f) => f(t)); const ci = camAt ? camAt(t) : 0; extra.forEach((f) => f(t)); skyG.position.set(camera.position.x, 0, camera.position.z); skyG.scale.setScalar(camera.far * 0.85 / 1000); if (LABELS) LABELS(t, ci); renderFeeds(t); composer.render(); if (window.__updateSubs) window.__updateSubs(t); };
const q = new URLSearchParams(location.search);
await new Promise((r) => setTimeout(r, 1500));
const t0 = q.has('t') ? Number(q.get('t')) : SEG.start + 0.75;
window.__renderAt(t0);
if (!VIDEO && window.__updateSubs) window.__updateSubs(t0);
window.__dbg = { scene, camera, THREE }; window.__done = true;
