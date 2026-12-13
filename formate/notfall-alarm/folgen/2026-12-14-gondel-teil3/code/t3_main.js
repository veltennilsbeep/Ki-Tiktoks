// ================= DIE GONDEL TEIL 3 (Finale): Liftstation -> Sessellift im Dunkeln -> Mittelstation -> Videoanruf / Rückblende =================
UPD.push(t=>{ for (const f of ANIM) f(t); });
const PX = GW.PULT.x, PZ = GW.PULT.z, CY = LS.Y+0.62;
const T_GRAB = 0.4, T_KICKF = EV.KICK - 0.5, T_LIFT = EV.LIFT, T_BOARD = EV.BOARD;
const T_OUT = T_LIFT + 0.15;                           // Ben crawls out from under the desk
const T_UP = T_OUT + 0.7;                            // stands up
const T_LINE = T_BOARD - 1.4;                         // reaches the boarding line
const T_FLASH0 = LN.t08[0] + 2.2, T_FLASH1 = T_FLASH0 + 1.8;   // flashback: hotel TV shows the webcam
const T_ACC = LN.r01[0] - 0.3;                        // video call accepted
const v3 = (x,y,z)=>new THREE.Vector3(x,y,z);
// ---------- parked gondola cabins (as in Teil 2) ----------
{ const LIN = GW.ST.X1-GW.ST.XT; GW.CABS.forEach((c,i)=>{ const s = 1.0 + i*3.4; const q = railPt(s); let rot = s<LIN ? R : (s<LIN+R*GW.ST.RT ? R-(s-LIN)/GW.ST.RT : 0); c.g.position.set(q[0],q[1],q[2]); c.g.rotation.y=rot; c.g.visible = q[0] < GW.ST.X1+0.5; }); }
// ---------- the snowmobile, parked where Ben left it ----------
SM.g.position.set(95.3, gh(95.3,19.0), 19.0); SM.g.rotation.set(0, -2.95, 0); SM.on(0); SM.scr.material.map = PHONE_TEX[0];

// ================= THE CHAIRLIFT: detachable chairs, slow in the stations, stops when Ben arrives =================
const sm3 = x=>{ x=Math.min(Math.max(x,0),1); return x*x*(3-2*x); };
function zoneW(s){ s = ((s%LTOT)+LTOT)%LTOT; if (s>LTOT/2) s-=LTOT;
  const a = sm3((s+LARC+7)/3)*(1-sm3((s-4)/3)); const b = 0.85*sm3((s-(LIN-8))/3)*(1-sm3((s-(LIN+LARC+4))/3)); return Math.max(a,b); }
const VL = 6.5, DT = 0.005;
const lineV = (t, stop)=> VL*sm3((t-T_LIFT)/1.5) * (stop===null ? 1 : 1-sm3((t-stop)/0.8));
function simChair(s0, T, stop){ let s=s0; const out=[s0]; for (let t=0; t<T; t+=DT){ s += lineV(t,stop)*(1-0.75*zoneW(s))*DT; out.push(s); } return out; }
let S0 = -40, S1 = 2; for (let k=0;k<40;k++){ const m=(S0+S1)/2; const tr=simChair(m, T_BOARD, null); if (tr[tr.length-1] < 2.0) S0=m; else S1=m; }
const BEN_S0 = S0;
let T_STOP = null; { const tr = simChair(BEN_S0, DUR+1, null); for (let i=0;i<tr.length;i++) if (tr[i] >= LIN-2.6){ T_STOP = i*DT; break; } }
const SPC = LTOT/GW.CH.length;
const TRACKS = GW.CH.map((c,i)=> simChair(BEN_S0 + i*SPC, DUR+1, T_STOP));
const chS = (i,t)=>{ const tr=TRACKS[i]; const u=Math.min(Math.max(t,0)/DT, tr.length-1.001); const k=Math.floor(u); return tr[k]+(tr[k+1]-tr[k])*(u-k); };
console.log('T3 lift: stop', T_STOP && T_STOP.toFixed(2), 'board s', chS(0,T_BOARD).toFixed(2), 'final x', (LXT+chS(0,DUR)).toFixed(2));
const BEN = 0; const benCh = GW.CH[BEN];
// Ben's bar: up -> down after boarding -> lifted by the Bergwacht
const BAR_UP = 1.45, BAR_DN = -0.35;
const T_BARUP = LN.b01[0] + 0.15;
UPD.push(t=>{ GW.CH.forEach((c,i)=>{ const s = chS(i,t); const q = GW.linePt(s); c.g.position.set(q[0],q[1],q[2]); c.g.rotation.y = q[3];
    // a chair swings a little when it accelerates / leaves the bullwheel
    const a = (chS(i,t+0.35) - 2*chS(i,t) + chS(i,t-0.35))/0.1225; c.g.rotation.order='YXZ'; c.g.rotation.x = Math.max(-0.08, Math.min(0.08, -a*0.01)) + 0.015*Math.sin(t*1.3+i);
    c.bar.rotation.x = BAR_UP; });
  const dn = ease((t-T_BOARD-0.55)/0.6), up = ease((t-T_BARUP)/0.6); benCh.bar.rotation.x = lerp(lerp(BAR_UP, BAR_DN, dn), BAR_UP, up);
  benCh.g.rotation.z = (t>T_BOARD ? 0.025*Math.sin(t*1.7)*(1-ease((t-T_STOP)/1.0)) : 0) + (t>T_BOARD && t<T_BOARD+1.2 ? 0.05*Math.sin((t-T_BOARD)*7)*(1-(t-T_BOARD)/1.2) : 0); });
