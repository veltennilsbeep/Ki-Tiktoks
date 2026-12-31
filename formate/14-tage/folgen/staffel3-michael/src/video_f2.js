// Staffel 3 „Michael, der Waldmann“ – Folge 2 (Tag 2): ZÄHNE (Verlierer Abstimmung 1). Skript f2/SKRIPT.md, Timing f2/plan/timeline.json (49 Sätze, 86,3 s).
// Stand vorher (nach F1): gepflegter Vollbart (glänzt vom Bartöl), gelbe Zähne mit Lücke. Ergebnis: weiße Zähne, Lücke bleibt (Pfeif-Gag).
// Orte: Gehege (Ziege, Hühner), Hof, Feuerstelle (Asche, Tee), Hütte innen (Büro-Rucksack am Haken, Reise-Set auf dem Tisch), Hackklotz (Vögel), Abstimmungs-Studio (x = −300).
import { initSerie3 } from './serie3.js';
import { MICHAEL_TAG0 } from './figuren.js';
import { stump } from './huette.js';
const K = await initSerie3(2);
const { THREE, E, W, H, s, V, ease, clamp, HU, HL, person, prop, onHide, hideAll, place, proj, wpos, cam, S, Ws, since, head, dim, bigLabel, voteSet, VSD, STUDIO, HUD, M, box, cyl, sphere, makeMichael, makeSteffi, makeGuenther, pose } = K;

// ---------- Licht ----------
const TAG = HL.TAG, ABEND = HL.ABEND;
const NACHT_IN = { ...HL.NACHT, hemi: [0x6a78c0, 0x2a2430, 1.0], exp: 1.25, fogD: 0.004, vig: 0.3 };
const INNEN = { ...HL.INNEN, exp: 1.12 };

// ---------- Figuren ----------
const mi = person(makeMichael(MICHAEL_TAG0, { bart: 'gepflegt', zaehne: 'gelb' }));   // Stand nach Folge 1, Zähne werden umgefärbt
const miW = person(makeMichael());                                                    // Rückblende (vor 2 Tagen): Rauschebart
const st = person(makeSteffi());
const gu = makeGuenther(); person(gu); gu.userData.setFace = () => {};
for (const m of [mi, miW]) for (const f of m.userData.feet) { const hm = M({ color: 0x2a1a10 }); for (let i = 0; i < 14; i++) { const h = cyl(0.0012, 0.0012, 0.022, hm, (i % 5 - 2) * 0.018, 0.012, 0.13 + Math.floor(i / 5) * 0.03, 3); h.rotation.set(0.6 + (i % 3) * 0.3, 0, (i % 2 ? 1 : -1) * 0.4); f.add(h); } }
const MU = mi.userData; MU.setBartGlanz(1);
// Zubehör am Kopf: Tannennadeln, Asche-Schmiere, Zahnpasta-Schaum (alles am Mund)
const MP0 = [0, 0.085, 0.16];   // Mund im Kopf-Koordinatensystem
function kopfGruppe(par, n, mk) { const g = new THREE.Group(); par.add(g); g.visible = false; for (let i = 0; i < n; i++) g.add(mk(i)); return g; }
let SEED = 3; const R = () => { SEED = (SEED * 16807) % 2147483647; return SEED / 2147483647; };
const nadelM = M({ color: 0x3a6a2a, roughness: 0.6 });
const nadeln = kopfGruppe(MU.head, 26, i => { const n = new THREE.Mesh(new THREE.ConeGeometry(0.0028, 0.045, 4), nadelM); const a = R() * Math.PI * 2, rr = 0.012 + R() * 0.045; n.position.set(Math.cos(a) * rr * 1.3, MP0[1] + Math.sin(a) * rr * 0.6 - 0.01, MP0[2] + 0.01 + R() * 0.01); n.rotation.set(Math.PI / 2 + (R() - 0.5) * 1.6, 0, (R() - 0.5) * 2.4); return n; });
const ascheM = M({ color: 0x8e8c88, roughness: 1 });
const asche = kopfGruppe(MU.head, 14, i => { const b = sphere(0.003 + R() * 0.004, ascheM, (R() - 0.5) * 0.1, MP0[1] - 0.025 - R() * 0.06, MP0[2] + 0.004 + R() * 0.01, 8); b.scale.set(1.4, 0.8, 0.5); return b; });
const schaumM = new THREE.MeshStandardMaterial({ color: 0xf6fbf8, roughness: 0.55 });
const schaum = kopfGruppe(MU.head, 26, i => { const a = (i / 26) * Math.PI * 2; const b = sphere(0.006 + R() * 0.007, schaumM, Math.cos(a) * 0.045 + (R() - 0.5) * 0.01, MP0[1] + Math.sin(a) * 0.022 - 0.004 - (i % 4 === 0 ? 0.02 : 0), MP0[2] + 0.014 + R() * 0.006, 8); return b; });
// Günther: Minzschaum am Maul, Tee-Tropfen (nass)
const guSchaum = kopfGruppe(gu.userData.head, 22, i => { const a = (i / 22) * Math.PI * 2; return sphere(0.008 + R() * 0.008, schaumM, Math.cos(a) * 0.045, -0.06 + Math.sin(a) * 0.025 - (i % 5 === 0 ? 0.025 : 0), 0.12 + Math.abs(Math.cos(a)) * -0.02, 8); });
const tropfM = new THREE.MeshPhysicalMaterial({ color: 0xa8c870, roughness: 0.05, transmission: 0.5, thickness: 0.01, transparent: true, opacity: 0.85 });
const guNass = kopfGruppe(gu.userData.head, 12, i => { const d = sphere(0.009 + R() * 0.006, tropfM, (R() - 0.5) * 0.18, (R() - 0.3) * 0.16, 0.06 + R() * 0.05, 8); d.scale.y = 1.4; return d; });

// ---------- Requisiten ----------
const holz = M({ color: 0x8a5a32, roughness: 0.7 }), holzH = M({ color: 0xb8864e, roughness: 0.6 });
// Stock (seit 5 Jahren „Zahnbürste“)
const stock = cyl(0.008, 0.01, 0.26, M({ color: 0x6a4a30, roughness: 0.9 })); E.scene.add(stock); prop(stock);
// Zweig-Zahnbürste mit Tannennadel-Büschel
const zweig = (() => { const g = new THREE.Group(); g.add(cyl(0.007, 0.009, 0.24, M({ color: 0x5a3e28, roughness: 0.9 }), 0, 0, 0, 6)); for (let i = 0; i < 30; i++) { const n = new THREE.Mesh(new THREE.ConeGeometry(0.003, 0.04, 4), nadelM); const a = i * 2.4, y = 0.09 + (i % 6) * 0.007; n.position.set(Math.cos(a) * 0.012, y, Math.sin(a) * 0.012); n.rotation.set(Math.cos(a) * 1.2, 0, -Math.sin(a) * 1.2); n.rotation.order = 'YXZ'; g.add(n); } g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })();
E.scene.add(zweig); prop(zweig);
// kahle kleine Tanne (alle Nadeln geklaut)
const TANNE = V(0.1, 0, 4.25);
const tanne = (() => { const g = new THREE.Group(); g.position.copy(TANNE); E.scene.add(g); const bm = M({ color: 0x5a3e28, roughness: 0.9 }); g.add(cyl(0.025, 0.045, 1.5, bm, 0, 0.75, 0, 8));
  for (let tier = 0; tier < 6; tier++) { const y = 0.35 + tier * 0.2, L = 0.42 - tier * 0.06; for (let j = 0; j < 6; j++) { const a = j * Math.PI / 3 + tier * 0.5; const t = cyl(0.006, 0.009, L, bm, Math.cos(a) * L / 2, y, Math.sin(a) * L / 2, 5); t.rotation.set(0, -a, Math.PI / 2 - 0.25); t.rotation.order = 'YZX'; g.add(t); }
    if (tier % 2 === 0) for (let j = 0; j < 3; j++) { const n = new THREE.Mesh(new THREE.ConeGeometry(0.004, 0.05, 4), nadelM); const a = j * 2.1 + tier; n.position.set(Math.cos(a) * 0.15, y + 0.03, Math.sin(a) * 0.15); n.rotation.z = 0.5; g.add(n); } }
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 6), nadelM); top.position.y = 1.55; g.add(top); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.visible = false; return g; })();
// Walnuss mit Zahn drin
const walnuss = (() => { const g = new THREE.Group(); const geo = new THREE.SphereGeometry(0.03, 20, 16); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const f = 1 + 0.07 * Math.sin(x * 260) * Math.cos(z * 240) + 0.05 * Math.sin(y * 300); p.setXYZ(i, x * f, y * f * 1.1, z * f); } geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, M({ color: 0x9a7048, roughness: 0.8 })); m.castShadow = true; g.add(m); const naht = new THREE.Mesh(new THREE.TorusGeometry(0.031, 0.003, 6, 24), M({ color: 0x7a5434 })); naht.rotation.y = Math.PI / 2; naht.scale.y = 1.1; g.add(naht);
  const z = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.01, 4, 10), M({ color: 0xd9b23a, roughness: 0.3 })); z.position.set(0.008, 0.03, 0.012); z.rotation.z = 0.3; g.add(z); return g; })();
E.scene.add(walnuss); prop(walnuss);
// Holzschale mit Asche, Holzbecher mit Fichtennadel-Tee
function schale(col) { const g = new THREE.Group(); const pr = []; for (let i = 0; i <= 10; i++) { const k = i / 10; pr.push(new THREE.Vector2(0.03 + 0.07 * Math.sin(k * Math.PI / 2), k * 0.065)); } const m = new THREE.Mesh(new THREE.LatheGeometry(pr, 24), new THREE.MeshStandardMaterial({ color: 0x8a5a32, roughness: 0.7, side: THREE.DoubleSide })); m.castShadow = true; g.add(m);
  const f = sphere(0.088, M({ color: col, roughness: 1 }), 0, 0.03, 0, 16); f.scale.y = 0.35; g.add(f); return g; }
const ascheSchale = schale(0x6e6c6a); E.scene.add(ascheSchale); prop(ascheSchale);
const becher = (() => { const g = new THREE.Group(); const bm = new THREE.MeshStandardMaterial({ color: 0x7a4e2c, roughness: 0.7, side: THREE.DoubleSide }); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.1, 18, 1, true), bm); c.position.y = 0.05; c.castShadow = true; g.add(c); g.add(cyl(0.038, 0.038, 0.008, bm, 0, 0.004, 0, 18));
  const tee = new THREE.Mesh(new THREE.CircleGeometry(0.043, 18), M({ color: 0x8a9a3a, roughness: 0.15 })); tee.rotation.x = -Math.PI / 2; tee.position.y = 0.085; g.add(tee); for (let i = 0; i < 6; i++) { const n = new THREE.Mesh(new THREE.ConeGeometry(0.0025, 0.03, 4), nadelM); n.rotation.set(Math.PI / 2, 0, i * 1.1); n.position.set(Math.cos(i * 1.7) * 0.022, 0.087, Math.sin(i * 1.7) * 0.022); g.add(n); }
  const hk = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 6, 12, Math.PI), bm); hk.position.set(0.045, 0.05, 0); hk.rotation.z = -Math.PI / 2; g.add(hk); return g; })();
