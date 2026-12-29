// Staffel 3 „Michael, der Waldmann“ – Folge 1 (Tag 1): BART (Gewinner Abstimmung 1, Vorlauf → Option A). Skript f1/SKRIPT.md, Timing f1/plan/timeline.json (37 Sätze, 69,0 s).
// Ergebnis: gepflegter, geformter Vollbart (makeMichael(MICHAEL_TAG0, { bart: 'gepflegt' })) – Nils mag den Bart, also NICHT rasiert. Rest (Haare, Körperhaare, Kleidung, Stinkwolke, Zähne) bleibt.
// Orte: Veranda (Suppe), Hackklotz (Axt), Hütte innen (Kommode mit Bart-Set aus dem Büro), Gehege (Ziege), Abstimmungs-Studio (x = −300).
import { initSerie3 } from './serie3.js';
import { MICHAEL_TAG0 } from './figuren.js';
import { axe, stump } from './huette.js';
const K = await initSerie3(1);
const { THREE, E, W, H, s, V, ease, clamp, HU, HL, person, prop, onHide, hideAll, place, proj, wpos, cam, S, Ws, since, head, dim, bigLabel, voteSet, VSD, STUDIO, HUD, M, box, cyl, sphere, makeMichael, makeSteffi, makeGuenther, pose } = K;

// ---------- Licht ----------
const TAG = HL.TAG, ABEND = HL.ABEND;
const NACHT_IN = { ...HL.NACHT, hemi: [0x6a78c0, 0x2a2430, 1.0], exp: 1.25, fogD: 0.004, vig: 0.3 };
const INNEN = { ...HL.INNEN, exp: 1.08 };
const STUNDE = { ...HL.ABEND, exp: 1.1 };   // „nach einer Stunde“: Sonne tiefer, wärmer

// ---------- Figuren ----------
const miW = person(makeMichael());                                        // Stand Folge 0: Rauschebart
const miG = person(makeMichael(MICHAEL_TAG0, { bart: 'gepflegt' }));      // ab der Schere: gepflegter Vollbart
const st = person(makeSteffi());
const gu = makeGuenther(); person(gu); gu.userData.setFace = () => {};
for (const m of [miW, miG]) for (const f of m.userData.feet) { const hm = M({ color: 0x2a1a10 }); for (let i = 0; i < 14; i++) { const h = cyl(0.0012, 0.0012, 0.022, hm, (i % 5 - 2) * 0.018, 0.012, 0.13 + Math.floor(i / 5) * 0.03, 3); h.rotation.set(0.6 + (i % 3) * 0.3, 0, (i % 2 ? 1 : -1) * 0.4); f.add(h); } }
// Suppe im wilden Bart (Tropfen) + Günthers Nuss in seiner Pfote
const suppeM = M({ color: 0xc8782a, roughness: 0.25 }); const suppeBart = new THREE.Group(); miW.userData.head.add(suppeBart); suppeBart.visible = false;
for (const [x, y, z, r] of [[0.03, -0.06, 0.2, 0.012], [-0.04, -0.11, 0.19, 0.01], [0.06, -0.16, 0.18, 0.011], [-0.01, -0.2, 0.17, 0.013], [0.0, 0.0, 0.205, 0.009], [-0.07, -0.03, 0.17, 0.008]]) { const b = sphere(r, suppeM, x, y, z, 10); b.scale.set(1, 1.3, 0.6); suppeBart.add(b); }
const nussG = sphere(0.016, M({ color: 0x9a6a38, roughness: 0.5 }), 0, -0.035, 0.02, 12); nussG.scale.set(1, 1.15, 1); gu.userData.arme[1].userData.pfote.add(nussG); nussG.visible = false;
const nuesse3 = new THREE.Group(); for (const [x, y] of [[-0.03, 0], [0.03, 0], [0, 0.03]]) { const n = sphere(0.016, M({ color: 0x9a6a38, roughness: 0.5 }), x, y, 0, 12); n.scale.set(1, 1.15, 1); nuesse3.add(n); } gu.userData.body.add(nuesse3); nuesse3.position.set(0, 0.3, 0.15); nuesse3.scale.setScalar(1.7); nuesse3.visible = false;

// ---------- Requisiten ----------
const holz = M({ color: 0x8a5a32, roughness: 0.7 }), holzH = M({ color: 0xb8864e, roughness: 0.6 });
const schale = (() => { const g = new THREE.Group(); const pr = []; for (let i = 0; i <= 10; i++) { const k = i / 10; pr.push(new THREE.Vector2(0.03 + 0.07 * Math.sin(k * Math.PI / 2), k * 0.065)); } const m = new THREE.Mesh(new THREE.LatheGeometry(pr, 24), new THREE.MeshStandardMaterial({ color: 0x8a5a32, roughness: 0.7, side: THREE.DoubleSide })); m.castShadow = true; g.add(m);
  const su = new THREE.Mesh(new THREE.CircleGeometry(0.092, 24), suppeM); su.rotation.x = -Math.PI / 2; su.position.y = 0.05; g.add(su); for (let i = 0; i < 5; i++) g.add(sphere(0.008, M({ color: 0xe8c070 }), Math.cos(i * 1.3) * 0.05, 0.053, Math.sin(i * 1.3) * 0.05, 6)); return g; })();
E.scene.add(schale); prop(schale);
const loeffel = (() => { const g = new THREE.Group(); const b = sphere(0.022, holzH, 0, 0, 0, 12); b.scale.set(1, 0.35, 1.4); g.add(b); const st2 = cyl(0.005, 0.006, 0.17, holzH, 0, 0.012, -0.11, 6); st2.rotation.x = Math.PI / 2 - 0.15; g.add(st2); const su = sphere(0.016, suppeM, 0, 0.006, 0, 10); su.scale.set(1, 0.25, 1.3); g.add(su); g.userData.su = su; return g; })();
E.scene.add(loeffel); prop(loeffel);
const axtH = axe(); axtH.position.set(0, -0.7, 0.02); axtH.visible = false; miW.userData.hands[0].add(axtH);
const stein = (() => { const g = new THREE.IcosahedronGeometry(0.035, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * 1.4, p.getY(i) * 0.5, p.getZ(i) * 0.9); g.computeVertexNormals(); const m = new THREE.Mesh(g, M({ color: 0x5a5a62, roughness: 0.5, flatShading: true })); m.castShadow = true; return m; })();
E.scene.add(stein); prop(stein);
const haare3 = new THREE.Group(); for (let i = 0; i < 3; i++) { const h = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.02, 0.004, 0.01 * i), V(0.045, 0, -0.008 + 0.012 * i), V(0.07, 0.003, 0.004 * i)]), 12, 0.0016, 4), M({ color: 0x3a2616 })); h.position.set(-0.035, 0, -0.012 + i * 0.012); haare3.add(h); } E.scene.add(haare3); prop(haare3);
// Bart-Set aus dem Büro: Lederetui, Schere, Kamm, Bartöl
const stahl = M({ color: 0xc8ccd4, metalness: 0.9, roughness: 0.22 }), gold = M({ color: 0xd8b050, metalness: 0.9, roughness: 0.25 });
function schere() { const g = new THREE.Group(); const bl = []; for (const sd of [-1, 1]) { const b = new THREE.Group(); g.add(b); bl.push(b); const sh = new THREE.Shape(); sh.moveTo(0, -0.004); sh.lineTo(0.075, -0.002); sh.lineTo(0.08, 0.0); sh.lineTo(0, 0.006); sh.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.002, bevelEnabled: false }), stahl); m.position.z = sd * 0.0015; m.scale.y = sd; b.add(m);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.0035, 8, 18), M({ color: 0x1a1a1e, roughness: 0.4 })); ring.position.set(-0.022, sd * 0.012, sd * 0.0015); b.add(ring); b.add(box(0.02, 0.004, 0.003, stahl, -0.008, sd * 0.004, sd * 0.0015)); }
  g.add(sphere(0.003, gold, 0, 0, 0, 8)); g.userData.open = (a) => { bl[0].rotation.z = a; bl[1].rotation.z = -a; }; g.userData.open(0.25); return g; }
