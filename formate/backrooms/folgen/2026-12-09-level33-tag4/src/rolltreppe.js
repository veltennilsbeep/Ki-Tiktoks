// Level 33 – Tag 4: endlose Rolltreppen-Halle der Mall.
// Achsen: Rolltreppen laufen in +z bergauf (30°). E1 (links, x=-0.8) fährt erst hoch, E2 (rechts, x=+0.8) erst runter.
// Atrium |x| < 2.2 offen; Galerien links/rechts auf jedem Stockwerk (y = j*FH), Läden ab |x| = 7.
// Brücken über das Atrium auf jedem Stockwerk (Nummer + Regel-Schild). Unten (y=0, z<0) Landung, oben (y=6*FH) Ausstieg.
// Rundum geschlossen: Galerien laufen z -16..64, Stirnwände mit Läden; oben/unten verliert sich alles im Dunst.
import * as THREE from 'three';
import { ph, set3, textTex, rng } from './tex.js';
import { sign } from './foodcourt.js';

export const TAN = Math.tan(Math.PI / 6), FH = 4.6, ZF = FH / TAN; // Stockwerkshöhe, z-Abstand pro Stockwerk (7.97)
export const SD = 0.4, SR = SD * TAN; // Stufentiefe, Stufenhöhe
export const EX = [-0.8, 0.8]; // Mitte E1, E2
export const TOPJ = 6, ZTOP = TOPJ * ZF; // Ausstieg oben
export const NUM0 = 10; // Stockwerk j trägt die Nummer NUM0 + j
export const bridgeZ = j => (j - 1) * ZF + 1.3; // Brücke auf Stockwerk j liegt über der Treppe bei diesem z
export const stepY = z => z * TAN; // Linie der Stufenvorderkanten

const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
function wbox(w, h, d, m, x, y, z, rep = 1) {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); const [a, b] = ax > 0.5 ? [d, h] : ay > 0.5 ? [w, d] : [w, h]; uv.setXY(i, uv.getX(i) * a / rep, uv.getY(i) * b / rep); }
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o;
}
const cyl = (r1, r2, h, m, x, y, z, seg = 20) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const emis = (c, k = 3) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: c, emissiveIntensity: k, roughness: 0.5 });
const std = (c, r = 0.6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });

export function materials() {
  const M = {};
  M.floor = ph('marble_01'); M.floor.color = new THREE.Color(0xd8cfbe); M.floor.roughness = 0.55;
  M.wall = ph('painted_plaster_wall'); M.wall.color = new THREE.Color(0xd6c7a6);
  M.stucco = ph('white_stucco'); M.stucco.color = new THREE.Color(0xcfc5b0);
  M.concrete = ph('concrete_wall_001'); M.concrete.color = new THREE.Color(0x8a8784);
  M.granite = ph('granite_tile'); M.granite.color = new THREE.Color(0x9a948a);
  M.metal = ph('metal_plate', { metal: true }); M.metal.color = new THREE.Color(0xb4b8bc);
  M.tread = ph('metal_plate', { metal: true }); M.tread.color = new THREE.Color(0x8c9096); M.tread.roughness = 0.5;
  M.carpet = set3('carpet_01_color', 'carpet_01_normal', 'carpet_01_roughness'); M.carpet.color = new THREE.Color(0x6a5a48);
  M.ceil = set3('ceiling_02_color', 'ceiling_02_normal', 'ceiling_02_roughness'); M.ceil.color = new THREE.Color(0xbdb5a4);
  M.steel = new THREE.MeshStandardMaterial({ color: 0xb0b6bc, metalness: 0.9, roughness: 0.25, envMapIntensity: 1.2 });
  M.bsteel = new THREE.MeshStandardMaterial({ color: 0x5e646c, metalness: 0.85, roughness: 0.45 });
  M.dark = std(0x0e0f11, 0.6, 0.2); M.black = std(0x060606, 0.95); M.rubber = std(0x111111, 0.55);
  M.panel = emis(0xf4f8ff, 2.4); M.warm = emis(0xffcf98, 2.0); M.strip = emis(0xcfe4ff, 2.6); M.combY = std(0xb89a3a, 0.5, 0.3);
  M.glass = new THREE.MeshPhysicalMaterial({ color: 0x9fb4c0, roughness: 0.06, metalness: 0, transparent: true, opacity: 0.2, envMapIntensity: 1.4, depthWrite: false, side: THREE.DoubleSide });
  M.shopGlass = new THREE.MeshPhysicalMaterial({ color: 0x18202a, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.55, envMapIntensity: 1.5 });
  M.shutter = ph('metal_plate_02', { metal: true }); M.shutter.color = new THREE.Color(0x8a8c8e);
  M.plant = std(0x2f6a2a, 0.7); M.pot = std(0x4a3c30, 0.8);
  M.cloth = ph('cotton_jersey'); M.cloth.color = new THREE.Color(0xf2f0ea);
  M.shopIn = [0xffe3b8, 0xfff0dc, 0xd8ecff, 0xffd6c8, 0xe8ffe4].map(c => emis(c, 0.9));
  M.rack = [std(0x9a3a30, 0.8), std(0x2a4a7a, 0.8), std(0xd8c8a8, 0.85), std(0x3a6a4a, 0.8), std(0x222222, 0.8)];
  return M;
}

