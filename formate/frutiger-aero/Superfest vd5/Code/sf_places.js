
// =====================================================================
// Orte (Meter). Kneipe x≈0 · Werkhalle x≈300 · Lager x≈340 · Ionen x≈-400 · Messe x≈700 · Außen x≈5000
// =====================================================================
const KX = 0, HX = 300, LX = 345, IX = -400, MX = 700, EX = 5000;
const woodTex = (base = '#c99a62', dark = 'rgba(120,70,30,0.35)') => { const t = canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 64) { g.fillStyle = `rgba(${150 + rnd() * 40},${100 + rnd() * 30},${50 + rnd() * 20},0.25)`; g.fillRect(0, y, w, 64); g.fillStyle = dark; g.fillRect(0, y, w, 2);
    for (let x = rnd() * 200; x < w; x += 180 + rnd() * 200) g.fillRect(x, y, 2, 64); }
  for (let i = 0; i < 900; i++) { g.strokeStyle = 'rgba(90,50,20,0.12)'; g.lineWidth = 1; const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w / 3, y + 4, 2 * w / 3, y - 4, w, y + rnd() * 3); g.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
async function bdPlane(x, y, z, w, rotY = 0, k = 1.25) { const bd = await new THREE.TextureLoader().loadAsync('./backdrop.jpg'); bd.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 438 / 701), new THREE.MeshBasicMaterial({ map: bd, color: new THREE.Color(k, k, k), fog: false })); m.position.set(x, y, z); m.rotation.y = rotY; scene.add(m); return m; }
// Wand mit Fensterband (Fenster-Loch zwischen y0..y1, Rahmen-Sprossen), Wandebene x = const, Blick nach +x (Innen)
function windowWallX(x, z0, z1, hgt, y0, y1, mat, sign = 1) {
  const len = z1 - z0, cz = (z0 + z1) / 2, th = 0.2;
  add(new THREE.Mesh(new THREE.BoxGeometry(th, y0, len), mat), scene, [x - sign * th / 2, y0 / 2, cz]);
  add(new THREE.Mesh(new THREE.BoxGeometry(th, hgt - y1, len), mat), scene, [x - sign * th / 2, (hgt + y1) / 2, cz]);
  for (let z = z0 + 0.12; z <= z1 - 0.1; z += (len - 0.24) / 4) add(new THREE.Mesh(new THREE.BoxGeometry(0.12, y1 - y0, 0.09), chrome), scene, [x - sign * 0.08, (y0 + y1) / 2, z]);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(len, y1 - y0), winGlass); gl.position.set(x - sign * 0.16, (y0 + y1) / 2, cz); gl.rotation.y = sign * Math.PI / 2; scene.add(gl);
}

