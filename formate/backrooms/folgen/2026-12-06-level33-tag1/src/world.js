// Level 33 – „Liminal Retail“: endloses Neon-Einkaufszentrum bei Nacht.
// Koordinaten: Halle x -8..8, z -24..26; Erdgeschoss y=0, Galerie y=5, Dach y=10.
// Rolltreppe Mitte (x=0) von z=0 (unten) nach z=9 (oben, Brücke y=5). Modeladen rechts x 8..18, z 3..17.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ph, set3, textTex, rng, load } from './tex.js';

const box = (w, h, d, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; return o; };
function uvScale(geo, sx, sy) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy); return geo; }
// Box mit Welt-UVs (1 Kachel = rep Meter)
function wbox(w, h, d, m, x, y, z, rep = 1) {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); const [a, b] = ax > 0.5 ? [d, h] : ay > 0.5 ? [w, d] : [w, h]; uv.setXY(i, uv.getX(i) * a / rep, uv.getY(i) * b / rep); }
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o;
}
const emis = (c, k = 3) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: c, emissiveIntensity: k, roughness: 0.5 });

export function materials() {
  const M = {};
  M.floor = ph('marble_01', { m: { roughness: 1, envMapIntensity: 0.9 } });
  M.floor.map.repeat.set(1, 1);
  M.granite = ph('granite_tile');
  M.wall = ph('painted_plaster_wall'); M.wall.color = new THREE.Color(0xd9cfc4);
  M.white = ph('white_plaster_02'); M.white.color = new THREE.Color(0xcfc9c2);
  M.metal = ph('metal_plate', { metal: true, m: { color: new THREE.Color(0xb8bcc2), envMapIntensity: 1.0 } });
  M.steel = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, metalness: 0.9, roughness: 0.35, envMapIntensity: 1.1 });
  M.dark = new THREE.MeshStandardMaterial({ color: 0x15171a, metalness: 0.3, roughness: 0.5 });
  M.rubber = new THREE.MeshStandardMaterial({ color: 0x0c0c0d, roughness: 0.55 });
  M.glass = new THREE.MeshPhysicalMaterial({ color: 0xbfe8ea, metalness: 0, roughness: 0.05, transmission: 0, transparent: true, opacity: 0.16, envMapIntensity: 1.2, depthWrite: false, side: THREE.DoubleSide });
  M.carpet = set3('carpet_01_color', 'carpet_01_normal', 'carpet_01_roughness'); M.carpet.color = new THREE.Color(0x8a2f3a);
  M.wood = ph('dark_wood');
  M.leather = ph('fabric_leather_01');
  M.fab = ['cotton_jersey', 'denim_fabric', 'jersey_melange'].map(n => ph(n));
  M.fabCol = [0x2a4a7a, 0x7a2a3a, 0x3a5a3a, 0xc8b89a, 0x1a1a1a, 0x8a6a2a, 0x5a3a6a, 0xd0d0d0].map(c => new THREE.MeshStandardMaterial({ map: load('cotton_jersey_diff'), normalMap: load('cotton_jersey_nor', false), color: c, roughness: 0.9 }));
  M.curtain = new THREE.MeshStandardMaterial({ map: load('jersey_melange_diff'), normalMap: load('jersey_melange_nor', false), color: 0x7a1820, roughness: 0.95, side: THREE.DoubleSide });
  M.ceil = set3('ceiling_02_color', 'ceiling_02_normal', 'ceiling_02_roughness', { emissiveMap: load('ceiling_02_emissive'), emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.0 });
  M.panel = emis(0xf2f6ff, 2.2);
  M.warm = emis(0xffd9a8, 2.4);
  M.sky = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x0b1630, emissiveIntensity: 1.0 });
  M.green = emis(0x2cff7a, 3.0);
  M.plant = new THREE.MeshStandardMaterial({ color: 0x2f5a2a, roughness: 0.8 });
  return M;
}

