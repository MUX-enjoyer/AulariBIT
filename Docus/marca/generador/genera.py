"""AulariBIT: generador de la marca.

Formats: isotip (sense pins), imagotip AulariBIT.cat (amb pins, per a mida gran), icona
quadrada per a xarxes socials, favicon (l'isotip sense pins; l'.ico, amb la caixa plena del fons) i els apunts de construcció.

Geometria en unitats del logo (la caixa fa 79 x 79,4 abans d'escalar):
  caixa       x 60,5..139,5  y 39,6..119, marc de gruix F (corall)
  triangle    punta teòrica (100, 40), costats de pendent 1:2, base a y=119 (cantonades =
              cantonades de baix de la caixa); forat amb potes de gruix TH
  pins        anella r=3,5, traç 2, tija 6 (indi)
Totes les juntes se solapen (cap vora no queda tocant-ne una altra just al límit), perquè
les versions d'una sola tinta no facin fils de fons a les unions.

Ús (des de l'arrel del repositori):
  python Docus/marca/generador/genera.py            ho torna a fer tot dins de Docus/marca/
  ESCALA=1.1 python Docus/marca/generador/genera.py la caixa respecte de l'alçada de les majúscules
"""
import os
import struct
import subprocess
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ttf import TTF, cami  # noqa: E402

# Els fitxers surten a Docus/marca/, una carpeta per sobre del generador.
ARREL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# El Chrome de l'ordinador, per als PNG i l'ICO. Es pot canviar amb CHROME=…
CH = os.environ.get("CHROME", r"C:\Program Files\Google\Chrome\Application\chrome.exe")

# Paleta de la marca (Docus/marca.md). El corall és #FF6C4A: amb #FF6B4A, indi i corall
# es quedaven a 4,49:1.
INDI, CORALL, CLAR = "#2E2A6B", "#FF6C4A", "#F6F1FF"
CREMA, NIT = "#FBF7F2", "#1E1B4B"
TH = 18
PIN = dict(r=3.5, sw=2, l=6)
PUNT = dict(r=6, sw=4)                 # anelles que fan de punt a la «i» i al «.»
ESCALA = float(os.environ.get("ESCALA", 1.1))   # la caixa respecte de l'alçada de les majúscules
FONT = TTF(os.path.join(ARREL, "fonts", "ChakraPetch-Bold.ttf"))
BASE, CAP_TOP = 119, 39.6
ESC = (BASE - CAP_TOP) / 700           # Chakra Petch: majúscules de 700 unitats
ESPAI = 4                              # de la caixa a la «u» de l'imagotip


def n(v):
    v = round(v, 3)
    return str(int(v)) if v == int(v) else str(v)


def simbol(tinta, corall, pins, f=3):
    """La caixa amb la A, en unitats sense escalar."""
    sw = PIN["sw"]
    fa = 40 + 2 * TH                       # punta del forat
    vf = lambda y: 100 + 0.5 * (y - fa)    # vora dreta del forat a l'alçada y (l'esquerra és 200 - vf)
    # Dues vores que coincideixen exactament fan un fil quan el navegador suavitza els
    # contorns. Per això:
    #  - els costats de la caixa s'aturen a 118,5 i no a la base (119), on hi ha el triangle;
    #  - el costat de baix només arriba a 119 dins del forat; sota les potes queda a 118,5;
    #  - la cara de dalt es pinta a part (vegeu més avall).
    # (els costats pugen fins a dalt de tot i s'encavalquen amb la cara de dalt)
    baix = (f'<path fill="{corall}" d="M60.5 39.6H{n(60.5 + f)}V{n(119 - f)}H{n(139.5 - f)}V39.6'
            f'H139.5V118.5H{n(vf(118.5))}L{n(vf(119))} 119H{n(200 - vf(119))}L{n(200 - vf(118.5))} 118.5'
            f'H60.5Z"/>')
    dalt = f'<path fill="{corall}" d="M60.5 39.6H139.5V{n(39.6 + f)}H60.5Z"/>'
    forat = f'M100 {n(fa)}L{n(60.5 + TH)} 119H{n(139.5 - TH)}Z'
    if pins:
        # La punta comença on el triangle fa l'amplada del pin i es pinta per sobre de la
        # cara de dalt: el pin la continua sense escaló.
        wt = sw / 2
        tri = f'<path fill="{tinta}" fill-rule="evenodd" d="M{n(100 - wt)} {n(40 + sw)}H{n(100 + wt)}L139.5 119H60.5Z{forat}"/>'
        s = baix + dalt + tri
        yt = 40 + sw
    else:
        # Sense pins, el triangle va sencer fins a la punta (100, 40) i la cara de dalt el tapa:
        # les dues formes s'encavalquen en lloc de tocar-se just a la vora.
        tri = f'<path fill="{tinta}" fill-rule="evenodd" d="M100 40L139.5 119H60.5Z{forat}"/>'
        s = baix + tri + dalt
    if pins:
        r, l = PIN["r"], PIN["l"]
        s += f'<g fill="none" stroke="{tinta}" stroke-width="{sw}">'
        # les tiges entren 2 unitats dins de la forma de la qual surten
        s += f'<path d="M100 {n(yt + 2)}V{n(39.6 - l)}"/><circle cx="100" cy="{n(39.6 - l - r)}" r="{r}"/>'
        for x in (60.5 + TH / 2, 139.5 - TH / 2):
            s += f'<path d="M{n(x)} 117V{n(119 + l)}"/><circle cx="{n(x)}" cy="{n(119 + l + r)}" r="{r}"/>'
        s += "</g>"
    return s