function kamm() { const g = new THREE.Group(); const km = M({ color: 0x3a2a1e, roughness: 0.35 }); g.add(box(0.12, 0.012, 0.004, km, 0, 0.012, 0, 0.001)); for (let i = 0; i < 20; i++) g.add(box(0.0022, 0.022, 0.003, km, -0.056 + i * 0.0059, -0.005, 0)); return g; }
function oel() { const g = new THREE.Group(); const gl = new THREE.MeshPhysicalMaterial({ color: 0x9a5a18, roughness: 0.08, transmission: 0.35, thickness: 0.02, transparent: true, opacity: 0.92 }); g.add(cyl(0.017, 0.017, 0.055, gl, 0, 0.0275, 0, 16)); g.add(cyl(0.008, 0.012, 0.012, gl, 0, 0.061, 0, 12)); g.add(cyl(0.008, 0.008, 0.016, M({ color: 0x1a1a1e, roughness: 0.4 }), 0, 0.074, 0, 12)); const kap = sphere(0.009, M({ color: 0x1a1a1e, roughness: 0.4 }), 0, 0.087, 0, 10); kap.scale.y = 1.3; g.add(kap);
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.0172, 0.0172, 0.026, 16, 1, true), M({ color: 0xf0e6cc, roughness: 0.8 })); lab.position.y = 0.026; g.add(lab); return g; }
const etui = (() => { const g = new THREE.Group(); const le = M({ color: 0x5a3018, roughness: 0.55 }), sa = M({ color: 0x7a1e24, roughness: 0.9 }); g.add(box(0.3, 0.025, 0.17, le, 0, 0.0125, 0, 0.006)); g.add(box(0.28, 0.004, 0.15, sa, 0, 0.026, 0));
  const deckel = new THREE.Group(); deckel.position.set(0, 0.025, -0.085); g.add(deckel); deckel.add(box(0.3, 0.012, 0.17, le, 0, 0.006, -0.085, 0.005)); deckel.rotation.x = -1.9; g.userData.deckel = deckel;
  const sc = schere(); sc.position.set(-0.07, 0.031, 0.01); sc.rotation.set(-Math.PI / 2, 0, 0.1); g.add(sc); const km = kamm(); km.position.set(0.06, 0.031, -0.04); km.rotation.set(-Math.PI / 2, 0, 0); g.add(km); const oe = oel(); oe.position.set(0.09, 0.031, 0.035); oe.rotation.z = Math.PI / 2; oe.rotation.y = 0.3; oe.position.y = 0.046; g.add(oe);
  return g; })();
const schereH = schere(); E.scene.add(schereH); prop(schereH);
const kammH = kamm(); E.scene.add(kammH); prop(kammH);
const oelH = oel(); E.scene.add(oelH); prop(oelH);
const tropfen = sphere(0.006, M({ color: 0xd8902a, roughness: 0.05, metalness: 0.1 }), 0, 0, 0, 10); tropfen.scale.y = 1.4; E.scene.add(tropfen); prop(tropfen);
// Vogelnest mit zwei Vögeln
function vogel(col) { const g = new THREE.Group(); const fm = M({ color: col, roughness: 0.8 }); const b = sphere(0.028, fm, 0, 0.028, 0, 14); b.scale.set(1, 0.9, 1.25); g.add(b); const hd = new THREE.Group(); hd.position.set(0, 0.058, 0.018); g.add(hd); hd.add(sphere(0.018, fm, 0, 0, 0, 12));
  const sn = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.016, 6), M({ color: 0xe8a030 })); sn.rotation.x = Math.PI / 2; sn.position.set(0, -0.002, 0.02); hd.add(sn); for (const sd of [-1, 1]) { hd.add(sphere(0.004, M({ color: 0x0a0a0a, roughness: 0.1 }), sd * 0.01, 0.005, 0.013, 8)); const br = box(0.009, 0.0025, 0.002, M({ color: 0x1a1a1a }), sd * 0.009, 0.013, 0.014); br.rotation.z = sd * 0.5; hd.add(br); }   // böse Brauen
  const sw = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.04, 4), fm); sw.rotation.x = -Math.PI / 2 - 0.4; sw.position.set(0, 0.035, -0.04); g.add(sw); g.add(sphere(0.02, M({ color: 0xf0e0c8, roughness: 0.8 }), 0, 0.022, 0.012, 10)); const fl = []; for (const sd of [-1, 1]) { const w = sphere(0.02, fm, sd * 0.024, 0.03, -0.004, 10); w.scale.set(0.3, 0.7, 1.1); g.add(w); fl.push(w); }
  g.userData = { hd, fl }; return g; }
const nest = (() => { const g = new THREE.Group(); const tm = [M({ color: 0x8a6a42, roughness: 0.95 }), M({ color: 0x6a4a2a, roughness: 0.95 }), M({ color: 0xa8885a, roughness: 0.95 })];
  for (let i = 0; i < 46; i++) { const a = i * 0.71, r = 0.06 + (i % 3) * 0.006, y = 0.006 + (i % 5) * 0.007; const t = cyl(0.0028, 0.0028, 0.07, tm[i % 3], Math.cos(a) * r, y, Math.sin(a) * r, 4); t.rotation.set(Math.PI / 2 + Math.sin(i) * 0.3, a, 0.3); t.rotation.order = 'YXZ'; t.rotation.y = -a; g.add(t); }
  const bo = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), tm[1]); bo.position.y = 0.035; g.add(bo);
  const v1 = vogel(0x5a8ac8), v2 = vogel(0xc8603a); v1.position.set(-0.025, 0.025, 0); v2.position.set(0.028, 0.025, 0.005); v1.scale.setScalar(0.8); v2.scale.setScalar(0.75); g.add(v1, v2); g.userData.v = [v1, v2]; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })();
E.scene.add(nest); prop(nest);
// Handy (3D) + Bildschirm, Kommode mit Schublade (wie Folge 0)
const phone = (() => { const g = new THREE.Group(); const c = document.createElement('canvas'); c.width = 270; c.height = 560; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  g.add(box(0.075, 0.155, 0.01, M({ color: 0x1a1a22, roughness: 0.3, metalness: 0.4 }), 0, 0, 0, 0.008)); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.142), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); scr.position.z = 0.0056; g.add(scr);
  const glow = new THREE.PointLight(0xb8d0ff, 0, 1.4, 2); glow.position.set(0, 0, 0.12); g.add(glow); g.userData = { c, x: c.getContext('2d'), t, glow }; return g; })();
E.scene.add(phone); prop(phone);
{ const x = phone.userData.x; const g = x.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#ff6a8a'); g.addColorStop(1, '#7a3ad0'); x.fillStyle = g; x.fillRect(0, 0, 270, 560); x.font = '120px "Noto Color Emoji"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('💚', 135, 250); x.fillStyle = '#fff'; x.font = 'bold 34px Poppins'; x.fillText('1 Nachricht', 135, 380); phone.userData.t.needsUpdate = true; }
const KOM = V(-0.7, HU.FY, -5.82); const schub = new THREE.Group();
{ const km = M({ color: 0x6a4a2e, roughness: 0.8 }); const g = new THREE.Group(); g.position.copy(KOM); E.scene.add(g); g.add(box(0.9, 0.78, 0.45, km, 0, 0.39, 0)); g.add(box(0.94, 0.04, 0.48, M({ color: 0x5a3c22 }), 0, 0.8, 0));
  g.add(box(0.84, 0.3, 0.02, M({ color: 0x5a3c22 }), 0, 0.2, 0.226)); g.add(sphere(0.022, M({ color: 0x2a2a2a, metalness: 0.6 }), 0, 0.2, 0.245, 10));
  schub.position.set(0, 0.58, 0); g.add(schub); schub.add(box(0.84, 0.3, 0.02, M({ color: 0x5a3c22 }), 0, 0, 0.226), sphere(0.022, M({ color: 0x2a2a2a, metalness: 0.6 }), 0, 0, 0.245, 10)); schub.add(box(0.8, 0.02, 0.42, km, 0, -0.13, 0.02)); for (const sx of [-0.4, 0.4]) schub.add(box(0.02, 0.24, 0.42, km, sx, -0.02, 0.02)); schub.add(box(0.8, 0.24, 0.02, km, 0, -0.02, -0.19));
  g.add(cyl(0.06, 0.05, 0.12, M({ color: 0xc8b890, roughness: 0.6 }), 0.3, 0.86, -0.05, 12)); g.add(sphere(0.05, M({ color: 0xe8e0c8 }), -0.25, 0.85, 0, 10));
  etui.position.set(-0.08, -0.118, 0.04); etui.rotation.y = 0.12; schub.add(etui);
  // ein paar Büro-Reste neben dem Etui: Krawatte (zusammengerollt), Visitenkarten
  const kr = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 8, 18), M({ color: 0x8a1e24, roughness: 0.5 })); kr.rotation.x = Math.PI / 2; kr.scale.z = 0.4; kr.position.set(0.24, -0.112, -0.05); schub.add(kr);
  for (let i = 0; i < 3; i++) { const vk = box(0.085, 0.002, 0.05, M({ color: 0xf4f2ec }), 0.25, -0.118 + i * 0.002, 0.1); vk.rotation.y = i * 0.2; schub.add(vk); } }