// lights on + lift rattles to life at T_LIFT
UPD.push(t=>{ const k = t < T_LIFT ? 0 : (t < T_LIFT+0.25 ? ((Math.sin(t*90)>0)?0.9:0.2) : 1); GW.lsLight(k); });
GW.msOn = t=>1;
GW.MSX.beacons.forEach(b=>b.scale.setScalar(1.8));
UPD.push(t=>{ GW.MSX.blues.forEach(L=>{ L.intensity *= 2.6; L.distance = 26; }); GW.MSX.floods.forEach(s=>{ s.intensity = 90; }); });
// floodlights at the Mittelstation aim at where the groomer stops
const GR_STOP = [151.5, 16.6];
GW.MSX.floods.forEach(sp=>{ sp.target.position.set(GR_STOP[0], gh(GR_STOP[0],GR_STOP[1]), GR_STOP[1]); sp.target.updateMatrixWorld(); });

// ================= CHARACTERS =================
// --- the groomer driver (as in Teil 2) ---
const fahr = person({adult:true, seated:false, hairStyle:'short', hairCol:'#4a3020', skin:'#e6b48e', shirt:'#2a2d33', jacket:'#2a2d33', pants:'#2a3140', shoes:'#2a2018', face:{mouth:'closed', brows:'neutral', look:[0,0]}});
fahr.torso.scale.set(1.18,1.05,1.12); world.add(fahr.g); mouthFor(fahr,'fahr'); blinks(fahr,3.5,0.9);
{ const vest = mesh(cap(0.168,0.24), toon('#d8f02a',{emissive:'#b8d01a',emissiveIntensity:0.12})); vest.scale.set(1.08,1.0,0.78); vest.position.y=0.8; fahr.g.add(vest); vest.scale.multiply(new THREE.Vector3(1.18,1.05,1.12));
  for (const y of [0.72,0.86]){ const st=mesh(new THREE.CylinderGeometry(0.171,0.171,0.035,32,1,true),toon('#e8e8e8',{emissive:'#ffffff',emissiveIntensity:0.5,side:THREE.DoubleSide})); st.scale.set(1.27,1,0.875); st.position.y=y; fahr.g.add(st); }
  const beanie = mesh(new THREE.SphereGeometry(0.142,20,12,0,R*2,0,R*0.5),'#c25a1a'); beanie.position.y=0.03; fahr.head.add(beanie); const rim=mesh(new THREE.TorusGeometry(0.135,0.02,8,24),'#c25a1a'); rim.rotation.x=R/2; rim.position.y=0.04; fahr.head.add(rim);
  const beard = mesh(sph(0.1),'#4a3020'); beard.scale.set(1.1,0.75,0.75); beard.position.set(0,-0.08,0.07); fahr.head.add(beard); const mus=mesh(cap(0.015,0.06),'#4a3020'); mus.rotation.z=R/2; mus.position.set(0,-0.04,0.13); fahr.head.add(mus);
  RBX(0.07,0.12,0.04,0.012,'#1b1b22',-0.1,0.9,0.15,{},fahr.g); B(0.01,0.1,0.01,'#1b1b22',-0.12,1.0,0.15,{},fahr.g); }
// path: crouched at the desk -> knocked back -> up -> sidestep east -> across behind the returning chair -> grabs at Ben's chair -> runs to the groomer
const FZ = 30.05;
const FK = [[0,94.5,LS.Y,FZ],[T_KICKF,94.5,LS.Y,FZ],[T_KICKF+0.35,94.55,LS.Y,FZ-0.18],[T_LIFT+0.6,94.6,LS.Y,FZ-0.18],[T_LIFT+1.6,95.6,LS.Y,30.0],[T_LIFT+2.5,95.7,LS.Y,28.4],
  [T_BOARD-0.1,94.6,LS.Y,27.2],[T_BOARD+0.7,93.9,LS.Y,27.05],[T_BOARD+1.3,93.9,LS.Y,27.05],[T_BOARD+2.4,95.3,LS.Y,25.1],[T_BOARD+3.3,96.4,LS.Y,23.7],[T_BOARD+4.1,97.6,gh(97.6,22.0),22.0],[DUR+1,97.6,gh(97.6,22.0),22.0]];
const T_FAHR_IN = T_BOARD+4.3;
walker2(fahr, FK, {name:'fahr', stride:1.5, runAt:2.4, still:t=>t<T_LIFT+0.7, face:t=> t<T_LIFT+0.4 ? [PX, PZ] : (t<T_BOARD+1.4 ? [benCh.g.position.x, benCh.g.position.z] : [97.4,19.2])});
const fhand = new THREE.Vector3();
UPD.push(t=>{ fahr.g.visible = t < T_FAHR_IN; const a=fahr.__P(t); fahr.g.position.y = Math.max(a[2], gh(a[1],a[3])) + (fahr.g.position.y - a[2]);
  // crouch at the desk, reaching in; knocked onto his backside by the kick; back up when the lift starts
  const cr = 1 - ease((t-T_LIFT-0.15)/0.55); const fall = win(t, T_KICKF+0.05, T_LIFT+0.7, 0.25);
  if (cr>0){ fahr.legs.forEach((L,i)=>{ L.th.rotation.set((-1.45-0.25*fall)*cr - (i?0.15:0)*cr,0,(i?1:-1)*0.18*cr); L.kn.rotation.set((2.25-0.9*fall)*cr,0,0); }); fahr.g.position.y -= (0.5+0.12*fall)*cr; fahr.g.rotation.x += (0.32 - 0.62*fall)*cr; }
  // right hand reaches into the kneehole and holds Ben's boot
  const reach = win(t, -0.5, T_KICKF+0.1, 0.25)*(1-fall);
  if (reach>0.01){ fahr.arms[0].up.rotation.set(-1.15*reach,0,-0.05*reach); fahr.arms[0].lo.rotation.set(-0.35*reach,0,0); fahr.arms[1].up.rotation.set(-0.6*reach,0,0.2*reach); }
  if (fall>0.01){ fahr.arms[0].up.rotation.x += -0.6*fall; fahr.arms[1].up.rotation.x += -0.6*fall; fahr.arms[0].up.rotation.z += -0.5*fall; fahr.arms[1].up.rotation.z += 0.5*fall; }
  // grabs into thin air as the chair glides away
  const gr = win(t, T_BOARD+0.3, T_BOARD+1.5, 0.3); if (gr>0.01){ fahr.arms[0].up.rotation.set(-1.9*gr,0,-0.3*gr); fahr.arms[0].lo.rotation.set(-0.2*gr,0,0); }
  const shout = win(t, T_LIFT, T_LIFT+1.2, 0.2); if (shout>0.01) fahr.head.rotation.x += -0.25*shout;
  fahr.face.brow(0.7); });