def escalat(cos):
    """Escala el símbol des de la cantonada de baix a l'esquerra (60,5, 119): la base no es mou."""
    return f'<g transform="translate({n(60.5 * (1 - ESCALA))} {n(119 * (1 - ESCALA))}) scale({ESCALA})">{cos}</g>'


def caixa_bbox(pins, s=1.0):
    """(x0, y0, x1, y1) del símbol escalat s des de (60,5, 119)."""
    pad = PIN["sw"] / 2
    y0 = 39.6 - PIN["l"] - 2 * PIN["r"] - pad if pins else 39.6
    y1 = 119 + PIN["l"] + 2 * PIN["r"] + pad if pins else 119
    t = lambda x, y: (60.5 + (x - 60.5) * s, 119 + (y - 119) * s)
    (x0, y0), (x1, y1) = t(60.5, y0), t(139.5, y1)
    return x0, y0, x1, y1


def text(x, tinta, pins, corall=CORALL):
    """«ulariBIT.cat» a partir de x; amb pins, la «i» i el «.» porten anella.
    Torna (svg, x final, {lletra: centre x} de les anelles)."""
    colors = [(c, tinta) for c in "ulari"] + [(c, corall) for c in "BIT"] + [(c, tinta) for c in ".cat"]
    s, anelles, centres = "", "", {}
    for ch, col in colors:
        g = FONT.cmap[ord(ch)]
        cs = FONT.contorns(g)
        xs = [p[0] for c in cs for p in c]
        cx = x + (min(xs) + max(xs)) / 2 * ESC
        if pins and ch == "i":
            cs = [c for c in cs if min(p[1] for p in c) < 520]       # fora el punt
            top = BASE - 498 * ESC
            cy = BASE - 634 * ESC
            centres["i"] = (cx, cy)
            anelles += (f'<path stroke="{col}" d="M{n(cx)} {n(top + 1.5)}V{n(cy + PUNT["r"])}"/>'
                        f'<circle stroke="{col}" cx="{n(cx)}" cy="{n(cy)}" r="{PUNT["r"]}"/>')
        if pins and ch == ".":
            cy = BASE - PUNT["r"] - PUNT["sw"] / 2
            centres["."] = (cx, cy)
            anelles += f'<circle stroke="{col}" cx="{n(cx)}" cy="{n(cy)}" r="{PUNT["r"]}"/>'
            cs = []
        if cs:
            s += f'<path fill="{col}" transform="translate({n(x)} {BASE}) scale({round(ESC, 6)})" d="{cami(cs)}"/>'
        x += FONT.adv(g) * ESC
    if anelles:
        s += f'<g fill="none" stroke-width="{PUNT["sw"]}">{anelles}</g>'
    return s, x, centres


def doc(vb, cos, titol="AulariBIT"):
    x, y, w, h = vb
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{n(x)} {n(y)} {n(w)} {n(h)}" '
            f'role="img" aria-label="{titol}"><title>{titol}</title>{cos}</svg>\n')


def desa(nom, txt):
    """nom = «carpeta/fitxer» dins de Docus/marca/."""
    p = os.path.join(ARREL, nom)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w", encoding="utf-8").write(txt)