const schubLicht = new THREE.PointLight(0xb8d0ff, 0, 1.5, 2); schubLicht.position.set(0, 0.1, 0.1); schub.add(schubLicht);
function setSchub(open, shake = 0, t = 0) { schub.position.z = open * 0.34; schub.position.x = shake ? Math.sin(t * 90) * 0.006 * shake : 0; schub.rotation.z = shake ? Math.sin(t * 70) * 0.012 * shake : 0; }
onHide.push(() => { HU.axt.visible = true; setSchub(0); schubLicht.intensity = 0; HU.ziege.position.set(7.0, 0, 4.6); HU.ziege.rotation.set(0, -2.4, 0); HU.ziege.userData.head.rotation.set(0, 0, 0); axtH.visible = false; suppeBart.visible = false; nussG.visible = false; nuesse3.visible = false;
  miW.userData.nuss.visible = true; miG.userData.bartFunde.visible = false; miG.userData.bartFunde.children.forEach(c => { if (c.userData.p0) { c.position.copy(c.userData.p0); c.visible = true; } }); miG.userData.setBartGlanz(0); [miW, miG].forEach(m => { m.userData.setStink(1); m.rotation.x = 0; });
  gu.userData.setPose('sitz'); gu.userData.head.rotation.set(0, 0, 0); gu.userData.arme.forEach((a, i) => a.rotation.set(-0.7, 0, (i ? 1 : -1) * 0.15)); phone.userData.glow.intensity = 0; loeffel.userData.su.visible = true; etui.userData.deckel.rotation.x = -1.9;
  nest.scale.setScalar(1); nest.rotation.set(0, 0, 0); nest.userData.v.forEach(v => { v.rotation.set(0, 0, 0); v.userData.hd.rotation.set(0, 0, 0); v.userData.fl.forEach(f => f.rotation.set(0, 0, 0)); }); });
miG.userData.bartFunde.children.forEach(c => { c.userData.p0 = c.position.clone(); });

// ---------- Schnappschüsse ----------
const snap = (setup, c, mode) => { hideAll(); setup(); const m = E.setMode('day', mode); E.render(c, m); const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').drawImage(E.renderer.domElement, 0, 0); return cv; };
const SNAP_STEFFI = snap(() => { place(st, [-6.5, 0, 7.2], 0.3); st.userData.laecheln(0.6); }, { pos: V(-6.3, 1.62, 8.6), target: V(-6.45, 1.56, 7.2), fov: 34, shadow: 3 }, TAG);
const VNP = [-0.6, 0, 4.4]; const VNC = { pos: V(VNP[0] + 0.12, 1.6, VNP[2] + 1.75), target: V(VNP[0], 1.48, VNP[2]), fov: 36, shadow: 3 };
const SNAP_VORHER = snap(() => { place(miW, VNP, 0.06, {}, 'sad', 0); miW.userData.update(1.3); }, VNC, TAG);
const SNAP_NACHHER = snap(() => { place(miG, VNP, 0.06, {}, 'smug', 0); miG.userData.setBartGlanz(1); miG.userData.update(1.3); }, VNC, TAG);

function photo(x, img, X, Y, w, h, r = 20) { x.save(); x.beginPath(); x.roundRect(X, Y, w, h, r); x.clip(); const sw = img.width * 0.62, sh = sw * h / w; x.drawImage(img, (img.width - sw) / 2, img.height * 0.1, sw, sh, X, Y, w, h); x.restore(); }
function phoneMatch(x, k, mk) { if (k <= 0) return; const a = ease(Math.min(1, k / 0.25)); x.save(); x.scale(s, s); x.globalAlpha = a; x.translate(540, 800 + (1 - a) * 60); x.scale(0.92 + 0.08 * a, 0.92 + 0.08 * a);
  const PW = 600, PH = 1060; x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = 40; x.fillStyle = '#16161c'; x.beginPath(); x.roundRect(-PW / 2, -PH / 2, PW, PH, 70); x.fill(); x.shadowColor = 'transparent';
  x.save(); x.beginPath(); x.roundRect(-PW / 2 + 18, -PH / 2 + 18, PW - 36, PH - 36, 56); x.clip(); const X0 = -PW / 2 + 18, Y0 = -PH / 2 + 18, SW = PW - 36, SH2 = PH - 36;
  const T = (t, X, Y, px, col = '#fff', al = 'center', w = 'bold') => HUD.txt(x, t, X, Y, { px, col, align: al, w });
  const g = x.createLinearGradient(0, Y0, 0, Y0 + SH2); g.addColorStop(0, '#ff6a8a'); g.addColorStop(1, '#7a3ad0'); x.fillStyle = g; x.fillRect(X0, Y0, SW, SH2);
  T('09:41', X0 + 60, Y0 + 52, 28, '#fff', 'left'); T('🔋 3 %', X0 + SW - 40, Y0 + 52, 26, '#fff', 'right');
  x.save(); x.globalAlpha *= Math.min(1, mk * 3); T("It's a Match!", 0, -390, 64, '#fff'); x.restore(); const sc2 = 0.6 + 0.4 * ease(Math.min(1, mk * 2)); x.save(); x.scale(sc2, sc2); photo(x, SNAP_STEFFI, -210, -330, 420, 520, 30); x.restore(); T('Steffi, 38', 0, 260, 54); T('mag: Wald, Federn, Sterne 🌲🪶✨', 0, 314, 28, '#ffe8f0', 'center', '600');
  x.restore(); x.restore(); }

// ---------- Hilfsfunktionen ----------
function handsPhone(d) { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-0.75, 0, (i ? -1 : 1) * 0.22); U.elbows[i].rotation.set(-1.25, 0, (i ? 1 : -1) * 0.35); }); d.updateMatrixWorld(true); const a = wpos(U.hands[0], [0, -0.05, 0]), b = wpos(U.hands[1], [0, -0.05, 0]); const m = a.clone().add(b).multiplyScalar(0.5); phone.visible = true; phone.position.copy(m).add(V(0, 0.02, 0)); phone.lookAt(head(d, 0.05)); return m; }
function chop(d, k) { const U = d.userData; const sw = Math.sin(k * Math.PI * 2.0); const up = sw > 0 ? sw : 0; U.arms.forEach((a, i) => { a.rotation.set(-0.9 - up * 1.7, 0, (i ? -1 : 1) * 0.12); U.elbows[i].rotation.set(-0.3 - up * 0.4, 0, 0); }); d.updateMatrixWorld(true); }
function faceCam(d, k, o = {}) { const ty = o.ty ?? 0.1, d0 = o.d0 ?? 1.9, d1 = o.d1 ?? 1.55, sx = o.sx ?? 0.25, dy = o.dy ?? 0.04; const tg = head(d, ty); const a = d.rotation.y + (o.ang ?? 0);
  const at = (dist) => V(tg.x + Math.sin(a) * dist + Math.cos(a) * sx, tg.y + dy, tg.z + Math.cos(a) * dist - Math.sin(a) * sx);
  const p = at(d0).lerp(at(d1), ease(k)); return { pos: p, target: tg.clone().add(V(0, o.tdy ?? -0.06, 0)), fov: o.fov ?? 34, shadow: 3 }; }
const bartP = (d, x = 0.0, y = -0.07, z = 0.2) => wpos(d.userData.head, [x, y, z]);
// Hand ans Kinn (rechte Hand der Figur = arms[1]), Werkzeug wird frei an den Bart gesetzt
function handAnBart(d, w = 0) { const U = d.userData; U.arms[1].rotation.set(-1.55 + w * 0.08, 0, -0.55); U.elbows[1].rotation.set(-1.75, 0.25, 0); d.updateMatrixWorld(true); }
function strokeBeard(d, t) { const U = d.userData; U.arms[0].rotation.set(-1.4, 0, 0.5); U.elbows[0].rotation.set(-1.7 - 0.12 * Math.sin(t * 5), -0.2, 0); d.updateMatrixWorld(true); }
// Sitzen im Schaukelstuhl auf der Veranda mit Suppe (spoon 0 = Schale, 1 = Mund)
const SITZ = [-3.95, 0, 4.0], SITZ_RY = 0.25;   // auf einem Baumstumpf an der Feuerstelle (Topf über dem Feuer)
const hocker = stump(0.24, 0.42, SITZ[0], 0, SITZ[2] - 0.08); E.scene.add(hocker);
const topf = (() => { const g = new THREE.Group(); g.position.set(HU.FEUER.x, 0, HU.FEUER.z); const ei = M({ color: 0x2a2a2e, metalness: 0.6, roughness: 0.45 }); for (const a of [0, 2.1, 4.2]) { const st2 = cyl(0.015, 0.015, 1.05, ei, Math.cos(a) * 0.45, 0.5, Math.sin(a) * 0.45, 6); st2.rotation.set(Math.sin(a) * 0.42, 0, -Math.cos(a) * 0.42); g.add(st2); }
  const pr = []; for (let i = 0; i <= 8; i++) { const k = i / 8; pr.push(new THREE.Vector2(0.1 + 0.08 * Math.sin(k * Math.PI * 0.6), k * 0.2)); } const kt = new THREE.Mesh(new THREE.LatheGeometry(pr, 20), new THREE.MeshStandardMaterial({ color: 0x2a2a2e, metalness: 0.6, roughness: 0.45, side: THREE.DoubleSide })); kt.position.y = 0.42; kt.castShadow = true; g.add(kt); const su = new THREE.Mesh(new THREE.CircleGeometry(0.17, 20), suppeM); su.rotation.x = -Math.PI / 2; su.position.y = 0.6; g.add(su); g.add(cyl(0.004, 0.004, 0.4, ei, 0, 0.82, 0, 4)); return g; })(); E.scene.add(topf);