E.scene.add(becher); prop(becher);
// Spuck-Tropfen (3D), zwischen Michael und Günther
const spritzer = new THREE.Group(); for (let i = 0; i < 14; i++) { const d = sphere(0.012 + (i % 3) * 0.004, tropfM, 0, 0, 0, 8); spritzer.add(d); } E.scene.add(spritzer); prop(spritzer);
// alter Büro-Rucksack am Haken (rechte Hüttenwand) + Reise-Set auf dem Tisch
const RUCK = V(HU.HUETTE.x1 - 0.2, HU.FY + 1.05, -1.7);
const ruck = (() => { const g = new THREE.Group(); g.position.copy(RUCK); g.rotation.y = -Math.PI / 2; E.scene.add(g); const rm = M({ color: 0x4a5a3a, roughness: 0.85 }), rd = M({ color: 0x3a4a2e, roughness: 0.85 });
  g.add(box(0.36, 0.5, 0.2, rm, 0, 0, 0, 0.05)); g.add(box(0.3, 0.16, 0.06, rd, 0, -0.1, 0.12, 0.02)); const klappe = box(0.37, 0.18, 0.22, rd, 0, 0.2, 0.01, 0.04); g.add(klappe); g.add(box(0.05, 0.12, 0.01, M({ color: 0x2a2a2a }), 0, 0.12, 0.125));
  for (const sx of [-0.12, 0.12]) g.add(box(0.05, 0.55, 0.02, rd, sx, 0.0, -0.11)); const sch = M({ color: 0x8a8a8a, metalness: 0.7, roughness: 0.3 }); g.add(box(0.04, 0.02, 0.02, sch, 0, -0.06, 0.155));
  const etikett = box(0.11, 0.06, 0.005, M({ color: 0xf0ead8, roughness: 0.8 }), 0.1, -0.07, 0.153); g.add(etikett); g.add(cyl(0.012, 0.012, 0.14, M({ color: 0x6a4a30 }), 0, 0.3, -0.12, 6)).children.at(-1).rotation.x = Math.PI / 2;   // Holz-Haken
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })();
function zahnbuerste(col = 0x2a7ad8) { const g = new THREE.Group(); const hm = M({ color: col, roughness: 0.35 }); g.add(box(0.012, 0.16, 0.008, hm, 0, 0, 0, 0.004)); g.add(box(0.012, 0.03, 0.008, hm, 0, 0.09, 0.002, 0.003));
  const bm = M({ color: 0xf4f6f8, roughness: 0.6 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) g.add(box(0.0035, 0.005, 0.012, bm, (j - 0.5) * 0.005, 0.08 + i * 0.006, 0.011)); g.add(box(0.013, 0.02, 0.002, M({ color: 0x7ad0f0, roughness: 0.3 }), 0, -0.02, 0.0045)); return g; }
function tube() { const g = new THREE.Group(); const geo = new THREE.CylinderGeometry(0.018, 0.018, 0.12, 18); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); const k = (y + 0.06) / 0.12; p.setZ(i, p.getZ(i) * (1 - 0.85 * k)); p.setX(i, p.getX(i) * (1 + 0.25 * k)); } geo.computeVertexNormals();
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#f4f8f4'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#1f9a5a'; x.fillRect(0, 40, 128, 50); x.fillStyle = '#fff'; x.font = 'bold 26px Poppins'; x.textAlign = 'center'; x.fillText('MINZE', 64, 75); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: 0.4 })); m.rotation.z = Math.PI; m.castShadow = true; g.add(m); g.add(cyl(0.011, 0.011, 0.022, M({ color: 0x1f9a5a, roughness: 0.3 }), 0, -0.07, 0, 12)); g.add(box(0.044, 0.006, 0.004, M({ color: 0xe8ece8 }), 0, 0.061, 0)); return g; }
function seideDose() { const g = new THREE.Group(); g.add(box(0.045, 0.012, 0.035, M({ color: 0xe8f0f4, roughness: 0.3 }), 0, 0, 0, 0.006)); g.add(box(0.045, 0.004, 0.035, M({ color: 0x2a9ad8, roughness: 0.3 }), 0, 0.007, 0, 0.002)); return g; }
const SET = V(-1.4, HU.FY + 0.8, HU.HUETTE.z0 + 2.75 + 1.0 - 0.0);   // Tisch innen (−1,4 | FY+0,8 | HZ+1)
const reiseSet = (() => { const g = new THREE.Group(); g.position.set(-1.5, HU.FY + 0.8, -2.25); g.rotation.y = 0.25; E.scene.add(g); const tm = M({ color: 0x23365a, roughness: 0.75 });
  g.add(box(0.26, 0.03, 0.16, tm, 0, 0.015, 0, 0.012)); const dk = box(0.26, 0.012, 0.16, tm, 0, 0.006, -0.08, 0.008); const deckel = new THREE.Group(); deckel.position.set(0, 0.03, -0.08); deckel.add(dk); dk.position.set(0, 0.0, -0.08); deckel.rotation.x = -2.2; g.add(deckel);
  const zb = zahnbuerste(); zb.rotation.set(-Math.PI / 2, 0, Math.PI / 2); zb.position.set(-0.01, 0.04, -0.04); g.add(zb); const tb = tube(); tb.rotation.set(-Math.PI / 2, 0, Math.PI / 2 + 0.1); tb.position.set(0.0, 0.05, 0.02); g.add(tb); const sd = seideDose(); sd.position.set(0.09, 0.045, 0.045); g.add(sd);
  const folie = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.05, 0.17), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transmission: 0.9, thickness: 0.002, transparent: true, opacity: 0.35, clearcoat: 1 })); folie.position.y = 0.038; g.add(folie);
  const lab = box(0.08, 0.002, 0.04, M({ color: 0xf0ead8 }), -0.08, 0.064, 0.05); g.add(lab); g.userData = { folie }; g.visible = false; return g; })();
const zbH = zahnbuerste(); E.scene.add(zbH); prop(zbH);
const tubeH = tube(); E.scene.add(tubeH); prop(tubeH);
const schaumKopf = new THREE.Group(); for (let i = 0; i < 6; i++) schaumKopf.add(sphere(0.006, schaumM, (i % 3 - 1) * 0.005, 0.085 + Math.floor(i / 3) * 0.006, 0.016, 8)); zbH.add(schaumKopf); schaumKopf.visible = false;
const strangM = M({ color: 0xffffff, roughness: 0.4 });
const strang = new THREE.Mesh(new THREE.CylinderGeometry(0.0015, 0.0015, 1, 4), strangM); E.scene.add(strang); prop(strang);   // Zahnseide (zwischen zwei Punkten)
function seil(a, b) { strang.visible = true; const m = a.clone().add(b).multiplyScalar(0.5); strang.position.copy(m); strang.scale.set(1, a.distanceTo(b), 1); strang.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); }
// Brombeerkerne (fallen aus dem Mund) + Häufchen in der Hand
const kernM = M({ color: 0x4a1830, roughness: 0.45 });
const kerne = new THREE.Group(); for (let i = 0; i < 16; i++) { const k = sphere(0.009, kernM, 0, 0, 0, 8); k.scale.set(1, 0.8, 1.2); kerne.add(k); } E.scene.add(kerne); prop(kerne);
const kernHaufen = new THREE.Group(); for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.004 * Math.sqrt(i); const k = sphere(0.005, kernM, Math.cos(a) * r * 2.2, 0.004 + (i < 6 ? 0.004 : 0), Math.sin(a) * r * 2.2, 6); kernHaufen.add(k); } E.scene.add(kernHaufen); prop(kernHaufen);
// Vögel (pfeifen zurück) auf dem Hackklotz
function vogel(col) { const g = new THREE.Group(); const fm = M({ color: col, roughness: 0.8 }); const b = sphere(0.028, fm, 0, 0.028, 0, 14); b.scale.set(1, 0.9, 1.25); g.add(b); const hd = new THREE.Group(); hd.position.set(0, 0.058, 0.018); g.add(hd); hd.add(sphere(0.018, fm, 0, 0, 0, 12));
  const sn = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.016, 6), M({ color: 0xe8a030 })); sn.rotation.x = Math.PI / 2; sn.position.set(0, -0.002, 0.02); hd.add(sn); for (const sd of [-1, 1]) hd.add(sphere(0.004, M({ color: 0x0a0a0a, roughness: 0.1 }), sd * 0.01, 0.005, 0.013, 8));
  const sw = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.04, 4), fm); sw.rotation.x = -Math.PI / 2 - 0.4; sw.position.set(0, 0.035, -0.04); g.add(sw); g.add(sphere(0.02, M({ color: 0xf0e0c8, roughness: 0.8 }), 0, 0.022, 0.012, 10)); const fl = []; for (const sd of [-1, 1]) { const w = sphere(0.02, fm, sd * 0.024, 0.03, -0.004, 10); w.scale.set(0.3, 0.7, 1.1); g.add(w); fl.push(w); }
  g.userData = { hd, fl }; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.scale.setScalar(1.6); return g; }
const voegel = [vogel(0x5a8ac8), vogel(0xc8603a), vogel(0xe8c83a)]; const VOG = [[-2.92, 0.5, 1.95], [-2.76, 0.5, 2.1], [-2.62, 0.5, 1.92]]; voegel.forEach((v, i) => { E.scene.add(v); prop(v); });
// Handy (Rückblende) + Kommode mit Schublade (wie Folge 0/1)
const phone = (() => { const g = new THREE.Group(); const c = document.createElement('canvas'); c.width = 270; c.height = 560; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  g.add(box(0.075, 0.155, 0.01, M({ color: 0x1a1a22, roughness: 0.3, metalness: 0.4 }), 0, 0, 0, 0.008)); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.142), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); scr.position.z = 0.0056; g.add(scr);
  const glow = new THREE.PointLight(0xb8d0ff, 0, 1.4, 2); glow.position.set(0, 0, 0.12); g.add(glow); g.userData = { c, x: c.getContext('2d'), t, glow }; return g; })();
