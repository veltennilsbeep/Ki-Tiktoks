// Level 33 – Tag 2: altes Kino im Obergeschoss der Mall.
// Koordinaten: Leinwand-Wand z=0, Saal x -3.3..3.3, hinten z=13.15. Vorne flach (z 0.3..3.3, y=0).
// Mittelgang x -0.75..0.75 als Rampe: y = rampY(z). 6 Reihen (i=0..5) bei z = 3.9 + 1.15 i, Podest y = 0.34 i.
// Eingang oben Mitte (z=13.15, y=2.04), Notausgang rechts vorne (x=3.3, z=1.6), dahinter heller Flur.
import * as THREE from 'three';
import { ph, set3, textTex, rng, load } from './tex.js';

const box = (w, h, d, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; return o; };
function wbox(w, h, d, m, x, y, z, rep = 1) {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); const [a, b] = ax > 0.5 ? [d, h] : ay > 0.5 ? [w, d] : [w, h]; uv.setXY(i, uv.getX(i) * a / rep, uv.getY(i) * b / rep); }
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o;
}
const emis = (c, k = 3) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: c, emissiveIntensity: k, roughness: 0.5 });

export const ROWS = 6, ROW_Z = i => 3.9 + 1.15 * i, ROW_Y = i => 0.34 * i, SEAT_X = [-2.6, -1.95, -1.3, 1.3, 1.95, 2.6];
export const TOP_Y = 2.04;
export const rampY = z => z <= 3.3 ? 0 : z >= 10.2 ? TOP_Y : (z - 3.3) / 6.9 * TOP_Y;

export function materials() {
  const M = {};
  M.carpet = set3('carpet_01_color', 'carpet_01_normal', 'carpet_01_roughness'); M.carpet.color = new THREE.Color(0x5a1820);
  M.dcarpet = ph('dirty_carpet'); M.dcarpet.color = new THREE.Color(0x6a3a3a);
  M.velvet = ph('knitted_fleece'); M.velvet.color = new THREE.Color(0xa01e2a);
  M.wallFab = ph('jersey_melange'); M.wallFab.color = new THREE.Color(0x3a1418);
  M.wood = ph('dark_wood');
  M.plaster = ph('plaster_grey_04'); M.plaster.color = new THREE.Color(0x6a6460);
  M.white = ph('white_plaster_02'); M.white.color = new THREE.Color(0xbdb8b0);
  M.concrete = ph('concrete_floor');
  M.steel = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, metalness: 0.9, roughness: 0.35, envMapIntensity: 1.1 });
  M.dark = new THREE.MeshStandardMaterial({ color: 0x0e0f11, metalness: 0.2, roughness: 0.6 });
  M.black = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.95 });
  M.led = emis(0xffb070, 1.6);
  M.green = emis(0x2cff7a, 3.0);
  M.panel = emis(0xf2f6ff, 2.4);
  M.sconce = emis(0xffc890, 2.0);
  return M;
}