// Stufe: Kasten mit Rillen-Tread + dunkler Setzstufe + feiner Kammkante
function stepGeo() { const g = new THREE.BoxGeometry(1.0, SR, SD * 0.98); g.translate(0, -SR / 2, 0); return g; }

export function buildHall(M) {
  const G = new THREE.Group(); const U = G.userData; const lamps = []; U.lamps = lamps; const R = rng(33);
  const ZA = -16, ZB = 64, ZL = ZB - ZA, ZC = (ZA + ZB) / 2;
  // ---------- Galerien ----------
  const shopNames = ['MODE', 'SCHUHE', 'OPTIK', 'BÜCHER', 'SPIELWAREN', 'PARFÜMERIE', 'ELEKTRO', 'UHREN', 'TASCHEN', 'DESSOUS', 'SPORT', 'KAFFEE', 'JUWELIER', 'FOTO'];
  const signCache = {};
  for (let j = 0; j <= 8; j++) {
    const y = j * FH;
    for (const sd of [-1, 1]) {
      // Boden + Deckenplatte darunter
      if (j > 0) {
        G.add(wbox(7.8, 0.45, ZL, M.concrete, sd * 6.1, y - 0.225, ZC, 4));
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(7.8, ZL), M.floor); fl.rotation.x = -Math.PI / 2; fl.position.set(sd * 6.1, y + 0.003, ZC); fl.receiveShadow = true;
        { const uv = fl.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 7.8 / 2, uv.getY(i) * ZL / 2); } G.add(fl);
        // Brüstung (Stirnseite zum Atrium) mit Lichtband darunter
        G.add(wbox(0.16, 0.85, ZL, M.stucco, sd * 2.22, y - 0.38, ZC, 2));
        const cove = box(0.03, 0.05, ZL, M.strip, sd * 2.12, y - 0.82, ZC); cove.castShadow = false; G.add(cove);
        // Glasgeländer + Handlauf
        const gl = new THREE.Mesh(new THREE.PlaneGeometry(ZL, 1.0), M.glass); gl.rotation.y = Math.PI / 2; gl.position.set(sd * 2.3, y + 0.55, ZC); G.add(gl);
        G.add(box(0.07, 0.06, ZL, M.steel, sd * 2.3, y + 1.08, ZC));
        for (let z = ZA + 1; z < ZB; z += 1.6) G.add(box(0.04, 1.05, 0.04, M.steel, sd * 2.3, y + 0.53, z));
      }
      // Decke der Galerie (Unterseite der Platte darüber) + Downlights
      if (j < 8) {
        const ce = new THREE.Mesh(new THREE.PlaneGeometry(7.8, ZL), M.ceil); ce.rotation.x = Math.PI / 2; ce.position.set(sd * 6.1, y + FH - 0.452, ZC);
        { const uv = ce.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 7.8 / 2.4, uv.getY(i) * ZL / 2.4); } G.add(ce);
        for (let z = ZA + 2; z < ZB; z += 4) {
          const d = cyl(0.13, 0.13, 0.02, M.panel, sd * 4.4, y + FH - 0.465, z, 16); d.castShadow = false; G.add(d);
          if (j <= 7 && Math.abs(z - 20) < 40) lamps.push([sd * 4.4, y + FH - 0.6, z]);
        }
        // Säulen
        for (let z = ZA + 4; z < ZB; z += 8) G.add(cyl(0.28, 0.28, FH - 0.45, M.stucco, sd * 2.75, y + (FH - 0.45) / 2, z, 24));
      }
      // Läden: Fronten bei |x| = 7, je 6 m
      if (j < 8) for (let z0 = ZA, k = 0; z0 < ZB; z0 += 6, k++) {
        const zc = z0 + 3, x = sd * 7.0; const r = R(); const kind = r < 0.38 ? 'shutter' : 'glass';
        G.add(wbox(0.3, FH - 0.45, 0.4, M.wall, x, y + (FH - 0.45) / 2, z0, 2)); // Pfeiler
        if (kind === 'shutter') {
          const sh = wbox(0.06, 2.9, 5.6, M.shutter, x + sd * 0.12, y + 1.45, zc, 1); G.add(sh);
          for (let yy = 0.15; yy < 2.9; yy += 0.16) G.add(box(0.03, 0.02, 5.6, M.bsteel, x - sd * 0.09, y + yy, zc));
        } else {
          const back = box(0.1, 2.9, 5.6, M.shopIn[(j + k) % 5], x + sd * 3.0, y + 1.45, zc); back.castShadow = false; G.add(back);
          G.add(wbox(6.0, 0.05, 5.6, M.carpet, x + sd * 1.5, y + 0.03, zc, 2));
          const gl = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.9), M.shopGlass); gl.rotation.y = -sd * Math.PI / 2; gl.position.set(x, y + 1.45, zc); G.add(gl);
          // Kleiderständer / Regale im Laden
          for (let q = 0; q < 3; q++) { const zz = zc - 1.8 + q * 1.8; G.add(box(0.05, 1.3, 1.2, M.steel, x + sd * (1.2 + q * 0.5), y + 0.7, zz)); for (let c = 0; c < 6; c++) G.add(box(0.36, 0.75, 0.1, M.rack[(k + q + c) % 5], x + sd * (1.2 + q * 0.5), y + 0.9, zz - 0.5 + c * 0.2)); }
        }
        // Schild-Band über dem Laden
        const nm = shopNames[(j * 5 + k * 3) % shopNames.length];
        const keyS = nm + (kind === 'shutter' ? 'd' : 'l');
        const sg = signCache[keyS] ??= sign(nm, kind === 'shutter' ? '#8a7a60' : '#ffe8c0', 3.6, 0.6, { k: kind === 'shutter' ? 0.6 : 1.4, fs: 0.62 });
        const s = new THREE.Mesh(sg.geometry, sg.material); s.rotation.y = -sd * Math.PI / 2; s.position.set(x - sd * 0.08, y + 3.45, zc); G.add(s);
        G.add(wbox(0.12, 0.75, 6.0, M.stucco, x + sd * 0.02, y + 3.45, zc, 2));
      }
      // Pflanzen + Bänke auf der Galerie
      if (j > 0 && j < 8) for (let z = ZA + 6, q = 0; z < ZB; z += 8, q++) {
        if (q % 2) { G.add(cyl(0.32, 0.26, 0.55, M.pot, sd * 3.3, y + 0.28, z, 16)); const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 1), M.plant); p.position.set(sd * 3.3, y + 0.95, z); p.scale.set(1, 1.3, 1); p.castShadow = true; G.add(p); }
        else { G.add(box(0.5, 0.08, 1.6, M.dark, sd * 4.0, y + 0.45, z)); G.add(box(0.06, 0.45, 0.06, M.steel, sd * 4.0, y + 0.22, z - 0.7)); G.add(box(0.06, 0.45, 0.06, M.steel, sd * 4.0, y + 0.22, z + 0.7)); }
      }
    }
  }
  // Stirnwände vorne/hinten über volle Höhe (Atrium-Ende, mit Läden-Optik)
  for (const z of [ZA - 0.2, ZB + 0.2]) G.add(wbox(20, 9 * FH, 0.4, M.wall, 0, 9 * FH / 2 - 0.5, z, 3));
  // Erdgeschoss-Boden (unten) über volle Breite
  { const fl = new THREE.Mesh(new THREE.PlaneGeometry(20, ZL), M.granite); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.002, ZC); fl.receiveShadow = true; const uv = fl.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 10, uv.getY(i) * ZL / 2); G.add(fl); }
  // Glasdach ganz oben (dunkel, Nacht)
  G.add(box(20, 0.3, ZL, M.dark, 0, 9 * FH - 0.3, ZC));

  // ---------- Brücken ----------
  U.bridges = []; U.ruleSigns = [];
  const ruleTex = sign('LAUF NIE\nGEGEN DIE\nFAHRTRICHTUNG', '#ffd060', 2.3, 1.25, { k: 2.0, fs: 0.78, frame: 1 });
  U.ruleMat = ruleTex.material;
  for (let j = 1; j <= 7; j++) {
    const y = j * FH, z = bridgeZ(j); const B = new THREE.Group();
    B.add(wbox(4.6, 0.5, 2.0, M.concrete, 0, y - 0.25, z, 2));
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.0), M.floor); fl.rotation.x = -Math.PI / 2; fl.position.set(0, y + 0.003, z); B.add(fl);
    for (const sz of [-1, 1]) {
      B.add(wbox(4.6, 0.55, 0.12, M.stucco, 0, y - 0.3, z + sz * 1.02, 1));
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.0), M.glass); gl.position.set(0, y + 0.55, z + sz * 0.98); B.add(gl);
      B.add(box(4.4, 0.06, 0.07, M.steel, 0, y + 1.08, z + sz * 0.98));
      const cv = box(4.4, 0.04, 0.03, M.strip, 0, y - 0.6, z + sz * 1.1); cv.castShadow = false; B.add(cv);
    }
    // Stockwerksnummer groß an der Brüstung: zweimal auf der Seite zur ankommenden Treppe (-z), einmal mittig auf der Rückseite (+z)
    const numT = sign(String(NUM0 + j), '#f4e9d0', 1.0, 0.5, { k: 1.6, fs: 0.9, bg: '#14110c' });
    for (const sx of [-1.75, 1.75]) { const n = new THREE.Mesh(numT.geometry, numT.material); n.position.set(sx, y - 0.3, z - 1.13); n.rotation.y = Math.PI; B.add(n); }
    { const n = new THREE.Mesh(numT.geometry, numT.material); n.position.set(0, y - 0.3, z + 1.13); B.add(n); }
    // Regel-Schild hängt an zwei Seilen unter der Brücke (Vorderkante), Schrift zur ankommenden Treppe (-z)
    const rs = new THREE.Mesh(ruleTex.geometry, ruleTex.material); rs.position.set(0, y - 1.12, z - 0.7); rs.rotation.y = Math.PI; B.add(rs);
    const rb = box(2.4, 1.35, 0.05, M.dark, 0, y - 1.12, z - 0.67); B.add(rb);
    for (const sx of [-0.9, 0.9]) B.add(box(0.012, 0.5, 0.012, M.steel, sx, y - 0.6, z - 0.68));
    // Lampen unter der Brücke
    for (const sx of [-1.4, 1.4]) { const d = cyl(0.12, 0.12, 0.02, M.panel, sx, y - 0.51, z + 0.5, 16); d.castShadow = false; B.add(d); lamps.push([sx, y - 0.7, z + 0.5]); }
    G.add(B); U.bridges.push(B); U.ruleSigns.push(rs);
  }
  // Ziffern bei der Brücke sind „hinten/vorn“ gespiegelt: Rückseite (Richtung +z) bekommt dieselbe Nummer
  // ---------- Rolltreppen ----------
  U.esc = [];
  const sg = stepGeo();
  for (let e = 0; e < 2; e++) {
    const x = EX[e]; const N = Math.ceil(ZTOP / SD) + 6;
    const steps = new THREE.InstancedMesh(sg, M.tread, N); steps.castShadow = true; steps.receiveShadow = true;
    const risers = new THREE.InstancedMesh(new THREE.BoxGeometry(0.98, SR * 0.96, 0.02), M.black, N);
    const edge = new THREE.InstancedMesh(new THREE.BoxGeometry(0.98, 0.012, 0.035), M.combY, N);
    G.add(steps, risers, edge); U.esc.push({ x, steps, risers, edge, N });
    // Unterbau / Verkleidung (schräger Kasten)
    const L = Math.hypot(ZTOP, ZTOP * TAN); const trussM = M.steel;
    const tr = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.1, L), trussM); tr.position.set(x, ZTOP * TAN / 2 - 0.75, ZTOP / 2); tr.rotation.x = -Math.PI / 6; tr.castShadow = tr.receiveShadow = true; G.add(tr);
    const under = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.04, L), M.bsteel); under.position.set(x, ZTOP * TAN / 2 - 1.31, ZTOP / 2); under.rotation.x = -Math.PI / 6; G.add(under);
    // Sockelblech (Skirt) + Lichtband + Glasbalustrade + Handlauf beidseitig
    for (const sx of [-1, 1]) {
      const bx = x + sx * 0.55;
      const sk = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, L), M.steel); sk.position.set(bx, ZTOP * TAN / 2 + 0.05, ZTOP / 2); sk.rotation.x = -Math.PI / 6; G.add(sk);
      const ls = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.025, L), M.strip); ls.position.set(bx - sx * 0.035, ZTOP * TAN / 2 + 0.2, ZTOP / 2); ls.rotation.x = -Math.PI / 6; G.add(ls);
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(L, 0.85), M.glass); gl.rotation.set(0, Math.PI / 2, 0); gl.position.set(bx, ZTOP * TAN / 2 + 0.62, ZTOP / 2);
      gl.rotateOnWorldAxis(new THREE.Vector3(1, 0, 0), -Math.PI / 6); G.add(gl);
      const hr = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, L), M.rubber); hr.position.set(bx, ZTOP * TAN / 2 + 1.06, ZTOP / 2); hr.rotation.x = -Math.PI / 6; hr.castShadow = true; G.add(hr);
      // Enden: massiver Edelstahl-Sockel mit Glas, Handlauf als Halbbogen (unten und oben)
      for (const [yb, zb, dir] of [[0, -0.75, -1], [ZTOP * TAN, ZTOP + 0.75, 1]]) {
        G.add(box(0.08, 0.3, 1.5, M.steel, bx, yb + 0.15, zb)); { const g2 = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.72), M.glass); g2.rotation.y = Math.PI / 2; g2.position.set(bx, yb + 0.66, zb); G.add(g2); }
        const hr2 = box(0.09, 0.07, 1.5, M.rubber, bx, yb + 1.06, zb); G.add(hr2);
        const arc = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.04, 8, 20, Math.PI), M.rubber); arc.rotation.order = 'YXZ'; arc.rotation.set(0, -dir * Math.PI / 2, -Math.PI / 2); arc.position.set(bx, yb + 0.56, zb + dir * 0.75); G.add(arc);
      }
    }
  }
  // Mitteldeck zwischen den Treppen (Edelstahl, schräg) + Seitenbleche außen
  { const L = Math.hypot(ZTOP, ZTOP * TAN); const d = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, L), M.steel); d.position.set(0, ZTOP * TAN / 2 + 0.95, ZTOP / 2); d.rotation.x = -Math.PI / 6; G.add(d);
    for (const sx of [-1, 1]) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.9, L), M.steel); o.position.set(sx * 1.45, ZTOP * TAN / 2 + 0.3, ZTOP / 2); o.rotation.x = -Math.PI / 6; G.add(o); } }
  // Landungen: Kammplatten unten (y=0, z 0..-1.6) und oben (y=top, z ZTOP..ZTOP+1.6)
  for (const x of EX) { G.add(box(1.0, 0.03, 1.6, M.tread, x, 0.015, -0.8)); G.add(box(1.0, 0.03, 0.08, M.combY, x, 0.035, -0.04)); G.add(box(1.0, 0.03, 1.6, M.tread, x, ZTOP * TAN + 0.015, ZTOP + 0.8)); G.add(box(1.0, 0.03, 0.08, M.combY, x, ZTOP * TAN + 0.035, ZTOP + 0.04)); }
  // Unten: Fliesenfläche mit Absperrpfosten + Info-Säule; oben: Ausstiegs-Plattform übers Atrium + dunkler Gang mit Notausgang
  { const yT = TOPJ * FH; const pl = wbox(4.6, 0.5, ZB - ZTOP, M.concrete, 0, yT - 0.25, (ZB + ZTOP) / 2, 2); G.add(pl);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(4.4, ZB - ZTOP), M.floor); fl.rotation.x = -Math.PI / 2; fl.position.set(0, yT + 0.004, (ZB + ZTOP) / 2); G.add(fl);
    const ex = sign('AUSGANG', '#3cff7a', 1.6, 0.45, { k: 2.4, fs: 0.7, bg: '#03140a' }); ex.position.set(0, yT + 2.9, ZTOP + 6.0); ex.rotation.y = Math.PI; G.add(ex); U.exitSign = ex;
    G.add(box(1.7, 0.5, 0.08, M.dark, 0, yT + 2.9, ZTOP + 6.05));
    lamps.push([0, yT + 2.6, ZTOP + 5.4]);
    // Gang: zwei Wände, Tür
    for (const sx of [-1, 1]) G.add(wbox(0.2, 3.4, 8, M.wall, sx * 1.3, yT + 1.7, ZTOP + 10, 2));
    G.add(wbox(2.8, 0.2, 8, M.ceil, 0, yT + 3.45, ZTOP + 10, 2));
    const door = box(1.1, 2.2, 0.08, M.bsteel, 0, yT + 1.1, ZTOP + 13.8); G.add(door);
    const doorL = box(0.9, 0.05, 0.02, emis(0x8aff9a, 1.2), 0, yT + 2.35, ZTOP + 13.75); G.add(doorL);
  }
  { // unten: Absperrpfosten, Info-Säule, Pflanzenkübel, Bänke rund um die Landung
    for (const [x, z] of [[-2.0, -3.0], [2.0, -3.0], [-2.0, -6.0], [2.0, -6.0]]) { G.add(cyl(0.05, 0.05, 0.95, M.steel, x, 0.48, z, 12)); G.add(cyl(0.16, 0.18, 0.04, M.steel, x, 0.02, z, 16)); }
    G.add(box(0.04, 0.06, 3.0, std(0x8a1a1a, 0.6), -2.0, 0.85, -4.5)); G.add(box(0.04, 0.06, 3.0, std(0x8a1a1a, 0.6), 2.0, 0.85, -4.5));
    const info = wbox(0.9, 2.4, 0.9, M.stucco, 0, 1.2, -9.5, 1); G.add(info);
    const map = sign('EBENE 11\nRolltreppen ↑', '#f4e9d0', 0.8, 0.9, { k: 1.2, fs: 0.5, bg: '#1a1712' }); map.position.set(0, 1.5, -9.04); map.rotation.y = Math.PI; G.add(map);
    for (const [x, z] of [[-3.6, -2], [3.6, -2], [-3.6, -10], [3.6, -10]]) { G.add(cyl(0.4, 0.32, 0.6, M.pot, x, 0.3, z, 16)); const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 1), M.plant); p.position.set(x, 1.1, z); p.scale.set(1, 1.35, 1); p.castShadow = true; G.add(p); }
    lamps.push([0, 3.5, -2.5], [0, 3.5, -7]);
    // Erdgeschoss-Decke über der Landung (Galerie 1 erstreckt sich hier über das Atrium nicht – offenes Atrium)
  }
  // Hängeleuchten im Atrium (Kugeln an Seilen) – eine pro Stockwerk zwischen den Brücken
  U.globes = [];
  for (let j = 1; j <= 8; j++) for (const sx of [-1.75, 1.75]) {
    const z = bridgeZ(j) - 4.4, y = j * FH - 1.6; if (y < stepY(z) + 2.6) continue;
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), M.warm); gl.position.set(sx, y, z); gl.userData.keep = true; G.add(gl); U.globes.push(gl);
    { const cb = box(0.01, 1.6, 0.01, M.bsteel, sx, y + 0.9, z); cb.userData.keep = true; G.add(cb); gl.userData.cable = cb; }
    lamps.push([sx, y - 0.2, z]);
  }
  U.ZA = ZA; U.ZB = ZB;
  return G;
}

