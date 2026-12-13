"""Untertitel-Stil Notfall-Alarm ab 13.12. (Nils): Schrift + Pop wie die neueste Backrooms-Folge
(Anton, schwarze Kontur, Schatten, popSoft), aber normale Groß-/Kleinschreibung.
Eine feste Farbe pro Sprecher, KEINE Sonderfarben für Schlüsselwörter.
Nutzung im make-Skript:  from untertitel_stil import stil;  html = stil(html, {'toni':'#5fb4ff', ...})
Feste Farben: Ben (me/think) gelb #ffd23f. Weitere Sprecher bekommen pro Serie eine feste Farbe
(Position: top 1310 px = Mitte bei ~72 % Höhe wie Backrooms, Nils 13.12. „etwas weiter unten“.)
(Ab der Schlusskarte rutscht der Untertitel unter die Karte, top 1440.)
(Gondel: Toni blau, Wirtin rosa, Durchsage hellgrau; Kaufhaus: Weihnachtsmann rot, Frau Roth lila, Frau Yilmaz türkis)."""
BEN = '#ffd23f'
GROESSE = 116          # px bei 1080 breit (Backrooms: 66*W/540 = 132 in Versalien; gemischt etwas kleiner)
BREITE = 940           # max. Wortbreite, längere Wörter werden kleiner gesetzt

def stil(html, farben):
    farben = dict({'me': BEN, 'think': BEN}, **farben)
    css = ["@font-face{font-family:Anton;src:url(node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2)}",
           "@font-face{font-family:Anton;src:url(node_modules/@fontsource/anton/files/anton-latin-ext-400-normal.woff2);unicode-range:U+0100-024F}",
           f".sub{{font-family:Anton,Inter;font-weight:400;font-size:{GROESSE}px;line-height:1.15;color:#fff;font-style:normal;opacity:1;"
           "-webkit-text-stroke:22px #000;paint-order:stroke fill;letter-spacing:1px;text-transform:none;"
           "text-shadow:0 6px 21px rgba(0,0,0,.55);top:1310px;padding:0 40px}",
           ".sub b,.sub i{color:inherit;font-style:normal;font-weight:inherit}"]
    for who, col in farben.items():
        css.append(f".sub.{who}{{color:{col};font-style:normal;font-weight:400;opacity:1}}")
    block = "<style>/* Untertitel-Stil 13.12. */\n" + "\n".join(css) + "\n</style>\n"
    assert html.count('</head>') == 1
    html = html.replace('</head>', block + '</head>')
    old = "sub.className = 'sub' + (W? ' '+W[2] : ''); lastW=W; }"
    assert html.count(old) == 1, 'Untertitel-Code nicht gefunden'
    fit = ("sub.className = 'sub' + (W? ' '+W[2] : ''); lastW=W; "
           f"if (W){{ const sp=sub.firstChild; sp.style.fontSize='{GROESSE}px'; const w=sp.offsetWidth; if (w>{BREITE}) sp.style.fontSize=({GROESSE}*{BREITE}/w).toFixed(1)+'px'; }} sub.style.top = (typeof EV!=='undefined' && EV.CARD && t>=EV.CARD-0.05) ? '1440px' : ''; }}")
    return html.replace(old, fit)
