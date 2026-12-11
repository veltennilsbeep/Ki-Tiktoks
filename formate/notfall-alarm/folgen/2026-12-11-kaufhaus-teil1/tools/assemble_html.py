# builds code/kaufhaus.html = schulbus head + part_k1.js + schulbus post/overlays (card patched)
import sys, pathlib
here = pathlib.Path(__file__).resolve().parent.parent
src = (here/'../2026-12-10-schulbus-teil2/code/schulbus.html').read_text().split('\n')
part = sys.argv[1] if len(sys.argv)>1 else 'part_k1.js'
cfg = {'part_k1.js': dict(a='Frau Roth', ab='ihr die Tüte geben', b='Der Nachricht', bb='nichts geben, weglaufen', foot='DAS KAUFHAUS · TEIL 1', clock='20:03', out='kaufhaus.html'),
       'part_k2.js': dict(a='Dem Mädchen', ab='mit ihr nach draußen', b='Der Nachricht', bb='im Kaufhaus bleiben', foot='DAS KAUFHAUS · TEIL 2', clock='20:09', out='kaufhaus2.html')}[part]
tl = next(i for i,l in enumerate(src) if '================= TIMELINE' in l)
pp = next(i for i,l in enumerate(src) if '// ---------- Post-processing' in l)
head = '\n'.join(src[:tl]).replace('.sub.bak{color:#d4b8ff}', '.sub.bak{color:#d4b8ff}\n.sub.ann{color:#d6d6d6;font-style:italic}\n.sub.roth{color:#ff8fa3}\n.sub.santa{color:#ffd27a}\n.sub.kid{color:#9ff0d0}')
post = '\n'.join(src[pp:])
post = post.replace('>07:48<', '>%s<' % cfg['clock']).replace('<div class="a">Mia</div><div class="b">mit ihr durch die Gärten</div>', '<div class="a">%s</div><div class="b">%s</div>' % (cfg['a'], cfg['ab']))
post = post.replace('<div class="a">Der Nachricht</div><div class="b">allein weiterlaufen</div>', '<div class="a">%s</div><div class="b">%s</div>' % (cfg['b'], cfg['bb']))
post = post.replace('DER SCHULBUS · TEIL 2</div></div>`);', cfg['foot'] + '</div></div>`);')
lines = post.split('\n')
lines = [l for l in lines if not l.startswith('const endchip')]
post = '\n'.join(lines)
old = next(l for l in lines if l.strip().startswith('tk.style.opacity = 0;'))
post = post.replace(old, "  const kt = easeOutBack((t-EV.CARD)/0.35); tk.style.opacity = t<EV.CARD?0:1; tk.style.transform = `scale(${(0.6+0.4*kt).toFixed(4)}) rotate(-1deg)`;")
assert 'Mia' not in post and 'SCHULBUS' not in post, 'leftover'
(here/'code'/cfg['out']).write_text(head + '\n' + (here/'code'/part).read_text() + '\n' + post)
print('ok', cfg['out'])