fahr.arms[0].hand.updateMatrixWorld();
// --- "Toni" (fake) and the driver at the Mittelstation: climb out of the groomer, hands up ---
const toni = person({adult:true, seated:false, hairStyle:'short', hairCol:'#2a2018', skin:SKIN.light, shirt:'#c8202a', jacket:'#c8202a', pants:'#1b1b22', shoes:'#2a2d33', face:{mouth:'closed', brows:'neutral', look:[0,0]}});
toni.torso.scale.set(1.3,1.08,1.22); world.add(toni.g); blinks(toni,3.3,0.4); toni.arms.forEach(A=>A.up.children[0].scale.set(1.25,1.0,1.25));
{ const hel = mesh(new THREE.SphereGeometry(0.152,24,14,0,R*2,0,R*0.55),'#f2f2f2'); hel.position.y=0.02; toni.head.add(hel);
  const scar = B(0.006,0.05,0.004,'#8a3a3a',0.04,-0.085,0.125,{},toni.head); scar.rotation.z=0.4; }
const fahr2 = person({adult:true, seated:false, hairStyle:'short', hairCol:'#4a3020', skin:'#e6b48e', shirt:'#2a2d33', jacket:'#2a2d33', pants:'#2a3140', shoes:'#2a2018', face:{mouth:'closed', brows:'neutral', look:[0,0]}});
fahr2.torso.scale.set(1.18,1.05,1.12); world.add(fahr2.g); blinks(fahr2,3.1,0.2);
{ const vest = mesh(cap(0.168,0.24), toon('#d8f02a',{emissive:'#b8d01a',emissiveIntensity:0.12})); vest.scale.set(1.27,1.05,0.87); vest.position.y=0.8; fahr2.g.add(vest);
  const beanie = mesh(new THREE.SphereGeometry(0.142,20,12,0,R*2,0,R*0.5),'#c25a1a'); beanie.position.y=0.03; fahr2.head.add(beanie);
  const beard = mesh(sph(0.1),'#4a3020'); beard.scale.set(1.1,0.75,0.75); beard.position.set(0,-0.08,0.07); fahr2.head.add(beard); }
const T_HANDS = LN.b01[0] + 1.6;
const GX = GR_STOP[0], GZ0 = GR_STOP[1];
walker2(toni, [[0,151.2,0,13.2],[T_HANDS,151.2,0,13.2],[T_HANDS+1.3,154.6,0,13.0],[T_HANDS+2.4,156.5,0,15.0],[DUR+1,156.5,0,15.0]].map(k=>[k[0],k[1],gh(k[1],k[3]),k[3]]), {name:'toni', stride:1.1, face:t=>[160,20]});
walker2(fahr2, [[0,149.8,0,13.3],[T_HANDS+0.5,149.8,0,13.3],[T_HANDS+1.9,153.6,0,12.6],[T_HANDS+3.0,155.9,0,13.2],[DUR+1,155.9,0,13.2]].map(k=>[k[0],k[1],gh(k[1],k[3]),k[3]]), {name:'fahr2', stride:1.1, face:t=>[160,20]});
UPD.push(t=>{ for (const [p,t0] of [[toni,T_HANDS],[fahr2,T_HANDS+0.4]]){ p.g.visible = t > t0-0.05 && t < T_FLASH0-0.05 || (t>T_FLASH1 && t > t0);
    const h = ease((t-t0-0.3)/0.6); p.arms.forEach((A,i)=>{ A.up.rotation.set(-2.9*h, 0, (i?1:-1)*0.25*h); A.lo.rotation.set(-0.4*h,0,0); }); p.face.brow(0.6); } });
// --- police officers next to the groomer (dark blue, caps, flashlights) ---
const COPS = [];
for (const [x,z,ry] of [[146.8,13.6,0.9],[GX+6.6,GZ0-3.0,-0.9]]){ const c = person({adult:true, seated:false, hairStyle:'short', hairCol:'#2a2018', skin:SKIN.light, shirt:'#1f2f5a', jacket:'#1f2f5a', pants:'#1b2440', shoes:'#111', face:{mouth:'closed', brows:'neutral', look:[0,0]}});
  c.g.position.set(x, gh(x,z), z); c.g.rotation.y = ry; world.add(c.g); blinks(c,3.0,x*0.1);
  const capT = mesh(new THREE.CylinderGeometry(0.15,0.14,0.09,20),'#1f2f5a'); capT.position.y=0.12; c.head.add(capT); const visor=B(0.2,0.015,0.1,'#111',0,0.08,0.13,{},c.head);
  const lb = mesh(new THREE.CylinderGeometry(0.02,0.024,0.18,10),'#2a2d33'); c.arms[1].hand.add(lb); lb.rotation.x=-R/2; lb.position.set(0,-0.04,0.06);
  const sp = new THREE.SpotLight('#fff2d6',30,20,0.3,0.5,1.4); sp.position.set(x, gh(x,z)+1.05, z); world.add(sp); sp.target.position.set(GX, gh(GX,GZ0)+1.0, GZ0); world.add(sp.target);
  c.arms[1].up.rotation.set(-1.2,0,0.1); c.arms[0].up.rotation.set(-0.2,0,-0.1);
  const vest = SG(0.34,0.1,label('POLIZEI',{w:512,h:150,bg:'#1f2f5a',fg:'#ffffff',font:'900 96px "Inter Display"'}),0,0.95,-0.15,R,c.g,0.3);
  COPS.push(c); }
