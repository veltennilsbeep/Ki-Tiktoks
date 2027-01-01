// Folge 6 (Friseur): „Salon Mia“ – Pavillon am Dorfplatz (markt.js), Front zum Platz, Innenraum mit Friseurstuhl, Waschbecken, Regalen, Föhn.
//   const SA = buildSalon(E, MK);  SA.g (Gruppe im Markt, an/aus mit dem Markt), SA.W(x, y, z) → Weltpunkt aus Salon-lokal,
//   lokal: Breite x −2,9 … 2,9, Tiefe z −2,6 … 2,6 (Front/Schaufenster bei z = +2,6 zum Platz), Höhe 3,1.
//   SA.STUHL (lokal, Sitzfläche), Stuhl schaut nach +x (Spiegel an der rechten Wand x = +2,9); SA.licht (Innenlichter), SA.haufen(k) Haarhaufen am Boden (0…1)
import * as THREE from 'three';
import { M, box, cyl, sphere, mesh, rng } from './tex.js';

function cv(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function ctex(c, rx = 1, ry = 1) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
function txtTex(lines, o = {}) { const w = o.w ?? 1024, h = o.h ?? 256; const [c, x] = cv(w, h); if (o.bg) { x.fillStyle = o.bg; x.fillRect(0, 0, w, h); } x.textAlign = 'center'; x.textBaseline = 'middle';
  lines.forEach(([t, px, y, col]) => { x.font = `bold ${px}px Poppins, "Noto Color Emoji"`; x.fillStyle = col ?? o.fg ?? '#222'; x.fillText(t, w / 2, y * h); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

export function buildSalon(E, MK, opt = {}) {
  const g = new THREE.Group(); g.name = 'salon'; g.position.set(...(opt.pos ?? [-6.5, 0, 13.6])); g.rotation.y = Math.PI; MK.root.add(g);
  const SA = { g }; const r = rng(71); const Wd = 5.8, D = 5.2, Hh = 3.1;
  // Materialien
  const putz = new THREE.MeshStandardMaterial({ map: (() => { const [c, x] = cv(512); x.fillStyle = '#f2d6cc'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 3000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(120,80,60,0.06)'; x.fillRect(r() * 512, r() * 512, 3, 3); } return ctex(c, 3, 2); })(), roughness: 0.9 });
  const innen = new THREE.MeshStandardMaterial({ map: (() => { const [c, x] = cv(512); x.fillStyle = '#d8ece4'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 2500; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.1)' : 'rgba(60,90,80,0.05)'; x.fillRect(r() * 512, r() * 512, 4, 4); } return ctex(c, 2, 1); })(), roughness: 0.92 });
  const fliesen = new THREE.MeshStandardMaterial({ map: (() => { const [c, x] = cv(512); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#f4f0e8' : '#3a3f46'; x.fillRect(i * 64, j * 64, 64, 64); } x.strokeStyle = 'rgba(0,0,0,0.18)'; x.lineWidth = 2; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, 512); x.moveTo(0, i * 64); x.lineTo(512, i * 64); x.stroke(); } return ctex(c, 2.9, 2.6); })(), roughness: 0.25, metalness: 0.05 });
  const holz = M({ color: 0xc89a6a, roughness: 0.55 }), weiss = M({ color: 0xf6f4ef, roughness: 0.4 }), schwarz = M({ color: 0x1e1e22, roughness: 0.45 }), chrom = M({ color: 0xd0d4d8, metalness: 0.9, roughness: 0.2 }), rosa = M({ color: 0xe8a0b0, roughness: 0.5 });
  const glas = new THREE.MeshStandardMaterial({ color: 0xcfe6f0, roughness: 0.04, metalness: 0.2, transparent: true, opacity: 0.16, depthWrite: false, envMapIntensity: 1.3 });
  const add = (o) => { g.add(o); return o; };
  // Boden, Decke, Wände (außen Putz rosé, innen Mint)
  add(box(Wd, 0.06, D, fliesen, 0, 0.03, 0)); add(box(Wd + 0.3, 0.25, D + 0.3, M({ color: 0xeeeae2, roughness: 0.8 }), 0, Hh + 0.12, 0));
  add(box(Wd + 0.4, 0.08, D + 0.4, M({ color: 0x6a6a6e, roughness: 0.6 }), 0, Hh + 0.28, 0));
  for (const [w, x, z, ry] of [[D, -Wd / 2, 0, Math.PI / 2], [D, Wd / 2, 0, -Math.PI / 2], [Wd, 0, -D / 2, 0]]) { const wa = new THREE.Group(); wa.position.set(x, 0, z); wa.rotation.y = ry; add(wa); wa.add(box(w, Hh, 0.12, putz, 0, Hh / 2, -0.07)); const iw = mesh(new THREE.PlaneGeometry(w - 0.02, Hh), innen); iw.position.set(0, Hh / 2, 0.0); wa.add(iw); wa.add(box(w, 0.1, 0.02, weiss, 0, 0.05, 0.01)); }
  // Front: Sockel, Pfosten, zwei große Schaufenster, Glastür in der Mitte, Markise, Schild, Barber-Pole
  { const fz = D / 2; add(box(Wd, 0.5, 0.14, putz, 0, 0.25, fz)); add(box(Wd, 0.45, 0.14, putz, 0, Hh - 0.22, fz));
    for (const x of [-Wd / 2 + 0.08, -0.62, 0.62, Wd / 2 - 0.08]) add(box(0.14, Hh, 0.16, schwarz, x, Hh / 2, fz));
    for (const [x0, x1] of [[-Wd / 2 + 0.15, -0.7], [0.7, Wd / 2 - 0.15]]) { const gp = mesh(new THREE.PlaneGeometry(x1 - x0, Hh - 0.95), glas); gp.position.set((x0 + x1) / 2, 0.5 + (Hh - 0.95) / 2, fz); gp.castShadow = false; add(gp); }
    const tuer = new THREE.Group(); tuer.position.set(-0.55, 0, fz); add(tuer); SA.tuer = tuer; tuer.add(box(0.06, Hh - 0.5, 0.05, schwarz, 0.03, (Hh - 0.5) / 2, 0)); tuer.add(box(0.06, Hh - 0.5, 0.05, schwarz, 1.07, (Hh - 0.5) / 2, 0)); tuer.add(box(1.1, 0.06, 0.05, schwarz, 0.55, Hh - 0.53, 0)); tuer.add(box(1.1, 0.08, 0.05, schwarz, 0.55, 0.04, 0));
    const tg = mesh(new THREE.PlaneGeometry(1.0, Hh - 0.6), glas); tg.position.set(0.55, (Hh - 0.5) / 2, 0); tg.castShadow = false; tuer.add(tg); tuer.add(cyl(0.015, 0.015, 0.5, chrom, 0.95, 1.1, 0.05, 8));
    const offen = mesh(new THREE.PlaneGeometry(0.34, 0.2), new THREE.MeshStandardMaterial({ map: txtTex([['OFFEN', 90, 0.5, '#1a8a4a']], { w: 512, h: 300, bg: '#ffffff' }) })); offen.position.set(0.55, 1.55, -0.03); offen.rotation.y = Math.PI; tuer.add(offen); const offen2 = offen.clone(); offen2.rotation.y = 0; offen2.position.z = 0.03; tuer.add(offen2);
    // Schild + Markise (außen, zum Platz)
    const sch = mesh(new THREE.PlaneGeometry(3.4, 0.62), new THREE.MeshStandardMaterial({ map: txtTex([['✂️ SALON MIA', 150, 0.54, '#ffffff']], { w: 1400, h: 256, bg: '#c84a6a' }), roughness: 0.5 })); sch.position.set(0, Hh - 0.24, fz + 0.09); add(sch);
    const mk = (() => { const [c, x] = cv(256, 64); for (let i = 0; i < 10; i++) { x.fillStyle = i % 2 ? '#f6f2ea' : '#c84a6a'; x.fillRect(i * 25.6, 0, 25.6, 64); } return ctex(c, 2, 1); })();
    const aw = box(Wd - 0.2, 0.04, 1.0, new THREE.MeshStandardMaterial({ map: mk, roughness: 0.8 }), 0, Hh - 0.55, fz + 0.5); aw.rotation.x = 0.32; add(aw);
    for (let i = 0; i < 12; i++) { const fl = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.18, 3), new THREE.MeshStandardMaterial({ map: mk, roughness: 0.8 })); fl.rotation.x = Math.PI; fl.position.set(-Wd / 2 + 0.35 + i * (Wd - 0.7) / 11, Hh - 0.78, fz + 0.98); add(fl); }
    // Barber-Pole neben der Tür
    const bp = new THREE.Group(); bp.position.set(0.95, 1.7, fz + 0.2); add(bp); const bpt = (() => { const [c, x] = cv(128, 256); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 128, 256); for (let i = -4; i < 10; i++) { x.fillStyle = i % 2 ? '#d8242a' : '#2a5ad8'; x.save(); x.translate(0, i * 32); x.transform(1, -0.5, 0, 1, 0, 0); x.fillRect(0, 0, 128, 14); x.restore(); } return ctex(c, 1, 1); })();
    const pole = cyl(0.08, 0.08, 0.7, new THREE.MeshStandardMaterial({ map: bpt, roughness: 0.3, emissive: 0x222222 }), 0, 0, 0, 18); bp.add(pole); SA.pole = pole; bp.add(cyl(0.1, 0.1, 0.06, chrom, 0, 0.38, 0, 18)); bp.add(cyl(0.1, 0.1, 0.06, chrom, 0, -0.38, 0, 18)); bp.add(sphere(0.07, chrom, 0, 0.45, 0, 12));
    // Blumenkübel vor dem Laden
    for (const x of [-2.3, 2.3]) { add(box(0.5, 0.45, 0.5, M({ color: 0x6a6a70, roughness: 0.7 }), x, 0.22, fz + 0.5, 0.02)); for (let k = 0; k < 7; k++) { const b = sphere(0.14, M({ color: 0x4a8a3a, roughness: 0.7 }), x + Math.cos(k) * 0.12, 0.58 + (k % 3) * 0.06, fz + 0.5 + Math.sin(k) * 0.12, 8); add(b); } for (let k = 0; k < 5; k++) add(sphere(0.05, M({ color: [0xf04a7a, 0xf0c02a, 0xffffff][k % 3] }), x + Math.cos(k * 1.3) * 0.15, 0.72, fz + 0.5 + Math.sin(k * 1.3) * 0.15, 8)); } }
  // Innen: Friseurstuhl (schaut nach +x), Spiegel an der rechten Wand, Ablage mit Werkzeug
  SA.STUHL = new THREE.Vector3(0.6, 0.62, -0.4); SA.STUHL_RY = Math.PI / 2;
  { const st = new THREE.Group(); st.position.set(0.6, 0, -0.4); st.rotation.y = Math.PI / 2; add(st); SA.stuhl = st; const leder = M({ color: 0x2a2a30, roughness: 0.35 });
    st.add(cyl(0.3, 0.34, 0.05, chrom, 0, 0.03, 0, 24)); st.add(cyl(0.06, 0.06, 0.45, chrom, 0, 0.27, 0, 14)); st.add(box(0.6, 0.14, 0.56, leder, 0, 0.55, 0, 0.06)); st.add(box(0.6, 0.72, 0.12, leder, 0, 0.98, -0.28, 0.06)); st.add(box(0.36, 0.2, 0.1, leder, 0, 1.44, -0.3, 0.05));
    for (const sx of [-1, 1]) { st.add(box(0.1, 0.06, 0.5, leder, sx * 0.34, 0.78, 0, 0.03)); st.add(box(0.04, 0.2, 0.04, chrom, sx * 0.34, 0.66, 0.15)); } st.add(box(0.4, 0.04, 0.2, chrom, 0, 0.2, 0.4)); }
  { const wx = Wd / 2 - 0.02; const sp = mesh(new THREE.PlaneGeometry(1.1, 1.3), new THREE.MeshStandardMaterial({ color: 0xdfe8ee, metalness: 0.95, roughness: 0.06, envMapIntensity: 1.4 })); sp.rotation.y = -Math.PI / 2; sp.position.set(wx - 0.01, 1.6, -0.4); add(sp);
    const rahmen = new THREE.Mesh(new THREE.TorusGeometry(0.01, 0.01, 4, 4), holz); add(box(0.04, 1.4, 0.06, holz, wx - 0.02, 1.6, -1.0)); add(box(0.04, 1.4, 0.06, holz, wx - 0.02, 1.6, 0.2)); add(box(0.04, 0.06, 1.26, holz, wx - 0.02, 2.3, -0.4)); add(box(0.04, 0.06, 1.26, holz, wx - 0.02, 0.9, -0.4));
    add(box(0.42, 0.05, 1.5, weiss, wx - 0.22, 0.88, -0.4, 0.01)); for (let i = 0; i < 6; i++) add(cyl(0.03, 0.03, 0.14 + (i % 3) * 0.04, M({ color: [0xe86a8a, 0x5ab0d8, 0xf0c040, 0x8ad86a, 0xffffff, 0xb07ad8][i], roughness: 0.3 }), wx - 0.22, 0.98, -0.95 + i * 0.2, 12));
    // zweiter Platz weiter hinten (leer)
    const sp2 = sp.clone(); sp2.position.z = -1.9; add(sp2); add(box(0.04, 1.4, 0.06, holz, wx - 0.02, 1.6, -2.5)); add(box(0.04, 0.06, 1.26, holz, wx - 0.02, 2.3, -1.9)); add(box(0.42, 0.05, 1.0, weiss, wx - 0.22, 0.88, -1.9, 0.01)); }
  // linke Wand (Hintergrund für Gesichts-Einstellungen): Regale mit Produkten, Poster mit Frisuren, Pflanze, Waschbecken
  { const wx = -Wd / 2 + 0.02; for (const y of [1.25, 1.7, 2.15]) { add(box(0.28, 0.04, 2.0, holz, wx + 0.15, y, -0.6)); for (let i = 0; i < 9; i++) { const h = 0.14 + ((i * 7) % 4) * 0.03; add(cyl(0.035 + (i % 2) * 0.01, 0.04, h, M({ color: [0xf4f4f0, 0xe86a8a, 0x2a8ac8, 0xf0c040, 0x1e1e22, 0x7ad8b0][(i + Math.round(y * 10)) % 6], roughness: 0.3 }), wx + 0.13, y + 0.02 + h / 2, -1.45 + i * 0.21, 12)); } }
    const poster = (ci, z) => { const [c, x] = cv(256, 340); x.fillStyle = ['#f8e0e8', '#e0eef8'][ci]; x.fillRect(0, 0, 256, 340); x.fillStyle = '#f0c8a8'; x.beginPath(); x.ellipse(128, 170, 62, 78, 0, 0, 7); x.fill(); x.fillStyle = ['#3a2416', '#c89a4a'][ci]; x.beginPath(); ci ? x.ellipse(128, 120, 80, 60, 0, Math.PI, 0) : x.ellipse(120, 110, 70, 42, -0.3, Math.PI * 0.9, Math.PI * 2.1); x.fill(); x.fillStyle = '#222'; x.font = 'bold 30px Poppins'; x.textAlign = 'center'; x.fillText(['TRENDS 2027', 'NEW LOOK'][ci], 128, 318);
      const p = mesh(new THREE.PlaneGeometry(0.6, 0.8), new THREE.MeshStandardMaterial({ map: ctex(c), roughness: 0.6 })); p.rotation.y = Math.PI / 2; p.position.set(wx + 0.01, 1.75, z); add(p); add(box(0.02, 0.84, 0.64, holz, wx, 1.75, z)); p.position.x += 0.012; };
    poster(0, 0.95); poster(1, 1.75);
    const topf = cyl(0.2, 0.15, 0.4, weiss, wx + 0.35, 0.22, 2.1, 16); add(topf); for (let i = 0; i < 12; i++) { const bl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), M({ color: 0x3a8a4a, roughness: 0.6 })); bl.scale.set(0.35, 1.5, 0.16); bl.position.set(wx + 0.35 + Math.cos(i * 0.52) * 0.12, 0.62 + (i % 4) * 0.12, 2.1 + Math.sin(i * 0.52) * 0.12); bl.rotation.set(Math.sin(i) * 0.5, i * 0.52, Math.cos(i) * 0.5); bl.castShadow = true; add(bl); }
    // Waschbecken hinten links mit Stuhl
    add(box(0.6, 0.85, 0.7, weiss, wx + 0.32, 0.43, -2.1, 0.03)); const wb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), weiss); wb.rotation.x = Math.PI; wb.position.set(wx + 0.34, 1.0, -2.1); wb.scale.set(1, 0.5, 1.2); add(wb); add(cyl(0.015, 0.015, 0.3, chrom, wx + 0.1, 1.15, -2.1, 8));
    add(box(0.55, 0.12, 0.55, M({ color: 0x2a2a30, roughness: 0.35 }), wx + 1.0, 0.55, -2.1, 0.05)); add(box(0.55, 0.7, 0.1, M({ color: 0x2a2a30, roughness: 0.35 }), wx + 1.25, 0.95, -2.1, 0.05)); }
  // Rückwand: Empfangstresen-Bereich mit Kasse, Haken mit Föhn, Uhr; Front-links: Wartebank
  { const bz = -D / 2 + 0.02; const uhr = mesh(new THREE.CircleGeometry(0.22, 32), new THREE.MeshStandardMaterial({ map: (() => { const [c, x] = cv(256); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.strokeStyle = '#222'; x.lineWidth = 8; x.stroke(); x.lineCap = 'round'; x.lineWidth = 10; x.beginPath(); x.moveTo(128, 128); x.lineTo(128, 60); x.moveTo(128, 128); x.lineTo(175, 150); x.stroke(); return ctex(c); })() })); uhr.position.set(0.8, 2.35, bz + 0.01); add(uhr);
    add(box(1.4, 1.0, 0.5, holz, -1.4, 0.5, bz + 0.3, 0.03)); add(box(1.5, 0.05, 0.6, weiss, -1.4, 1.02, bz + 0.3)); add(box(0.3, 0.2, 0.25, schwarz, -1.1, 1.15, bz + 0.3, 0.02));
    add(cyl(0.1, 0.12, 0.25, M({ color: 0xc8a8d8 }), -1.8, 1.17, bz + 0.3, 12)); for (let k = 0; k < 5; k++) add(sphere(0.05, M({ color: [0xf04a7a, 0xffffff, 0xf0c02a][k % 3] }), -1.8 + Math.cos(k * 1.3) * 0.06, 1.36 + (k % 2) * 0.04, bz + 0.3 + Math.sin(k * 1.3) * 0.06, 8));
    add(box(1.6, 0.08, 0.5, holz, 1.6, 0.45, 2.0)); for (const x of [0.9, 2.3]) add(box(0.06, 0.42, 0.42, schwarz, x, 0.22, 2.0)); }
  // Haarhaufen am Boden (wächst beim Schneiden)
  { const hm = M({ color: 0x3a2616, roughness: 0.8 }); const H = new THREE.Group(); H.position.set(0.6, 0.065, -0.4); add(H); for (let i = 0; i < 46; i++) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.22 + r() * 0.15, 3, 6), hm); l.rotation.set(Math.PI / 2, 0, r() * 7); l.position.set((r() - 0.5) * 0.9, 0.01 + i * 0.0008, (r() - 0.5) * 0.8); l.userData.k = i / 46; l.castShadow = true; H.add(l); }
    SA.haufen = (k) => H.children.forEach(l => l.visible = l.userData.k < k); SA.haufen(0); }
  // Licht: drei warme Deckenlampen (Pendel), weicher Fülllicht-Strahler
  SA.licht = []; for (const [x, z] of [[0.6, -0.4], [-1.3, 1.2], [1.4, -1.9]]) { const p = new THREE.Group(); p.position.set(x, Hh - 0.02, z); add(p); p.add(cyl(0.005, 0.005, 0.6, schwarz, 0, -0.3, 0, 4)); const sh = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.2, 20, 1, true), M({ color: 0x2a2a2e, side: THREE.DoubleSide, roughness: 0.5 })); sh.position.y = -0.66; p.add(sh); p.add(sphere(0.05, M({ color: 0xfff4d8, emissive: 0xfff0c8, emissiveIntensity: 2 }), 0, -0.72, 0, 10));
    const l = new THREE.PointLight(0xfff0dc, 2.2, 7, 1.5); l.position.set(0, -0.8, 0); p.add(l); SA.licht.push(l); }
  g.traverse(o => { if (o.isMesh && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } });
  SA.W = (x, y, z) => { g.updateMatrixWorld(true); return g.localToWorld(new THREE.Vector3(x, y, z)); };
  SA.RY = (ry) => Math.PI + ry;   // lokale Drehung → Welt
  return SA;
}
