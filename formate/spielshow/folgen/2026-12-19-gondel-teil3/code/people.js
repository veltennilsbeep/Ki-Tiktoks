import { THREE, RoundedBoxGeometry, toon, ol, envTex, canvasTex } from './world.js';

const CAP = {};
function cap(r, len) { const k = r + '_' + len; return CAP[k] || (CAP[k] = new THREE.CapsuleGeometry(r, len, 6, 14)); }
const SPH = new THREE.SphereGeometry(1, 28, 20);

export const SKINS = [0xf2c9a8, 0xd9a47e, 0xa8714f, 0x7a4b32, 0xf6d4bd, 0xc68b62];
export const HAIRC = [0x1a1210, 0x3b2416, 0x6b4426, 0x0d0d0d, 0xb08850, 0x2a2a2a];

function numberTex(n, big) {
  return canvasTex(256, 192, (g, w, h) => {
    g.fillStyle = '#dcd7ca'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#1a1a1a'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#141414'; g.font = `900 ${big ? 150 : 140}px Anton`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, w / 2, h / 2 + 6);
  });
}
function emblemTex() {
  return canvasTex(128, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.strokeStyle = '#ffb020'; g.lineWidth = 12;
    g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 - 1.5708; g.lineTo(64 + Math.cos(a) * 48, 64 + Math.sin(a) * 48); } g.closePath(); g.stroke();
    g.fillStyle = '#ffb020'; g.beginPath(); g.arc(64, 64, 14, 0, 7); g.fill();
  });
}
let EMB;

function seg(parent, geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, outline = 0.007) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); if (outline) ol(m, outline / Math.max(sx, sy, sz)); return m;
}