// ---------- KNEIPE (Aero, 11 × 9 m, Tresen hinten bei z = -3) ----------
const BAR_Y = 1.12, BAR_Z = -3.0;
async function kneipe({ old = false, people = true } = {}) {
  const ox = KX; const R = { glasses: [] };
  const floorT = old ? woodTex('#a8784a') : canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#bfe2f2' : '#e6f5fb'; g.fillRect(i * 64, j * 64, 64, 64); }
    for (let i = 0; i < 9000; i++) { const v = 200 + rnd() * 55; g.fillStyle = `rgba(${v},${v},${v},0.12)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 2; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } });
  floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(old ? 5 : 5.5, old ? 4 : 4.5);
  add(new THREE.Mesh(new THREE.PlaneGeometry(11, 9), phys({ map: floorT, roughness: old ? 0.45 : 0.22, clearcoat: old ? 0.5 : 1, clearcoatRoughness: 0.1 })), scene, [ox, 0, 0], [-Math.PI / 2, 0, 0], null, false);
  const wallT = canvasTex(256, 256, (g, w, h) => { if (old) { g.fillStyle = '#efe2c8'; g.fillRect(0, 0, w, h); } else { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d2ecfa'); gr.addColorStop(1, '#a9d8f2'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } for (let i = 0; i < 5000; i++) { const v = rnd() * 30; g.fillStyle = `rgba(${200 - v},${200 - v},${200 - v},0.12)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }); wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(4, 1);
  const wallM = phys({ map: wallT, roughness: 0.75 });
  add(new THREE.Mesh(new THREE.PlaneGeometry(11, 3.4), wallM), scene, [ox, 1.7, -4.5], null, null, false);
  add(new THREE.Mesh(new THREE.PlaneGeometry(11, 3.4), wallM), scene, [ox, 1.7, 4.5], [0, Math.PI, 0], null, false);
  add(new THREE.Mesh(new THREE.PlaneGeometry(9, 3.4), wallM), scene, [ox + 5.5, 1.7, 0], [0, -Math.PI / 2, 0], null, false);
  windowWallX(ox - 5.5, -4.5, 4.5, 3.4, 0.9, 2.8, wallM, -1);
  add(new THREE.Mesh(new THREE.PlaneGeometry(11, 9), phys({ color: old ? '#f3ead8' : '#fbfdff', roughness: 0.85 })), scene, [ox, 3.4, 0], [Math.PI / 2, 0, 0], null, false);
  // Holz-Paneel unten (alte Kneipe) bzw. Aqua-Leiste
  if (old) add(new THREE.Mesh(new THREE.BoxGeometry(10.7, 1.1, 0.04), phys({ map: (() => { const t = woodTex('#7a5232'); t.repeat.set(4, 1); return t; })(), roughness: 0.5, clearcoat: 0.4 })), scene, [ox + 0.15, 0.55, -4.47]);
  else add(new THREE.Mesh(new THREE.BoxGeometry(11, 0.1, 0.04), aqua), scene, [ox, 1.05, -4.47]);
  await bdPlane(ox - 40, 6, 0, 80, Math.PI / 2);
  // Tresen
  const counterM = old ? phys({ map: (() => { const t = woodTex('#6e4528'); t.repeat.set(3, 1); return t; })(), roughness: 0.4, clearcoat: 0.7 }) : phys({ map: canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7fd4ff'); gr.addColorStop(0.5, '#1f8fe0'); gr.addColorStop(0.52, '#0f6fc0'); gr.addColorStop(1, '#2aa8e8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 });
  add(new THREE.Mesh(rbox(6.2, BAR_Y - 0.06, 0.62, 0.04), counterM), scene, [ox + 0.6, (BAR_Y - 0.06) / 2, BAR_Z]);
  add(new THREE.Mesh(rbox(6.5, 0.06, 0.86, 0.025), old ? phys({ color: '#5a3820', roughness: 0.25, clearcoat: 1 }) : phys({ color: '#f4fbff', roughness: 0.06, clearcoat: 1 })), scene, [ox + 0.6, BAR_Y - 0.03, BAR_Z + 0.08]);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 6.3, 12), chrome), scene, [ox + 0.6, 0.22, BAR_Z + 0.42], [0, 0, Math.PI / 2]);
  if (!old) add(new THREE.Mesh(new THREE.BoxGeometry(6.22, 0.08, 0.02), glowMat('#7ff4ff', 1.6)), scene, [ox + 0.6, 0.1, BAR_Z + 0.32], null, null, false);
  // Zapfhahn
  const tap = new THREE.Group(); tap.position.set(ox + 2.6, BAR_Y, BAR_Z - 0.12); scene.add(tap);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.42, 16), chrome), tap, [0, 0.21, 0]); add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 12), chrome), tap, [0, 0.4, 0.09], [Math.PI / 2, 0, 0]);
  add(new THREE.Mesh(capsule(0.022, 0.12), aeroGreen), tap, [0, 0.55, 0.16]);
  // Rückwand-Regal mit gestapelten Gläsern + bunten Flaschen, Spiegel
  const shelfM = old ? phys({ color: '#6e4528', roughness: 0.4, clearcoat: 0.5 }) : phys({ color: '#ffffff', roughness: 0.15, clearcoat: 1 });
  add(new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.7), phys({ color: '#dff4ff', metalness: 0.9, roughness: 0.08 })), scene, [ox + 0.6, 2.2, -4.46], null, null, false);
  const shelfYs = [1.45, 1.95, 2.45];
  shelfYs.forEach((y) => add(new THREE.Mesh(rbox(5.8, 0.05, 0.4, 0.015), shelfM), scene, [ox + 0.6, y, -4.25]));
  const gIM = new THREE.InstancedMesh(glassGeo, sfGlass, 400); gIM.renderOrder = 3; let c = 0; const M = new THREE.Matrix4();
  shelfYs.forEach((y, si) => { for (let i = 0; i < 26; i++) { const x = ox - 2.0 + i * 0.2; if (si === 1 && i > 15) continue; const stack = 1 + ((i * 7 + si) % 3);
    for (let s = 0; s < stack; s++) { M.makeTranslation(x, y + 0.028 + s * 0.031, -4.25 + ((i % 2) ? 0.06 : -0.06)); gIM.setMatrixAt(c++, M); } } });
  gIM.count = c; gIM.instanceMatrix.needsUpdate = true; gIM.castShadow = false; scene.add(gIM); R.shelfIM = gIM;
  const bottleG = new THREE.LatheGeometry([[0.0005, 0], [0.04, 0], [0.04, 0.2], [0.014, 0.26], [0.013, 0.32], [0.0005, 0.32]].map(([r, y]) => new THREE.Vector2(r, y)), 20);
  ['#3fb6ff', '#5fd13a', '#ffd23a', '#ff8a3a', '#2ae0c0', '#b07aff', '#ff5fa8'].forEach((col, i) => { const b = new THREE.Mesh(bottleG, phys({ color: col, roughness: 0.05, transparent: true, opacity: 0.75, clearcoat: 1 })); b.position.set(ox + 2.2 + i * 0.16, 1.953 + 0.025, -4.25); scene.add(b); });
  // Stehtische + Barhocker
  const tables = [[-2.6, 0.6], [-1.9, 2.5], [1.9, -0.3], [3.6, -0.4], [-3.4, 3.2]];
  tables.forEach(([x, z]) => { add(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 40), old ? counterM : phys({ color: '#ffffff', roughness: 0.1, clearcoat: 1 })), scene, [ox + x, 1.08, z]); add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.06, 12), chrome), scene, [ox + x, 0.53, z]);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.03, 24), chrome), scene, [ox + x, 0.05, z]); blob(scene, ox + x, z, 1.2, 1.2, 0, 0.5, 0.02); });
  [1.0, 1.8, 2.6, 3.3].forEach((x) => { add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 24), old ? phys({ color: '#9a2f2f', roughness: 0.4, clearcoat: 0.6 }) : aqua), scene, [ox + x, 0.78, BAR_Z + 0.75]);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.74, 10), chrome), scene, [ox + x, 0.38, BAR_Z + 0.75]); add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.025, 20), chrome), scene, [ox + x, 0.014, BAR_Z + 0.75]); });
  // Kuppel-Leuchten
  const lampM = old ? phys({ color: '#ffe2a8', roughness: 0.3, emissive: '#ffb050', emissiveIntensity: 0.8 }) : phys({ color: '#e6f8ff', roughness: 0.05, transparent: true, opacity: 0.7, emissive: '#bff4ff', emissiveIntensity: 1.2 });
  [[-2.4, -2.6], [0.6, -2.6], [3.6, -2.6], [-2.0, 1.4], [1.8, 1.8]].forEach(([x, z]) => { add(new THREE.Mesh(new THREE.SphereGeometry(0.32, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), lampM), scene, [ox + x, 2.62, z], [Math.PI, 0, 0], null, false);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.78, 6), chrome), scene, [ox + x, 3.01, z], null, null, false); });
  // Pflanzen (sichtbar auf Kübeln)
  [[4.9, 3.9], [-4.9, -3.9], [4.9, -1.2]].forEach(([x, z]) => { add(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.5, 24), white), scene, [ox + x, 0.25, z]); add(new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.02, 24), phys({ color: '#5a3a22', roughness: 0.9 })), scene, [ox + x, 0.515, z], null, null, false);
    for (let k = 0; k < 7; k++) add(new THREE.Mesh(sphere(0.22 - k * 0.012, 16), phys({ color: '#3f9a33', roughness: 0.5, clearcoat: 0.3 })), scene, [ox + x + Math.cos(k * 2.3) * 0.14, 0.75 + k * 0.1, z + Math.sin(k * 2.3) * 0.14]); });
  // Licht
  const L1 = new THREE.RectAreaLight(old ? '#ffd9a8' : '#ffffff', old ? 1.6 : 1.5, 9, 6); L1.position.set(ox, 3.3, 0); L1.lookAt(ox, 0, 0); scene.add(L1);
  const sun = sunLight([ox - 14, 9, 4], old ? '#ffc98a' : '#fff0d8', old ? 2.4 : 2.8, 9, [ox, 0, 0], 40);
  const hemi = new THREE.HemisphereLight(old ? '#ffe9c8' : '#e2f4ff', old ? '#a08060' : '#9ab4c4', old ? 0.45 : 0.45); scene.add(hemi);
  const bar = new THREE.SpotLight(old ? '#ffcf8a' : '#e8fbff', 18, 9, 0.7, 0.6, 1.5); bar.position.set(ox + 0.6, 3.2, -1.2); bar.target.position.set(ox + 0.6, 1.0, -3.2); scene.add(bar, bar.target);
  locLights(-100, 100, [L1, sun, hemi, bar]);
  bubbles(old ? 6 : 14, [ox - 4.5, ox + 4.5, 0.4, 3.0, -3.6, 3.6], 0.04, 0.12);
  // Gäste
  if (people) {
    R.guests = [drinker(0, ox - 2.85, 0.3, 0.6), drinker(2, ox - 2.25, 0.95, -2.5), drinker(4, ox - 4.2, -1.3, 1.4), drinker(5, ox + 2.3, 1.7, -2.6),
      drinker(3, ox - 1.45, 1.85, 0.6), drinker(6, ox + 3.95, -0.75, -2.4), drinker(1, ox - 2.2, BAR_Z + 1.2, Math.PI, 1.7), drinker(7, ox + 1.6, BAR_Z + 1.3, Math.PI + 0.3, 1.8)];
  }
  return R;
}