function suppe(d, sp, t, o = {}) { const U = d.userData; d.rotation.x = -0.05 + Math.sin(t * 2.2) * 0.02; const e = ease(sp);
  U.arms[0].rotation.set(-0.75, 0, 0.12); U.elbows[0].rotation.set(-1.15, 0, -0.1);
  U.arms[1].rotation.set(-0.7 - 1.3 * e, 0, -0.15 - 0.4 * e); U.elbows[1].rotation.set(-1.25 - 0.85 * e, 0.3 * e, 0); d.updateMatrixWorld(true);
  const bp = wpos(U.hands[0], [0.03, -0.11, 0.06]); schale.visible = true; schale.position.copy(bp).add(V(0, -0.035, 0)); schale.rotation.set(0, d.rotation.y, 0);
  const hp = wpos(U.hands[1], [0, -0.12, 0.03]); const tip = o.target ?? wpos(U.head, [0, 0.085, 0.22]); const lp = hp.clone().lerp(tip, 0.75 * ease(clamp((sp - 0.55) / 0.45)));
  loeffel.visible = true; loeffel.position.copy(lp); loeffel.rotation.set(0.2 - 0.35 * sp, d.rotation.y + 0.3, 0); return { bp, lp }; }
const VOR = [-2.8, 0, 1.35];   // Michael am Hackklotz
const SH = [];

// 0 Das ist Michael. – Veranda, Schaukelstuhl, Suppe
SH[0] = [(k, t) => { hideAll(); HU.setFeuer(true); const d = place(miW, SITZ, SITZ_RY, { sit: true, seatH: 0.46 }, 'smug', t); suppe(d, 0.15 + 0.1 * Math.sin(t * 3), t); place(gu, [-3.35, 0, 4.25], -0.5); gu.userData.head.rotation.set(0, -0.5, 0);
  return { c: cam([-3.0, 1.55, 7.0], [-3.25, 1.5, 6.6], [-4.0, 0.85, 4.2], [-4.0, 0.9, 4.2], k, 46, 6), mode: TAG, draw: x => bigLabel(x, '🪓 MICHAEL', [540, 330], since(t, 0.15, 0.25)) }; }];
// 1 Michael isst gerade Suppe. – Löffel geht zum Mund
SH[1] = [(k, t) => { hideAll(); HU.setFeuer(true); const d = place(miW, SITZ, SITZ_RY, { sit: true, seatH: 0.46 }, 'grin', t); suppe(d, ease(clamp(k * 1.6)), t); place(gu, [-3.35, 0, 4.25], -0.5); gu.userData.head.rotation.set(0.1, -0.6, 0);
  return { c: faceCam(d, k, { d0: 1.95, d1: 1.75, sx: 0.55, ty: 0.03, tdy: -0.07, fov: 40 }), mode: TAG, draw: x => bigLabel(x, '🥣 SUPPE', [540, 330], since(t, Ws(1, 'suppe') - 0.1, 0.2)) }; }];
// 2 Die Hälfte davon landet in seinem Bart. – Nah: Löffel verschwindet im Bart, Tropfen
SH[2] = [(k, t) => { hideAll(); HU.setFeuer(true); const d = place(miW, SITZ, SITZ_RY, { sit: true, seatH: 0.46 }, 'shock', t); const tg = bartP(d, 0.0, -0.05, 0.25); const sp = 0.6 + 0.4 * ease(clamp(k * 2)); suppe(d, sp, t, { target: tg }); loeffel.userData.su.visible = k < 0.45; suppeBart.visible = k > 0.4;
  return { c: faceCam(d, k, { d0: 1.7, d1: 1.55, sx: 0.45, ty: 0.03, tdy: -0.07, fov: 38 }), mode: TAG, draw: x => { HUD.arrowLabel(x, s, 'SUPPE IM BART 🥣', proj(bartP(d, 0.03, -0.12, 0.2)), [760, 560], since(t, Ws(2, 'bart') - 0.2, 0.25));
    const p = proj(bartP(d, 0.02, -0.2, 0.19)); if (p && k > 0.45) { x.save(); x.fillStyle = '#c8782a'; for (let i = 0; i < 3; i++) { const f = ((t * 1.6 + i * 0.33) % 1); x.globalAlpha = 1 - f; x.beginPath(); x.ellipse(p[0] + (i - 1) * 26 * s, p[1] + f * 160 * s, 7 * s, 10 * s, 0, 0, 7); x.fill(); } x.restore(); } } }; }];
// 3 Günther fischt eine Nuss vom letzten Herbst raus – Günther auf Michaels Schoß
SH[3] = [(k, t) => { hideAll(); HU.setFeuer(true); const d = place(miW, SITZ, SITZ_RY, { sit: true, seatH: 0.46 }, 'angst', t); suppe(d, 0.1, t); suppeBart.visible = true; const U = d.userData;
  const lap = wpos(U.hips, [0.12, 0.02, 0.33]); HU.setFeuer(true); place(gu, [lap.x, lap.y, lap.z], SITZ_RY + 0.25); gu.scale.setScalar(0.85); const tk = ease(clamp((k - 0.15) / 0.35)), back = ease(clamp((k - 0.55) / 0.3)); const ar = gu.userData.arme[1]; ar.rotation.set(-2.5 * tk + 1.2 * back, 0, 0.35 - 0.2 * tk); gu.userData.head.rotation.set(-0.5 * tk + 0.4 * back, 0.2, 0);
  const got = k > 0.55; U.nuss.visible = !got; nussG.visible = got; if (got) { gu.userData.arme[0].rotation.set(-1.6, 0, -0.3); }
  return { c: cam([lap.x + 0.9, lap.y + 0.75, lap.z + 1.45], [lap.x + 0.8, lap.y + 0.72, lap.z + 1.3], [lap.x - 0.1, lap.y + 0.55, lap.z - 0.15], [lap.x - 0.1, lap.y + 0.55, lap.z - 0.15], k, 42, 3), mode: TAG,
    draw: x => HUD.arrowLabel(x, s, 'NUSS VON 2025 🌰', proj(got ? wpos(nussG) : wpos(U.nuss)), [300, 560], since(t, Ws(3, 'nuss') - 0.1, 0.25)) }; }];
// 4 Rückblende: vor einem Tag klingelt das Handy (Schublade wackelt) → Michael mit Handy
SH[4] = [(k, t) => { hideAll(); HU.setInnen(true); setSchub(0, 1, t); schubLicht.intensity = 0.6 + 0.4 * Math.sin(t * 20);
    return { c: cam([KOM.x + 0.4, KOM.y + 1.2, KOM.z + 1.6], [KOM.x + 0.3, KOM.y + 1.1, KOM.z + 1.3], [KOM.x, KOM.y + 0.55, KOM.z + 0.2], [KOM.x, KOM.y + 0.58, KOM.z + 0.2], k, 44, 3), mode: NACHT_IN, draw: x => { HUD.badge(x, s, '⏪ VOR 1 TAG', 1, HUD.COL.lila); bigLabel(x, '📳 BRRRR', [540, 600], since(t, Ws(4, 'handy') - 0.1, 0.15), '#fff'); } }; },
  (k, t) => { hideAll(); HU.setInnen(true); const d = place(miW, [0.2, HU.FY, -3.8], -0.25, {}, 'shock', t); handsPhone(d); phone.userData.glow.intensity = 0.8; place(gu, [0.62, HU.FY, -3.55], -0.6); gu.userData.head.rotation.set(-0.4, 0.3, 0);
    return { c: faceCam(d, k, { d0: 2.3, d1: 2.05, sx: 0.3, ty: 0.0, tdy: -0.2, fov: 40 }), mode: NACHT_IN, draw: x => HUD.badge(x, s, '⏪ VOR 1 TAG', 1, HUD.COL.lila) }; }];
// 5 Ein Match mit Steffi.
SH[5] = [(k, t) => { hideAll(); HU.setInnen(true); const d = place(miW, [0.2, HU.FY, -3.8], -0.25, {}, 'shock', t); handsPhone(d); phone.userData.glow.intensity = 0.9;
  return { c: faceCam(d, k, { d0: 2.3, d1: 2.15, sx: 0.3, ty: 0.0, tdy: -0.15, fov: 40 }), mode: NACHT_IN, draw: x => { dim(0.4)(x); phoneMatch(x, since(t, S(5) - 0.05, 0.25), since(t, Ws(5, 'steffi') - 0.35, 0.6)); HUD.badge(x, s, '⏪ VOR 1 TAG', 1, HUD.COL.lila); } }; }];
// 6 Das Problem: – Michael allein im Hof (Abend), Kamera zieht hoch
SH[6] = [(k, t) => { hideAll(); HU.setStrahlen(false); const d = place(miW, [0, 0, 5.2], 0, {}, 'sad', t);
  return { c: cam([0.3, 1.5, 8.2], [0.9, 3.6, 10.6], [0, 1.1, 5.2], [0, 0.9, 4.8], k, 44, 10), mode: ABEND, draw: x => bigLabel(x, '⚠️ DAS PROBLEM', [540, 330], since(t, S(6), 0.2), '#ff6a6a') }; }];
