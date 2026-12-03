// Schachbrett, Tisch, Raum, Figuren (übergroß), riesige Hand, Zug-Markierungen
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { SQ, PAL } from './art.js';
import { TEX, M, mesh, rep } from './assets.js';

/** Feldmitte in Weltkoordinaten. sq('d6') oder sq(4, 6). Weiß unten (+z), Linie 8 hinten (-z). */
export function sq(f, r) {
  if (typeof f === 'string') { r = +f[1]; f = f.charCodeAt(0) - 96; }
  return new THREE.Vector3((f - 4.5) * SQ, 0, (4.5 - r) * SQ);
}

export function buildBoard(scene) {
  const g = new THREE.Group(); scene.add(g);
  // Feldtextur: echte Holzbilder je Feld, leicht variiert
  const c = document.createElement('canvas'); c.width = c.height = 2048; const x = c.getContext('2d'); const n = 256;
  for (let f = 0; f < 8; f++) for (let r = 0; r < 8; r++) {
    const light = (f + r) % 2 === 1; const img = (light ? TEX.tableWood : TEX.darkWood).image;
    x.save(); x.translate(f * n + n / 2, r * n + n / 2); x.rotate(((f * 3 + r) % 2) * Math.PI / 2);
    x.drawImage(img, ((f * 37 + r * 11) % 5) * 40, ((f * 13 + r * 29) % 5) * 40, 300, 300, -n / 2, -n / 2, n, n); x.restore();
    x.fillStyle = light ? 'rgba(236,206,150,0.38)' : 'rgba(60,30,14,0.45)'; x.fillRect(f * n, r * n, n, n);
    x.strokeStyle = 'rgba(0,0,0,0.35)'; x.lineWidth = 3; x.strokeRect(f * n + 1, r * n + 1, n - 2, n - 2);
  }
  const bt = new THREE.CanvasTexture(c); bt.colorSpace = THREE.SRGBColorSpace; bt.anisotropy = 16;
  const top = mesh(new THREE.PlaneGeometry(8 * SQ, 8 * SQ), M({ map: bt, roughness: 0.42, envMapIntensity: 0.6 }));
  top.rotation.x = -Math.PI / 2; top.position.y = 0.02; top.castShadow = false; g.add(top);
  // Rahmen mit Koordinaten
  const B = 8 * SQ, F = 26;
  const fc = document.createElement('canvas'); fc.width = 2048; fc.height = 128; const fx = fc.getContext('2d');
  fx.drawImage(TEX.darkWood.image, 0, 0, 512, 32, 0, 0, 2048, 128); fx.fillStyle = 'rgba(30,15,8,0.35)'; fx.fillRect(0, 0, 2048, 128);
  fx.font = 'bold 74px serif'; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.fillStyle = 'rgba(230,200,140,0.85)';
  const frameTex = (labels) => { const cc = document.createElement('canvas'); cc.width = 2048; cc.height = 128; const cx = cc.getContext('2d'); cx.drawImage(fc, 0, 0); cx.font = fx.font; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = fx.fillStyle; labels.forEach((l, i) => cx.fillText(l, (i + 0.5) / 8 * 2048 * (B / (B + 2 * F)) + 2048 * F / (B + 2 * F), 66)); const t = new THREE.CanvasTexture(cc); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];
  const edgeM = M({ map: rep(TEX.darkWood, 6, 0.4), color: 0x9a7a62, roughness: 0.4 });
  const mkEdge = (labels, px, pz, ry) => { const e = mesh(new THREE.BoxGeometry(B + 2 * F, 10, F), [edgeM, edgeM, M({ map: frameTex(labels), roughness: 0.4 }), edgeM, edgeM, edgeM], px, -5, pz); e.rotation.y = ry; g.add(e); };
  mkEdge(files, 0, B / 2 + F / 2, 0); mkEdge([...files].reverse(), 0, -B / 2 - F / 2, Math.PI);
  mkEdge(ranks, -B / 2 - F / 2, 0, Math.PI / 2); mkEdge([...ranks].reverse(), B / 2 + F / 2, 0, -Math.PI / 2);
  g.add(mesh(new THREE.BoxGeometry(B, 10, B), M({ color: 0x3a2416 }), 0, -5.4, 0));   // Oberkante -0,4 m unter der Feldfläche (kein Z-Fighting)
  // Tisch
  const tt = rep(TEX.darkWood, 2, 2);
  const table = mesh(new THREE.PlaneGeometry(4200, 4200), M({ map: tt, color: 0xc09a80, roughness: 0.5, envMapIntensity: 0.5 }));
  table.rotation.x = -Math.PI / 2; table.position.y = -10; table.castShadow = false; g.add(table);
  // Deko auf dem Tisch: Kerzenstummel-artige Zylinder? -> nur Silhouetten weit weg (Bücherstapel, Tasse)
  const deco = M({ color: 0x2a1c14, roughness: 0.6 });
  g.add(mesh(new THREE.BoxGeometry(420, 90, 300), M({ color: 0x5a2a22, roughness: 0.7 }), -720, 35, -420));
  g.add(mesh(new THREE.BoxGeometry(400, 70, 290), M({ color: 0x24384a, roughness: 0.7 }), -715, 115, -425));
  g.add(mesh(new THREE.CylinderGeometry(110, 100, 260, 32), M({ color: 0xe8e0d0, roughness: 0.35 }), 760, 120, 520));
  g.add(mesh(new THREE.CylinderGeometry(160, 160, 8, 32), deco, 760, -6, 520));
  return g;
}

