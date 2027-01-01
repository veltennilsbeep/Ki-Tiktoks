# python3 f7/baue_js.py – setzt src/video_f7.js aus src/video_f7.tpl.js + Bausteinen aus src/video_f5.js zusammen
import re
s = open('src/video_f5.js').read(); t = open('src/video_f7.tpl.js').read()
def seg(a, b): i = s.index(a); j = s.index(b, i); return s[i:j]
P = {'phone': seg("const phone = (() =>", "onHide.push("), 'helpers': seg("// ---------- Hilfsfunktionen ----------", "// Geld-Zähler"),
     'phonematch': seg("function photo(x, img", "const SH = [];")}
for k, v in P.items(): t = t.replace('{{' + k + '}}', v.rstrip() + '\n')
assert '{{' not in t; open('src/video_f7.js', 'w').write(t); print('ok', len(t))