// Stufen bewegen: off = zurückgelegter Weg entlang z (positiv = nach oben)
const _m = new THREE.Matrix4();
export function setSteps(U, e, off) {
  const E = U.esc[e]; const n = E.N, Lz = n * SD;
  for (let i = 0; i < n; i++) {
    let z = ((i * SD + off) % Lz + Lz) % Lz - 2 * SD; // Vorderkante (unten) der Stufe
    const vis = z > -0.05 && z < ZTOP - SD + 0.05;
    const zc = z + SD / 2, yt = stepY(z) + SR; // Trittfläche
    _m.makeTranslation(E.x, yt, zc); if (!vis) _m.makeScale(0, 0, 0); E.steps.setMatrixAt(i, _m);
    _m.makeTranslation(E.x, yt - SR / 2, z + 0.012); if (!vis) _m.makeScale(0, 0, 0); E.risers.setMatrixAt(i, _m);
    _m.makeTranslation(E.x, yt + 0.004, z + SD - 0.03); if (!vis) _m.makeScale(0, 0, 0); E.edge.setMatrixAt(i, _m);
  }
  E.steps.instanceMatrix.needsUpdate = E.risers.instanceMatrix.needsUpdate = E.edge.instanceMatrix.needsUpdate = true;
}
// Höhe der Trittfläche bei z, wenn die Stufen um off verschoben sind
export function treadY(z, off) { const zz = z - off; const i = Math.floor(zz / SD + 1e-6); return stepY(i * SD + off) + SR; }
// z-Mitte der nächsten Stufe
export function snapZ(z, off) { const zz = z - off; const i = Math.floor(zz / SD); return i * SD + off + SD / 2; }

export function animHall(U, t) {
  U.globes.forEach((g, i) => { g.material.emissiveIntensity = 2.0; });
}

// Statische Geometrie pro Material zusammenführen (tausende Meshes → wenige Draw-Calls)
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export function mergeStatic(G) {
  G.updateMatrixWorld(true); const groups = new Map(); const kill = [];
  G.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.keep) return;
    let p = o.parent, keep = false; while (p && p !== G) { if (p.userData.keep) keep = true; p = p.parent; } if (keep) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrixWorld);
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    const key = o.material.uuid + (o.castShadow ? 's' : 'n'); if (!groups.has(key)) groups.set(key, { m: o.material, cs: o.castShadow, list: [] }); groups.get(key).list.push(g); kill.push(o);
  });
  kill.forEach(o => o.parent.remove(o));
  let n = 0; for (const { m, cs, list } of groups.values()) { const mg = mergeGeometries(list, false); const mesh = new THREE.Mesh(mg, m); mesh.castShadow = cs; mesh.receiveShadow = true; G.add(mesh); n++; }
  return { merged: kill.length, meshes: n };
}