E.scene.add(phone); prop(phone);
function phoneScreen(mode) { const x = phone.userData.x; if (phone.userData.mode === mode) return; phone.userData.mode = mode;
  if (mode === 'dating') { x.fillStyle = '#120d16'; x.fillRect(0, 0, 270, 560); x.fillStyle = '#fff'; x.font = 'bold 26px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('09:41', 135, 40);
    const g = x.createLinearGradient(60, 160, 210, 330); g.addColorStop(0, '#ff8a3d'); g.addColorStop(1, '#ff2d6f'); x.fillStyle = g; x.beginPath(); x.roundRect(60, 165, 150, 150, 36); x.fill();
    x.fillStyle = '#ffd23d'; for (const [fx, fh] of [[105, 46], [135, 62], [165, 46]]) { x.beginPath(); x.moveTo(fx - 14, 236); x.quadraticCurveTo(fx - 16, 236 - fh * 0.6, fx, 236 - fh); x.quadraticCurveTo(fx + 16, 236 - fh * 0.6, fx + 14, 236); x.fill(); }
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(135, 292); x.bezierCurveTo(85, 258, 92, 214, 118, 214); x.bezierCurveTo(128, 214, 133, 221, 135, 228); x.bezierCurveTo(137, 221, 142, 214, 152, 214); x.bezierCurveTo(178, 214, 185, 258, 135, 292); x.fill();
    x.font = 'bold 30px Poppins'; x.fillText('Flammy', 135, 360); x.fillStyle = '#ff5a7a'; x.beginPath(); x.roundRect(40, 400, 190, 70, 20); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 24px Poppins'; x.fillText('1 neues Match 🔥', 135, 435); }
  else { const g = x.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#ff6a8a'); g.addColorStop(1, '#7a3ad0'); x.fillStyle = g; x.fillRect(0, 0, 270, 560); x.font = '120px "Noto Color Emoji"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('💚', 135, 250); x.fillStyle = '#fff'; x.font = 'bold 34px Poppins'; x.fillText('1 Nachricht', 135, 380); }
  phone.userData.t.needsUpdate = true; }
phoneScreen('nachricht');
if (0) { const x = phone.userData.x; const g = x.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#ff6a8a'); g.addColorStop(1, '#7a3ad0'); x.fillStyle = g; x.fillRect(0, 0, 270, 560); x.font = '120px "Noto Color Emoji"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('💚', 135, 250); x.fillStyle = '#fff'; x.font = 'bold 34px Poppins'; x.fillText('1 Nachricht', 135, 380); phone.userData.t.needsUpdate = true; }
const KOM = V(-0.7, HU.FY, -5.82); const schub = new THREE.Group();
{ const km = M({ color: 0x6a4a2e, roughness: 0.8 }); const g = new THREE.Group(); g.position.copy(KOM); E.scene.add(g); g.add(box(0.9, 0.78, 0.45, km, 0, 0.39, 0)); g.add(box(0.94, 0.04, 0.48, M({ color: 0x5a3c22 }), 0, 0.8, 0));
  g.add(box(0.84, 0.3, 0.02, M({ color: 0x5a3c22 }), 0, 0.2, 0.226)); g.add(sphere(0.022, M({ color: 0x2a2a2a, metalness: 0.6 }), 0, 0.2, 0.245, 10));
  schub.position.set(0, 0.58, 0); g.add(schub); schub.add(box(0.84, 0.3, 0.02, M({ color: 0x5a3c22 }), 0, 0, 0.226), sphere(0.022, M({ color: 0x2a2a2a, metalness: 0.6 }), 0, 0, 0.245, 10)); schub.add(box(0.8, 0.02, 0.42, km, 0, -0.13, 0.02)); for (const sx of [-0.4, 0.4]) schub.add(box(0.02, 0.24, 0.42, km, sx, -0.02, 0.02)); schub.add(box(0.8, 0.24, 0.02, km, 0, -0.02, -0.19));
  g.add(cyl(0.06, 0.05, 0.12, M({ color: 0xc8b890, roughness: 0.6 }), 0.3, 0.86, -0.05, 12)); g.add(sphere(0.05, M({ color: 0xe8e0c8 }), -0.25, 0.85, 0, 10)); }
{ const kr = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 8, 18), M({ color: 0x8a1e24, roughness: 0.5 })); kr.rotation.x = Math.PI / 2; kr.scale.z = 0.4; kr.position.set(0.24, -0.112, -0.05); schub.add(kr);
  for (let i = 0; i < 3; i++) { const vk = box(0.085, 0.002, 0.05, M({ color: 0xb8b2a6 }), 0.25, -0.118 + i * 0.002, 0.1); vk.rotation.y = i * 0.2; schub.add(vk); }
  const st2 = cyl(0.006, 0.006, 0.14, M({ color: 0x2a3a8a, roughness: 0.4 }), -0.25, -0.112, 0.08, 8); st2.rotation.set(Math.PI / 2, 0, 0.4); schub.add(st2); for (let i = 0; i < 2; i++) schub.add(box(0.03, 0.004, 0.012, M({ color: 0xb8a878, metalness: 0.7, roughness: 0.3 }), -0.2 + i * 0.03, -0.116, -0.1)); }
const schubLicht = new THREE.PointLight(0xb8d0ff, 0, 1.5, 2); schubLicht.position.set(0, 0.1, 0.1); schub.add(schubLicht);
function setSchub(open, shake = 0, t = 0) { schub.position.z = open * 0.34; schub.position.x = shake ? Math.sin(t * 90) * 0.006 * shake : 0; schub.rotation.z = shake ? Math.sin(t * 70) * 0.012 * shake : 0; }

const HUHN0 = HU.huehner.map(h => [h.position.clone(), h.rotation.y]);
onHide.push(() => { HU.root.visible = true; setSchub(0); schubLicht.intensity = 0; HU.ziege.position.set(7.0, 0, 4.6); HU.ziege.rotation.set(0, -2.4, 0); HU.ziege.userData.head.rotation.set(0.15, 0, 0);
  HU.huehner.forEach((h, i) => { h.position.copy(HUHN0[i][0]); h.rotation.set(0, HUHN0[i][1], 0); h.scale.setScalar(1); h.userData.head.rotation.set(0, 0, 0); });
  MU.setZahnFarbe('gelb'); MU.setZahnLuecke(true); MU.setStink(1); nadeln.visible = false; asche.visible = false; schaum.visible = false; guSchaum.visible = false; guNass.visible = false; mi.rotation.x = 0; MU.head.rotation.set(0, 0, 0);
  tanne.visible = false; ruck.visible = true; ruck.rotation.z = 0; HU.axt.visible = true; reiseSet.visible = false; schaumKopf.visible = false; phone.userData.glow.intensity = 0;
  gu.userData.setPose('sitz'); gu.userData.head.rotation.set(0, 0, 0); gu.userData.arme.forEach((a, i) => a.rotation.set(-0.7, 0, (i ? 1 : -1) * 0.15)); });

// ---------- Hilfsfunktionen ----------
const mund = (d, x = 0, y = 0, z = 0) => wpos(d.userData.head, [MP0[0] + x, MP0[1] + y, MP0[2] + z]);
// Kamera frontal auf ein Gesicht (aus der Blickrichtung der Figur)
function faceCam(d, k, o = {}) { const ty = o.ty ?? 0.1, d0 = o.d0 ?? 1.9, d1 = o.d1 ?? 1.55, sx = o.sx ?? 0.25, dy = o.dy ?? 0.04; const tg = head(d, ty); const a = d.rotation.y + (o.ang ?? 0);
  const at = (dist) => V(tg.x + Math.sin(a) * dist + Math.cos(a) * sx, tg.y + dy, tg.z + Math.cos(a) * dist - Math.sin(a) * sx);
  const p = at(d0).lerp(at(d1), ease(k)); return { pos: p, target: tg.clone().add(V(0, o.tdy ?? -0.06, 0)), fov: o.fov ?? 34, shadow: 3 }; }
// Nah auf den Mund (Zähne)
function mundCam(d, k, o = {}) { const tg = mund(d, 0, 0.005, -0.01); const a = d.rotation.y + (o.ang ?? 0); const sx = o.sx ?? 0.04; const at = (dist) => V(tg.x + Math.sin(a) * dist + Math.cos(a) * sx, tg.y + (o.dy ?? -0.012), tg.z + Math.cos(a) * dist - Math.sin(a) * sx);
  return { pos: at(o.d0 ?? 0.55).lerp(at(o.d1 ?? 0.45), ease(k)), target: tg, fov: o.fov ?? 30, shadow: 2 }; }
const grinsen = (d, open = 1) => { d.userData.setFace('grin'); d.userData.setMouthOpen(open); };
// rechte Hand (arms[1]) an den Mund – Werkzeug wird frei an den Mund gesetzt
function handAnMund(d, w = 0) { const U = d.userData; U.arms[1].rotation.set(-1.6 + w * 0.06, 0, -0.5); U.elbows[1].rotation.set(-1.8, 0.25, 0); d.updateMatrixWorld(true); }
function bothHandsMund(d) { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-1.55, 0, (i ? -1 : 1) * 0.45); U.elbows[i].rotation.set(-1.75, (i ? 1 : -1) * 0.2, 0); }); d.updateMatrixWorld(true); }
function handVor(d) { const U = d.userData; U.arms[0].rotation.set(-1.15, 0, 0.25); U.elbows[0].rotation.set(-0.5, -0.3, 0); d.updateMatrixWorld(true); return wpos(U.hands[0], [0, -0.1, 0.05]); }
// Bürsten: Werkzeug quer am Mund hin und her
function buerste(d, obj, t, f = 14, o = {}) { handAnMund(d, Math.sin(t * f)); const p = mund(d, 0.05 + Math.sin(t * f) * 0.025, o.dy ?? -0.002, 0.035); obj.visible = true; obj.position.copy(p); obj.rotation.set(0, d.rotation.y, Math.PI / 2 + 0.1 + Math.sin(t * f) * 0.08); return p; }
function funkeln(x, p, t, n = 7, r = 120) { if (!p) return; x.save(); for (let i = 0; i < n; i++) { const f = (t * 0.9 + i / n) % 1; const a = i * 2.4 + t * 0.4; const rr2 = r * (0.5 + 0.5 * ((i * 37) % 10) / 10) * s; const X = p[0] + Math.cos(a) * rr2, Y = p[1] + Math.sin(a) * rr2 * 0.9 - f * 30 * s; const sz = Math.sin(f * Math.PI) * 22 * s;
    x.globalAlpha = Math.sin(f * Math.PI); x.fillStyle = '#fff6d8'; x.beginPath(); x.moveTo(X, Y - sz); x.quadraticCurveTo(X, Y, X + sz, Y); x.quadraticCurveTo(X, Y, X, Y + sz); x.quadraticCurveTo(X, Y, X - sz, Y); x.quadraticCurveTo(X, Y, X, Y - sz); x.fill(); } x.restore(); }
function noten(x, p, t, dir = 1, n = 4, col = '#fff') { if (!p) return; x.save(); x.font = `bold ${60 * s}px Poppins, "Noto Color Emoji"`; x.textAlign = 'center'; for (let i = 0; i < n; i++) { const f = (t * 0.8 + i / n) % 1; x.globalAlpha = Math.sin(f * Math.PI); x.fillStyle = col; x.lineWidth = 6 * s; x.strokeStyle = 'rgba(0,0,0,0.5)';
    const X = p[0] + dir * f * 260 * s + Math.sin(f * 9 + i) * 20 * s, Y = p[1] - f * 220 * s; const ch = i % 2 ? '♪' : '♫'; x.strokeText(ch, X, Y); x.fillText(ch, X, Y); } x.restore(); }
function wind(x, p, t, dir = 1) { if (!p) return; x.save(); x.strokeStyle = 'rgba(170,240,255,0.9)'; x.lineCap = 'round'; for (let i = 0; i < 5; i++) { const f = (t * 1.6 + i / 5) % 1; x.globalAlpha = Math.sin(f * Math.PI); x.lineWidth = (10 - i) * s; const X = p[0] + dir * (40 + f * 420) * s, Y = p[1] + (i - 2) * 34 * s; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + dir * 60 * s, Y - 18 * s, X + dir * 130 * s, Y + 4 * s); x.stroke(); } x.restore(); }
function blasen(x, p, t) { if (!p) return; x.save(); x.strokeStyle = 'rgba(220,240,200,0.95)'; for (let i = 0; i < 8; i++) { const f = (t * 1.8 + i / 8) % 1; x.globalAlpha = 1 - f; x.lineWidth = 4 * s; x.beginPath(); x.arc(p[0] + Math.sin(i * 2.1 + t * 3) * 50 * s, p[1] - f * 160 * s, (8 + (i % 3) * 6) * s, 0, 7); x.stroke(); } x.restore(); }
const GEH = [5.0, 0, 5.4], GEH_RY = Math.PI / 2 - 0.75;   // Michael im Gehege, Blick zur Ziege
const GD = [Math.sin(GEH_RY), Math.cos(GEH_RY)], GP = [GD[1], -GD[0]];   // Blickrichtung, seitlich
const ZIEGE_VOR = [GEH[0] + GD[0] * 1.3, 0, GEH[2] + GD[1] * 1.3], ZIEGE_RY = GEH_RY + Math.PI;
const GMID = [GEH[0] + GD[0] * 0.65, GEH[2] + GD[1] * 0.65];
// Kamera hinter der Ziege (seitlich versetzt) auf Michael: Michael fast frontal, Ziege im Vordergrund
const gehCam = (k, dist = 3.6, h = 1.45, th = 1.0, fov = 44, side = 1.0) => { const p = [GEH[0] + GD[0] * dist + GP[0] * side, GEH[2] + GD[1] * dist + GP[1] * side], tg = [GEH[0] + GD[0] * 0.6, GEH[2] + GD[1] * 0.6]; return cam([p[0], h, p[1]], [p[0] - GD[0] * 0.3, h, p[1] - GD[1] * 0.3], [tg[0], th, tg[1]], [tg[0], th + 0.03, tg[1]], k, fov, 5); };
const VNP = [-0.6, 0, 4.4];
const SITZ = [-3.95, 0, 4.0], SITZ_RY = -0.3; const hocker = stump(0.24, 0.42, SITZ[0], 0, SITZ[2] - 0.08); E.scene.add(hocker);
function ziegeAt(p, ry, hx = 0, hy = 0) { const z = HU.ziege; z.position.set(...p); z.rotation.set(0, ry, 0); z.userData.head.rotation.set(0.15 + hx, hy, 0); return z; }