// ---------- WERKHALLE (30 × 16 m, 8 m hoch) mit Salzregen-Anlage, Förderband, Startpult ----------
const DRUM = V(HX, 1.25, 0);
async function halle({ warehouse = false } = {}) {
  const ox = HX, R = {};
  const fl = tileTex('#cfd5d6', 'rgba(110,118,120,0.55)', 128); fl.repeat.set(80 / 6, 18 / 6);
  add(new THREE.Mesh(new THREE.PlaneGeometry(80, 18), phys({ map: fl, roughness: 0.55, clearcoat: 0.4 })), scene, [ox + 26, 0, 0], [-Math.PI / 2, 0, 0], null, false);
  slab(ox - 12, ox + 64, 3.6, 3.75, 2, phys({ color: '#ffd23a', roughness: 0.5 })); slab(ox - 12, ox + 64, -3.75, -3.6, 2, phys({ color: '#ffd23a', roughness: 0.5 }));
  const wallM = phys({ color: '#eef4f7', roughness: 0.7 });
  add(new THREE.Mesh(new THREE.PlaneGeometry(80, 9), wallM), scene, [ox + 26, 4.5, -9], null, null, false);
  windowWallX(ox - 14, -9, 9, 9, 3.2, 6.6, wallM, -1);
  add(new THREE.Mesh(new THREE.PlaneGeometry(80, 9), wallM), scene, [ox + 26, 4.5, 9], [0, Math.PI, 0], null, false);
  add(new THREE.Mesh(new THREE.PlaneGeometry(18, 9), wallM), scene, [ox + 66, 4.5, 0], [0, -Math.PI / 2, 0], null, false);
  add(new THREE.Mesh(new THREE.PlaneGeometry(80, 18), phys({ color: '#f4f8fa', roughness: 0.8 })), scene, [ox + 26, 9, 0], [Math.PI / 2, 0, 0], null, false);
  for (let x = ox - 10; x < ox + 64; x += 6) { add(new THREE.Mesh(new THREE.BoxGeometry(0.35, 9, 0.35), white), scene, [x, 4.5, -8.6]); add(new THREE.Mesh(new THREE.BoxGeometry(0.35, 9, 0.35), white), scene, [x, 4.5, 8.6]);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.5, 17), white), scene, [x, 8.7, 0]); add(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 14), glowMat('#ffffff', 1.25)), scene, [x + 3, 8.97, 0], null, null, false); }
  for (let x = ox - 10; x < ox + 64; x += 12) add(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.5, 0.06), aqua), scene, [x, 2.0, -8.4]);
  await bdPlane(ox - 60, 8, 0, 110, Math.PI / 2);
  // Salzregen-Anlage: Gehäuse mit Lochplatte, Trommel mit Gläsern, Auffangwanne
  const st = new THREE.Group(); st.position.set(ox, 0, 0); scene.add(st);
  add(new THREE.Mesh(rbox(3.0, 0.7, 1.6, 0.08), phys({ color: '#f7fbff', roughness: 0.15, clearcoat: 1 })), st, [0, 2.75, 0]);
  add(new THREE.Mesh(rbox(3.04, 0.12, 1.64, 0.04), aqua), st, [0, 3.06, 0]);
  const holes = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#3a2a20'; g.fillRect(0, 0, w, h); for (let x = 12; x < w; x += 22) for (let y = 12; y < h; y += 22) { const gr = g.createRadialGradient(x, y, 0, x, y, 7); gr.addColorStop(0, '#fff2b0'); gr.addColorStop(0.4, '#ffa020'); gr.addColorStop(1, 'rgba(255,90,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } });
  add(new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.4), new THREE.MeshBasicMaterial({ map: holes, toneMapped: false, color: new THREE.Color(1.6, 1.6, 1.6) })), st, [0, 2.385, 0], [Math.PI / 2, 0, 0], null, false);
  [[-1.42, -0.72], [1.42, -0.72], [-1.42, 0.72], [1.42, 0.72]].forEach(([x, z]) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 12), chrome), st, [x, 1.2, z]));
  add(new THREE.Mesh(rbox(3.0, 0.32, 1.5, 0.06), phys({ color: '#f7fbff', roughness: 0.15, clearcoat: 1 })), st, [0, 0.16, 0]);
  add(new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.2), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff9a2a').multiplyScalar(1.4), toneMapped: false })), st, [0, 0.335, 0], [-Math.PI / 2, 0, 0], null, false);
  const glowL = new THREE.PointLight('#ff9a3a', 6, 6, 1.6); glowL.position.set(ox, 1.6, 0.4); scene.add(glowL);
  // Trommel (Achse entlang x), Gläser radial (Öffnung nach außen)
  const drum = new THREE.Group(); drum.position.copy(DRUM); scene.add(drum);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.9, 12), chrome), drum, [0, 0, 0], [0, 0, Math.PI / 2]);
  [-1.2, 1.2].forEach((x) => add(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 10, 48), chrome), drum, [x, 0, 0], [0, Math.PI / 2, 0]));
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; add(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 2.4, 8), chrome), drum, [0, Math.cos(a) * 0.42, Math.sin(a) * 0.42], [0, 0, Math.PI / 2]); }
  R.drumGlasses = [];
  for (let r = 0; r < 4; r++) for (let k = 0; k < 8; k++) { const a = (k + r * 0.5) / 8 * Math.PI * 2; const g = makeGlass(); g.position.set(-0.9 + r * 0.6, Math.cos(a) * 0.2, Math.sin(a) * 0.2); g.rotation.x = a; drum.add(g); R.drumGlasses.push(g); }
  R.drum = drum;
  // Salztropfen
  const nDrop = 420; const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb040').multiplyScalar(2.2), toneMapped: false }), nDrop);
  const dS = Array.from({ length: nDrop }, () => [(rnd() - 0.5) * 2.6, (rnd() - 0.5) * 1.2, rnd() * 3, 0.004 + rnd() * 0.004]); drops.frustumCulled = false; scene.add(drops);
  const Md = new THREE.Matrix4(); R.rain = (t, on = 1) => { drops.visible = on > 0; if (!on) return; dS.forEach(([x, z, ph, s], i) => { const range = 2.0; let y = 2.38 - ((t * 2.6 + ph) % range);
      // Tropfen hinter der Trommel verschwinden lassen, wenn sie die Gläser treffen
      const dy = y - DRUM.y, dz = z; if (dy * dy + dz * dz < 0.42 * 0.42 && Math.abs(x) < 1.2 && rnd() < 0.0) y = -5; const k = Math.min(1, on * 1.4); Md.makeScale(s * k, s * 4.5 * k, s * k); Md.setPosition(ox + x, y, z); drops.setMatrixAt(i, Md); }); drops.instanceMatrix.needsUpdate = true; };
  // Förderband (z = 4.6) mit Tunnel-Station und Gläsern
  const belt = new THREE.Group(); belt.position.set(0, 0, 5.2); scene.add(belt);
  const beltT = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#3d454c'; g.fillRect(0, 0, w, h); g.fillStyle = '#4c555d'; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 8, h); }); beltT.wrapS = THREE.RepeatWrapping; beltT.repeat.set(30, 1);
  add(new THREE.Mesh(new THREE.BoxGeometry(26, 0.12, 0.7), phys({ color: '#e8eef2', roughness: 0.3, clearcoat: 0.6 })), belt, [ox + 4, 0.84, 0]);
  const beltTop = add(new THREE.Mesh(new THREE.PlaneGeometry(26, 0.6), phys({ map: beltT, roughness: 0.6 })), belt, [ox + 4, 0.922, 0], [-Math.PI / 2, 0, 0], null, false);
  for (let x = -8; x <= 16; x += 2) { add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), chrome), belt, [ox + x, 0.39, 0.3]); add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), chrome), belt, [ox + x, 0.39, -0.3]); }
  const tun = new THREE.Group(); tun.position.set(ox + 6, 0, 0); belt.add(tun);
  add(new THREE.Mesh(rbox(2.6, 1.2, 0.08, 0.04), phys({ color: '#f7fbff', roughness: 0.15, clearcoat: 1 })), tun, [0, 1.5, 0.5]); add(new THREE.Mesh(rbox(2.6, 1.2, 0.08, 0.04), phys({ color: '#f7fbff', roughness: 0.15, clearcoat: 1 })), tun, [0, 1.5, -0.5]);
  add(new THREE.Mesh(rbox(2.6, 0.1, 1.1, 0.04), aqua), tun, [0, 2.15, 0]);
  const tunGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff9a2a').multiplyScalar(1.5), toneMapped: false });
  add(new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.9), tunGlow), tun, [0, 2.07, 0], [Math.PI / 2, 0, 0], null, false);
  const sign = signTex(['Verfestigung'], { w: 1024, h: 200, bg: '#ffffff', fg: '#1a6fc0', font: 120 }); add(new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.39), new THREE.MeshBasicMaterial({ map: sign })), tun, [0, 1.6, 0.565], null, null, false);
  const nB = 70; const bIM = new THREE.InstancedMesh(glassGeo, sfGlass, nB); bIM.renderOrder = 3; bIM.frustumCulled = false; scene.add(bIM); const Mb = new THREE.Matrix4();
  R.belt = (t, speed = 0.6) => { const off = R._bo = (R._bo0 ?? 0) + 0; let c = 0; for (let i = 0; i < nB; i++) { const x = -8.8 + ((i * 0.36 + R.beltPos(t)) % 25.2); Mb.makeTranslation(ox + x, 0.926, 5.2 + ((i % 2) ? 0.1 : -0.1)); bIM.setMatrixAt(c++, Mb); }
    bIM.instanceMatrix.needsUpdate = true; beltT.offset.x = -R.beltPos(t) / 26 * 30 / 1; };
  R.beltPos = (t) => t * 0.6; R.tunGlow = tunGlow;
  // Startpult mit großem grünem Knopf
  const desk = new THREE.Group(); desk.position.set(ox - 3.4, 0, 2.6); desk.rotation.y = 0.5; scene.add(desk);
  add(new THREE.Mesh(rbox(1.2, 1.0, 0.7, 0.06), phys({ color: '#f7fbff', roughness: 0.15, clearcoat: 1 })), desk, [0, 0.5, 0]);
  add(new THREE.Mesh(rbox(1.22, 0.06, 0.8, 0.03), aqua), desk, [0, 1.02, 0.02], [-0.25, 0, 0]);
  R.button = add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), phys({ color: '#5fd13a', roughness: 0.1, clearcoat: 1, emissive: '#2a8a10', emissiveIntensity: 0.4 })), desk, [0.15, 1.07, 0.04], [-0.25, 0, 0]);
  [-0.3, -0.12].forEach((x, i) => add(new THREE.Mesh(sphere(0.03, 12), glowMat(i ? '#ffd23a' : '#7ff4ff', 1.8)), desk, [x, 1.075, 0.0], null, null, false));
  // Prüftisch (Rüstungs-Test) mit Stahlkante
  const tt = new THREE.Group(); tt.position.set(ox + 4, 0, -2.4); scene.add(tt);
  add(new THREE.Mesh(rbox(1.6, 0.06, 0.9, 0.02), phys({ color: '#ffffff', roughness: 0.12, clearcoat: 1 })), tt, [0, 0.97, 0]);
  [[-0.72, -0.38], [0.72, -0.38], [-0.72, 0.38], [0.72, 0.38]].forEach(([x, z]) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.94, 10), chrome), tt, [x, 0.47, z]));
  add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.18), phys({ color: '#9aa6b0', metalness: 0.9, roughness: 0.25 })), tt, [0.1, 1.062, 0]);
  R.testTop = ox + 4.1;
  // Licht
  const L1 = new THREE.RectAreaLight('#ffffff', 2.4, 40, 14); L1.position.set(ox + 18, 8.9, 0); L1.lookAt(ox + 18, 0, 0); scene.add(L1);
  const sun = sunLight([ox - 30, 18, 6], '#fff0d8', 2.4, 16, [ox, 0, 0], 70); const hemi = new THREE.HemisphereLight('#f2fbff', '#b0bcc0', 0.6); scene.add(hemi);
  locLights(200, 330, [L1, sun, hemi, glowL]);
  bubbles(10, [ox - 6, ox + 10, 0.8, 5, -6, 6], 0.06, 0.16);
  if (warehouse) Object.assign(R, lager());
  return R;
}
// ---------- LAGER (x 330…360): Regale mit Kisten, Glas-Türme, 1× vs 15× ----------
function lager() {
  const ox = LX, R = {};
  const rackM = phys({ color: '#3fa0e0', roughness: 0.3, clearcoat: 0.6 }); const beamM = phys({ color: '#ff8a3a', roughness: 0.3, clearcoat: 0.6 });
  R.crates = [];
  [-6.5, 6.5].forEach((z) => { for (let i = 0; i < 4; i++) { const x = ox - 6 + i * 3.4;
    [[-1.6, -0.55], [1.6, -0.55], [-1.6, 0.55], [1.6, 0.55]].forEach(([a, b]) => add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 5.2, 0.1), rackM), scene, [x + a, 2.6, z + b]));
    [0.9, 2.2, 3.5, 4.8].forEach((y) => { add(new THREE.Mesh(new THREE.BoxGeometry(3.22, 0.1, 1.16), beamM), scene, [x, y, z]);
      for (let k = 0; k < 3; k++) R.crates.push(add(new THREE.Mesh(rbox(0.95, 0.5, 0.9, 0.04), crateMat), scene, [x - 1.05 + k * 1.05, y + 0.302, z])); }); } });
  // Glas-Türme (wachsen): Säulen ineinander gestapelter Gläser
  const nT = 48, per = 40; const tIM = new THREE.InstancedMesh(glassGeo, sfGlass, nT * per); tIM.renderOrder = 3; tIM.frustumCulled = false; scene.add(tIM);
  const towers = []; for (let i = 0; i < nT; i++) towers.push([ox - 5 + (i % 12) * 0.95, -2.6 + Math.floor(i / 12) * 1.4 + ((i % 2) * 0.3), 18 + (i * 7) % 22]);
  const Mt = new THREE.Matrix4(); R.towers = (k) => { let c = 0; towers.forEach(([x, z, n]) => { const m = Math.round(n * k); for (let s = 0; s < m; s++) { Mt.makeTranslation(x, 0.003 + s * 0.031, z); tIM.setMatrixAt(c++, Mt); } }); tIM.count = c; tIM.instanceMatrix.needsUpdate = true; };
  R.towers(1);
  // Podest 1× vs 15×
  const pd = new THREE.Group(); pd.position.set(ox + 7.5, 0, 3.1); scene.add(pd);
  add(new THREE.Mesh(rbox(1.4, 0.9, 0.8, 0.06), white), pd, [0, 0.45, 0]); add(new THREE.Mesh(rbox(1.42, 0.05, 0.82, 0.02), aqua), pd, [0, 0.925, 0]);
  const one = makeGlass(); one.position.set(-0.35, 0.953, 0); pd.add(one);
  const stack15 = []; for (let s = 0; s < 15; s++) { const g = makeGlass(); g.position.set(0.32, 0.953 + s * 0.031, 0); pd.add(g); stack15.push(g); }
  R.stack15 = stack15; R.podium = V(ox + 7.5, 0.95, 3.1);
  // Staub (im Bruch)
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 900 }, (_, i) => i % 3 === 0 ? ox - 8 + rnd() * 20 : i % 3 === 1 ? 0.3 + rnd() * 5 : -7 + rnd() * 14), 3)),
    new THREE.PointsMaterial({ color: '#ffffff', size: 0.025, transparent: true, opacity: 0.55, depthWrite: false })); scene.add(dust); R.dust = dust; dust.visible = false;
  const L2 = new THREE.RectAreaLight('#ffffff', 2.0, 24, 14); L2.position.set(ox + 2, 8.9, 0); L2.lookAt(ox + 2, 0, 0); scene.add(L2);
  const sun2 = sunLight([ox - 20, 18, 8], '#fff0d8', 2.0, 16, [ox, 0, 0], 70); const hemi2 = new THREE.HemisphereLight('#f2fbff', '#b0bcc0', 0.6); scene.add(hemi2);
  locLights(330, 400, [L2, sun2, hemi2]);
  return R;
}

