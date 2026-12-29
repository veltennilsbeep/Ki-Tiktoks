// Lenas neue Haare (Nils 21.12.: „sauber programmieren“, am Ende Dutt). Ersetzt frisur 'lang' (Röhren-Spaghetti).
// Aufbau: Kappe (Oberkopf, folgt der Schädelform) + breite, überlappende Strähnen-Bahnen mit Dicke, runden Kanten und Strähnen-Textur,
// die über den Kopf laufen und frei fallen; vorne zwei Gesichtssträhnen (Pony seitlich). Stil 'dutt': glatt nach hinten, runder Dutt mit Wicklung.
// Benutzung: Figur mit frisur: 'ohne' anlegen, addLena(d, { haare: false, ... }), dann addHaare(d, { stil: 'offen' | 'dutt', farbe }).
// Kopf-Koordinaten wie daniel.js: Schädel = Ellipsoid um (0, 0,16, 0) mit Radien 0,16 / 0,1696 / 0,16, Augen bei (±0,06 | 0,185 | 0,178).
import * as THREE from 'three';

const V = (...a) => new THREE.Vector3(...a);
const C0 = V(0, 0.16, 0), RX = 0.16, RY = 0.1696;
// Punkt auf der Schädeloberfläche in Richtung (theta: 0 = vorne/+z, π = hinten; elev: Höhe in rad) + Abstand gap
export function onSkull(theta, elev, gap = 0) {
  const d = V(Math.sin(theta) * Math.cos(elev), Math.sin(elev), Math.cos(theta) * Math.cos(elev));
  const t = 1 / Math.sqrt((d.x / RX) ** 2 + (d.y / RY) ** 2 + (d.z / RX) ** 2); return C0.clone().addScaledVector(d, t + gap);
}
// Außen-Normale für Haar-Punkte: über der Kopfmitte vom Schädelzentrum aus, darunter waagerecht von der Achse
const outN = p => V(p.x, Math.max(0, p.y - 0.16) * 0.9, p.z).normalize();