MODES = {"clar": (INDI, CORALL), "fosc": (CLAR, CORALL),
         "mono": (INDI, INDI), "blanc": ("#FFFFFF", "#FFFFFF")}

# Isotip: el símbol sol, sense pins, quadrat
for mode, (t, c) in MODES.items():
    m = 6
    desa(f"isotip/aularibit-isotip-{mode}.svg", doc((60.5 - m, 39.6 - m, 79 + 2 * m, 79.4 + 2 * m), simbol(t, c, False)))

# Imagotip: el símbol fa de A d'«AulariBIT.cat», amb pins. És per a mida gran; en petit
# es fa servir l'isotip.
for mode, (t, c) in MODES.items():
    x0, y0, x1, y1 = caixa_bbox(True, ESCALA)
    lletres, xf, _ = text(x1 + ESPAI, t, True, c)
    yt = min(y0, BASE - 712 * ESC)
    m = 6
    desa(f"imagotip/aularibit-imagotip-{mode}.svg",
         doc((x0 - m, yt - m, xf - x0 + 2 * m, y1 - yt + 2 * m), escalat(simbol(t, c, True)) + lletres,
             "AulariBIT.cat"))

# Icona per a xarxes socials: l'isotip centrat en un quadrat 1:1 amb fons, en clar i en fosc.
# El símbol ocupa el 58% del costat: així cap dins del cercle quan la xarxa retalla l'avatar
# rodó (un quadrat hi cap si fa menys del 70,7% del diàmetre).
COSTAT = 79.4 / 0.58
for mode, (fons, t) in {"clar": (CREMA, INDI), "fosc": (NIT, CLAR)}.items():
    x, y = 100 - COSTAT / 2, 79.3 - COSTAT / 2
    desa(f"xarxes/aularibit-xarxes-{mode}.svg", doc(
        (x, y, COSTAT, COSTAT),
        f'<rect x="{n(x)}" y="{n(y)}" width="{n(COSTAT)}" height="{n(COSTAT)}" fill="{fons}"/>' + simbol(t, CORALL, False)))

# Favicon: l'isotip sense pins.
#  - favicon.svg: sense fons, canvia sol de tinta amb el mode clar o fosc del navegador
#  - favicon-clar.svg i favicon-fosc.svg: sense fons, cada mode fix (la web tria el bo amb JavaScript)
#  - favicon.ico (16, 32, 48) i favicon-32.png: la versió clara amb l'interior de la caixa pintat
#    de crema, perquè no canvien de mode i no sabem sobre quin fons sortiran
m = 2
vb = (60.5 - m, 39.6 - m, 79.4 + 2 * m, 79.4 + 2 * m)
fav = lambda t: simbol(t, CORALL, False)
desa("favicon/favicon.svg", doc(vb, fav(INDI).replace(f'fill="{INDI}"', 'class="t"')).replace(
     "</title>", f"</title><style>.t{{fill:{INDI}}}@media (prefers-color-scheme:dark){{.t{{fill:{CLAR}}}}}</style>"))
desa("favicon/favicon-clar.svg", doc(vb, fav(INDI)))
desa("favicon/favicon-fosc.svg", doc(vb, fav(CLAR)))
FAV_AMB_FONS = doc(vb, f'<path fill="{CREMA}" d="M60.5 39.6H139.5V118.5H60.5Z"/>' + fav(INDI))

# Apunts de construcció: les peces esvaïdes i, a sobre, les guies i les mides en verd.
# El verd és una anotació tècnica, no un color de marca.
GUIA, GUIATEXT = "#1D9E75", "#1D7A5C"


def notes(cos, mida=5):
    return (f'<g font-family="\'JetBrains Mono\', ui-monospace, monospace" font-size="{mida}" fill="{GUIATEXT}">'
            f'{cos}</g>')


def t(x, y, s, ancora=None, mida=None, color=None):
    a = f' text-anchor="{ancora}"' if ancora else ""
    a += f' font-size="{mida}"' if mida else ""
    a += f' fill="{color}"' if color else ""
    return f'<text x="{n(x)}" y="{n(y)}"{a}>{s}</text>'


def guies(d, gruix=0.4):
    return (f'<g stroke="{GUIA}" stroke-width="{gruix}" stroke-dasharray="{n(2 * gruix)} {n(3 * gruix)}" fill="none">'
            f'<path d="{d}"/></g>')


