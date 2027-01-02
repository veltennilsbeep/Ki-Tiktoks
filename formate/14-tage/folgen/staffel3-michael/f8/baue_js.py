# python3 f8/baue_js.py – setzt src/video_f8.js aus src/video_f8.tpl.js + Bausteinen aus src/video_f5.js und src/video_f6.tpl.js zusammen
s = open('src/video_f5.js').read(); s6 = open('src/video_f6.tpl.js').read(); t = open('src/video_f8.tpl.js').read()
def seg(a, b, src=None): src = src or s; i = src.index(a); j = src.index(b, i); return src[i:j]
P = {'phone': seg("const phone = (() =>", "onHide.push("), 'helpers': seg("// ---------- Hilfsfunktionen ----------", "// Geld-Zähler"),
     'phonematch': seg("function photo(x, img", "const SH = [];"), 'ecke': seg("// ---------- Saubere Ecke", "// Feuerstelle (Sitz", s6)}
for k, v in P.items(): t = t.replace('{{' + k + '}}', v.rstrip() + '\n')
assert '{{' not in t; open('src/video_f8.js', 'w').write(t); print('ok', len(t))
