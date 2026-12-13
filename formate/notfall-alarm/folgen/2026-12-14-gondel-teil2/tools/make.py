# baut code/gondel2.html (bzw. Teil 3): Engine-Kopf (Schulbus T2) + Kopf + Helfer + Welt + Animation + Handlung + Overlays
import pathlib, sys
H = pathlib.Path(__file__).resolve().parent.parent
TEIL = int(sys.argv[1]) if len(sys.argv)>1 else 2
G2 = H.parent/'2026-12-14-gondel-teil2'/'code'
def rep(s, old, new, n=1):
    assert s.count(old)==n, (old, s.count(old)); return s.replace(old, new)
files = [G2/'t2_head.js', G2/'g1_helpers.js', G2/'welt_basis.js', G2/'welt_neu.js', G2/'anim.js', H/'code'/f't{TEIL}_main.js']
out = f'window.PART={TEIL};\n' + '\n'.join(p.read_text() for p in files)
src = (H.parent/'2026-12-10-schulbus-teil2/code/schulbus.html').read_text().split('\n')
tl = next(i for i,l in enumerate(src) if '================= TIMELINE' in l)
pp = next(i for i,l in enumerate(src) if '// ---------- Post-processing' in l)
head = '\n'.join(src[:tl])
post = '\n'.join(src[pp:])
if TEIL==2:
    A=('Dem Fahrer','mit in die Pistenraupe'); Bb=('Der Nachricht','auf den Sessellift springen'); TM='16:38'; FOOT='DIE GONDEL · TEIL 2'; Q='WEM VERTRAUST DU?'; FT='Schreib es in die Kommentare ▼'
else:
    A=('Ja','ich hätte der Nachricht vertraut'); Bb=('Nein','ich wäre mit „Toni“ gegangen'); TM='16:43'; FOOT='DIE GONDEL · ENDE'; Q='HÄTTEST DU DER NACHRICHT VERTRAUT?'; FT='Schreib es in die Kommentare ▼'
post = rep(post, '>07:48<', f'>{TM}<')
post = rep(post, '<div class="a">Mia</div><div class="b">mit ihr durch die Gärten</div>', f'<div class="a">{A[0]}</div><div class="b">{A[1]}</div>')
post = rep(post, '<div class="a">Der Nachricht</div><div class="b">allein weiterlaufen</div>', f'<div class="a">{Bb[0]}</div><div class="b">{Bb[1]}</div>')
post = rep(post, 'DER SCHULBUS · TEIL 2</div></div>`);', f'{FOOT}</div></div>`);')
post = rep(post, '<div class="q">WEM VERTRAUST DU?</div>', f'<div class="q"{" style=\"font-size:76px\"" if TEIL==3 else ""}>{Q}</div>')
lines = [l for l in post.split('\n') if not l.startswith('const endchip')]
old = next(l for l in lines if l.strip().startswith('tk.style.opacity = 0;'))
post = '\n'.join(lines).replace(old, "  const kt = easeOutBack((t-EV.CARD)/0.35); tk.style.opacity = t<EV.CARD?0:1; tk.style.transform = `scale(${(0.6+0.4*kt).toFixed(4)}) rotate(-1deg)`;")
post = rep(post, 'Schreib A oder B in die Kommentare ▼', FT)
sys.path.insert(0, str(H.parent.parent/'werkzeuge')); from untertitel_stil import stil
FARBEN = {'toni':'#5fb4ff','funk':'#5fb4ff','wirt':'#ff8fc8','fahr':'#ffa94d','berg':'#ff6b5e','echt':'#5ee6d0'}
html = stil(head + '\n' + out + '\n' + post, FARBEN)
(H/'code'/f'gondel{TEIL}.html').write_text(html); print('ok', TEIL, len(html))