function neonSign(text, col, w = 3.2) {
  const t = textTex(1024, 256, (c, W, H) => { c.clearRect(0, 0, W, H); c.font = 'bold 150px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = col; c.shadowBlur = 38; c.fillStyle = '#ffffff'; c.fillText(text, W / 2, H / 2 + 8); c.shadowBlur = 16; c.fillStyle = col; c.fillText(text, W / 2, H / 2 + 8); });
  const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 2.2, transparent: true, depthWrite: false, color: 0x000000 });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), m); o.userData.mat = m; return o;
}

export async function buildMall(M) {
  const G = new THREE.Group(); const R = rng(33); const lamps = []; const U = G.userData;
  const gl = new GLTFLoader(); const mdl = async n => (await gl.loadAsync(`./assets/models/${n}/${n}_1k.gltf`)).scene;
  const [plant, bin, bench] = await Promise.all([mdl('potted_plant_01'), mdl('metal_trash_can'), mdl('painted_wooden_bench')]);
  const put = (src, x, y, z, ry = 0, s = 1) => { const o = src.clone(); o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; } }); G.add(o); return o; };

  // ---------- Boden, Wände, Galerien ----------
  const fl = wbox(16, 0.2, 52, M.floor, 0, -0.1, 1, 2.4); G.add(fl);
  // Streifen aus Granit (Laufbahnen)
  for (const x of [-4.6, 4.6]) G.add(wbox(0.5, 0.2, 52, M.granite, x, -0.095, 1, 1));
  // Galerie-Decken über dem EG (Unterseite y=4.6) und Galerie-Böden (y=5)
  for (const sx of [-1, 1]) {
    G.add(wbox(3.5, 0.4, 52, M.white, sx * 6.25, 4.8, 1, 2));
    G.add(wbox(3.5, 0.02, 52, M.floor, sx * 6.25, 5.01, 1, 2.4));
    // Lichtleisten unter der Galerie
    for (let z = -21; z <= 24; z += 6) { const p = box(0.18, 0.04, 2.4, M.panel, sx * 5.2, 4.57, z); G.add(p); lamps.push([sx * 5.2, 4.3, z]); }
    // Glasgeländer oben (x = ±4.5)
    G.add(box(0.03, 1.0, 52, M.glass, sx * 4.55, 5.5, 1)); G.add(box(0.09, 0.07, 52, M.steel, sx * 4.55, 6.03, 1));
    for (let z = -24; z <= 26; z += 2) G.add(box(0.05, 1.05, 0.05, M.steel, sx * 4.55, 5.5, z));
    // Säulen
    for (let z = -20; z <= 24; z += 8) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 10, 24), M.white); c.position.set(sx * 4.85, 5, z); c.castShadow = c.receiveShadow = true; G.add(c); }
    // Außenwand OG mit dunklen Schaufenstern
    G.add(wbox(0.3, 5, 52, M.wall, sx * 8.15, 7.5, 1, 2));
    for (let z = -20; z <= 22; z += 7) { G.add(box(0.05, 2.6, 5.2, M.dark, sx * 7.97, 6.6, z)); const n = neonSign(['SPORT', 'KINO', 'CAFÉ', 'MUSIK', 'OPTIK', 'BÜCHER', 'TECHNIK'][(z + 20) / 7 | 0], ['#ff4fb8', '#3fe6ff', '#ffb040', '#9d6bff'][(z + 24) % 4], 2.6); n.position.set(sx * 7.9, 8.4, z); n.rotation.y = -sx * Math.PI / 2; G.add(n); }
  }
  // Dach + Oberlichter
  G.add(wbox(16, 0.3, 52, M.white, 0, 10.15, 1, 3));
  for (let z = -20; z <= 22; z += 6) { G.add(box(7.6, 0.02, 4.4, M.sky, 0, 9.99, z)); for (const dx of [-1.9, 0, 1.9]) G.add(box(0.08, 0.12, 4.5, M.dark, dx, 9.93, z)); }
  // Stirnwände
  G.add(wbox(6.8, 10, 0.3, M.wall, -4.6, 5, -24.15, 2)); G.add(wbox(6.8, 10, 0.3, M.wall, 4.6, 5, -24.15, 2)); G.add(wbox(2.4, 6.9, 0.3, M.wall, 0, 6.55, -24.15, 2)); G.add(wbox(16, 10, 0.3, M.wall, 0, 5, 26.15, 2));

  // ---------- Schaufenster EG (Displays mit Puppen) ----------
  U.displays = [];
  const shops = [
    [-1, -18, 'BOUTIQUE', '#ff4fb8'], [-1, -10, 'SCHUHE', '#3fe6ff'], [-1, -2, 'PARFÜM', '#c88bff'], [-1, 8, 'MODE 2000', '#ff4fb8'], [-1, 17, 'JEANS', '#3fe6ff'],
    [1, -18, 'ELEKTRO', '#3fe6ff'], [1, -10, 'SPIELWAREN', '#ffb040'], [1, -2, 'UHREN', '#ff4fb8'], [1, 22, 'OPTIK', '#9d6bff'],
  ];
  for (const [sx, z, name, col] of shops) {
    const x0 = sx * 8.0; const g = new THREE.Group(); g.position.set(x0, 0, z); g.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2; G.add(g);
    // lokal: Front bei z=0 (zur Halle), Raum nach -z (3 m tief), Breite 6 (x -3..3)
    g.add(wbox(6.4, 0.45, 3.2, M.wood, 0, 0.225, -1.7, 1));          // Podest
    g.add(wbox(6.4, 4.6, 0.2, M.wall, 0, 2.3, -3.3, 2));             // Rückwand
    g.add(wbox(0.4, 4.6, 3.4, M.white, -3.2, 2.3, -1.6, 2)); g.add(wbox(0.4, 4.6, 3.4, M.white, 3.2, 2.3, -1.6, 2));
    g.add(wbox(6.4, 0.2, 3.4, M.white, 0, 4.5, -1.6, 2));             // Decke
    g.add(box(5.6, 0.05, 0.3, M.warm, 0, 4.37, -0.8));               // Schaufenster-Licht
    g.add(box(6.0, 0.6, 0.12, M.dark, 0, 3.95, 0.1));                 // Blende
    const n = neonSign(name, col, 3.0); n.position.set(0, 3.95, 0.2); g.add(n);
    // Rollgitter halb hochgezogen (oben)
    for (let i = 0; i < 9; i++) g.add(box(6.0, 0.04, 0.04, M.steel, 0, 3.45 + i * 0.05, 0.05));
    const lp = new THREE.Vector3(0, 3.6, -1.0).applyMatrix4(new THREE.Matrix4().compose(g.position, new THREE.Quaternion().setFromEuler(g.rotation), new THREE.Vector3(1, 1, 1)));
    lamps.push([lp.x, lp.y, lp.z, 'warm']);
    // Puppen-Plätze (Welt)
    const toW = (lx, lz) => new THREE.Vector3(lx, 0.45, lz).applyMatrix4(new THREE.Matrix4().compose(g.position, new THREE.Quaternion().setFromEuler(g.rotation), new THREE.Vector3(1, 1, 1)));
    U.displays.push({ sx, z, name, spots: [toW(-1.7, -1.6), toW(0, -2.0), toW(1.7, -1.5)], face: sx > 0 ? -Math.PI / 2 : Math.PI / 2 });
  }
  // Wandstücke zwischen den Läden (EG, x=±8)
  for (const sx of [-1, 1]) {
    const cov = shops.filter(s => s[0] === sx).map(s => [s[1] - 3.2, s[1] + 3.2]); if (sx > 0) cov.push([5.0, 15.0]); cov.sort((a, b) => a[0] - b[0]);
    let z = -24; for (const [a, b] of [...cov, [26, 26]]) { if (a - z > 0.05) G.add(wbox(0.4, 4.6, a - z, M.wall, sx * 8.2, 2.3, (a + z) / 2, 2)); z = Math.max(z, b); }
  }

  // ---------- Info-Säule mit Zettel ----------
  const pil = new THREE.Group(); pil.position.set(2.3, 0, -12); G.add(pil);
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 2.3, 32), M.white); cyl.position.y = 1.15; cyl.castShadow = cyl.receiveShadow = true; pil.add(cyl);
  pil.add(box(0.9, 0.06, 0.9, M.steel, 0, 2.33, 0));
  const mapT = textTex(512, 640, (c, W, H) => { c.fillStyle = '#1b2430'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8c547'; c.font = 'bold 56px Arial'; c.fillText('INFO', 30, 80); c.strokeStyle = '#6a8aa8'; c.lineWidth = 6; for (let i = 0; i < 9; i++) c.strokeRect(40 + (i % 3) * 150, 130 + (i / 3 | 0) * 150, 130, 120); c.fillStyle = '#ff4fb8'; c.beginPath(); c.arc(260, 360, 16, 0, 7); c.fill(); });
  const mp = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.78), new THREE.MeshStandardMaterial({ map: mapT, emissiveMap: mapT, emissive: 0xffffff, emissiveIntensity: 0.9 }));
  mp.position.set(0.43, 1.55, 0); mp.rotation.y = Math.PI / 2; pil.add(mp);
  const noteT = textTex(512, 640, (c, W, H) => { c.fillStyle = '#f1ecdc'; c.fillRect(0, 0, W, H); c.fillStyle = '#b0242a'; c.font = 'bold 50px Arial'; c.textAlign = 'center'; c.fillText('ACHTUNG', W / 2, 80); c.font = 'bold 30px Arial'; c.fillStyle = '#333'; c.fillText('– WACHDIENST –', W / 2, 125); c.fillStyle = '#151515'; c.font = 'bold 44px Arial'; ['Die Puppen sind', 'blind.', '', 'Aber sie hören', 'jeden Schritt', 'auf METALL.'].forEach((l, i) => c.fillText(l, W / 2, 215 + i * 62)); c.fillStyle = 'rgba(200,190,120,0.55)'; c.fillRect(W / 2 - 90, 0, 180, 30); });
  const note = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62), new THREE.MeshStandardMaterial({ map: noteT, roughness: 0.9, side: THREE.DoubleSide }));
  note.position.set(-0.2, 1.42, -0.435); note.rotation.set(0, Math.PI + 0.35, 0.03); pil.add(note);
  // Zettel an der Säulenrundung: leicht gedreht, vor der Fläche
  note.position.set(0, 1.45, -0.445); note.rotation.set(0, Math.PI, 0.02);
  U.note = note; U.pillar = pil;

  // ---------- Abflussgitter ----------
  const dr = new THREE.Group(); dr.position.set(-1.0, 0, -6.5); G.add(dr);
  dr.add(box(0.72, 0.02, 0.72, M.dark, 0, 0.006, 0));
  for (let i = -3; i <= 3; i++) dr.add(box(0.03, 0.03, 0.66, M.steel, i * 0.09, 0.02, 0));
  dr.add(box(0.66, 0.03, 0.04, M.steel, 0, 0.021, 0.31)); dr.add(box(0.66, 0.03, 0.04, M.steel, 0, 0.021, -0.31));
  U.drain = dr;

  // ---------- Rolltreppe (unten z=0, oben z=9 auf y=5) + Brücke ----------
  const esc = new THREE.Group(); G.add(esc); const E0 = new THREE.Vector3(0, 0, 0), E1 = new THREE.Vector3(0, 5, 9);
  const L = E0.distanceTo(new THREE.Vector3(0, 5, 9 - 1.2 - 1.2)); // Schräge
  const incl = Math.atan2(5, 9 - 2.4);
  // Seitenwangen (Glas + Stahl), Handläufe
  for (const sx of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, L + 2.6), M.glass); side.position.set(sx * 0.78, 2.5 + 0.6, 4.5); side.rotation.x = -incl; esc.add(side);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, L + 2.6), M.rubber); rail.position.set(sx * 0.78, 2.5 + 1.1, 4.5); rail.rotation.x = -incl; esc.add(rail);
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, L + 2.4), M.steel); skirt.position.set(sx * 0.66, 2.5 + 0.15, 4.5); skirt.rotation.x = -incl; esc.add(skirt);
  }
  const truss = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.6, L + 2.2), M.white); truss.position.set(0, 2.5 - 0.55, 4.6); truss.rotation.x = -incl; truss.castShadow = truss.receiveShadow = true; esc.add(truss);
  esc.add(wbox(1.6, 0.06, 1.4, M.metal, 0, 0.03, -0.6, 0.5)); esc.add(wbox(1.6, 0.06, 1.4, M.metal, 0, 5.03, 9.7, 0.5));
  // Stufen (bewegt): Pfad unten flach (z -0.2..1.2), Schräge, oben flach (z 7.8..9.2)
  const steps = []; const NS = 26; const stepGeo = new THREE.BoxGeometry(1.1, 0.22, 0.4);
  for (let i = 0; i < NS; i++) { const st = new THREE.Mesh(stepGeo, M.metal); st.castShadow = st.receiveShadow = true; esc.add(st); steps.push(st); for (let k = 0; k < 4; k++) { const r = box(1.1, 0.012, 0.03, M.dark, 0, 0.112, -0.15 + k * 0.1); st.add(r); } }
  const pathLen = 1.4 + Math.hypot(5, 9 - 2.4) + 1.4;
  const along = u => { // u in Metern entlang
    if (u < 1.4) return [0, -0.11, -0.2 + u];
    const d = Math.hypot(5, 6.6); if (u < 1.4 + d) { const k = (u - 1.4) / d; return [0, -0.11 + 5 * k, 1.2 + 6.6 * k]; }
    const k = u - 1.4 - d; return [0, 4.89, 7.8 + k];
  };
  U.escalator = { steps, setTime: t => { for (let i = 0; i < NS; i++) { const u = ((i / NS) * pathLen + t * 0.5) % pathLen; const p = along(u); steps[i].position.set(...p); const onSlope = u > 1.4 && u < pathLen - 1.4; steps[i].rotation.x = 0; steps[i].scale.y = onSlope ? 1 : 0.5; } }, along, top: [0, 5, 9.6], bottom: [0, 0, -0.3] };
  // Brücke oben über die Halle (z 9..12)
  G.add(wbox(9.0, 0.35, 3.0, M.white, 0, 4.83, 10.5, 2)); G.add(wbox(9.0, 0.02, 3.0, M.floor, 0, 5.01, 10.5, 2.4));
  for (const sz of [9.0, 12.0]) if (sz === 12.0) { G.add(box(9.0, 1.0, 0.03, M.glass, 0, 5.5, sz)); G.add(box(9.0, 0.07, 0.09, M.steel, 0, 6.03, sz)); }

  // ---------- Pflanzkübel, Bänke, Mülleimer ----------
  for (const [x, z] of [[-2.6, -16], [2.6, -3], [-2.6, 5], [2.6, 15], [-2.6, 20]]) {
    G.add(wbox(2.2, 0.7, 1.0, M.granite, x, 0.35, z, 1)); G.add(box(2.0, 0.04, 0.8, new THREE.MeshStandardMaterial({ color: 0x2b1d12, roughness: 1 }), x, 0.71, z));
    put(plant, x - 0.5, 0.7, z, R() * 6); put(plant, x + 0.5, 0.7, z, R() * 6, 0.9);
  }
  put(bench, -3.2, 0, -9, Math.PI / 2); put(bench, 3.2, 0, 2.5, -Math.PI / 2); put(bin, 3.6, 0, -6.8, 0.4); put(bin, -3.6, 0, 12, 1.2);

  // ---------- Fahrstuhl (Ankunft) in der Stirnwand z=-24 ----------
  const el = new THREE.Group(); el.position.set(0, 0, -23.95); G.add(el);
  el.add(box(0.14, 3.1, 0.14, M.steel, -1.13, 1.55, 0.06)); el.add(box(0.14, 3.1, 0.14, M.steel, 1.13, 1.55, 0.06)); el.add(box(2.4, 0.14, 0.14, M.steel, 0, 3.03, 0.06)); // Rahmen
  const cab = new THREE.Group(); el.add(cab);
  cab.add(wbox(2.2, 0.1, 3.8, M.metal, 0, 0.0, -2.0, 0.6)); cab.add(box(2.2, 2.8, 0.08, M.steel, 0, 1.4, -3.9)); cab.add(box(0.08, 2.8, 3.8, M.steel, -1.1, 1.4, -2.0)); cab.add(box(0.08, 2.8, 3.8, M.steel, 1.1, 1.4, -2.0));
  cab.add(box(2.2, 0.08, 3.8, M.panel, 0, 2.82, -2.0));
  const dL = box(0.92, 2.6, 0.05, M.steel, -0.46, 1.3, 0.16), dR = box(0.92, 2.6, 0.05, M.steel, 0.46, 1.3, 0.16); el.add(dL, dR);
  const dispT = textTex(256, 128, (c, W, H) => { c.fillStyle = '#080808'; c.fillRect(0, 0, W, H); c.fillStyle = '#ff6a1a'; c.font = 'bold 90px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('33', W / 2, H / 2 + 4); });
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), new THREE.MeshStandardMaterial({ map: dispT, emissiveMap: dispT, emissive: 0xffffff, emissiveIntensity: 1.6 })); disp.position.set(0, 3.35, 0.2); el.add(disp);
  el.add(box(0.7, 0.36, 0.06, M.dark, 0, 3.35, 0.15));
  U.setDoors = k => { dL.position.x = -0.46 - 0.9 * k; dR.position.x = 0.46 + 0.9 * k; };
  // Notausgang-Schild grün über dem Fahrstuhl
  const ex = neonSign('AUSGANG', '#2cff7a', 1.4); ex.position.set(0, 3.9, -23.8); G.add(ex);

  // ---------- Modeladen rechts (x 8.6..18, z 3..17), Eingang z 6..14 ----------
  const S = new THREE.Group(); G.add(S); U.store = S;
  // Ladenwand-Öffnung: Wandstück (x=8.6) über die volle Länge ist schon da -> Öffnung ausschneiden: Wand dort neu in Stücken
  G.add(wbox(0.3, 1.4, 8.0, M.wall, 8.6, 3.9, 10, 2)); // Sturz über dem Eingang
  G.add(wbox(0.3, 3.2, 1.2, M.wall, 8.6, 1.6, 5.6, 2)); G.add(wbox(0.3, 3.2, 1.2, M.wall, 8.6, 1.6, 14.4, 2));
  const sn = neonSign('MODE PARADIES', '#ff4fb8', 4.2); sn.position.set(8.4, 3.85, 10); sn.rotation.y = -Math.PI / 2; G.add(sn);
  S.add(wbox(10.2, 0.04, 14, M.carpet, 13.7, 0.02, 10, 1.6));                      // Teppich
  S.add(wbox(8.8, 0.2, 14, M.white, 13.0, 4.6, 10, 2)); // Decke (über der Treppe offen)
  S.add(wbox(0.3, 9.6, 16, M.wall, 18.95, 4.8, 10.5, 2));                            // Rückwand
  S.add(wbox(10.4, 4.6, 0.3, M.wall, 13.8, 2.3, 2.85, 2)); S.add(wbox(10.4, 4.6, 0.3, M.wall, 13.8, 2.3, 17.15, 2)); S.add(wbox(1.4, 5.0, 0.3, M.wall, 18.2, 7.1, 2.85, 2));
  for (let z = 4.5; z <= 15.5; z += 3.5) { S.add(box(4.0, 0.05, 0.25, M.panel, 12.8, 4.48, z)); lamps.push([12.8, 4.1, z, 'store']); }
  // Kleiderständer: Reihen in x-Richtung, Gänge dazwischen
  U.racks = [];
  for (const rz of [5.2, 8.0, 12.0, 14.8]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 3.4, 8), M.steel); rail.rotation.z = Math.PI / 2; rail.position.set(12.2, 1.45, rz); S.add(rail);
    for (const dx of [-1.6, 1.6]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.45, 8), M.steel); leg.position.set(12.2 + dx, 0.73, rz); S.add(leg); S.add(box(0.5, 0.03, 0.5, M.steel, 12.2 + dx, 0.03, rz)); }
    for (let i = 0; i < 16; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.85 + R() * 0.25, 0.48), M.fabCol[(i * 3 + rz | 0) % 8]); c.position.set(10.7 + i * 0.2 + R() * 0.04, 1.0, rz); c.rotation.y = (R() - 0.5) * 0.2; c.castShadow = true; S.add(c); }
    U.racks.push(rz);
  }
  // Umkleiden hinten (x 15..17.6, z 6..14): 3 Kabinen mit roten Vorhängen
  for (let i = 0; i < 3; i++) { const z = 6.6 + i * 2.6; S.add(wbox(2.6, 2.4, 0.08, M.white, 16.3, 1.2, z - 1.3, 2)); const cu = new THREE.Mesh(uvScale(new THREE.PlaneGeometry(2.3, 2.2, 24, 1), 2, 1), M.curtain); const pa = cu.geometry.attributes.position; for (let k = 0; k < pa.count; k++) pa.setZ(k, Math.sin(pa.getX(k) * 9) * 0.05); cu.geometry.computeVertexNormals(); cu.position.set(15.0, 1.2, z); cu.rotation.y = Math.PI / 2; cu.castShadow = true; S.add(cu); }
  S.add(wbox(2.6, 2.4, 0.08, M.white, 16.3, 1.2, 14.4, 2)); S.add(wbox(0.08, 2.4, 7.8, M.white, 17.6, 1.2, 10.5, 2));
  const umk = neonSign('UMKLEIDEN', '#ffb040', 1.8); umk.position.set(14.9, 2.75, 9.2); umk.rotation.y = -Math.PI / 2; S.add(umk);
  // Treppe hinter den Umkleiden: x 17.7..18.15? -> eigener Gang entlang der Rückwand nach oben (z 4 -> 15, y 0 -> 5)
  const stair = new THREE.Group(); S.add(stair); const nSt = 26;
  for (let i = 0; i < nSt; i++) stair.add(wbox(0.9, 0.19, 0.42, M.granite, 18.2, 0.1 + i * 0.192, 4.2 + i * 0.42, 1));
  stair.add(box(0.05, 0.05, 11.5, M.steel, 17.72, 1.0, 9.6)); // Handlauf (schräg genähert)
  stair.children[stair.children.length - 1].rotation.x = -Math.atan2(5, 11);
  stair.children[stair.children.length - 1].position.y = 3.4;
  const exitT = neonSign('AUSGANG ↑', '#2cff7a', 1.6); exitT.position.set(18.2, 3.4, 3.05); S.add(exitT);
  U.stairTop = [18.2, 5.0, 15.3];
  // Puppen-Plätze im Laden (zwischen den Ständern)
  U.storeSpots = [[11.0, 6.6], [13.6, 6.6], [10.4, 10.0], [12.4, 10.0], [14.2, 10.2], [11.6, 13.4], [13.8, 13.4], [15.4, 16.2]];

  // OG-Gang hinter der Treppe (dunkel, mit Notlicht) – Ziel
  S.add(wbox(1.6, 0.2, 5, M.floor, 18.2, 4.92, 17.4, 2)); S.add(wbox(1.6, 3.2, 0.3, M.wall, 18.2, 6.6, 20.0, 2)); S.add(wbox(0.3, 3.2, 5, M.wall, 17.3, 6.6, 17.4, 2)); S.add(box(0.7, 0.14, 0.05, M.green, 18.2, 7.3, 19.82)); lamps.push([18.2, 6.8, 18.8, 'green']);

  U.lamps = lamps;
  return G;
}