// --- the Bergwacht rescuer: red jacket, white cross, helmet with lamp ---
const berg = person({adult:true, seated:false, hairStyle:'short', hairCol:'#6a5040', skin:'#e8b896', shirt:'#c8202a', jacket:'#c8202a', pants:'#1b1b22', shoes:'#2a2018', face:{mouth:'closed', brows:'neutral', look:[0,0]}});
berg.torso.scale.set(1.15,1.05,1.1); world.add(berg.g); mouthFor(berg,'berg'); blinks(berg,3.6,0.7);
{ const hel = mesh(new THREE.SphereGeometry(0.158,24,14,0,R*2,0,R*0.55),'#f4f4f4'); hel.position.y=0.02; berg.head.add(hel);
  const lamp = mesh(new THREE.CylinderGeometry(0.03,0.03,0.04,12),EM('#fff4d6',3)); lamp.rotation.x=R/2; lamp.position.set(0,0.1,0.15); berg.head.add(lamp);
  const hl = new THREE.SpotLight('#fff4d6',14,10,0.4,0.6,1.5); hl.position.set(0,0.1,0.16); berg.head.add(hl); const ht=new THREE.Object3D(); ht.position.set(0,-0.6,2); berg.head.add(ht); hl.target=ht;
  const cx = txt(128,128,(x)=>{ x.fillStyle='#c8202a'; x.fillRect(0,0,128,128); x.fillStyle='#ffffff'; x.fillRect(48,14,32,100); x.fillRect(14,48,100,32); });
  for (const zz of [0.2,-0.2]){ const pl=new THREE.Mesh(new THREE.PlaneGeometry(0.16,0.16),new THREE.MeshStandardMaterial({map:cx,roughness:0.8})); pl.position.set(0,0.88,zz*1.12); if (zz<0) pl.rotation.y=R; berg.g.add(pl); }
  const bt=SG(0.4,0.09,label('BERGWACHT',{w:512,h:120,bg:'#c8202a',fg:'#ffffff',font:'900 84px "Inter Display"'}),0,1.06,-0.2,R,berg.g,0.3); }
const BW = [169.25, 24.95];
walker2(berg, [[0,BW[0],MS.Y,BW[1]],[DUR+1,BW[0],MS.Y,BW[1]]], {name:'berg', face:t=> t < LN.b01[0]+1.3 ? [benCh.g.position.x, benCh.g.position.z] : (t<LN.b01[1]+0.3 ? [GX, GZ0] : [camera.position.x, camera.position.z])});
UPD.push(t=>{ const lift = win(t, T_BARUP-0.2, T_BARUP+0.9, 0.25), help = win(t, T_BARUP+0.7, LN.b01[0]+2.2, 0.3), wave = win(t, LN.b01[0]+1.5, LN.b01[1], 0.3);
  berg.arms[0].up.rotation.set(-1.5*lift - 1.1*help, 0, -0.1); berg.arms[0].lo.rotation.set(-0.4*lift,0,0);
  berg.arms[1].up.rotation.set(-1.3*lift - 2.3*wave, 0, 0.15+0.3*wave); berg.arms[1].lo.rotation.set(-0.3*lift - 0.3*wave,0,0); berg.face.brow(0.3); });

// ================= BEN's BODY: legs under the desk (one boot gets grabbed) and on the chair =================
const PANTS = '#2a3a6a', BOOT = '#1b1b22';
function seg(r,col){ const m = mesh(new THREE.CylinderGeometry(r,r*0.92,1,12), col); world.add(m); return m; }
function place(m,a,b){ const d = b.clone().sub(a); const L = d.length(); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1,L,1); m.quaternion.setFromUnitVectors(v3(0,1,0), d.normalize()); }
function bootM(){ const g = new THREE.Group(); world.add(g); const b = mesh(rbox(0.13,0.13,0.3,0.04), BOOT); b.position.set(0,0.0,-0.06); g.add(b); const c = mesh(rbox(0.14,0.05,0.32,0.02),'#2f6fc6'); c.position.set(0,-0.06,-0.06); g.add(c); return g; }
const LEGS = [0,1].map(i=>({th:seg(0.075,PANTS), sh:seg(0.065,PANTS), kn:(()=>{ const k=mesh(sph(0.075),PANTS); world.add(k); return k; })(), boot:bootM()}));
function twoBone(hip, foot, L1, L2, bend){ const d = foot.clone().sub(hip); let D = d.length(); D = Math.min(D, L1+L2-0.001); const dir = d.clone().normalize();
  const a = (L1*L1 - L2*L2 + D*D)/(2*D); const h = Math.sqrt(Math.max(L1*L1-a*a,0)); const side = bend.clone().sub(dir.clone().multiplyScalar(bend.dot(dir))).normalize();
  return hip.clone().add(dir.multiplyScalar(a)).add(side.multiplyScalar(h)); }