// o: {type:'player'|'guard', num, skin, hair, hairC, beard, female, outline:true}
export function makePerson(o = {}) {
  const P = { root: new THREE.Group(), o };
  const OL = o.outline === false ? 0 : 0.008;
  const guard = o.type === 'guard';
  const suitC = guard ? 0xc4262f : 0x298a81;
  const suit = toon(suitC), suitD = toon(guard ? 0x7e141b : 0x1d6660);
  const skin = toon(o.skin ?? SKINS[0], { roughness: 0.55 });
  const dark = toon(0x1a1b22);
  const root = P.root;
  const pelvis = new THREE.Group(); pelvis.position.y = 0.95; root.add(pelvis); P.pelvis = pelvis;
  const fem = o.female ? 0.92 : 1;
  seg(pelvis, SPH, suit, 0, 0, 0, 0.17 * fem, 0.12, 0.115, OL);
  const spine = new THREE.Group(); spine.position.y = 0.06; pelvis.add(spine); P.spine = spine;
  seg(spine, cap(0.16, 0.22), suit, 0, 0.22, 0, 1.12 * fem, 1, 0.74, OL);
  // Reißverschluss + Kragen
  const zip = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.36, 0.01), suitD); zip.position.set(0, 0.26, 0.122); spine.add(zip);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.025, 8, 20), suitD); collar.rotation.x = Math.PI / 2; collar.position.y = 0.45; spine.add(collar);
  if (!guard) {
    const front = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.095), new THREE.MeshStandardMaterial({ map: numberTex(o.num || '000'), roughness: 0.85 })); front.position.set(0.075, 0.33, 0.125); front.rotation.y = 0.35; spine.add(front);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.19), new THREE.MeshStandardMaterial({ map: numberTex(o.num || '000', true), roughness: 0.85 })); back.position.set(0, 0.28, -0.122); back.rotation.y = Math.PI; spine.add(back);
    // Brusttasche
    const pk = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.01), suitD); pk.position.set(-0.08, 0.3, 0.118); pk.rotation.y = -0.3; spine.add(pk);
  } else {
    EMB = EMB || emblemTex();
    const em = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.12), new THREE.MeshBasicMaterial({ map: EMB, transparent: true })); em.position.set(0, 0.3, 0.124); spine.add(em);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.18, 0.06, 20), dark); belt.scale.z = 0.72; belt.position.y = 0.02; spine.add(belt);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.045, 0.02), toon(0xffb020)); buckle.position.set(0, 0.02, 0.13); spine.add(buckle);
  }
  const neck = new THREE.Group(); neck.position.y = 0.46; spine.add(neck); P.neck = neck;
  if (o.chain === 'gold') { const c = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.011, 8, 28), toon(0xffc830, { metalness: 1, roughness: 0.25, envMap: envTex })); c.rotation.x = Math.PI / 2 - 0.5; c.position.set(0, 0.42, 0.03); spine.add(c); }
  if (o.chain === 'pearl') for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; const pr = new THREE.Mesh(SPH, toon(0xf6f2ea, { roughness: 0.25 })); pr.scale.setScalar(0.012); pr.position.set(Math.cos(a) * 0.088, 0.43 - Math.max(0, Math.sin(a)) * 0.05, Math.sin(a) * 0.075 + 0.01); spine.add(pr); }
  if (o.belly) seg(spine, SPH, suit, 0, 0.1, 0.07, 0.19, 0.19, 0.16, 0);
  if (o.neckTattoo) { const nt = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.06), new THREE.MeshStandardMaterial({ color: 0x1f2a3a, transparent: true, opacity: 0.8, roughness: 0.8 })); nt.position.set(0.045, 0.04, 0.03); nt.rotation.y = 0.9; neck.add(nt); }

  seg(neck, cap(0.05, 0.06), guard ? dark : skin, 0, 0.04, 0, 1, 1, 1, 0);
  const head = new THREE.Group(); head.position.y = 0.11; neck.add(head); P.head = head;
  if (guard) {
    seg(head, SPH, toon(0x18181d, { roughness: 0.35 }), 0, 0.02, 0, 0.145, 0.16, 0.15, OL);
    const visor = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20, -1.2, 2.4, 0.95, 1.05), new THREE.MeshStandardMaterial({ color: 0x111318, metalness: 1, roughness: 0.08, envMap: envTex, envMapIntensity: 1.6 }));
    visor.scale.set(0.15, 0.165, 0.155); visor.position.set(0, 0.02, 0.004); visor.rotation.y = 0; head.add(visor);
    const ridge = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.012, 6, 32, Math.PI), toon(0x2a2a30)); ridge.rotation.y = Math.PI / 2; ridge.position.y = 0.02; head.add(ridge);
  } else {
    seg(head, SPH, skin, 0, 0.03, 0, 0.118, 0.135, 0.125, OL);
    seg(head, SPH, skin, 0, -0.04, 0.03, 0.095, 0.08, 0.09, 0); // Kiefer
    for (const s of [-1, 1]) seg(head, SPH, skin, s * 0.118, 0.02, 0, 0.022, 0.035, 0.018, OL * 0.6); // Ohren
    // Augen
    P.eyes = [];
    for (const s of [-1, 1]) {
      const e = new THREE.Group(); e.position.set(s * 0.042, 0.035, 0.108); head.add(e);
      seg(e, SPH, toon(0xe6e6e6), 0, 0, 0, 0.026, 0.03, 0.014, 0.003);
      const iris = seg(e, SPH, toon(0x2b1a10), 0, -0.002, 0.01, 0.015, 0.018, 0.008, 0);
      seg(e, SPH, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0.006, 0.008, 0.018, 0.0045, 0.0045, 0.003, 0);
      P.eyes.push({ e, iris });
      const brow = new THREE.Mesh(new RoundedBoxGeometry(0.045, 0.011, 0.012, 1, 0.004), toon(o.hairC ?? 0x1a1210)); brow.position.set(s * 0.043, 0.078, 0.112); brow.rotation.z = s * -0.12; head.add(brow); (P.brows ||= []).push(brow);
      if (o.female) { const lash = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.006, 0.006), dark); lash.position.set(s * 0.05, 0.055, 0.117); lash.rotation.z = s * 0.3; head.add(lash); }
    }
    seg(head, SPH, toon(new THREE.Color(o.skin ?? SKINS[0]).multiplyScalar(0.88).getHex()), 0, -0.005, 0.124, 0.016, 0.022, 0.016, 0); // Nase
    // Mund
    const mouth = new THREE.Mesh(SPH, toon(0x5a1a1a)); mouth.position.set(0, -0.048, 0.112); mouth.scale.set(0.028, 0.006, 0.01); head.add(mouth); P.mouth = mouth;
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.004, 6, 16, Math.PI), toon(0x8a3a32)); lip.position.set(0, -0.04, 0.113); lip.rotation.z = Math.PI; head.add(lip); P.lip = lip;
    // Haare
    const hm = toon(o.hairC ?? HAIRC[0]);
    const hs = o.hair || 'short';
    if (hs === 'mohawk') { const cp = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, 1.25), toon(new THREE.Color(o.hairC ?? 0x1a1210).multiplyScalar(0.55).getHex())); cp.scale.set(0.122, 0.142, 0.13); cp.position.set(0, 0.035, -0.008); cp.rotation.x = -0.35; head.add(cp); const mh = new THREE.Mesh(new RoundedBoxGeometry(0.04, 0.1, 0.25, 2, 0.015), hm); mh.position.set(0, 0.17, -0.02); mh.rotation.x = -0.25; head.add(mh); }
    if (hs === 'perm') { for (let k = 0; k < 34; k++) { const a = k * 2.399, yy = 1 - (k / 33) * 1.25; const r = Math.sqrt(Math.max(0, 1 - yy * yy)); const x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > 0.55 && yy < 0.55) continue; seg(head, SPH, hm, x * 0.13, 0.04 + yy * 0.13, z * 0.13 - 0.01, 0.045, 0.045, 0.045, 0); } }
    if (hs !== 'bald' && hs !== 'mohawk' && hs !== 'perm') {
      const capG = new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, hs === 'buzz' ? 1.3 : (o.female ? 1.85 : 1.6));
      const c = new THREE.Mesh(capG, hm); c.scale.set(0.128, 0.148, 0.135); c.position.set(0, 0.035, -0.008); c.rotation.x = hs === 'bun' ? -0.6 : -0.35; head.add(c); ol(c, 0.05);
      if (hs === 'short' || hs === 'quiff') { const q = seg(head, SPH, hm, 0, 0.14, 0.05, 0.09, 0.04, 0.07, OL); q.rotation.x = -0.4; }
      if (hs === 'bun') { seg(head, SPH, hm, 0, 0.215, -0.045, 0.07, 0.062, 0.068, OL); if (o.scrunchie) { const sc = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.022, 10, 28), toon(o.scrunchie, { roughness: 0.95 })); sc.position.set(0, 0.168, -0.04); sc.lookAt(new THREE.Vector3(0, 0.168 + 0.95, -0.04 - 0.3)); head.add(sc); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; const pf = new THREE.Mesh(SPH, sc.material); pf.scale.setScalar(0.016); pf.position.set(Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0); sc.add(pf); } } }
      if (hs === 'long') { seg(head, cap(0.1, 0.12), hm, 0, -0.04, -0.06, 1.25, 1, 0.6, OL); }
      if (hs === 'bob') { for (const s of [-1, 1]) seg(head, SPH, hm, s * 0.1, -0.01, -0.01, 0.05, 0.11, 0.1, OL); seg(head, SPH, hm, 0, -0.01, -0.07, 0.12, 0.11, 0.07, OL); }
      if (hs === 'curly') for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; seg(head, SPH, hm, Math.cos(a) * 0.1, 0.1 + Math.sin(k * 1.7) * 0.03, Math.sin(a) * 0.09 - 0.02, 0.045, 0.045, 0.045, 0); }
    }

    // Merkmale
    if (o.glasses) { const gm = toon(0x1c1c22, { roughness: 0.4 }); for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.005, 8, 24), gm); r.position.set(s * 0.043, 0.035, 0.124); head.add(r); const tm = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.005, 0.11), gm); tm.position.set(s * 0.075, 0.04, 0.07); head.add(tm); } const br = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.005, 0.005), gm); br.position.set(0, 0.04, 0.126); head.add(br); }
    if (o.scar) { const sc = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.085, 0.006), toon(0x9a3a36)); sc.position.set(0.046, 0.045, 0.118); sc.rotation.z = -0.25; head.add(sc); for (let k = -1; k <= 1; k++) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.004, 0.004), toon(0x7a2a26)); st.position.set(0.046 + k * 0.01 * 0.25, 0.045 + k * 0.025, 0.121); head.add(st); } }
    if (o.plaster) { const pl = new THREE.Mesh(new RoundedBoxGeometry(0.048, 0.02, 0.012, 1, 0.004), toon(0xf1dfc4)); pl.position.set(0, 0.01, 0.138); pl.rotation.z = 0.15; head.add(pl); }
    if (o.goldTooth) { const gt = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.009, 0.006), toon(0xffc830, { metalness: 1, roughness: 0.2, envMap: envTex })); gt.position.set(0.008, -0.043, (P.mouth.position.z) + 0.002); head.add(gt); }
    if (o.freckles) for (let k = 0; k < 10; k++) { const s = k % 2 ? 1 : -1; const f = new THREE.Mesh(SPH, toon(0x9a5a3a)); f.scale.setScalar(0.003); f.position.set(s * (0.035 + (k % 5) * 0.008), 0.005 - ((k * 7) % 3) * 0.008, 0.118); head.add(f); }
    if (o.lipstick) P.lip.material = toon(o.lipstick);
    if (o.beard) {
      const curly = o.beard === 'curly', bc = new THREE.Color(o.beardC ?? o.hairC ?? 0x1a1210);
      const pts = [];
      const rr = curly ? 0.024 : 0.0165;
      for (let a = -1.75; a <= 1.75001; a += curly ? 0.2 : 0.15) for (let y = -0.118; y <= 0.022; y += curly ? 0.017 : 0.013) {
        const ca = Math.cos(a), sa = Math.sin(a);
        if (y > -0.012 && Math.abs(a) < 1.25) continue;          // Wangen frei (nur Koteletten oben)
        if (y > 0.0 && Math.abs(a) < 1.45) continue;
        if (Math.abs(sa * 0.1) < 0.034 && y > -0.066 && y < -0.03 && ca > 0.6) continue;   // Mund frei
        const jy = THREE.MathUtils.clamp((y + 0.04) / 0.08, -1, 1), jf = Math.sqrt(Math.max(0, 1 - jy * jy));
        const sy = THREE.MathUtils.clamp((y - 0.03) / 0.135, -1, 1), sf = Math.sqrt(Math.max(0, 1 - sy * sy));
        let px = Math.max(0.095 * jf, 0.118 * sf) * sa, pz = Math.max(0.03 + 0.09 * jf * ca, 0.125 * sf * ca);
        if (y < -0.1 && !curly) continue;
        if (y < -0.1 && Math.abs(a) > 0.9) continue;            // nur das Kinn geht tiefer
        if (y < -0.1) { pz = 0.07 + 0.04 * ca; px = 0.06 * sa; }
        if (jf < 0.05 && sf < 0.05) continue;
        const n = new THREE.Vector3(px, 0, pz - 0.02).normalize();
        pts.push([px + n.x * rr * 0.45, y, pz + n.z * rr * 0.45]);
      }
      // Schnurrbart
      for (const sgn of [-1, 1]) for (let k = 0; k < 4; k++) pts.push([sgn * (0.008 + k * 0.012), -0.03 - k * 0.004, 0.123 - k * 0.006, 0.6]);
      const im = new THREE.InstancedMesh(SPH, new THREE.MeshStandardMaterial({ roughness: 0.95 }), pts.length);
      const m4 = new THREE.Matrix4(), col = new THREE.Color(); let r3 = 7;
      pts.forEach(([x, y, z, sc = 1], i) => { r3 = (r3 * 16807) % 2147483647; const j = r3 / 2147483647; const r = rr * sc * (0.85 + 0.35 * j);
        m4.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(r, r * (curly ? 1 : 0.8), r)); im.setMatrixAt(i, m4); im.setColorAt(i, col.copy(bc).multiplyScalar(0.78 + 0.34 * j)); });
      head.add(im); P.beard = im;
      P.mouth.position.z = 0.122; P.lip.position.z = 0.123; P.lip.material = toon(0xb06a5a);
    }
  }
  // Arme
  P.arm = {};
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * 0.19 * fem, 0.39, 0); spine.add(sh);
    seg(sh, SPH, suit, 0, 0, 0, 0.07, 0.07, 0.07, OL);
    seg(sh, cap(0.055, 0.2), suit, 0, -0.14, 0, 1, 1, 1, OL);
    const el = new THREE.Group(); el.position.y = -0.28; sh.add(el);
    seg(el, cap(0.05, 0.18), suit, 0, -0.11, 0, 1, 1, 1, OL);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.03, 14), suitD); cuff.position.y = -0.22; el.add(cuff);
    const hand = new THREE.Group(); hand.position.y = -0.25; el.add(hand);
    const hm = guard ? dark : skin;
    seg(hand, new RoundedBoxGeometry(0.075, 0.085, 0.035, 2, 0.014), hm, 0, -0.04, 0, 1, 1, 1, OL);
    const th = seg(hand, cap(0.014, 0.04), hm, -s * 0.04, -0.03, 0.02, 1, 1, 1, OL); th.rotation.z = s * 0.6;
    for (let f = 0; f < 4; f++) seg(hand, cap(0.011, 0.045), hm, (f - 1.5) * 0.018 * -s, -0.105 + Math.abs(f - 1.3) * 0.006, 0, 1, 1, 1, OL * 0.8);
    P.arm[s] = { sh, el, hand };
  }
  // Beine
  P.leg = {};
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * 0.09, -0.02, 0); pelvis.add(hip);
    seg(hip, cap(0.072, 0.28), suit, 0, -0.2, 0, 1, 1, 1, OL);
    const kn = new THREE.Group(); kn.position.y = -0.42; hip.add(kn);
    seg(kn, cap(0.062, 0.28), suit, 0, -0.19, 0, 1, 1, 1, OL);
    const ft = new THREE.Group(); ft.position.y = -0.42; kn.add(ft);
    const shoe = seg(ft, new RoundedBoxGeometry(0.105, 0.075, 0.25, 2, 0.03), guard ? dark : toon(0xd6d6d6), 0, -0.04, 0.045, 1, 1, 1, OL);
    if (!guard) { const sole = new THREE.Mesh(new THREE.BoxGeometry(0.108, 0.02, 0.252), toon(0x333333)); sole.position.set(0, -0.07, 0.045); ft.add(sole); }
    P.leg[s] = { hip, kn, ft };
  }
  // Blob-Schatten
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.32, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false }));
  sh.material.opacity = 0.22; sh.scale.setScalar(0.8); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.006; root.add(sh); P.shadow = sh;
  if (o.bulk) { // breiter Oberkörper, aber Arme bleiben unverzerrt (sonst stimmt die Arm-Steuerung nicht)
    for (const c of spine.children) { if (c === neck || c === P.arm[-1].sh || c === P.arm[1].sh) continue; c.scale.x *= o.bulk; c.scale.z *= o.bulk; c.position.x *= o.bulk; c.position.z *= o.bulk; }
    for (const s of [-1, 1]) { P.arm[s].sh.position.x *= o.bulk; P.arm[s].sh.scale.setScalar(1 + (o.bulk - 1) * 0.5); P.leg[s].hip.scale.set(o.bulk * 0.95, 1, o.bulk * 0.95); }
    pelvis.children[0].scale.x *= o.bulk; pelvis.children[0].scale.z *= o.bulk; }
  if (o.height) root.scale.setScalar(o.height);
  return P;
}