// 7 seit fünf Jahren keinen Menschen gesehen / Date in dreizehn Tagen
SH[7] = [(k, t) => { hideAll(); const d = place(miW, [0, 0, 5.2], 0.2, {}, 'angst', t); return { c: faceCam(d, k, { d0: 2.2, d1: 1.8, sx: -0.25, ty: 0.05, tdy: -0.12, fov: 38 }), mode: ABEND, draw: x => bigLabel(x, '👥 5 JAHRE KEIN MENSCH', [540, 330], since(t, Ws(7, 'menschen') - 0.4, 0.2), '#ffd43b') }; },
  (k, t) => { hideAll(); HU.setStrahlen(false); const d = place(miW, [0, 0, 5.2], 0.2, {}, 'shock', t); d.userData.arms.forEach((a, i) => a.rotation.set(-0.3, 0, (i ? -1 : 1) * 0.5)); d.updateMatrixWorld(true);
    return { c: cam([1.3, 1.4, 8.0], [1.0, 1.4, 7.4], [0, 1.2, 5.2], [0, 1.25, 5.2], k, 42, 6), mode: ABEND, draw: x => bigLabel(x, '📅 DATE IN 13 TAGEN', [540, 330], since(t, Ws(7, 'dreizehn') - 0.2, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 58) }; }];
// 8–9 Ihr habt kommentiert: Bart. – Kommentar-Karte, Badge TAG 1, Michael streicht über den Bart
const KOMM = t => x => { HUD.badge(x, s, 'TAG 1', since(t, S(8), 0.2), HUD.COL.gruen); HUD.comment(x, s, W, H, 'waldfee_lisa', 'BART!!! günther wohnt doch schon da drin 😭', since(t, S(8) + 0.05, 0.35), { likes: '4.812', tag: '· Folge 0', y: 300 }); };
SH[8] = [(k, t) => { hideAll(); const d = place(miW, [-0.6, 0, 4.4], 0.1, {}, 'neutral', t); strokeBeard(d, t);
  return { c: faceCam(d, k, { d0: 2.1, d1: 1.9, sx: 0.25, ty: 0.0, tdy: 0.05, fov: 38 }), mode: TAG, draw: KOMM(t) }; }];
SH[9] = [(k, t) => { hideAll(); const d = place(miW, [-0.6, 0, 4.4], 0.1, {}, 'smug', t); strokeBeard(d, t);
  return { c: faceCam(d, k, { d0: 1.9, d1: 1.75, sx: 0.25, ty: 0.0, tdy: 0.05, fov: 38 }), mode: TAG, draw: x => { KOMM(t)(x); bigLabel(x, '🧔 BART', [540, 1150], since(t, S(9) - 0.05, 0.15), '#ff6a6a', 'rgba(14,16,24,0.85)', 70); } }; }];
// 10 Michael kennt genau ein Werkzeug, die Axt. – Axt aus dem Klotz, Klinge glänzt
SH[10] = [(k, t) => { hideAll(); HU.axt.visible = false; const d = place(miW, VOR, 0.15, {}, 'smug', t); axtH.visible = true; const U = d.userData; U.arms[0].rotation.set(-0.55, 0, 0.3); U.elbows[0].rotation.set(-1.95, 0.2, 0); d.updateMatrixWorld(true);
  return { c: cam([-1.9, 1.45, 3.6], [-2.1, 1.5, 3.2], [-2.75, 1.4, 1.4], [-2.75, 1.45, 1.4], k, 42, 4), mode: TAG, draw: x => bigLabel(x, '🪓 DIE AXT', [540, 330], since(t, Ws(10, 'axt') - 0.1, 0.2)) }; }];
// 11 Günther hält sich die Augen zu.
SH[11] = [(k, t) => { hideAll(); place(gu, [-2.0, 0, 2.6], -0.6); const sh = Math.sin(t * 22) * 0.04; gu.userData.arme.forEach((a, i) => a.rotation.set(-2.45 + sh, 0, (i ? -1 : 1) * 0.12)); gu.userData.head.rotation.set(0.15, 0, sh);
  return { c: cam([-1.55, 0.55, 3.55], [-1.6, 0.52, 3.35], [-2.0, 0.5, 2.6], [-2.0, 0.5, 2.6], k, 38, 3), mode: TAG, draw: x => bigLabel(x, '🙈', [540, 330], since(t, Ws(11, 'augen') - 0.15, 0.2), '#fff', 'rgba(14,16,24,0.85)', 70) }; }];
// 12 holt aus und trifft nur den Hackklotz – Schlag, Axt bleibt stecken
SH[12] = [(k, t) => { hideAll(); const hit = k > 0.62; HU.axt.visible = hit; const d = place(miW, VOR, 0.15, {}, hit ? 'shock' : 'angst', t); axtH.visible = !hit; chop(d, hit ? 0.5 : clamp(k / 0.62) * 0.5 + (k < 0.31 ? 0 : 0)); if (!hit) { const u = clamp(k / 0.62); const U = d.userData; const up = u < 0.6 ? Math.sin(u / 0.6 * Math.PI / 2) : 1 - ease((u - 0.6) / 0.4); U.arms.forEach((a, i) => { a.rotation.set(-0.9 - up * 1.9, 0, (i ? -1 : 1) * 0.12); U.elbows[i].rotation.set(-0.3 - up * 0.5, 0, 0); }); d.updateMatrixWorld(true); }
  const sh = hit ? Math.max(0, 1 - (k - 0.62) / 0.25) * 0.03 : 0;
  return { c: cam([0.3 + Math.sin(t * 60) * sh, 1.35, 2.9], [0.15, 1.3, 2.8], [-2.8, 1.05, 1.6], [-2.8, 1.0, 1.65], k, 46, 5), mode: TAG, draw: x => { if (hit) bigLabel(x, '💥 TOCK!', [540, 330], since(t, S(12) + (S(13) - S(12)) * 0.62, 0.12), '#fff'); } }; }];
// 13 Die Axt steckt fest. – Michael zerrt am Stiel
SH[13] = [(k, t) => { hideAll(); const d = place(miW, [-2.64, 0, 1.6], 0.2, {}, 'angst', t); const U = d.userData; const pull = Math.sin(t * 16) * 0.5 + 0.5; d.rotation.x = -0.12 - 0.08 * pull; U.arms.forEach((a, i) => { a.rotation.set(-1.15 + 0.1 * pull, 0, (i ? -1 : 1) * 0.1); U.elbows[i].rotation.set(-0.35, 0, 0); }); d.updateMatrixWorld(true);
  HU.axt.rotation.set(0.15 + Math.sin(t * 16) * 0.015, 0.5, -0.5);
  return { c: cam([-0.5, 1.35, 3.7], [-0.6, 1.3, 3.55], [-2.75, 0.9, 1.65], [-2.75, 0.9, 1.65], k, 44, 4), mode: TAG, draw: x => HUD.arrowLabel(x, s, 'STECKT FEST 😤', proj(V(-2.68, 0.62, 2.05)), [700, 1560], since(t, Ws(13, 'fest') - 0.2, 0.25)) }; }];
// 14 Der Bart ist noch genauso lang. – Gesicht, Bart unverändert
SH[14] = [(k, t) => { hideAll(); const d = place(miW, VOR, 0.15, {}, 'sad', t); return { c: faceCam(d, k, { d0: 2.0, d1: 1.75, sx: 0.2, ty: 0.03, tdy: -0.07, fov: 38 }), mode: TAG, draw: x => { bigLabel(x, '❌ NATUR-PLAN 1', [540, 330], since(t, S(14), 0.2), '#ff6a6a'); HUD.arrowLabel(x, s, 'NOCH GENAUSO LANG', proj(bartP(d, 0.05, -0.2, 0.2)), [700, 1560], since(t, Ws(14, 'lang') - 0.2, 0.25)); } }; }];
// 15 Dann eben mit einem scharfen Stein. – Stein am Bart, sägt
SH[15] = [(k, t) => { hideAll(); const d = place(miW, VOR, 0.15, {}, 'angst', t); handAnBart(d, Math.sin(t * 14)); const bp = bartP(d, 0.06 + Math.sin(t * 14) * 0.03, -0.14, 0.26); stein.visible = true; stein.scale.setScalar(1.6); stein.position.copy(bp); stein.rotation.set(0.3, d.rotation.y + 0.4, 0.9);
  return { c: faceCam(d, k, { d0: 1.95, d1: 1.75, sx: 0.45, ty: 0.03, tdy: -0.07, fov: 38 }), mode: TAG, draw: x => HUD.arrowLabel(x, s, 'FEUERSTEIN 🪨', proj(bp), [300, 560], since(t, Ws(15, 'stein') - 0.25, 0.25)) }; }];
// 16 Nach einer Stunde … drei Haare – Sonne tiefer, dann drei Haare auf der Hand
SH[16] = [(k, t) => { hideAll(); HU.setStrahlen(false); const d = place(miW, [-1.3, 0.0, 1.3], 0.25, { sit: true, seatH: 0.44 }, 'sad', t); handAnBart(d, Math.sin(t * 9)); const bp = bartP(d, 0.06 + Math.sin(t * 9) * 0.03, -0.16, 0.18); stein.visible = true; stein.position.copy(bp); stein.rotation.set(0.3, d.rotation.y + 0.4, 0.9);
    return { c: cam([0.3, 1.25, 4.4], [0.1, 1.2, 4.1], [-1.3, 0.85, 1.35], [-1.3, 0.9, 1.35], k, 42, 6), mode: STUNDE, draw: x => bigLabel(x, '🕐 1 STUNDE SPÄTER', [540, 330], since(t, S(16), 0.2)) }; },
  (k, t) => { hideAll(); HU.setStrahlen(false); const d = place(miW, [-1.3, 0.0, 1.3], 0.25, { sit: true, seatH: 0.44 }, 'sad', t); const U = d.userData; U.arms[0].rotation.set(-1.15, 0, 0.25); U.elbows[0].rotation.set(-0.5, -0.3, 0); d.updateMatrixWorld(true); const hp = wpos(U.hands[0], [0, -0.1, 0.05]); haare3.visible = true; haare3.position.copy(hp).add(V(0, 0.015, 0)); haare3.rotation.set(0, d.rotation.y, 0);
    return { c: cam([hp.x + 0.38, hp.y + 0.3, hp.z + 0.38], [hp.x + 0.32, hp.y + 0.26, hp.z + 0.33], [hp.x, hp.y, hp.z], [hp.x, hp.y, hp.z], k, 40, 2), mode: STUNDE, draw: x => bigLabel(x, '3 HAARE 🙄', [540, 330], since(t, Ws(16, 'drei') - 0.1, 0.2), '#ff6a6a') }; }];
// 17 In der Schublade: altes Bart-Set aus dem Büro – Schublade auf, dann Etui nah
SH[17] = [(k, t) => { hideAll(); HU.setInnen(true); setSchub(ease(clamp(k / 0.7))); etui.userData.deckel.rotation.x = -1.9;
    return { c: cam([KOM.x + 0.15, KOM.y + 1.45, KOM.z + 0.95], [KOM.x + 0.1, KOM.y + 1.3, KOM.z + 0.85], [KOM.x, KOM.y + 0.45, KOM.z + 0.33], [KOM.x - 0.05, KOM.y + 0.45, KOM.z + 0.38], k, 44, 3), mode: INNEN, draw: x => bigLabel(x, '🗄️ DIE SCHUBLADE', [540, 330], since(t, Ws(17, 'schublade') - 0.1, 0.2)) }; },
  (k, t) => { hideAll(); HU.setInnen(true); setSchub(1); const ep = wpos(etui, [0, 0.03, 0]);
    return { c: cam([ep.x + 0.12, ep.y + 0.42, ep.z + 0.3], [ep.x + 0.08, ep.y + 0.36, ep.z + 0.24], [ep.x, ep.y, ep.z], [ep.x, ep.y, ep.z + 0.01], k, 40, 2), mode: INNEN, draw: x => bigLabel(x, '✂️ BART-SET · BÜRO 2021', [540, 330], since(t, Ws(17, 'bart-set') - 0.15, 0.2), '#ffd43b') }; }];
// Schnitt-Einstellung (wilder Bart, Schere schnippt)
function schnitt(k, t, face = 'angst') { const d = place(miW, [-0.6, 0, 4.4], 0.1, {}, face, t); handAnBart(d); const bp = bartP(d, 0.06, -0.15, 0.27); schereH.visible = true; schereH.position.copy(bp); schereH.rotation.set(0, d.rotation.y - 0.6, -0.2); schereH.scale.setScalar(1.6); schereH.userData.open(0.05 + 0.25 * Math.abs(Math.sin(t * 9))); return { d, bp }; }
// 18–19 Verbesserung Nummer eins: die Schere.
SH[18] = [(k, t) => { hideAll(); const { d } = schnitt(k, t, 'neutral'); return { c: faceCam(d, k, { d0: 1.95, d1: 1.8, sx: 0.45, ty: 0.03, tdy: -0.07, fov: 38 }), mode: TAG, draw: x => bigLabel(x, '1️⃣ VERBESSERUNG', [540, 330], since(t, S(18), 0.2), '#3ddc84') }; }];
SH[19] = [(k, t) => { hideAll(); const { d, bp } = schnitt(k, t, 'grin'); return { c: faceCam(d, k, { d0: 1.8, d1: 1.7, sx: 0.45, ty: 0.03, tdy: -0.07, fov: 38 }), mode: TAG, draw: x => { HUD.arrowLabel(x, s, 'SCHERE ✂️', proj(bp), [300, 560], since(t, S(19) - 0.05, 0.2)); HUD.fixStamp(x, s, W, H, 'SCHERE', clamp((t - S(19) + 0.05) / 1.0)); } }; }];
// 20 Beim ersten Schnitt fällt ein Vogelnest aus dem Bart.
SH[20] = [(k, t) => { hideAll(); const { d } = schnitt(k, t, 'shock'); const t0 = Ws(20, 'vogelnest') - 0.25; const f = Math.max(0, t - t0); const np = bartP(d, -0.02, -0.2, 0.17); const fall = Math.min(np.y, 0.5 * 9.8 * f * f); nest.visible = true; nest.scale.setScalar(1.35); nest.position.set(np.x + f * 0.12, Math.max(0.0, np.y - fall), np.z + f * 0.2); nest.rotation.set(Math.min(0.5, f * 1.2), 0, Math.min(0.3, f));
  nest.userData.v.forEach((v, i) => { v.userData.fl.forEach((w, j) => w.rotation.z = (j ? 1 : -1) * (0.3 + 0.6 * Math.abs(Math.sin(t * 30 + i)))); v.position.y = 0.025 + (f > 0 ? Math.abs(Math.sin(t * 9 + i)) * 0.03 : 0); });
  return { c: cam([0.0, 1.2, 7.3], [-0.05, 1.15, 7.1], [-0.6, 1.1, 4.45], [-0.6, 0.85, 4.45], k, 40, 5), mode: TAG, draw: x => { HUD.arrowLabel(x, s, 'VOGELNEST 🪺', proj(nest.position.clone().add(V(0, 0.06, 0))), [740, 560], since(t, Ws(20, 'vogelnest') - 0.05, 0.25)); } }; }];
// 21 Die Vögel sind beleidigt und ziehen zu Günther. – Vögel drehen Michael den Rücken zu, dann Nest auf Günthers Kopf
SH[21] = [(k, t) => { hideAll(); place(miW, [-0.6, 0, 4.4], 0.1, {}, 'sad', t); const np = V(-0.4, 0.0, 4.75); nest.visible = true; nest.position.copy(np); nest.rotation.set(0.1, 0, 0.05); const turn = ease(clamp((k - 0.2) / 0.5));
    nest.userData.v.forEach((v, i) => { v.rotation.y = Math.PI * turn * (i ? -1 : 1); v.userData.hd.rotation.set(-0.3, 0, 0); });
    return { c: cam([-0.1, 0.28, 5.4], [-0.15, 0.26, 5.3], [-0.42, 0.08, 4.75], [-0.42, 0.08, 4.75], k, 40, 2), mode: TAG, draw: x => bigLabel(x, '😤 BELEIDIGT', [540, 330], since(t, Ws(21, 'beleidigt') - 0.1, 0.2), '#ff6a6a') }; },
  (k, t) => { hideAll(); place(gu, [-1.5, 0, 3.4], 0.3); gu.userData.head.rotation.set(0.05, 0, Math.sin(t * 2) * 0.05); gu.userData.arme.forEach((a, i) => a.rotation.set(-0.3, 0, (i ? 1 : -1) * 0.45)); gu.updateMatrixWorld(true);
    const hp = wpos(gu.userData.head, [0, 0.085, 0]); nest.visible = true; nest.position.copy(hp); nest.rotation.set(0, 0.3, 0); nest.scale.setScalar(1.15); nest.userData.v.forEach((v, i) => { v.rotation.y = 0; v.userData.hd.rotation.set(0.1, Math.sin(t * 3 + i) * 0.4, 0); v.position.y = 0.025; });
    return { c: cam([-1.15, 0.72, 4.65], [-1.2, 0.7, 4.45], [-1.5, 0.55, 3.4], [-1.5, 0.58, 3.4], k, 38, 3), mode: TAG, draw: x => bigLabel(x, '🦝 NEUER MITBEWOHNER', [540, 330], since(t, Ws(21, 'günther') - 0.15, 0.2), '#ffd43b') }; }];
// Kamm-Einstellung (gepflegter Bart mit Fundstücken)
const FUND = [['blätter', [0, 1]], ['tannenzapfen', [2]], ['nüsse', [3, 4, 5]]];
function fundState(t) { const F = miG.userData.bartFunde.children; F.forEach(c => { c.position.copy(c.userData.p0); c.visible = true; }); FUND.forEach(([w, idx]) => { const t0 = Ws(24, w) - 0.1; idx.forEach((ii, j) => { const f = Math.max(0, t - t0 - j * 0.12); if (f > 0) { const c = F[ii]; c.position.y -= 0.5 * 9.8 * f * f * 0.25 + f * 0.05; c.position.z += f * 0.06; c.visible = f < 0.55; } }); }); }
function kaemmen(k, t, face) { const d = place(miG, [-0.6, 0, 4.4], 0.1, {}, face, t); miG.userData.bartFunde.visible = true; handAnBart(d); const yy = 0.035 - 0.1 * ((t * 1.4) % 1); const bp = bartP(d, 0.0, yy, 0.245); kammH.visible = true; kammH.scale.setScalar(1.4); kammH.position.copy(bp); kammH.rotation.set(0, d.rotation.y, 0.05); return { d, bp }; }
// 22–23 Verbesserung Nummer zwei: der Kamm.
SH[22] = [(k, t) => { hideAll(); const { d } = kaemmen(k, t, 'neutral'); fundState(t); return { c: faceCam(d, k, { d0: 1.9, d1: 1.75, sx: -0.4, ty: 0.03, tdy: -0.07, fov: 38 }), mode: TAG, draw: x => bigLabel(x, '2️⃣ VERBESSERUNG', [540, 330], since(t, S(22), 0.2), '#3ddc84') }; }];
SH[23] = [(k, t) => { hideAll(); const { d, bp } = kaemmen(k, t, 'grin'); fundState(t); return { c: faceCam(d, k, { d0: 1.75, d1: 1.65, sx: -0.4, ty: 0.03, tdy: -0.07, fov: 38 }), mode: TAG, draw: x => { HUD.arrowLabel(x, s, 'KAMM', proj(bp), [760, 560], since(t, S(23) - 0.05, 0.2)); HUD.fixStamp(x, s, W, H, 'KAMM', clamp((t - S(23) + 0.05) / 1.0)); } }; }];
// 24 Er findet zwei Blätter, einen Tannenzapfen und drei Nüsse.
SH[24] = [(k, t) => { hideAll(); const { d } = kaemmen(k, t, 'shock'); fundState(t);
  return { c: faceCam(d, k, { d0: 1.65, d1: 1.55, sx: -0.25, ty: 0.03, tdy: -0.07, fov: 38 }), mode: TAG, draw: x => { bigLabel(x, '🍂 2 BLÄTTER', [540, 250], since(t, Ws(24, 'blätter') - 0.15, 0.2)); bigLabel(x, '🌲 1 TANNENZAPFEN', [540, 370], since(t, Ws(24, 'tannenzapfen') - 0.15, 0.2)); bigLabel(x, '🌰 3 NÜSSE', [540, 490], since(t, Ws(24, 'nüsse') - 0.15, 0.2)); } }; }];
// 25 Günther nimmt sie sofort zurück. – Günther drückt die drei Nüsse an sich
SH[25] = [(k, t) => { hideAll(); const d = place(miG, [-0.6, 0, 4.4], 0.1, {}, 'sad', t); place(gu, [-0.25, 0, 4.85], -0.25 + Math.sin(t * 2) * 0.1); nuesse3.visible = true; gu.userData.arme.forEach((a, i) => a.rotation.set(-1.25, 0, (i ? -1 : 1) * 0.55)); gu.userData.head.rotation.set(-0.15, Math.sin(t * 3) * 0.3, 0);
  return { c: cam([0.1, 0.65, 6.0], [0.05, 0.6, 5.8], [-0.35, 0.45, 4.7], [-0.35, 0.5, 4.7], k, 42, 3), mode: TAG, draw: x => bigLabel(x, '🦝 MEINS!', [540, 330], since(t, Ws(25, 'zurück') - 0.3, 0.2), '#ffd43b') }; }];
// 26–27 Verbesserung Nummer drei: Bartöl. – Tropfen fällt, Glanz
function oelen(k, t, face, glanz) { const d = place(miG, [-0.6, 0, 4.4], 0.1, {}, face, t); miG.userData.setBartGlanz(glanz); handAnBart(d); const bp = bartP(d, 0.03, 0.07, 0.22); oelH.visible = true; oelH.position.copy(bp); oelH.rotation.set(0, 0, Math.PI - 0.4); return { d, bp }; }
SH[26] = [(k, t) => { hideAll(); const { d, bp } = oelen(k, t, 'neutral', 0); const f = ((t - S(26)) * 1.3) % 1; tropfen.visible = true; tropfen.position.copy(bp).add(V(-0.02, -0.08 - f * 0.08, 0)); return { c: faceCam(d, k, { d0: 1.9, d1: 1.75, sx: 0.45, ty: 0.03, tdy: -0.07, fov: 38 }), mode: TAG, draw: x => bigLabel(x, '3️⃣ VERBESSERUNG', [540, 330], since(t, S(26), 0.2), '#3ddc84') }; }];
SH[27] = [(k, t) => { hideAll(); const g = clamp((t - S(27)) / 0.5); const { d, bp } = oelen(k, t, 'grin', g); return { c: faceCam(d, k, { d0: 1.75, d1: 1.65, sx: 0.45, ty: 0.03, tdy: -0.07, fov: 38 }), mode: TAG, draw: x => { HUD.arrowLabel(x, s, 'BARTÖL ✨', proj(bp), [760, 560], since(t, S(27) - 0.05, 0.2)); HUD.fixStamp(x, s, W, H, 'BARTÖL', clamp((t - S(27) + 0.05) / 1.0)); } }; }];
// Funkeln um einen Punkt (2D)
function funkeln(x, p, t, n = 7, r = 120) { if (!p) return; x.save(); for (let i = 0; i < n; i++) { const f = (t * 0.9 + i / n) % 1; const a = i * 2.4 + t * 0.4; const rr2 = r * (0.5 + 0.5 * ((i * 37) % 10) / 10) * s; const X = p[0] + Math.cos(a) * rr2, Y = p[1] + Math.sin(a) * rr2 * 0.9 - f * 30 * s; const sz = Math.sin(f * Math.PI) * 22 * s;
    x.globalAlpha = Math.sin(f * Math.PI); x.fillStyle = '#fff6d8'; x.beginPath(); x.moveTo(X, Y - sz); x.quadraticCurveTo(X, Y, X + sz, Y); x.quadraticCurveTo(X, Y, X, Y + sz); x.quadraticCurveTo(X, Y, X - sz, Y); x.quadraticCurveTo(X, Y, X, Y - sz); x.fill(); } x.restore(); }
// 28 riecht nach Wald statt nach Suppe – Ziege schnuppert begeistert am Bart
SH[28] = [(k, t) => { hideAll(); const d = place(miG, [-0.6, 0, 4.4], 0.1, {}, 'smug', t); miG.userData.setBartGlanz(1); return { c: faceCam(d, k, { d0: 1.9, d1: 1.7, sx: -0.35, ty: 0.03, tdy: -0.07, fov: 38 }), mode: TAG, draw: x => { funkeln(x, proj(bartP(d, 0, -0.06, 0.18)), t); bigLabel(x, '🌲 RIECHT NACH WALD', [540, 330], since(t, Ws(28, 'wald') - 0.2, 0.2), '#3ddc84'); } }; },
  (k, t) => { hideAll(); const d = place(miG, [5.45, 0, 6.1], Math.PI / 2 - 0.35, {}, 'grin', t); miG.userData.setBartGlanz(1); miG.userData.setStink(0.25); const z = HU.ziege; z.position.set(6.2, 0, 6.15); z.rotation.set(0, -Math.PI / 2 - 0.25, 0); z.userData.head.rotation.set(-0.35 + Math.sin(t * 9) * 0.06, 0.1, 0);
    return { c: cam([5.2, 1.75, 10.3], [5.25, 1.72, 10.0], [5.7, 1.1, 6.05], [5.7, 1.15, 6.05], k, 46, 6), mode: TAG, draw: x => bigLabel(x, '🐐 *SCHNUPPER* 😍', [540, 330], since(t, Ws(28, 'suppe') - 0.5, 0.2), '#ffd43b') }; }];
// 29–30 Vorher / Nachher (Wisch) + Regler
SH[29] = [(k, t) => { hideAll(); place(miW, VNP, 0.06, {}, 'sad', t); return { c: VNC, mode: TAG, draw: x => { x.drawImage(SNAP_VORHER, 0, 0); HUD.badge(x, s, 'VORHER 🌳', 1, HUD.COL.rot); bigLabel(x, '🌳 BUSCH', [540, 330], since(t, Ws(29, 'busch') - 0.1, 0.2), '#ff6a6a'); } }; }];
SH[30] = [(k, t) => { hideAll(); place(miG, VNP, 0.06, {}, 'smug', t); const wk = clamp((t - S(30) + 0.05) / 0.4);
    return { c: VNC, mode: TAG, draw: x => { x.drawImage(SNAP_VORHER, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(SNAP_NACHHER, 0, 0); x.restore(); if (wk < 1) { x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); } }
      HUD.badge(x, s, wk < 0.5 ? 'VORHER 🌳' : 'NACHHER 🧔', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); if (wk >= 1) funkeln(x, proj(bartP(miG, 0, -0.06, 0.18)), t, 6, 150); bigLabel(x, '✨ GEPFLEGTER VOLLBART', [540, 330], since(t, Ws(30, 'vollbart') - 0.3, 0.2), '#3ddc84'); } }; },
  (k, t) => { hideAll(); const d = place(miG, [-0.6, 0, 4.4], 0.15, {}, 'grin', t); miG.userData.setBartGlanz(1); place(gu, [0.05, 0, 4.75], -0.4); nest.visible = true; gu.updateMatrixWorld(true); nest.position.copy(wpos(gu.userData.head, [0, 0.085, 0])); nest.scale.setScalar(1.15);
    return { c: cam([0.1, 1.1, 8.4], [0.05, 1.1, 7.9], [-0.35, 1.45, 4.4], [-0.35, 1.47, 4.4], k, 40, 5), mode: TAG, draw: x => HUD.chadMeter(x, s, 3, 12, clamp(k * 1.15), { y: 330, titel: 'STAND NACH TAG 1', links: 'WALDSCHRAT', rechts: 'GENTLEMAN', emos: ['🦨', '🌲', '🙂', '🎩'] }) }; }];
