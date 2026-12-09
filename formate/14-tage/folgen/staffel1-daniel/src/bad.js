// Badezimmer bei Mama (90er-Fliesen, innenliegend, Lüftung statt Fenster) + Flurstück hinter der Tür. Liegt bei x = 40.
// Raum: lokal x −1,4 … 1,4, z −1,3 … 1,3, Höhe 2,5. Dusche hinten links, Klo hinten rechts, Waschbecken rechts, Waschmaschine vorne rechts, Tür vorne links.
import * as THREE from 'three';
import { T, M, box, cyl, sphere, rng, label } from './tex.js';

const BW = 1.4, BD = 1.3, BH = 2.5;
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function ctex(c, rx = 1, ry = 1) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
function tiles(col, fug, n = 8, deco = false) { const [c, x] = cv(512, 512); const r = rng(5); x.fillStyle = fug; x.fillRect(0, 0, 512, 512); const s = 512 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = (r() - 0.5) * 14; x.fillStyle = col; x.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); x.fillStyle = `rgba(${v > 0 ? '255,255,255' : '0,0,0'},${Math.abs(v) / 100})`; x.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
    const g = x.createLinearGradient(i * s, j * s, i * s + s, j * s + s); g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
    if (deco && (i + j * 3) % 7 === 0) { x.fillStyle = 'rgba(40,90,120,0.55)'; x.beginPath(); x.arc(i * s + s / 2, j * s + s / 2, s * 0.22, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,0.6)'; x.beginPath(); x.arc(i * s + s / 2 - 4, j * s + s / 2 - 4, s * 0.08, 0, 7); x.fill(); } }
  return c; }
function drumTex() { const [c, x] = cv(256, 256); x.fillStyle = '#6a5a3a'; x.fillRect(0, 0, 256, 256); const r = rng(8); ['#8f918c', '#3a3a3a', '#d9d6cc', '#3a5a9a', '#7a2a2a', '#8f918c'].forEach((col, i) => { x.fillStyle = col; x.beginPath(); x.ellipse(60 + r() * 140, 60 + r() * 140, 40 + r() * 30, 25 + r() * 20, r() * 3, 0, 7); x.fill(); });
  for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,255,255,0.5)'; x.beginPath(); x.arc(r() * 256, r() * 256, 3 + r() * 6, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.center.set(0.5, 0.5); return t; }

export function hairball() { const g = new THREE.Group(); const hm = new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.35 }); const r = rng(77);
  g.add(sphere(0.05, new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.6 }), 0, 0.03, 0, 12));
  for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, b = (r() - 0.3) * 1.4; const d = new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)); const p0 = d.clone().multiplyScalar(0.04).add(new THREE.Vector3(0, 0.03, 0)); const p1 = d.clone().multiplyScalar(0.07 + r() * 0.05).add(new THREE.Vector3((r() - 0.5) * 0.03, 0.02, (r() - 0.5) * 0.03)); const p2 = p1.clone().add(new THREE.Vector3((r() - 0.5) * 0.06, -0.02, (r() - 0.5) * 0.06));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p0, p1, p2]), 6, 0.0025, 4), hm)); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
export function suitcaseFly() { const f = new THREE.Group(); const fb = new THREE.MeshStandardMaterial({ color: 0x15151a, roughness: 0.4 }); const fw = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
  const b = sphere(0.016, fb, 0, 0, 0, 8); b.scale.set(1, 0.8, 1.4); f.add(b); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.02, 8), fw); w.scale.set(0.6, 1, 1); w.position.set(s * 0.016, 0.008, -0.003); w.rotation.set(-Math.PI / 2, 0, s * 0.5); f.add(w); f.userData['w' + s] = w; }
  const caseM = new THREE.MeshStandardMaterial({ color: [0x8a4a1a, 0xc0392b, 0x2a6ad0][Math.floor(Math.random() * 3)], roughness: 0.6 }); f.add(box(0.03, 0.022, 0.012, caseM, 0, -0.03, 0)); f.add(box(0.012, 0.004, 0.003, new THREE.MeshStandardMaterial({ color: 0x222222 }), 0, -0.017, 0)); f.add(cyl(0.0012, 0.0012, 0.012, fb, 0, -0.012, 0, 4));
  return f; }