// Pose: phase (Lauf), run 0..1, armsUp etc.
export function pose(P, p = {}) {
  const run = p.run ?? 0, ph = p.phase ?? 0;
  const amp = 0.35 + run * 0.55;
  const sw = Math.sin(ph);
  for (const s of [-1, 1]) {
    const L = P.leg[s]; const k = sw * s;
    L.hip.rotation.x = -k * amp;
    L.kn.rotation.x = Math.max(0, Math.sin(ph + (s > 0 ? 0 : Math.PI) + 0.9)) * (0.4 + run * 1.0) * (run > 0.01 || p.walk ? 1 : 0);
    L.ft.rotation.x = 0;
    const A = P.arm[s];
    A.sh.rotation.x = k * amp * 0.9;
    A.sh.rotation.z = s * (0.08 + (p.armOut ?? 0));
    A.el.rotation.x = -(0.15 + run * 1.2);
  }
  if (!(run > 0.01 || p.walk)) for (const s of [-1, 1]) { P.leg[s].hip.rotation.x = 0; P.leg[s].kn.rotation.x = 0; P.arm[s].sh.rotation.x = 0; P.arm[s].el.rotation.x = -0.12; }
  P.pelvis.position.y = 0.95 - run * 0.04 + Math.abs(Math.cos(ph)) * 0.03 * run;
  P.spine.rotation.x = run * 0.22 + (p.lean ?? 0);
  P.spine.rotation.y = (p.twist ?? 0) + sw * 0.08 * run;
  P.head.rotation.x = -run * 0.15 + (p.nod ?? 0);
  P.head.rotation.y = p.look ?? 0;
  if (P.mouth) { const m = p.mouth ?? 0; P.mouth.scale.y = 0.006 + m * 0.022; P.mouth.position.y = -0.048 - m * 0.008; P.lip.visible = m < 0.3; }
  if (P.brows && p.brow != null) for (const [i, b] of P.brows.entries()) { const s = i ? 1 : -1; b.rotation.z = s * (-0.12 + p.brow * 0.35); b.position.y = 0.078 + p.brow * 0.004; }
  if (P.eyes && p.eyeX != null) for (const E of P.eyes) { E.iris.position.x = p.eyeX * 0.007; E.iris.position.y = -0.002 + (p.eyeY ?? 0) * 0.006; }
}

