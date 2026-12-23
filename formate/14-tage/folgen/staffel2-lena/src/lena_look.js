// Lenas Gesichts-Details ab F7 (aus video_f7.js): Brauen (mono | kahl | neu), cleanUp (Ketchup/Krümel aus addLena weg)
import * as THREE from 'three';
import { M, box } from './tex.js';
const V = (...a) => new THREE.Vector3(...a);
export const SK = (x, y) => 0.16 * Math.sqrt(Math.max(0.02, 1 - (x / 0.16) ** 2 - ((y - 0.16) / 0.1696) ** 2));   // Schädel-Vorderseite z(x, y)
const BM = new THREE.MeshStandardMaterial({ color: 0x4a2e18, roughness: 0.85 });
export function taperTube(pts, r0, rf, seg = 40, rad = 10) { const cur = new THREE.CatmullRomCurve3(pts); const g = new THREE.TubeGeometry(cur, seg, r0, rad, false); const pa = g.attributes.position;
  for (let i = 0; i < pa.count; i++) { const sI = Math.floor(i / (rad + 1)) / seg; const c = cur.getPoint(sI); const v = V(pa.getX(i), pa.getY(i), pa.getZ(i)); v.sub(c).multiplyScalar(rf(sI)).add(c); pa.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, BM); m.castShadow = false; return m; }
const BROW_DY = () => (typeof window !== 'undefined' && window.BROW_DY != null ? window.BROW_DY : 0.003);   // Nils 23.12.: Brauen höher (lagen direkt auf den Augen)
export function browsOf(d, mode) { const U = d.userData, Hd = U.head; U.brows.forEach(b => b.children.forEach(c => { c.visible = false; }));
  Hd.children.forEach(c => { if (c.isMesh && Math.abs(c.position.y - 0.232) < 0.002 && Math.abs(c.position.x) < 0.001 && Math.abs(c.position.z - 0.152) < 0.002) c.visible = false; });
  const g = new THREE.Group(); Hd.add(g); let sd = 7; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  if (mode === 'mono') { // ein buschiger Balken quer über die Stirn, in der Mitte nur leicht abgesenkt
    const pts = []; for (let i = 0; i <= 14; i++) { const x = -0.104 + i * 0.208 / 14; const y = 0.236 - 0.004 * Math.exp(-((x / 0.03) ** 2)) + 0.003 * Math.cos(x * 30); pts.push(V(x, y, SK(x, y) + 0.011)); }
    const bar = taperTube(pts, 0.0105, u => 0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.02)), 60); bar.scale.set(1, 1, 1); g.add(bar);
    for (let i = 0; i < 140; i++) { const x = -0.1 + r() * 0.2; const y = 0.236 + (r() - 0.5) * 0.016; const h = box(0.0016, 0.011 + r() * 0.008, 0.0016, BM, x, y, SK(x, y) + 0.016 + r() * 0.004); h.rotation.set((r() - 0.5) * 0.8, 0, (r() - 0.5) * 1.6 + (x > 0 ? -0.3 : 0.3)); h.castShadow = false; g.add(h); }
  } else if (mode === 'kahl') { // direkt nach dem Wachs (nur die Mitte): zwei buschige Hälften bleiben, Mitte gerötet
    for (const sx of [-1, 1]) { const pts = []; for (let i = 0; i <= 8; i++) { const x = sx * (0.04 + i * 0.064 / 8); const y = 0.236 + 0.003 * Math.cos(x * 30); pts.push(V(x, y, SK(x, y) + 0.011)); }
      g.add(taperTube(pts, 0.0105, u => 0.7 + 0.3 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)), 40));
      for (let i = 0; i < 55; i++) { const x = sx * (0.042 + r() * 0.06); const y = 0.236 + (r() - 0.5) * 0.016; const h = box(0.0016, 0.011 + r() * 0.008, 0.0016, BM, x, y, SK(x, y) + 0.016 + r() * 0.004); h.rotation.set((r() - 0.5) * 0.8, 0, (r() - 0.5) * 1.6 - sx * 0.3); h.castShadow = false; g.add(h); } }
    const pts = []; for (let i = 0; i <= 14; i++) { const x = -0.036 + i * 0.072 / 14; pts.push(V(x, 0.236, SK(x, 0.236) + 0.004)); } const red = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.013, 10, false), new THREE.MeshStandardMaterial({ color: 0xf07a7a, roughness: 0.6, transparent: true, opacity: 0.55 })); red.scale.set(1, 1, 1); g.add(red);
  } else { // zwei sauber geschwungene Brauen, innen etwas kräftiger, außen spitz
    for (const sx of [-1, 1]) { const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; const x = sx * (0.024 + u * 0.082); const y = 0.242 + BROW_DY() + 0.004 * Math.sin(u * Math.PI * 0.9) - 0.009 * u * u; pts.push(V(x, y, SK(x, y) + 0.012)); }
      const b = taperTube(pts, 0.007, u => (0.75 + 0.25 * Math.sin(Math.min(1, u * 2.2) * Math.PI / 2)) * (1 - 0.8 * Math.max(0, (u - 0.6) / 0.4) ** 1.3), 40); g.add(b); } }   // kein y-Scale mehr: der verschob die Brauen nach unten in die Haut (Nils 23.12.)
  U.myBrows = g; return g; }
// Ketchup im Mundwinkel + Krümel (aus addLena, Tag-1-Ekel) bei der gepflegten Lena ausblenden
export function cleanUp(d) { const U = d.userData; U.crumbs && (U.crumbs.visible = false); U.head.children.forEach(c => { if (!c.isMesh) return; const p = c.position; if ((Math.abs(p.x - 0.042) < 0.001 && Math.abs(p.y - 0.078) < 0.001) || (p.z > 0.15 && p.y > 0.015 && p.y < 0.045 && c.geometry?.parameters?.width < 0.01)) c.visible = false; }); }