UPD.push(t=>{ const under = t < T_OUT+0.4, seated = t > T_BOARD+0.15 && t < LN.b01[0]+1.9;
  LEGS.forEach(L=>{ for (const m of [L.th,L.sh,L.kn,L.boot]) m.visible = under || seated; });
  if (under){ fahr.g.updateMatrixWorld(true); fahr.arms[0].hand.getWorldPosition(fhand);
    const pull = win(t, T_GRAB, T_KICKF+0.05, 0.3), kick = win(t, T_KICKF-0.05, T_KICKF+0.45, 0.12), out = ease((t-T_OUT)/0.5);
    LEGS.forEach((L,i)=>{ const s = i ? 1 : -1; const hip = v3(PX + s*0.12, LS.Y+0.16, PZ+0.12 - 0.35*out);
      let foot = v3(PX + s*0.16, LS.Y+0.07, PZ-0.5 - 0.2*out);
      if (i===1){ foot.lerp(v3(fhand.x, Math.max(LS.Y+0.07, fhand.y-0.02), fhand.z+0.08), pull); foot.lerp(v3(PX+0.12, LS.Y+0.32, PZ-1.0), kick); }
      const knee = twoBone(hip, foot, 0.46, 0.46, v3(s*0.15,1,0.25));
      place(L.th, hip, knee); place(L.sh, knee, foot); L.kn.position.copy(knee); L.boot.position.copy(foot); L.boot.rotation.set(0,0,0); }); }
  else if (seated){ const seat = benCh.seat; benCh.g.updateMatrixWorld(true);
    LEGS.forEach((L,i)=>{ const s = i ? 1 : -1; const W = p=>p.applyMatrix4(seat.matrixWorld);
      const sw = Math.sin(t*2.1+i*1.3)*0.04; const hip = W(v3(-0.28+s*0.12,0.12,0.12)), knee = W(v3(-0.28+s*0.14,0.14,-0.34)), foot = W(v3(-0.28+s*0.15,-0.36+sw*0.3,-0.48-sw));
      place(L.th, hip, knee); place(L.sh, knee, foot); L.kn.position.copy(knee); L.boot.position.copy(foot); L.boot.quaternion.setFromRotationMatrix(seat.matrixWorld); }); } });

