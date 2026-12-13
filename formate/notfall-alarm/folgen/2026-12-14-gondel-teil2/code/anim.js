// ================= ANIMATION 2 (Nils 13.12.: Bewegungen immer clean und natürlich) =================
// walker2: positions from a monotone spline, but the gait is driven by the DISTANCE walked (feet don't slide),
// heading = smoothed velocity, standing direction = smoothed face target (no snapping), idle breathing + sway,
// head turns towards the camera within neck limits, hand gestures while talking.
const ANIM = [];
function gait(p, ph, amt, run){
  const A = 0.46 + 0.34*run, K = 0.78 + 0.62*run;
  p.legs.forEach((L,i)=>{ const s = Math.sin(ph + i*Math.PI), c = Math.cos(ph + i*Math.PI);
    L.th.rotation.set(-s*A*amt - 0.18*run*amt, 0, 0);                    // thigh: forward when s>0, runner leans into it
    L.kn.rotation.set((Math.max(0, c)*K + 0.08 + 0.25*run)*amt, 0, 0); });   // knee bends while the leg swings forward
  p.arms.forEach((Ar,i)=>{ const s = Math.sin(ph + i*Math.PI);
    Ar.up.rotation.set(s*(0.32 + 0.55*run)*amt, 0, (i ? 1 : -1)*(0.07 + 0.06*run*amt));   // opposite arm to the leg
    Ar.lo.rotation.set(-(0.22 + 1.0*run)*amt, 0, 0); });
  return (0.018 + 0.045*run)*amt*Math.abs(Math.cos(ph)) - 0.03*run*amt;    // bob: high at mid-stance
}
function walker2(p, keys, {face=null, stride=1.3, runAt=2.8, name=null, lookCam=true, headH=1.45, still=null}={}){
  const P = mono(keys); const t0 = keys[0][0], t1 = keys[keys.length-1][0];
  const DT = 1/120, N = Math.ceil((t1-t0)/DT) + 2; const S = new Float32Array(N); let pv = P(t0);
  for (let i=1;i<N;i++){ const c = P(t0 + i*DT); S[i] = S[i-1] + Math.hypot(c[1]-pv[1], c[3]-pv[3]); pv = c; }
  const dist = t=>{ const u = (Math.min(Math.max(t,t0),t1)-t0)/DT; const i = Math.min(Math.floor(u), N-2); return S[i] + (S[i+1]-S[i])*(u-i); };
  const faceAng = (t,a)=>{ const f = face ? face(t) : [camera.position.x, camera.position.z]; return Math.atan2(f[0]-a[1], f[1]-a[3]); };
  p.__P = P; p.__name = name;
  ANIM.push(t=>{ const a = P(t); const sp = (dist(t+0.09)-dist(t-0.09))/0.18;
    const st = still && still(t); const amt = st ? 0 : clamp01((sp-0.08)/0.8), run = st ? 0 : clamp01((sp - runAt*0.75)/(runAt*0.5));
    const b = P(t+0.18), c = P(t-0.18); const mvLen = Math.hypot(b[1]-c[1], b[3]-c[3]);
    let fx=0, fz=0; for (let k=0;k<7;k++){ const tt = t - k*0.07; const an = faceAng(tt, P(tt)); fx += Math.sin(an); fz += Math.cos(an); }
    const fa = Math.atan2(fx, fz); const w = st ? 0 : clamp01((sp-0.25)/0.6);
    const ang = mvLen > 0.03 ? angLerp(fa, Math.atan2(b[1]-c[1], b[3]-c[3]), w) : fa;
    const bob = gait(p, dist(t)/p.__stride*2*Math.PI, amt, run);
    const idle = 1 - amt;
    p.g.position.set(a[1], a[2] + bob, a[3]);
    p.g.rotation.set((0.035*amt + 0.13*run), ang, idle*0.012*Math.sin(t*0.9 + a[1]));
    p.torso.scale.y = 1 + idle*0.012*Math.sin(t*2.1 + a[3]);
    if (idle > 0.01){ p.arms.forEach((Ar,i)=>{ Ar.up.rotation.x = Ar.up.rotation.x*(1-idle) + idle*(0.04*Math.sin(t*1.3+i)); Ar.up.rotation.z = (i?1:-1)*(0.1 + 0.02*Math.sin(t*1.1)); Ar.lo.rotation.x = Ar.lo.rotation.x*(1-idle) - idle*0.18; }); }
    // talking: right hand gestures a little
    if (name){ let talk = 0; for (const [who,s,e] of LINES) if (who===name) talk = Math.max(talk, win(t, s, e+0.2, 0.3));
      if (talk > 0.01 && amt < 0.4){ const g = talk*(1-amt);
        p.arms[1].up.rotation.x += g*(-0.42 - 0.18*Math.sin(t*3.7)); p.arms[1].up.rotation.z += g*0.12; p.arms[1].lo.rotation.x += g*(-0.85 - 0.25*Math.sin(t*5.1+0.7));
        p.arms[0].up.rotation.x += g*(-0.12 - 0.08*Math.sin(t*2.9+1.3)); p.arms[0].lo.rotation.x += g*(-0.35); } }
    // head: towards the camera within neck limits (only when not running)
    if (lookCam){ const dx = camera.position.x - a[1], dz = camera.position.z - a[3]; let d = Math.atan2(dx, dz) - ang; d = Math.atan2(Math.sin(d), Math.cos(d));
      const k = (1-run)*(p.__look ?? 1); const pitch = Math.atan2(camera.position.y - (a[2] + headH), Math.hypot(dx, dz));
      p.head.rotation.set(-clamp01(Math.abs(pitch)/0.6)*Math.sign(pitch)*0.35*k, Math.max(-0.75, Math.min(0.75, d))*k, 0); }
    p.__amt = amt; p.__run = run; });
  p.__stride = stride;
  return P;
}