export function buildBad(E) {
  const root = new THREE.Group(); root.name = 'Bad'; root.position.set(40, 0, 0); E.scene.add(root); const r = rng(31); const A = {};
  const tileM = new THREE.MeshStandardMaterial({ map: ctex(tiles('#7ec8c8', '#e8eee8', 8, true), 2, 2), roughness: 0.25 });
  const paintM = new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.9 });
  const floorM = new THREE.MeshStandardMaterial({ map: ctex(tiles('#d8c8a8', '#9a8a70', 10), 3, 3), roughness: 0.4 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(BW * 2, BD * 2), floorM); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; root.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(BW * 2, BD * 2), paintM); ceil.rotation.x = Math.PI / 2; ceil.position.y = BH; root.add(ceil);
  const TH = 1.5; // Fliesenhöhe
  const wall = (w, x, z, ry, holes = []) => { // Wand mit echten Öffnungen (Tür)
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, BH); s.lineTo(-w / 2, BH); s.lineTo(-w / 2, 0); holes.forEach(([hx, hw, hh]) => { const h = new THREE.Path(); h.moveTo(hx - hw / 2, 0.001); h.lineTo(hx + hw / 2, 0.001); h.lineTo(hx + hw / 2, hh); h.lineTo(hx - hw / 2, hh); h.lineTo(hx - hw / 2, 0.001); s.holes.push(h); });
    const g = new THREE.ShapeGeometry(s); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / 1.2, p.getY(i) / 1.2);
    // Fliesen unten, Farbe oben: zwei Materialgruppen über Clipping zu aufwendig → zwei Wände übereinander
    const lo = new THREE.Mesh(g, tileM); const hi = new THREE.Mesh(g.clone(), paintM); lo.material = tileM; lo.position.set(x, 0, z); lo.rotation.y = ry; root.add(lo);
    lo.onBeforeRender = () => {}; const clipLo = new THREE.Plane(new THREE.Vector3(0, -1, 0), TH); const clipHi = new THREE.Plane(new THREE.Vector3(0, 1, 0), -TH);
    lo.material = tileM.clone(); lo.material.clippingPlanes = [clipLo]; hi.material = paintM.clone(); hi.material.clippingPlanes = [clipHi]; hi.position.copy(lo.position); hi.rotation.copy(lo.rotation); root.add(hi); lo.receiveShadow = hi.receiveShadow = true;
    // Bordüre nur dort, wo Wand ist (endet an der Türzarge)
    const bg = new THREE.Group(); bg.position.set(x, 0, z); bg.rotation.y = ry; root.add(bg); const bm = new THREE.MeshStandardMaterial({ color: 0x2a7a8a, roughness: 0.3 });
    let segs = [[-w / 2, w / 2]]; holes.forEach(([hx, hw, hh]) => { if (hh < TH) return; const a = hx - hw / 2 - 0.06, b = hx + hw / 2 + 0.06; segs = segs.flatMap(([u, v]) => (b <= u || a >= v) ? [[u, v]] : [[u, a], [b, v]].filter(([p, q]) => q - p > 0.01)); });
    segs.forEach(([u, v]) => { const bord = new THREE.Mesh(new THREE.PlaneGeometry(v - u, 0.05), bm); bord.position.set((u + v) / 2, TH, 0.003); bg.add(bord); });
    return bg; };
  E.renderer.localClippingEnabled = true;
  const DX = -0.6, DWd = 0.86, DH = 2.05; // Tür vorne links
  wall(BW * 2, 0, -BD, 0); wall(BD * 2, -BW, 0, Math.PI / 2); wall(BD * 2, BW, 0, -Math.PI / 2); wall(BW * 2, 0, BD, Math.PI, [[-DX, DWd, DH]]);
  // Tür (offen nach innen, Angel links) + Zarge
  const doorG = new THREE.Group(); doorG.position.set(DX - DWd / 2, 0, BD - 0.02); root.add(doorG); A.door = doorG; const dm = M({ color: 0xf6f3ea, roughness: 0.5 });
  doorG.add(box(DWd - 0.02, DH - 0.02, 0.04, dm, DWd / 2, DH / 2, -0.02)); doorG.add(box(0.12, 0.02, 0.03, M({ color: 0xc8c8c8, metalness: 0.8, roughness: 0.3 }), DWd - 0.1, 1.05, -0.06));
  const zm = M({ color: 0xe8e4da }); root.add(box(0.06, DH + 0.06, 0.1, zm, DX - DWd / 2 - 0.03, (DH + 0.06) / 2, BD), box(0.06, DH + 0.06, 0.1, zm, DX + DWd / 2 + 0.03, (DH + 0.06) / 2, BD), box(DWd + 0.12, 0.06, 0.1, zm, DX, DH + 0.03, BD));
  A.setDoor = (a) => { doorG.rotation.y = -a * 1.45; };
  // Flur hinter der Tür
  const hall = new THREE.Group(); hall.position.set(DX, 0, BD); root.add(hall); const hw = M({ color: 0xe8dcc0, roughness: 0.9 });
  const hf = new THREE.Mesh(new THREE.PlaneGeometry(4, 1.6), M({ map: T.planks(0x9a6a3e, 3, 2, 4), roughness: 0.6 })); hf.rotation.x = -Math.PI / 2; hf.position.set(0, 0.001, 0.8); hall.add(hf);
  const hb = new THREE.Mesh(new THREE.PlaneGeometry(4, BH), hw); hb.position.set(0, BH / 2, 1.6); hb.rotation.y = Math.PI; hall.add(hb); for (const sx of [-2, 2]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.6, BH), hw); s.position.set(sx, BH / 2, 0.8); s.rotation.y = -Math.sign(sx) * Math.PI / 2; hall.add(s); }
  const hc = new THREE.Mesh(new THREE.PlaneGeometry(4, 1.6), paintM); hc.rotation.x = Math.PI / 2; hc.position.set(0, BH, 0.8); hall.add(hc);
  const pic = box(0.5, 0.4, 0.02, M({ color: 0x5a3a1a }), 0.3, 1.55, 1.59); hall.add(pic); hall.add(box(0.44, 0.34, 0.005, M({ color: 0x8ab0d8 }), 0.3, 1.55, 1.578)); hall.add(box(0.3, 0.9, 0.3, M({ color: 0x7a5a3a }), -0.7, 0.45, 1.4)); hall.add(sphere(0.12, M({ color: 0xe8e0c8 }), -0.7, 1.0, 1.4, 12));
  // Dusche hinten links
  const sh = new THREE.Group(); sh.position.set(-BW + 0.46, 0, -BD + 0.46); root.add(sh); A.shower = sh;
  sh.add(box(0.92, 0.1, 0.92, M({ color: 0xf8f8f6, roughness: 0.2 }), 0, 0.05, 0)); const drain = cyl(0.045, 0.045, 0.005, M({ color: 0xb8bcc0, metalness: 0.9, roughness: 0.3 }), 0.05, 0.102, 0.05, 20); sh.add(drain); A.drainPos = new THREE.Vector3(-BW + 0.51, 0.11, -BD + 0.51);
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0xe8f4f8, transparent: true, opacity: 0.18, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
  const gl1 = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.9), glassM); gl1.position.set(0, 1.05, 0.46); sh.add(gl1); const gl2 = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.9), glassM); gl2.position.set(0.46, 1.05, -0.21); gl2.rotation.y = Math.PI / 2; sh.add(gl2); A.glass = [gl1, gl2];
  const chrome = new THREE.MeshStandardMaterial({ color: 0xdadfe6, metalness: 0.9, roughness: 0.2 }); for (const [x, z, ry] of [[0, 0.46, 0], [0.46, -0.21, Math.PI / 2]]) { const fr = new THREE.Group(); fr.position.set(x, 0, z); fr.rotation.y = ry; sh.add(fr); fr.add(box(ry ? 0.5 : 0.92, 0.02, 0.02, chrome, 0, 2.0, 0)); fr.add(box(0.02, 1.9, 0.02, chrome, (ry ? 0.25 : 0.46), 1.05, 0)); }
  const arm = cyl(0.012, 0.012, 0.3, chrome, -0.46 + 0.15, 2.12, -0.15, 8); arm.rotation.z = Math.PI / 2; sh.add(arm); const head = cyl(0.11, 0.1, 0.025, chrome, -0.46 + 0.3, 2.1, -0.15, 24); sh.add(head); A.headPos = new THREE.Vector3(-BW + 0.46 - 0.16, 2.08, -BD + 0.31);
  sh.add(box(0.2, 0.02, 0.1, chrome, -0.4, 1.35, -0.4)); // Ablage
  [0x3ac08a, 0xf05a7a, 0xf0d03a].forEach((c, i) => sh.add(cyl(0.025, 0.028, 0.17, M({ color: c, roughness: 0.3 }), -0.47 + 0.05 + i * 0.06, 1.45, -0.4, 10)));
  // Duschwasser (Strahlen) + braune Pfütze + Dampf
  const water = new THREE.Group(); sh.add(water); A.water = water; const wm = new THREE.MeshBasicMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.7, depthWrite: false }); const streams = [];
  for (let i = 0; i < 80; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.4, 5), wm); s.userData.o = [(r() - 0.5) * 0.18, (r() - 0.5) * 0.18, r()]; water.add(s); streams.push(s); }
  const pud = new THREE.Mesh(new THREE.CircleGeometry(0.3, 32), new THREE.MeshStandardMaterial({ color: 0x6a4a22, roughness: 0.1, polygonOffset: true, polygonOffsetFactor: -2 })); pud.rotation.x = -Math.PI / 2; pud.position.set(0.05, 0.106, 0.05); sh.add(pud); A.puddle = pud;
  A.setWater = (on, t, brown = 1) => { water.visible = on > 0; pud.visible = on > 0; if (!on) return; const hx = -0.46 + 0.3, hz = -0.15; streams.forEach(s => { const [ox, oz, ph] = s.userData.o; const y = 2.05 - ((t * 3.2 + ph) % 1) * 1.9; s.position.set(hx + ox * (1 + (2.05 - y) * 0.5), y, hz + oz * (1 + (2.05 - y) * 0.5)); });
    pud.scale.setScalar(0.4 + on * 0.6); pud.material.color.setHex(0x6a4a22).lerp(new THREE.Color(0x9ac8e0), 1 - brown); };
  A.setWater(0, 0);
  const hb2 = hairball(); hb2.position.set(0.05, 0.1, 0.05); hb2.scale.setScalar(0.9); sh.add(hb2); A.hairball = hb2; hb2.visible = false;
  // Klo hinten rechts
  const wc = new THREE.Group(); wc.position.set(0.75, 0, -BD + 0.32); root.add(wc); A.wc = wc; const por = M({ color: 0xfafaf8, roughness: 0.15 });
  wc.add(box(0.36, 0.38, 0.2, por, 0, 0.75, -0.2, 0.04)); const bowl = cyl(0.18, 0.13, 0.4, por, 0, 0.2, 0.1, 20); bowl.scale.z = 1.3; wc.add(bowl); const lid = box(0.38, 0.03, 0.46, M({ color: 0x7ec8c8, roughness: 0.4 }), 0, 0.42, 0.1, 0.06); wc.add(lid);
  wc.add(box(0.06, 0.02, 0.04, chrome, 0.12, 0.95, -0.2)); wc.add(cyl(0.05, 0.05, 0.1, M({ color: 0xffffff }), -0.35, 0.7, -0.24, 12)); // Klorolle
  A.wcSeat = new THREE.Vector3(40 + 0.75, 0.44, -BD + 0.42);
  // Waschbecken + Spiegelschrank rechte Wand
  const sink = new THREE.Group(); sink.position.set(BW - 0.25, 0, -0.1); root.add(sink); A.sink = sink; sink.add(box(0.42, 0.16, 0.55, por, 0, 0.82, 0, 0.05)); sink.add(cyl(0.012, 0.012, 0.15, chrome, 0.16, 0.95, 0, 8)); const tap = cyl(0.01, 0.01, 0.12, chrome, 0.1, 1.02, 0, 8); tap.rotation.z = Math.PI / 2; sink.add(tap); sink.add(cyl(0.04, 0.03, 0.72, M({ color: 0xf8f8f6 }), 0.05, 0.37, 0, 12));
  const mirror = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.65), new THREE.MeshStandardMaterial({ color: 0xc8dce8, metalness: 1, roughness: 0.05, envMapIntensity: 1.4 })); mirror.position.set(0.23, 1.5, 0); mirror.rotation.y = -Math.PI / 2; sink.add(mirror); sink.add(box(0.04, 0.72, 0.62, M({ color: 0xf0f0ea }), 0.25, 1.5, 0));
  [0x2a6ad0, 0xf0f0f0, 0x3ac08a].forEach((c, i) => sink.add(cyl(0.018, 0.02, 0.1, M({ color: c, roughness: 0.3 }), 0.0, 0.95, -0.2 + i * 0.05, 8)));
  sink.add(cyl(0.025, 0.025, 0.1, M({ color: 0xffffff, transparent: true, opacity: 0.6 }), 0.0, 0.95, 0.2, 8)); // Zahnputzbecher
  // Waschmaschine vorne rechts (Front zur Raummitte, −x)
  const wm2 = new THREE.Group(); wm2.position.set(BW - 0.32, 0, BD - 0.42); wm2.rotation.y = -Math.PI / 2; root.add(wm2); A.washer = wm2; const wmM = M({ color: 0xf4f4f2, roughness: 0.3 });
  wm2.add(box(0.6, 0.85, 0.6, wmM, 0, 0.425, 0, 0.02)); wm2.add(box(0.58, 0.12, 0.02, M({ color: 0xe0e0dc }), 0, 0.77, 0.3)); { const knob = cyl(0.03, 0.03, 0.02, M({ color: 0x555555 }), -0.18, 0.77, 0.31, 16); knob.rotation.x = Math.PI / 2; wm2.add(knob); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 10, 32), M({ color: 0xbfc4c8, metalness: 0.7, roughness: 0.25 })); ring.position.set(0, 0.42, 0.31); wm2.add(ring);
  const drum = new THREE.Mesh(new THREE.CircleGeometry(0.19, 32), new THREE.MeshStandardMaterial({ map: drumTex(), roughness: 0.2 })); drum.position.set(0, 0.42, 0.305); wm2.add(drum); A.drum = drum;
  const dglass = new THREE.Mesh(new THREE.CircleGeometry(0.19, 32), new THREE.MeshPhysicalMaterial({ color: 0xd8f0ff, transparent: true, opacity: 0.25, roughness: 0.05, depthWrite: false })); dglass.position.set(0, 0.42, 0.33); wm2.add(dglass);
  A.setDrum = (t, brown = 1) => { drum.material.map.rotation = t * 7; drum.material.color.setRGB(1, 1 - 0.25 * brown, 1 - 0.45 * brown); };
  A.washerPos = new THREE.Vector3(40 + BW - 0.32 - 0.31, 0.42, BD - 0.42);
  // Socken, die von allein stehen (vor der Maschine)
  const socks = new THREE.Group(); socks.position.set(0.55, 0, 0.55); root.add(socks); A.socks = socks; const sm = M({ color: 0xcfc8b0, roughness: 1 }), sd = M({ color: 0x6a5a3a, roughness: 1 });
  for (const sx of [-0.08, 0.08]) { const so = new THREE.Group(); so.position.set(sx, 0, 0); so.rotation.y = sx * 3; so.add(box(0.09, 0.3, 0.08, sm, 0, 0.15, 0, 0.03)); so.add(box(0.09, 0.08, 0.2, sm, 0, 0.04, 0.07, 0.03)); so.add(box(0.092, 0.01, 0.12, sd, 0, 0.002, 0.09)); so.rotation.z = (r() - 0.5) * 0.1; socks.add(so); }
  socks.visible = false;
  // Lüftungsgitter hinten oben (Ziel der Fliegen)
  const vent = new THREE.Group(); vent.position.set(0.0, 2.2, -BD + 0.01); root.add(vent); vent.add(box(0.3, 0.3, 0.02, M({ color: 0xeeeeea }), 0, 0, 0)); for (let i = -3; i <= 3; i++) vent.add(box(0.24, 0.015, 0.025, M({ color: 0x555555 }), 0, i * 0.035, 0.005)); A.ventPos = new THREE.Vector3(40, 2.2, -BD + 0.05);
  // Handtuchhalter linke Wand vorne + Badematte + Wäschekorb
  root.add(box(0.03, 0.03, 0.6, chrome, -BW + 0.06, 1.1, 0.55)); root.add(box(0.02, 0.5, 0.5, M({ color: 0xf0a0b8, roughness: 1 }), -BW + 0.08, 0.88, 0.55));
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), M({ color: 0x5ab0c0, roughness: 1 })); mat.rotation.x = -Math.PI / 2; mat.position.set(-0.3, 0.004, 0.1); root.add(mat);
  root.add(cyl(0.2, 0.17, 0.5, M({ color: 0xd8c8a8, roughness: 0.9 }), -BW + 0.3, 0.25, -0.15, 14));
  // Deckenlampe
  root.add(sphere(0.16, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0d8, emissiveIntensity: 0.8 }), 0, BH - 0.08, 0, 16));
  const lamp = new THREE.PointLight(0xfff0dc, 2.2, 7, 1.3); lamp.position.set(0, BH - 0.3, 0); root.add(lamp); const fill = new THREE.PointLight(0xe8f4ff, 0.6, 4, 1.5); fill.position.set(-0.6, 1.8, -0.6); root.add(fill);
  root.traverse(o => { if (o.isMesh && o.castShadow === undefined) o.castShadow = false; });
  [sh, wc, sink, wm2, socks].forEach(g => g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }));
  return { root, A, BW, BD, BH, toWorld: (x, y, z) => new THREE.Vector3(40 + x, y, z) };
}
