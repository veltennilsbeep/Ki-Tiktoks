# builds code/part_k3.js (Teil-1 world + Teil-2 world + Teil-3 world/anim/main) and code/kaufhaus3.html
import pathlib
H = pathlib.Path(__file__).resolve().parent.parent
k1 = (H/'../2026-12-11-kaufhaus-teil1/code/part_k1.js').read_text()
a = k1.index('// ---------- helpers ----------'); b = k1.index('// ================= CHARACTERS'); c = k1.index('// Frau Yilmaz: turquoise')
world = k1[a:b]; chars = k1[b:c]
def rep(s, old, new, n=1):
    assert s.count(old)==n, (old, s.count(old)); return s.replace(old, new)
world = rep(world, "for (let x=-12; x<=12; x+=4.8){ if (y===F2 && x>4) continue; shop(x,y,Z0+0.16,0,4.4); }",
                   "for (let x=-12; x<=12; x+=4.8){ if (y===F2 && x>4) continue; if (y===0 && x>-5) continue; shop(x,y,Z0+0.16,0,4.4); }")
world = rep(world, "for (let z=-11; z<=13; z+=4.8) if (!(y===F2 && z>4)) shop(X0+0.16,y,z,R/2,4.4);",
                   "for (let z=-11; z<=13; z+=4.8) if (!(y===F2 && z>4) && !(y===0 && Math.abs(z+6.2)<0.1) && !(y===0 && Math.abs(z-3.4)<0.1)) shop(X0+0.16,y,z,R/2,4.4);")
world = rep(world, "B(X1-X0,TOP+0.6,0.4,KC.wall,0,TOP/2,Z0-0.2);", "")
world = rep(world, "B(0.4,TOP+0.6,Z1-Z0,KC.wall,X0-0.2,TOP/2,(Z0+Z1)/2);", "")
world = rep(world, "B(0.2,3.3,LZ1-LZ0,'#bdb9b0',LX0,LF+1.6,(LZ0+LZ1)/2);",
  "{ const ez=LZ0+4.6; B(0.2,3.3,ez-0.8-LZ0,'#bdb9b0',LX0,LF+1.6,(LZ0+ez-0.8)/2); B(0.2,3.3,LZ1-ez-0.8,'#bdb9b0',LX0,LF+1.6,(ez+0.8+LZ1)/2); B(0.2,1.2,1.6,'#bdb9b0',LX0,LF+2.1+0.6,ez); }")
world = rep(world, "[9.6,LZ0+3.8]", "[16.2,LZ0+1.0]")
world = rep(world, "putzwagen(9.2,LF,LZ0+1.6,1.2);", "")
chars = rep(chars, "const beard=mesh(", "const beard=santa.beard=mesh(")
chars = rep(chars, "const mus=mesh(", "const mus=santa.mus=mesh(")
k2w = (H/'code/k2_world.js').read_text()
k3w = (H/'code/k3_world.js').read_text()
k2w = rep(k2w, "[[-80,X0-0.4],[X1+0.4,80]]","[[-80,-28.0],[X1+0.4,80]]")
out = (H/'code/k3_head.js').read_text() + '\n' + world + '\n' + chars + '\n' + k2w + '\n' + k3w + '\n' + (H/'code/anim.js').read_text() + '\n' + (H/'code/k3_main.js').read_text()
(H/'code/part_k3.js').write_text(out)
src = (H/'../2026-12-10-schulbus-teil2/code/schulbus.html').read_text().split('\n')
tl = next(i for i,l in enumerate(src) if '================= TIMELINE' in l)
pp = next(i for i,l in enumerate(src) if '// ---------- Post-processing' in l)
head = '\n'.join(src[:tl]).replace('.sub.bak{color:#d4b8ff}', '.sub.bak{color:#d4b8ff}\n.sub.ann{color:#d6d6d6;font-style:italic}\n.sub.roth{color:#ff8fa3}\n.sub.santa{color:#ffd27a}\n.sub.kid{color:#ff9fcf}\n.sub.yil{color:#4fe0c8}')
post = '\n'.join(src[pp:])
post = rep(post, '>07:48<', '>20:12<')
post = rep(post, 'Wem vertraust du?', 'Hättest du der Nachricht vertraut?') if 'Wem vertraust du?' in post else post
post = rep(post, '<div class="a">Mia</div><div class="b">mit ihr durch die Gärten</div>', '<div class="a">Ja</div><div class="b">sofort weggerannt</div>')
post = rep(post, '<div class="a">Der Nachricht</div><div class="b">allein weiterlaufen</div>', '<div class="a">Nein</div><div class="b">dem Weihnachtsmann geglaubt</div>')
post = rep(post, 'DER SCHULBUS · TEIL 2</div></div>`);', 'DAS KAUFHAUS · ENDE</div></div>`);')
lines = [l for l in post.split('\n') if not l.startswith('const endchip')]
old = next(l for l in lines if l.strip().startswith('tk.style.opacity = 0;'))
post = '\n'.join(lines).replace(old, "  const kt = easeOutBack((t-EV.CARD)/0.35); tk.style.opacity = t<EV.CARD?0:1; tk.style.transform = `scale(${(0.6+0.4*kt).toFixed(4)}) rotate(-1deg)`;")
post = rep(post, '<div class="q">WEM VERTRAUST DU?</div>', '<div class="q">HÄTTEST DU DER NACHRICHT VERTRAUT?</div>')
post = rep(post, 'Schreib A oder B in die Kommentare ▼', 'Schreib es in die Kommentare ▼')
import sys; sys.path.insert(0, str(H.parent.parent/'werkzeuge')); from untertitel_stil import stil
(H/'code/kaufhaus3.html').write_text(stil(head + '\n' + out + '\n' + post, {'santa':'#ff6b5e','roth':'#c9a2ff','yil':'#5ee6d0','ann':'#e6e6e6','kid':'#ff9fcf'}))
print('ok')