// ---------- Schnappschüsse ----------
const snap = (setup, c, mode) => { hideAll(); setup(); const m = E.setMode('day', mode); E.render(c, m); const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').drawImage(E.renderer.domElement, 0, 0); return cv; };
const SNAP_STEFFI = snap(() => { place(st, [-6.5, 0, 7.2], 0.3); st.userData.laecheln(0.6); }, { pos: V(-6.3, 1.62, 8.6), target: V(-6.45, 1.56, 7.2), fov: 34, shadow: 3 }, TAG);
const VNC = (() => { place(mi, VNP, 0.06); const tg = mund(mi, 0, 0.03, 0); return { pos: V(tg.x + 0.06, tg.y + 0.06, tg.z + 0.78), target: V(tg.x, tg.y - 0.0, tg.z), fov: 34, shadow: 3 }; })();
const SNAP_VORHER = snap(() => { place(mi, VNP, 0.06, {}, 'grin', 0); grinsen(mi, 1); MU.setZahnFarbe('gelb'); mi.userData.update(1.3); }, VNC, TAG);
const SNAP_NACHHER = snap(() => { place(mi, VNP, 0.06, {}, 'grin', 0); grinsen(mi, 1); MU.setZahnFarbe('weiss'); mi.userData.update(1.3); }, VNC, TAG);
function photo(x, img, X, Y, w, h, r = 20) { x.save(); x.beginPath(); x.roundRect(X, Y, w, h, r); x.clip(); const sw = img.width * 0.62, sh = sw * h / w; x.drawImage(img, (img.width - sw) / 2, img.height * 0.1, sw, sh, X, Y, w, h); x.restore(); }
function phoneMatch(x, k, mk) { if (k <= 0) return; const a = ease(Math.min(1, k / 0.25)); x.save(); x.scale(s, s); x.globalAlpha = a; x.translate(540, 800 + (1 - a) * 60); x.scale(0.92 + 0.08 * a, 0.92 + 0.08 * a);
  const PW = 600, PH = 1060; x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = 40; x.fillStyle = '#16161c'; x.beginPath(); x.roundRect(-PW / 2, -PH / 2, PW, PH, 70); x.fill(); x.shadowColor = 'transparent';
  x.save(); x.beginPath(); x.roundRect(-PW / 2 + 18, -PH / 2 + 18, PW - 36, PH - 36, 56); x.clip(); const X0 = -PW / 2 + 18, Y0 = -PH / 2 + 18, SW = PW - 36, SH2 = PH - 36;
  const T = (t, X, Y, px, col = '#fff', al = 'center', w = 'bold') => HUD.txt(x, t, X, Y, { px, col, align: al, w });
  const g = x.createLinearGradient(0, Y0, 0, Y0 + SH2); g.addColorStop(0, '#ff6a8a'); g.addColorStop(1, '#7a3ad0'); x.fillStyle = g; x.fillRect(X0, Y0, SW, SH2);
  T('09:41', X0 + 60, Y0 + 52, 28, '#fff', 'left'); T('🔋 3 %', X0 + SW - 40, Y0 + 52, 26, '#fff', 'right');
  x.save(); x.globalAlpha *= Math.min(1, mk * 3); T("It's a Match!", 0, -390, 64, '#fff'); x.restore(); const sc2 = 0.6 + 0.4 * ease(Math.min(1, mk * 2)); x.save(); x.scale(sc2, sc2); photo(x, SNAP_STEFFI, -210, -330, 420, 520, 30); x.restore(); T('Steffi, 38', 0, 260, 54); T('mag: Wald, Federn, Sterne 🌲🪶✨', 0, 314, 28, '#ffe8f0', 'center', '600');
  x.restore(); x.restore(); }
function handsPhone(d) { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-0.75, 0, (i ? -1 : 1) * 0.22); U.elbows[i].rotation.set(-1.25, 0, (i ? 1 : -1) * 0.35); }); d.updateMatrixWorld(true); const a = wpos(U.hands[0], [0, -0.05, 0]), b = wpos(U.hands[1], [0, -0.05, 0]); const m = a.clone().add(b).multiplyScalar(0.5); phone.visible = true; phone.position.copy(m).add(V(0, 0.02, 0)); phone.lookAt(head(d, 0.05)); return m; }

const SH = [];
// 0 Das ist Michael. – Gehege, Michael kommt zur Ziege (Totale)
SH[0] = [(k, t) => { hideAll(); const d = place(mi, GEH, GEH_RY, {}, 'smug', t); ziegeAt(ZIEGE_VOR, ZIEGE_RY);
  return { c: gehCam(k, 3.7, 1.5, 1.0, 44, 1.0), mode: TAG, draw: x => bigLabel(x, '🧔 MICHAEL', [540, 330], since(t, 0.15, 0.25)) }; }];
// 1 Michael lächelt gerade seine Ziege an. – breites Grinsen (gelbe Zähne), Ziege schaut
SH[1] = [(k, t) => { hideAll(); const d = place(mi, GEH, GEH_RY, {}, 'grin', t); grinsen(d, clamp(k * 3) * 0.9); ziegeAt(ZIEGE_VOR, ZIEGE_RY);
    return { c: faceCam(d, k, { d0: 1.35, d1: 1.15, sx: 0.12, ty: 0.03, tdy: -0.06, fov: 34 }), mode: TAG, draw: x => bigLabel(x, '😁 LÄCHELN', [540, 330], since(t, Ws(1, 'lächelt') - 0.1, 0.2)) }; },
  (k, t) => { hideAll(); const d = place(mi, GEH, GEH_RY, {}, 'grin', t); grinsen(d, 0.9); const z = ziegeAt(ZIEGE_VOR, ZIEGE_RY, -0.1 - 0.15 * ease(k), 0); const zp = wpos(z.userData.head);
    return { c: cam([zp.x + GP[0] * 1.05 - GD[0] * 0.25, zp.y + 0.12, zp.z + GP[1] * 1.05 - GD[1] * 0.25], [zp.x + GP[0] * 0.95 - GD[0] * 0.22, zp.y + 0.1, zp.z + GP[1] * 0.95 - GD[1] * 0.22], [zp.x, zp.y, zp.z], [zp.x, zp.y + 0.02, zp.z], k, 40, 3), mode: TAG, draw: x => bigLabel(x, '🐐 😳', [540, 330], since(t, S(1) + 1.1, 0.2), '#fff') }; }];
// 2 Die Ziege rennt weg.
SH[2] = [(k, t) => { hideAll(); const d = place(mi, GEH, GEH_RY, {}, 'grin', t); grinsen(d, 0.7); const u = ease(clamp(k * 0.95)); const turn = clamp(k * 4);
  const z = ziegeAt([ZIEGE_VOR[0] - GP[0] * u * 1.0, Math.abs(Math.sin(t * 16)) * 0.09 * (k > 0.1 ? 1 : 0), ZIEGE_VOR[2] - GP[1] * u * 1.0], ZIEGE_RY + turn * Math.PI / 2, 0.3, 0);
  return { c: gehCam(k, 4.3, 1.55, 0.9, 46, 1.3), mode: TAG, draw: x => { bigLabel(x, '🐐💨 WEG!', [540, 330], since(t, Ws(2, 'rennt') - 0.1, 0.2), '#ff6a6a'); } }; }];
// 3 Rückblende (Nils 30.12.): „Und das war Michael vor zwei Tagen“ = Michael selbst (Tag 0, Hütte, Nacht); „als … sein Handy geklingelt hat“ = Schublade halb offen von oben, Handy leuchtet mit Dating-App-Symbol
const T_ALS = Ws(3, 'als') - 0.06;
SH[3] = [(k, t) => { hideAll(); HU.setInnen(true);
  if (t < T_ALS) { const u = clamp((t - S(3) + 0.04) / (T_ALS - S(3) + 0.04)); const d = place(miW, [-0.35, HU.FY, -4.2], 0.25, {}, 'neutral', t); d.userData.setStink(1.4); d.userData.head.rotation.set(0, Math.sin(t * 1.5) * 0.08, 0);
    return { c: faceCam(d, u, { d0: 2.5, d1: 2.2, sx: 0.25, ty: 0.0, tdy: -0.16, fov: 40 }), mode: NACHT_IN, draw: x => { HUD.badge(x, s, '⏪ VOR 2 TAGEN', 1, HUD.COL.lila); bigLabel(x, '🧔 MICHAEL · TAG 0', [540, 330], since(t, Ws(3, 'michael') - 0.15, 0.2), '#ffd43b'); } }; }
  const u = clamp((t - T_ALS) / (S(4) - 0.04 - T_ALS)); setSchub(0.75, 0.6, t); schubLicht.intensity = 0.2 + 0.1 * Math.sin(t * 20); schub.parent.updateMatrixWorld(true);
  phoneScreen('dating'); phone.visible = true; phone.position.copy(wpos(schub, [0.02 + Math.sin(t * 70) * 0.003, -0.112, 0.08])); phone.rotation.set(-Math.PI / 2, 0, 0.25 + Math.sin(t * 60) * 0.02); phone.userData.glow.intensity = 0.2;
  const pc = wpos(schub, [0.02, -0.11, 0.08]);
  return { c: cam([pc.x + 0.05, pc.y + 1.05, pc.z + 0.2], [pc.x + 0.03, pc.y + 0.8, pc.z + 0.15], [pc.x - 0.02, pc.y, pc.z - 0.03], [pc.x - 0.01, pc.y, pc.z - 0.02], u, 44, 2), mode: NACHT_IN,
    draw: x => { HUD.badge(x, s, '⏪ VOR 2 TAGEN', 1, HUD.COL.lila); bigLabel(x, '📳 BRRRR', [540, 330], since(t, T_ALS + 0.1, 0.15), '#fff'); HUD.arrowLabel(x, s, 'DATING-APP 🔥', proj(pc), [760, 1560], since(t, Ws(3, 'handy') - 0.2, 0.25)); } }; }];
// 4 Ein Match mit Steffi.
SH[4] = [(k, t) => { hideAll(); HU.setInnen(true); phoneScreen('dating'); const d = place(miW, [0.2, HU.FY, -3.8], -0.25, {}, 'shock', t); handsPhone(d); phone.userData.glow.intensity = 0.9;
  return { c: faceCam(d, k, { d0: 2.3, d1: 2.15, sx: 0.3, ty: 0.0, tdy: -0.15, fov: 40 }), mode: NACHT_IN, draw: x => { dim(0.4)(x); phoneMatch(x, since(t, S(4) - 0.05, 0.25), since(t, Ws(4, 'steffi') - 0.35, 0.6)); HUD.badge(x, s, '⏪ VOR 2 TAGEN', 1, HUD.COL.lila); } }; }];
