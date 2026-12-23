// Lenas Fingernägel (Staffel 2, Nägel-Folge): addNails(d, stil) – stil: 'angekaut' | 'geschnitten' | 'lack' (selbst lackiert, über den Rand) | 'verschmiert' (Brösel war drauf) | 'gel' (Studio: lange Mandelform, Nude-Rosé-Ombré, Glitzer + Akzent-Herz)
// Nägel sitzen auf den Finger-Kapseln aus daniel.js (Achse lokal −y, Spitze bei y ≈ −0,0555, Radius 0,0105); Nagelseite = −z (Handrücken).
import * as THREE from 'three';
const V = (...a) => new THREE.Vector3(...a);
function nailGeo(len, w, th, o = {}) { // flache, gewölbte Nagelplatte; Spitze bei −y; Form: 'rund' | 'eckig' | 'mandel' | 'kaputt'
  const NU = 10, NV = 14, pos = [], idx = [], uv = []; let sd = o.seed ?? 3; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const rag = []; for (let i = 0; i <= NU; i++) rag.push(o.form === 'kaputt' ? (r() - 0.3) * 0.004 : 0);
  for (const side of [1, -1]) for (let j = 0; j <= NV; j++) { const v = j / NV; for (let i = 0; i <= NU; i++) { const u = i / NU - 0.5;
    let hw = w / 2; if (o.form === 'mandel') hw *= v < 0.55 ? 1 : Math.sqrt(Math.max(0, 1 - ((v - 0.55) / 0.45) ** 2)) * 0.95 + 0.05; else if (o.form !== 'eckig') hw *= v < 0.75 ? 1 : Math.sqrt(Math.max(0, 1 - ((v - 0.75) / 0.25) ** 2)) * 0.6 + 0.4;
    if (v < 0.12) hw *= 0.75 + 0.25 * Math.sin(v / 0.12 * Math.PI / 2);
    const x = u * 2 * hw, y = -v * (len + (o.form === 'kaputt' ? rag[i] : 0)); const curve = Math.cos(u * Math.PI) * w * 0.16;
    const z = curve + side * th / 2 * (1 - (2 * u) ** 6); pos.push(x, y, z); uv.push(i / NU, v); } }
  const G = (NU + 1) * (NV + 1); for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + NU + 1; idx.push(a, b, a + 1, b, b + 1, a + 1, G + a, G + a + 1, G + b, G + b, G + a + 1, G + b + 1); }
  for (let j = 0; j < NV; j++) for (const i of [0, NU]) { const a = j * (NU + 1) + i, b = a + NU + 1; idx.push(a, G + a, b, b, G + a, G + b); }
  for (let i = 0; i < NU; i++) { const a = NV * (NU + 1) + i; idx.push(a, a + 1, G + a, a + 1, G + a + 1, G + a); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
function tex(draw, w = 64, h = 128) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; return t; }   // Leinwand oben = Nagelbett, unten = freier Rand
export function addNails(d, stil = 'geschnitten') {
  const U = d.userData; const G = []; let k = 0;
  U.hands.forEach((h, hi) => { const fingers = h.children.filter(c => c.isMesh && c.geometry?.type === 'CapsuleGeometry'); fingers.forEach((f, fi) => { const thumb = fi === fingers.length - 1; k++;
    let len = 0.014, w = 0.0165, th = 0.0022, form = 'rund', mat;
    if (stil === 'angekaut') { len = 0.008 + 0.002 * (k % 3); form = 'kaputt'; mat = new THREE.MeshStandardMaterial({ map: tex((x, W, H) => { x.fillStyle = '#e8c4b0'; x.fillRect(0, 0, W, H); x.fillStyle = '#33241a'; x.fillRect(0, H - 16, W, 16); x.fillStyle = 'rgba(200,90,80,0.5)'; x.fillRect(0, 0, W, 10); }), roughness: 0.6 }); }
    else if (stil === 'geschnitten') { len = 0.0115; mat = new THREE.MeshStandardMaterial({ map: tex((x, W, H) => { x.fillStyle = '#f0cbbd'; x.fillRect(0, 0, W, H); x.fillStyle = '#fbf2ea'; x.fillRect(0, H - 16, W, 16); x.fillStyle = 'rgba(255,255,255,0.5)'; x.beginPath(); x.ellipse(W / 2, 18, W / 2.2, 12, 0, 0, 7); x.fill(); }), roughness: 0.35 }); }
    else if (stil === 'lack' || stil === 'verschmiert') { len = 0.0115; mat = new THREE.MeshPhysicalMaterial({ color: 0xe8306a, roughness: 0.12, clearcoat: 1 });
      if (stil === 'verschmiert') { let q = k * 7919 + 13; const rr = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
        mat = new THREE.MeshPhysicalMaterial({ map: tex((x, W, H) => { x.fillStyle = '#e8306a'; x.fillRect(0, 0, W, H);
          // Schmier-Spur: jeder Nagel anders – unregelmäßiger Wisch durch die Mitte (Lack weggeschoben, Haut-/Nagelton scheint durch), außen fast heil
          const cx = W * (0.3 + rr() * 0.4), ang = (rr() - 0.5) * 1.2, len = H * (0.5 + rr() * 0.5), wd = 10 + rr() * 16; x.save(); x.translate(cx, H * (0.15 + rr() * 0.3)); x.rotate(ang);
          for (let i = 0; i < 26; i++) { const t = i / 25; x.fillStyle = `rgba(${235 + rr() * 15},${190 + rr() * 30},${185 + rr() * 25},${0.35 + 0.5 * Math.sin(t * Math.PI) * rr()})`; x.beginPath(); x.ellipse((rr() - 0.5) * wd * 0.6, t * len, wd * (0.4 + 0.6 * Math.sin(t * Math.PI)) * (0.5 + rr() * 0.5), 5 + rr() * 6, 0, 0, 7); x.fill(); }
          x.strokeStyle = 'rgba(150,20,60,0.7)'; x.lineWidth = 1.5; for (let i = 0; i < 3 + Math.floor(rr() * 4); i++) { x.beginPath(); let px = (rr() - 0.5) * wd, py = rr() * len * 0.3; x.moveTo(px, py); for (let j = 0; j < 5; j++) { px += (rr() - 0.5) * 8; py += 6 + rr() * 10; x.lineTo(px, py); } x.stroke(); }
          x.restore(); if (rr() < 0.6) { x.fillStyle = 'rgba(232,150,58,0.9)'; for (let i = 0; i < 2 + rr() * 3; i++) { x.save(); x.translate(rr() * W, rr() * H); x.rotate(rr() * 3); x.fillRect(0, 0, 1.5, 12 + rr() * 10); x.restore(); } } }), roughness: 0.45, clearcoat: 0.25 }); } }
    else if (stil === 'gel') { len = thumb ? 0.024 : 0.028; w = 0.0172; th = 0.0032; form = 'mandel'; const accent = fi === 2;
      mat = new THREE.MeshPhysicalMaterial({ map: tex((x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f2c6c4'); g.addColorStop(0.55, '#e8a0ac'); g.addColorStop(1, accent ? '#d84a7a' : '#fbeef0'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        if (accent) { x.save(); x.translate(W / 2, H * 0.55); x.scale(1, -1); x.fillStyle = '#ffffff'; x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; x.fillText('♥', 0, 14); x.restore(); } else { for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,240,200,${0.5 + Math.random() * 0.5})`; x.fillRect(Math.random() * W, H * 0.6 + Math.random() * H * 0.4, 2, 2); } } }), roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03 }); }
    const nail = new THREE.Mesh(nailGeo(len, w, th, { form, seed: k }), mat); nail.castShadow = false;
    // Nagelbett beginnt etwas vor der Fingerkuppe, Nagel liegt auf der Rückseite (−z) und zeigt in Fingerrichtung (−y)
    const kurz = stil !== 'gel'; // kurze Nägel: freier Rand genau an der Fingerspitze, Platte folgt der Kuppe
    nail.position.set(0, kurz ? -0.054 + len : -0.034, kurz ? -0.0114 : -0.0112); nail.rotation.set(kurz ? 0.3 : 0.12, 0, 0); nail.scale.z = -1;
    f.add(nail); G.push(nail);
    if (stil === 'angekaut') { const sk = new THREE.Mesh(new THREE.SphereGeometry(0.0028, 8, 6), new THREE.MeshStandardMaterial({ color: 0xd88a7a, roughness: 0.5 })); sk.position.set((k % 2 ? 1 : -1) * 0.006, -0.042, -0.0105); sk.scale.set(1, 0.6, 0.5); f.add(sk); G.push(sk); }
    if (stil === 'lack' && k % 2) { const blob = new THREE.Mesh(new THREE.SphereGeometry(0.005, 10, 8), mat); blob.position.set((k % 4 - 1.5) * 0.004, -0.042 - (k % 3) * 0.002, -0.0108); blob.scale.set(1.2, 0.5, 0.35); f.add(blob); G.push(blob); }
  }); });
  U.nails = G; return G;
}