def linies(d, discontinu=False, gruix=0.6):
    da = f' stroke-dasharray="{n(gruix * 10 / 3)} {n(gruix * 7 / 3)}"' if discontinu else ""
    return f'<g stroke="{GUIA}" stroke-width="{gruix}" fill="none"><path d="{d}"{da}/></g>'


def cota_h(x0, x1, y, m=3):
    return f"M{n(x0)} {n(y)}H{n(x1)}M{n(x0)} {n(y - m)}V{n(y + m)}M{n(x1)} {n(y - m)}V{n(y + m)}"


def cota_v(x, y0, y1, m=3):
    return f"M{n(x)} {n(y0)}V{n(y1)}M{n(x - m)} {n(y0)}H{n(x + m)}M{n(x - m)} {n(y1)}H{n(x + m)}"


# 1. La caixa: marc, pendent, potes, forat i pins (unitats sense escalar)
fa = 40 + 2 * TH
yp = 39.6 - PIN["l"] - PIN["r"]                 # centre de l'anella de dalt
yb = 119 + PIN["l"] + PIN["r"]                  # centre de les anelles de baix
caixa = (
    guies("M22 39.6H150M22 76H150M22 119H150")
    + t(2, 41.2, "39,6") + t(2, 77.6, "76") + t(2, 120.6, "119")
    # pendent: les vores del triangle allargades fins a la punta teòrica
    + linies("M104 32L56.5 127M96 32L143.5 127")
    + linies(f"M100 {fa}L74.5 127M100 {fa}L125.5 127", True)
    + linies("M65 100H70L65 110Z") + t(62, 107, "1:2", "end")
    # mides de la caixa
    + linies(cota_h(60.5, 139.5, 14)) + t(100, 11, "79", "middle")
    + linies(cota_v(158, 39.6, 119)) + t(162, 101, "79,4")
    # gruix de les potes
    + linies(cota_h(60.5, 60.5 + TH, 142) + cota_h(139.5 - TH, 139.5, 142))
    + t(69.5, 151, "18", "middle") + t(130.5, 151, "18", "middle")
    + t(56, 144, "gruix de la pota", "end")
    # forat
    + t(172, 74, "punta del forat:") + t(172, 80, "40 + 2 × 18 = 76")
    # marc
    + linies("M138 50H170")
    + t(172, 48, "marc: gruix 3") + t(172, 54, "quadrat i tancat")
    # costat de baix
    + linies("M100 117.6V160") + t(100, 166, "costat de baix: només es veu", "middle")
    + t(100, 172, "dins del forat, sota les potes", "middle")
    # cantonades
    + f'<circle cx="139.5" cy="119" r="3" fill="none" stroke="{GUIA}" stroke-width="0.6"/>'
    + linies("M142.5 120L170 125")
    + t(172, 124, "cantonades del triangle =") + t(172, 130, "cantonades de la caixa")
    # pins
    + linies(f"M104 {n(yp)}L170 {n(yp - 4)}") + t(172, yp - 6, "pin: anella r 3,5 · traç 2 · tija 6")
    + t(172, yp, "neix de la punta, que fa 2")
    + linies(f"M{n(130.5 + 4)} {n(yb)}L170 {n(yb + 12)}") + t(172, yb + 14, "pins d'entrada: sota el")
    + t(172, yb + 20, "centre de cada pota")
)
desa("construccio/aularibit-construccio-caixa.svg", doc(
    (0, 2, 272, 176), f'<g opacity="0.45">{simbol(INDI, CORALL, True)}</g>' + notes(caixa),
    "AulariBIT: construcció de la caixa"))

