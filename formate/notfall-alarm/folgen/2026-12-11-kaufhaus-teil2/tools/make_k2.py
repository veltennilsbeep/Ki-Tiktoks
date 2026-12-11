# builds code/part_k2.js from Teil-1 world (shared) + Teil-2 parts, then code/kaufhaus2.html
import pathlib, subprocess, sys
H = pathlib.Path(__file__).resolve().parent.parent
k1 = (H/'../2026-12-11-kaufhaus-teil1/code/part_k1.js').read_text()
a = k1.index('// ---------- helpers ----------'); b = k1.index('// ================= CHARACTERS'); c = k1.index('// Frau Yilmaz: turquoise')
world = k1[a:b]; chars = k1[b:c]
def rep(s, old, new):
    assert old in s, old; return s.replace(old, new)
world = rep(world, "for (let x=-12; x<=12; x+=4.8){ if (y===F2 && x>4) continue; shop(x,y,Z0+0.16,0,4.4); }",
                   "for (let x=-12; x<=12; x+=4.8){ if (y===F2 && x>4) continue; if (y===0 && x>-5) continue; shop(x,y,Z0+0.16,0,4.4); }")
world = rep(world, "for (let z=-11; z<=13; z+=4.8) if (!(y===F2 && z>4)) shop(X0+0.16,y,z,R/2,4.4);",
                   "for (let z=-11; z<=13; z+=4.8) if (!(y===F2 && z>4) && !(y===0 && Math.abs(z+6.2)<0.1)) shop(X0+0.16,y,z,R/2,4.4);")
world = rep(world, "B(X1-X0,TOP+0.6,0.4,KC.wall,0,TOP/2,Z0-0.2);", "")
world = rep(world, "B(0.2,3.3,LZ1-LZ0,'#bdb9b0',LX0,LF+1.6,(LZ0+LZ1)/2);",
  "{ const ez=LZ0+4.6; B(0.2,3.3,ez-0.8-LZ0,'#bdb9b0',LX0,LF+1.6,(LZ0+ez-0.8)/2); B(0.2,3.3,LZ1-ez-0.8,'#bdb9b0',LX0,LF+1.6,(ez+0.8+LZ1)/2); B(0.2,1.2,1.6,'#bdb9b0',LX0,LF+2.1+0.6,ez); }")
world = rep(world, "[9.6,LZ0+3.8]", "[16.2,LZ0+1.0]")
world = rep(world, "putzwagen(9.2,LF,LZ0+1.6,1.2);", "")
chars = rep(chars, "const beard=mesh(", "const beard=santa.beard=mesh(")
chars = rep(chars, "const mus=mesh(", "const mus=santa.mus=mesh(")
out = (H/'code/k2_head.js').read_text() + '\n' + world + '\n' + chars + '\n' + (H/'code/k2_world.js').read_text() + '\n' + (H/'code/k2_main.js').read_text()
(H/'code/part_k2.js').write_text(out)
# html
src = (H/'../2026-12-10-schulbus-teil2/code/schulbus.html').read_text().split('\n')
tl = next(i for i,l in enumerate(src) if '================= TIMELINE' in l)
pp = next(i for i,l in enumerate(src) if '// ---------- Post-processing' in l)
head = '\n'.join(src[:tl]).replace('.sub.bak{color:#d4b8ff}', '.sub.bak{color:#d4b8ff}\n.sub.ann{color:#d6d6d6;font-style:italic}\n.sub.roth{color:#ff8fa3}\n.sub.santa{color:#ffd27a}\n.sub.kid{color:#ff9fcf}')
head = rep(head, "import * as THREE from 'three';", "import * as THREE from 'three';\nimport { Reflector } from 'three/addons/objects/Reflector.js';")
post = '\n'.join(src[pp:])
post = rep(post, '>07:48<', '>20:08<')
post = rep(post, '<div class="a">Mia</div><div class="b">mit ihr durch die Gärten</div>', '<div class="a">Dem Weihnachtsmann</div><div class="b">ihm die Kette geben</div>')
post = rep(post, '<div class="a">Der Nachricht</div><div class="b">allein weiterlaufen</div>', '<div class="a">Der Nachricht</div><div class="b">nichts geben, weg hier</div>')
post = rep(post, 'DER SCHULBUS · TEIL 2</div></div>`);', 'DAS KAUFHAUS · TEIL 2</div></div>`);')
lines = [l for l in post.split('\n') if not l.startswith('const endchip')]
old = next(l for l in lines if l.strip().startswith('tk.style.opacity = 0;'))
post = '\n'.join(lines).replace(old, "  const kt = easeOutBack((t-EV.CARD)/0.35); tk.style.opacity = t<EV.CARD?0:1; tk.style.transform = `scale(${(0.6+0.4*kt).toFixed(4)}) rotate(-1deg)`;")
assert 'Mia' not in post and 'SCHULBUS' not in post
(H/'code/kaufhaus2.html').write_text(head + '\n' + out + '\n' + post)
print('ok')