// 5 Das Problem:
SH[5] = [(k, t) => { hideAll(); HU.setStrahlen(false); place(mi, [0, 0, 5.2], 0, {}, 'sad', t);
  return { c: cam([0.3, 1.5, 8.2], [0.9, 3.6, 10.6], [0, 1.1, 5.2], [0, 0.9, 4.8], k, 44, 10), mode: ABEND, draw: x => bigLabel(x, '⚠️ DAS PROBLEM', [540, 330], since(t, S(5), 0.2), '#ff6a6a') }; }];
// 6 seit fünf Jahren keinen Menschen / Date in zwölf Tagen
SH[6] = [(k, t) => { hideAll(); const d = place(mi, [0, 0, 5.2], 0.2, {}, 'angst', t); return { c: faceCam(d, k, { d0: 2.2, d1: 1.8, sx: -0.25, ty: 0.05, tdy: -0.12, fov: 38 }), mode: ABEND, draw: x => bigLabel(x, '👥 5 JAHRE KEIN MENSCH', [540, 330], since(t, Ws(6, 'menschen') - 0.4, 0.2), '#ffd43b') }; },
  (k, t) => { hideAll(); HU.setStrahlen(false); const d = place(mi, [0, 0, 5.2], 0.2, {}, 'shock', t); d.userData.arms.forEach((a, i) => a.rotation.set(-0.3, 0, (i ? -1 : 1) * 0.5)); d.updateMatrixWorld(true);
    return { c: cam([1.3, 1.4, 8.0], [1.0, 1.4, 7.4], [0, 1.2, 5.2], [0, 1.25, 5.2], k, 42, 6), mode: ABEND, draw: x => bigLabel(x, '📅 DATE IN 12 TAGEN', [540, 330], since(t, Ws(6, 'zwölf') - 0.2, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 58) }; }];
// 7–8 Und jetzt das, was knapp verloren hat: Zähne. – Kommentar-Karte, Badge TAG 2
const KOMM = t => x => { HUD.badge(x, s, 'TAG 2', since(t, S(7), 0.2), HUD.COL.gruen); HUD.comment(x, s, W, H, 'pilz_paule', 'ZÄHNE!! ein stock ist keine zahnbürste michael 😭🪵', since(t, S(7) + 0.05, 0.35), { likes: '3.977', tag: '· Folge 0', y: 300 }); };
SH[7] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'neutral', t); return { c: faceCam(d, k, { d0: 2.1, d1: 1.9, sx: 0.25, ty: 0.0, tdy: 0.05, fov: 38 }), mode: TAG, draw: KOMM(t) }; }];
SH[8] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'grin', t); grinsen(d, 0.9); return { c: faceCam(d, k, { d0: 1.6, d1: 1.45, sx: 0.2, ty: 0.0, tdy: 0.0, fov: 36 }), mode: TAG, draw: x => { KOMM(t)(x); bigLabel(x, '🦷 ZÄHNE', [540, 1150], since(t, S(8) - 0.05, 0.15), '#ff6a6a', 'rgba(14,16,24,0.85)', 70); } }; }];
// 9 Seit fünf Jahren putzt er mit einem Stock.
SH[9] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'grin', t); grinsen(d, 0.75); const p = buerste(d, stock, t, 13, { dy: 0.0 }); stock.rotation.set(0, d.rotation.y, Math.PI / 2 + Math.sin(t * 13) * 0.12);
  return { c: faceCam(d, k, { d0: 1.6, d1: 1.35, sx: 0.25, ty: 0.02, tdy: -0.07, fov: 36 }), mode: TAG, draw: x => HUD.arrowLabel(x, s, 'ZAHNBÜRSTE?? 🪵', proj(p), [300, 560], since(t, Ws(9, 'stock') - 0.15, 0.25)) }; }];
// 10 So gelb wie Honig. – Zahn-Nahaufnahme
SH[10] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'grin', t); grinsen(d, 1); return { c: mundCam(d, k, { d0: 0.6, d1: 0.5 }), mode: TAG, draw: x => bigLabel(x, '🍯 HONIGGELB', [540, 330], since(t, Ws(10, 'honig') - 0.25, 0.2), '#ffd43b') }; }];
// 11 Vorne fehlt einer, verloren an einer Walnuss. – Lücke, dann Walnuss mit Zahn in der Hand
SH[11] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'grin', t); grinsen(d, 1); const gp = wpos(MU.zahnLuecke);
    return { c: mundCam(d, k, { d0: 0.5, d1: 0.42, sx: 0.02 }), mode: TAG, draw: x => HUD.arrowLabel(x, s, 'LÜCKE', proj(gp), [760, 560], since(t, Ws(11, 'fehlt') - 0.15, 0.25)) }; },
  (k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'sad', t); const hp = handVor(d); walnuss.visible = true; walnuss.position.copy(hp).add(V(0, 0.035, 0)); walnuss.rotation.set(0.2, t * 0.6, 0); walnuss.scale.setScalar(1.25);
    return { c: cam([hp.x + 0.42, hp.y + 0.28, hp.z + 0.42], [hp.x + 0.34, hp.y + 0.24, hp.z + 0.34], [hp.x, hp.y + 0.03, hp.z], [hp.x, hp.y + 0.03, hp.z], k, 40, 2), mode: TAG, draw: x => bigLabel(x, '🌰 TATORT: WALNUSS', [540, 330], since(t, Ws(11, 'walnuss') - 0.3, 0.2), '#ff6a6a') }; }];
// 12 Erster Plan: – Michael mit der Zweig-Bürste an der Tanne
SH[12] = [(k, t) => { hideAll(); tanne.visible = true; const d = place(mi, VNP, 0.35, {}, 'smug', t); const U = d.userData; U.arms[1].rotation.set(-1.3, 0, -0.35); U.elbows[1].rotation.set(-1.0, 0, 0); d.updateMatrixWorld(true); const hp = wpos(U.hands[1], [0, -0.1, 0]); zweig.visible = true; zweig.position.copy(hp); zweig.rotation.set(0.2, 0, -0.15);
  return { c: cam([0.25, 1.4, 7.2], [0.15, 1.4, 6.9], [-0.28, 1.12, 4.35], [-0.28, 1.17, 4.35], k, 44, 5), mode: TAG, draw: x => bigLabel(x, '🌲 NATUR-PLAN 1', [540, 330], since(t, S(12), 0.2), '#ffd43b') }; }];
// 13 Zahnbürste aus Zweig und Tannennadeln – Nah an der Bürste
SH[13] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'grin', t); const U = d.userData; U.arms[1].rotation.set(-1.45, 0, -0.4); U.elbows[1].rotation.set(-1.3, 0.2, 0); d.updateMatrixWorld(true); const bp = mund(d, 0.17, -0.2, 0.15); zweig.visible = true; zweig.position.copy(bp); zweig.rotation.set(0.2, 0.0, 0.55 + Math.sin(t * 2) * 0.05); const np = wpos(zweig, [0, 0.11, 0]);
  return { c: faceCam(d, k, { d0: 1.25, d1: 1.1, sx: 0.18, ty: 0.0, tdy: -0.1, fov: 36 }), mode: TAG, draw: x => { HUD.arrowLabel(x, s, 'ZWEIG 🪵', proj(wpos(zweig, [0, 0.04, 0])), [300, 560], since(t, Ws(13, 'zweig') - 0.15, 0.25)); HUD.arrowLabel(x, s, 'TANNENNADELN 🌲', proj(np), [760, 560], since(t, Ws(13, 'tannennadeln') - 0.15, 0.25)); } }; }];
// 14 Nach drei Sekunden: mehr Nadeln im Mund als die Tanne
SH[14] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'angst', t); grinsen(d, 0.8); d.userData.setFace('angst'); d.userData.setMouthOpen(0.8); const p = buerste(d, zweig, t, 20); zweig.rotation.set(0, d.rotation.y, -Math.PI / 2 + Math.sin(t * 20) * 0.1); nadeln.visible = k > 0.45; nadeln.children.forEach((n, i) => n.visible = i < Math.floor(clamp((k - 0.45) / 0.5) * 26));
    return { c: faceCam(d, k, { d0: 1.25, d1: 1.1, sx: 0.12, ty: 0.02, tdy: -0.07, fov: 34 }), mode: TAG, draw: x => bigLabel(x, '⏱️ 3 SEKUNDEN', [540, 330], since(t, Ws(14, 'drei') - 0.15, 0.2)) }; },
  (k, t) => { hideAll(); tanne.visible = true; const d = place(mi, VNP, 0.35, {}, 'shock', t); nadeln.visible = true; nadeln.children.forEach(n => n.visible = true);
    return { c: cam([0.2, 1.4, 6.6], [0.15, 1.38, 6.4], [-0.25, 1.2, 4.35], [-0.25, 1.2, 4.35], k, 44, 4), mode: TAG, draw: x => { HUD.arrowLabel(x, s, 'KAHL 🥲', proj(V(TANNE.x, 1.2, TANNE.z)), [760, 560], since(t, Ws(14, 'tanne') - 0.3, 0.25)); HUD.arrowLabel(x, s, '26 NADELN', proj(mund(d, 0, 0, 0.03)), [300, 560], since(t, Ws(14, 'tanne') - 0.1, 0.25)); } }; }];
// 15 Zweiter Plan: – Feuerstelle, Asche in die Schale
SH[15] = [(k, t) => { hideAll(); const d = place(mi, [-4.05, 0, 4.05], 0.35, {}, 'smug', t); d.rotation.x = 0.25 * ease(clamp(k * 2)); const U = d.userData; U.arms[1].rotation.set(-1.0, 0, -0.2); U.elbows[1].rotation.set(-0.6, 0, 0); d.updateMatrixWorld(true); const hp = wpos(U.hands[1], [0, -0.1, 0.04]); ascheSchale.visible = true; ascheSchale.position.copy(hp); ascheSchale.rotation.set(0, 0, 0);
  return { c: cam([-3.0, 1.45, 7.4], [-3.1, 1.42, 7.1], [-4.3, 0.85, 4.4], [-4.3, 0.85, 4.4], k, 44, 5), mode: TAG, draw: x => bigLabel(x, '🔥 NATUR-PLAN 2', [540, 330], since(t, S(15), 0.2), '#ffd43b') }; }];
// 16 Zahnpasta aus Asche. – Schale nah, Zweig rein
SH[16] = [(k, t) => { hideAll(); const d = place(mi, SITZ, SITZ_RY, { sit: true, seatH: 0.46 }, 'smug', t); const hp = handVor(d); ascheSchale.visible = true; ascheSchale.position.copy(hp).add(V(0, 0.0, 0)); stock.visible = true; stock.position.copy(hp).add(V(0.02, 0.09, 0)); stock.rotation.set(0.2, 0, 0.3 + Math.sin(t * 8) * 0.15);
  return { c: cam([hp.x + 0.45, hp.y + 0.4, hp.z + 0.5], [hp.x + 0.38, hp.y + 0.35, hp.z + 0.42], [hp.x, hp.y + 0.03, hp.z], [hp.x, hp.y + 0.03, hp.z], k, 40, 2), mode: TAG, draw: x => bigLabel(x, '⚱️ ASCHE-PASTE', [540, 330], since(t, Ws(16, 'asche') - 0.3, 0.2), '#c9cbd6') }; }];
