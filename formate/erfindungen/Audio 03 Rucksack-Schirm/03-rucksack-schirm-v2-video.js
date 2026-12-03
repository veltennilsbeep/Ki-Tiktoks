window.STYLE='S3';
// Erfindungen bauen #03 – Der Rucksack-Schirm
// Shotlist synchron zum VO (Jan – Social Media Creator, eleven_v4, 81,04 s, Wortzeiten aus Scribe).
const { THREE, scene, RoundedBoxGeometry, lamp, sun, front, camera, renderer, canvasTex } = window.dbg;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = x => Math.min(1, Math.max(0, x)), seg = (t, a, b) => cl((t - a) / (b - a));
const eIO = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eOut = x => 1 - Math.pow(1 - x, 3), eIn = x => x * x * x;
const L = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const lerp = (a, b, u) => a + (b - a) * u;
const WY = window.WORK_Y;
window.DURATION = 81.6;
const phys = o => new THREE.MeshPhysicalMaterial(o);
const std = (c, r = 0.6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const mk = (g, m, parent, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; (parent || scene).add(o); return o; };
const steel = phys({ color: '#c8ccd2', metalness: 1, roughness: 0.25 }), darkSteel = phys({ color: '#4a4e55', metalness: 1, roughness: 0.4 });
const blackM = std('#151517', 0.55);
let sd = 7; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
const E = (rx = 0, ry = 0, rz = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'));
const qFromTo = (a, b) => new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize());
// Zylinder zwischen zwei Punkten (für Rippen, Schnüre, Kabel)
const UNITCYL = new THREE.CylinderGeometry(1, 1, 1, 8);
function rod(mat, r, parent) { const o = mk(UNITCYL, mat, parent); o.userData.r = r; return o; }
function setRod(o, a, b) { const d = b.clone().sub(a); const l = Math.max(1e-5, d.length()); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.copy(qFromTo(V(0, 1, 0), d)); o.scale.set(o.userData.r, l, o.userData.r); }

// ================================================================ REGENSCHIRM
// Lokal: Stock entlang +y, Ursprung = untere Stockkante (Griff hängt darunter), Nabe bei y = HUB, Spitze bei 0.86
const UR = 0.42, NR = 8, SUB = 6, MS = 14, HUB = 0.80;
const canopyTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#1d3a78'; g.fillRect(0, 0, w, h); for (let k = 0; k < 4000; k++) { const q = rnd(); g.fillStyle = `rgba(${20 + q * 30},${45 + q * 30},${100 + q * 40},0.35)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } g.strokeStyle = 'rgba(10,20,50,0.35)'; g.lineWidth = 1; for (let y = 0; y < h; y += 3) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.fillStyle = '#e9c74a'; g.fillRect(0, h - 18, w, 10); }, [1, 1]);
const canopyMat = phys({ map: canopyTex, roughness: 0.6, sheen: 0.15, sheenColor: new THREE.Color('#6d8fd8'), side: THREE.DoubleSide });
const capMat = phys({ map: canopyTex, roughness: 0.6, sheen: 0.15, sheenColor: new THREE.Color('#6d8fd8'), side: THREE.DoubleSide });
// Rippenwinkel θ (von +y gemessen) entlang der Rippe; Zustand: open 0..1, inv 0..1
function ribTheta(st, f) {
  const closed = [Math.PI - 0.05, 0], open = [1.38, 0.85], inv = [0.55, -0.25];
  let a = lerp(closed[0], open[0], st.open), c = lerp(closed[1], open[1], st.open);
  a = lerp(a, inv[0], st.inv); c = lerp(c, inv[1], st.inv);
  return a + c * f;
}
// Punkt auf dem Dach: φ = Winkel um den Stock, s = Länge entlang der Rippe (0..UR)
function canopyPoint(st, phi, s, out) {
  const n = 10, ds = s / n; let r = 0, y = 0;
  for (let k = 0; k < n; k++) { const th = ribTheta(st, (k + 0.5) * ds / UR); r += Math.sin(th) * ds; y += Math.cos(th) * ds; }
  const u = ((phi / (2 * Math.PI / NR)) % 1 + 1) % 1, f = s / UR;
  const bul = Math.sin(Math.PI * u);
  // offen: Stoff hängt zwischen den Rippen leicht durch; zu: Falten stehen nach außen
  const sag = lerp(0.018 + 0.03 * f * f * 0, 0, 0);
  const rr = r * (1 - 0.06 * bul * f * st.open * (1 - st.inv)) + (1 - st.open) * 0.012 * bul * f + st.inv * 0.03 * bul * f;
  let yy = y - 0.02 * bul * f * st.open * (1 - st.inv) + 0.0 * sag;
  if (st.flap) yy += st.flap * Math.sin(st.time * 31 + phi * 3 + f * 7) * f;
  out.set(Math.cos(phi) * rr, HUB + yy, Math.sin(phi) * rr); return out;
}
function makeCanopyGeo(s0, s1) {
  const NU = NR * SUB, g = new THREE.BufferGeometry();
  const pos = new Float32Array((NU + 1) * (MS + 1) * 3), uv = new Float32Array((NU + 1) * (MS + 1) * 2), idx = [];
  for (let j = 0; j <= MS; j++) for (let i = 0; i <= NU; i++) { const k = j * (NU + 1) + i; uv[k * 2] = i / NU * NR; uv[k * 2 + 1] = 1 - (s0 + (s1 - s0) * j / MS) / UR; }
  for (let j = 0; j < MS; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  g.userData = { s0, s1, NU }; return g;
}
const _p = V();
function updateCanopyGeo(g, st, lift = 0) {
  const { s0, s1, NU } = g.userData, p = g.attributes.position;
  for (let j = 0; j <= MS; j++) { const s = s0 + (s1 - s0) * j / MS; for (let i = 0; i <= NU; i++) { canopyPoint(st, i / NU * Math.PI * 2, s, _p); p.setXYZ(j * (NU + 1) + i, _p.x, _p.y + lift, _p.z); } }
  p.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
}
function buildUmbrella() {
  const U = new THREE.Group(); scene.add(U);
  const shaftMat = phys({ color: '#2b2d31', metalness: 0.8, roughness: 0.35 });
  const shaft = mk(new THREE.CylinderGeometry(0.0055, 0.0055, 0.86, 14), shaftMat, U, 0, 0.43, 0);
  const ferrule = mk(new THREE.CylinderGeometry(0.004, 0.0075, 0.06, 14), steel, U, 0, 0.83, 0);
  const tipCap = mk(new THREE.SphereGeometry(0.005, 10, 8), steel, U, 0, 0.862, 0);
  const crown = mk(new THREE.CylinderGeometry(0.012, 0.012, 0.022, 16), blackM, U, 0, HUB + 0.005, 0);
  const runner = mk(new THREE.CylinderGeometry(0.011, 0.011, 0.045, 16), blackM, U, 0, 0.5, 0);
  // Griff (Holz, J-Form)
  const handle = new THREE.Group(); U.add(handle);
  const woodM = phys({ color: '#7a4a24', roughness: 0.35, clearcoat: 0.6 });
  mk(new THREE.CylinderGeometry(0.014, 0.012, 0.12, 16), woodM, handle, 0, -0.06, 0);
  const hook = mk(new THREE.TorusGeometry(0.045, 0.014, 12, 24, Math.PI), woodM, handle, 0.045, -0.12, 0); hook.rotation.z = Math.PI;
  mk(new THREE.CylinderGeometry(0.0062, 0.0062, 0.006, 14), steel, U, 0, 0.003, 0); // Ring an der Schnittkante
  const geoFull = makeCanopyGeo(0.012, UR), geoVent = makeCanopyGeo(0.12, UR), geoCap = makeCanopyGeo(0.012, 0.165);
  const can = mk(geoFull, canopyMat, U); can.castShadow = true;
  const cap = mk(geoCap, capMat, U); cap.visible = false;
  const slit = mk(new THREE.TorusGeometry(1, 0.004, 6, 64), new THREE.MeshBasicMaterial({ color: '#05080f' }), U); slit.rotation.x = Math.PI / 2; slit.visible = false;
  const ribs = [], strs = [], tips = [], ties = [];
  const ribM = phys({ color: '#1a1b1e', metalness: 0.7, roughness: 0.4 });
  for (let i = 0; i < NR; i++) { ribs.push([rod(ribM, 0.0018, U), rod(ribM, 0.0018, U), rod(ribM, 0.0018, U)]); strs.push(rod(ribM, 0.0015, U)); tips.push(mk(new THREE.SphereGeometry(0.0045, 8, 6), blackM, U)); const tie = new THREE.Group(); U.add(tie); mk(new THREE.BoxGeometry(0.008, 0.006, 0.012), blackM, tie); const tail = mk(new THREE.BoxGeometry(0.003, 0.0015, 0.03), blackM, tie, 0, 0.003, 0.018); tie.userData.tail = tail; tie.visible = false; ties.push(tie); }
  const ribPt = (st, i, f) => canopyPoint(st, i / NR * Math.PI * 2, f * UR, V());
  const api = {
    U, handle, runner, can, cap, slit, ties, shaft,
    st: { open: 0, inv: 0, flap: 0, time: 0 }, vent: false, capOn: 0, slitProg: 0, tieN: 0, tailCut: 0,
    update(st) {
      Object.assign(this.st, st); const s = this.st;
      can.geometry = this.vent ? geoVent : geoFull; updateCanopyGeo(can.geometry, s);
      cap.visible = this.capOn > 0; if (cap.visible) { const cs = { ...s, flap: s.flap * 0.4 }; updateCanopyGeo(geoCap, cs, 0.028 * this.capOn + (1 - this.capOn) * 0.25); }
      slit.visible = this.slitProg > 0 && !this.vent; if (slit.visible) { const p = canopyPoint(s, 0, 0.12, V()); slit.position.y = p.y + 0.002; slit.geometry.dispose(); slit.geometry = new THREE.TorusGeometry(Math.hypot(p.x, p.z), 0.0035, 6, 64, Math.max(0.01, this.slitProg * Math.PI * 2)); }
      // Läufer: zu tief, offen oben
      const ry = lerp(0.36, HUB - 0.21, s.open) + s.inv * 0.03; runner.position.y = ry;
      for (let i = 0; i < NR; i++) {
        const a = ribPt(s, i, 0.03), b = ribPt(s, i, 0.4), c = ribPt(s, i, 0.75), d = ribPt(s, i, 1.0);
        // Rippen liegen knapp unter dem Stoff
        for (const q of [a, b, c, d]) q.y -= 0.004;
        setRod(ribs[i][0], a, b); setRod(ribs[i][1], b, c); setRod(ribs[i][2], c, d); tips[i].position.copy(d);
        setRod(strs[i], V(0, ry + 0.01, 0), ribPt(s, i, 0.42).add(V(0, -0.006, 0)));
        const tie = ties[i]; tie.visible = i < this.tieN; if (tie.visible) { const p = canopyPoint(s, i / NR * Math.PI * 2, 0.15, V()); tie.position.copy(p).add(V(0, 0.03 * this.capOn + 0.002, 0)); tie.rotation.set(0, -i / NR * Math.PI * 2 + Math.PI / 2, 0); tie.userData.tail.visible = i >= this.tailCut; }
      }
    }
  };
  return api;
}
const UM = buildUmbrella();

// ================================================================ STYROPOR-KOPF + BASECAP
const HEADP = V(0.12, WY, 0.36);
const headRoot = new THREE.Group(); headRoot.position.copy(HEADP); scene.add(headRoot);
const styro = phys({ color: '#f4f3ee', roughness: 0.9, sheen: 0.3 });
mk(new THREE.CylinderGeometry(0.065, 0.07, 0.02, 32), styro, headRoot, 0, 0.01, 0);
const headPivot = new THREE.Group(); headPivot.position.set(0, 0.02, 0); headRoot.add(headPivot);
mk(new THREE.CylinderGeometry(0.036, 0.045, 0.09, 24), styro, headPivot, 0, 0.045, 0);
const skull = mk(new THREE.SphereGeometry(0.1, 40, 30), styro, headPivot, 0, 0.2, 0); skull.scale.set(0.82, 1.12, 0.95);
mk(new THREE.SphereGeometry(0.022, 16, 12), styro, headPivot, 0, 0.185, 0.093).scale.set(0.7, 1.2, 0.9); // Nase
for (const x of [-0.03, 0.03]) mk(new THREE.SphereGeometry(0.018, 14, 10), styro, headPivot, x, 0.215, 0.078).scale.set(1.2, 0.5, 0.5); // Augenbögen
const capRed = phys({ color: '#d42a24', roughness: 0.75, sheen: 0.5 });
const capG = new THREE.Group(); capG.position.set(0, 0.245, 0); headPivot.add(capG);
mk(new THREE.SphereGeometry(0.088, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), capRed, capG).scale.set(1, 0.95, 1.08);
const brim = mk(new THREE.CylinderGeometry(0.085, 0.085, 0.005, 32, 1, false, -Math.PI / 2 - 0.9, 1.8), capRed, capG, 0, 0.004, 0.05); brim.scale.set(1, 1, 1.15);
mk(new THREE.SphereGeometry(0.009, 10, 8), capRed, capG, 0, 0.084, 0);
const CAPTOP_LOCAL = 0.245 + 0.084; // über headPivot
// Klebeband-Streifen (silber) – liegen über dem Griff auf der Kappe
const tapeM = phys({ color: '#b8bcc2', roughness: 0.45, metalness: 0.5 });
const tapes = []; for (let i = 0; i < 3; i++) { const t = mk(new THREE.BoxGeometry(0.11, 0.0015, 0.028), tapeM, capG, 0, 0.088, -0.02 + i * 0.022); t.rotation.y = (i - 1) * 0.5; t.visible = false; tapes.push(t); }
const tapeRoll = new THREE.Group(); scene.add(tapeRoll); { const r = mk(new THREE.TorusGeometry(0.035, 0.014, 12, 28), tapeM, tapeRoll); r.scale.set(1, 1, 1.8); mk(new THREE.CylinderGeometry(0.027, 0.027, 0.045, 24, 1, true), std('#a88c62', 0.9), tapeRoll).rotation.x = Math.PI / 2; } tapeRoll.position.set(-0.22, WY + 0.05, 0.5); tapeRoll.rotation.x = Math.PI / 2;

// ================================================================ RUCKSACK
const BP = new THREE.Group(); scene.add(BP);
const bpGrey = phys({ color: '#4f565f', roughness: 0.8, sheen: 0.4, sheenColor: new THREE.Color('#8a939e') });
const bpOr = phys({ color: '#e8701a', roughness: 0.7, sheen: 0.3 });
mk(new RoundedBoxGeometry(0.30, 0.44, 0.17, 5, 0.06), bpGrey, BP, 0, 0.22, 0);
mk(new RoundedBoxGeometry(0.24, 0.2, 0.045, 4, 0.03), bpOr, BP, 0, 0.14, 0.085);
mk(new RoundedBoxGeometry(0.2, 0.012, 0.01, 2, 0.004), blackM, BP, 0, 0.245, 0.106); // Reißverschluss Fronttasche
mk(new THREE.TorusGeometry(0.135, 0.004, 6, 40, Math.PI), blackM, BP, 0, 0.28, 0.0865).scale.set(1, 1.05, 1); // RV Hauptfach
mk(new THREE.BoxGeometry(0.012, 0.03, 0.006), steel, BP, 0.1, 0.38, 0.087).rotation.z = 0.3;
{ const h = mk(new THREE.TorusGeometry(0.03, 0.007, 8, 20, Math.PI), blackM, BP, 0, 0.44, -0.04); h.rotation.y = Math.PI / 2; }
for (const x of [-0.08, 0.08]) { const s = mk(new RoundedBoxGeometry(0.05, 0.36, 0.02, 2, 0.008), blackM, BP, x, 0.24, -0.1); s.rotation.x = 0.06; }
mk(new THREE.BoxGeometry(0.2, 0.006, 0.006), new THREE.MeshBasicMaterial({ color: '#0a0a0c' }), BP, 0, 0.432, -0.07); // Schlitz Laptopfach
const sidePocket = mk(new RoundedBoxGeometry(0.03, 0.15, 0.12, 2, 0.01), phys({ color: '#2a2e34', roughness: 0.9 }), BP, 0.158, 0.1, 0);
mk(new THREE.CircleGeometry(0.03, 24), new THREE.MeshStandardMaterial({ color: '#f4f4f4', roughness: 0.6 }), BP, 0.07, 0.17, 0.1085); // Logo
// Nässe-Flecken (dunkel, wachsen)
const wetTex = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(0.5, '#bbb'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const wetM = new THREE.MeshStandardMaterial({ color: '#1e2226', alphaMap: wetTex, roughness: 0.35, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
const wetSpots = []; for (let i = 0; i < 18; i++) { const front = i < 12; const s = mk(new THREE.CircleGeometry(0.012 + rnd() * 0.02, 18), wetM, BP); if (front) { s.position.set(-0.12 + rnd() * 0.24, 0.06 + rnd() * 0.34, 0.109 + (rnd() > 0.5 ? 0 : -0.023)); if (s.position.y > 0.24 || Math.abs(s.position.x) > 0.115) s.position.z = 0.087; } else { s.position.set(0.152, 0.06 + rnd() * 0.32, -0.06 + rnd() * 0.12); s.rotation.y = Math.PI / 2; if (s.position.y < 0.18) s.position.x = 0.175; } s.castShadow = false; s.userData.k = rnd(); wetSpots.push(s); }
// Holzleiste mit Rohrschellen (Ursprung = unteres Ende, Länge +y, Vorderseite +z)
const LEISTE = new THREE.Group(); scene.add(LEISTE);
const pine = new THREE.MeshStandardMaterial({ map: canvasTex(64, 512, (g, w, h) => { g.fillStyle = '#e0bb84'; g.fillRect(0, 0, w, h); for (let k = 0; k < 30; k++) { g.strokeStyle = `rgba(150,100,50,${0.15 + rnd() * 0.2})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); const x = rnd() * w; g.moveTo(x, 0); g.bezierCurveTo(x + rnd() * 10 - 5, h * 0.3, x + rnd() * 10 - 5, h * 0.6, x + rnd() * 6 - 3, h); g.stroke(); } }), roughness: 0.75 });
mk(new THREE.BoxGeometry(0.045, 0.5, 0.015), pine, LEISTE, 0, 0.25, 0);
const CLAMP_Y = [0.38, 0.48];
function makeClamp() { const c = new THREE.Group(); const ring = mk(new THREE.TorusGeometry(0.0095, 0.0028, 8, 24, Math.PI * 1.35), steel, c, 0, 0, 0.0195); ring.rotation.set(Math.PI / 2, 0, -Math.PI * 0.175 + Math.PI); for (const x of [-0.019, 0.019]) { mk(new THREE.BoxGeometry(0.016, 0.012, 0.0025), steel, c, x, 0, 0.009); mk(new THREE.CylinderGeometry(0.0035, 0.0035, 0.002, 10), steel, c, x, 0, 0.0112).rotation.x = Math.PI / 2; } const knob = mk(new THREE.CylinderGeometry(0.004, 0.004, 0.012, 8), steel, c, 0.016, 0, 0.026); knob.rotation.z = Math.PI / 2; return c; }
const clamps = CLAMP_Y.map(y => { const c = makeClamp(); LEISTE.add(c); c.position.set(0, y, 0.0075); return c; });
const SHAFT_Z = 0.0075 + 0.0195; // Stockmitte vor der Leiste
// Kugelgelenk + Stummel (in den Schellen), Windfahne (am Schirm)
const JOINT = new THREE.Group(); LEISTE.add(JOINT); JOINT.position.set(0, 0, SHAFT_Z);
mk(new THREE.CylinderGeometry(0.0055, 0.0055, 0.15, 12), darkSteel, JOINT, 0, 0.43, 0);
mk(new THREE.CylinderGeometry(0.013, 0.01, 0.03, 18), blackM, JOINT, 0, 0.515, 0);
const ball = mk(new THREE.SphereGeometry(0.012, 20, 14), phys({ color: '#e6e9ee', metalness: 1, roughness: 0.12 }), JOINT, 0, 0.535, 0);
mk(new THREE.CylinderGeometry(0.004, 0.004, 0.016, 10), steel, JOINT, 0.018, 0.515, 0).rotation.z = Math.PI / 2;
mk(new THREE.CylinderGeometry(0.007, 0.007, 0.006, 12), phys({ color: '#d42020', roughness: 0.4 }), JOINT, 0.027, 0.515, 0).rotation.z = Math.PI / 2;
const PIVOT_Y = 0.535; // auf der Leiste
const VANE = new THREE.Group(); UM.U.add(VANE);
{ const vm = phys({ color: '#ff7a00', roughness: 0.45, clearcoat: 0.3, side: THREE.DoubleSide }); const a = rod(darkSteel, 0.0025, VANE); setRod(a, V(0, -0.005, 0), V(0, -0.005, 0.1)); const b = rod(darkSteel, 0.0025, VANE); setRod(b, V(0, -0.005, 0.1), V(0, -0.15, 0.1)); const pl = mk(new RoundedBoxGeometry(0.085, 0.1, 0.003, 2, 0.001), vm, VANE, 0, -0.105, 0.1); VANE.userData.plate = pl; mk(new THREE.SphereGeometry(0.0045, 10, 8), blackM, VANE, 0, -0.005, 0.1); }
VANE.visible = false;
// Regensensor, Motor, Schnur, Powerbank, Kabel
const SENSOR = new THREE.Group(); scene.add(SENSOR);
{ mk(new RoundedBoxGeometry(0.036, 0.014, 0.03, 2, 0.004), blackM, SENSOR, 0, 0.007, 0); mk(new THREE.BoxGeometry(0.024, 0.002, 0.018), phys({ color: '#9fc6ff', roughness: 0.05, metalness: 0.2, transmission: 0.3, transparent: true, opacity: 0.85 }), SENSOR, 0, 0.0145, 0); const led = mk(new THREE.SphereGeometry(0.0022, 8, 6), new THREE.MeshStandardMaterial({ color: '#300', emissive: '#ff2020', emissiveIntensity: 0 }), SENSOR, 0.013, 0.012, 0.012); SENSOR.userData.led = led; mk(new THREE.BoxGeometry(0.03, 0.001, 0.026), std('#e8e8e0', 0.9), SENSOR, 0, 0.0002, 0); }
const MOTOR = new THREE.Group(); UM.U.add(MOTOR); MOTOR.position.set(0, 0.07, 0);
{ mk(new RoundedBoxGeometry(0.03, 0.045, 0.034, 2, 0.006), phys({ color: '#f2b705', roughness: 0.4 }), MOTOR, 0.024, 0, 0); mk(new THREE.CylinderGeometry(0.009, 0.009, 0.012, 16), blackM, MOTOR, 0.024, 0.03, 0); const sp = mk(new THREE.CylinderGeometry(0.006, 0.006, 0.008, 14), phys({ color: '#d02020', roughness: 0.5 }), MOTOR, 0.024, 0.04, 0); MOTOR.userData.spool = sp; for (const y of [-0.012, 0.012]) mk(new THREE.TorusGeometry(0.0075, 0.002, 6, 16), darkSteel, MOTOR, 0, y, 0).rotation.x = Math.PI / 2; }
MOTOR.visible = false;
const stringM = std('#f0ece0', 0.9); const strg = rod(stringM, 0.0009, UM.U); strg.visible = false;
const sensCable = rod(blackM, 0.0013, UM.U); sensCable.visible = false;
const PBANK = new THREE.Group(); scene.add(PBANK);
{ mk(new RoundedBoxGeometry(0.068, 0.11, 0.022, 2, 0.006), phys({ color: '#f2f2f2', roughness: 0.35, clearcoat: 0.5 }), PBANK); for (let i = 0; i < 4; i++) { const l = mk(new THREE.SphereGeometry(0.0018, 8, 6), new THREE.MeshStandardMaterial({ color: '#033', emissive: '#22d3ff', emissiveIntensity: 0 }), PBANK, -0.012 + i * 0.008, 0.035, 0.0115); l.userData.led = 1; } }
let pCable = null; const pCableM = blackM;
function setCable(pts) { if (pCable) { pCable.geometry.dispose(); } else { pCable = mk(new THREE.BufferGeometry(), pCableM, scene); } pCable.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.0018, 6); pCable.visible = true; }

// ================================================================ WERKZEUGE (Achse +y, Ursprung = Spitze)
const tools = {};
{ const g = new THREE.Group(); scene.add(g); // Puksäge
  const blade = mk(new THREE.BoxGeometry(0.0008, 0.2, 0.032), steel, g, 0, 0.1, 0.016);
  const back = mk(new THREE.BoxGeometry(0.0035, 0.2, 0.006), phys({ color: '#d8a020', metalness: 0.8, roughness: 0.3 }), g, 0, 0.1, 0.034);
  const teeth = mk(new THREE.BoxGeometry(0.0012, 0.2, 0.003), darkSteel, g, 0, 0.1, 0.0);
  mk(new RoundedBoxGeometry(0.022, 0.1, 0.034, 3, 0.008), phys({ color: '#1f6fd0', roughness: 0.4 }), g, 0, 0.245, 0.03);
  tools.saw = g; }
{ const g = new THREE.Group(); scene.add(g); // Schraubendreher
  mk(new THREE.CylinderGeometry(0.0022, 0.0022, 0.1, 10), steel, g, 0, 0.05, 0);
  mk(new THREE.CylinderGeometry(0.013, 0.011, 0.1, 18), phys({ color: '#e02424', roughness: 0.35, clearcoat: 0.6 }), g, 0, 0.15, 0);
  tools.screw = g; }
{ const g = new THREE.Group(); scene.add(g); // Cuttermesser
  const bl = new THREE.Shape(); bl.moveTo(0, 0); bl.lineTo(0.009, 0.012); bl.lineTo(0.009, 0.03); bl.lineTo(-0.002, 0.03); bl.lineTo(-0.002, 0.008); bl.lineTo(0, 0);
  mk(new THREE.ExtrudeGeometry(bl, { depth: 0.0008, bevelEnabled: false }), phys({ color: '#d9dde2', metalness: 1, roughness: 0.2 }), g, -0.0035, 0, -0.0004);
  mk(new RoundedBoxGeometry(0.02, 0.13, 0.012, 3, 0.004), phys({ color: '#f5c400', roughness: 0.35, clearcoat: 0.5 }), g, 0.002, 0.09, 0);
  mk(new THREE.BoxGeometry(0.012, 0.02, 0.003), blackM, g, 0.002, 0.07, 0.0065);
  tools.cutter = g; }
const SAW_HANG = { p: V(0.46, 1.36, -0.262), ax: V(0, 1, 0) }, SCREW_HANG = { p: V(0.13, 1.40, -0.265), ax: V(0, 1, 0) }, CUT_HANG = { p: V(0.26, 1.42, -0.268), ax: V(0, 1, 0) };
for (const [x, y] of [[0.46, 1.62], [0.13, 1.56], [0.262, 1.56]]) { const hk = mk(new THREE.TorusGeometry(0.012, 0.002, 6, 16, Math.PI), steel, scene, x, y, -0.27 + 0.012); hk.rotation.y = Math.PI / 2; }
// Sprühflasche (Ursprung Boden, Düse zeigt +z lokal)
const SPRAY = new THREE.Group(); scene.add(SPRAY);
{ mk(new THREE.CylinderGeometry(0.032, 0.034, 0.16, 24), phys({ color: '#dff1ff', roughness: 0.1, transmission: 0.6, transparent: true, opacity: 0.6, thickness: 0.01 }), SPRAY, 0, 0.08, 0); mk(new THREE.CylinderGeometry(0.03, 0.032, 0.11, 24), phys({ color: '#7cc4ff', roughness: 0.1, transparent: true, opacity: 0.55 }), SPRAY, 0, 0.056, 0); mk(new THREE.CylinderGeometry(0.018, 0.026, 0.03, 20), phys({ color: '#1fae5a', roughness: 0.4 }), SPRAY, 0, 0.175, 0); const head = mk(new RoundedBoxGeometry(0.03, 0.035, 0.07, 2, 0.008), phys({ color: '#1fae5a', roughness: 0.4 }), SPRAY, 0, 0.205, 0.015); const nz = mk(new THREE.CylinderGeometry(0.006, 0.006, 0.012, 10), blackM, SPRAY, 0, 0.21, 0.054); nz.rotation.x = Math.PI / 2; const trig = mk(new RoundedBoxGeometry(0.012, 0.045, 0.01, 2, 0.003), phys({ color: '#1fae5a', roughness: 0.4 }), SPRAY, 0, 0.175, 0.04); SPRAY.userData.trig = trig; }
SPRAY.visible = false;
// Standventilator (steht rechts vor der Werkbank auf dem Boden)
const FAN = new THREE.Group(); scene.add(FAN);
const FANHEAD = new THREE.Group(); const fanBlades = new THREE.Group();
{ const w = phys({ color: '#f2f2f0', roughness: 0.35, clearcoat: 0.4 }); mk(new THREE.CylinderGeometry(0.16, 0.18, 0.03, 32), w, FAN, 0, 0.015, 0); mk(new THREE.CylinderGeometry(0.014, 0.016, 1.55, 14), w, FAN, 0, 0.8, 0); FAN.add(FANHEAD); FANHEAD.position.set(0, 1.62, 0);
  mk(new RoundedBoxGeometry(0.1, 0.1, 0.12, 3, 0.03), w, FANHEAD, 0, 0, -0.05); const btn = mk(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 14), phys({ color: '#2a7be8', roughness: 0.4 }), FANHEAD, 0, 0.055, -0.07); FAN.userData.btn = btn;
  const cage = phys({ color: '#e8e8e8', metalness: 0.6, roughness: 0.35 });
  for (const z of [0.03, 0.12]) { mk(new THREE.TorusGeometry(0.2, 0.004, 6, 48), cage, FANHEAD, 0, 0, z); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const sp = rod(cage, 0.0016, FANHEAD); setRod(sp, V(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.12), V(0, 0, 0.14)); const sp2 = rod(cage, 0.0016, FANHEAD); setRod(sp2, V(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.03), V(0, 0, 0.01)); }
  mk(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 20), phys({ color: '#2a7be8', roughness: 0.4 }), FANHEAD, 0, 0, 0.14).rotation.x = Math.PI / 2;
  FANHEAD.add(fanBlades); fanBlades.position.z = 0.075; const bm = phys({ color: '#8fd0ff', roughness: 0.2, transmission: 0.3, transparent: true, opacity: 0.8, side: THREE.DoubleSide });
  for (let i = 0; i < 3; i++) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(0.06, 0.03, 0.17, 0.05, 0.17, 0.0); sh.bezierCurveTo(0.17, -0.06, 0.06, -0.08, 0, 0); const b = mk(new THREE.ShapeGeometry(sh, 12), bm, fanBlades); const pv = new THREE.Group(); pv.rotation.z = i * Math.PI * 2 / 3; fanBlades.add(pv); pv.add(b); b.rotation.x = 0.35; } mk(new THREE.SphereGeometry(0.025, 14, 10), phys({ color: '#2a7be8', roughness: 0.4 }), fanBlades); }
const FAN_POS = V(0.95, 0, 1.0);
const WINDDIR = V(-0.82, -0.04, -0.57).normalize(); // Wind von rechts vorne
FAN.position.copy(FAN_POS); FAN.lookAt(FAN_POS.clone().add(V(WINDDIR.x, 0, WINDDIR.z))); FAN.visible = false;
// Hängelampe links über der Werkbank
const HLAMP = new THREE.Group(); HLAMP.position.set(-0.93, 3.0, 0.33); scene.add(HLAMP);
{ const cord = rod(blackM, 0.003, HLAMP); setRod(cord, V(0, 0, 0), V(0, -0.82, 0)); const sh = mk(new THREE.CylinderGeometry(0.035, 0.14, 0.13, 32, 1, true), phys({ color: '#1f6e4e', metalness: 0.6, roughness: 0.35, side: THREE.DoubleSide }), HLAMP, 0, -0.885, 0); mk(new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#ffe7b8', emissiveIntensity: 2.2 }), HLAMP, 0, -0.92, 0).castShadow = false; mk(new THREE.CylinderGeometry(0.018, 0.018, 0.04, 12), darkSteel, HLAMP, 0, -0.83, 0); }
// Kiste für den Regensensor (rechts auf der Werkbank)
const CRATE = new THREE.Group(); CRATE.position.set(0.72, WY, 0.24); scene.add(CRATE);
{ const cm = phys({ color: '#2a9d5c', roughness: 0.5 }); mk(new THREE.BoxGeometry(0.24, 0.008, 0.17), cm, CRATE, 0, 0.004, 0); for (const [x, z, w, d] of [[0, -0.085, 0.24, 0.008], [0, 0.085, 0.24, 0.008], [-0.12, 0, 0.008, 0.17], [0.12, 0, 0.008, 0.17]]) mk(new THREE.BoxGeometry(w, 0.1, d), cm, CRATE, x, 0.05, z); for (let i = 0; i < 6; i++) mk(new THREE.CylinderGeometry(0.006, 0.006, 0.05, 8), [steel, std('#e8562a', 0.5), std('#2a6fdb', 0.5)][i % 3], CRATE, -0.08 + i * 0.03, 0.03, -0.03 + (i % 2) * 0.05).rotation.z = 1.3; }
// Lappen
const RAG = mk(new THREE.PlaneGeometry(0.12, 0.1, 6, 6), phys({ color: '#f2c40f', roughness: 0.95, side: THREE.DoubleSide, sheen: 0.6 }), scene); { const p = RAG.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 60) * 0.006 + Math.cos(p.getY(i) * 50) * 0.005); RAG.geometry.computeVertexNormals(); } RAG.visible = false;
// Tropfen / Sprühnebel / Wind-Streifen
const dropM = phys({ color: '#dff4ff', roughness: 0.02, transmission: 0.7, transparent: true, opacity: 0.85 });
const DROPS = []; for (let i = 0; i < 90; i++) { const d = mk(new THREE.SphereGeometry(0.0035, 8, 6), dropM, scene); d.castShadow = false; d.visible = false; DROPS.push({ d, ph: rnd(), o: V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5), k: rnd() }); }
const streakM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.0, depthWrite: false });
const STREAKS = []; for (let i = 0; i < 40; i++) { const s = mk(new THREE.BoxGeometry(0.0018, 0.0018, 1), streakM, scene); s.castShadow = s.receiveShadow = false; s.visible = false; STREAKS.push({ s, ph: rnd(), o: V((rnd() - 0.5) * 0.7, (rnd() - 0.5) * 0.5, (rnd() - 0.5) * 0.5) }); }

// ================================================================ HUND (lokal: vorne = +z, Ursprung am Boden unter der Körpermitte)
const furTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#93602f'; g.fillRect(0, 0, w, h); for (let k = 0; k < 9000; k++) { const q = rnd(); g.strokeStyle = `rgba(${90 + q * 90},${55 + q * 55},${25 + q * 25},0.45)`; g.lineWidth = 1 + rnd(); const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 3 - 1.5, y + 5 + rnd() * 7); g.stroke(); } }, [2, 2]);
const furN = canvasTex(256, 256, (g, w, h) => { g.fillStyle = 'rgb(128,128,255)'; g.fillRect(0, 0, w, h); for (let k = 0; k < 5000; k++) { const v = 100 + rnd() * 56; g.strokeStyle = `rgb(${v},${255 - v},255)`; g.lineWidth = 1; const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 1, y + 6); g.stroke(); } }, [3, 3]); furN.colorSpace = THREE.NoColorSpace;
const furM = phys({ map: furTex, normalMap: furN, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.85, sheen: 1, sheenColor: new THREE.Color('#d9a066'), sheenRoughness: 0.6 });
const furLight = phys({ color: '#efe0c8', roughness: 0.9, sheen: 1, sheenColor: new THREE.Color('#fff2dc'), normalMap: furN, normalScale: new THREE.Vector2(0.5, 0.5) });
const furDark = phys({ map: furTex, color: '#7a5a40', roughness: 0.8, sheen: 0.8, sheenColor: new THREE.Color('#b07a48'), normalMap: furN });
const DRY = { c: new THREE.Color('#ffffff'), r: 0.85, cc: 0 }, WET = { c: new THREE.Color('#6d5a4a'), r: 0.6, cc: 0.25 };
function setWet(k) { for (const m of [furM, furDark]) { m.color.copy(DRY.c).lerp(WET.c, k); m.roughness = lerp(DRY.r, WET.r, k); m.clearcoat = WET.cc * k; m.clearcoatRoughness = 0.4; m.sheen = 1 - 0.6 * k; } furLight.color.set('#efe0c8').lerp(new THREE.Color('#9e8e7a'), k); furLight.roughness = lerp(0.9, 0.6, k); }
function buildDog() {
  const D = new THREE.Group(); scene.add(D);
  const body = new THREE.Group(); body.position.set(0, 0.45, 0); D.add(body);
  const torso = mk(new THREE.CapsuleGeometry(0.115, 0.3, 8, 24), furM, body); torso.rotation.x = Math.PI / 2; torso.scale.set(1, 1, 1.08);
  mk(new THREE.SphereGeometry(0.128, 24, 18), furM, body, 0, 0.0, 0.15).scale.set(0.95, 1.05, 1);
  mk(new THREE.SphereGeometry(0.1, 20, 14), furLight, body, 0, -0.035, 0.2).scale.set(0.85, 1.0, 0.7); // heller Brustlatz
  mk(new THREE.SphereGeometry(0.12, 24, 18), furM, body, 0, 0.005, -0.16).scale.set(1, 1, 1.05);
  mk(new THREE.SphereGeometry(0.11, 20, 14), furDark, body, 0, 0.06, -0.02).scale.set(0.9, 0.55, 1.9); // Sattelfleck
  // Hals + Kopf
  const neck = mk(new THREE.CapsuleGeometry(0.07, 0.12, 6, 18), furM, body, 0, 0.1, 0.25); neck.rotation.x = 0.75;
  const collar = mk(new THREE.TorusGeometry(0.075, 0.012, 8, 28), phys({ color: '#d0201b', roughness: 0.45 }), body, 0, 0.1, 0.255); collar.rotation.x = 0.75 - Math.PI / 2;
  mk(new THREE.CylinderGeometry(0.014, 0.014, 0.003, 16), phys({ color: '#f2c40f', metalness: 1, roughness: 0.25 }), body, 0, 0.035, 0.3).rotation.x = Math.PI / 2 - 0.3;
  const head = new THREE.Group(); head.position.set(0, 0.2, 0.32); body.add(head);
  mk(new THREE.SphereGeometry(0.085, 28, 20), furM, head).scale.set(1, 0.95, 1.05);
  const muz = mk(new THREE.CapsuleGeometry(0.046, 0.07, 6, 18), furLight, head, 0, -0.03, 0.085); muz.rotation.x = Math.PI / 2; muz.scale.set(1, 1, 0.85);
  mk(new THREE.SphereGeometry(0.022, 16, 12), phys({ color: '#141414', roughness: 0.25, clearcoat: 1 }), head, 0, -0.012, 0.155).scale.set(1.2, 0.85, 1);
  mk(new THREE.BoxGeometry(0.05, 0.004, 0.02), blackM, head, 0, -0.06, 0.12);
  const tongue = mk(new THREE.SphereGeometry(0.018, 12, 8), phys({ color: '#e0607a', roughness: 0.35, clearcoat: 0.6 }), head, 0, -0.07, 0.115); tongue.scale.set(1, 0.4, 1.4); tongue.visible = false;
  const eyeM = phys({ color: '#1a0f08', roughness: 0.05, clearcoat: 1 });
  for (const x of [-0.038, 0.038]) { mk(new THREE.SphereGeometry(0.014, 16, 12), eyeM, head, x, 0.022, 0.072); mk(new THREE.SphereGeometry(0.004, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), head, x + 0.004, 0.028, 0.085); }
  const ears = [];
  for (const sx of [-1, 1]) { const e = new THREE.Group(); e.position.set(sx * 0.068, 0.045, -0.005); head.add(e); const m = mk(new THREE.SphereGeometry(0.05, 18, 14), furDark, e, sx * 0.012, -0.045, 0); m.scale.set(0.32, 1.05, 0.72); e.rotation.z = sx * 0.25; ears.push(e); }
  // Beine
  const legs = [];
  for (const [x, z, front] of [[-0.075, 0.17, 1], [0.075, 0.17, 1], [-0.075, -0.17, 0], [0.075, -0.17, 0]]) {
    const hip = new THREE.Group(); hip.position.set(x, -0.03, z); body.add(hip);
    mk(new THREE.CapsuleGeometry(front ? 0.036 : 0.045, 0.14, 6, 14), furM, hip, 0, -0.09, 0);
    const knee = new THREE.Group(); knee.position.set(0, -0.19, 0); hip.add(knee);
    mk(new THREE.CapsuleGeometry(0.027, 0.15, 6, 12), furM, knee, 0, -0.09, 0);
    const paw = mk(new THREE.SphereGeometry(0.034, 14, 10), furLight, knee, 0, -0.2, 0.012); paw.scale.set(1, 0.6, 1.3);
    legs.push({ hip, knee, front, side: x > 0 ? 1 : -1 });
  }
  const tail = new THREE.Group(); tail.position.set(0, 0.04, -0.27); body.add(tail);
  let par = tail; const tsegs = []; for (let i = 0; i < 4; i++) { const g = new THREE.Group(); g.position.set(0, i ? 0.055 : 0, 0); par.add(g); mk(new THREE.CapsuleGeometry(0.022 - i * 0.003, 0.04, 4, 10), furM, g, 0, 0.03, 0); g.rotation.x = i ? -0.25 : -0.9; tsegs.push(g); par = g; }
  return { D, body, head, ears, legs, tail, tsegs, tongue };
}
const DOG = buildDog(); DOG.D.visible = false;
const shakeDrops = []; for (let i = 0; i < 70; i++) { const d = mk(new THREE.SphereGeometry(0.006 + rnd() * 0.004, 8, 6), dropM, scene); d.castShadow = false; d.visible = false; shakeDrops.push({ d, a: rnd() * Math.PI * 2, z: (rnd() - 0.5) * 0.5, v: 1 + rnd() * 1.5, up: 0.4 + rnd() * 1.2, ph: rnd() }); }
// Pose: walk = Phase (rad), shake 0..1, sit 0..1, tilt (Kopf schief), look (Kopf hoch)
function poseDog(o) {
  const { body, head, ears, legs, tsegs } = DOG; const t = o.time || 0;
  const sh = o.shake || 0, sit = o.sit || 0, wp = o.walk;
  body.position.set(0, 0.45 + (wp !== undefined ? 0.012 * Math.sin(wp * 2) : 0) - sit * 0.12, -sit * 0.06);
  body.rotation.set(-sit * 0.55, 0, 0);
  const roll = sh * 0.55 * Math.sin(t * 46);
  body.rotateZ(roll);
  head.rotation.set(-(o.look || 0) * 0.6 + sit * 0.45, (o.turn || 0), (o.tilt || 0) * 0.45 - roll * 1.3);
  ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.set(0, 0, s * (0.25 + sh * 0.9 * Math.abs(Math.sin(t * 46 + i))) + (o.tilt || 0) * 0.2); });
  legs.forEach((l, i) => {
    let a = 0, k = 0;
    if (wp !== undefined) { const ph = wp + (i === 0 || i === 3 ? 0 : Math.PI); a = 0.42 * Math.sin(ph); k = (l.front ? -1 : 1) * Math.max(0, Math.sin(ph + 1.2)) * 0.6; }
    if (!l.front && sit) { a = lerp(a, -1.45 + 0.55, sit); k = lerp(k, 1.75, sit); }
    if (l.front && sit) { a = lerp(a, 0.55, sit); k = lerp(k, 0, sit); }
    l.hip.rotation.set(a, 0, 0); l.knee.rotation.set(k, 0, 0);
  });
  const wag = o.wag ?? 0.4; tsegs.forEach((g, i) => { g.rotation.z = Math.sin(t * 14 + i * 0.6) * wag * (i ? 0.35 : 0.25); });
  setWet(o.wet || 0);
  DOG.tongue.visible = !!o.tongue;
  // Schüttel-Tropfen
  DOG.D.updateMatrixWorld(true); const c = V(0, 0, 0).applyMatrix4(body.matrixWorld);
  shakeDrops.forEach((p, i) => { p.d.visible = sh > 0.05; if (!p.d.visible) return; const u = ((t * p.v * 1.6 + p.ph) % 1); const dir = V(Math.cos(p.a), 0.35 + p.up * 0.3, Math.sin(p.a) * 0.6); const side = V(1, 0, 0).applyQuaternion(DOG.D.quaternion); const fw = V(0, 0, 1).applyQuaternion(DOG.D.quaternion); const w = side.clone().multiplyScalar(dir.x).add(V(0, dir.y, 0)).add(fw.clone().multiplyScalar(dir.z + p.z)).normalize(); p.d.position.copy(c).addScaledVector(fw, p.z * 0.6).addScaledVector(w, 0.12 + u * 0.55).add(V(0, -u * u * 0.5, 0)); p.d.scale.set(1, 1.5, 1); });
}

// ================================================================ HINTERHOF (Payoff, x = 40), rundum geschlossen
const CX = 40; const YARD = new THREE.Group(); YARD.position.set(CX, 0, 0); scene.add(YARD); YARD.visible = false;
const cobble = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#2a2b2c'; g.fillRect(0, 0, w, h); const n = 8; for (let j = 0; j < n; j++) for (let i = -1; i < n; i++) { const x = (i + (j % 2) * 0.5) * w / n, y = j * h / n; const v = 62 + rnd() * 34; g.fillStyle = `rgb(${v},${v - 1},${v - 4})`; g.beginPath(); g.roundRect(x + 5, y + 5, w / n - 10, h / n - 10, 22); g.fill(); for (let q = 0; q < 60; q++) { const c = rnd() > 0.5 ? 255 : 0; g.fillStyle = `rgba(${c},${c},${c},0.05)`; g.fillRect(x + 8 + rnd() * (w / n - 20), y + 8 + rnd() * (h / n - 20), 6, 6); } } }, [3, 5]);
const cobbleN = canvasTex(512, 512, (g, w, h) => { g.fillStyle = 'rgb(128,128,255)'; g.fillRect(0, 0, w, h); const n = 8; for (let j = 0; j < n; j++) for (let i = -1; i < n; i++) { const x = (i + (j % 2) * 0.5) * w / n, y = j * h / n, s2 = w / n; g.fillStyle = 'rgb(128,170,230)'; g.fillRect(x + 2, y + 2, s2 - 4, 5); g.fillStyle = 'rgb(128,86,230)'; g.fillRect(x + 2, y + s2 - 7, s2 - 4, 5); g.fillStyle = 'rgb(86,128,230)'; g.fillRect(x + 2, y + 2, 5, s2 - 4); g.fillStyle = 'rgb(170,128,230)'; g.fillRect(x + s2 - 7, y + 2, 5, s2 - 4); } }, [3, 5]); cobbleN.colorSpace = THREE.NoColorSpace;
mk(new THREE.PlaneGeometry(7, 12), phys({ map: cobble, normalMap: cobbleN, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 }), YARD, 0, 0, 2).rotation.x = -Math.PI / 2;
function facade(base, seedv) { return canvasTex(1024, 2048, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let k = 0; k < 6000; k++) { const q = rnd(); g.fillStyle = `rgba(${q > 0.5 ? 255 : 0},${q > 0.5 ? 255 : 0},${q > 0.5 ? 255 : 0},0.04)`; g.fillRect(rnd() * w, rnd() * h, 4, 4); } g.fillStyle = 'rgba(60,50,40,0.25)'; g.fillRect(0, h - 260, w, 260); for (let fl = 0; fl < 5; fl++) { const y = h - 260 - (fl + 1) * 330 + 60; g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0, y + 250, w, 14); for (let i = 0; i < 4; i++) { const x = 70 + i * 240; g.fillStyle = '#e9e4da'; g.fillRect(x - 12, y - 12, 164, 244); const lit = rnd() < 0.25; g.fillStyle = lit ? '#e9c27a' : '#2b3440'; g.fillRect(x, y, 140, 220); g.fillStyle = '#e9e4da'; g.fillRect(x + 66, y, 8, 220); g.fillRect(x, y + 70, 140, 8); g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 60, y); g.lineTo(x, y + 90); g.fill(); } } }); }
const walls = [['#c9b48e', [0, 6, -3, 0], 7], ['#a9b3b8', [3.5, 6, 2, -Math.PI / 2], 12], ['#c7a184', [-3.5, 6, 2, Math.PI / 2], 12], ['#b8b0a2', [0, 6, 8, Math.PI], 7]];
for (const [c, [x, y, z, ry], wd] of walls) { const tx = facade(c); tx.repeat.set(wd / 4, 1); const m = mk(new THREE.PlaneGeometry(wd, 12), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.92 }), YARD, x, y, z); m.rotation.y = ry; }
const skyY = mk(new THREE.PlaneGeometry(8, 12), new THREE.MeshBasicMaterial({ color: '#aeb7c2' }), YARD, 0, 12, 2); skyY.rotation.x = Math.PI / 2; skyY.castShadow = false;
// Hauseingang mit Vordach (an der Wand z = −3)
const doorM = phys({ color: '#24513f', roughness: 0.45, clearcoat: 0.4 });
mk(new THREE.BoxGeometry(1.3, 2.5, 0.08), std('#e9e4da', 0.8), YARD, 0, 1.25, -2.97);
mk(new THREE.BoxGeometry(1.1, 2.35, 0.06), doorM, YARD, 0, 1.175, -2.93);
for (const y of [0.6, 1.6]) mk(new THREE.BoxGeometry(0.8, 0.7, 0.02), phys({ color: '#1d4433', roughness: 0.5 }), YARD, 0, y, -2.895);
mk(new THREE.BoxGeometry(0.04, 0.2, 0.04), steel, YARD, 0.42, 1.05, -2.88);
mk(new THREE.BoxGeometry(0.6, 0.15, 0.25), std('#8c8c8c', 0.9), YARD, 0, 0.075, -2.85); // Stufe
const VD_Y = 2.95;
mk(new THREE.BoxGeometry(1.7, 0.03, 1.2), phys({ color: '#dfe8ee', roughness: 0.08, transmission: 0.5, transparent: true, opacity: 0.55 }), YARD, 0, VD_Y, -2.4);
for (const x of [-0.85, 0.85]) { const b = rod(darkSteel, 0.012, YARD); setRod(b, V(x, VD_Y, -1.8), V(x, VD_Y + 0.55, -2.98)); mk(new THREE.BoxGeometry(0.03, 0.05, 1.2), darkSteel, YARD, x, VD_Y - 0.01, -2.4); }
mk(new THREE.BoxGeometry(1.74, 0.05, 0.03), darkSteel, YARD, 0, VD_Y - 0.01, -1.8);
mk(new THREE.SphereGeometry(0.08, 16, 12), new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#ffd48a', emissiveIntensity: 1.8 }), YARD, 0.8, 2.55, -2.9).castShadow = false;
// Mülltonnen, Fahrräder, Fallrohr, Pflanzen
for (const [x, z, c] of [[2.9, -1.8, '#2a6fdb'], [2.9, -1.0, '#3aa856'], [2.9, -0.2, '#3a3d42'], [2.9, 0.6, '#f2b705']]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = -Math.PI / 2; YARD.add(g); const m = phys({ color: c, roughness: 0.45, clearcoat: 0.3 }); mk(new THREE.BoxGeometry(0.58, 1.0, 0.7), m, g, 0, 0.52, 0); mk(new THREE.BoxGeometry(0.62, 0.05, 0.74), m, g, 0, 1.045, 0.01); for (const sx of [-0.22, 0.22]) mk(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 16), blackM, g, sx, 0.08, -0.36).rotation.z = Math.PI / 2; }
for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(-3.1, 0.38, -1.2 + i * 0.75); g.rotation.y = Math.PI / 2 + 0.15; YARD.add(g); const cm = std(['#2a6fdb', '#d4141c', '#3a3d42'][i], 0.4, 0.4); for (const x of [-0.5, 0.5]) mk(new THREE.TorusGeometry(0.33, 0.022, 8, 36), blackM, g, x, 0, 0); const tube = (a, b) => { const o = rod(cm, 0.018, g); setRod(o, a, b); }; const bb = V(-0.05, -0.02, 0), st = V(-0.15, 0.45, 0), hd = V(0.4, 0.45, 0); tube(bb, st); tube(bb, hd); tube(st, hd); tube(bb, V(-0.5, 0, 0)); tube(st, V(-0.5, 0, 0)); tube(hd, V(0.5, 0, 0)); tube(hd, V(0.36, 0.62, 0)); mk(new THREE.BoxGeometry(0.05, 0.02, 0.42), blackM, g, 0.36, 0.63, 0); mk(new THREE.BoxGeometry(0.22, 0.04, 0.08), blackM, g, -0.18, 0.5, 0); }
{ const p = rod(std('#8a8f94', 0.4, 0.6), 0.05, YARD); setRod(p, V(-1.2, 0, -2.94), V(-1.2, 12, -2.94)); }
for (const [x, z] of [[-2.8, 5.5], [2.6, 4.2], [-1.0, -2.6]]) { mk(new THREE.CylinderGeometry(0.25, 0.2, 0.45, 20), std('#b5562f', 0.8), YARD, x, 0.225, z); mk(new THREE.IcosahedronGeometry(0.38, 1), new THREE.MeshStandardMaterial({ color: '#2f7a28', roughness: 0.9, flatShading: true }), YARD, x, 0.7, z); }
// Pfützen mit Tropfenringen
const puddleM = phys({ color: '#1c2228', roughness: 0.02, metalness: 0.1, clearcoat: 1, transparent: true, opacity: 0.85 });
const ripples = [];
for (const [x, z, s] of [[0.5, 3.2, 0.9], [-0.7, 1.4, 0.7], [0.3, -0.6, 0.8], [-0.4, 4.6, 0.6], [1.2, 1.0, 0.5]]) { const p = mk(new THREE.CircleGeometry(s * 0.5, 32), puddleM, YARD, x, 0.004, z); p.rotation.x = -Math.PI / 2; p.scale.set(1, 0.6 + rnd() * 0.3, 1); p.castShadow = false; for (let k = 0; k < 4; k++) { const r = mk(new THREE.RingGeometry(0.9, 1, 24), new THREE.MeshBasicMaterial({ color: '#cfd8e0', transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }), YARD, x + (rnd() - 0.5) * s * 0.6, 0.006, z + (rnd() - 0.5) * s * 0.3); r.rotation.x = -Math.PI / 2; r.castShadow = false; r.scale.setScalar(0.001); ripples.push({ r, ph: rnd() }); } }
function updateRipples(t) { ripples.forEach(o => { const u = (t * 1.3 + o.ph) % 1; o.r.scale.setScalar(0.02 + u * 0.16); o.r.material.opacity = 0.55 * (1 - u); }); }
// Regen (dünne Striche um die Kamera)
const RAIN_N = 700; const rainM = new THREE.MeshBasicMaterial({ color: '#dfe7ef', transparent: true, opacity: 0.38, depthWrite: false });
const rainI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.0022, 0.28, 0.0022), rainM, RAIN_N); rainI.castShadow = rainI.receiveShadow = false; rainI.frustumCulled = false; scene.add(rainI); rainI.visible = false;
const rainP = []; for (let i = 0; i < RAIN_N; i++) rainP.push([rnd(), rnd(), rnd(), 0.7 + rnd() * 0.6]);
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V(1, 1, 1);
function updateRain(t, cpos, dens = 1, tiltX = 0.12, uPos = null, uOpen = 0) { rainI.visible = dens > 0; if (!dens) return; _q.setFromEuler(new THREE.Euler(0, 0, tiltX)); let n = 0; for (let i = 0; i < RAIN_N; i++) { const [a, b, c, sp] = rainP[i]; if (a > dens) continue; const x = cpos.x + (b - 0.5) * 6, z = cpos.z + (c - 0.5) * 6 - 1.0; let y = 4.5 - ((t * 7.5 * sp + a * 40) % 5); const under = z < -1.8 && z > -3.0 && Math.abs(x - CX) < 0.85 && y < VD_Y; if (under) y = -5; if (uPos && uOpen > 0.5 && Math.hypot(x - uPos.x, z - uPos.z) < 0.48 && y < uPos.y + 0.85) y = -5; _m4.compose(V(x - (4.5 - y) * tiltX * 0.3, y, z), _q, _s); rainI.setMatrixAt(n++, _m4); } rainI.count = n; rainI.instanceMatrix.needsUpdate = true; }
// Kaffeebecher + Leine
const CUP = new THREE.Group(); scene.add(CUP);
{ mk(new THREE.CylinderGeometry(0.043, 0.032, 0.13, 28), phys({ color: '#f7f5f0', roughness: 0.6 }), CUP, 0, 0.065, 0); mk(new THREE.CylinderGeometry(0.044, 0.04, 0.05, 28), std('#9a6a3c', 0.9), CUP, 0, 0.07, 0); mk(new THREE.CylinderGeometry(0.046, 0.045, 0.014, 28), phys({ color: '#1f1f1f', roughness: 0.4 }), CUP, 0, 0.136, 0); }
CUP.visible = false;
const LEASH_HANDLE = new THREE.Group(); scene.add(LEASH_HANDLE); { const t = mk(new THREE.TorusGeometry(0.04, 0.007, 8, 24), phys({ color: '#d0201b', roughness: 0.5 }), LEASH_HANDLE); t.scale.set(1, 1.6, 1); } LEASH_HANDLE.visible = false;
let leash = null; const leashM = phys({ color: '#d0201b', roughness: 0.5 });
function setLeash(a, b) { const mid = a.clone().lerp(b, 0.5); mid.y -= 0.18; const pts = [a, a.clone().lerp(mid, 0.5).add(V(0, -0.05, 0)), mid, mid.clone().lerp(b, 0.5).add(V(0, -0.03, 0)), b]; if (leash) leash.geometry.dispose(); else leash = mk(new THREE.BufferGeometry(), leashM, scene); leash.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.005, 6); leash.visible = true; }

// ================================================================ RÖNTGEN-SET Windschutzscheibe (x = −40)
const WX = -40; const WSET = new THREE.Group(); WSET.position.set(WX, 1.5, 0); scene.add(WSET); WSET.visible = false;
{ const bg = mk(new THREE.SphereGeometry(4, 24, 16), new THREE.MeshBasicMaterial({ color: '#0b1220', side: THREE.BackSide }), WSET); bg.castShadow = bg.receiveShadow = false;
  for (let i = 0; i < 40; i++) { const l = mk(new THREE.BoxGeometry(0.002, 0.002, 3), new THREE.MeshBasicMaterial({ color: '#1d3b66', transparent: true, opacity: 0.6 }), WSET, -1.5 + i * 0.075, -0.5, 0); l.castShadow = false; } }
const glassSlab = new THREE.Group(); WSET.add(glassSlab); glassSlab.rotation.x = -0.5;
mk(new THREE.BoxGeometry(0.6, 0.03, 0.36), phys({ color: '#9ed4ff', roughness: 0.05, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }), glassSlab);
const xSensor = mk(new RoundedBoxGeometry(0.46, 0.03, 0.06, 2, 0.008), blackM, glassSlab, 0, -0.032, 0);
const beamM = new THREE.MeshBasicMaterial({ color: '#ff3a3a', transparent: true, opacity: 0.95, depthTest: false });
const beams = []; for (let i = 0; i < 9; i++) { const b = rod(beamM, 0.004, glassSlab); b.castShadow = false; b.renderOrder = 10; beams.push(b); }
const escBeam = rod(new THREE.MeshBasicMaterial({ color: '#ff3a3a', transparent: true, opacity: 0.8 }), 0.0025, glassSlab); escBeam.castShadow = false;
const wsDrop = mk(new THREE.SphereGeometry(0.03, 24, 16), phys({ color: '#e8f6ff', roughness: 0.02, transmission: 0.8, transparent: true, opacity: 0.8, thickness: 0.02 }), glassSlab, 0.0, 0.006, 0); wsDrop.scale.set(1, 0.45, 1);
const ledTx = mk(new THREE.SphereGeometry(0.006, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff3a3a' }), glassSlab, -0.2, -0.016, 0), ledRx = mk(new THREE.SphereGeometry(0.006, 10, 8), new THREE.MeshBasicMaterial({ color: '#40ff80' }), glassSlab, 0.2, -0.016, 0);
function updateWS(dropK) { // Zickzack im Glas zwischen Ober- und Unterseite; ab der Tropfenstelle verlässt das Licht das Glas
  const n = beams.length; let cut = dropK > 0.5;
  for (let i = 0; i < n; i++) { const x0 = -0.2 + 0.4 * i / n, x1 = -0.2 + 0.4 * (i + 1) / n; const y0 = i % 2 ? 0.013 : -0.013, y1 = i % 2 ? -0.013 : 0.013; beams[i].visible = !(cut && x0 >= -0.005); setRod(beams[i], V(x0, y0, 0), V(x1, y1, 0)); }
  escBeam.visible = cut; if (cut) setRod(escBeam, V(0, 0.013, 0), V(0.04, 0.2, 0));
  wsDrop.visible = dropK > 0; wsDrop.position.y = 0.017 + (1 - cl(dropK * 2)) * 0.25; ledRx.material.color.set(cut ? '#103018' : '#40ff80');
}

// ================================================================ LICHT Hinterhof
const yLight = new THREE.DirectionalLight('#dfe6f0', 0); yLight.position.set(CX + 2, 9, 4); yLight.target.position.set(CX, 0, 1); yLight.castShadow = true; yLight.shadow.mapSize.set(2048, 2048); const sc = yLight.shadow.camera; sc.left = sc.bottom = -5; sc.right = sc.top = 5; sc.far = 30; yLight.shadow.radius = 8; yLight.shadow.bias = -0.0005; scene.add(yLight, yLight.target);
const yFill = new THREE.HemisphereLight('#c9d4e2', '#3a3c40', 0); scene.add(yFill);
const wsLight = new THREE.PointLight('#ffffff', 0, 4, 1.5); wsLight.position.set(WX + 0.3, 2.3, 0.8); scene.add(wsLight);

// ================================================================ ZEITPLAN (aus Wortzeiten)
const T = { s2: 10.25, s3: 23.25, s4: 37.7, s5: 52.6, pay: 68.95, end: 77.85 };
const BPP = V(0, WY, 0.33);
const eBk = (x, k = 1.2) => { const c3 = k + 1; return 1 + c3 * Math.pow(x - 1, 3) + k * Math.pow(x - 1, 2); };
const LEISTE_IN = V(0, 0.10, -0.072); // im Rucksack
const D_FAN = V(-WINDDIR.x, 0, -WINDDIR.z).normalize(); // Richtung zum Ventilator
const TILT_AX = V(0, 1, 0).cross(D_FAN).normalize();
const WIND_H = V(WINDDIR.x, 0, WINDDIR.z).normalize();
const TIP_AX = V(0, 1, 0).cross(WIND_H).normalize();
VANE.rotation.y = Math.atan2(D_FAN.x, D_FAN.z);
FANHEAD.rotation.x = -0.22;
const reparent = (o, p) => { if (o.parent !== p) p.add(o); };
const qAx = (ax, a) => new THREE.Quaternion().setFromAxisAngle(ax, a);
const LIE_Q = E(0, 0, Math.PI / 2).multiply(E(0, Math.PI / 2, 0)); // Stock liegt, Spitze nach −x
const fanBase = { rot: 0, lastT: -1 };
let fanAngle = 0;
function fanSpeed(t) { // 0..1
  const on = [[19.95, 23.25], [32.15, 37.7], [42.75, 48.5]]; let v = 0;
  for (const [a, b] of on) { if (t >= a && t < b + 1.2) v = Math.max(v, t < b ? seg(t, a, a + 0.5) : 1 - seg(t, b, b + 1.2)); }
  if (t >= 37.7 && t < 38.9) v = Math.max(v, 1 - seg(t, 37.7, 38.9));
  return v;
}
function fanRot(t) { let a = 0; const dt = 1 / 30; for (let x = 18; x < t; x += dt) a += fanSpeed(x) * 32 * dt; return a; }
function S(t) {
  const s = { stage: t < T.s2 ? 1 : t < T.s3 ? 2 : t < T.s4 ? 3 : t < T.s5 ? 4 : t < T.pay ? 5 : t < T.end ? 6 : 7, loc: 'work' };
  // ---------- Defaults
  s.um = { open: 0, inv: 0, flap: 0 }; s.umMode = 'hide'; s.head = t < T.s2; s.nod = 0; s.fall = 0; s.umTilt = 0;
  s.bp = { show: false, p: BPP.clone(), q: new THREE.Quaternion() }; s.leiste = 'hide'; s.clampN = 0; s.joint = 'hide'; s.vane = false; s.vaneIn = 0;
  s.fan = t >= 18.75 && t < T.s5; s.fanP = FAN_POS.clone(); s.wind = fanSpeed(t);
  s.lampOn = t >= T.s4 && t < T.s5; s.lampSwing = 0; s.wet = 0; s.capFly = 0; s.tapesN = 0;
  s.sensor = 'hide'; s.motor = false; s.motorIn = 0; s.string = false; s.pbank = 'hide'; s.cable = false; s.leds = 0; s.sensLed = 0;
  s.spray = null; s.drops = null; s.rag = null; s.vent = false; s.capOn = 0; s.slit = 0; s.tieN = 0; s.tailCut = 0; s.handleOff = 0;
  // ---------- STUFE 1
  if (t < 1.3) { const u = eOut(seg(t, 0, 1.15)); s.umMode = 'lie'; s.umP = V(lerp(2.1, 0.62, u), WY + 0.026, 0.52); s.umQ = LIE_Q.clone().multiply(E(0, -lerp(10, 0, u), 0)); }
  if (t >= 1.3 && t < 8.6) { s.umMode = 'cap'; s.um.open = eBk(seg(t, 1.3, 1.75), 2.2); s.tapesN = t < 1.85 ? 0 : t < 2.15 ? 1 : t < 2.45 ? 2 : 3; s.spin = t >= 4.1 && t < 6.5 ? eOut(seg(t, 4.15, 6.5)) * Math.PI * 2.5 : 0; s.sway = Math.sin(t * 2.2) * 0.02; }
  if (t >= 5.8 && t < 7.15) s.nod = t > 6.3 ? Math.sin(seg(t, 6.3, 7.1) * Math.PI) * 0.35 : 0;
  if (t >= 7.15 && t < 8.6) { s.nod = lerp(0.2, 0.55, eIn(seg(t, 7.15, 7.6))); s.fall = eIn(seg(t, 7.55, 8.25)) * 1.25; if (t > 8.25) s.fall = 1.25 - Math.sin(seg(t, 8.25, 8.6) * Math.PI) * 0.06; }
  if (t >= 8.6 && t < T.s2) { s.nod = 0.55; s.fall = 1.25; s.umMode = 'yank'; s.capFly = seg(t, 9.25, 10.2); }
  // ---------- STUFE 2
  if (t >= T.s2 && t < 16.65) { s.umMode = 'lie'; s.umP = V(0.42, WY + 0.026, 0.47); s.umQ = LIE_Q.clone(); s.handleOff = t < 12.05 ? 0 : eOut(seg(t, 12.05, 12.35)); }
  if (t >= 12.35) s.handleOff = 1;
  if (t >= 12.35 && t < 15.75) { s.leiste = 'lie'; s.clampN = t < 12.55 ? 0 : t < 13.1 ? 1 : 2; s.clampDrop = [seg(t, 12.45, 12.75), seg(t, 13.0, 13.3)]; }
  if (t >= 14.85) { s.bp.show = true; if (t < 15.75) s.bp.p = BPP.clone().add(V(lerp(-1.0, 0, eBk(seg(t, 14.85, 15.65), 1.0)), 0, 0)); }
  if (t >= 15.75) { s.leiste = 'in'; s.leisteIn = t < 16.65 ? eBk(seg(t, 15.8, 16.55), 0.7) : 1; s.clampN = 2; }
  if (t >= 16.65 && t < T.s4) { s.umMode = 'mount'; }
  if (t >= 16.65 && t < T.s4) { s.umBase = 0.355 + (t < 17.55 ? (1 - eBk(seg(t, 16.7, 17.45), 0.5)) * 0.42 : 0); }
  if (t >= 18.75 && t < T.s3) { s.um.open = eBk(seg(t, 18.8, 19.3), 2.2); s.fanP = FAN_POS.clone().add(V(lerp(0.7, 0, eOut(seg(t, 19.0, 19.6))), 0, 0)); }
  if (t >= 20.2 && t < T.s3) { s.um.flap = 0.02 * seg(t, 20.2, 20.5); s.um.inv = eIO(seg(t, 20.75, 21.3)); }
  if (t >= 21.65 && t < T.s3) { const a = t < 22.45 ? eOut(seg(t, 21.7, 22.4)) * 0.32 : 0.32 + eOut(seg(t, 22.45, 23.1)) * 0.2; const sl = t < 22.45 ? 0 : eOut(seg(t, 22.45, 23.15)) * 0.22; const edge = BPP.clone().addScaledVector(WIND_H, 0.085); const q = qAx(TIP_AX, a); s.bp.q = q; s.bp.p = edge.clone().add(BPP.clone().sub(edge).applyQuaternion(q)).addScaledVector(WIND_H, sl); }
  // ---------- STUFE 3
  if (t >= T.s3 && t < T.s4) { s.um.open = 1; s.um.inv = t < 24.0 ? 1 - eIO(seg(t, 23.4, 23.95)) : 0; }
  if (t >= 27.0) s.slit = t < 28.45 ? eIO(seg(t, 27.15, 28.3)) : 1;
  if (t >= 28.45) { s.vent = true; s.slit = 0; s.capOn = t < 29.75 ? eIO(seg(t, 28.55, 29.5)) : 1; }
  if (t >= 29.75) s.tieN = t < 31.0 ? Math.floor(seg(t, 29.8, 30.9) * 8.99) : 8;
  if (t >= 31.0) s.tailCut = t < 32.15 ? Math.floor(seg(t, 31.1, 32.0) * 8.99) : 8;
  if (t >= 32.15 && t < T.s4) s.um.flap = 0.012 * s.wind;
  if (t >= 33.95 && t < 35.5) { s.spray = 'hand'; s.drops = 'under'; }
  if (t >= 34.0) s.wet = t < T.s4 ? seg(t, 34.4, 37.0) : t < T.s5 ? 1 - seg(t, T.s4, T.s4 + 0.1) : 0;
  // ---------- STUFE 4
  if (t >= T.s4 && t < T.s5) { s.um.open = 1; s.vent = true; s.capOn = 1; s.tieN = 8; s.tailCut = 8; }
  if (t >= T.s4 && t < 39.75) { s.umBase = 0.355 + eIO(seg(t, 37.8, 38.5)) * 0.32; }
  if (t >= 38.6) { s.joint = 'in'; s.jointIn = t < 39.75 ? eBk(seg(t, 38.65, 39.5), 1.0) : 1; }
  if (t >= 39.75) { s.umBase = 0.555 + (t < 40.75 ? (1 - eBk(seg(t, 39.8, 40.6), 1.0)) * 0.12 : 0); }
  if (t >= 40.75) { s.vane = true; s.vaneIn = t < 41.85 ? eBk(seg(t, 40.8, 41.6), 1.4) : 1; }
  if (t >= 41.85 && t < 42.75) s.umTilt = 0.07 * Math.sin((t - 41.85) * 9) * (1 - seg(t, 41.85, 42.75));
  if (t >= 42.75 && t < 48.5) s.umTilt = eIO(seg(t, 43.1, 44.6)) * 0.3 + 0.015 * Math.sin(t * 7) * s.wind;
  if (t >= 48.5 && t < 49.6) s.umTilt = 0.3 * (1 - eIO(seg(t, 48.5, 49.4)));
  if (t >= 46.4 && t < 48.05) { s.spray = 'hand'; s.drops = 'canopy'; }
  if (t >= 48.05 && t < T.s5) s.spray = 'bench';
  if (t >= 48.6 && t < 50.0) s.drops = 'rim';
  if (t >= 49.95 && t < T.s5) { const u = eIO(seg(t, 50.0, 51.0)); s.bp.p = BPP.clone().add(V(-0.4 * u, 0, 0)); if (t >= 51.0) { const k = t - 51.0; s.lampSwing = 0.3 * Math.exp(-k * 1.1) * Math.sin(k * 5.5); s.bp.p.x = -0.4 + 0.012 * Math.exp(-k * 4) * Math.sin(k * 25); } }
  if (t >= T.s4 && (t < T.pay || t >= T.end)) s.umMode = 'mount';
  // ---------- STUFE 5
  if (t >= T.s5) { s.vent = true; s.capOn = 1; s.tieN = 8; s.tailCut = 8; s.joint = 'in'; s.jointIn = 1; s.umBase = 0.555; s.vane = true; s.vaneIn = 1; s.spray = 'bench'; }
  if (t >= T.s5 && t < T.pay) { s.um.open = 0; }
  if (t >= T.s5 && t < 59.0) { s.sensor = t < 53.6 ? 'lift' : 'hold'; s.sensLift = seg(t, 52.9, 53.5); }
  if (t >= 59.0) { s.sensor = t < 60.3 ? 'place' : 'on'; s.sensPlace = eBk(seg(t, 59.05, 59.9), 1.2); }
  if (t >= 61.6) { s.motor = true; s.motorIn = t < 63.0 ? eBk(seg(t, 61.7, 62.6), 1.4) : 1; }
  if (t >= 63.0) s.string = t < 63.8 ? seg(t, 63.05, 63.6) : 1;
  if (t >= 63.8) { s.pbank = 'in'; s.pbankIn = t < 64.7 ? eBk(seg(t, 63.85, 64.6), 1.0) : 1; }
  if (t >= 64.7) { s.cable = t < 65.6 ? seg(t, 64.75, 65.2) : 1; s.leds = t < 65.6 ? seg(t, 65.15, 65.5) : 1; }
  if (t >= 65.6 && t < 66.35) { s.spray = 'top'; s.drops = 'sensor'; s.sensLed = t > 65.95 ? 1 : 0; }
  if (t >= 66.35 && t < 67.3) { s.um.open = eBk(seg(t, 66.42, 66.95), 2.2); s.sensLed = 1; s.spool = seg(t, 66.42, 66.8); }
  if (t >= 67.3 && t < 68.1) { s.um.open = 1; s.rag = seg(t, 67.35, 68.0); s.sensLed = t < 67.7 ? 1 : 0; }
  if (t >= 68.1 && t < T.pay) { s.um.open = 1 - eIO(seg(t, 68.2, 68.8)); s.spool = 1 - seg(t, 68.2, 68.8); }
  // ---------- PAYOFF Hinterhof
  if (t >= T.pay && t < T.end) { s.loc = 'yard'; s.umMode = 'ego'; s.um.open = 1; s.lampOn = false; s.spray = null; s.fan = false;
    if (t >= 70.4 && t < 71.7) s.umTilt = eIO(seg(t, 70.8, 71.3)) * 0.22;
    if (t >= 72.65 && t < 74.1) s.um.open = 1 - eIO(seg(t, 72.85, 73.45));
    if (t >= 73.45 && t < 76.6) s.um.open = 0;
    if (t >= 76.6) s.um.open = eBk(seg(t, 76.75, 77.25), 2.2); }
  // ---------- SCHLUSS (Werkbank, Hund davor)
  if (t >= T.end) { s.bp.show = true; s.um.open = t < 78.5 ? 0 : eBk(seg(t, 78.5, 79.0), 2.2); s.lampOn = false; s.fan = false; s.spray = null; }
  if (t >= 16.65 && s.stage <= 5) s.bp.show = true;
  if (t >= T.s2 && t < 14.85) s.bp.show = false;
  return s;
}

// ---------------------------------------------------------------- Zustand anwenden
let lastS;
function apply(t) {
  const s = S(t); lastS = s;
  // Kopf
  headRoot.visible = s.head; tapeRoll.visible = s.head;
  headPivot.rotation.set(s.nod, 0, 0);
  headRoot.position.copy(HEADP); headRoot.rotation.set(0, 0, 0);
  if (s.fall) { const pv = V(-0.065, 0, 0); const q = qAx(V(0, 0, 1), s.fall); headRoot.quaternion.copy(q); headRoot.position.copy(HEADP).add(pv).add(pv.clone().negate().applyQuaternion(q)); }
  tapes.forEach((tp, i) => tp.visible = i < s.tapesN && s.capFly === 0);
  capG.visible = true;
  if (s.capFly > 0) { reparent(capG, scene); const u = s.capFly; capG.position.set(lerp(-0.25, 0.75, u), 0.94 + Math.sin(u * Math.PI) * 0.45 - u * 0.1, 0.36 + u * 0.35); capG.rotation.set(u * 3, u * 6, 1.2 + u * 2); }
  else { reparent(capG, headPivot); capG.position.set(0, 0.245, 0); capG.rotation.set(0, 0, 0); }
  // Rucksack + Leiste
  BP.visible = s.bp.show; BP.position.copy(s.bp.p); BP.quaternion.copy(s.bp.q);
  wetM.opacity = 0.75 * s.wet; wetSpots.forEach(w => { const k = cl(s.wet * 1.6 - w.userData.k * 0.6); w.scale.setScalar(0.3 + k * 1.1); w.visible = s.wet > 0.01; });
  LEISTE.visible = s.leiste !== 'hide'; clamps.forEach((c, i) => c.visible = i < s.clampN);
  if (s.leiste === 'lie') { reparent(LEISTE, scene); LEISTE.position.set(0.45, WY + 0.0075, 0.27); LEISTE.quaternion.copy(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, 1), V(1, 0, 0), V(0, 1, 0)))); clamps.forEach((c, i) => { c.position.set(0, CLAMP_Y[i], 0.0075 + (1 - eBk(s.clampDrop[i], 1.6)) * 0.12); }); }
  if (s.leiste === 'in') { reparent(LEISTE, BP); LEISTE.quaternion.identity(); LEISTE.position.copy(LEISTE_IN).add(V(0, (1 - s.leisteIn) * 0.5, 0)); clamps.forEach((c, i) => c.position.set(0, CLAMP_Y[i], 0.0075)); }
  JOINT.visible = s.joint !== 'hide'; if (JOINT.visible) JOINT.position.set(0, (1 - (s.jointIn ?? 1)) * 0.16, SHAFT_Z);
  // Schirm
  UM.U.visible = s.umMode !== 'hide';
  UM.vent = s.vent; UM.capOn = s.capOn; UM.slitProg = s.slit; UM.tieN = s.tieN; UM.tailCut = s.tailCut;
  UM.handle.visible = s.handleOff < 1 || (t < T.s2); UM.handle.position.set(0, -s.handleOff * 0.06, 0); UM.handle.rotation.set(0, 0, s.handleOff * 0.5);
  if (t >= 12.35) UM.handle.visible = false;
  if (s.umMode === 'lie') { reparent(UM.U, scene); UM.U.position.copy(s.umP); UM.U.quaternion.copy(s.umQ); }
  if (s.umMode === 'yank') { reparent(UM.U, scene); const u = eOut(seg(t, 8.7, 9.2)); UM.U.position.set(lerp(-0.42, -0.3, u), lerp(0.98, 1.2, u), 0.36); UM.U.quaternion.copy(qAx(V(0, 0, 1), lerp(1.25, 0.5, u))); }
  if (s.umMode === 'cap') { reparent(UM.U, capG); UM.U.position.set(0, 0.084 + 0.17, 0); UM.U.quaternion.copy(E(s.sway || 0, s.spin || 0, 0)); }
  if (s.umMode === 'mount') { reparent(UM.U, LEISTE); const piv = V(0, PIVOT_Y, SHAFT_Z); const q = qAx(TILT_AX, s.umTilt); const base = V(0, s.umBase, SHAFT_Z); UM.U.quaternion.copy(q); UM.U.position.copy(piv).add(base.sub(piv).applyQuaternion(q)); }
  VANE.visible = s.vane; VANE.position.set(0, 0, 0); if (s.vane) VANE.position.addScaledVector(D_FAN, (1 - s.vaneIn) * 0.12);
  UM.update({ ...s.um, time: t });
  // Sensor / Motor / Schnur / Powerbank
  SENSOR.visible = s.sensor !== 'hide' || s.stage >= 6;
  if (s.sensor === 'lift') { reparent(SENSOR, scene); SENSOR.position.set(0.72, WY + 0.06 + s.sensLift * 0.25, 0.24 + s.sensLift * 0.12); SENSOR.rotation.set(0.4 * s.sensLift, 0, 0); }
  if (s.sensor === 'hold') { reparent(SENSOR, scene); SENSOR.position.set(0.66, WY + 0.33, 0.4); SENSOR.rotation.set(0.5, (t - 53.6) * 1.6, 0.2); }
  if (s.sensor === 'place' || s.sensor === 'on' || s.stage >= 6) { reparent(SENSOR, UM.U); const u = s.sensor === 'place' ? s.sensPlace : 1; SENSOR.position.set(0, 0.866 + (1 - u) * 0.12, (1 - u) * 0.06); SENSOR.rotation.set((1 - u) * 0.6, 0, 0); const pr = t >= 60.3 && t < 61.6 ? Math.max(0, Math.sin(seg(t, 60.45, 61.2) * Math.PI)) : 0; SENSOR.scale.set(1, 1 - pr * 0.15, 1); }
  SENSOR.userData.led.material.emissiveIntensity = s.sensLed * 3 + (s.sensor === 'hold' ? (Math.sin(t * 12) > 0 ? 2 : 0) : 0);
  const sensOn = s.sensor === 'on' || s.stage >= 6;
  MOTOR.visible = s.motor || s.stage >= 6; MOTOR.position.set((1 - (s.motorIn ?? 1)) * 0.1, 0.07, 0); MOTOR.userData.spool.rotation.y = (s.spool || 0) * 12;
  sensCable.visible = sensOn && MOTOR.visible; if (sensCable.visible) setRod(sensCable, V(0.007, 0.86, 0.006), V(0.012, 0.095, 0.006));
  strg.visible = !!s.string || s.stage >= 6; if (strg.visible) { const ry = UM.runner.position.y - 0.022; const k = s.stage >= 6 ? 1 : s.string; setRod(strg, V(0.024, 0.115, 0), V(lerp(0.024, 0.011, k), lerp(0.13, ry, k), 0)); }
  PBANK.visible = s.pbank !== 'hide' || s.stage >= 6; if (PBANK.visible) { reparent(PBANK, BP); const u = s.pbank === 'in' ? s.pbankIn : 1; PBANK.position.set(0.162, 0.135 + (1 - u) * 0.25, 0.0); PBANK.rotation.set(0, Math.PI / 2, 0); PBANK.children.forEach(c => { if (c.userData.led) c.material.emissiveIntensity = (s.stage >= 6 ? 1 : s.leds) * 3; }); }
  if (pCable) pCable.visible = false;
  if ((s.cable || s.stage >= 6) && BP.visible && s.loc === 'work') { scene.updateMatrixWorld(true); const a = V(0.162, 0.195, 0).applyMatrix4(BP.matrixWorld); const b = V(0.03, 0.045, 0).applyMatrix4(UM.U.matrixWorld); const k = s.stage >= 6 ? 1 : s.cable; const bb = a.clone().lerp(b, k); const m1 = a.clone().lerp(bb, 0.35).add(V(0.04, 0.05, 0.02)); const m2 = a.clone().lerp(bb, 0.7).add(V(0.03, 0.03, 0.01)); setCable([a, m1, m2, bb]); }
  // Lampe, Ventilator
  HLAMP.visible = s.lampOn; HLAMP.rotation.set(0, 0, s.lampSwing);
  FAN.visible = s.fan; FAN.position.copy(s.fanP); fanBlades.rotation.z = fanRot(t);
  // Sprühflasche
  SPRAY.visible = !!s.spray; s.sprayTrig = 0;
  if (s.spray === 'bench') SPRAY.visible = false;
  if (s.spray === 'hand') { const p = V(0.62, 1.42, 0.92); SPRAY.position.copy(p); SPRAY.lookAt(p.clone().add(V(WINDDIR.x, 0, WINDDIR.z))); SPRAY.rotateY(0); s.sprayTrig = Math.abs(Math.sin(t * 9)); SPRAY.position.y += 0.0; }
  if (s.spray === 'top') { const p = V(0.2, 2.2, 0.36); SPRAY.position.copy(p); SPRAY.lookAt(V(0, 2.34, 0.29).add(V(0, 0, 0))); SPRAY.rotateX(0.5); s.sprayTrig = t > 65.85 && t < 66.1 ? 1 : 0; }
  if (SPRAY.visible) { SPRAY.userData.trig.position.z = 0.04 - s.sprayTrig * 0.008; }
  // Tropfen
  DROPS.forEach(d => d.d.visible = false);
  if (s.drops) { scene.updateMatrixWorld(true); SPRAY.updateMatrixWorld(true); const src = V(0, 0.21, 0.065).applyMatrix4(SPRAY.matrixWorld);
    DROPS.forEach((d, i) => { let tgt; if (s.drops === 'under') { tgt = V(-0.1 + d.o.x * 0.3 + 0.1, 0.15 + (d.o.y + 0.5) * 0.3, 0.09).applyMatrix4(BP.matrixWorld); } else if (s.drops === 'rim') { const ph = (d.k - 0.5) * 3 + Math.atan2(D_FAN.z, D_FAN.x); const st = canopyPoint(UM.st, ph, UR, V()).applyMatrix4(UM.U.matrixWorld); const u = (t * 0.9 + d.ph) % 1; if (i % 3) return; d.d.position.copy(st).add(V(0, -u * u * 0.9 - 0.005, 0)); d.d.visible = true; d.d.scale.set(1, 1.6, 1); return; } else if (s.drops === 'canopy') { const ph = (d.k - 0.5) * 2.2 + Math.atan2(D_FAN.z, D_FAN.x); tgt = canopyPoint(UM.st, ph, UR * (0.55 + d.o.y * 0.6), V()).applyMatrix4(UM.U.matrixWorld); } else { tgt = V(d.o.x * 0.02, 0.88, d.o.z * 0.02).applyMatrix4(UM.U.matrixWorld); }
      const u = (t * (s.drops === 'sensor' ? 2.5 : 1.7) + d.ph) % 1; if (s.drops === 'sensor' && (t < 65.85 || t > 66.3)) return; const p = src.clone().lerp(tgt, u); p.addScaledVector(d.o, 0.03 * u); p.y += Math.sin(u * Math.PI) * 0.04 - u * u * 0.03; d.d.position.copy(p); d.d.visible = true; d.d.scale.set(1, 1, 1); }); }
  // Wind-Streifen
  STREAKS.forEach(o => o.s.visible = false);
  if (s.wind > 0.3 && s.loc === 'work') { scene.updateMatrixWorld(true); const fh = V(0, 0, 0.15).applyMatrix4(FANHEAD.matrixWorld); const dir = V(0, 0, 1).transformDirection(FANHEAD.matrixWorld); streakM.opacity = 0.22 * s.wind;
    STREAKS.forEach(o => { const u = (t * 1.4 + o.ph) % 1; o.s.visible = true; o.s.position.copy(fh).addScaledVector(dir, 0.1 + u * 1.5).add(o.o.clone().multiplyScalar(0.4 + u)); o.s.quaternion.copy(qFromTo(V(0, 0, 1), dir)); o.s.scale.set(1, 1, 0.3 + 0.25 * Math.sin(u * Math.PI)); }); }
  // Lappen
  RAG.visible = s.rag !== null && s.rag !== undefined; if (RAG.visible) { scene.updateMatrixWorld(true); const c = V(0, 0.885, 0).applyMatrix4(UM.U.matrixWorld); RAG.position.copy(c).add(V(Math.sin(s.rag * 18) * 0.03, 0.012, 0.02)); RAG.rotation.set(-Math.PI / 2 + 0.2, 0, s.rag * 3); }
  // Werkzeuge an der Lochwand (Standard)
  tools.saw.visible = tools.screw.visible = tools.cutter.visible = false;
  return s;
}

// ================================================================ HÄNDE
function gripAt(side, center, axis, armFrom, grip = 0.75, thumb = 0.9, back = 0.035, out = 0.022) {
  const A = axis.clone().normalize(); let F = center.clone().sub(armFrom); F.sub(A.clone().multiplyScalar(F.dot(A))).normalize();
  const N = side === 'R' ? A.clone().cross(F) : F.clone().cross(A);
  const P = center.clone().sub(N.clone().multiplyScalar(out)).sub(F.clone().multiplyScalar(back));
  return { P: P.toArray(), F: F.toArray(), N: N.toArray(), grip, thumb };
}
function pinchAt(point, F, N, open = 0) { F = F.clone().normalize(); N = N.clone().normalize(); const P = point.clone().sub(F.clone().multiplyScalar(0.07)).sub(N.clone().multiplyScalar(0.022)); return { P: P.toArray(), F: F.toArray(), N: N.toArray(), grip: lerp(0.45, 0.1, open), thumb: lerp(0.55, 0.15, open) }; }
function pointAt(point, F, N) { return { ...pinchAt(point.clone().add(F.clone().normalize().multiplyScalar(0.02)), F, N), curls: { Index: 0.05, Mid: 0.9, Ring: 0.9, Pinky: 0.9 }, thumb: 0.6 }; }
function placeTool(tool, tip, axis, spin = 0) { tool.visible = true; tool.position.copy(tip); tool.quaternion.copy(qFromTo(V(0, 1, 0), axis)).multiply(qAx(V(0, 1, 0), spin)); }
const ARM_R = V(0.45, 0.98, 0.95), ARM_HI = V(0.35, 2.1, 1.15);
const W2 = (o, x, y, z) => { o.updateMatrixWorld(true); return V(x, y, z).applyMatrix4(o.matrixWorld); };
function hands(t, cam, s) {
  const H = {}; scene.updateMatrixWorld(true);
  const sawHold = (tip, spin) => { const ax = V(0, 0, 1); tools.saw.visible = true; tools.saw.position.copy(tip); tools.saw.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(-1, 0, 0), V(0, 0, 1), V(0, 1, 0))); const g = V(0, 0.245, 0.03).applyMatrix4(tools.saw.matrixWorld); return gripAt('R', g, V(0, 0, 1), V(0.95, 1.05, 0.35), 0.8, 0.9, 0.03, 0.02); };
  // S1: Klebeband andrücken
  if (t >= 1.75 && t < 2.7) { const i = Math.min(2, Math.floor((t - 1.75) / 0.3)); const p = W2(tapes[i], 0.03, 0.002, 0); H.R = pinchAt(p, V(-0.9, -0.42, -0.15), V(-0.3, -0.9, 0.3), 0.3); }
  if (t >= 2.7 && t < 4.0) { const u = seg(t, 2.7, 4.0); const i = Math.min(2, Math.floor(u * 3)); const p = W2(tapes[i], 0.045 - 0.09 * ((u * 3) % 1), 0.002, 0); H.R = pinchAt(p, V(-0.9, -0.42, -0.15), V(-0.3, -0.9, 0.3), 0.6); }
  if (t >= 4.0 && t < 4.85) { const g = W2(UM.U, 0, 0.35, 0); H.R = gripAt('R', g, V(0, 1, 0).transformDirection(UM.U.matrixWorld), g.clone().add(V(0.5, 0.1, 0.25)), t < 4.6 ? 0.75 : lerp(0.75, 0.2, seg(t, 4.6, 4.85)), 0.9, 0.03, 0.012); }
  // S1: Stirn antippen
  if (t >= 5.85 && t < 6.45) { const k = Math.sin(seg(t, 5.9, 6.4) * Math.PI); const p = W2(headPivot, 0, 0.215, 0.1).add(V(0.02, 0, 0.02 + (1 - k) * 0.05)); H.R = pointAt(p, V(-0.35, -0.1, -0.93), V(0, -1, 0.1)); }
  // S1: Schirm abreißen
  if (t >= 8.6 && t < 9.3) { const g = W2(UM.U, 0, 0.05, 0); H.R = gripAt('R', g, V(0, 1, 0).transformDirection(UM.U.matrixWorld), g.clone().add(V(0.5, 0.25, 0.1)), lerp(0.3, 0.8, seg(t, 8.6, 8.75)), 0.9, 0.03, 0.012); }
  // S2: Säge
  if (t >= 10.3 && t < 11.25) { const u = eBk(seg(t, 10.3, 11.2), 0.8); const tip = V(0.425, WY + 0.045, 0.33).add(V(0.45 * (1 - u), 0.25 * (1 - u), 0.15 * (1 - u))); H.R = sawHold(tip); }
  if (t >= 11.25 && t < 12.35) { const cut = seg(t, 11.3, 12.05); const tip = V(0.425, WY + 0.045 - cut * 0.03, 0.47 - 0.14 + 0.05 * Math.sin((t - 11.25) * 16)); H.R = sawHold(tip); }
  // S2: Schellen auflegen, festschrauben
  if (t >= 12.4 && t < 13.35) { const i = t < 12.85 ? 0 : 1; const c = clamps[i]; const p = W2(c, 0, 0, 0.024); H.R = pinchAt(p, V(-0.4, -0.6, -0.7), V(-0.2, -0.95, 0.2), seg(t, i ? 13.15 : 12.65, i ? 13.3 : 12.8)); }
  if (t >= 13.6 && t < 14.85) { const i = t < 14.22 ? 0 : 1; const ax = V(0.12, 1, 0.15).normalize(); const sc = W2(clamps[i], 0.019, 0, 0.0122).addScaledVector(ax, (1 - eBk(seg(t, i ? 14.22 : 13.6, i ? 14.42 : 13.85), 0.6)) * 0.12); placeTool(tools.screw, sc, ax, Math.max(0, t - (i ? 14.42 : 13.85)) * 14); H.R = gripAt('R', sc.clone().addScaledVector(ax, 0.15), ax, sc.clone().add(V(0.55, 0.25, 0.1)), 0.75, 0.9, 0.03, 0.016); }
  // S2: Leiste einschieben
  if (t >= 15.75 && t < 16.65) { const g = W2(LEISTE, 0, 0.43, 0.0); H.R = gripAt('R', g, V(0, 1, 0), V(0.6, 1.25, 0.9), 0.7, 0.85, 0.03, 0.03); }
  // S2: Stock einführen, Schelle festdrehen
  if (t >= 16.65 && t < 17.55) { const g = W2(UM.U, 0, 0.3, 0); H.R = gripAt('R', g, V(0, 1, 0), V(0.6, 1.4, 1.0), 0.75, 0.9, 0.03, 0.012); }
  if (t >= 17.6 && t < 18.75) { const ax = V(1, 0.15, 0.25).normalize(); const kn = W2(clamps[1], 0.022, 0, 0.026).addScaledVector(ax, (1 - eBk(seg(t, 17.6, 17.9), 0.6)) * 0.12); placeTool(tools.screw, kn, ax, Math.max(0, t - 17.9) * 14); H.R = gripAt('R', kn.clone().addScaledVector(ax, 0.15), ax, kn.clone().add(V(0.6, -0.1, 0.25)), 0.75, 0.9, 0.03, 0.016); }
  // S2: Ventilator einschalten
  if (t >= 19.6 && t < 20.2) { const b = W2(FAN.userData.btn, 0, 0.008, 0); const k = Math.sin(seg(t, 19.65, 20.1) * Math.PI); H.R = pointAt(b.add(V(0, (1 - k) * 0.03, 0)), V(0.4, -0.7, -0.6), V(0, -0.6, 0.8)); }
  // S3: Cutter von der Lochwand
  if (t >= 24.6 && t < 27.0) { const p0 = canopyPoint(UM.st, 0, 0.12, V()).applyMatrix4(UM.U.matrixWorld); const ax = V(0.25, 1, 0.35).normalize(); const u = eBk(seg(t, 24.7, 26.9), 0.6); const p = p0.clone().add(V(0.35, 0.3, 0.25).multiplyScalar(1 - u)); placeTool(tools.cutter, p, ax); H.R = gripAt('R', p.clone().addScaledVector(ax, 0.09), ax, ARM_HI, 0.8, 0.9, 0.03, 0.016); }
  if (t >= 27.0 && t < 28.45) { const a = s.slit * Math.PI * 2; const p = canopyPoint(UM.st, a, 0.12, V()).applyMatrix4(UM.U.matrixWorld); const ax = V(0.25, 1, 0.35).normalize(); placeTool(tools.cutter, p, ax, -a); H.R = gripAt('R', p.clone().addScaledVector(ax, 0.09), ax, ARM_HI, 0.8, 0.9, 0.03, 0.016); }
  // S3: Stoff auflegen, Kabelbinder
  if (t >= 28.45 && t < 29.75) { const p = canopyPoint(UM.st, Math.atan2(D_FAN.z, D_FAN.x) + 0.6, 0.16, V()).add(V(0, 0.028 * s.capOn + (1 - s.capOn) * 0.25, 0)).applyMatrix4(UM.U.matrixWorld); H.R = pinchAt(p, V(-0.4, -0.5, -0.75), V(-0.3, -0.9, 0.3), seg(t, 29.45, 29.7)); }
  if (t >= 29.8 && t < 31.0) { const i = Math.min(7, s.tieN); const tp = W2(UM.ties[i], 0, 0.004, 0.03); H.R = pinchAt(tp, V(-0.45, -0.45, -0.77), V(-0.3, -0.9, 0.3), 0.2); }
  if (t >= 31.1 && t < 32.15) { const i = Math.min(7, s.tailCut); const tp = W2(UM.ties[i], 0, 0.004, 0.03); H.R = pinchAt(tp, V(-0.45, -0.45, -0.77), V(-0.3, -0.9, 0.3), 0.1); }
  // Sprühflasche halten
  if (s.spray === 'hand' || s.spray === 'top') { SPRAY.updateMatrixWorld(true); const g = V(0, 0.165, -0.005).applyMatrix4(SPRAY.matrixWorld); const ax = V(0, 1, 0).transformDirection(SPRAY.matrixWorld); H.R = { ...gripAt('R', g, ax, s.spray === 'top' ? ARM_HI : V(1.25, 1.1, 0.7), 0.75, 0.6, 0.03, 0.03), curls: { Index: 0.35 + s.sprayTrig * 0.35, Mid: 0.8, Ring: 0.85, Pinky: 0.85 } }; }
  // S4: Schirm hochziehen / Gelenk / absenken / Fahne
  if (t >= T.s4 && t < 38.6) { const g = W2(UM.U, 0, 0.2, 0); H.R = gripAt('R', g, V(0, 1, 0), V(0.6, 1.5, 1.1), 0.75, 0.9, 0.03, 0.012); }
  if (t >= 38.6 && t < 39.75) { const b = W2(JOINT, 0, 0.535, 0); H.R = pinchAt(b.add(V(0.012, 0.005, 0.01)), V(-0.55, -0.4, -0.73), V(-0.4, -0.85, 0.3), seg(t, 39.45, 39.7)); }
  if (t >= 39.75 && t < 40.75) { const g = W2(UM.U, 0, 0.18, 0); H.R = gripAt('R', g, V(0, 1, 0), V(0.6, 1.5, 1.1), 0.75, 0.9, 0.03, 0.012); }
  if (t >= 40.75 && t < 41.85) { const p = W2(VANE.userData.plate, 0, 0.05, 0); H.R = pinchAt(p, V(-0.5, -0.35, -0.8), V(-0.4, -0.9, 0.2), seg(t, 41.6, 41.85)); }
  if (t >= 41.85 && t < 42.15) { const p = W2(VANE.userData.plate, 0.05, 0, 0); const k = Math.sin(seg(t, 41.85, 42.15) * Math.PI); H.R = pointAt(p.add(V(0.02 * (1 - k), 0, 0)), V(-0.8, -0.3, -0.5), V(0, -0.3, 0.95)); }
  // S4: Rucksack nach links schieben
  if (t >= 49.95 && t < 50.95) { const p = W2(BP, 0.175, 0.25, 0.02); H.R = { P: p.clone().add(V(0.03, 0, 0.0)).toArray(), F: [-0.25, 0.55, -0.8], N: [-1, 0, 0.1], grip: 0.12, thumb: 0.2 }; }
  // S5: Sensor aus der Kiste, halten, aufkleben
  if (t >= 52.85 && t < 54.9) { const p = W2(SENSOR, 0.0, 0.008, 0.017); H.R = pinchAt(p, V(-0.85, -0.35, -0.3), V(-0.2, -0.95, 0.25), 0); }
  if (t >= 59.0 && t < 59.95) { const p = W2(SENSOR, 0, 0.008, 0.018); H.R = pinchAt(p, V(-0.35, -0.45, -0.82), V(-0.2, -0.95, 0.25), seg(t, 59.75, 59.95)); }
  if (t >= 60.3 && t < 61.6) { const pr = Math.max(0, Math.sin(seg(t, 60.45, 61.2) * Math.PI)); const p = W2(SENSOR, 0, 0.018 + (1 - pr) * 0.025, 0); H.R = pointAt(p, V(-0.2, -0.85, -0.5), V(0, -0.4, 0.9)); }
  if (t >= 61.6 && t < 63.0) { const p = W2(MOTOR, 0.04, 0.0, 0.0); H.R = pinchAt(p, V(-0.75, -0.2, -0.62), V(-0.2, -0.95, 0.2), seg(t, 62.7, 63.0)); }
  if (t >= 63.0 && t < 63.8) { const p = W2(UM.runner, 0.016, -0.02, 0.006); H.R = pinchAt(p, V(-0.6, -0.2, -0.77), V(-0.2, -0.95, 0.2), 0.1); }
  if (t >= 63.8 && t < 64.7) { const p = W2(PBANK, 0, 0.06, 0); H.R = pinchAt(p, V(-0.6, -0.6, 0.5), V(-0.6, -0.2, 0.75), seg(t, 64.5, 64.7)); }
  if (t >= 64.7 && t < 65.4) { const p = V(0.162, 0.195, 0).lerp(V(0.162, 0.195, 0), 0).applyMatrix4(BP.matrixWorld).add(V(0, 0.015, 0)); H.R = pinchAt(p, V(-0.6, -0.6, 0.5), V(-0.6, -0.2, 0.75), 0); }
  if (s.rag !== null && s.rag !== undefined && RAG.visible) { const p = RAG.position.clone().add(V(0, 0.01, 0)); H.R = { ...pinchAt(p, V(-0.3, -0.7, -0.65), V(0, -1, 0.1), 0), grip: 0.3, thumb: 0.3 }; }
  // Payoff: Becher + Leine
  if (s.loc === 'yard' && cam.ego) { const cp = V(...cam.pos), tg = V(...cam.t); const fw = tg.clone().sub(cp); fw.y = 0; fw.normalize(); const rt = fw.clone().cross(V(0, 1, 0)).normalize();
    const cupC = cp.clone().addScaledVector(fw, 0.42).addScaledVector(rt, 0.19).add(V(0, -0.42, 0)); CUP.visible = true; CUP.position.copy(cupC).add(V(0, -0.065, 0)); CUP.rotation.set(0, 0, 0);
    H.R = gripAt('R', cupC, V(0, 1, 0), cupC.clone().addScaledVector(rt, 0.15).addScaledVector(fw, -0.45).add(V(0, -0.2, 0)), 0.55, 0.65, 0.0, 0.04);
    const lh = cp.clone().addScaledVector(fw, 0.15).addScaledVector(rt, -0.12).add(V(0, -0.85, 0)); LEASH_HANDLE.visible = true; LEASH_HANDLE.position.copy(lh); LEASH_HANDLE.quaternion.copy(qFromTo(V(0, 0, 1), rt));
    H.L = gripAt('L', lh.clone().add(V(0, 0.05, 0)), rt, lh.clone().addScaledVector(rt, -0.15).addScaledVector(fw, -0.45).add(V(0, -0.2, 0)), 0.8, 0.9, 0.0, 0.02);
    DOG.D.updateMatrixWorld(true); const col = V(0, 0.1, 0.27).applyMatrix4(DOG.body.matrixWorld); setLeash(lh.clone().add(V(0, -0.06, 0)), col); }
  // Sicherheitsregeln
  const cp = V(...cam.pos);
  for (const k of ['R', 'L']) if (H[k]) { const P = V(...H[k].P), F = V(...H[k].F).normalize();
    if (P.distanceTo(cp) > 1.25 || P.distanceTo(cp) < 0.3) { delete H[k]; continue; }
    if ([0, 0.15, 0.3, 0.45].some(d => P.clone().sub(F.clone().multiplyScalar(d)).distanceTo(cp) < 0.2) || [0.5, 0.6, 0.7, 0.8, 0.9, 1.0].some(d => P.clone().sub(F.clone().multiplyScalar(d)).distanceTo(cp) < 0.15)) delete H[k]; }
  if (cam.noHands) return {};
  return H;
}

// ================================================================ v2: DURCHGEHENDE KAMERA PRO STUFE (Ian 30.11.)
// Schlüsselpunkte [t, pos, ziel, fov]; Catmull-Rom dazwischen, Schnitte nur an Stufengrenzen / Röntgen-Einschub / Payoff.
const K = (t, p, tg, f) => ({ t, p, tg, f });
const PATHS = [
  [0, T.s2, [K(0.0, [-0.45, 1.25, 1.45], [0.3, 0.92, 0.45], 46), K(1.4, [-0.25, 1.38, 0.95], [0.12, 1.2, 0.36], 42), K(2.7, [-0.22, 1.32, 0.82], [0.12, 1.18, 0.36], 40), K(4.0, [-0.7, 1.6, 1.9], [0.12, 1.55, 0.36], 50), K(5.6, [-0.55, 1.5, 1.7], [0.12, 1.4, 0.36], 48), K(6.5, [-0.18, 1.15, 0.85], [0.12, 1.08, 0.38], 40), K(7.6, [-0.35, 1.5, 1.75], [0.0, 1.2, 0.36], 52), K(8.9, [-0.3, 1.4, 1.45], [-0.35, 1.12, 0.36], 50), K(10.25, [0.15, 1.35, 1.7], [0.05, 1.15, 0.36], 54)]],
  [T.s2, T.s3, [K(10.25, [-0.05, 1.3, 1.15], [0.38, 0.9, 0.45], 44), K(11.8, [0.12, 1.12, 0.86], [0.42, 0.86, 0.45], 38), K(12.7, [0.55, 1.12, 0.62], [0.86, 0.84, 0.27], 36), K(13.9, [0.55, 1.18, 0.66], [0.84, 0.84, 0.27], 38), K(14.8, [0.6, 1.18, 0.68], [0.92, 0.84, 0.27], 38), K(15.4, [-0.6, 1.4, 1.5], [-0.1, 1.05, 0.33], 48), K(16.3, [-0.45, 1.45, 0.95], [0, 1.3, 0.27], 44), K(17.2, [-0.5, 1.6, 1.0], [0, 1.5, 0.29], 44), K(18.3, [-0.3, 1.5, 0.75], [0.02, 1.38, 0.29], 38), K(19.3, [-0.1, 1.75, 2.1], [0.3, 1.65, 0.5], 54), K(19.95, [0.3, 1.78, 1.75], [0.7, 1.65, 0.9], 50), K(20.9, [-0.1, 1.5, 1.3], [0, 1.95, 0.29], 54), K(22.0, [-0.3, 1.6, 2.2], [0, 1.45, 0.3], 54), K(23.25, [-0.7, 1.5, 1.8], [-0.15, 1.25, 0.2], 52)]],
  [T.s3, T.s4, [K(23.25, [-0.55, 1.7, 2.0], [0, 1.6, 0.3], 52), K(24.6, [-0.45, 2.3, 1.1], [0, 2.05, 0.29], 46), K(26.4, [-0.15, 2.6, 0.8], [0, 2.1, 0.29], 42), K(28.2, [0.12, 2.7, 0.72], [0, 2.1, 0.29], 42), K(29.4, [-0.4, 2.45, 0.95], [0, 2.12, 0.29], 40), K(30.6, [-0.3, 2.3, 0.65], [0.03, 2.13, 0.32], 38), K(31.9, [-0.35, 2.3, 0.7], [0, 2.13, 0.29], 38), K(33.0, [-0.6, 1.95, 2.0], [0, 1.75, 0.3], 52), K(33.9, [-0.45, 2.2, 0.85], [0, 2.12, 0.29], 38), K(35.0, [-0.2, 1.55, 1.7], [0.25, 1.45, 0.55], 54), K(36.2, [0.0, 1.2, 1.1], [0, 1.05, 0.42], 40), K(37.7, [-0.5, 1.5, 1.6], [0, 1.35, 0.3], 48)]],
  [T.s4, T.s5, [K(37.7, [-0.45, 1.65, 1.2], [0, 1.65, 0.29], 50), K(39.0, [-0.3, 1.55, 0.72], [0, 1.47, 0.29], 38), K(40.3, [-0.5, 1.75, 1.25], [0, 1.68, 0.29], 48), K(41.3, [-0.15, 1.52, 0.82], [0.03, 1.42, 0.34], 36), K(42.3, [-0.25, 1.48, 0.72], [0.04, 1.42, 0.36], 34), K(43.6, [-0.5, 1.8, 2.2], [0.1, 1.65, 0.4], 54), K(44.5, [-0.05, 1.5, 0.95], [0.03, 1.42, 0.36], 36), K(45.8, [-0.8, 1.75, 1.7], [0, 1.75, 0.3], 52), K(47.0, [0.0, 1.6, 1.65], [0.15, 1.6, 0.45], 52), K(48.3, [-0.2, 1.35, 1.3], [0, 1.2, 0.38], 44), K(49.6, [-0.3, 1.9, 1.2], [-0.05, 1.98, 0.3], 44), K(50.5, [0.1, 1.5, 1.3], [-0.15, 1.35, 0.3], 50), K(51.3, [-0.2, 1.8, 2.2], [-0.5, 1.7, 0.3], 54), K(52.6, [-0.45, 2.0, 1.1], [-0.82, 2.05, 0.33], 44)]],
  [T.s5, 54.9, [K(52.6, [0.25, 1.35, 1.2], [0.66, 1.0, 0.3], 46), K(53.6, [0.35, 1.3, 0.95], [0.62, 1.15, 0.4], 40), K(54.9, [0.45, 1.25, 0.82], [0.66, 1.16, 0.4], 36)]],
  [59.0, T.pay, [K(59.0, [-0.3, 2.45, 0.85], [0, 2.3, 0.29], 40), K(60.9, [-0.28, 2.5, 0.75], [0, 2.34, 0.29], 34), K(61.9, [-0.3, 1.68, 0.75], [0, 1.56, 0.29], 36), K(63.3, [-0.3, 1.8, 0.75], [0, 1.74, 0.29], 36), K(64.2, [0.6, 1.55, 0.95], [0.16, 1.08, 0.33], 40), K(65.0, [0.65, 1.5, 0.85], [0.17, 1.06, 0.33], 36), K(66.1, [-0.3, 2.5, 0.8], [0.04, 2.34, 0.29], 38), K(66.9, [-0.6, 1.95, 2.1], [0, 1.8, 0.3], 52), K(67.7, [-0.35, 2.55, 0.8], [0, 2.34, 0.29], 36), K(68.95, [-0.7, 1.9, 2.0], [0, 1.8, 0.3], 52)]],
];
const cr = (p0, p1, p2, p3, u) => { const u2 = u * u, u3 = u2 * u; return 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (-p0 + 3 * p1 - 3 * p2 + p3) * u3); };
function pathAt(keys, t) {
  let i = 0; while (i < keys.length - 2 && t >= keys[i + 1].t) i++;
  const a = keys[Math.max(0, i - 1)], b = keys[i], c = keys[i + 1] || b, d = keys[Math.min(keys.length - 1, i + 2)];
  let u = cl((t - b.t) / Math.max(1e-3, c.t - b.t)); u = u * u * (3 - 2 * u) * 0.55 + u * 0.45; // sanftes Atmen an den Punkten
  const mix = (k) => [0, 1, 2].map(j => cr(a[k][j], b[k][j], c[k][j], d[k][j], u));
  return { pos: mix('p'), t: mix('tg'), fov: cr(a.f, b.f, c.f, d.f, u) };
}
function camAt(t) {
  const old = camAtOld(t);
  const P = PATHS.find(([a, b]) => t >= a && t < b);
  if (!P) return old;
  const c = pathAt(P[2], t);
  c.pos[0] += Math.sin(t * 0.9) * 0.008; c.pos[1] += Math.sin(t * 1.3 + 1) * 0.006; // leichtes Handkamera-Atmen
  c.shot = old.shot; c.ego = false; c.noHands = false; return c;
}

// ================================================================ KAMERA
const Cm = (p, t, fov) => ({ p, t, fov });
const SH = [];
function mv(A, type, k) {
  const P = V(...A.p), Tg = V(...A.t);
  if (type === 'push') return { p: P.lerp(Tg, k).toArray(), t: A.t, fov: A.fov };
  if (type === 'pull') return { p: P.clone().sub(Tg).multiplyScalar(1 + k).add(Tg).toArray(), t: A.t, fov: A.fov };
  if (type === 'orbit') { const d = P.clone().sub(Tg); d.applyAxisAngle(V(0, 1, 0), k); return { p: Tg.clone().add(d).toArray(), t: A.t, fov: A.fov }; }
  if (type === 'slide') { const f = Tg.clone().sub(P).normalize(); const r = f.cross(V(0, 1, 0)).normalize().multiplyScalar(k); return { p: P.add(r).toArray(), t: Tg.add(r).toArray(), fov: A.fov }; }
  if (type === 'crane') return { p: P.add(V(0, k, 0)).toArray(), t: A.t, fov: A.fov };
}
const shot = (t0, t1, A, B, fly = 0, o = {}) => SH.push({ t0, t1, A, B: Array.isArray(B) ? mv(A, B[0], B[1]) : B, fly, o });
const LW = (x, y) => Cm([x + 0.1, y - 0.04, 0.32], [x, y + 0.02, -0.27], 42);
const UTOP = 2.1, UCL = 1.36, SZ = 0.33 - 0.072 + SHAFT_Z; // Schirm-Oberseite (Stufe 2/3), Schellenhöhe, Stock-z
// STUFE 1
shot(0.0, 1.3, Cm([0.75, 1.32, 1.5], [0.15, 0.98, 0.42], 46), ['slide', -0.12]);
shot(1.3, 2.7, Cm([0.48, 1.42, 0.82], [0.12, 1.24, 0.36], 40), ['orbit', 0.3]);
shot(2.7, 4.1, Cm([0.62, 1.55, 1.55], [0.1, 1.55, 0.36], 50), ['pull', 0.18]);
shot(4.1, 5.0, Cm([-0.55, 1.95, 1.45], [0.1, 1.6, 0.36], 50), ['crane', -0.15]);
shot(5.0, 5.8, Cm([0.95, 1.25, 1.25], [0.12, 1.5, 0.36], 52), ['orbit', 0.28]);
shot(5.8, 7.15, Cm([0.72, 1.12, 0.62], [0.12, 1.08, 0.38], 40), ['push', 0.08]);
shot(7.15, 8.6, Cm([0.35, 1.6, 2.05], [-0.35, 1.25, 0.36], 54), ['orbit', 0.2]);
shot(8.6, 9.3, Cm([0.2, 1.35, 1.35], [-0.4, 1.18, 0.36], 52), ['crane', 0.08]);
shot(9.3, T.s2, Cm([0.75, 1.3, 1.6], [0.05, 1.12, 0.36], 54), ['slide', 0.1]);
// STUFE 2
shot(T.s2, 11.25, LW(0.46, 1.5), ['push', 0.08], 0.35);
shot(11.25, 12.35, Cm([0.62, 1.12, 0.82], [0.4, 0.9, 0.45], 46), ['orbit', 0.2], 0.3);
shot(12.35, 13.6, Cm([-0.02, 1.5, 0.66], [-0.02, WY, 0.33], 42), ['slide', 0.06]);
shot(13.6, 14.85, Cm([-0.3, 1.3, 0.8], [0.13, WY + 0.04, 0.28], 40), ['push', 0.08]);
shot(14.85, 15.75, Cm([0.55, 1.4, 1.55], [-0.15, 1.05, 0.33], 48), ['pull', 0.12]);
shot(15.75, 16.65, Cm([0.72, 1.45, 0.62], [0, 1.32, 0.27], 42), ['crane', -0.06]);
shot(16.65, 17.55, Cm([-0.5, 1.62, 0.98], [0, 1.55, SZ], 44), ['orbit', 0.22]);
shot(17.55, 18.75, Cm([-0.28, 1.52, 0.85], [0.06, UCL + 0.04, SZ], 46), ['push', 0.06]);
shot(18.75, 20.2, Cm([1.4, 1.82, 1.95], [0.35, 1.6, 0.6], 56), ['slide', 0.1]);
shot(20.2, 21.65, Cm([0.55, 1.45, 1.1], [0, 2.0, SZ], 52), ['push', 0.08]);
shot(21.65, 22.45, Cm([0.25, 1.62, 2.15], [0, 1.5, 0.3], 54), ['orbit', -0.2]);
shot(22.45, T.s3, Cm([-0.95, 1.5, 1.35], [-0.15, 1.3, 0.2], 50), ['slide', 0.1]);
// STUFE 3
shot(T.s3, 24.3, Cm([0.65, 1.7, 2.0], [0, 1.6, 0.3], 52), ['crane', 0.08]);
shot(24.3, 25.3, Cm([0.62, 2.38, 0.98], [0, UTOP - 0.02, SZ], 44), ['orbit', 0.25], 0, { diagram: 1 });
shot(25.3, 26.2, Cm([-0.62, 2.25, 1.02], [0, UTOP - 0.02, SZ], 44), ['crane', 0.06], 0, { diagram: 1 });
shot(26.2, 27.0, LW(0.26, 1.5), ['slide', 0.04], 0.35);
shot(27.0, 28.45, Cm([0.12, 2.72, 0.66], [0, UTOP, SZ], 42), ['orbit', 0.4], 0.35);
shot(28.45, 29.75, Cm([0.58, 2.45, 0.98], [0, UTOP + 0.02, SZ], 40), ['crane', -0.06]);
shot(29.75, 31.0, Cm([0.35, 2.38, 0.78], [0.03, UTOP + 0.03, SZ + 0.03], 42), ['orbit', 0.3]);
shot(31.0, 32.15, Cm([-0.36, 2.3, 0.66], [0, UTOP + 0.03, SZ], 34), ['slide', 0.05]);
shot(32.15, 33.05, Cm([0.95, 1.95, 1.95], [0, 1.75, 0.3], 52), ['push', 0.08]);
shot(33.05, 33.95, Cm([0.58, 2.2, 0.72], [0, UTOP + 0.02, SZ], 36), ['orbit', -0.25], 0, { airflow: 1 });
shot(33.95, 34.75, Cm([-0.45, 1.6, 1.85], [0.3, 1.45, 0.6], 54), ['slide', 0.1]);
shot(34.75, 35.5, Cm([0.15, 1.32, 1.45], [0, 1.32, 0.3], 46), ['crane', 0.05]);
shot(35.5, 36.6, Cm([0.32, 1.25, 1.08], [0, 1.05, 0.42], 36), ['push', 0.08], 0, { wetLabel: 1 });
shot(36.6, T.s4, Cm([-0.72, 1.62, 1.72], [0, 1.4, 0.3], 50), ['orbit', 0.2]);
// STUFE 4
shot(T.s4, 38.6, Cm([0.5, 1.62, 1.12], [0, 1.68, SZ], 50), ['pull', 0.1]);
shot(38.6, 39.75, Cm([-0.3, 1.56, 0.72], [0, 1.47, SZ], 36), ['orbit', -0.2]);
shot(39.75, 40.75, Cm([-0.62, 1.75, 1.28], [0, 1.68, SZ], 48), ['crane', -0.08]);
shot(40.75, 41.85, Cm([0.5, 1.52, 0.8], [0.02, 1.42, 0.34], 34), ['push', 0.08]);
shot(41.85, 42.75, Cm([-0.28, 1.48, 0.7], [0.04, 1.4, 0.36], 30), ['slide', 0.04]);
shot(42.75, 44.0, Cm([1.25, 1.82, 2.15], [0.1, 1.65, 0.4], 54), ['orbit', -0.2]);
shot(44.0, 44.9, Cm([0.62, 1.48, 0.88], [0.03, 1.42, 0.36], 34), ['push', 0.08], 0, { vaneArrow: 1 });
shot(44.9, 46.4, Cm([-0.85, 1.72, 1.65], [0, 1.75, 0.3], 52), ['orbit', 0.35], 0, { lever: 1 });
shot(46.4, 47.2, Cm([1.05, 1.55, 1.55], [0.1, 1.65, 0.4], 52), ['slide', 0.08]);
shot(47.2, 48.05, Cm([0.4, 1.4, 1.3], [0, 1.25, 0.38], 44), ['crane', 0.05]);
shot(48.05, 48.95, Cm([0.85, 1.72, 1.65], [0.3, 1.6, 0.6], 50), ['pull', 0.1]);
shot(48.95, 49.95, Cm([0.38, 1.92, 1.05], [-0.05, 1.98, 0.3], 42), ['orbit', 0.2]);
shot(49.95, 50.65, Cm([0.62, 1.45, 1.22], [-0.15, 1.3, 0.3], 50), ['slide', -0.08]);
shot(50.65, 51.45, Cm([0.2, 1.78, 2.25], [-0.5, 1.7, 0.3], 54), ['push', 0.06]);
shot(51.45, T.s5, Cm([-0.5, 2.0, 1.02], [-0.85, 2.05, 0.33], 42), ['orbit', -0.2]);
// STUFE 5
shot(T.s5, 53.6, Cm([0.3, 1.45, 1.15], [0.66, 1.0, 0.28], 46), ['orbit', -0.2]);
shot(53.6, 54.9, Cm([0.98, 1.3, 0.85], [0.6, 1.18, 0.4], 42), ['orbit', 0.3]);
shot(54.9, 56.4, Cm([WX + 0.05, 1.5 + 0.5, 0.45], [WX, 1.5, 0], 40), ['orbit', 0.2], 0, { ws: 1 });
shot(56.4, 57.8, Cm([WX + 0.3, 1.5 + 0.42, 0.42], [WX, 1.52, 0], 38), ['push', 0.08], 0, { ws: 1 });
shot(57.8, 59.0, Cm([WX - 0.3, 1.5 + 0.45, 0.4], [WX + 0.02, 1.52, 0], 38), ['slide', 0.05], 0, { ws: 1 });
const TIP = 0.82 + 0.1 + 0.555 + 0.866; // Sensor-Höhe Welt
shot(59.0, 60.3, Cm([0.46, TIP + 0.13, 0.78], [0, TIP - 0.02, SZ], 38), ['crane', -0.05]);
shot(60.3, 61.6, Cm([-0.16, TIP + 0.08, 0.5], [0, TIP, SZ], 28), ['orbit', 0.3]);
shot(61.6, 63.0, Cm([0.42, 1.6, 0.72], [0, 1.55, SZ], 32), ['push', 0.08]);
shot(63.0, 63.8, Cm([-0.32, 1.78, 0.72], [0, 1.72, SZ], 36), ['crane', 0.05]);
shot(63.8, 64.7, Cm([0.78, 1.22, 0.78], [0.16, 1.0, 0.33], 36), ['orbit', 0.2]);
shot(64.7, 65.6, Cm([0.62, 1.3, 0.78], [0.17, 1.06, 0.33], 34), ['push', 0.08]);
shot(65.6, 66.35, Cm([-0.32, TIP + 0.16, 0.78], [0.04, TIP, SZ], 38), ['push', 0.06]);
shot(66.35, 67.3, Cm([0.85, 1.95, 2.05], [0, 1.8, 0.3], 52), ['orbit', 0.25]);
shot(67.3, 68.1, Cm([-0.38, TIP + 0.2, 0.78], [0, TIP, SZ], 36), ['slide', 0.04]);
shot(68.1, T.pay, Cm([-0.82, 1.9, 1.95], [0, 1.8, 0.3], 52), ['crane', 0.1]);
// PAYOFF Hinterhof (Ego-Sicht + Hundehöhe)
const Y = (x, y, z) => [CX + x, y, z];
shot(T.pay, 70.4, Cm(Y(0.05, 1.62, 4.6), Y(0.12, 0.25, 3.0), 62), Cm(Y(0.05, 1.62, 3.6), Y(0.12, 0.25, 2.0), 62), 0, { yard: 1, ego: 1 });
shot(70.4, 71.7, Cm(Y(0, 1.62, 3.2), Y(0.05, 2.6, 2.75), 74), Cm(Y(0, 1.62, 2.7), Y(0.1, 2.6, 2.2), 74), 0, { yard: 1, ego: 1, up: 1 });
shot(71.7, 72.65, Cm(Y(0, 1.62, 0.2), Y(0, 2.1, -3), 66), Cm(Y(0, 1.62, -1.2), Y(0, 2.3, -3.6), 66), 0, { yard: 1, ego: 1 });
shot(72.65, 74.1, Cm(Y(0, 1.62, -2.0), Y(0.02, 2.8, -2.35), 74), ['orbit', 0.15], 0, { yard: 1, ego: 1, up: 1 });
shot(74.1, 74.9, Cm(Y(0.75, 0.55, -0.85), Y(0.28, 0.5, -2.25), 50), ['slide', 0.06], 0, { yard: 1 });
shot(74.9, 75.65, Cm(Y(0.62, 0.78, -1.45), Y(0.38, 0.68, -1.98), 40), ['push', 0.06], 0, { yard: 1 });
shot(75.65, 76.6, Cm(Y(1.1, 0.7, -0.95), Y(0.3, 0.45, -2.2), 52), ['orbit', 0.2], 0, { yard: 1 });
shot(76.6, T.end, Cm(Y(0, 1.62, -2.0), Y(0.05, 2.8, -2.4), 74), ['orbit', -0.15], 0, { yard: 1, ego: 1, up: 1 });
// SCHLUSS: Heldenshot vor der Werkbank, Hund davor, keine Arme
shot(T.end, 79.3, Cm([1.3, 1.15, 3.1], [0.08, 1.12, 0.65], 52), ['orbit', -0.18], 0, { hero: 1 });
shot(79.3, 80.4, Cm([-0.6, 0.75, 3.0], [0.08, 1.12, 0.65], 52), ['push', 0.06], 0, { hero: 1 });
shot(80.4, 81.6, Cm([0.35, 0.85, 3.2], [0.1, 1.12, 0.65], 50), ['push', 0.08], 0, { hero: 1 });

function camAtOld(t) {
  let i = SH.findIndex(s => t >= s.t0 && t < s.t1); if (i < 0) i = SH.length - 1;
  const s = SH[i]; const u0 = t - s.t0; let c;
  if (s.fly && u0 < s.fly && i > 0) { const prev = SH[i - 1].B; const u = eIO(u0 / s.fly); const p = L(prev.p, s.A.p, u); const d = Math.hypot(...s.A.p.map((v, k) => v - prev.p[k])); p[1] += Math.sin(u * Math.PI) * Math.min(0.3, d * 0.15); c = { pos: p, t: L(prev.t, s.A.t, u), fov: lerp(prev.fov, s.A.fov, u), fly: true }; }
  else { const u = cl((u0 - s.fly) / (s.t1 - s.t0 - s.fly)); const e = s.o.ego ? u : eOut(u); c = { pos: L(s.A.p, s.B.p, e), t: L(s.A.t, s.B.t, e), fov: lerp(s.A.fov, s.B.fov, e) }; }
  if (s.o.ego) { c.pos = c.pos.slice(); c.pos[1] += Math.sin(t * 11) * 0.012; c.pos[0] += Math.sin(t * 5.5) * 0.008; }
  c.shot = s; c.ego = !!s.o.ego; c.noHands = !!s.o.hero; return c;
}

// ================================================================ OVERLAYS
const STAGES = [[0, 1, 'BASECAP'], [T.s2, 2, 'RUCKSACK'], [T.s3, 3, 'DOPPELDACH'], [T.s4, 4, 'WINDFAHNE'], [T.s5, 5, 'REGENSENSOR']];
const proj = (p, w, h) => { const q = p.clone().project(camera); return [(q.x + 1) / 2 * w, (1 - q.y) / 2 * h]; };
const txt = (g, s, x, y, size, col = '#fff', align = 'center') => { g.save(); g.font = `900 ${size}px "DejaVu Sans", sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.lineWidth = size * 0.16; g.strokeStyle = 'rgba(0,0,0,0.75)'; g.strokeText(s, x, y); g.fillStyle = col; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 10; g.fillText(s, x, y); g.restore(); };
function arrow(g, x0, y0, x1, y1, col, wd = 14) { const a = Math.atan2(y1 - y0, x1 - x0); g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 8; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - Math.cos(a) * wd * 1.6, y1 - Math.sin(a) * wd * 1.6); g.stroke(); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(a - 0.5) * wd * 3, y1 - Math.sin(a - 0.5) * wd * 3); g.lineTo(x1 - Math.cos(a + 0.5) * wd * 3, y1 - Math.sin(a + 0.5) * wd * 3); g.fill(); g.restore(); }
function overlay(t, cam, s) {
  return (g, w, h) => {
    if (t < T.pay) { let st = STAGES[0]; for (const S2 of STAGES) if (t >= S2[0]) st = S2; const pop = 1 + 0.35 * Math.max(0, 1 - (t - st[0]) / 0.35);
      g.save(); g.translate(64, 250); g.scale(pop, pop); g.font = '900 64px "DejaVu Sans", sans-serif'; g.textBaseline = 'middle'; const tx = 'STUFE ' + st[1], tw = g.measureText(tx).width; g.font = '800 34px "DejaVu Sans", sans-serif'; const sw = g.measureText(st[2]).width;
      g.fillStyle = 'rgba(10,12,18,0.55)'; g.beginPath(); g.roundRect(-18, -46, Math.max(tw, sw) + 36, 140, 18); g.fill();
      g.font = '900 64px "DejaVu Sans", sans-serif'; g.fillStyle = '#ffd21a'; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 12; g.fillText(tx, 0, 2); g.font = '800 34px "DejaVu Sans", sans-serif'; g.fillStyle = '#fff'; g.fillText(st[2], 0, 64); g.restore(); }
    const o = cam.shot.o;
    // Wind-Pfeile (Ventilator an)
    if (s.wind > 0.5 && !o.diagram && !o.ws && (t >= 20.2 && t < 21.65 || t >= 42.75 && t < 44.0 || t >= 32.15 && t < 33.05)) { const c = V(0, 1.95, SZ).add(D_FAN.clone().multiplyScalar(0.55)); const [x0, y0] = proj(c, w, h), [x1, y1] = proj(c.clone().add(WINDDIR.clone().multiplyScalar(0.35)), w, h); const k = (t * 2) % 1; for (let i = 0; i < 3; i++) arrow(g, x0, y0 - 70 + i * 70, lerp(x0, x1, 0.4 + 0.6 * k), lerp(y0, y1, 0.4 + 0.6 * k) - 70 + i * 70, '#7fd6ff', 12); txt(g, 'WIND', x0, y0 - 160, 58, '#7fd6ff'); }
    // Doppeldach-Schema
    if (o.diagram) { const cx = w / 2, cy = 640, k = eOut(seg(t, cam.shot.t0, cam.shot.t0 + 0.3)); g.save(); g.globalAlpha = k; g.fillStyle = 'rgba(10,14,22,0.72)'; g.beginPath(); g.roundRect(cx - 400, cy - 250, 800, 420, 30); g.fill(); g.lineCap = 'round';
      g.strokeStyle = '#3f74e6'; g.lineWidth = 22; g.beginPath(); g.arc(cx, cy + 250, 330, Math.PI + 0.45, Math.PI * 1.5 - 0.12); g.stroke(); g.beginPath(); g.arc(cx, cy + 250, 330, Math.PI * 1.5 + 0.12, Math.PI * 2 - 0.45); g.stroke();
      g.strokeStyle = '#6a98ff'; g.beginPath(); g.arc(cx, cy + 220, 330, Math.PI * 1.5 - 0.3, Math.PI * 1.5 + 0.3); g.stroke(); g.restore();
      const u = (t * 1.3) % 1; for (const sx of [-1, 1]) arrow(g, cx + sx * 150, cy + 150, cx + sx * lerp(130, 20, u), cy + lerp(110, -130, u) , '#7fd6ff', 12); arrow(g, cx, cy - 40, cx, cy - 200 - u * 20, '#7fd6ff', 12);
      txt(g, 'STURMSCHIRM', cx, cy + 210, 50, '#ffd21a'); txt(g, 'Wind entweicht durch den Spalt', cx, cy + 270, 34); }
    if (o.airflow) { const p = canopyPoint(UM.st, 0, 0.13, V()).applyMatrix4(UM.U.matrixWorld); const [x, y] = proj(p, w, h); const u = (t * 1.6) % 1; arrow(g, x - 160, y + 120, x - 30, lerp(y + 30, y - 160, u), '#7fd6ff', 12); arrow(g, x + 160, y + 120, x + 30, lerp(y + 30, y - 160, u), '#7fd6ff', 12); txt(g, 'LUFT RAUS', x, y - 250, 60, '#7fd6ff'); }
    if (o.wetLabel) { const k = eOut(seg(t, 35.7, 35.95)); g.save(); g.globalAlpha = k; txt(g, 'NASS!', w / 2, 560, 110, '#ff3b30'); g.restore(); }
    if (o.vaneArrow) { const p = W2(VANE.userData.plate, 0, 0, 0); const [x, y] = proj(p, w, h); const [x2, y2] = proj(p.clone().add(WINDDIR.clone().multiplyScalar(0.15)), w, h); arrow(g, x, y, x + (x2 - x) * 1.0, y + (y2 - y) * 1.0, '#ff7a00', 16); txt(g, 'FAHNE NACH HINTEN', w / 2, 520, 56, '#ff9a2a'); }
    if (o.lever) { const pv = W2(JOINT, 0, 0.535, 0), pl = W2(VANE.userData.plate, 0, 0, 0), top = W2(UM.U, 0, 0.84, 0); const [px, py] = proj(pv, w, h), [lx, ly] = proj(pl, w, h), [tx, ty] = proj(top, w, h); const [lx2, ly2] = proj(pl.clone().add(WINDDIR.clone().multiplyScalar(0.12)), w, h), [tx2, ty2] = proj(top.clone().add(D_FAN.clone().multiplyScalar(0.25)), w, h);
      g.save(); g.strokeStyle = 'rgba(255,255,255,0.85)'; g.setLineDash([16, 12]); g.lineWidth = 6; g.beginPath(); g.moveTo(lx, ly); g.lineTo(tx, ty); g.stroke(); g.restore(); g.save(); g.fillStyle = '#ffd21a'; g.beginPath(); g.arc(px, py, 18, 0, 7); g.fill(); g.restore(); arrow(g, lx, ly, lx2, ly2, '#ff7a00', 14); arrow(g, tx, ty, tx2, ty2, '#7fd6ff', 16); txt(g, 'HEBEL', px + 120, py, 50, '#ffd21a', 'left'); }
    if (o.ws) { txt(g, 'WINDSCHUTZSCHEIBE', w / 2, 520, 54); txt(g, 'INFRAROT', w / 2, 1270, 64, '#ff5a5a'); if (t >= 57.0) txt(g, 'LICHT WEG = REGEN', w / 2, 1360, 50, '#7fd6ff'); }
  };
}

// ================================================================ PRO FRAME
const base = { lamp: lamp.intensity, sun: sun.intensity, front: front.intensity, env: scene.environmentIntensity, hemi: null };
let hemi = null; scene.traverse(o => { if (o.isHemisphereLight && o !== yFill) hemi = o; }); base.hemi = hemi ? hemi.intensity : 1.15;
const workBg = scene.background, yardBg = new THREE.Color('#8f99a6'), wsBg = new THREE.Color('#0b1220');
window.frameCfg = t => {
  const cam = camAt(t);
  const s = apply(t);
  const yard = !!cam.shot.o.yard, ws = !!cam.shot.o.ws;
  YARD.visible = yard; WSET.visible = ws; window.GARAGE.visible = !yard && !ws;
  scene.background = yard ? yardBg : ws ? wsBg : workBg;
  lamp.intensity = yard || ws ? 0 : base.lamp; sun.intensity = yard || ws ? 0 : base.sun * (t >= 48.95 && t < 49.95 ? 1.6 : 1); front.intensity = ws ? 0.3 : base.front;
  yLight.intensity = yard ? 2.0 : 0; yFill.intensity = yard ? 1.1 : 0; if (hemi) hemi.intensity = yard ? 0.5 : ws ? 0.3 : base.hemi; wsLight.intensity = ws ? 6 : 0;
  // Werkbank-Props in anderen Orten ausblenden
  const work = !yard && !ws; [BP, FAN, HLAMP, CRATE, SPRAY, tools.saw, tools.screw, tools.cutter].forEach(o => { if (!work) o.visible = false; }); if (!work) headRoot.visible = false; CRATE.visible = work && t >= T.s5 - 0.01 && t < 54.9;
  if (ws) updateWS(t < 56.55 ? 0 : seg(t, 56.55, 57.0) + (t > 57.0 ? 1 : 0));
  // Hund
  DOG.D.visible = !!(yard || cam.shot.o.hero); CUP.visible = false; LEASH_HANDLE.visible = false; if (leash) leash.visible = false;
  if (yard) {
    if (t < 72.65) { const cz = cam.pos[2]; DOG.D.position.set(CX + 0.15, 0, cz - 1.25); DOG.D.rotation.set(0, Math.PI, 0); poseDog({ walk: t * 9, time: t, wet: 1, wag: 0.6 }); }
    else { DOG.D.position.set(CX + 0.28, 0, -2.25); DOG.D.rotation.set(0, 0.5, 0); const sh = t >= 75.65 && t < 76.7 ? Math.sin(seg(t, 75.7, 76.6) * Math.PI) : 0; poseDog({ time: t, wet: 1, look: t >= 74.1 && t < 75.65 ? 0.6 : 0.2, tilt: t >= 74.9 && t < 75.65 ? Math.sin(seg(t, 74.95, 75.5) * Math.PI) : 0, shake: sh, wag: 0.5, tongue: t > 76.6 }); }
    // Schirm über dem Kopf
    const cp = V(...cam.pos); reparent(UM.U, scene); UM.U.position.set(cp.x, 1.72, cp.z + 0.14); UM.U.quaternion.copy(qAx(V(-1, 0, 0), s.umTilt)); VANE.visible = false; SENSOR.visible = true; reparent(SENSOR, UM.U); SENSOR.position.set(0, 0.866, 0); MOTOR.visible = true; strg.visible = true; sensCable.visible = true;
    UM.update({ open: s.um.open, inv: 0, flap: 0.004, time: t });
    updateRain(t, cp, 1, 0.1, UM.U.position, s.um.open); updateRipples(t);
  } else rainI.visible = false;
  if (cam.shot.o.hero) { DOG.D.position.set(0.2, 0, 1.05); DOG.D.rotation.set(0, -0.15, 0); const sh = t < 78.5 ? Math.sin(seg(t, 77.9, 78.5) * Math.PI) : 0; poseDog({ sit: 1, time: t, wet: 1, shake: sh, tilt: t > 79.3 ? Math.sin(seg(t, 79.4, 81.0) * Math.PI * 0.5) : 0, look: 0.5, wag: 0.7, tongue: true }); }
  hands(t, cam, s); CUP.visible = false; LEASH_HANDLE.visible = false; // v2: keine Hände (Ian 30.11.), Werkzeuge bewegen sich selbst
  return { pos: cam.pos, t: cam.t, fov: cam.fov, hands: {}, overlay: overlay(t, cam, s) };
};
window.SHOTS = SH.map(s => [s.t0, s.t1, s.fly]);
window.VIDEO_READY = true;
window.TOOLS3 = tools; window.HLAMP3 = HLAMP;
// Stil-Experimente: wird HINTER video03.js geladen und überschreibt Licht, Hintergrund, Fokus.
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
{
const { THREE, scene, camera, composer, lamp, sun, front, W: CW, H: CH } = window.dbg;
const STYLE = window.STYLE || 'S0';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
// Werkbank-GLB finden
const glb = scene.children.find(c => c.name === 'Scene' && c.children.length > 20);
const hemiW = scene.children.find(o => o.isHemisphereLight);
const ceil = scene.children.find(o => o.isPointLight);
const hooks = []; scene.children.forEach(o => { if (o.isMesh && o.geometry.type === 'TorusGeometry' && o.position.z < -0.2) hooks.push(o); });
// Bokeh-Tiefenschärfe
const bokeh = new BokehPass(scene, camera, { focus: 1.0, aperture: 0.004, maxblur: 0.012 });
if (STYLE !== 'S0') composer.insertPass(bokeh, composer.passes.length - 1);
// Hohlkehle (nahtloser Studiohintergrund)
function cove(top, bottom) {
  const g = new THREE.Group(); scene.add(g);
  const tex = window.dbg.canvasTex(16, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bottom); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 1 });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 8, 64, 1, true, Math.PI * 0.5, Math.PI), m); wall.material.side = THREE.BackSide; wall.position.set(0, 4, 3.5); wall.receiveShadow = true; g.add(wall);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(9.2, 64), new THREE.MeshStandardMaterial({ color: bottom, roughness: 1 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.001, 3.5); fl.receiveShadow = true; g.add(fl);
  g.visible = false; return g;
}
const coveWarm = cove('#d9cbb8', '#b9a891'), coveTeal = cove('#1f8a8a', '#0f5e63');
// Schreibtisch-Platte (für den Pop-Stil statt der ganzen Werkbank)
const slab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 0.9), new THREE.MeshStandardMaterial({ color: '#c98d55', roughness: 0.6 })); slab.position.set(0, window.WORK_Y - 0.03, 0.16); slab.castShadow = slab.receiveShadow = true; slab.visible = false; scene.add(slab);
const slabLegs = new THREE.Mesh(new THREE.BoxGeometry(2.3, window.WORK_Y - 0.06, 0.8), new THREE.MeshStandardMaterial({ color: '#f2efe9', roughness: 0.8 })); slabLegs.position.set(0, (window.WORK_Y - 0.06) / 2, 0.16); slabLegs.visible = false; scene.add(slabLegs);
// Licht-Rig
const key = new THREE.SpotLight('#ffe9d2', 0, 8, 0.5, 0.9, 1.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 10; key.shadow.bias = -0.0003; key.shadow.normalBias = 0.02; scene.add(key, key.target);
const rim = new THREE.SpotLight('#bcd8ff', 0, 8, 0.6, 0.9, 1.2); scene.add(rim, rim.target);
const fill = new THREE.DirectionalLight('#ffffff', 0); scene.add(fill);
// Handschuhe
let gloveOn = false; const skinMats = []; scene.traverse(o => { if (o.isSkinnedMesh) skinMats.push([o, o.material]); });
const gloveM = new THREE.MeshPhysicalMaterial({ color: '#16171a', roughness: 0.38, clearcoat: 0.3, sheen: 0.4 });
function setGlove(on, col) { skinMats.forEach(([o, m]) => { o.material = on ? gloveM : m; }); if (col) gloveM.color.set(col); }
const base = window.frameCfg;
window.frameCfg = t => {
  const cfg = base(t);
  const tgt = V3(...cfg.t), cp = V3(...cfg.pos);
  const work = window.GARAGE.visible; // nur in der Werkstatt umstylen
  bokeh.uniforms.focus.value = cp.distanceTo(tgt);
  const near = cp.distanceTo(tgt) < 0.9;
  bokeh.uniforms.aperture.value = near ? 0.02 : 0.008; bokeh.uniforms.maxblur.value = 0.018;
  const hideHung = () => { for (const k of ['saw', 'screw', 'cutter']) { const tl = window.TOOLS3[k]; if (tl.position.z < -0.2) tl.visible = false; } };
  if (STYLE === 'S0' || !work) { coveWarm.visible = coveTeal.visible = false; return cfg; }
  // Ziel-Licht immer auf das Motiv
  key.target.position.copy(tgt); rim.target.position.copy(tgt);
  if (STYLE === 'S1') { // Studio-Bühne: Werkbank bleibt, Garage + Krempel weg, warme Hohlkehle
    window.GARAGE.visible = false; coveWarm.visible = true;
    glb.traverse(o => { if (o.isMesh) o.visible = o.name === 'Workbench'; }); hooks.forEach(h => h.visible = false);
    scene.background = new THREE.Color('#cdbca6'); scene.environmentIntensity = 0.35;
    hemiW.intensity = 0.35; ceil.intensity = 0; sun.intensity = 0; lamp.intensity = 0; front.intensity = 0.25;
    key.intensity = 38; key.position.copy(tgt).add(V3(-1.3, 1.7, 1.4)); rim.intensity = 30; rim.position.copy(tgt).add(V3(1.4, 1.1, -1.2)); fill.intensity = 0.3; fill.position.set(2, 1, 3);
    setGlove(false); hideHung();
  }
  if (STYLE === 'S2' || STYLE === 'S4') { // Spotlight-Werkstatt: alles bleibt, aber dunkel, nur das Motiv im Licht
    scene.environmentIntensity = 0.12; hemiW.intensity = 0.12; ceil.intensity = 0; sun.intensity = 0; front.intensity = 0.0; lamp.intensity = 0;
    key.intensity = 55; key.angle = 0.32; key.position.copy(tgt).add(V3(-0.6, 1.6, 0.9)); rim.intensity = 40; rim.position.copy(tgt).add(V3(1.2, 0.8, -1.0)); fill.intensity = 0.12; fill.position.set(1, 1.5, 3);
    scene.background = new THREE.Color('#0e0f12'); setGlove(STYLE === 'S4', '#16171a');
  }
  if (STYLE === 'S3') { // Pop-Bühne: Farbe statt Krempel, einfache Tischplatte, schwarze Handschuhe
    window.GARAGE.visible = false; coveTeal.visible = true; glb.visible = false; hooks.forEach(h => h.visible = false); slab.visible = slabLegs.visible = true;
    scene.background = new THREE.Color('#14706f'); scene.environmentIntensity = 0.45; hemiW.intensity = 0.5; ceil.intensity = 0; sun.intensity = 0; lamp.intensity = 0; front.intensity = 0.35;
    key.intensity = tgt.y > 1.9 ? 20 : 34; key.angle = 0.55; key.position.copy(tgt).add(V3(-1.2, 1.8, 1.5)); rim.intensity = 45; rim.position.copy(tgt).add(V3(1.3, 1.0, -1.3)); fill.intensity = 0.4; fill.position.set(2, 1, 3);
    setGlove(true, '#16171a'); hideHung(); if (t > 77.85) window.HLAMP3.visible = false;
  }
  const ov = cfg.overlay;
  cfg.overlay = (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * 0.48, h * 0.25, w / 2, h * 0.5, h * 0.75); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${(STYLE === 'S2' || STYLE === 'S4') ? 0.55 : 0.35})`); g.fillStyle = gr; g.fillRect(0, 0, w, h); if (ov) ov(g, w, h); };
  return cfg;
};
}