// Arm per IK auf Weltpunkt richten (Hand an target). side ±1
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4();
export function reachArm(P, s, targetW, poleW) {
  const A = P.arm[s];
  P.root.updateMatrixWorld(true);
  const S = new THREE.Vector3().setFromMatrixPosition(A.sh.matrixWorld);
  const ws = new THREE.Vector3(); A.sh.getWorldScale(ws); const a = 0.28 * ws.y, b = 0.33 * ws.y; // Oberarm, Unterarm+Hand-Mitte (mit Körpergröße)
  const D = targetW.clone().sub(S); let d = Math.min(D.length(), a + b - 0.001); D.normalize();
  const cosA = (a * a + d * d - b * b) / (2 * a * d); const ang = Math.acos(THREE.MathUtils.clamp(cosA, -1, 1));
  const pole = (poleW || new THREE.Vector3(0, -1, 0)).clone(); const n = new THREE.Vector3().crossVectors(D, pole).normalize();
  const E = S.clone().add(D.clone().applyAxisAngle(n, ang).multiplyScalar(a));   // Ellbogen zeigt zum Pol (nach unten/außen)
  // Welt-Richtungen -> lokale Rotationen (Glieder zeigen entlang -Y)
  const parentQ = new THREE.Quaternion(); A.sh.parent.getWorldQuaternion(parentQ);
  const dir1 = E.clone().sub(S).normalize();
  const q1 = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir1.clone().applyQuaternion(parentQ.clone().invert()));
  A.sh.quaternion.copy(q1); A.sh.updateMatrixWorld(true);
  const shQ = new THREE.Quaternion(); A.sh.getWorldQuaternion(shQ);
  const dir2 = targetW.clone().sub(E).normalize();
  A.el.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir2.applyQuaternion(shQ.invert()));
}