// ---------- IONEN-NAHANSICHT: Querschnitt durch die Glaswand, oben Salzschmelze ----------
function ionen({ phone = false } = {}) {
  const ox = IX, R = {};
  const bg = new THREE.Mesh(new THREE.SphereGeometry(30, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `varying vec3 d; void main(){ vec3 a = vec3(0.04,0.33,0.75), b = vec3(0.55,0.88,1.0); vec3 c = mix(b, a, smoothstep(-0.3, 0.8, d.y)); gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); bg.position.set(ox, 0, 0); scene.add(bg);
  // Glas-Netz: kleine graublaue Kugeln (Silizium/Sauerstoff) mit Stäbchen
  const lat = []; for (let i = -7; i <= 7; i++) for (let j = 0; j < 6; j++) for (let k = -2; k <= 2; k++) lat.push([ox + i * 0.42 + ((j % 2) * 0.21), -j * 0.42 - 0.3, k * 0.42 + ((j % 2) * 0.21)]);
  const nIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 20, 12), phys({ color: phone ? '#cfe6f2' : '#d6eef8', roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.85 }), lat.length); const M = new THREE.Matrix4();
  lat.forEach((p, i) => { M.makeTranslation(...p); nIM.setMatrixAt(i, M); }); nIM.instanceMatrix.needsUpdate = true; scene.add(nIM);
  const rods = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 6), phys({ color: '#b8dcee', roughness: 0.2, transparent: true, opacity: 0.6 }), lat.length * 2); let rc = 0; const q = new THREE.Quaternion();
  lat.forEach(([x, y, z]) => { M.compose(V(x + 0.21, y, z), q.setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), V(1, 1, 1)); rods.setMatrixAt(rc++, M); M.compose(V(x, y - 0.21, z), new THREE.Quaternion(), V(1, 1, 1)); rods.setMatrixAt(rc++, M); });
  rods.count = rc; rods.instanceMatrix.needsUpdate = true; scene.add(rods);
  // Glasoberfläche (halbtransparente Scheibe) – Ober­kante bei y = 0
  add(new THREE.Mesh(new THREE.BoxGeometry(7.0, 2.6, 2.4), phys({ color: '#bfeaff', roughness: 0.02, transparent: true, opacity: 0.12, depthWrite: false, clearcoat: 1 })), scene, [ox, -1.32, 0], null, null, false);
  // Salzschmelze oben (glühend) – nur bei der Tasse
  const melt = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.9, 2.4), new THREE.MeshPhysicalMaterial({ color: '#ffb050', emissive: '#ff8a20', emissiveIntensity: 0.6, transparent: true, opacity: 0.1, roughness: 0.2, depthWrite: false }));
  melt.position.set(ox, 0.47, 0); scene.add(melt); melt.visible = !phone; R.melt = melt;
  const mTop = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 2.4), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb040').multiplyScalar(1.3), transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false, side: THREE.DoubleSide }));
  mTop.rotation.x = -Math.PI / 2; mTop.position.set(ox, 0.945, 0); scene.add(mTop); mTop.visible = !phone;
  // Ionen in den oberen beiden Schichten: Natrium (klein blau) → raus, Kalium (groß grün) → rein
  const slots = []; for (let i = -6; i <= 6; i++) for (let j = 0; j < 2; j++) for (let k = -2; k <= 1; k++) slots.push(V(ox + i * 0.42 + 0.21, -j * 0.42 - 0.3 + 0.21, k * 0.42 + 0.21));
  const na = new THREE.InstancedMesh(new THREE.SphereGeometry(0.125, 20, 12), phys({ color: '#2a6cff', roughness: 0.1, clearcoat: 1, emissive: '#1a50d0', emissiveIntensity: 0.45 }), slots.length);
  const ka = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 24, 14), phys({ color: '#4be03a', roughness: 0.1, clearcoat: 1, emissive: '#2a9a10', emissiveIntensity: 0.4 }), slots.length);
  na.frustumCulled = ka.frustumCulled = false; scene.add(na, ka); const seeds = slots.map(() => [rnd(), rnd() * 6.28, rnd()]);
  // out: 0..1 Natrium raus, inn: 0..1 Kalium rein, squeeze: 0..1 Drängeln
  R.slotPos = (i) => slots[i].clone();
  R.at = (t, out, inn, squeeze) => { slots.forEach((p, i) => { const [d, a, e] = seeds[i]; const o = cl(out * 1.6 - d * 0.6); const ii = cl(inn * 1.6 - e * 0.6);
      const up = o * o * 1.8; M.makeTranslation(p.x + Math.cos(a) * o * 0.4, p.y + up, p.z + Math.sin(a) * o * 0.3); if (o >= 1) M.makeScale(0, 0, 0); na.setMatrixAt(i, M);
      const s = ii < 0.02 ? 0 : 1 + squeeze * 0.12 * Math.sin(t * 14 + i); const yk = p.y + (1 - ii) * (1 - ii) * 1.9;
      M.compose(V(p.x + Math.cos(a + 1) * (1 - ii) * 0.3, yk, p.z), new THREE.Quaternion(), V(s, s * (1 - squeeze * 0.08), s)); ka.setMatrixAt(i, M); });
    na.instanceMatrix.needsUpdate = true; ka.instanceMatrix.needsUpdate = true; };
  // Druck-Pfeile (Rüstung) + leuchtende Schicht
  const shell = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.9, 2.35), new THREE.MeshBasicMaterial({ color: new THREE.Color('#7fffb0'), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  shell.position.set(ox, -0.5, 0); scene.add(shell); R.shell = shell.material;
  const L = new THREE.DirectionalLight('#ffffff', 2.2); L.position.set(ox + 3, 6, 5); L.target.position.set(ox, -1, 0); scene.add(L, L.target);
  const hemi = new THREE.HemisphereLight('#eaf8ff', '#6a8aa0', 0.9); scene.add(hemi); locLights(-1000, -100, [L, hemi]);
  return R;
}

// ---------- MESSE (Westen): graue Halle, Stand mit Glas-Wand ----------
async function messe() {
  const ox = MX, R = {};
  const carpet = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8aa0b6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 110 + rnd() * 60; g.fillStyle = `rgba(${v},${v + 15},${v + 30},0.35)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }); carpet.wrapS = carpet.wrapT = THREE.RepeatWrapping; carpet.repeat.set(12, 8);
  add(new THREE.Mesh(new THREE.PlaneGeometry(40, 26), phys({ map: carpet, roughness: 0.95 })), scene, [ox, 0, 0], [-Math.PI / 2, 0, 0], null, false);
  const wallM = phys({ color: '#e9eef2', roughness: 0.8 });
  add(new THREE.Mesh(new THREE.PlaneGeometry(40, 10), wallM), scene, [ox, 5, -13], null, null, false); add(new THREE.Mesh(new THREE.PlaneGeometry(40, 10), wallM), scene, [ox, 5, 13], [0, Math.PI, 0], null, false);
  add(new THREE.Mesh(new THREE.PlaneGeometry(26, 10), wallM), scene, [ox - 20, 5, 0], [0, Math.PI / 2, 0], null, false); add(new THREE.Mesh(new THREE.PlaneGeometry(26, 10), wallM), scene, [ox + 20, 5, 0], [0, -Math.PI / 2, 0], null, false);
  add(new THREE.Mesh(new THREE.PlaneGeometry(40, 26), phys({ color: '#f2f5f7', roughness: 0.85 })), scene, [ox, 10, 0], [Math.PI / 2, 0, 0], null, false);
  for (let x = ox - 18; x <= ox + 18; x += 4) add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 26), chrome), scene, [x, 8.5, 0]);
  for (let x = ox - 16; x <= ox + 16; x += 8) add(new THREE.Mesh(new THREE.BoxGeometry(5, 0.05, 1.2), glowMat('#ffffff', 1.2)), scene, [x, 9.95, 0], null, null, false);
  // Nachbarstände (Wände + Schilder)
  const booth = (x, z, rot, col, txt) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = rot; scene.add(b);
    add(new THREE.Mesh(new THREE.BoxGeometry(5, 2.8, 0.1), phys({ color: '#ffffff', roughness: 0.4 })), b, [0, 1.4, -1.5]); add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.8, 3), phys({ color: '#ffffff', roughness: 0.4 })), b, [-2.5, 1.4, 0]);
    add(new THREE.Mesh(new THREE.BoxGeometry(5, 0.6, 0.12), phys({ color: col, roughness: 0.3 })), b, [0, 3.1, -1.5]);
    add(new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.43), new THREE.MeshBasicMaterial({ map: signTex([txt], { w: 1024, h: 120, bg: col, fg: '#ffffff', font: 90 }) })), b, [0, 3.1, -1.405], null, null, false);
    add(new THREE.Mesh(rbox(1.6, 1.0, 0.6, 0.04), white), b, [0.6, 0.5, 0.2]); return b; };
  booth(ox - 9, -8, 0, '#5a6b7c', 'Haushaltswaren'); booth(ox + 9, -8, 0, '#6b5a7c', 'Porzellan'); booth(ox - 12, 6, Math.PI / 2, '#5a7c6b', 'Besteck'); booth(ox + 13, 6, -Math.PI / 2, '#7c6b5a', 'Kunststoff');
  // Superfest-Stand
  const st = new THREE.Group(); st.position.set(ox, 0, -3); scene.add(st);
  add(new THREE.Mesh(new THREE.BoxGeometry(6, 3, 0.12), phys({ color: '#ffffff', roughness: 0.3 })), st, [0, 1.5, -1.8]);
  add(new THREE.Mesh(new THREE.BoxGeometry(6.06, 0.7, 0.18), aqua), st, [0, 3.3, -1.8]);
  add(new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.52), new THREE.MeshBasicMaterial({ map: signTex(['superfest'], { w: 1024, h: 120, bg: '#27b9e8', fg: '#ffffff', font: 96 }) })), st, [0, 3.3, -1.685], null, null, false);
  add(new THREE.Mesh(rbox(3.2, 0.9, 0.7, 0.04), white), st, [0, 0.45, 0.2]); add(new THREE.Mesh(rbox(3.22, 0.04, 0.72, 0.015), aqua), st, [0, 0.92, 0.2]);
  // Glas-Wand auf dem Tresen: 16 × 9 Gläser, baut sich reihenweise auf
  const nx = 16, ny = 9; const wIM = new THREE.InstancedMesh(glassGeo, sfGlass, nx * ny); wIM.renderOrder = 3; wIM.frustumCulled = false; scene.add(wIM); const M = new THREE.Matrix4();
  R.wall = (k) => { let c = 0; const n = Math.round(nx * ny * k); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (c >= n) break; const flip = j % 2 === 1;
      M.makeRotationX(flip ? Math.PI : 0); M.setPosition(ox - (nx - 1) * 0.0395 + i * 0.079, 0.943 + j * 0.158 + (flip ? GH : 0), -3 + 0.2); wIM.setMatrixAt(c++, M); } wIM.count = c; wIM.instanceMatrix.needsUpdate = true; };
  R.wall(0);
  const L1 = new THREE.RectAreaLight('#f4f8ff', 2.0, 30, 20); L1.position.set(ox, 9.9, 0); L1.lookAt(ox, 0, 0); scene.add(L1);
  const sun = sunLight([ox - 10, 20, 12], '#ffffff', 1.6, 18, [ox, 0, 0], 60); const hemi = new THREE.HemisphereLight('#eef4f8', '#9aa6b0', 0.6); scene.add(hemi);
  const spot = new THREE.SpotLight('#ffffff', 24, 12, 0.5, 0.6, 1.4); spot.position.set(ox, 6, 2); spot.target.position.set(ox, 1.2, -3); scene.add(spot, spot.target);
  locLights(600, 800, [L1, sun, hemi, spot]);
  return R;
}