// 17 nicht mehr gelb, sondern grau
SH[17] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'grin', t); grinsen(d, 1); const g = ease(clamp((t - Ws(17, 'gelb')) / 0.5)); MU.setZahnFarbe(new THREE.Color(0xd9b23a).lerp(new THREE.Color(0x7c7a76), g)); asche.visible = g > 0.3;
    return { c: mundCam(d, k, { d0: 0.62, d1: 0.52 }), mode: TAG, draw: x => bigLabel(x, '🍯 → 🪨', [540, 330], since(t, Ws(17, 'gelb') - 0.2, 0.2), '#fff') }; },
  (k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'grin', t); grinsen(d, 1); MU.setZahnFarbe('grau'); asche.visible = true;
    return { c: faceCam(d, k, { d0: 1.3, d1: 1.15, sx: 0.15, ty: 0.02, tdy: -0.06, fov: 34 }), mode: TAG, draw: x => { bigLabel(x, '🩶 GRAU', [540, 330], since(t, Ws(17, 'grau') - 0.2, 0.2), '#c9cbd6'); bigLabel(x, '❌ NATUR-PLAN 2', [540, 470], since(t, Ws(17, 'grau') + 0.3, 0.2), '#ff6a6a'); } }; }];
// 18 Dritter Plan: – Holzbecher mit dampfendem Tee an der Feuerstelle
SH[18] = [(k, t) => { hideAll(); HU.setFeuer(true); const d = place(mi, SITZ, SITZ_RY, { sit: true, seatH: 0.46 }, 'smug', t); const hp = handVor(d); becher.visible = true; becher.position.copy(hp); becher.rotation.set(0, 0, 0);
  return { c: faceCam(d, k, { d0: 2.5, d1: 2.25, sx: 0.4, ty: 0.05, tdy: -0.32, dy: 0.0, fov: 44 }), mode: TAG, draw: x => bigLabel(x, '🍵 NATUR-PLAN 3', [540, 330], since(t, S(18), 0.2), '#ffd43b') }; }];
// 19 Mundwasser aus Fichtennadel-Tee. – Becher nah, Dampf
SH[19] = [(k, t) => { hideAll(); HU.setFeuer(true); const d = place(mi, SITZ, SITZ_RY, { sit: true, seatH: 0.46 }, 'smug', t); const hp = handVor(d); becher.visible = true; becher.position.copy(hp); const bp = becher.position.clone().add(V(0, 0.09, 0));
  return { c: cam([hp.x + 0.36, hp.y + 0.3, hp.z + 0.4], [hp.x + 0.3, hp.y + 0.26, hp.z + 0.33], [hp.x, hp.y + 0.06, hp.z], [hp.x, hp.y + 0.06, hp.z], k, 40, 2), mode: TAG,
    draw: x => { const p = proj(bp); if (p) { x.save(); x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineCap = 'round'; for (let i = 0; i < 3; i++) { x.lineWidth = 10 * s; x.globalAlpha = 0.6; x.beginPath(); for (let j = 0; j < 12; j++) { const yy = p[1] - j * 22 * s, xx = p[0] + (i - 1) * 40 * s + Math.sin(j * 0.6 + t * 4 + i) * 14 * s; j ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke(); } x.restore(); }
      bigLabel(x, '🌲 FICHTENNADEL-TEE', [540, 330], since(t, Ws(19, 'fichtennadel-tee') - 0.3, 0.2), '#3ddc84'); } }; }];
// 20 gurgelt, spuckt aus, trifft genau Günther
SH[20] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'neutral', t); d.userData.setMouthOpen(0.7); MU.head.rotation.set(-0.45, 0, 0); d.updateMatrixWorld(true);
    return { c: faceCam(d, k, { d0: 1.4, d1: 1.25, sx: 0.3, ty: 0.05, tdy: -0.05, fov: 36 }), mode: TAG, draw: x => { blasen(x, proj(mund(d, 0, 0.03, 0.02)), t); bigLabel(x, '🫧 GURGEL GURGEL', [540, 330], since(t, Ws(20, 'gurgelt') - 0.15, 0.2), '#3ddc84'); } }; },
  (k, t) => { hideAll(); const d = place(mi, [-0.55, 0, 4.0], Math.PI / 2 - 0.15, {}, 'neutral', t); d.userData.setMouthOpen(0.8); MU.head.rotation.set(0.15, 0, 0); d.updateMatrixWorld(true); place(gu, [0.45, 0, 4.15], -Math.PI / 2 + 0.3);
    const t0 = Ws(20, 'spuckt') + 0.1; const f = clamp((t - t0) / 0.55); const a = mund(d, 0, 0, 0.05), b = wpos(gu.userData.head, [0, 0, 0.1]); spritzer.visible = f > 0 && f < 1; spritzer.children.forEach((c, i) => { const ff = clamp(f * 1.1 - i * 0.012); const p = a.clone().lerp(b, ff); p.y += Math.sin(ff * Math.PI) * 0.18 + (i % 4 - 1.5) * 0.02; p.z += (i % 3 - 1) * 0.03; c.position.copy(p); });
    const hit = f >= 1; guNass.visible = hit; gu.userData.head.rotation.set(hit ? 0.1 : 0, hit ? 0.25 : 0, hit ? Math.sin(t * 30) * 0.04 : 0); gu.userData.arme.forEach((ar, i) => ar.rotation.set(hit ? -0.25 : -0.7, 0, (i ? 1 : -1) * (hit ? 0.7 : 0.15)));
    return { c: cam([-0.05, 1.2, 8.0], [-0.05, 1.15, 7.7], [-0.05, 0.85, 4.05], [-0.05, 0.82, 4.05], k, 44, 4), mode: TAG, draw: x => { if (hit) bigLabel(x, '💦 VOLLTREFFER', [540, 330], since(t, t0 + 0.55, 0.15), '#ffd43b'); if (hit) HUD.arrowLabel(x, s, '😑', proj(wpos(gu.userData.head, [0, 0.1, 0])), [760, 620], since(t, t0 + 0.75, 0.2)); } }; }];
// 21 Im alten Büro-Rucksack ein Reise-Set – Hütte innen, Rucksack am Haken, dann das Set
SH[21] = [(k, t) => { hideAll(); HU.setInnen(true); const sw = Math.sin(t * 3) * 0.04 * (1 - k); ruck.rotation.z = sw;
    return { c: cam([RUCK.x - 1.75, HU.FY + 1.4, RUCK.z - 0.55], [RUCK.x - 1.45, HU.FY + 1.35, RUCK.z - 0.45], [RUCK.x, HU.FY + 1.05, RUCK.z], [RUCK.x, HU.FY + 1.05, RUCK.z], k, 40, 4), mode: INNEN, draw: x => HUD.arrowLabel(x, s, 'BÜRO-RUCKSACK 🎒', proj(RUCK.clone().add(V(-0.12, 0.2, 0))), [760, 560], since(t, Ws(21, 'büro-rucksack') - 0.3, 0.25)) }; },
  (k, t) => { hideAll(); HU.setInnen(true); reiseSet.visible = true; const p = wpos(reiseSet, [0, 0.03, 0]);
    return { c: cam([p.x + 0.12, p.y + 0.45, p.z + 0.38], [p.x + 0.08, p.y + 0.38, p.z + 0.3], [p.x, p.y, p.z], [p.x, p.y, p.z + 0.01], k, 38, 2), mode: INNEN, draw: x => bigLabel(x, '🧳 REISE-SET · 2021', [540, 330], since(t, Ws(21, 'reise-set') - 0.2, 0.2), '#ffd43b') }; }];
// 22 Noch eingepackt. – Folie glänzt
SH[22] = [(k, t) => { hideAll(); HU.setInnen(true); reiseSet.visible = true; const p = wpos(reiseSet, [0, 0.03, 0]);
  return { c: cam([p.x + 0.3, p.y + 0.25, p.z + 0.25], [p.x + 0.25, p.y + 0.22, p.z + 0.2], [p.x, p.y, p.z], [p.x, p.y, p.z], k, 36, 2), mode: INNEN, draw: x => { funkeln(x, proj(p), t, 6, 160); bigLabel(x, '✨ NOCH EINGEPACKT', [540, 330], since(t, S(22), 0.2), '#3ddc84'); } }; }];
// 23–24 Verbesserung Nummer eins: echte Zahnbürste
SH[23] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'grin', t); const U = d.userData; U.arms[1].rotation.set(-1.45, 0, -0.4); U.elbows[1].rotation.set(-1.3, 0.2, 0); d.updateMatrixWorld(true); const bp = mund(d, 0.11, -0.04, 0.12); zbH.visible = true; zbH.position.copy(bp); zbH.rotation.set(0.2, 0.2, 0.25);
  return { c: faceCam(d, k, { d0: 1.3, d1: 1.15, sx: 0.18, ty: 0.0, tdy: -0.1, fov: 36 }), mode: TAG, draw: x => { funkeln(x, proj(bp), t, 5, 90); bigLabel(x, '1️⃣ VERBESSERUNG', [540, 330], since(t, S(23), 0.2), '#3ddc84'); } }; }];
SH[24] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'grin', t); grinsen(d, 0.8); const p = buerste(d, zbH, t, 14); zbH.rotation.set(0, d.rotation.y, Math.PI / 2 + Math.sin(t * 14) * 0.08);
  return { c: faceCam(d, k, { d0: 1.25, d1: 1.15, sx: 0.12, ty: 0.02, tdy: -0.07, fov: 34 }), mode: TAG, draw: x => { HUD.arrowLabel(x, s, 'ECHTE BORSTEN', proj(p), [300, 560], since(t, S(24) - 0.05, 0.2)); HUD.fixStamp(x, s, W, H, 'ZAHNBÜRSTE', clamp((t - S(24) + 0.05) / 1.0)); } }; }];
// 25–26 Verbesserung Nummer zwei: Zahnpasta mit Pfefferminz
SH[25] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'smug', t); const hp = handVor(d); zbH.visible = true; zbH.position.copy(hp).add(V(0, 0.02, 0)); zbH.rotation.set(-Math.PI / 2, 0, Math.PI / 2); schaumKopf.visible = k > 0.5; tubeH.visible = true; tubeH.position.copy(hp).add(V(0.0, 0.1, 0.06)); tubeH.rotation.set(0.4, 0, Math.PI - 0.6);
  return { c: cam([hp.x + 0.38, hp.y + 0.32, hp.z + 0.38], [hp.x + 0.32, hp.y + 0.28, hp.z + 0.32], [hp.x, hp.y + 0.05, hp.z], [hp.x, hp.y + 0.05, hp.z], k, 40, 2), mode: TAG, draw: x => bigLabel(x, '2️⃣ VERBESSERUNG', [540, 330], since(t, S(25), 0.2), '#3ddc84') }; }];
SH[26] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'grin', t); grinsen(d, 0.8); const p = buerste(d, zbH, t, 15); zbH.rotation.set(0, d.rotation.y, Math.PI / 2 + Math.sin(t * 15) * 0.08); schaum.visible = true; schaumKopf.visible = true; MU.setZahnFarbe('weiss');
  return { c: faceCam(d, k, { d0: 1.25, d1: 1.15, sx: 0.12, ty: 0.02, tdy: -0.07, fov: 34 }), mode: TAG, draw: x => { HUD.arrowLabel(x, s, 'PFEFFERMINZ 🌿', proj(p), [300, 560], since(t, Ws(26, 'pfefferminz') - 0.2, 0.2)); HUD.fixStamp(x, s, W, H, 'ZAHNPASTA', clamp((t - S(26) + 0.05) / 1.0)); } }; }];