// Ego-Arme (am Kameraobjekt): eigener Overall-Ärmel + Hand
export function makeEgoArms(camera, skinC, num = '271') {
  const arms = {};
  const suit = toon(0x298a81), suitD = toon(0x1d6660), skin = toon(skinC);
  for (const s of [-1, 1]) {
    const g = new THREE.Group(); camera.add(g);
    const upper = new THREE.Mesh(cap(0.058, 0.26), suit); g.add(upper); ol(upper, 0.006);
    const fore = new THREE.Mesh(cap(0.052, 0.22), suit); g.add(fore); ol(fore, 0.006);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.035, 14), suitD); g.add(cuff);
    const hand = new THREE.Group(); g.add(hand);
    const palm = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.09, 0.036, 2, 0.015), skin); palm.position.y = -0.045; hand.add(palm); ol(palm, 0.005);
    const th = new THREE.Mesh(cap(0.015, 0.045), skin); th.position.set(-s * 0.045, -0.035, 0.02); th.rotation.z = s * 0.7; hand.add(th); ol(th, 0.004);
    const fingers = [];
    for (let f = 0; f < 4; f++) { const fg = new THREE.Group(); fg.position.set((f - 1.5) * 0.019 * -s, -0.088, 0); hand.add(fg); const fm = new THREE.Mesh(cap(0.0115, 0.05), skin); fm.position.y = -0.03; fg.add(fm); ol(fm, 0.004); fingers.push(fg); }
    if (s < 0) { const br = new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.009, 8, 24), toon(0xd8202a, { roughness: 0.9 })); br.rotation.x = Math.PI / 2; br.position.y = 0.005; hand.add(br); const knot = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), toon(0xd8202a)); knot.position.set(0, 0.005, 0.048); hand.add(knot);
      const pt = new THREE.Mesh(new THREE.PlaneGeometry(0.085, 0.064), new THREE.MeshStandardMaterial({ map: numberTex(num), roughness: 0.85 })); pt.position.set(0, 0.0, 0.054); pt.rotation.z = Math.PI / 2; fore.add(pt); }
    arms[s] = { g, upper, fore, cuff, hand, fingers };
  }
  return arms;
}
function place(mesh, A, B) { mesh.position.copy(A).add(B).multiplyScalar(0.5); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); }
// Positionen in Kamera-Koordinaten. shoulder S, hand H, pole; grip 0..1; palm normal etc.
export function egoArm(arm, on, S, Hn, pole, grip = 0.3, handRoll = 0) {
  arm.g.visible = on; if (!on) return;
  const a = 0.3, b = 0.28;
  const D = Hn.clone().sub(S); const d = Math.min(D.length(), a + b - 0.001); D.normalize();
  const ang = Math.acos(THREE.MathUtils.clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const n = new THREE.Vector3().crossVectors(D, pole).normalize();
  const E = S.clone().add(D.clone().applyAxisAngle(n, -ang).multiplyScalar(a));
  const Hp = S.clone().add(D.clone().multiplyScalar(d));
  place(arm.upper, S, E); place(arm.fore, E, Hp.clone().lerp(E, 0.05));
  arm.cuff.position.copy(Hp.clone().lerp(E, 0.08)); arm.cuff.quaternion.copy(arm.fore.quaternion);
  arm.hand.position.copy(Hp);
  const dir = Hp.clone().sub(E).normalize();
  if (handRoll === 'stop') arm.hand.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0.96, -0.28).normalize());
  else { arm.hand.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir); arm.hand.rotateY(handRoll); }
  for (const f of arm.fingers) f.rotation.x = grip * 1.4;
}
export { place };
