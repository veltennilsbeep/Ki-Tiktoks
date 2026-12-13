# Baut aus einer Notfall-Alarm-Seite eine Prüfseite <name>_probe.html (Hooks für kontrolle.mjs).
# Aufruf: python3 probe_inject.py <seite.html>
import sys, pathlib, re
p = pathlib.Path(sys.argv[1]); s = p.read_text()
lines = s.split('\n')
i = next(k for k,l in enumerate(lines) if re.search(r'=\s*person\(', l) and not l.lstrip().startswith('function'))
lines.insert(i, "const __PERSONS=[]; { const __p0=person; person=function(o){ const p=__p0(o); __PERSONS.push(p); return p; }; }")
s = '\n'.join(lines)
assert s.count('window.setT = ') == 1
s = s.replace('window.setT = ', 'window.__dbg={scene,camera,THREE,persons:__PERSONS};\nwindow.setT = ', 1)
out = p.with_name(p.stem + '_probe.html'); out.write_text(s); print(out)