// ---------------- Figuren ----------------
const lathe = (pts, seg = 48) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
export function pieceMats() {
  return {
    black: M({ color: PAL.black, roughness: 0.28, metalness: 0.05, envMapIntensity: 1.0 }),
    white: M({ color: PAL.white, map: rep(TEX.marble, 2, 3), roughness: 0.3, envMapIntensity: 0.8 }),
  };
}
/** Erzeugt Figur; Rückgabe: Group mit userData.topY (Höhe der Stadt-Plattform) und .topR */
export function createPiece(type, color, mats) {
  const m = mats[color]; const g = new THREE.Group(); let topY, topR;
  const base = [[0, 0], [27, 0], [27.5, 3], [26, 6], [22, 8], [22, 10.5], [18, 12]];
  if (type === 'pawn') {
    g.add(mesh(lathe([...base, [12, 16], [9.5, 26], [9, 33], [14.5, 36.5], [14.5, 39], [10, 41], [11, 45], [16, 51], [19.5, 55.5], [20, 57.5], [19, 58.6], [0, 58.6]]), m));
    topY = 58.6; topR = 19;
  } else if (type === 'rook') {
    g.add(mesh(lathe([...base, [15, 16], [13, 40], [17, 46], [19.5, 50], [19.5, 64], [0, 64]]), m));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const b = mesh(new THREE.BoxGeometry(8, 6, 4), m, Math.cos(a) * 17.5, 67, Math.sin(a) * 17.5); b.rotation.y = -a + Math.PI / 2; g.add(b); }
    topY = 64; topR = 17;
  } else if (type === 'bishop') {
    g.add(mesh(lathe([...base, [12, 16], [9, 40], [14, 45], [10, 48], [13, 56], [17, 64], [17.5, 68], [0, 68]]), m));
    topY = 68; topR = 16;
  } else if (type === 'queen') {
    g.add(mesh(lathe([...base, [13, 16], [10, 40], [9, 52], [15, 57], [15, 60], [11, 62], [13, 70], [19, 84], [21.5, 88], [21, 89.5], [0, 89.5]]), m));
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const sp = mesh(new THREE.ConeGeometry(2.6, 9, 6), m, Math.cos(a) * 20.3, 94, Math.sin(a) * 20.3); g.add(sp); g.add(mesh(new THREE.SphereGeometry(2.2, 12, 8), m, Math.cos(a) * 20.3, 99.5, Math.sin(a) * 20.3)); }
    topY = 89.5; topR = 18.5;
  } else if (type === 'king') {
    g.add(mesh(lathe([...base, [13, 16], [10, 44], [9, 56], [15, 61], [15, 64], [11, 66], [13, 74], [19, 90], [20, 94], [0, 94]]), m));
    g.add(mesh(new THREE.BoxGeometry(4, 22, 4), m, 0, 104, -17)); g.add(mesh(new THREE.BoxGeometry(14, 4, 4), m, 0, 108, -17));
    topY = 94; topR = 18;
  } else if (type === 'knight') {
    g.add(mesh(lathe([...base, [19, 14], [19, 18], [0, 18]]), m));
    // Pferdekopf: Seitenprofil (x = vorne, y = oben), extrudiert
    const s = new THREE.Shape();
    const P = [[-17, 17], [-21, 34], [-20, 50], [-16, 62], [-11, 71], [14, 71], [19, 67], [27, 57], [31, 49], [29, 43], [22, 41], [15, 43], [10, 40], [12, 31], [17, 17]];
    s.moveTo(...P[0]); P.slice(1).forEach(p => s.lineTo(...p)); s.lineTo(...P[0]);
    const hg = new THREE.ExtrudeGeometry(s, { depth: 24, bevelEnabled: true, bevelThickness: 3, bevelSize: 3, bevelSegments: 3, curveSegments: 4 }); hg.translate(0, 0, -12);
    const head = mesh(hg, m); g.add(head);
    // Mähne (Rippen am Hals), Augen, Nüstern
    for (let i = 0; i < 7; i++) { const u = i / 6; const y = 24 + u * 44, x0 = -21 + Math.sin(u * 2.4) * 3 - u * 1; g.add(mesh(new THREE.BoxGeometry(6, 6, 12), m, x0 - 2, y, 0)); }
    [-1, 1].forEach(sd => { g.add(mesh(new THREE.SphereGeometry(2.6, 12, 8), M({ color: 0x0a0a0c, roughness: 0.1, envMapIntensity: 1.2 }), 12, 58, sd * 15)); g.add(mesh(new THREE.SphereGeometry(1.6, 10, 8), M({ color: 0x050505 }), 28, 46, sd * 7)); });
    // Ohren vorne an der Plattform
    [-1, 1].forEach(sd => { const e = mesh(new THREE.ConeGeometry(3.5, 12, 4), m, 14, 77, sd * 9); e.rotation.z = -0.35; g.add(e); });
    // Plattform für die Stadt
    g.add(mesh(new THREE.CylinderGeometry(16.5, 14, 4, 40), m, -1, 72, 0));
    topY = 74; topR = 15.5;
    g.userData.topOffset = new THREE.Vector3(-1, 0, 0);
  }
  g.userData.topY = topY; g.userData.topR = topR; g.userData.type = type; g.userData.color = color;
  const anchor = new THREE.Group(); anchor.position.set(g.userData.topOffset?.x || 0, topY + 0.12, 0); g.add(anchor); g.userData.anchor = anchor;   // Stadtboden klar über der Figur-Deckfläche
  // Plattformfläche (Stadtgrund) – wird von der Stadt überdeckt
  return g;
}