// 31 Und die Suppe bleibt endlich im Löffel.
SH[31] = [(k, t) => { hideAll(); HU.setFeuer(true); const d = place(miG, SITZ, SITZ_RY, { sit: true, seatH: 0.46 }, 'grin', t); miG.userData.setBartGlanz(1); suppe(d, ease(clamp(k * 1.5)), t); place(gu, [-3.35, 0, 4.25], -0.5); gu.userData.head.rotation.set(0.1, -0.6, 0); nest.visible = true; gu.updateMatrixWorld(true); nest.position.copy(wpos(gu.userData.head, [0, 0.085, 0])); nest.scale.setScalar(1.15);
  return { c: faceCam(d, k, { d0: 1.95, d1: 1.75, sx: 0.55, ty: 0.03, tdy: -0.07, fov: 40 }), mode: TAG, draw: x => bigLabel(x, '✅ KEIN TROPFEN', [540, 330], since(t, Ws(31, 'löffel') - 0.3, 0.2), '#3ddc84') }; }];
// 32 Nur der Rest riecht immer noch nach Ziege. – Ziege dreht sich weg
SH[32] = [(k, t) => { hideAll(); const d = place(miG, [5.45, 0, 6.1], Math.PI / 2 - 0.35, {}, 'grin', t); miG.userData.setBartGlanz(1); miG.userData.setStink(1.8); const z = HU.ziege; const tk = ease(clamp((k - 0.2) / 0.6)); z.position.set(6.25 + tk * 0.5, 0, 6.1 - tk * 0.5); z.rotation.set(0, -Math.PI / 2 + tk * Math.PI * 0.9, 0); z.userData.head.rotation.set(0.3 * tk, -0.6 * (1 - tk), 0);
  return { c: cam([5.15, 1.75, 10.3], [5.2, 1.7, 10.05], [5.75, 1.05, 6.0], [5.8, 1.05, 5.95], k, 46, 6), mode: TAG, draw: x => HUD.arrowLabel(x, s, 'STINKT NOCH 🦨', proj(wpos(d.userData.torso, [0, 0.4, 0])), [300, 560], since(t, Ws(32, 'ziege') - 0.3, 0.25)) }; }];