// ================= PHONE (Ben's hand) + VIDEO CALL from the real Toni =================
fp = fpArm({phone:true, sleeve:'#2f6fc6', skin:'#1d2a52'}); camera.add(fp);
const RT_CALL = new THREE.WebGLRenderTarget(300, 620); RT_CALL.texture.colorSpace = THREE.SRGBColorSpace;
const RT_TV = new THREE.WebGLRenderTarget(512, 288); RT_TV.texture.colorSpace = THREE.SRGBColorSpace;
const callCam = new THREE.PerspectiveCamera(62, 300/620, 0.05, 60);       // the real Toni's selfie camera (hotel)
callCam.position.set(GW.HZ.x-1.95, GW.HZ.y+1.72, GW.HZ.z+0.12); callCam.lookAt(GW.HZ.x-2.78, GW.HZ.y+1.8, GW.HZ.z);
const webCam = new THREE.PerspectiveCamera(48, 512/288, 0.1, 200);        // webcam at the Bergstation (seen on the hotel TV)
webCam.position.set(7.6, 4.6, 6.2); webCam.lookAt(1.0, 0.9, 1.0);
GW.tvScr.material.map = RT_TV.texture; GW.tvScr.material.needsUpdate = true;
// call screen UI (incoming / connected) drawn over the video
const callUI = (connected)=> canvasTex(360,760,(x,w,h)=>{ x.clearRect(0,0,w,h);
  if (!connected){ const gr=x.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#14304a'); gr.addColorStop(1,'#0b1a2a'); x.fillStyle=gr; x.fillRect(0,0,w,h); }
  x.fillStyle='rgba(0,0,0,.35)'; x.fillRect(0,0,w,connected?92:0);
  x.fillStyle='#fff'; x.textAlign='center'; x.font='800 30px Inter Display'; x.fillText('Toni (Skischule)', 180, connected?44:230); x.font='600 20px Inter'; x.fillStyle='#cfe6ff'; x.fillText(connected?'Videoanruf':'Videoanruf …', 180, connected?74:266);
  if (!connected){ x.fillStyle='#5ee6d0'; x.beginPath(); x.arc(180,150,46,0,7); x.fill(); x.fillStyle='#0b1a2a'; x.font='900 44px Inter Display'; x.fillText('T',180,166);
    for (const [cx,col] of [[100,'#ff3b30'],[260,'#34c759']]){ x.fillStyle=col; x.beginPath(); x.arc(cx,640,38,0,7); x.fill(); } }
  else { x.fillStyle='#ff3b30'; x.beginPath(); x.arc(180,690,32,0,7); x.fill(); x.fillStyle='rgba(255,255,255,.85)'; x.beginPath(); x.roundRect(250,110,90,150,12); x.fill(); x.fillStyle='#2f6fc6'; x.fillRect(258,118,74,134); }
  x.fillStyle = '#ff5a4a'; x.font='700 18px Inter'; x.textAlign='left'; x.fillText('▮ 4%', 292, 24); });
const UI_IN = callUI(false), UI_ON = callUI(true);
const ui = new THREE.Mesh(new THREE.PlaneGeometry(0.066,0.142), new THREE.MeshBasicMaterial({map:UI_IN, transparent:true, toneMapped:false, depthWrite:false}));
ui.position.z = 0.0011; fp.userData.screen.add(ui); ui.visible=false;
mouthFor(GW.realToni,'echt');
{ const duvet = RBX(1.25,0.34,1.15,0.14,'#7aa0c8',-1.72,0.84,0,{},GW.hotel); const fold = RBX(0.2,0.12,1.18,0.06,'#f4f1ea',-2.2,0.98,0,{},GW.hotel);
  GW.realToni.arms.forEach((A,i)=>{ A.up.rotation.set(-0.5,0,(i?1:-1)*0.2); A.lo.rotation.set(-0.9,0,0); }); } blinks(GW.realToni,2.9,0.5);
const READ = [[EV.R8-0.15, EV.read_r8[1]+0.35],[EV.CALL+0.05, DUR+1]];
UPD.push(t=>{ let up=0; for (const [a,b] of READ) up=Math.max(up, win(t,a,b,0.4)); const call = t > EV.CALL;
  const big = ease((t-T_ACC+0.2)/0.5);                                    // during the call the phone comes closer
  fp.position.set(-0.02 + 0.05*big, -0.52 + up*0.40 + 0.165*big, -0.34 + 0.05*big); fp.rotation.set(0.28 - 0.26*big, 0.08 - 0.08*big, 0.04 - 0.04*big);
  fp.visible = up>0.01 && !(t>T_FLASH0 && t<T_FLASH1);
  const vib = (call && t < T_ACC) ? 0.006*Math.sin(t*120)*((Math.sin(t*9)>0)?1:0) : 0; fp.position.x += vib;
  const scr = fp.userData.screen.material;
  if (!call){ let kk=0; RULES.forEach((r,i)=>{ if (t>=r[0]) kk=i+1; }); scr.map = PHONE_TEX[kk]; ui.visible=false; }
  else if (t < T_ACC){ scr.map = PHONE_TEX[1]; ui.visible = true; ui.material.map = UI_IN; }
  else { scr.map = RT_CALL.texture; ui.visible = true; ui.material.map = UI_ON; }
  scr.needsUpdate = true; ui.material.needsUpdate = true; });
// --- flashback figures at the Bergstation (only while the TV shows them): fake Toni leads Ben (kid) away ---
const fbToni = person({adult:true, seated:false, hairStyle:'short', hairCol:'#2a2018', skin:SKIN.light, shirt:'#c8202a', jacket:'#c8202a', pants:'#1b1b22', shoes:'#2a2d33', face:{mouth:'closed', brows:'neutral', look:[0,0]}});
fbToni.torso.scale.set(1.3,1.08,1.22); world.add(fbToni.g);
{ const hel = mesh(new THREE.SphereGeometry(0.152,24,14,0,R*2,0,R*0.55),'#f2f2f2'); hel.position.y=0.02; fbToni.head.add(hel); }
const fbBen = person({adult:false, seated:false, hairStyle:'short', hairCol:'#5a3a22', skin:SKIN.light, shirt:'#2f6fc6', jacket:'#2f6fc6', pants:PANTS, shoes:BOOT, face:{mouth:'closed', brows:'neutral', look:[0,0]}});
world.add(fbBen.g);
const FB0 = T_FLASH0 - 0.6;
walker2(fbToni, [[0,1.4,0,2.6],[FB0,1.4,0,2.6],[FB0+2.6,4.2,0,3.4],[DUR+1,4.2,0,3.4]], {name:'fbtoni', stride:1.2, face:t=>[6,4]});
walker2(fbBen, [[0,0.6,0,2.9],[FB0,0.6,0,2.9],[FB0+2.6,3.4,0,3.7],[DUR+1,3.4,0,3.7]], {name:'fbben', stride:0.9, face:t=>[6,4]});
UPD.push(t=>{ const on = t > FB0-0.2 && t < T_FLASH1+0.2; fbToni.g.visible = fbBen.g.visible = on; if (on){ fbToni.arms[0].up.rotation.set(-0.5,0,-0.4); fbBen.arms[1].up.rotation.set(-0.6,0,0.4); } });
// second renders: the hotel (video call) and the webcam (hotel TV)
const tvLabel = new THREE.Mesh(new THREE.PlaneGeometry(1.2,0.12), new THREE.MeshBasicMaterial({map:label('●  LIVE · BERGSTATION  15:58',{w:1024,h:100,bg:'#1b1b22',fg:'#ff5a4a',font:'900 60px "Inter Display"'}), toneMapped:false}));
tvLabel.position.copy(GW.tvScr.position).add(v3(-0.002,-0.28,0)); tvLabel.rotation.y = -R/2; GW.hotel.add(tvLabel);
UPD.push(t=>{ const needCall = t > T_ACC-0.1, needTV = t > T_FLASH0-0.3 && t < T_FLASH1+0.1; if (!needCall && !needTV) return;
  const si = sun.intensity, hi = HEMI.intensity, cv = camera.visible;
  if (needTV){ sun.intensity = 1.6; HEMI.intensity = 0.5; renderer.setRenderTarget(RT_TV); renderer.render(scene, webCam); }
  if (needCall){ sun.intensity = 0; HEMI.intensity = 0.25; renderer.setRenderTarget(RT_CALL); renderer.render(scene, callCam); }
  renderer.setRenderTarget(null); sun.intensity = si; HEMI.intensity = hi; });

// ================= GROOMER: pivots, waits for the driver, follows the lift down, stopped by the police =================
const T_GR_PIV = T_BOARD + 0.95, T_GR_GO = T_BOARD + 4.55, T_GR_ARR = T_BOARD + 2.95;
const GRK = [[0,102.8,16.0],[T_GR_PIV+0.7,102.8,16.0],[T_GR_ARR,97.5,19.2],[T_GR_GO,97.5,19.2],[T_GR_GO+1.1,103.5,19.4],[T_GR_GO+2.3,112.5,19.4],[T_GR_GO+5.0,133.5,19.3],[T_GR_GO+7.0,146.5,17.6],[T_GR_GO+8.2,150.3,16.75],[T_GR_GO+8.9,151.5,16.6],[DUR+1,151.5,16.6]];
const grP = mono(GRK);
// recompute yaw statelessly for random access: precompute a table
{ const TB=[]; let last=R; for (let i=0;i<=Math.ceil((DUR+1)/0.02);i++){ const t=i*0.02; let y;
    const YW=2.11; if (t < T_GR_PIV) y=R; else if (t < T_GR_PIV+0.7) y=lerp(R,YW,ease((t-T_GR_PIV)/0.7)); else if (t < T_GR_ARR) y=YW; else if (t < T_GR_GO) y=lerp(YW,1.5*R,ease((t-T_GR_ARR)/1.0));
    else { const b=grP(t+0.15), c=grP(t-0.15); const mv=Math.hypot(b[1]-c[1], b[2]-c[2]); if (mv<0.02) y=last; else { y=Math.atan2(-(b[1]-c[1]), -(b[2]-c[2])); while (y-last>R) y-=2*R; while (y-last<-R) y+=2*R; } }
    last=y; TB.push(y); }
  UPD.push(t=>{ const u=Math.min(Math.max(t,0)/0.02, TB.length-1.001), k=Math.floor(u); const yaw=TB[k]+(TB[k+1]-TB[k])*(u-k); const a=grP(t); const x=a[1], z=a[2]; const fx=-Math.sin(yaw), fz=-Math.cos(yaw);
    GR.g.position.set(x, gh(x,z), z); GR.g.rotation.order='YXZ'; GR.g.rotation.set(Math.atan2(gh(x+fx*2,z+fz*2)-gh(x-fx*2,z-fz*2),4), yaw, 0); }); }

// ================= CAMERA =================
const k=(t,p,yaw,pitch,fov,roll=0)=>[t,p[0],p[1],p[2],yaw,pitch,roll,fov];
const C0 = [PX, CY, PZ+0.05];
const KA = mono([
 k(-0.3,C0,-2*R+0.02,0.02,72),
 k(T_GRAB,C0,-2*R+0.0,-0.02,72),                                        // his hand closes round the boot
 k(T_GRAB+0.35,[PX,CY-0.03,PZ-0.08],-2*R-0.04,-0.16,72),               // yanked forward
 k(T_KICKF-0.3,[PX,CY-0.02,PZ-0.12],-2*R+0.05,-0.14,72),
 k(T_KICKF+0.15,[PX,CY,PZ-0.02],-2*R+0.0,-0.08,72),                     // kicks free
 k(T_LIFT-0.05,[PX,CY,PZ+0.02],-2*R+0.0,-0.06,70),
 k(T_LIFT+0.25,[PX,CY,PZ+0.0],-2*R+0.1,0.1,72),                         // lights! the lift rattles
 k(T_OUT+0.45,[PX-0.55,LS.Y+0.75,PZ-0.75],-2*R+0.5,0.0,72),            // crawls out past the desk
 k(T_UP,[PX-0.85,LS.Y+1.4,PZ-1.25],-2*R+0.4,0.02,72),
 k(T_UP+0.6,[93.1,LS.Y+1.55,28.4],-2*R+0.27,-0.04,72),                 // runs across, behind the returning chair
 k(T_LINE,[92.55,LS.Y+1.55,25.8],-2*R+0.6,-0.08,70),
 k(T_LINE+0.25,[92.45,LS.Y+1.5,25.74],-4.45,-0.06,66),                  // on the yellow line: looks back, the chair comes round
 k(T_BOARD-0.65,[92.4,LS.Y+1.47,25.72],-4.5,-0.12,64),
 k(T_BOARD-0.15,[92.4,LS.Y+1.42,25.72],-1.75,-0.1,66),                 // turns round and drops into the seat
]);
const SEAT_EYE = v3(-0.28, 0.78, -0.02);                 // Ben sits on the left half (piste side)
// head relative to the chair (chair faces the direction of travel): yaw offset, pitch, fov
const HK = mono([
 [T_BOARD,-0.18,-0.1,66],[T_BOARD+0.6,-0.05,-0.32,68],[T_BOARD+1.1,0.0,-0.14,70],                         // sits, bar comes down
 [LN.t07[0]+0.05,0.0,-0.08,70],[LN.t07[0]+0.8,1.5,-0.06,60],[LN.t07[0]+2.0,2.45,0.0,54],[LN.t07[1]-0.05,2.7,-0.12,50],   // looks back + down: the groomer
 [EV.R8+0.2,1.0,-0.35,58],[EV.R8+0.6,-0.05,-0.5,60],[EV.read_r8[1],-0.05,-0.48,60],                    // Regel 8
 [EV.read_r8[1]+0.8,2.5,-0.12,56],[EV.read_r8[1]+2.0,2.45,0.06,56],[T_STOP-1.9,0.35,-0.16,62],               // the Mittelstation: blue lights, the groomer races alongside
 [T_STOP-0.3,0.2,-0.15,64],[T_STOP+0.6,0.55,-0.1,66],[LN.b01[0]+0.4,0.62,-0.06,64],[LN.b01[0]+1.6,0.66,-0.04,64],
]);
const T_STAND = LN.b01[0] + 1.75;
const MSV = [168.65, MS.Y+1.55, 25.65];
const KCM = mono([
 k(T_STAND+0.5,MSV,1.0,-0.08,62),
 k(LN.b01[1]-0.9,MSV,1.1,-0.09,34),                                     // Toni + the driver, hands up, police lights
 k(EV.CALL+0.2,MSV,1.1,-0.12,50),
 k(EV.CALL+0.7,MSV,1.05,-0.3,60),                                       // phone rings: looks down at it
 k(T_ACC+0.4,MSV,1.02,-0.22,58),
 k(DUR+0.5,MSV,1.0,-0.2,56),
]);
// flashback: in the hotel room, over the real Toni's shoulder towards the TV
const HZ3 = GW.HZ; const T_FLM = T_FLASH0 + 0.8;
const KF = t=> t < T_FLM ? k(t,[HZ3.x+1.9,HZ3.y+1.72,HZ3.z+0.3],R/2-0.09,-0.07,54 - 4*(t-T_FLASH0)) : k(t,[HZ3.x-0.9,HZ3.y+1.45,HZ3.z+0.0],-R/2,0.0,46 - 4*(t-T_FLM));
const fbOv = document.createElement('div'); fbOv.style.cssText='position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center, rgba(255,214,150,0.10) 40%, rgba(70,40,10,0.65) 100%);mix-blend-mode:multiply';
document.getElementById('wrap').appendChild(fbOv);
UPD.push(t=>{ fbOv.style.opacity = (t>T_FLASH0 && t<T_FLASH1) ? '1' : '0'; });
camera.rotation.order='YXZ';
UPD.push(t=>{ let x,y,z,yaw,pitch,roll=0,fov;
  if (t < T_BOARD){ const c=KA(t); [x,y,z,yaw,pitch,roll,fov]=[c[1],c[2],c[3],c[4],c[5],c[6],c[7]];
    const c2=KA(t+0.05); const sp=Math.hypot(c2[1]-c[1],c2[3]-c[3])/0.05; const amp=clamp01(sp/1.6)*(t>T_UP?1.1:0.5); y += Math.sin(t*10.5)*0.03*amp; pitch += Math.sin(t*10.5+1.2)*0.012*amp; roll += Math.sin(t*5.25)*0.016*amp;
    if (t > T_KICKF-0.05 && t < T_KICKF+0.4){ const u=(t-T_KICKF+0.05)/0.45; y += 0.03*Math.sin(u*R)*(1-u); pitch += 0.05*Math.sin(u*R*2)*(1-u); } }
  else if (t < T_STAND){ benCh.g.updateMatrixWorld(true); const h = HK(Math.min(t, LN.b01[0]+1.6)); const lean = clamp01((Math.abs(h[1])-0.7)/1.0);   // leans out over the armrest to look back
    const w = SEAT_EYE.clone().add(v3(-0.36*lean, 0.05*lean, -0.14*lean)).applyMatrix4(benCh.seat.matrixWorld);
    let base = benCh.g.rotation.y;
    // blend from the standing pose into the chair (sits down) and from the chair to standing up
    const u = ease((t-T_BOARD)/0.45); const cA = KA(T_BOARD);
    x=lerp(cA[1],w.x,u); y=lerp(cA[2],w.y,u); z=lerp(cA[3],w.z,u); yaw=lerp(cA[4], base+h[1], u); pitch=lerp(cA[5], h[2], u); fov=lerp(cA[7],h[3],u); roll = benCh.g.rotation.z*0.6;
    const s = ease((t-(T_STAND-0.55))/0.55); if (s>0){ const c=KCM(T_STAND+0.5); let yy=c[4]; while (yy-yaw>R) yy-=2*R; while (yy-yaw<-R) yy+=2*R; x=lerp(x,c[1],s); y=lerp(y,c[2],s); z=lerp(z,c[3],s); yaw=lerp(yaw,yy,s); pitch=lerp(pitch,c[5],s); fov=lerp(fov,c[7],s); roll=lerp(roll,0,s); } }
  else if (t > T_FLASH0 && t < T_FLASH1){ const c=KF(t); [x,y,z,yaw,pitch,roll,fov]=[c[1],c[2],c[3],c[4],c[5],c[6],c[7]]; }
  else { const c=KCM(Math.max(t,T_STAND+0.5)); [x,y,z,yaw,pitch,roll,fov]=[c[1],c[2],c[3],c[4],c[5],c[6],c[7]];
    if (t < T_STAND+0.5){ /* settle */ } }
  const calm = t < T_OUT ? 0.6 : 1; const breathe = Math.sin(t*(t<T_OUT?5.8:4.6))*0.006;
  camera.position.set(x + hh(t,1)*0.005, y + hh(t,2)*0.004 + breathe, z);
  camera.rotation.set(pitch + hh(t,4)*0.01*calm, yaw + hh(t,3)*0.01*calm, roll + hh(t,5)*0.005);
  camera.fov=fov; camera.updateProjectionMatrix(); });
UPD.push(t=>{ const c=window.__CAM; if (!c) return; camera.position.set(c[0],c[1],c[2]); camera.rotation.set(c[4],c[3],0); camera.fov=c[5]; camera.updateProjectionMatrix(); });

// ================= LIGHT =================
HEMI.color.set('#8a96cc'); HEMI.groundColor.set('#5a4a6a'); HEMI.intensity = 0.5; scene.environmentIntensity = 0.16;
sun.color.set('#ff9a68'); sun.intensity = 2.6; sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:0.5,far:80}); sun.shadow.camera.updateProjectionMatrix();
UPD.push(t=>{ const cx=camera.position.x, cz=camera.position.z, cy=camera.position.y; const inLS = cx > LS.X0-0.5 && cx < LS.X1+0.5 && cz > LS.Z0+1.0 && cy < LS.Y+6; const inHotel = cz < -900;
  sun.target.position.set(cx,cy-2,cz); sun.position.set(cx+30, cy+10, cz-10);
  // later in Teil 3 it is darker (16:41): the sun is gone, blue hour
  const dk = ease((t-6)/10);
  sun.intensity = inHotel ? 0.0 : (inLS ? 0.5 : lerp(2.2, 1.2, dk)); HEMI.intensity = inHotel ? 0.3 : (inLS ? 0.25 : lerp(0.5, 0.38, dk)); });
window.__camera=camera; window.__GW=GW;