// ---------- AUSSEN (Lausitz): Felder, Kiefernwald, Straße, Glaswerk mit Schornstein, Baum mit Ast ----------
function aussen() {
  const ox = EX, R = {};
  farmland(2400, ox);
  lawn(ox - 120, ox + 120, -120, 120, 1, '#5fae3a');
  road(ox - 6, -400, ox - 6, 400, 8, 3);
  CLEAR.push([ox - 6, -400, ox - 6, 400]);
  // Werksgelände (Pflaster) + Hallen mit Sägezahndach
  paving(ox + 4, ox + 70, -40, 20, 4, '#d6dad6', 4);
  CLEAR.push([ox + 0, -46, ox + 74, -46], [ox, 26, ox + 74, 26], [ox + 74, -46, ox + 74, 26]);
  const hallM = phys({ color: '#f4f7f9', roughness: 0.5 }); const winB = phys({ color: '#2a8fd8', roughness: 0.05, metalness: 0.3, clearcoat: 1 });
  const hall = (x, z, w, d) => { add(new THREE.Mesh(new THREE.BoxGeometry(w, 9, d), hallM), scene, [x, 4.5, z]); add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 1.4, d + 0.04), winB), scene, [x, 6.2, z]);
    for (let k = 0; k < Math.floor(w / 6); k++) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(6, 0); sh.lineTo(6, 2.6); sh.lineTo(0, 0); const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(-3, 0, -d / 2);
      add(new THREE.Mesh(g, hallM), scene, [x - w / 2 + 3 + k * 6, 9, z]); add(new THREE.Mesh(new THREE.PlaneGeometry(d, 2.45), winB), scene, [x - w / 2 + 6 + k * 6 + 0.025, 10.25, z], [0, Math.PI / 2, 0], null, false); } };
  hall(ox + 30, -14, 36, 24); hall(ox + 58.5, -20, 18, 18);
  // Schornstein rot-weiß
  for (let i = 0; i < 8; i++) add(new THREE.Mesh(new THREE.CylinderGeometry(1.1 - i * 0.06, 1.16 - i * 0.06, 5, 24), phys({ color: i % 2 ? '#ffffff' : '#e8463a', roughness: 0.4, clearcoat: 0.4 })), scene, [ox + 54, 2.5 + i * 5, 3]);
  add(new THREE.Mesh(new THREE.BoxGeometry(18, 2.2, 0.3), white), scene, [ox + 30, 3.0, -1.85]);
  add(new THREE.Mesh(new THREE.PlaneGeometry(16, 1.6), new THREE.MeshBasicMaterial({ map: signTex(['Glaswerk Schwepnitz'], { w: 1024, h: 110, bg: '#ffffff', fg: '#1a6fc0', font: 82 }) })), scene, [ox + 30, 3.0, -1.67], null, null, false);
  // Rauch / Dampfwolken aus dem Schornstein
  const puffT = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  const puffs = []; for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, transparent: true, depthWrite: false, opacity: 0.8 })); scene.add(s); puffs.push(s); }
  ANIM.push((t) => puffs.forEach((s, i) => { const u = ((t * 0.12 + i / 10) % 1); s.position.set(ox + 54 + u * 14, 42 + u * 16, 3 - u * 4); s.scale.setScalar(4 + u * 12); s.material.opacity = 0.75 * (1 - u); }));
  // Parkplatz mit Autos
  paving(ox + 4, ox + 22, 6, 18, 5, '#c9cdc9', 3);
  ['#3fb6ff', '#ffd23a', '#f4f4f4', '#ff8a3a', '#5fd13a', '#b07aff'].forEach((c, i) => carM(ox + 6 + i * 2.8, 12, 0, c));
  // Kiefernwald ringsum + Einzelbäume
  const pl = []; for (let i = 0; i < 2600; i++) { const a = rnd() * 6.28, r = 60 + rnd() * 420; const x = ox + Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.abs(x - (ox - 6)) < 9 || (x > ox - 2 && x < ox + 80 && z > -50 && z < 30) || Math.hypot(x - (ox - 26), z - 52) < 38 || fbm(x * 0.02, z * 0.02) < 0.42) continue; pl.push([x, z, 9 + rnd() * 8]); }
  pines(pl);
  // Laubbaum mit langem Ast (Säge-Gag) auf der Wiese
  const tr = new THREE.Group(); tr.position.set(ox - 30, 0, 40); scene.add(tr); const bark = phys({ color: '#7a5232', roughness: 0.85 });
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.65, 7.2, 12), bark), tr, [0, 3.6, 0]);
  const br = add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 4.2, 10), bark), tr, [2.0, 4.6, 0], [0, 0, Math.PI / 2 - 0.12]);
  const crownM = phys({ color: '#4f9e35', roughness: 0.55, clearcoat: 0.2, sheen: 0.4, sheenColor: new THREE.Color('#d8ffb0') });
  [[0, 8.7, 0, 2.8], [-1.6, 7.9, 0.8, 2.0], [1.3, 8.4, -0.7, 2.0], [0.4, 9.9, 0.4, 1.9], [-0.8, 7.7, -1.4, 1.8]].forEach(([x, y, z, r]) => add(new THREE.Mesh(sphere(r, 28), crownM), tr, [x, y, z]));
  R.tree = tr; R.branchTip = V(ox - 30 + 3.4, 4.85, 40);
  CLEAR.push([ox - 30, 40, ox - 18, 62], [ox - 30, 40, ox - 24, 50]);
  trees(Array.from({ length: 40 }, () => [ox - 60 + rnd() * 50, 20 + rnd() * 50, 6 + rnd() * 5, rnd() < 0.3 ? 1 : 0]).filter(([x, z]) => Math.hypot(x - (ox - 30), z - 40) > 9 && Math.hypot(x - (ox - 24.8), z - 54) > 10 && Math.hypot(x - (ox - 27.5), z - 45) > 8));
  grassTufts([[ox - 30, 40], [ox - 26, 46], [ox - 8, 60], [ox + 2, 58], [ox + 10, 48], [ox + 20, 42], [ox + 4, 68], [ox + 14, 62]], { n: 6000, r: 9, h: 0.22 });
  // Hecke am Werkszaun, Büsche und Laubbäume im Vordergrund
  for (let x = ox + 2; x < ox + 74; x += 3.2) hedge(x, 27.5, 3.0, 0, 1.2);
  const camLine = (x, z) => Math.abs(x - (ox - 2 + (74 - z) * 0.45)) < 12;
  trees(Array.from({ length: 40 }, (_, i) => [ox + 2 + rnd() * 66, 32 + rnd() * 40, 4 + rnd() * 5, rnd() < 0.55 ? 1 : 0]).filter(([x, z]) => !camLine(x, z)));
  flowers(ox + 12, 52, 4, 220); flowers(ox + 26, 40, 3, 160);
  flowers(ox - 26, 46, 5, 200);
  const sun = sunLight([ox - 60, 80, 70], '#fff2dc', 3.0, 90, [ox + 10, 0, 0], 260); const hemi = new THREE.HemisphereLight('#cfeaff', '#6a8a50', 0.75); scene.add(hemi);
  locLights(4000, 7000, [sun, hemi]);
  return R;
}