// 33 Und unter seiner Fellweste wächst ein zweites Fell. – Arm-Fell nah
SH[33] = [(k, t) => { hideAll(); const d = place(miG, [-0.6, 0, 4.4], 0.1, {}, 'neutral', t); const U = d.userData; U.arms[0].rotation.set(-1.2, 0, 0.5); U.elbows[0].rotation.set(-0.4, 0, 0); d.updateMatrixWorld(true); const a = wpos(U.elbows[0], [0, -0.1, 0]);
  return { c: cam([a.x + 0.6, a.y + 0.12, a.z + 0.65], [a.x + 0.48, a.y + 0.1, a.z + 0.52], [a.x, a.y, a.z], [a.x, a.y, a.z], k, 40, 2), mode: TAG, draw: x => HUD.arrowLabel(x, s, 'ZWEITES FELL 🐻', proj(a), [320, 560], since(t, Ws(33, 'fell') - 0.4, 0.25)) }; }];
// 34–36 Abstimmung WASCHEN / KÖRPERHAARE mit Hervorhebung (34: A hell, 35: B hell, 36: beide)
const vL = makeMichael(MICHAEL_TAG0, { bart: 'gepflegt' }), vR = makeMichael(MICHAEL_TAG0, { bart: 'gepflegt' }); const VS = voteSet(vL, vR, ['#3a8ac8', '#8a5a2a']); vL.userData.setBartGlanz(1); vR.userData.setBartGlanz(1);
const guV = makeGuenther(); VS.g.add(guV); guV.userData.setFace = () => {};
const VOPTS = [{ wort: 'WASCHEN', zeile: 'Tschüss, Stinkwolke.' }, { wort: 'KÖRPERHAARE', zeile: 'Das zweite Fell muss weg.' }];
const voteF = (p0, p1, modeOf) => (k, t) => { hideAll(); VS.g.updateMatrixWorld(true); [vL, vR].forEach((d, i) => { d.userData.update(t + i); }); const [mode, t0] = modeOf(t);
  const aL = mode === 1 ? since(t, t0, 0.2) : 0, aR = mode === 0 ? since(t, t0, 0.2) : 0; vL.scale.setScalar(mode === 0 ? 1.05 : 1); vR.scale.setScalar(mode === 1 ? 1.05 : 1); vL.userData.setFace(mode === 1 ? 'neutral' : 'grin'); vR.userData.setFace(mode === 0 ? 'neutral' : 'grin');
  vL.userData.setStink(2.2); pose(vL, {}); pose(vR, { armsUp: true }); vR.userData.arms.forEach((a, i) => a.rotation.set(-2.6, 0, (i ? -1 : 1) * 0.55)); vR.updateMatrixWorld(true);
  guV.position.set(-0.05, 0, 0.85); guV.rotation.y = 0.15; guV.scale.setScalar(1.1); guV.userData.head.rotation.set(-0.25, Math.sin(t * 1.5) * 0.3, 0); guV.visible = true;
  return { c: cam(p0, p1, [-300, 1.1, 0], [-300, 1.1, 0], k, 33, 3), mode: STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS, { t, titel: 'ABSTIMMUNG', unter: 'MICHAEL MACHT, WAS IHR WÄHLT →' }); VSD(0, aL)(x); VSD(1, aR)(x); } }; };
