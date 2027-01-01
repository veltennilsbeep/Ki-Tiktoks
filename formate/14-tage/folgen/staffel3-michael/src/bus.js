// Folge 6 (Friseur): Landstraße im Wald mit Bushaltestelle (Michaels erste Busfahrt seit 5 Jahren) + Linienbus mit Innenraum.
//   const LS = buildLandstrasse(E, { x: 400 });  LS.root (an/aus), LS.X, LS.STOP (Haltestellen-Position, Welt), LS.bus (Bus-Gruppe, fährt entlang z auf x = LS.X + LS.SPUR)
//   Straße läuft entlang z (x = X), Haltestelle am rechten Rand (x = X + 4,2), Wald beidseitig dicht, Hügelring – kein Ende der Welt.
//   Bus: Front zeigt nach −z (fährt von +z nach −z), Tür vorne rechts (+x-Seite = Haltestelle). bus.userData: setTuer(0…1), fahrer (Platz für Figur), FAHRER_P (lokal), TUER_P (lokal), setRaeder(t)
import * as THREE from 'three';
import { M, box, cyl, sphere, mesh, rng } from './tex.js';
import { firGeo, barkTex, birchCrown, birkeTex, fernGeo, rock, floorTile } from './huette.js';

export const LAND_L = {
  TAG: { skyTop: 0x3f82d4, skyHor: 0xe4ecf0, fog: 0xc8d4cc, fogD: 0.012, key: [0xfff0d8, 3.4, [-0.6, 0.55, 0.55]], hemi: [0xc8dcf0, 0x5a5a3a, 0.95], fill: 0.3, rim: [0xffe8c8, 0.8], rimDir: [0.6, 0.4, -0.7], env: 0.6, clouds: true, stars: false, vig: 0.16, bloom: 0.1, exp: 1.02, sat: 1.08, con: 1.04 },
};
function cv(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function ctex(c, rx = 1, ry = 1) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
function asphaltTex() { const [c, x] = cv(512); const r = rng(77); x.fillStyle = '#50535a'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 16000; i++) { const v = 60 + r() * 60; x.fillStyle = `rgba(${v},${v},${v + 4},${0.25 + r() * 0.3})`; x.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2); }
  for (let i = 0; i < 14; i++) { x.strokeStyle = 'rgba(30,30,34,0.35)'; x.lineWidth = 1.5; x.beginPath(); let px = r() * 512, py = r() * 512; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - 0.5) * 60; py += (r() - 0.5) * 60; x.lineTo(px, py); } x.stroke(); } return c; }