// 27 atmet aus – Hühner bekommen Gänsehaut
const HUEHNER_REIHE = (x0, z0, dx, dz) => HU.huehner.forEach((h, i) => { h.position.set(x0 + dx * i, 0, z0 + dz * i); });
SH[27] = [(k, t) => { hideAll(); const d = place(mi, [4.9, 0, 5.4], Math.PI / 2 - 0.1, {}, 'smug', t); MU.setZahnFarbe('weiss'); d.userData.setMouthOpen(0.45); HU.huehner.forEach((h, i) => { h.position.set(5.85 + (i % 2) * 0.35, 0, 4.9 + i * 0.32); h.rotation.y = -Math.PI / 2 + (i - 1.5) * 0.2; });
    return { c: cam([4.95, 1.6, 9.8], [5.0, 1.55, 9.5], [5.3, 0.95, 5.35], [5.3, 0.95, 5.35], k, 48, 5), mode: TAG, draw: x => wind(x, proj(mund(d, 0, 0, 0.04)), t, 1) }; },
  (k, t) => { hideAll(); place(mi, [4.9, 0, 5.4], Math.PI / 2 - 0.1, {}, 'smug', t); HU.huehner.forEach((h, i) => { h.position.set(5.85 + (i % 2) * 0.35, 0, 4.9 + i * 0.32); h.rotation.y = -Math.PI / 2 + (i - 1.5) * 0.2 + Math.sin(t * 50 + i) * 0.06; h.scale.set(1.12, 1.12 + Math.sin(t * 60 + i) * 0.03, 1.12); h.userData.head.rotation.set(-0.3, 0, Math.sin(t * 40 + i) * 0.1); });
    return { c: cam([6.95, 0.75, 6.9], [6.9, 0.72, 6.7], [5.9, 0.35, 5.35], [5.9, 0.35, 5.35], k, 42, 3), mode: TAG, draw: x => { bigLabel(x, '🐔 GÄNSEHAUT', [540, 330], since(t, Ws(27, 'gänsehaut') - 0.35, 0.2), '#7ad0f0'); bigLabel(x, '🥶', [540, 470], since(t, Ws(27, 'gänsehaut'), 0.2), '#fff'); } }; }];
// 28 Doch Günther klaut die Tube. – Günther rennt mit der Tube auf vier Pfoten, Michael schaut weg
SH[28] = [(k, t) => { hideAll(); const d = place(mi, [-0.45, 0, 3.0], Math.PI - 0.4, {}, 'neutral', t); const u = ease(clamp(k * 1.15)); place(gu, [0.15, 0, 3.4 + u * 2.2], 0.1); gu.userData.setPose('vier'); gu.position.y = Math.abs(Math.sin(t * 18)) * 0.04;
  gu.updateMatrixWorld(true); tubeH.visible = true; tubeH.position.copy(wpos(gu.userData.head, [0, -0.06, 0.13])); tubeH.rotation.set(0, gu.rotation.y + Math.PI / 2, Math.PI / 2);
  return { c: cam([0.75, 0.9, 8.0], [0.7, 0.85, 7.8], [-0.05, 0.6, 3.8], [0.1, 0.4, 4.9], k, 44, 4), mode: TAG, draw: x => bigLabel(x, '🦝 GEKLAUT!', [540, 330], since(t, Ws(28, 'klaut') - 0.15, 0.2), '#ffd43b') }; }];
// 29 Jetzt hat Günther Schaum vor dem Mund.
const guFront = (k, t, d0, d1, sx = 0.05) => { place(gu, [0.15, 0, 5.4], 0.15); gu.userData.head.rotation.set(-0.1, 0, Math.sin(t * 2) * 0.06); guSchaum.visible = true; tubeH.visible = true; gu.updateMatrixWorld(true); tubeH.position.copy(wpos(gu.userData.arme[1].userData.pfote, [0, -0.03, 0.04])); tubeH.rotation.set(0.3, 0, 0.6); const hp = wpos(gu.userData.head);
  const a = gu.rotation.y; const at = dd => V(hp.x + Math.sin(a) * dd + Math.cos(a) * sx, hp.y + 0.02, hp.z + Math.cos(a) * dd - Math.sin(a) * sx); return { pos: at(d0).lerp(at(d1), ease(k)), target: hp.clone().add(V(0, -0.05, 0)), fov: 36, shadow: 2 }; };
SH[29] = [(k, t) => { hideAll(); gu.userData.arme[1].rotation.set(-1.4, 0, 0.1); const c = guFront(k, t, 1.0, 0.85);
  return { c, mode: TAG, draw: x => HUD.arrowLabel(x, s, 'SCHAUM 🫧', proj(wpos(gu.userData.head, [0, -0.07, 0.15])), [300, 600], since(t, Ws(29, 'schaum') - 0.2, 0.25)) }; }];
// 30 Michael denkt, er hat Tollwut.
SH[30] = [(k, t) => { hideAll(); const d = place(mi, [-0.1, 0, 4.4], 0.2, {}, 'shock', t); MU.setZahnFarbe('weiss'); d.userData.arms.forEach((a, i) => a.rotation.set(-0.5, 0, (i ? -1 : 1) * 0.7)); d.updateMatrixWorld(true);
  return { c: faceCam(d, k, { d0: 1.7, d1: 1.45, sx: -0.2, ty: 0.03, tdy: -0.08, fov: 36 }), mode: TAG, draw: x => bigLabel(x, '😱 TOLLWUT?!', [540, 330], since(t, Ws(30, 'tollwut') - 0.3, 0.2), '#ff6a6a') }; }];
// 31 Es ist nur Minze. – Günther leckt sich zufrieden das Maul
SH[31] = [(k, t) => { hideAll(); gu.userData.arme[1].rotation.set(-1.0, 0, 0.2); gu.userData.arme[0].rotation.set(-2.0 + Math.sin(t * 10) * 0.2, 0, -0.3); const c = guFront(k, t, 0.95, 0.85, -0.05);
  return { c, mode: TAG, draw: x => bigLabel(x, '🌿 NUR MINZE', [540, 330], since(t, Ws(31, 'minze') - 0.3, 0.2), '#3ddc84') }; }];
// 32–34 Verbesserung Nummer drei: Zahnseide – Brombeerkerne von 2021
function seide(d, t) { bothHandsMund(d); const sw = Math.sin(t * 9) * 0.012; const a = mund(d, -0.06 + sw, 0.005, 0.03), b = mund(d, 0.06 + sw, 0.005, 0.03); seil(a, b); return { a, b }; }
SH[32] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'grin', t); MU.setZahnFarbe('weiss'); grinsen(d, 0.9); seide(d, t);
  return { c: faceCam(d, k, { d0: 1.3, d1: 1.2, sx: -0.15, ty: 0.02, tdy: -0.07, fov: 34 }), mode: TAG, draw: x => bigLabel(x, '3️⃣ VERBESSERUNG', [540, 330], since(t, S(32), 0.2), '#3ddc84') }; }];
SH[33] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'grin', t); MU.setZahnFarbe('weiss'); grinsen(d, 1); seide(d, t);
  return { c: faceCam(d, k, { d0: 1.25, d1: 1.15, sx: -0.12, ty: 0.02, tdy: -0.07, fov: 34 }), mode: TAG, draw: x => HUD.fixStamp(x, s, W, H, 'ZAHNSEIDE', clamp((t - S(33) + 0.05) / 1.0)) }; }];
SH[34] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'shock', t); MU.setZahnFarbe('weiss'); d.userData.setMouthOpen(1); seide(d, t); const t0 = Ws(34, 'brombeerkerne') - 0.2; const mp = mund(d, 0, -0.01, 0.03);
    kerne.visible = t > t0; kerne.children.forEach((c, i) => { const f = Math.max(0, t - t0 - i * 0.06); c.visible = f > 0; c.position.set(mp.x + (i % 5 - 2) * 0.008 + f * 0.03 * ((i % 3) - 1), mp.y - 0.5 * 9.8 * f * f * 0.3, mp.z + f * 0.05); });
    return { c: faceCam(d, k, { d0: 1.1, d1: 1.0, sx: -0.1, ty: 0.02, tdy: -0.05, fov: 36 }), mode: TAG, draw: x => bigLabel(x, '🫐 BROMBEERKERNE', [540, 330], since(t, Ws(34, 'brombeerkerne') - 0.15, 0.2), '#c86ad8') }; },
  (k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'shock', t); const hp = handVor(d); kernHaufen.visible = true; kernHaufen.position.copy(hp).add(V(0, 0.012, 0)); kernHaufen.scale.setScalar(0.85);
    return { c: cam([hp.x + 0.3, hp.y + 0.28, hp.z + 0.3], [hp.x + 0.25, hp.y + 0.24, hp.z + 0.25], [hp.x, hp.y + 0.01, hp.z], [hp.x, hp.y + 0.01, hp.z], k, 40, 2), mode: TAG, draw: x => bigLabel(x, '📅 JAHRGANG 2021', [540, 330], since(t, Ws(34, '2021') - 0.4, 0.2), '#ffd43b') }; }];
// 35 Die Hühner stehen schon Schlange.
SH[35] = [(k, t) => { hideAll(); const d = place(mi, [4.9, 0, 5.4], Math.PI / 2 + 0.25, {}, 'sad', t); const hp = handVor(d); kernHaufen.visible = true; kernHaufen.position.copy(hp).add(V(0, 0.012, 0)); kernHaufen.scale.setScalar(0.85);
  HU.huehner.forEach((h, i) => { h.position.set(5.45 + i * 0.36, 0, 5.2 - i * 0.1); h.rotation.y = -Math.PI / 2 + 0.25; h.userData.head.rotation.set(-0.2 + (i === 0 ? Math.abs(Math.sin(t * 6)) * 0.2 : 0), 0, 0); });
  return { c: cam([5.1, 1.5, 9.6], [5.15, 1.46, 9.35], [5.4, 0.85, 5.25], [5.45, 0.85, 5.25], k, 48, 4), mode: TAG, draw: x => bigLabel(x, '🐔🐔🐔🐔 SCHLANGE', [540, 330], since(t, Ws(35, 'schlange') - 0.3, 0.2), '#ffd43b') }; }];
// 36 Die Lücke bleibt.
SH[36] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'grin', t); MU.setZahnFarbe('weiss'); grinsen(d, 1); const gp = wpos(MU.zahnLuecke);
  return { c: mundCam(d, k, { d0: 0.55, d1: 0.46, sx: 0.03 }), mode: TAG, draw: x => { HUD.arrowLabel(x, s, 'LÜCKE BLEIBT', proj(gp), [760, 560], since(t, Ws(36, 'lücke') - 0.2, 0.25)); funkeln(x, proj(mund(d)), t, 5, 160); } }; }];