SH[34] = [voteF([-300, 2.0, 8.4], [-300, 2.0, 8.1], () => [0, S(34) - 0.04])];
SH[35] = [voteF([-300, 2.0, 8.1], [-300, 2.0, 7.8], () => [1, S(35) - 0.04])];
SH[36] = [voteF([-300, 2.0, 7.8], [-300, 2.0, 7.5], () => [2, 0])];

K.finish(SH, { KEY: { michael: 'gelb', suppe: 'gelb', bart: 'rot', günther: 'gelb', nuss: 'gelb', herbst: 'gelb', tag: 'gelb', fünf: 'gelb', '5': 'gelb', handy: 'lila', match: 'pink', steffi: 'pink', problem: 'rot', menschen: 'rot', date: 'pink', '13': 'gelb', dreizehn: 'gelb', tagen: 'gelb',
    kommentiert: 'gruen', werkzeug: 'gelb', axt: 'rot', augen: 'gelb', hackklotz: 'rot', fest: 'rot', lang: 'rot', stein: 'gelb', stunde: 'gelb', '3': 'rot', haare: 'rot', schublade: 'lila', 'bart-set': 'gruen', büro: 'lila',
    verbesserung: 'gruen', '1': 'gruen', '2': 'gruen', schere: 'gruen', vogelnest: 'gelb', vögel: 'gelb', beleidigt: 'rot', kamm: 'gruen', blätter: 'gelb', tannenzapfen: 'gelb', nüsse: 'gelb', zurück: 'gelb', bartöl: 'gruen', wald: 'gruen',
    busch: 'rot', vollbart: 'gruen', gepflegten: 'gruen', löffel: 'gruen', ziege: 'rot', fellweste: 'gelb', fell: 'rot', waschen: 'blau', körperhaare: 'rot', wort: 'gelb' },
  NUM: { dreizehn: '13', fünf: '5', drei: '3', eins: '1', zwei: '2' }, CAPY: { 34: 0.33, 35: 0.33, 36: 0.33 } });
