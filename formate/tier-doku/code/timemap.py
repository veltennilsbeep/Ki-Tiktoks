# Build new->old time map: new voice (words_cut_v2.json) onto the old timeline (words_cut.json, old times)
import json, re, difflib
O = json.load(open('words_cut.json')); N = json.load(open('words_cut_v2.json'))
norm = lambda w: re.sub(r'[^a-zäöüß0-9]', '', w.lower())
def idx(L, text, start=0):
    for i in range(start, len(L)):
        if norm(L[i][0]) == norm(text): return i
    raise ValueError(text)
A = []  # (new_t, old_t)
def span(na, nb, oa, ob): A.append((na, oa)); A.append((nb, ob))
# intro (rewritten): sentence 1 = sentence 1
n_ab = idx(N, 'Aber'); o_ab = idx(O, 'Aber')
span(N[0][1], N[n_ab - 1][2], O[0][1], O[5][2])                 # "Ein Igel kommt in deinen Garten."
gap = (N[n_ab - 1][2] + N[n_ab][1]) / 2
A.append((gap - 1e-3, O[5][2] + 0.05)); A.append((gap, O[o_ab][1] - 0.01))   # jump over "Eigentlich … Ruhe." at a cut
n_wu = idx(N, 'Würmer.'); o_et = idx(O, 'etwas.')
span(N[n_ab][1], N[n_wu][2], O[o_ab][1], O[o_et][2])             # "Aber … Würmer." -> old sniffing beat
n_und = n_wu + 1; o_am = idx(O, 'Am')
span(N[n_und][1], N[n_und][1] + 0.01, O[o_am][1], O[o_am][1] + 0.01)
# from "am Zaun" up to "völlig." word by word
n_s = n_und + 1; o_s = o_am
n_e = idx(N, 'völlig.'); o_e = idx(O, 'völlig.')
sm = difflib.SequenceMatcher(a=[norm(w[0]) for w in O[o_s:o_e + 1]], b=[norm(w[0]) for w in N[n_s:n_e + 1]], autojunk=False)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == 'equal':
        for k in range(i2 - i1):
            o = O[o_s + i1 + k]; n = N[n_s + j1 + k]
            A.append((n[1], o[1])); A.append((n[2], o[2]))
    else:
        print('non-equal block', tag, O[o_s+i1:o_s+i2], N[n_s+j1:n_s+j2])
# CTA spoken over the old end-card section
n_f = idx(N, 'Folg')
gap = (N[n_e][2] + N[n_f][1]) / 2
A.append((gap - 1e-3, O[o_e][2] + 0.05)); A.append((gap, 121.66))
NEW_DUR = round(N[-1][2] + 0.9, 3)
A.append((N[n_f][1], 121.75)); A.append((NEW_DUR, 124.2))
A.sort(key=lambda p: (p[0], p[1]))
# enforce monotonic old
out = []
for n, o in A:
    if out and o < out[-1][1]: o = out[-1][1]
    out.append((round(n, 4), round(o, 4)))
json.dump({'anchors': out, 'newDuration': NEW_DUR, 'ctaStart': N[n_f][1]}, open('timemap.json', 'w'))
print('new duration', NEW_DUR, 'anchors', len(out), 'first change (hole cut old 15.5) at new', [n for n, o in out if o >= 15.5][0])
