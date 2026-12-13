# builds code/gondel1.html: engine head (Schulbus T2) + g1_head + helpers (Kaufhaus T1) + g1_world + anim + g1_main + overlays
import pathlib
H = pathlib.Path(__file__).resolve().parent.parent
def rep(s, old, new, n=1):
    assert s.count(old)==n, (old, s.count(old)); return s.replace(old, new)
out = '\n'.join((H/'code'/f).read_text() for f in ['g1_head.js','g1_helpers.js','g1_world.js','anim.js','g1_main.js'])
src = (H/'../2026-12-10-schulbus-teil2/code/schulbus.html').read_text().split('\n')
tl = next(i for i,l in enumerate(src) if '================= TIMELINE' in l)
pp = next(i for i,l in enumerate(src) if '// ---------- Post-processing' in l)
head = '\n'.join(src[:tl]).replace('.sub.bak{color:#d4b8ff}', '.sub.bak{color:#d4b8ff}\n.sub.ann{color:#d6d6d6;font-style:italic}\n.sub.toni{color:#ffab5e}\n.sub.wirt{color:#a8e07a}')
post = '\n'.join(src[pp:])
post = rep(post, '>07:48<', '>16:32<')
post = rep(post, '<div class="a">Mia</div><div class="b">mit ihr durch die Gärten</div>', '<div class="a">Der Wirtin</div><div class="b">mit Toni runterfahren</div>')
post = rep(post, '<div class="a">Der Nachricht</div><div class="b">allein weiterlaufen</div>', '<div class="a">Der Nachricht</div><div class="b">Notausgang, Schneemobil</div>')
post = rep(post, 'DER SCHULBUS · TEIL 2</div></div>`);', 'DIE GONDEL · TEIL 1</div></div>`);')
lines = [l for l in post.split('\n') if not l.startswith('const endchip')]
old = next(l for l in lines if l.strip().startswith('tk.style.opacity = 0;'))
post = '\n'.join(lines).replace(old, "  const kt = easeOutBack((t-EV.CARD)/0.35); tk.style.opacity = t<EV.CARD?0:1; tk.style.transform = `scale(${(0.6+0.4*kt).toFixed(4)}) rotate(-1deg)`;")
post = rep(post, 'Schreib A oder B in die Kommentare ▼', 'Schreib es in die Kommentare ▼')
import sys; sys.path.insert(0, str(H.parent.parent/'werkzeuge')); from untertitel_stil import stil
(H/'code/gondel1.html').write_text(stil(head + '\n' + out + '\n' + post, {'toni':'#5fb4ff','wirt':'#ff8fc8','ann':'#e6e6e6'}))
print('ok')
