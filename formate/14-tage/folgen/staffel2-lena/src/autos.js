// Detailliertes Auto (Kompaktwagen) mit echten Scheiben, Innenraum (Sitze, Lenkrad, Armaturen) und genug Kopffreiheit für sitzende Figuren.
// auto(farbe, { schild }) → Group, vorne = +x, Fahrer links (−z). userData.seat(side) = lokale Sitzposition (side −1 Fahrer, +1 Beifahrer).
import * as THREE from 'three';
import { M, box, cyl, sphere } from './tex.js';
function shape(pts) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; }
export function auto(col = 0xd8342a, o = {}) {
  const g = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.28, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.12 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xbfd6e6, transparent: true, opacity: 0.22, roughness: 0.03, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide });
  const dark = M({ color: 0x18191d, roughness: 0.6 }), trim = M({ color: 0x2a2c30, roughness: 0.45 }), chrome = M({ color: 0xd8dce2, metalness: 0.95, roughness: 0.15 });
  const seatM = M({ color: 0x2e3038, roughness: 0.85 }), tyre = M({ color: 0x141414, roughness: 0.9 }), rim = M({ color: 0xc8ccd2, metalness: 0.8, roughness: 0.3 });
  // Karosserie unten: Seitenprofil extrudiert (Länge 4,1, Breite 1,76)
  const W = 1.76;
  const low = new THREE.ExtrudeGeometry(shape([[-2.05, 0.28], [2.0, 0.28], [2.08, 0.5], [2.02, 0.78], [1.15, 0.92], [-1.85, 0.95], [-2.06, 0.8]]), { depth: W, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 });
  low.translate(0, 0, -W / 2); const body = new THREE.Mesh(low, paint); body.castShadow = true; g.add(body);
  // Innenraum-Boden ausgespart: Innenwanne dunkel
  g.add(box(2.6, 0.04, W - 0.16, dark, -0.35, 0.93, 0));
  // Dachsäulen + Dach (Kopffreiheit bis 1,78)
  const pillar = (x0, x1, z) => { const v = new THREE.Vector3(x1 - x0, 0.82, 0); const m = box(0.07, v.length(), 0.07, paint, (x0 + x1) / 2, 0.96 + 0.41, z); m.rotation.z = -Math.atan2(x1 - x0, 0.82); g.add(m); };
  for (const z of [-W / 2 + 0.06, W / 2 - 0.06]) { pillar(1.05, 0.55, z); pillar(-0.32, -0.32, z); pillar(-1.7, -1.35, z); }
  const roof = box(1.95, 0.06, W - 0.06, paint, -0.42, 1.8, 0, 0.03); g.add(roof);
  // Scheiben: Front, Heck, Seiten (durchsichtig)
  const fw = new THREE.Mesh(new THREE.PlaneGeometry(0.98, W - 0.16), glass); fw.position.set(0.8, 1.37, 0); fw.rotation.set(0, 0, 0); fw.rotateY(Math.PI / 2); fw.rotateX(-0.55); g.add(fw);
  const rw = new THREE.Mesh(new THREE.PlaneGeometry(0.9, W - 0.16), glass); rw.position.set(-1.53, 1.37, 0); rw.rotateY(Math.PI / 2); rw.rotateX(0.4); g.add(rw);
  for (const z of [-W / 2 + 0.03, W / 2 - 0.03]) { const sw = new THREE.Mesh(new THREE.ShapeGeometry(shape([[0.98, 0.98], [-1.75, 0.98], [-1.42, 1.76], [0.5, 1.76]])), glass); sw.position.z = z; g.add(sw); g.add(box(2.75, 0.04, 0.03, trim, -0.38, 0.98, z)); }
  // Türfugen, Griffe, Spiegel
  for (const z of [-W / 2 - 0.035, W / 2 + 0.035]) { for (const x of [0.98, -0.32, -1.72]) g.add(box(0.012, 0.6, 0.01, dark, x, 0.63, z)); for (const x of [0.35, -0.95]) g.add(box(0.16, 0.035, 0.02, chrome, x, 0.84, z + Math.sign(z) * 0.01)); const mi = new THREE.Group(); mi.position.set(0.88, 1.06, z + Math.sign(z) * 0.12); g.add(mi); mi.add(box(0.06, 0.12, 0.16, paint, 0, 0, 0, 0.02)); }
  // Front/Heck: Scheinwerfer, Grill, Rückleuchten, Kennzeichen, Stoßstangen
  for (const z of [-0.6, 0.6]) { g.add(box(0.06, 0.14, 0.34, new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0xfff0c0, emissiveIntensity: 0.5 }), 2.06, 0.66, z, 0.03)); g.add(box(0.05, 0.13, 0.28, new THREE.MeshStandardMaterial({ color: 0xc81a1a, emissive: 0x900808, emissiveIntensity: 0.5 }), -2.08, 0.72, z, 0.02)); }
  g.add(box(0.05, 0.16, 0.7, dark, 2.08, 0.5, 0, 0.02)); g.add(box(0.14, 0.12, 1.8, trim, 2.06, 0.32, 0, 0.04)); g.add(box(0.14, 0.12, 1.8, trim, -2.08, 0.32, 0, 0.04));
  const plate = () => { const c = document.createElement('canvas'); c.width = 256; c.height = 56; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 56); x.fillStyle = '#1a3a9a'; x.fillRect(0, 0, 22, 56); x.fillStyle = '#111'; x.font = 'bold 40px Poppins'; x.textAlign = 'center'; x.fillText(o.kennz || 'DA 1415', 140, 42); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return M({ map: t }); };
  const pf = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.1), plate()); pf.position.set(2.11, 0.45, 0); pf.rotation.y = Math.PI / 2; g.add(pf); const pb = pf.clone(); pb.position.x = -2.11; pb.rotation.y = -Math.PI / 2; g.add(pb);
  // Räder mit Felgen + Radkästen
  for (const sx of [-1.32, 1.3]) for (const sz of [-0.8, 0.8]) { const w = new THREE.Group(); w.position.set(sx, 0.33, sz); g.add(w); const t = cyl(0.33, 0.33, 0.24, tyre, 0, 0, 0, 24); t.rotation.x = Math.PI / 2; w.add(t); const r = cyl(0.2, 0.2, 0.25, rim, 0, 0, 0, 12); r.rotation.x = Math.PI / 2; w.add(r); g.add(box(0.78, 0.05, 0.3, dark, sx, 0.68, sz * 1.04)); }
  // Innenraum: Armaturenbrett, Lenkrad, Sitze, Rückbank
  g.add(box(0.42, 0.24, W - 0.2, dark, 0.78, 1.05, 0, 0.04)); g.add(box(0.1, 0.06, 0.32, new THREE.MeshStandardMaterial({ color: 0x5ab0f0, emissive: 0x2a7ad0, emissiveIntensity: 0.8 }), 0.6, 1.18, -0.38));
  const wg = new THREE.Group(); wg.position.set(0.42, 1.1, -0.38); wg.rotation.z = -0.5; g.add(wg); const wh = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.022, 8, 26), dark); wh.rotation.y = Math.PI / 2; wg.add(wh); const col2 = cyl(0.025, 0.03, 0.25, dark, 0.13, 0, 0, 8); col2.rotation.z = Math.PI / 2; wg.add(col2); g.userData.wheel = wg;
  for (const z of [-0.38, 0.38]) { g.add(box(0.5, 0.12, 0.5, seatM, -0.18, 0.6, z, 0.05)); const b = box(0.12, 0.72, 0.5, seatM, -0.46, 0.98, z, 0.05); b.rotation.z = 0.14; g.add(b); g.add(box(0.12, 0.18, 0.3, seatM, -0.56, 1.42, z, 0.04)); }
  g.add(box(0.55, 0.14, W - 0.24, seatM, -1.15, 0.62, 0, 0.05)); const rb = box(0.12, 0.6, W - 0.24, seatM, -1.42, 0.95, 0, 0.05); rb.rotation.z = 0.12; g.add(rb);
  if (o.schild) { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#f0c02a'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#1a1a1a'; x.font = 'bold 72px Poppins'; x.textAlign = 'center'; x.fillText(o.schild, 256, 90); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const sg = box(0.9, 0.22, 0.12, M({ map: t, roughness: 0.4 }), -0.45, 1.95, 0); g.add(sg); }
  if (o.streifen) for (const z of [-W / 2 - 0.045, W / 2 + 0.045]) g.add(box(3.6, 0.07, 0.01, M({ color: o.streifen, roughness: 0.35 }), 0, 0.72, z));
  g.traverse(m => { if (m.isMesh && m.material !== glass) m.castShadow = true; });
  g.userData.seat = (side) => new THREE.Vector3(-0.16, 0.14, side * 0.38);   // Fußpunkt für place(..., { sit: true, seatH: 0.44 })
  return g;
}
