# baut code/hallenbad<N>.html: Engine-Kopf (Schulbus T2) + Kopf/Helfer (hb_head) + Welt (hb_world) + Animation + Handlung + Overlays
import pathlib, sys
H = pathlib.Path(__file__).resolve().parent.parent
TEIL = int(sys.argv[1]) if len(sys.argv)>1 else 1
C1 = H.parent/'2026-12-16-hallenbad-teil1'/'code'
OUT = H.parent/f'2026-12-16-hallenbad-teil{TEIL}'/'code'
def rep(s, old, new, n=1):
    assert s.count(old)==n, (old, s.count(old)); return s.replace(old, new)
files = [C1/'hb_head.js', C1/'hb_world.js'] + ([OUT/f't{TEIL}_world.js'] if (OUT/f't{TEIL}_world.js').exists() else []) + [C1/'anim.js', OUT/f't{TEIL}_main.js']
out = f'window.PART={TEIL};\n' + '\n'.join(p.read_text() for p in files)
src = (H.parent/'2026-12-10-schulbus-teil2/code/schulbus.html').read_text().split('\n')
tl = next(i for i,l in enumerate(src) if '================= TIMELINE' in l)
pp = next(i for i,l in enumerate(src) if '// ---------- Post-processing' in l)
head = '\n'.join(src[:tl]); post = '\n'.join(src[pp:])
if TEIL==1:
    A=('Der Badleiterin','runter zu ihr'); Bb=('Der Nachricht','springen'); TM='19:54'; FOOT='DAS HALLENBAD · TEIL 1'; Q='WEM VERTRAUST DU?'
else:
    A=('Ja','ich wäre gesprungen'); Bb=('Nein','ich wäre zur Badleiterin'); TM='19:58'; FOOT='DAS HALLENBAD · ENDE'; Q='HÄTTEST DU DER NACHRICHT VERTRAUT?'
FT='Schreib es in die Kommentare ▼'
post = rep(post, '>07:48<', f'>{TM}<')
post = rep(post, '<div class="a">Mia</div><div class="b">mit ihr durch die Gärten</div>', f'<div class="a">{A[0]}</div><div class="b">{A[1]}</div>')
post = rep(post, '<div class="a">Der Nachricht</div><div class="b">allein weiterlaufen</div>', f'<div class="a">{Bb[0]}</div><div class="b">{Bb[1]}</div>')
post = rep(post, 'DER SCHULBUS · TEIL 2</div></div>`);', f'{FOOT}</div></div>`);')
post = rep(post, '<div class="q">WEM VERTRAUST DU?</div>', f'<div class="q"{" style=\"font-size:76px\"" if TEIL==2 else ""}>{Q}</div>')
lines = [l for l in post.split('\n') if not l.startswith('const endchip')]
old = next(l for l in lines if l.strip().startswith('tk.style.opacity = 0;'))
post = '\n'.join(lines).replace(old, "  const kt = easeOutBack((t-EV.CARD)/0.35); tk.style.opacity = t<EV.CARD?0:1; tk.style.transform = `scale(${(0.6+0.4*kt).toFixed(4)}) rotate(-1deg)`;")
post = rep(post, 'Schreib A oder B in die Kommentare ▼', FT)
sys.path.insert(0, str(H.parent.parent/'werkzeuge')); from untertitel_stil import stil
FARBEN = {'bm':'#ffa94d','leit':'#ff8fc8','kaya':'#5ee6d0','pol':'#ff6b5e'}
html = stil(head + '\n' + out + '\n' + post, FARBEN)
(OUT/f'hallenbad{TEIL}.html').write_text(html); print('ok', TEIL, len(html))