# 2. L'imagotip: la caixa fa d'A i s'alinea amb el text
x0, y0, x1, y1 = caixa_bbox(True, ESCALA)
lletres, xf, anelles = text(x1 + ESPAI, INDI, True)
cap = BASE - 700 * ESC
dalt_caixa = 119 - 79.4 * ESCALA
xi, yi = anelles["i"]
xp, ypt = anelles["."]
g = 1.2                                          # gruix de les guies, més gran: el dibuix és ample
alin = (
    guies(f"M8 {n(dalt_caixa)}H{n(xf + 10)}M8 {n(cap)}H{n(xf + 10)}M8 119H{n(xf + 10)}", g)
    + t(xf + 14, dalt_caixa - 1, "caixa: 110 %") + t(xf + 14, cap + 8, "majúscules")
    + t(xf + 14, 122.5, "línia de base")
    + linies(cota_v(x0 - 12, dalt_caixa, 119, 5), gruix=g) + t(x0 - 18, 84, "110 %", "end")
    + linies(cota_h(x1, x1 + ESPAI, 166, 5), gruix=g)
    + linies(f"M{n(x1)} 119V171M{n(x1 + ESPAI)} 119V171", True, g)
    + t(x1 + ESPAI + 8, 170, "4: de la caixa a la «u»")
    + linies(f"M{n(xi - 8)} {n(yi - 6)}L{n(xi - 30)} {n(yi - 22)}", gruix=g)
    + t(xi - 33, yi - 22, "«i»: tija + anella r 6, traç 4", "end")
    + linies(f"M{n(xp)} {n(ypt + 9)}V164", gruix=g)
    + t(xp - 6, 170, "«.»: anella r 6, traç 4, sobre la base", "end")
)
desa("construccio/aularibit-construccio-imagotip.svg", doc(
    (0, 10, xf + 100, 172),
    f'<g opacity="0.45">{escalat(simbol(INDI, CORALL, True))}{lletres}</g>' + notes(alin, 10),
    "AulariBIT: alineació de l'imagotip"))


def png(svg, mida, desti, fons="transparent", alt=None, marge=0):
    """mida = amplada en px; alt = alçada (si no, quadrat). marge = px de fons al voltant del logo."""
    alt = alt or mida
    p = os.path.join(tempfile.gettempdir(), "aularibit-captura.html")
    src = "file:///" + os.path.join(ARREL, svg).replace("\\", "/")
    open(p, "w", encoding="utf-8").write(
        f'<html><body style="margin:0;padding:{marge}px;background:{fons}"><img src="{src}" '
        f'width="{mida - 2 * marge}" height="{alt - 2 * marge}" style="display:block"></body></html>')
    subprocess.run([CH, "--headless", "--disable-gpu", "--hide-scrollbars", "--default-background-color=00000000",
                    f"--window-size={mida},{alt}", "--force-device-scale-factor=1",
                    f"--screenshot={os.path.join(ARREL, desti)}", "file:///" + p.replace("\\", "/")], capture_output=True)
    os.remove(p)


desa("favicon/favicon-amb-fons.svg", FAV_AMB_FONS)                # només per fer l'.ico i el PNG
for mida in (16, 32, 48):
    png("favicon/favicon-amb-fons.svg", mida, f"favicon/favicon-{mida}.png")
os.remove(os.path.join(ARREL, "favicon/favicon-amb-fons.svg"))
pngs = [(m, open(os.path.join(ARREL, f"favicon/favicon-{m}.png"), "rb").read()) for m in (16, 32, 48)]
cap_ico = struct.pack("<HHH", 0, 1, len(pngs))
off = 6 + 16 * len(pngs)
dirs, dades = b"", b""
for m, d in pngs:
    dirs += struct.pack("<BBBBHHII", m, m, 0, 0, 1, 32, len(d), off + len(dades))
    dades += d
open(os.path.join(ARREL, "favicon/favicon.ico"), "wb").write(cap_ico + dirs + dades)
for m in (16, 48):
    os.remove(os.path.join(ARREL, f"favicon/favicon-{m}.png"))

# Icones de xarxes en PNG (1080 x 1080, la mida que demanen la majoria de xarxes)
for mode in ("clar", "fosc"):
    png(f"xarxes/aularibit-xarxes-{mode}.svg", 1080, f"xarxes/aularibit-xarxes-{mode}.png")

# Imagotip en PNG amb fons (crema o nit), per enganxar-lo on no es pot posar un SVG
# (missatges, documents, correus). 2000 px d'amplada i 160 px de marge de fons al voltant.
for mode, fons in (("clar", CREMA), ("fosc", NIT)):
    x0, y0, x1, y1 = caixa_bbox(True, ESCALA)
    _, xf, _ = text(x1 + ESPAI, INDI, True)
    yt = min(y0, BASE - 712 * ESC)
    w, h = xf - x0 + 12, y1 - yt + 12                     # el viewBox de l'imagotip
    marge = 160
    amp = 2000
    png(f"imagotip/aularibit-imagotip-{mode}.svg", amp, f"imagotip/aularibit-imagotip-{mode}.png", fons,
        round((amp - 2 * marge) * h / w) + 2 * marge, marge)

for d in ("isotip", "imagotip", "xarxes", "favicon", "construccio"):
    print(d, sorted(os.listdir(os.path.join(ARREL, d))))