function schildTex(lines, o = {}) { const w = o.w ?? 512, h = o.h ?? 512; const [c, x] = cv(w, h); x.fillStyle = o.bg ?? '#f4d020'; x.fillRect(0, 0, w, h); if (o.rand) { x.strokeStyle = o.rand; x.lineWidth = w * 0.05; x.strokeRect(w * 0.04, h * 0.04, w * 0.92, h * 0.92); }
  x.fillStyle = o.fg ?? '#1a7a3a'; x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach(([t, px, y]) => { x.font = `bold ${px}px Poppins`; x.fillText(t, w / 2, y * h); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

export function makeBus() {
  const g = new THREE.Group(); g.name = 'bus'; const U = g.userData;
  const L = 11.0, Wd = 2.5, Hh = 3.0, FL = 0.42;   // Länge (z), Breite (x), Höhe, Fußboden
  const lack = M({ color: 0xf4f2ec, roughness: 0.35, metalness: 0.15 }), gruen = M({ color: 0x1f8a52, roughness: 0.4, metalness: 0.1 }), dunkel = M({ color: 0x24262a, roughness: 0.5 }), chrom = M({ color: 0xc8ccd0, roughness: 0.25, metalness: 0.9 });
  const glas = new THREE.MeshStandardMaterial({ color: 0x5a7080, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.28, depthWrite: false, envMapIntensity: 1.2 });
  const S = new THREE.Group(); g.add(S);   // Karosserie
  // Unterbau + Dach
  S.add(box(Wd, 0.9, L, lack, 0, FL + 0.15, 0, 0.12));
  S.add(box(Wd, 0.28, L, lack, 0, Hh - 0.14, 0, 0.12));
  S.add(box(Wd - 0.3, 0.2, L * 0.55, M({ color: 0xdcdcd8, roughness: 0.5 }), 0, Hh + 0.08, 0.5, 0.05));   // Klimaanlage
  // grüner Streifen unter den Fenstern + Sockel dunkel
  for (const sx of [-1, 1]) { S.add(box(0.02, 0.16, L - 0.2, gruen, sx * (Wd / 2 + 0.005), FL + 0.5, 0)); S.add(box(0.02, 0.22, L - 0.4, dunkel, sx * (Wd / 2 + 0.004), FL - 0.2, 0)); }
  // Fensterbänder: Pfosten + Glas (links komplett; rechts mit Türöffnungen vorne und Mitte)
  const WY0 = FL + 0.6, WY1 = Hh - 0.28; const wh = WY1 - WY0;
  const DOORS = [[-L / 2 + 0.35, -L / 2 + 1.55], [0.2, 1.4]];   // z-Bereiche der Türen (rechte Seite)
  for (const sx of [-1, 1]) { for (let i = 0; i <= 8; i++) { const z = -L / 2 + 0.25 + i * (L - 0.5) / 8; if (sx > 0 && DOORS.some(([a, b]) => z > a - 0.05 && z < b + 0.05)) continue; S.add(box(0.07, wh, 0.09, lack, sx * (Wd / 2 - 0.035), WY0 + wh / 2, z)); }
    const gp = new THREE.Mesh(new THREE.PlaneGeometry(L - 0.5, wh), glas); gp.rotation.y = sx * Math.PI / 2; gp.position.set(sx * (Wd / 2 - 0.02), WY0 + wh / 2, 0); if (sx > 0) gp.visible = false; S.add(gp); }
  // rechte Seite: Glas nur zwischen den Türen
  for (const [a, b] of [[-L / 2 + 1.6, 0.15], [1.45, L / 2 - 0.25]]) { const gp = new THREE.Mesh(new THREE.PlaneGeometry(b - a, wh), glas); gp.rotation.y = Math.PI / 2; gp.position.set(Wd / 2 - 0.02, WY0 + wh / 2, (a + b) / 2); S.add(gp); }
  // rechte Seite unter den Fenstern: Blech außer an den Türen
  { const segs = [[-L / 2 + 1.6, 0.15], [1.45, L / 2]]; for (const [a, b] of segs) S.add(box(0.04, 0.6, b - a, lack, Wd / 2 - 0.02, FL + 0.3, (a + b) / 2)); }
  // Front: große Scheibe, Zielanzeige, Scheinwerfer, Spiegel; Heck: Scheibe, Rückleuchten
  { const fz = -L / 2; S.add(box(Wd, 0.9, 0.08, lack, 0, FL + 0.15, fz)); const fg = new THREE.Mesh(new THREE.PlaneGeometry(Wd - 0.16, Hh - 1.45), glas); fg.rotation.y = Math.PI; fg.position.set(0, FL + 0.6 + (Hh - 1.45) / 2, fz - 0.01); S.add(fg);
    const zt = schildTex([['7  Dorfplatz', 92, 0.5]], { w: 1024, h: 160, bg: '#101010', fg: '#ffb020' }); const za = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.3), new THREE.MeshBasicMaterial({ map: zt, toneMapped: false })); za.rotation.y = Math.PI; za.position.set(0, Hh - 0.2, fz - 0.03); S.add(za);
    for (const sx of [-1, 1]) { const sw = cyl(0.11, 0.11, 0.05, M({ color: 0xfffbe8, emissive: 0xfff0c0, emissiveIntensity: 0.6, roughness: 0.2 }), sx * 0.9, FL + 0.2, fz - 0.03, 16); sw.rotation.x = Math.PI / 2; S.add(sw);
      S.add(box(0.05, 0.55, 0.05, dunkel, sx * 1.42, Hh - 0.55, fz - 0.15)); S.add(box(0.2, 0.32, 0.06, dunkel, sx * 1.42, Hh - 0.95, fz - 0.3, 0.02)); }
    S.add(box(Wd - 0.2, 0.1, 0.05, chrom, 0, FL - 0.02, fz - 0.03));
    const bz = L / 2; S.add(box(Wd, 2.6, 0.08, lack, 0, FL + 1.0, bz)); const bg = new THREE.Mesh(new THREE.PlaneGeometry(Wd - 0.4, 0.9), glas); bg.position.set(0, Hh - 0.75, bz + 0.05); S.add(bg);
    for (const sx of [-1, 1]) S.add(box(0.22, 0.5, 0.04, M({ color: 0xc8241e, emissive: 0x6a0000, emissiveIntensity: 0.4 }), sx * 1.0, FL + 0.55, bz + 0.05));
    const lt = schildTex([['LANDBUS', 110, 0.5]], { w: 1024, h: 180, bg: '#f4f2ec', fg: '#1f8a52' }); for (const sx of [-1, 1]) { const lb = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.5), new THREE.MeshStandardMaterial({ map: lt, transparent: true })); lb.rotation.y = sx * Math.PI / 2; lb.position.set(sx * (Wd / 2 + 0.012), FL + 0.15, sx > 0 ? 3.2 : -1.0); S.add(lb); } }
  // Räder
  U.raeder = []; const rm = M({ color: 0x18181a, roughness: 0.85 }), fm = M({ color: 0xb8bcc0, metalness: 0.7, roughness: 0.3 });
  for (const z of [-L / 2 + 2.2, L / 2 - 2.6]) for (const sx of [-1, 1]) { const w = new THREE.Group(); w.position.set(sx * (Wd / 2 - 0.2), 0.5, z); S.add(w); const r = cyl(0.5, 0.5, 0.32, rm, 0, 0, 0, 24); r.rotation.z = Math.PI / 2; w.add(r); const f = cyl(0.28, 0.28, 0.34, fm, 0, 0, 0, 16); f.rotation.z = Math.PI / 2; w.add(f); for (let k = 0; k < 5; k++) { const b = box(0.36, 0.05, 0.05, fm, 0, Math.cos(k * 1.25) * 0.16, Math.sin(k * 1.25) * 0.16); w.add(b); } U.raeder.push(w); }
  U.setRaeder = (t) => U.raeder.forEach(w => w.rotation.x = -t * 2);
  // Innenraum: Boden, Sitze, Haltestangen, Fahrerplatz mit Lenkrad, Fahrkarten-Automat
  const I = new THREE.Group(); g.add(I); const FLR = FL + 0.03; U.FLOOR = FLR;
  { const bc = document.createElement('canvas'); bc.width = 256; bc.height = 256; const x = bc.getContext('2d'); x.fillStyle = '#5a5e64'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 1400; i++) { x.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.12)'; x.fillRect(Math.random() * 256, Math.random() * 256, 3, 3); }
    I.add(box(Wd - 0.1, 0.04, L - 0.2, new THREE.MeshStandardMaterial({ map: ctex(bc, 4, 16), roughness: 0.8 }), 0, FLR, 0));
    I.add(box(Wd - 0.1, 0.03, L - 0.2, M({ color: 0xe8e6e0, roughness: 0.7 }), 0, Hh - 0.3, 0));   // Decke
    for (const sx of [-1, 1]) I.add(box(0.03, 0.6, L - 0.3, M({ color: 0xd8d6d0, roughness: 0.6 }), sx * (Wd / 2 - 0.06), FL + 0.9, 0));
    const stoff = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#2a4a8a'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 40; i++) { x.fillStyle = ['#e8b82a', '#d8342a', '#3ab0d8'][i % 3]; x.fillRect(Math.random() * 128, Math.random() * 128, 6, 3); } return new THREE.MeshStandardMaterial({ map: ctex(c, 1, 1), roughness: 0.9 }); })();
    for (let i = 0; i < 7; i++) { const z = -L / 2 + 2.4 + i * 1.1; if (z > -0.2 && z < 1.7) continue; for (const sx of [-1, 1]) { if (sx > 0 && i === 0) continue; const s = new THREE.Group(); s.position.set(sx * 0.72, FLR, z); I.add(s); s.add(box(0.9, 0.12, 0.46, stoff, 0, 0.45, 0, 0.04)); s.add(box(0.9, 0.62, 0.1, stoff, 0, 0.8, 0.22, 0.04)); s.add(box(0.06, 0.45, 0.06, chrom, 0, 0.22, 0)); s.add(cyl(0.02, 0.02, 0.9, chrom, 0, 1.15, 0.27, 8)); s.children.at(-1).rotation.z = Math.PI / 2; } }
    const stange = M({ color: 0xf0c020, roughness: 0.4, metalness: 0.3 }); for (const z of [-2.8, -0.6, 1.9, 3.6]) for (const sx of [-1, 1]) I.add(cyl(0.02, 0.02, Hh - FLR - 0.3, stange, sx * 0.3, FLR + (Hh - FLR - 0.3) / 2, z, 8));
    I.add(cyl(0.02, 0.02, L - 1.5, stange, 0.3, Hh - 0.5, 0.3, 8)); I.children.at(-1).rotation.x = Math.PI / 2;
    // Fahrerplatz (links vorne)
    const FP = new THREE.Group(); FP.position.set(-0.62, FLR, -L / 2 + 1.1); I.add(FP); U.fahrerPlatz = FP;
    FP.add(box(0.55, 0.12, 0.5, M({ color: 0x2a2a2e, roughness: 0.7 }), 0, 0.45, 0.1, 0.04)); FP.add(box(0.55, 0.7, 0.12, M({ color: 0x2a2a2e, roughness: 0.7 }), 0, 0.85, 0.38, 0.04)); FP.add(cyl(0.07, 0.09, 0.45, dunkel, 0, 0.22, 0.1, 10));
    FP.add(box(1.1, 0.7, 0.55, M({ color: 0x3a3c40, roughness: 0.6 }), 0.1, 0.55, -0.55, 0.05));   // Armaturen
    const lenk = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 8, 28), dunkel); lenk.position.set(0, 0.95, -0.28); lenk.rotation.x = -1.0; FP.add(lenk); U.lenkrad = lenk;
    // Kasse/Ticketdrucker am Fahrerplatz (zur Tür hin)
    FP.add(box(0.32, 0.22, 0.26, M({ color: 0x3a3a40, roughness: 0.4 }), 0.52, 0.98, -0.1, 0.03)); const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.08), new THREE.MeshBasicMaterial({ map: schildTex([['2,80 €', 80, 0.5]], { w: 256, h: 100, bg: '#0a2a10', fg: '#5aff8a' }), toneMapped: false })); disp.position.set(0.52, 1.02, 0.035); disp.rotation.x = -0.5; FP.add(disp);
    U.FAHRER_P = new THREE.Vector3(-0.62, FLR + 0.42, -L / 2 + 1.2); U.KASSE_P = new THREE.Vector3(-0.1, FLR + 1.0, -L / 2 + 1.0);
    // Einstieg (Niederflur): Trittkante
    I.add(box(1.1, 0.04, 1.1, M({ color: 0x4a4c50, roughness: 0.8 }), Wd / 2 - 0.6, FLR + 0.01, -L / 2 + 0.95)); I.add(box(0.05, 0.02, 1.1, M({ color: 0xf0c020 }), Wd / 2 - 0.06, FLR + 0.035, -L / 2 + 0.95));
    U.TUER_P = new THREE.Vector3(Wd / 2 - 0.55, FLR + 0.03, -L / 2 + 0.95);   // auf der oberen Stufe
    const il = new THREE.PointLight(0xfff4e0, 1.2, 9, 1.6); il.position.set(0, Hh - 0.45, -2.5); I.add(il); const il2 = il.clone(); il2.position.z = 2.5; I.add(il2); U.innenLicht = [il, il2]; }
  // Falttüren vorne (zwei Flügel, drehen nach innen)
  U.tuer = []; { const [a, b] = DOORS[0]; const fw = (b - a) / 2; for (let k = 0; k < 2; k++) { const p = new THREE.Group(); p.position.set(Wd / 2 - 0.03, 0, a + (k ? b - a : 0)); S.add(p); const f = new THREE.Group(); p.add(f);
      f.add(box(0.05, Hh - 0.4, fw, lack, 0, (Hh - 0.4) / 2 + 0.05, (k ? -1 : 1) * fw / 2)); const fg = new THREE.Mesh(new THREE.PlaneGeometry(fw - 0.12, Hh - 0.9), glas); fg.rotation.y = Math.PI / 2; fg.position.set(0.03, (Hh - 0.4) / 2 + 0.15, (k ? -1 : 1) * fw / 2); f.add(fg); U.tuer.push([p, k]); } }
  { const [a, b] = DOORS[1]; const fw = (b - a) / 2; for (let k = 0; k < 2; k++) { const f = box(0.05, Hh - 0.4, fw, lack, Wd / 2 - 0.03, (Hh - 0.4) / 2 + 0.05, a + fw / 2 + k * fw); S.add(f); } }
  U.setTuer = (k) => U.tuer.forEach(([p, i]) => { p.rotation.y = (i ? 1 : -1) * k * 1.45; });
  U.setTuer(0); U.L = L; U.W = Wd; U.FL = FL;
  g.traverse(o => { if (o.isMesh && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

export function buildLandstrasse(E, opt = {}) {
  const X = opt.x ?? 400; const root = new THREE.Group(); root.name = 'landstrasse'; root.position.set(X, 0, 0); E.scene.add(root); const add = (...o) => { o.forEach(k => root.add(k)); return o[0]; };
  const LS = { root, X, SPUR: 1.6 }; const r = rng(opt.seed ?? 61);
  // Boden: Waldboden, Straße (7 m breit) entlang z, Bankett (Kies), Leitlinien
  { const ft = new THREE.CanvasTexture(floorTile()); ft.colorSpace = THREE.SRGBColorSpace; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(150, 150); const gm = mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ map: ft, roughness: 1 })); gm.rotation.x = -Math.PI / 2; gm.position.y = -0.02; gm.castShadow = false; add(gm);
    const at = ctex(asphaltTex(), 2, 120); const a = mesh(new THREE.PlaneGeometry(7, 480), new THREE.MeshStandardMaterial({ map: at, roughness: 0.92 })); a.rotation.x = -Math.PI / 2; a.position.y = 0.01; a.castShadow = false; add(a);
    const kies = (() => { const [c, x] = cv(256); x.fillStyle = '#8a8070'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 5000; i++) { const v = 90 + r() * 90; x.fillStyle = `rgb(${v},${v - 8},${v - 20})`; x.fillRect(r() * 256, r() * 256, 2, 2); } return ctex(c, 1, 100); })();
    for (const sx of [-1, 1]) { const k = mesh(new THREE.PlaneGeometry(1.4, 480), new THREE.MeshStandardMaterial({ map: kies, roughness: 1 })); k.rotation.x = -Math.PI / 2; k.position.set(sx * 4.2, 0.005, 0); k.castShadow = false; add(k); }
    const lm = M({ color: 0xf2f0e8, roughness: 0.6 }); for (const sx of [-1, 1]) add(box(0.12, 0.012, 480, lm, sx * 3.3, 0.016, 0)); for (let k = -60; k < 60; k++) add(box(0.12, 0.012, 2.2, lm, 0, 0.016, k * 4));
    // Leitpfosten
    const lp = M({ color: 0xf4f4f0, roughness: 0.5 }), ls = M({ color: 0x141414 }); for (let k = -30; k < 30; k++) for (const sx of [-1, 1]) { if (sx > 0 && Math.abs(k * 8 - 1) < 8) continue; const p = box(0.1, 1.0, 0.12, lp, sx * 4.9, 0.5, k * 8 + (sx > 0 ? 4 : 0), 0.02); add(p); add(box(0.102, 0.2, 0.05, ls, sx * 4.9, 0.78, k * 8 + (sx > 0 ? 4 : 0))); } }
  // Haltestelle rechts (x = +4,2 … 6): Bucht aus Pflaster, Haltestellenschild, Wartehäuschen aus Holz, Bank, Fahrplan, Mülleimer
  const STOP = new THREE.Vector3(4.5, 0, 0); LS.STOP = STOP.clone().add(new THREE.Vector3(X, 0, 0));
  { const g = new THREE.Group(); g.position.copy(STOP); add(g);
    const pm = M({ color: 0x9a948a, roughness: 0.85 }); g.add(box(2.6, 0.12, 9, pm, 0.6, 0.06, 0)); g.add(box(0.15, 0.16, 9, M({ color: 0xc8c4ba }), -0.7, 0.08, 0));
    const holz = new THREE.MeshStandardMaterial({ map: (() => { const [c, x] = cv(256); x.fillStyle = '#7a5434'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? 'rgba(0,0,0,0.12)' : 'rgba(255,220,180,0.06)'; x.fillRect(0, i * 16, 256, 14); } for (let i = 0; i < 400; i++) { x.fillStyle = 'rgba(40,20,10,0.2)'; x.fillRect(r() * 256, r() * 256, 20 * r(), 1); } return ctex(c, 1, 1); })(), roughness: 0.85 });
    const H2 = new THREE.Group(); H2.position.set(1.2, 0.12, 1.6); g.add(H2);   // Wartehäuschen (offen zur Straße, −x)
    H2.add(box(1.6, 2.3, 0.08, holz, 0, 1.15, -1.3)); H2.add(box(1.6, 2.3, 0.08, holz, 0, 1.15, 1.3)); H2.add(box(0.08, 2.3, 2.68, holz, 0.78, 1.15, 0));
    const dach = box(2.0, 0.1, 3.0, M({ color: 0x3a4a3a, roughness: 0.7 }), -0.05, 2.38, 0); dach.rotation.z = -0.08; H2.add(dach);
    H2.add(box(0.45, 0.06, 2.2, holz, 0.5, 0.48, 0)); H2.add(box(0.06, 0.4, 2.2, holz, 0.72, 0.75, 0)); for (const z of [-0.9, 0.9]) H2.add(box(0.06, 0.45, 0.06, M({ color: 0x2a2a2a }), 0.5, 0.23, z));
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.8), new THREE.MeshStandardMaterial({ map: schildTex([['FAHRPLAN', 60, 0.1], ['Linie 7', 48, 0.24], ['07:12  08:12', 40, 0.42], ['09:12  10:12', 40, 0.56], ['11:12  12:12', 40, 0.7], ['→ Dorfplatz', 44, 0.88]], { bg: '#f4f4f0', fg: '#1a1a1a', w: 384, h: 512 }) })); fp.rotation.y = -Math.PI / 2; fp.position.set(0.73, 1.45, -0.6); H2.add(fp);
    // Haltestellen-Mast mit grünem H auf Gelb
    const mast = cyl(0.04, 0.04, 2.6, M({ color: 0x8a8c90, metalness: 0.6, roughness: 0.4 }), -0.45, 1.3, -1.8, 10); g.add(mast);
    const hs = new THREE.Mesh(new THREE.CircleGeometry(0.32, 32), new THREE.MeshStandardMaterial({ map: schildTex([['H', 330, 0.53]], { bg: '#f4d020', fg: '#1a7a3a', rand: '#1a7a3a' }), roughness: 0.5 })); hs.position.set(-0.45, 2.45, -1.8); hs.rotation.y = -Math.PI / 2; g.add(hs); const hs2 = hs.clone(); hs2.rotation.y = Math.PI / 2; hs2.position.x -= 0.01; g.add(hs2);
    const tf = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.22), new THREE.MeshStandardMaterial({ map: schildTex([['Waldweg', 90, 0.5]], { w: 512, h: 180, bg: '#ffffff', fg: '#1a1a1a' }) })); tf.position.set(-0.46, 2.0, -1.8); tf.rotation.y = -Math.PI / 2; g.add(tf); const tf2 = tf.clone(); tf2.rotation.y = Math.PI / 2; tf2.position.x -= 0.02; g.add(tf2);
    const mu = cyl(0.2, 0.18, 0.6, M({ color: 0x2a6a3a, roughness: 0.5 }), 0.4, 0.42, -3.0, 14); g.add(mu);
    // Trampelpfad vom Wald zur Haltestelle
    const pf = mesh(new THREE.PlaneGeometry(1.2, 14), M({ color: 0x7a6040, roughness: 1 })); pf.rotation.x = -Math.PI / 2; pf.rotation.z = 0.2; pf.position.set(3.2, 0.012, -4); pf.castShadow = false; g.add(pf);
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }
  // Wald beidseitig (dicht, in Reihen nach außen), Birken am Rand, Büsche + Farne, Steine
  { const trunkG = new THREE.CylinderGeometry(0.16, 0.3, 3.4, 9); trunkG.translate(0, 1.7, 0); const trunkM = new THREE.MeshStandardMaterial({ map: barkTex('#4a3626', 17), roughness: 0.95 });
    const firMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }); const geos = [firGeo(1), firGeo(2), firGeo(3)]; const list = [[], [], []]; const spots = [];
    const ok = (x, z, md) => { if (Math.abs(x) < 6.6) return false; if (x > 5 && x < 11 && z > -8 && z < 6) return false; for (const s of spots) if ((s[0] - x) ** 2 + (s[1] - z) ** 2 < Math.max(md, s[2])) return false; return true; };
    for (let t = 0; t < 30000 && spots.length < 1400; t++) { const sd = r() < 0.5 ? -1 : 1; const x = sd * (6.8 + Math.pow(r(), 0.9) * 80), z = (r() - 0.5) * 240; const s = 0.85 + r() * 0.6; const md = (2.2 * s) ** 2 * 0.6; if (!ok(x, z, md)) continue; spots.push([x, z, md]); list[spots.length % 3].push([x, z, s, r() * 7]); }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    for (let v = 0; v < 3; v++) { const Lz = list[v]; const fi = new THREE.InstancedMesh(geos[v], firMat, Lz.length), ti = new THREE.InstancedMesh(trunkG, trunkM, Lz.length); fi.castShadow = ti.castShadow = fi.receiveShadow = ti.receiveShadow = true;
      Lz.forEach(([x, z, s, ry], i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry); m4.compose(new THREE.Vector3(x, -0.05, z), q, new THREE.Vector3(s, s * (0.95 + (i % 5) * 0.06), s)); fi.setMatrixAt(i, m4); ti.setMatrixAt(i, m4); c.setHSL(0.3 + ((i * 37) % 10) * 0.007, 0.34 + ((i * 13) % 7) * 0.025, 0.15 + ((i * 7) % 9) * 0.009); fi.setColorAt(i, c); }); add(fi, ti); }
    const bt = new THREE.CylinderGeometry(0.1, 0.16, 7, 9); bt.translate(0, 3.5, 0); const bm = new THREE.MeshStandardMaterial({ map: birkeTex(), roughness: 0.8 }); const cg = birchCrown(5); const cm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }); const B = [];
    for (let t = 0; t < 5000 && B.length < 60; t++) { const sd = r() < 0.5 ? -1 : 1; const x = sd * (6.9 + r() * 6), z = (r() - 0.5) * 140; if (!ok(x, z, 4)) continue; spots.push([x, z, 4]); B.push([x, z, 0.8 + r() * 0.4, r() * 7]); }
    const bti = new THREE.InstancedMesh(bt, bm, B.length), bci = new THREE.InstancedMesh(cg, cm, B.length); bti.castShadow = bci.castShadow = true; B.forEach(([x, z, s, ry], i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry); m4.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(s, s, s)); bti.setMatrixAt(i, m4); bci.setMatrixAt(i, m4); c.setHSL(0.21 + r() * 0.05, 0.46, 0.3 + r() * 0.06); bci.setColorAt(i, c); }); add(bti, bci);
    const bg = new THREE.IcosahedronGeometry(1, 1); const BU = []; for (let t = 0; t < 4000 && BU.length < 160; t++) { const sd = r() < 0.5 ? -1 : 1; const x = sd * (5.6 + r() * 8), z = (r() - 0.5) * 160; if (x > 4 && x < 11 && z > -8 && z < 6) continue; BU.push([x, z]); }
    const bi = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), BU.length); bi.castShadow = bi.receiveShadow = true; BU.forEach(([x, z], i) => { const s = 0.45 + r() * 0.6; m4.compose(new THREE.Vector3(x, s * 0.45, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 7), new THREE.Vector3(s * 1.3, s * 0.85, s * 1.2)); bi.setMatrixAt(i, m4); c.setHSL(0.27 + r() * 0.05, 0.4, 0.16 + r() * 0.06); bi.setColorAt(i, c); }); add(bi);
    const fern = fernGeo(); const FE = []; for (let t = 0; t < 6000 && FE.length < 500; t++) { const sd = r() < 0.5 ? -1 : 1; const x = sd * (5.3 + r() * 10), z = (r() - 0.5) * 160; if (x > 4.5 && x < 7.5 && z > -8 && z < 6) continue; FE.push([x, z]); }
    const fi = new THREE.InstancedMesh(fern, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, side: THREE.DoubleSide }), FE.length); fi.castShadow = fi.receiveShadow = true; FE.forEach(([x, z], i) => { const s = 0.6 + r() * 0.6; m4.compose(new THREE.Vector3(x, 0, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 7), new THREE.Vector3(s, s, s)); fi.setMatrixAt(i, m4); c.setHSL(0.26 + r() * 0.05, 0.45, 0.2 + r() * 0.06); fi.setColorAt(i, c); }); add(fi);
    const sm = M({ color: 0x8a8a80, roughness: 0.9 }); for (let i = 0; i < 36; i++) { const sd = r() < 0.5 ? -1 : 1; const x = sd * (5.4 + r() * 6), z = (r() - 0.5) * 120; if (x > 4 && x < 11 && z > -8 && z < 6) continue; const s = rock(0.2 + r() * 0.4, r, sm); s.position.set(x, 0.05, z); s.rotation.y = r() * 7; add(s); }
    // Horizont: Hügelring + ferne Fichten (geschlossen)
    const hillM = new THREE.MeshStandardMaterial({ color: 0x2e4a2a, roughness: 1 }); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, d = 230 + r() * 50; const h = mesh(new THREE.SphereGeometry(80 + r() * 30, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), hillM); h.position.set(Math.cos(a) * d, -8, Math.sin(a) * d); h.scale.y = 0.35 + r() * 0.2; h.castShadow = false; add(h); }
    const farG = new THREE.ConeGeometry(2.2, 9, 7); farG.translate(0, 4.5, 0); const far = new THREE.InstancedMesh(farG, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }), 1800); far.castShadow = false;
    for (let i = 0; i < 1800; i++) { const a = r() * Math.PI * 2, d = 95 + r() * 160; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(x) < 8) { i--; continue; } const s = 0.9 + r() * 0.8; m4.compose(new THREE.Vector3(x, -0.5 + Math.max(0, (d - 200) * 0.1), z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 7), new THREE.Vector3(s, s, s)); far.setMatrixAt(i, m4); c.setHSL(0.33, 0.3, 0.12 + r() * 0.04); far.setColorAt(i, c); } add(far);
  }
  // Bus (in der Welt, Position setzt die Folge)
  const bus = makeBus(); add(bus); LS.bus = bus; bus.position.set(LS.SPUR, 0, 0);
  root.visible = false; return LS;
}