function sign(text, col, w, h = w / 4) {
  const t = textTex(1024, Math.round(1024 * h / w), (c, W, H) => { c.fillStyle = '#04110a'; c.fillRect(0, 0, W, H); c.font = `bold ${Math.round(H * 0.56)}px Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = col; c.shadowBlur = 24; c.fillStyle = col; c.fillText(text, W / 2, H / 2 + 6); });
  const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 2.2, color: 0x000000 });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.userData.mat = m; return o;
}

// Leinwand-Texturen: Zwischentitel (Stummfilm), weiß, verbrannt, aus
function screenTex(kind) {
  return textTex(1536, 768, (c, W, H) => {
    if (kind === 'title') {
      c.fillStyle = '#16161a'; c.fillRect(0, 0, W, H);
      const g = c.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, W * 0.62); g.addColorStop(0, 'rgba(70,70,78,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0.6)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.strokeStyle = '#d8d2c0'; c.lineWidth = 10; c.strokeRect(70, 60, W - 140, H - 120); c.lineWidth = 3; c.strokeRect(96, 86, W - 192, H - 172);
      c.fillStyle = '#efe9d8'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 128px Georgia';
      c.fillText('LASS DIE PUPPEN', W / 2, H / 2 - 92); c.fillText('NIE AUS DEN AUGEN.', W / 2, H / 2 + 92);
    } else if (kind === 'white') { c.fillStyle = '#f4f2ea'; c.fillRect(0, 0, W, H); }
    else if (kind === 'burn') {
      c.fillStyle = '#f6f0e0'; c.fillRect(0, 0, W, H);
      const r = rng(7); for (let k = 0; k < 3; k++) { const x = W * (0.42 + r() * 0.2), y = H * (0.35 + r() * 0.3), R = 120 + r() * 160;
        const g = c.createRadialGradient(x, y, R * 0.3, x, y, R * 1.4); g.addColorStop(0, 'rgba(10,6,4,1)'); g.addColorStop(0.45, 'rgba(60,30,10,0.95)'); g.addColorStop(0.7, 'rgba(230,140,40,0.9)'); g.addColorStop(1, 'rgba(246,240,224,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, R * 1.4, 0, 7); c.fill(); }
    } else { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); }
  });
}

// weicher additiver Lichtkegel (Spitze im Ursprung, zeigt nach +Z)
export function beam(len, r, col, k = 0.12) {
  const g = new THREE.CylinderGeometry(0.02, r, len, 32, 1, true); g.translate(0, -len / 2, 0); g.rotateX(-Math.PI / 2);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { col: { value: new THREE.Color(col) }, k: { value: k }, len: { value: len } },
    vertexShader: 'varying float vz; varying vec3 vN; varying vec3 vV; void main(){ vz = position.z; vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 col; uniform float k; uniform float len; varying float vz; varying vec3 vN; varying vec3 vV; void main(){ float u = clamp(vz/len,0.0,1.0); float edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.6); float a = k*edge*pow(1.0-u,1.4)*smoothstep(0.0,0.06,u); gl_FragColor = vec4(col*a, 1.0); }' });
  const o = new THREE.Mesh(g, m); o.userData.mat = m; o.renderOrder = 5; return o;
}

export function buildKino(M) {
  const G = new THREE.Group(); const R = rng(233); const U = G.userData; const lamps = [];
  const XW = 3.3, ZB = 13.15, CEIL = 7.0;
  // ---------- Boden vorne, Rampe (Mittelgang), Reihen-Podeste ----------
  G.add(wbox(2 * XW, 0.2, 3.6, M.dcarpet, 0, -0.1, 1.5, 1.4));
  const rl = Math.hypot(6.9, TOP_Y); const ramp = wbox(1.5, 0.12, rl, M.carpet, 0, TOP_Y / 2 - 0.06, (3.3 + 10.2) / 2, 1.2); ramp.rotation.x = -Math.atan2(TOP_Y, 6.9); G.add(ramp);
  for (const sx of [-1, 1]) {
    for (let i = 0; i < ROWS; i++) {
      const z0 = ROW_Z(i) - 0.6, z1 = ROW_Z(i) + 0.55, y = ROW_Y(i); const w = XW - 0.75;
      if (i > 0) G.add(wbox(w, y, z1 - z0, M.dcarpet, sx * (0.75 + w / 2), y / 2, (z0 + z1) / 2, 1.4));
      else G.add(wbox(w, 0.02, z1 - z0, M.dcarpet, sx * (0.75 + w / 2), 0.01, (z0 + z1) / 2, 1.4));
      // LED-Stufenlicht an der Kante zum Gang
      G.add(box(0.03, 0.03, 0.5, M.led, sx * 0.78, Math.max(0.06, y) + 0.02, z0 + 0.3));
    }
  }
  // Rampe: kleine LED-Streifen quer
  for (let z = 3.6; z < 10.2; z += 1.15) G.add(box(1.3, 0.012, 0.03, M.led, 0, rampY(z) + 0.075, z));
  // obere Ebene (Gang hinter der letzten Reihe)
  G.add(wbox(2 * XW, TOP_Y, ZB - 10.2, M.dcarpet, 0, TOP_Y / 2, (10.2 + ZB) / 2, 1.4));
  for (const sx of [-1, 1]) { G.add(wbox(XW - 0.8, 0.85, 0.1, M.wood, sx * (0.8 + (XW - 0.8) / 2), TOP_Y + 0.42, 10.6, 1)); }

  // ---------- Wände, Decke ----------
  for (const sx of [-1, 1]) {
    G.add(wbox(0.3, CEIL, ZB + 0.3, M.wallFab, sx * (XW + 0.15), CEIL / 2, ZB / 2, 1.5));
    // Holzleisten / Wandpaneele + Wandleuchten
    for (let z = 2; z < 13; z += 2.2) {
      if (sx > 0 && z < 3) continue;
      G.add(box(0.06, CEIL - 0.6, 0.1, M.wood, sx * (XW - 0.03), CEIL / 2, z));
      const sc = box(0.08, 0.32, 0.22, M.sconce, sx * (XW - 0.06), 3.6 + rampY(z) * 0.6, z + 1.1); G.add(sc); lamps.push([sx * (XW - 0.4), 3.4 + rampY(z) * 0.6, z + 1.1, 'sconce']);
    }
  }
  G.add(wbox(2 * XW + 0.6, CEIL, 0.3, M.wallFab, 0, CEIL / 2, -0.15, 1.5));
  G.add(wbox(2 * XW + 0.6, 0.3, ZB + 0.3, M.plaster, 0, CEIL + 0.15, ZB / 2, 2));
  for (let z = 1.5; z < 13; z += 1.6) G.add(box(2 * XW, 0.25, 0.12, M.dark, 0, CEIL - 0.12, z));
  // Rückwand mit Eingang (Breite 1.6, Höhe 2.5) und Projektorfenster
  const by = TOP_Y; const dw = 1.6, dh = 2.5;
  G.add(wbox(XW - dw / 2, CEIL - by, 0.3, M.wallFab, -(dw / 2 + (XW - dw / 2) / 2), by + (CEIL - by) / 2, ZB + 0.15, 1.5));
  G.add(wbox(XW - dw / 2, CEIL - by, 0.3, M.wallFab, (dw / 2 + (XW - dw / 2) / 2), by + (CEIL - by) / 2, ZB + 0.15, 1.5));
  G.add(wbox(dw, CEIL - by - dh, 0.3, M.wallFab, 0, by + dh + (CEIL - by - dh) / 2, ZB + 0.15, 1.5));
  G.add(box(0.1, dh, 0.36, M.wood, -dw / 2, by + dh / 2, ZB + 0.12)); G.add(box(0.1, dh, 0.36, M.wood, dw / 2, by + dh / 2, ZB + 0.12)); G.add(box(dw + 0.2, 0.12, 0.36, M.wood, 0, by + dh, ZB + 0.12));
  // dunkler Vorraum hinter dem Eingang
  G.add(wbox(3, 0.1, 3, M.dcarpet, 0, by - 0.05, ZB + 1.7)); G.add(box(3, 3, 0.2, M.black, 0, by + 1.5, ZB + 3.1));
  // Projektorfenster
  const pw = box(0.7, 0.45, 0.32, M.black, 1.4, 5.3, ZB + 0.16); G.add(pw);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.09, 24), emis(0xfff4dc, 6)); lens.position.set(1.4, 5.3, ZB - 0.02); lens.rotation.y = Math.PI; G.add(lens); U.lens = lens;
  const pb = beam(13.3, 2.0, 0xdfe6ff, 0.1); pb.position.set(1.4, 5.3, ZB - 0.05); pb.lookAt(0, 3.0, 0.3); G.add(pb); U.projBeam = pb;

  // ---------- Leinwand ----------
  const tex = { title: screenTex('title'), white: screenTex('white'), burn: screenTex('burn'), off: screenTex('off') };
  const smat = new THREE.MeshStandardMaterial({ map: tex.title, emissiveMap: tex.title, emissive: 0xffffff, emissiveIntensity: 1.0, color: 0x000000, roughness: 1 });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 2.7), smat); scr.position.set(0, 3.55, 0.32); G.add(scr);
  G.add(box(5.8, 0.25, 0.12, M.black, 0, 4.98, 0.25)); G.add(box(5.8, 0.25, 0.12, M.black, 0, 2.12, 0.25)); G.add(box(0.22, 3.1, 0.12, M.black, -2.82, 3.55, 0.25)); G.add(box(0.22, 3.1, 0.12, M.black, 2.82, 3.55, 0.25));
  // Bühne + Vorhänge
  G.add(wbox(2 * XW, 0.5, 1.0, M.wood, 0, 0.25, 0.5, 1));
  const cm = new THREE.MeshStandardMaterial({ map: load('jersey_melange_diff'), normalMap: load('jersey_melange_nor', false), color: 0x6a0f18, roughness: 0.95, side: THREE.DoubleSide });
  for (const sx of [-1, 1]) { const g = new THREE.PlaneGeometry(0.8, 6.4, 20, 1); const p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getX(k) * 18) * 0.06); g.computeVertexNormals(); const cu = new THREE.Mesh(g, cm); cu.position.set(sx * 3.0, 3.6, 0.45); cu.castShadow = cu.receiveShadow = true; G.add(cu); }
  U.setScreen = (kind, k = 1) => { smat.map = tex[kind]; smat.emissiveMap = tex[kind]; smat.emissiveIntensity = k; smat.needsUpdate = true; };

  // ---------- Sessel ----------
  U.seats = [];
  const seatGeo = new THREE.BoxGeometry(0.5, 0.12, 0.48), backGeo = new THREE.BoxGeometry(0.52, 0.66, 0.1), armGeo = new THREE.BoxGeometry(0.07, 0.08, 0.5), legGeo = new THREE.BoxGeometry(0.06, 0.4, 0.3);
  for (let i = 0; i < ROWS; i++) for (const x of SEAT_X) {
    const y = ROW_Y(i), z = ROW_Z(i);
    const s = new THREE.Mesh(seatGeo, M.velvet); s.position.set(x, y + 0.44, z - 0.02); s.castShadow = s.receiveShadow = true; G.add(s);
    const b = new THREE.Mesh(backGeo, M.velvet); b.position.set(x, y + 0.8, z + 0.25); b.rotation.x = -0.18; b.castShadow = b.receiveShadow = true; G.add(b);
    const l = new THREE.Mesh(legGeo, M.dark); l.position.set(x, y + 0.2, z + 0.05); G.add(l);
    U.seats.push({ i, x, y, z });
  }
  for (let i = 0; i < ROWS; i++) for (const sx of [-1, 1]) for (const ax of [1.0, 1.625, 2.275, 2.925]) { const a = new THREE.Mesh(armGeo, M.wood); a.position.set(sx * ax, ROW_Y(i) + 0.62, ROW_Z(i)); a.castShadow = true; G.add(a); }

  // ---------- Notausgang (rechts vorn) ----------
  const DZ = 1.7; // Türmitte
  G.add(box(0.08, 2.3, 0.1, M.steel, XW - 0.02, 1.15, DZ - 0.55)); G.add(box(0.08, 2.3, 0.1, M.steel, XW - 0.02, 1.15, DZ + 0.55)); G.add(box(0.08, 0.1, 1.2, M.steel, XW - 0.02, 2.3, DZ));
  const door = new THREE.Group(); door.position.set(XW + 0.02, 0, DZ + 0.5); G.add(door); // Scharnier hinten, öffnet nach außen (+x)
  door.add(box(0.05, 2.22, 1.0, M.steel, 0, 1.11, -0.5)); door.add(box(0.06, 0.05, 0.75, M.dark, -0.06, 1.05, -0.5));
  U.setDoor = k => { door.rotation.y = -k * 1.4; };
  const ex = sign('NOTAUSGANG', '#2cff7a', 1.1, 0.28); ex.position.set(XW - 0.04, 2.6, DZ); ex.rotation.y = -Math.PI / 2; G.add(ex); U.exitSign = ex;
  lamps.push([XW - 0.4, 2.4, DZ, 'green']);
  // Flur hinter der Tür (hell, Neon) – sonst nicht sichtbar
  const FX = XW + 0.15;
  G.add(wbox(3.2, 0.1, 5, M.concrete, FX + 1.6, -0.05, DZ, 2)); G.add(wbox(3.2, 0.2, 5, M.white, FX + 1.6, 2.9, DZ, 2));
  G.add(wbox(0.2, 3, 5, M.white, FX + 3.2, 1.5, DZ, 2)); G.add(wbox(3.2, 3, 0.2, M.white, FX + 1.6, 1.5, DZ - 2.5, 2)); G.add(wbox(3.2, 3, 0.2, M.white, FX + 1.6, 1.5, DZ + 2.5, 2));
  G.add(box(0.25, 0.04, 2.4, M.panel, FX + 1.6, 2.78, DZ)); U.hallLight = [FX + 1.6, 2.4, DZ];
  // Wand-Stück rechts um die Tür schließen: Seitenwand hat dort ein Loch nötig -> Seitenwand rechts in Stücke
  G.children.filter(o => o.isMesh && Math.abs(o.position.x - (XW + 0.15)) < 0.01 && o.geometry.parameters?.height === CEIL).forEach(o => o.visible = false);
  G.add(wbox(0.3, CEIL, ZB - (DZ + 0.6) + 0.3, M.wallFab, XW + 0.15, CEIL / 2, (DZ + 0.6 + ZB + 0.3) / 2, 1.5));
  G.add(wbox(0.3, CEIL, DZ - 0.6 + 0.3, M.wallFab, XW + 0.15, CEIL / 2, (DZ - 0.6 - 0.3) / 2, 1.5));
  G.add(wbox(0.3, CEIL - 2.35, 1.2, M.wallFab, XW + 0.15, 2.35 + (CEIL - 2.35) / 2, DZ, 1.5));
  U.door = { x: XW, z: DZ };

  // Kleinkram: Popcorn-Becher, Mülleimer
  const cupM = new THREE.MeshStandardMaterial({ color: 0xd8d0c0, roughness: 0.7 }); const redM = new THREE.MeshStandardMaterial({ color: 0xb01a22, roughness: 0.6 });
  for (const [x, z, y] of [[-1.0, 6.6, rampY(6.6)], [2.2, 1.0, 0], [-2.9, 9.6, ROW_Y(5)]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.18, 14), R() > 0.5 ? cupM : redM); c.position.set(x, y + 0.09, z); c.rotation.z = x > 0 ? 1.5 : 0; c.castShadow = true; G.add(c); }

  U.lamps = lamps; U.XW = XW; U.ZB = ZB;
  return G;
}