// ---------- Strähnen-Textur ----------
function hairTex(col, o = {}) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d');
  const base = new THREE.Color(col), dark = base.clone().multiplyScalar(0.62), light = base.clone().lerp(new THREE.Color(0xfff2d0), 0.38);
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#' + dark.getHexString()); g.addColorStop(0.14, '#' + base.getHexString()); g.addColorStop(1, '#' + base.clone().multiplyScalar(0.92).getHexString());
  x.fillStyle = g; x.fillRect(0, 0, 256, 512);
  let sd = o.seed ?? 3; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let i = 0; i < 520; i++) { const u = r() * 256, w = 0.6 + r() * 1.6, lt = r() < 0.5; x.strokeStyle = `rgba(${lt ? '255,246,220' : '70,40,10'},${0.06 + r() * 0.14})`; x.lineWidth = w;
    x.beginPath(); x.moveTo(u, 0); const wob = (r() - 0.5) * 10; x.bezierCurveTo(u + wob, 170, u - wob, 340, u + wob * 0.5, 512); x.stroke(); }
  // Glanzband (dezent, wie Licht auf glattem Haar)
  if (o.glanz !== false) { const gb = x.createLinearGradient(0, 120, 0, 230); gb.addColorStop(0, 'rgba(255,248,225,0)'); gb.addColorStop(0.5, `rgba(${Math.round(light.r * 255)},${Math.round(light.g * 255)},${Math.round(light.b * 255)},0.28)`); gb.addColorStop(1, 'rgba(255,248,225,0)');
    x.fillStyle = gb; x.fillRect(0, 120, 256, 110); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
export function hairMat(col, o = {}) { return new THREE.MeshStandardMaterial({ map: hairTex(col, o), roughness: 0.5, metalness: 0.0, envMapIntensity: 0.6, side: THREE.DoubleSide }); }

// ---------- Bahn mit Dicke (geschlossener Körper: außen, innen, Ränder) ----------
// curve: Punkte der Mittellinie; width(s), thick(s); n0/n1 Segmente
export function lockGeo(pts, width, thick, o = {}) {
  const cur = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); const NS = o.ns ?? 28, NW = o.nw ?? 8;
  const pos = [], uv = [], idx = []; const P = [], N = [], B = [];
  for (let i = 0; i <= NS; i++) { const s = i / NS; const p = cur.getPoint(s), T = cur.getTangent(s); let n = (o.normal ? o.normal(p, s) : outN(p)); n = n.sub(T.clone().multiplyScalar(n.dot(T))).normalize(); const b = V().crossVectors(T, n).normalize(); P.push(p); N.push(n); B.push(b); }
  const ring = (side) => { // side +1 außen, −1 innen
    for (let i = 0; i <= NS; i++) { const s = i / NS, w = width(s), th = thick(s);
      for (let j = 0; j <= NW; j++) { const q = j / NW - 0.5; const round = Math.sqrt(Math.max(0, 1 - (2 * q) ** 2)); // runde Kanten
        const p = P[i].clone().addScaledVector(B[i], q * w).addScaledVector(N[i], side * th * 0.5 * (0.25 + 0.75 * round) + (o.bulge ?? 0.003) * round);
        if (o.curl) p.addScaledVector(N[i], o.curl(s, q));
        pos.push(p.x, p.y, p.z); uv.push((o.u0 ?? 0) + (q + 0.5) * (o.uw ?? 0.25), 1 - s); } } };
  ring(1); ring(-1); const G = (NS + 1) * (NW + 1);
  for (let i = 0; i < NS; i++) for (let j = 0; j < NW; j++) { const a = i * (NW + 1) + j, b = a + NW + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1); idx.push(G + a, G + a + 1, G + b, G + b, G + a + 1, G + b + 1); }
  // Ränder (links/rechts/oben/unten) schließen
  for (let i = 0; i < NS; i++) { for (const j of [0, NW]) { const a = i * (NW + 1) + j, b = a + NW + 1; if (j === 0) idx.push(a, G + a, b, b, G + a, G + b); else idx.push(a, b, G + a, b, G + b, G + a); } }
  for (const i of [0, NS]) for (let j = 0; j < NW; j++) { const a = i * (NW + 1) + j; if (i === 0) idx.push(a, a + 1, G + a, a + 1, G + a + 1, G + a); else idx.push(a, G + a, a + 1, a + 1, G + a, G + a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------- Kappe (Oberkopf) ----------
export function capGeo(gap, hair, pole = null, lowGap = 0) { // hair(theta) = Höhe (elev) der Haarlinie; pole = Richtung, von der die Strähnen ausgehen (Dutt)
  const NU = 72, NV = 22, pos = [], uv = [], idx = [];
  for (let i = 0; i <= NU; i++) { const th = i / NU * Math.PI * 2; const e0 = hair(th);
    for (let j = 0; j <= NV; j++) { const v = j / NV; const elev = Math.PI / 2 - (Math.PI / 2 - e0) * v; const p = onSkull(th, elev, gap * (0.6 + 0.4 * Math.sin(v * Math.PI / 2 + 0.6)) + lowGap * smooth(0.2, -0.45, elev));
      pos.push(p.x, p.y, p.z);
      if (pole) { const dir = p.clone().sub(C0).normalize(); const ang = Math.acos(Math.max(-1, Math.min(1, dir.dot(pole)))); const ref = V(0, -1, 0).sub(pole.clone().multiplyScalar(-pole.y)).normalize(), ref2 = V().crossVectors(pole, ref);
        const pr = dir.clone().sub(pole.clone().multiplyScalar(dir.dot(pole))); const az = Math.atan2(pr.dot(ref2), pr.dot(ref)); uv.push((az / Math.PI + 1) * 3, Math.min(1, ang / 2.2)); }
      else uv.push(i / NU * 4, v * 0.45); } }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

export function addHaare(d, o = {}) {
  const U = d.userData, H = U.head; const stil = o.stil ?? 'offen'; const col = o.farbe ?? 0xd6a24a;
  const G = new THREE.Group(); G.name = 'Haare_' + stil; H.add(G); U.haare = G; U.hairBack = U.hairBack || new THREE.Group();
  const mat = hairMat(col), matCap = hairMat(col, { glanz: true, seed: 9 });
  const add = (geo, m = mat) => { const me = new THREE.Mesh(geo, m); me.castShadow = true; me.receiveShadow = true; G.add(me); return me; };
  if (stil === 'offen') {
    // Haarlinie: vorne hoch (Stirn frei), an den Seiten über den Ohren tiefer, hinten im Nacken
    const line = th => { const f = Math.cos(th); return 0.62 * smooth(0.3, 0.95, f) + 0.2 - 0.6 * smooth(-0.1, -1, f); };
    add(capGeo(0.007, line), matCap);
    // Strähnen-Bahnen rundherum (Gesicht frei): Start am Oberkopf unter der Kappe, über die Kopfform, dann frei fallend
    const NL = 13, A0 = 0.95, A1 = Math.PI * 2 - 0.95;
    for (let k = 0; k < NL; k++) { const th = A0 + (A1 - A0) * k / (NL - 1); const back = -Math.cos(th); // 1 hinten, ~−0,6 vorne-seitlich
      const gap = 0.006 + (k % 2) * 0.006; const yEnd = -0.03 - 0.1 * smooth(-0.6, 0.9, back) + 0.012 * Math.sin(k * 2.3);
      const e = onSkull(th, 0.0, gap + 0.008); const out = V(e.x, 0, e.z).normalize();
      const pts = [onSkull(th, 1.15, gap - 0.004), onSkull(th, 0.75, gap), onSkull(th, 0.32, gap + 0.004), e,
        V(e.x, 0.06, e.z).addScaledVector(out, 0.012), V(e.x, yEnd + 0.04, e.z).addScaledVector(out, 0.018), V(e.x, yEnd, e.z).addScaledVector(out, 0.006)];
      add(lockGeo(pts, s => 0.05 + 0.055 * smooth(0, 0.35, s) - 0.035 * smooth(0.82, 1, s), s => 0.016 * (1 - 0.6 * smooth(0.85, 1, s)), { u0: k * 0.31, uw: 0.3, curl: (s, q) => 0.006 * smooth(0.8, 1, s) * (1 - 4 * q * q) }));
    }
    // Gesichtssträhnen vorne (seitlicher Pony): vom Scheitel über die Stirn-Ecke an der Schläfe vorbei bis zur Wange
    for (const sx of [-1, 1]) { const T0 = sx * 0.12, pts = [onSkull(T0, 1.2, 0.008), onSkull(sx * 0.45, 0.85, 0.012), onSkull(sx * 0.78, 0.5, 0.014), onSkull(sx * 0.92, 0.12, 0.016), onSkull(sx * 0.95, -0.32, 0.02)];
      pts[4].y = 0.02; const fl = add(lockGeo(pts, s => 0.045 + 0.02 * smooth(0, 0.4, s) - 0.03 * smooth(0.8, 1, s), s => 0.014 * (1 - 0.5 * smooth(0.85, 1, s)), { u0: sx > 0 ? 0.2 : 0.7, uw: 0.2 })); fl.userData.vorne = true; }
    // Scheitel (leicht seitlich) als feine dunklere Linie auf der Kappe
    const part = new THREE.Mesh(lockGeo([onSkull(-0.08, 1.28, 0.0085), onSkull(-0.1, 1.05, 0.0085), onSkull(-0.12, 0.92, 0.0085)], () => 0.004, () => 0.0005, { bulge: 0 }), new THREE.MeshStandardMaterial({ color: new THREE.Color(col).multiplyScalar(0.55), roughness: 0.8 }));
    G.add(part);
  } else if (stil === 'dutt') {
    // Nils 23.12.: Dutt richtig 3D – einzelne gekämmte Strähnen als Geometrie (Rillen + Schatten), Dutt weiter oben, pinke Schleife, dicke Korkenzieher-Locken vorne
    const BUN = V(0, 0.335, -0.075); const pole = BUN.clone().sub(C0).normalize();
    const line = th => { const f = Math.cos(th); return -0.05 + 0.85 * smooth(0.3, 0.95, f) - 0.45 * smooth(0.1, -0.5, f) - 0.3 * smooth(-0.4, -1, f); };
    add(capGeo(0.0055, line, pole, 0.018), hairMat(new THREE.Color(col).multiplyScalar(0.78).getHex(), { glanz: false, seed: 5 }));   // dunklere Grundschicht = Schatten zwischen den Strähnen
    const dirToSkull = (dir, gap) => { const th = Math.atan2(dir.x, dir.z), el = Math.asin(Math.max(-1, Math.min(1, dir.y))); return onSkull(th, el, gap + 0.018 * smooth(0.2, -0.45, el)); };
    const slerpDir = (a2, b2, t) => { const om = Math.acos(Math.max(-1, Math.min(1, a2.dot(b2)))); if (om < 1e-4) return a2.clone(); return a2.clone().multiplyScalar(Math.sin((1 - t) * om) / Math.sin(om)).addScaledVector(b2, Math.sin(t * om) / Math.sin(om)).normalize(); };
    const NK = 34; const matS = hairMat(col, { glanz: true, seed: 11 });
    for (let k = 0; k < NK; k++) { const th = k / NK * Math.PI * 2 + 0.05; const e0 = line(th) + 0.09; const d0 = V(Math.sin(th) * Math.cos(e0), Math.sin(e0), Math.cos(th) * Math.cos(e0)).normalize();
      const pts = []; const stop = 0.82 - 0.04 * (k % 3); for (let i = 0; i <= 12; i++) { const t = i / 12 * stop; const dir = slerpDir(d0, pole, t); pts.push(dirToSkull(dir, 0.004 + 0.006 * smooth(0, 0.25, t / stop) + 0.002 * Math.sin(t * Math.PI) + (k % 2) * 0.002)); }
      const back = -Math.cos(th);
      add(lockGeo(pts, s2 => (0.034 + 0.006 * back) * (0.55 + 0.45 * smooth(0, 0.18, s2)) * (1 - 0.55 * smooth(0.55, 1, s2)), s2 => 0.0055 * smooth(0, 0.2, s2) * (1 - 0.4 * smooth(0.7, 1, s2)) + 0.001, { normal: p2 => p2.clone().sub(C0).normalize(), bulge: 0.003, u0: k * 0.23, uw: 0.22, ns: 24, nw: 6 }), matS); }
    // Dutt: Kern + spiralförmig gewickelte Strähne (echte Windungen mit Rillen) + Haargummi
    const bunG = new THREE.Group(); bunG.position.copy(BUN); bunG.lookAt(BUN.clone().add(pole)); G.add(bunG);   // lokale +z = vom Kopf weg
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.052, 32, 20), mat); core.scale.set(1, 1, 0.8); core.position.z = 0.03; core.castShadow = true; bunG.add(core);
    { const sp = []; const TURNS = 3.2; for (let i = 0; i <= 160; i++) { const t = i / 160; const a2 = t * TURNS * Math.PI * 2; const r2 = 0.056 - 0.04 * t; sp.push(V(Math.cos(a2) * r2, Math.sin(a2) * r2, 0.012 + 0.058 * t * (1 - 0.35 * t))); }
      const cur = new THREE.CatmullRomCurve3(sp); const tg = new THREE.TubeGeometry(cur, 320, 1, 12, false); const pa = tg.attributes.position;
      for (let i = 0; i < pa.count; i++) { const seg = Math.floor(i / 13) / 320; const c = cur.getPoint(seg); const v = V(pa.getX(i), pa.getY(i), pa.getZ(i)); const rr = 0.019 - 0.009 * seg; v.sub(c).multiplyScalar(rr).add(c); pa.setXYZ(i, v.x, v.y, v.z); }
      const uvA = tg.attributes.uv; for (let i = 0; i < uvA.count; i++) uvA.setXY(i, uvA.getY(i) * 0.5, uvA.getX(i) * 18); tg.computeVertexNormals(); const tm = new THREE.Mesh(tg, hairMat(col, { glanz: true, seed: 17 })); tm.castShadow = true; tm.receiveShadow = true; bunG.add(tm); }
    const el = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.006, 8, 36), new THREE.MeshStandardMaterial({ color: o.gummi ?? 0xe8508a, roughness: 0.45 })); el.position.z = 0.006; bunG.add(el);
    // pinke Schleife am Dutt (unten/hinten): zwei Schlaufen, Knoten, zwei Bänder
    { const pm = new THREE.MeshPhysicalMaterial({ color: o.schleife ?? 0xf0649a, roughness: 0.35, sheen: 1, sheenColor: new THREE.Color(0xffc0d8), sheenRoughness: 0.4 });
      const bow = new THREE.Group(); bunG.add(bow); bow.position.set(0, -0.058, 0.018); bow.rotation.x = 0.35;
      for (const sx of [-1, 1]) { const lp = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0085, 12, 32), pm); lp.scale.set(1.25, 0.75, 0.55); lp.position.set(sx * 0.03, 0, 0); lp.rotation.z = sx * 0.25; lp.castShadow = true; bow.add(lp);
        const tail = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.05, 0.004), pm); tail.position.set(sx * 0.012, -0.03, 0.002); tail.rotation.z = sx * 0.35; tail.castShadow = true; bow.add(tail); }
      const kn = new THREE.Mesh(new THREE.SphereGeometry(0.012, 16, 12), pm); kn.scale.set(1, 1.15, 0.8); bow.add(kn); }
    // zwei dicke Korkenzieher-Locken an den Schläfen (Spirale um eine leicht geschwungene Achse, zur Spitze dünner)
    for (const sx of [-1, 1]) { const top = onSkull(sx * 1.02, 0.42, 0.014), bot = V(sx * 0.175, -0.035, 0.07); const pts = [];
      const N = 140, TURNS = 4.5; for (let i = 0; i <= N; i++) { const t = i / N; const ax = top.clone().lerp(bot, t); ax.x += sx * 0.012 * Math.sin(t * Math.PI); const r2 = 0.004 + 0.012 * smooth(0, 0.2, t) * (1 - 0.3 * t); const a2 = t * TURNS * Math.PI * 2;
        pts.push(ax.add(V(Math.cos(a2) * r2 * sx, 0, Math.sin(a2) * r2))); }
      const cur = new THREE.CatmullRomCurve3(pts); const tg = new THREE.TubeGeometry(cur, 280, 1, 10, false); const pa = tg.attributes.position;
      for (let i = 0; i < pa.count; i++) { const seg = Math.floor(i / 11) / 280; const c = cur.getPoint(seg); const v = V(pa.getX(i), pa.getY(i), pa.getZ(i)); const rr = 0.0085 * (1 - 0.5 * seg); v.sub(c).multiplyScalar(rr).add(c); pa.setXYZ(i, v.x, v.y, v.z); }
      const uvL = tg.attributes.uv; for (let i = 0; i < uvL.count; i++) uvL.setXY(i, uvL.getY(i) * 0.35, uvL.getX(i) * 6); tg.computeVertexNormals(); const lm = add(tg, hairMat(col, { glanz: true, seed: 23 + (sx > 0 ? 1 : 0) })); lm.userData.vorne = true; }   // Strähnen-Textur läuft entlang der Locke (Nils 23.12.)
  }
  // Kapuze auf: alles außer den Gesichtssträhnen ausblenden (sonst sticht das Haar durch die Kapuze)
  if (U.setHood && !U._setHoodAlt) { U._setHoodAlt = U.setHood; U.setHood = up => { U._setHoodAlt(up); G.children.forEach(m => { m.visible = !up || !!m.userData.vorne; }); };
    U.setHood(U.hoodUp ? U.hoodUp.visible : false); }
  return G;
}