// 37 pfeifen – Vögel pfeifen zurück
SH[37] = [(k, t) => { hideAll(); HU.axt.visible = false; const d = place(mi, [-2.8, 0, 0.9], 0.1, {}, 'smug', t); MU.setZahnFarbe('weiss'); d.userData.setMouthOpen(0.3); voegel.forEach((v, i) => { v.visible = true; v.position.set(...VOG[i]); v.rotation.y = Math.PI + (i - 1) * 0.3; });
    return { c: faceCam(d, k, { d0: 1.3, d1: 1.15, sx: 0.2, ty: 0.03, tdy: -0.07, fov: 36 }), mode: TAG, draw: x => { noten(x, proj(mund(d, 0.03, 0, 0.04)), t, 1, 4, '#ffd43b'); bigLabel(x, '🎵 PFEIFEN', [540, 330], since(t, Ws(37, 'pfeifen') - 0.3, 0.2), '#ffd43b'); } }; },
  (k, t) => { hideAll(); HU.axt.visible = false; place(mi, [-2.8, 0, 0.9], 0.1, {}, 'smug', t); voegel.forEach((v, i) => { v.visible = true; v.position.set(...VOG[i]); v.rotation.y = Math.PI + (i - 1) * 0.3; v.userData.hd.rotation.set(-0.35 + Math.abs(Math.sin(t * 7 + i * 2)) * 0.2, 0, 0); v.userData.fl.forEach((w, j) => w.rotation.z = (j ? 1 : -1) * Math.abs(Math.sin(t * 9 + i)) * 0.4); });
    return { c: cam([-2.45, 0.78, 2.75], [-2.5, 0.76, 2.62], [-2.77, 0.6, 1.98], [-2.77, 0.6, 1.98], k, 40, 3), mode: TAG, draw: x => { voegel.forEach((v, i) => noten(x, proj(wpos(v.userData.hd)), t + i * 0.3, i % 2 ? 1 : -1, 2, ['#7ad0f0', '#ff9a6a', '#ffd43b'][i])); bigLabel(x, '🐦 PIEP PIEP!', [540, 330], since(t, Ws(37, 'vögel') - 0.2, 0.2), '#7ad0f0'); } }; }];
// 38–41 Vorher / Nachher (Wisch)
SH[38] = [(k, t) => { hideAll(); place(mi, VNP, 0.06, {}, 'grin', t); return { c: VNC, mode: TAG, draw: x => { x.drawImage(SNAP_VORHER, 0, 0); HUD.badge(x, s, 'VORHER 🍯', 1, HUD.COL.rot); } }; }];
SH[39] = [(k, t) => { hideAll(); place(mi, VNP, 0.06, {}, 'grin', t); return { c: VNC, mode: TAG, draw: x => { x.drawImage(SNAP_VORHER, 0, 0); HUD.badge(x, s, 'VORHER 🍯', 1, HUD.COL.rot); bigLabel(x, '🪵 ALTER GARTENZAUN', [540, 330], since(t, Ws(39, 'gartenzaun') - 0.3, 0.2), '#ff6a6a'); } }; }];
const wisch = (t, lab) => x => { const wk = clamp((t - S(40) + 0.05) / 0.4); x.drawImage(SNAP_VORHER, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(SNAP_NACHHER, 0, 0); x.restore(); if (wk < 1) { x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); } }
  HUD.badge(x, s, wk < 0.5 ? 'VORHER 🍯' : 'NACHHER ❄️', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); if (wk >= 1) funkeln(x, [W * 0.5, H * 0.5], t, 7, 220); if (lab) bigLabel(x, '❄️ FRISCHER SCHNEE', [540, 330], since(t, Ws(41, 'schnee') - 0.3, 0.2), '#7ad0f0'); };
SH[40] = [(k, t) => { hideAll(); place(mi, VNP, 0.06, {}, 'grin', t); return { c: VNC, mode: TAG, draw: wisch(t, false) }; }];
SH[41] = [(k, t) => { hideAll(); place(mi, VNP, 0.06, {}, 'grin', t); return { c: VNC, mode: TAG, draw: wisch(t, true) }; }];
// 42 Michael lächelt wieder seine Ziege an. – + Regler
SH[42] = [(k, t) => { hideAll(); const d = place(mi, GEH, GEH_RY, {}, 'grin', t); MU.setZahnFarbe('weiss'); grinsen(d, 0.9); ziegeAt(ZIEGE_VOR, ZIEGE_RY, -0.1, 0);
  return { c: gehCam(k, 3.7, 1.5, 1.05, 44, 1.0), mode: TAG, draw: x => HUD.chadMeter(x, s, 12, 20, clamp(k * 1.1), { y: 330, titel: 'STAND NACH TAG 2', links: 'WALDSCHRAT', rechts: 'GENTLEMAN', emos: ['🦨', '🌲', '🙂', '🎩'] }) }; }];
// 43 Diesmal bleibt sie. – Ziege kommt näher, kuschelt
SH[43] = [(k, t) => { hideAll(); const d = place(mi, GEH, GEH_RY, {}, 'grin', t); MU.setZahnFarbe('weiss'); grinsen(d, 0.8); const u = ease(clamp(k * 1.5)); ziegeAt([ZIEGE_VOR[0] - GD[0] * u * 0.35, 0, ZIEGE_VOR[2] - GD[1] * u * 0.35], ZIEGE_RY, -0.25 + Math.sin(t * 5) * 0.08, 0.2);
  return { c: gehCam(k, 2.8, 1.4, 1.05, 44, 0.8), mode: TAG, draw: x => bigLabel(x, '🐐❤️ SIE BLEIBT', [540, 330], since(t, Ws(43, 'bleibt') - 0.3, 0.2), '#3ddc84') }; }];
// 44 Nur fällt jetzt noch mehr auf, wie Michael riecht. – Stinkwolke
SH[44] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'grin', t); MU.setZahnFarbe('weiss'); grinsen(d, 0.6); MU.setStink(2.2);
  return { c: cam([0.2, 1.35, 7.4], [0.1, 1.33, 7.1], [-0.55, 1.15, 4.4], [-0.55, 1.15, 4.4], k, 42, 4), mode: TAG, draw: x => HUD.arrowLabel(x, s, 'STINKT NOCH 🦨', proj(wpos(d.userData.torso, [0, 0.4, 0])), [300, 560], since(t, Ws(44, 'riecht') - 0.4, 0.25)) }; }];
// 45 Und dass seine Arme haariger sind als Günther. – Arm neben Günther
SH[45] = [(k, t) => { hideAll(); const d = place(mi, [-0.15, 0, 4.3], 0.1, {}, 'neutral', t); const U = d.userData; U.arms[0].rotation.set(-1.2, 0, 0.5); U.elbows[0].rotation.set(-0.4, 0, 0); d.updateMatrixWorld(true); const a = wpos(U.elbows[0], [0, -0.1, 0]);
  place(gu, [a.x + 0.3, 0, a.z + 0.2], -0.2); gu.scale.setScalar(1.25); gu.userData.head.rotation.set(-0.35, 0.5, 0); const gh = wpos(gu.userData.head);
  return { c: cam([a.x + 0.15, 1.05, a.z + 2.6], [a.x + 0.14, 1.05, a.z + 2.4], [a.x + 0.05, 0.85, a.z + 0.1], [a.x + 0.05, 0.85, a.z + 0.1], k, 44, 3), mode: TAG,
    draw: x => { HUD.arrowLabel(x, s, 'MICHAEL 🐻', proj(a), [300, 560], since(t, Ws(45, 'arme') - 0.2, 0.25)); HUD.arrowLabel(x, s, 'GÜNTHER 🦝', proj(gh), [760, 600], since(t, Ws(45, 'günther') - 0.3, 0.25)); } }; }];
// 46–48 Abstimmung WASCHEN / KÖRPERHAARE mit Hervorhebung (46: A hell, 47: B hell, 48: beide)
const vL = makeMichael(MICHAEL_TAG0, { bart: 'gepflegt', zaehne: 'weiss' }), vR = makeMichael(MICHAEL_TAG0, { bart: 'gepflegt', zaehne: 'weiss' }); const VS = voteSet(vL, vR, ['#3a8ac8', '#8a5a2a']); vL.userData.setBartGlanz(1); vR.userData.setBartGlanz(1);
const guV = makeGuenther(); VS.g.add(guV); guV.userData.setFace = () => {};
const VOPTS = [{ wort: 'WASCHEN', zeile: 'Tschüss, Stinkwolke.' }, { wort: 'KÖRPERHAARE', zeile: 'Das zweite Fell muss weg.' }];
const voteF = (p0, p1, modeOf) => (k, t) => { hideAll(); HU.root.visible = false; VS.g.updateMatrixWorld(true); [vL, vR].forEach((d, i) => { d.userData.update(t + i); }); const [mode, t0] = modeOf(t);
  const aL = mode === 1 ? since(t, t0, 0.2) : 0, aR = mode === 0 ? since(t, t0, 0.2) : 0; vL.scale.setScalar(mode === 0 ? 1.05 : 1); vR.scale.setScalar(mode === 1 ? 1.05 : 1); vL.userData.setFace(mode === 1 ? 'neutral' : 'grin'); vR.userData.setFace(mode === 0 ? 'neutral' : 'grin');
  vL.userData.setStink(0); vR.userData.setStink(0); pose(vL, {}); pose(vR, { armsUp: true }); vR.userData.arms.forEach((a, i) => a.rotation.set(-2.6, 0, (i ? -1 : 1) * 0.55)); vR.updateMatrixWorld(true);
  guV.position.set(-0.05, 0, 0.85); guV.rotation.y = 0.15; guV.scale.setScalar(1.1); guV.userData.head.rotation.set(-0.25, Math.sin(t * 1.5) * 0.3, 0); guV.visible = true;
  return { c: cam(p0, p1, [-300, 1.1, 0], [-300, 1.1, 0], k, 33, 3), mode: STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS, { t, titel: 'ABSTIMMUNG', unter: 'MICHAEL MACHT, WAS IHR WÄHLT →' }); VSD(0, aL)(x); VSD(1, aR)(x); } }; };
SH[46] = [voteF([-300, 2.0, 8.4], [-300, 2.0, 8.1], () => [0, S(46) - 0.04])];
SH[47] = [voteF([-300, 2.0, 8.1], [-300, 2.0, 7.8], () => [1, S(47) - 0.04])];
SH[48] = [voteF([-300, 2.0, 7.8], [-300, 2.0, 7.5], () => [2, 0])];

K.finish(SH, { KEY: { michael: 'gelb', lächelt: 'gelb', ziege: 'gelb', rennt: 'rot', weg: 'rot', tagen: 'gelb', fünf: 'gelb', '5': 'gelb', handy: 'lila', match: 'pink', steffi: 'pink', problem: 'rot', menschen: 'rot', date: 'pink', '12': 'gelb', zwölf: 'gelb',
    verloren: 'gelb', zähne: 'rot', stock: 'rot', gelb: 'gelb', honig: 'gelb', fehlt: 'rot', walnuss: 'gelb', plan: 'gelb', erster: 'gelb', zweiter: 'gelb', dritter: 'gelb', zweig: 'gelb', tannennadeln: 'gruen', nadeln: 'gruen', tanne: 'gruen', '3': 'rot', drei: 'rot', sekunden: 'rot',
    asche: 'rot', grau: 'rot', mundwasser: 'blau', 'fichtennadel-tee': 'gruen', gurgelt: 'blau', spuckt: 'blau', günther: 'gelb', 'büro-rucksack': 'lila', 'reise-set': 'gruen', eingepackt: 'gruen',
    verbesserung: 'gruen', '1': 'gruen', '2': 'gruen', zahnbürste: 'gruen', zahnpasta: 'gruen', pfefferminz: 'gruen', hühner: 'gelb', gänsehaut: 'blau', tube: 'gelb', schaum: 'blau', tollwut: 'rot', minze: 'gruen',
    zahnseide: 'gruen', brombeerkerne: 'pink', '2021': 'gelb', schlange: 'gelb', lücke: 'gelb', pfeifen: 'gelb', vögel: 'blau', vorher: 'rot', gartenzaun: 'rot', jetzt: 'gruen', schnee: 'blau', bleibt: 'gruen', riecht: 'rot', arme: 'rot', haariger: 'rot',
    waschen: 'blau', körperhaare: 'rot', wort: 'gelb' },
  NUM: { zwölf: '12', fünf: '5', drei: '3', eins: '1', zwei: '2', zweitausendeinundzwanzig: '2021' }, CAPY: { 46: 0.33, 47: 0.33, 48: 0.33 } });