// ---------------- Riesige Hand (Block-Stil) ----------------
export function createHand() {
  const skin = M({ color: PAL.hand, roughness: 0.62, envMapIntensity: 0.25 });
  const sleeve = M({ color: 0x2c3e66, roughness: 0.85 });
  const rb = (w, h, d, r = 4) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), skin); o.castShadow = o.receiveShadow = true; return o; };
  const g = new THREE.Group();       // Ursprung = Mitte zwischen Daumen- und Fingerspitzen (Greifpunkt)
  const palm = new THREE.Group(); g.add(palm);
  const p = rb(64, 20, 72, 8); p.position.set(0, 0, -36); palm.add(p);       // Handfläche nach -z (zum Arm)
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(30, 34, 400, 20), sleeve); arm.rotation.x = Math.PI / 2; arm.position.set(0, 4, -280); arm.castShadow = true; palm.add(arm);
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(34, 34, 18, 20), M({ color: 0x1f2c4a })); cuff.rotation.x = Math.PI / 2; cuff.position.set(0, 4, -84); palm.add(cuff);
  const fingers = [];
  [-24, -8, 8, 24].forEach((fx, i) => {
    const a = new THREE.Group(); a.position.set(fx, 0, -2); palm.add(a);
    const len = [34, 40, 38, 30][i];
    const s1 = rb(14, 14, len, 5); s1.position.z = len / 2; a.add(s1);
    const b = new THREE.Group(); b.position.z = len; a.add(b);
    const s2 = rb(13, 13, len * 0.8, 5); s2.position.z = len * 0.4; b.add(s2);
    fingers.push([a, b]);
  });
  const th = new THREE.Group(); th.position.set(-34, -4, -40); palm.add(th);
  const t1 = rb(16, 16, 36, 6); t1.position.z = 18; th.add(t1);
  const tb = new THREE.Group(); tb.position.z = 36; th.add(tb); const t2 = rb(15, 15, 28, 6); t2.position.z = 14; tb.add(t2);
  g.userData = { palm, fingers, thumb: [th, tb],
    /** grip 0 = offen, 1 = Finger gekrümmt (greifen) */
    setGrip(k) { fingers.forEach(([a, b], i) => { a.rotation.x = 0.25 + k * 0.9; b.rotation.x = 0.2 + k * 0.9; }); th.rotation.set(0.2 + k * 0.4, 0.9 - k * 0.5, 0); tb.rotation.y = -0.3 - k * 0.4; } };
  g.userData.setGrip(0);
  return g;
}

// ---------------- Zug-Markierungen auf dem Brett ----------------
function glowTex() { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const gr = x.createRadialGradient(64, 64, 6, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }
let GT;
/** Leuchtende Linie über Felder (Liste von Feldnamen), Farbe, Breite */
export function pathMarker(squares, color, width = 10) {
  GT = GT || glowTex();
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const pts = squares.map(s => sq(s));
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], len = a.distanceTo(b);
    const seg = new THREE.Mesh(new THREE.PlaneGeometry(width, len + width), mat); seg.rotation.x = -Math.PI / 2;
    seg.rotation.z = Math.atan2(b.x - a.x, b.z - a.z); seg.position.set((a.x + b.x) / 2, 0.6, (a.z + b.z) / 2); g.add(seg);
  }
  // Ziel-Feld-Rahmen
  const end = pts[pts.length - 1];
  const fm = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, map: GT });
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(SQ * 1.1, SQ * 1.1), fm); ring.rotation.x = -Math.PI / 2; ring.position.set(end.x, 0.5, end.z); g.add(ring);
  g.userData.set = (o) => { mat.opacity = o * 0.85; fm.opacity = o * 0.7; g.visible = o > 0.001; };
  g.userData.set(0);
  return g;
}
