// Testbühne: ?part=test&loc=party&cam=x,y,z&look=x,y,z&fov=45
import { shotLights } from './stage.js';
export function build(ctx) {
  return { DUR: 1, SHOTS: [], apply(t) {
    const Q = new URLSearchParams(window.TQ || location.search); const loc = Q.get('loc') || 'party'; const off = ctx.OFF[loc];
    const c = (Q.get('cam') || '0,1.6,2').split(',').map(Number), l = (Q.get('look') || '0,1.4,8').split(',').map(Number);
    const ex = JSON.parse(Q.get('ex') || '[]');
    const { crew, pgs, camera, pose, posePG } = ctx;
    Object.values(crew).forEach(e => e.visible = false); pgs.forEach(p => p.visible = false); ctx.giftHat.visible = ctx.blueBalloon.visible = ctx.redBalloon.visible = ctx.balloonIn.visible = ctx.radio.visible = false;
    for (const [name, x, z, ry, p] of ex) { const o = name.startsWith('pg') ? pgs[+name.slice(2)] : crew[name]; o.visible = true; o.position.set(x + off[0], (p?.y || 0), z + off[2]); o.rotation.y = ry; (name.startsWith('pg') ? posePG : pose)(o, p || {}, 0); }
    camera.position.set(c[0] + off[0], c[1], c[2] + off[2]); camera.lookAt(l[0] + off[0], l[1], l[2] + off[2]); camera.fov = +(Q.get('fov') || 45); camera.updateProjectionMatrix();
    shotLights(ctx, loc, l);
  } };
}
