# Guia de marca

Resum per treballar al repositori. El document complet és el manual de marca (Brand Book, versió 2.4, octubre de 2026: `Docus/marca/manual-de-marca.tex` i el PDF compilat al costat; la part de la web és a `Docus/guia-de-la-web.tex`). Si es contradiuen, s'actualitzen tots dos.

## El nom

- **Aulari** fa referència a l'aula, on es fan les classes.
- **BIT** juga amb un doble sentit: el bit, la peça més petita d'informació, i les tres primeres lletres del cognom de l'autor, Bitlloch.

L'imagotip porta el domini, **AulariBIT.cat**: la marca és una web, i el `.cat` diu on trobar-la i que és en català.

S'escriu sempre **AulariBIT**: una sola paraula, A majúscula, «ulari» en minúscula i «BIT» en majúscules. Mai «Aularibit», «AULARIBIT», «Aulari BIT» ni «aulariBIT». Excepció: el domini i els usuaris, en minúscula perquè ho imposa el sistema (`aularibit.cat`, `@aularibit`, `contacte@aularibit.cat`).

Color del nom:

- **Als logos**: «BIT» en corall als dos modes. El logo està exempt de la norma de contrast.
- **Dins d'un text o d'un títol**: «AulariBIT» del color del text, amb «BIT» en negreta (700). En mode clar, «BIT» en indi (el corall sobre crema no passa); en mode fosc, en corall. A la web ho fa `.nom-marca` (`Base.astro`) amb `textAmbMarca()` (`lib/text.ts`).

## El símbol

L'isotip fa referència a un **multiplexor**: un circuit digital que tria quin dels senyals d'entrada passa a la sortida. Normalment es dibuixa com un trapezi, però de vegades també com un triangle dins d'una caixa. El símbol agafa aquest dibuix perquè faci de A d'«Aulari». Els pins (anelles buides) representen els terminals del circuit: dues entrades a sota i una sortida a dalt. Només surten a l'imagotip.

El manual mostra l'esquema de referència, redibuixat i girat a partir de [«Multiplekser.svg»](https://commons.wikimedia.org/wiki/File:Multiplekser.svg) (Wojciech mula i Skrzeczu, Wikimedia Commons, CC BY-SA 3.0 i GFDL 1.2 o posterior).

Construcció (unitats del generador; apunts a `Docus/marca/construccio/`):

- **Caixa** de 79 × 79,4 (x 60,5–139,5, y 39,6–119). Marc corall de gruix 3, quadrat i tancat.
- **Triangle** indi que omple la caixa de dalt a baix: punta teòrica (100, 40), costats de pendent 1:2. Les cantonades de baix coincideixen amb les de la caixa.
- **Potes** de 18, el traç de la Chakra Petch Bold. El forat comença a la punta + 36 (76).
- El **costat de baix** de la caixa queda sota les potes: només es veu dins del forat, com una ratlla corall.
- **Pins** (només a l'imagotip): anella r = 3,5, traç 2, tija 6, tot indi. El de sortida neix de la punta del triangle, que allà fa l'amplada del pin, i passa per sobre del marc. Els dos d'entrada, sota el centre de cada pota.
- Les formes s'encavalquen; mai no es toquen just al límit. Si no, en monocolor surten fils a les juntes.

## Les dues peces

| Peça | Què hi ha | Mida |
|---|---|---|
| **Isotip** | El símbol sol: la caixa amb la A. **Sense pins** | Petita: de 16 a 128 px |
| **Imagotip** | «AulariBIT.cat», amb el símbol fent d'A. **Amb pins** | Gran: 128 px o més |

A l'imagotip, el símbol és la primera lletra: no se'n separa. Per al símbol sol, l'isotip.

Imagotip:

- El símbol fa el **110 %** de l'alçada de les majúscules i té la base a la línia de base. Al 100 %, el triangle faria just l'alçada d'una majúscula; el 10 % de més fa que la caixa, que és buida, no es vegi més petita que les lletres.
- De la caixa a l'inici de la «u» hi ha 4 unitats: 10,2 fins al traç, com si fos una «B», en lloc dels 6,8 que tocarien entre la A i la «u»: la caixa té el costat recte, no en diagonal.
- «ulari» i «.cat» en indi; «BIT» en corall.
- La «i» és un pin: tija i anella on hi havia el punt. El punt de «.cat» és una anella sobre la línia de base. Les dues anelles fan r = 6 i traç 4.

Formats derivats de l'isotip:

- **Icona de xarxes**: l'isotip al 58 % del costat d'un quadrat 1:1 amb fons crema o nit. Així aguanta el retall rodó de l'avatar.
- **Favicon**: l'isotip sense fons, amb el triangle indi en mode clar i clar en mode fosc. L'`.ico` porta l'interior de la caixa pintat de crema, perquè no canvia de mode.

Regles d'ús:

- Cap pin a l'isotip ni al favicon.
- Per sota de 128 px, cap pin: isotip, no imagotip.
- Mides mínimes: l'imagotip, a partir de 128 px; per sota, l'isotip, fins als 16 px del favicon.
- Sempre els fitxers originals: no es retallen, no es deformen, no es giren, no se'n canvien els colors i no s'hi afegeixen ombres, contorns ni peces d'una altra versió.
- **Espai de protecció**: al voltant de cada peça, com a mínim el gruix d'una pota de la A (x). A l'isotip, x = 18 unitats; a l'imagotip, 19,8 (la caixa és al 110 %). A les dues, gairebé un quart de l'amplada de la caixa. Es compta des del dibuix, no des de la vora de l'SVG (que ja porta 6 unitats de marge).

Quina peça va a cada lloc:

| Suport | Peça |
|---|---|
| Capçalera web | Imagotip (isotip si fa menys de 128 px) |
| Favicon | `favicon.svg` + `favicon.ico` |
| Perfil de xarxes | Icona de xarxes, clara o fosca |
| Portada d'apunts | Imagotip |
| Miniatura de vídeo | Isotip o imagotip `-blanc` sobre foto o vídeo, `-fosc` sobre nit |
| Segell d'una tinta | Isotip `-mono` |

## Fitxers

Tot és a `Docus/marca/`, una sola carpeta per passar a qui hagi de fer servir la marca: el manual (`manual-de-marca.tex` i `.pdf`), els logos, la lletra i el generador.

| Carpeta | Fitxers |
|---|---|
| `isotip/` | `aularibit-isotip-{clar,fosc,mono,blanc}.svg` |
| `imagotip/` | `aularibit-imagotip-{clar,fosc,mono,blanc}.svg` |
| `xarxes/` | `aularibit-xarxes-{clar,fosc}.svg` i `.png` de 1080 × 1080 |
| `favicon/` | `favicon.svg` (canvia sol amb el mode del navegador), `favicon-{clar,fosc}.svg` (cada mode fix), `favicon.ico` (16, 32 i 48 px) i `favicon-32.png` |
| `construccio/` | Apunts de construcció de la caixa i de l'alineació de l'imagotip |
| `fonts/` | `ChakraPetch-Bold.ttf`, `ChakraPetch-SemiBold.ttf` i `OFL.txt` (la llicència); `JetBrainsMono-{Regular,Bold}.ttf` i `OFL-JetBrainsMono.txt`, per compilar el manual on no estigui instal·lada (amb Tectonic: `tectonic -X compile manual-de-marca.tex`) |
| `generador/` | `genera.py`, `ttf.py` i `prepara-manual.mjs` |

Quina versió segons el fons:

- **Mode clar**: `-clar` sobre crema.
- **Mode fosc**: `-fosc` sobre nit (l'indi passa a tinta clara; el corall no canvia).
- **Una tinta** (`-mono` tot indi, `-blanc` sobre nit, foto o vídeo): per a suports especials (segells, vídeo, impressió d'un sol color), no per a la web.

El text ja és en corbes: es veu igual sense tenir la tipografia instal·lada.

Enllaç del favicon:

```html
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="32x32">
```

Per regenerar-ho tot (cal Python 3, Node.js i el Chrome de l'ordinador per als PNG i l'ICO; `CHROME=…` si és en un altre lloc):

```bash
python Docus/marca/generador/genera.py
node Docus/marca/generador/prepara-manual.mjs
```

La segona ordre torna a posar els logos i els apunts de construcció dins de `manual-de-marca.tex` i `guia-de-la-web.tex`. `ESCALA=…` canvia la mida del símbol respecte de les majúscules a l'imagotip (per defecte 1,1). La lletra la llegeix de `Docus/marca/fonts/ChakraPetch-Bold.ttf`. Chakra Petch és de Cadson Demak, amb llicència SIL Open Font License 1.1: es baixa de [Google Fonts](https://fonts.google.com/specimen/Chakra+Petch) (font original a [GitHub](https://github.com/cadsondemak/Chakra-Petch)).

## Colors

Indi i corall són els colors d'identitat. La marca té **dues paletes amb la mateixa importància**, una per a cada mode. Cada paleta té tres colors i no es barregen entre elles.

| Paper | Mode clar | Mode fosc |
|---|---|---|
| Fons | Crema `#FBF7F2` (251, 247, 242) | Nit `#1E1B4B` (30, 27, 75) |
| Text i estructura | Indi `#2E2A6B` (46, 42, 107) | Tinta clara `#F6F1FF` (246, 241, 255) |
| Accent | Corall `#FF6C4A` (255, 108, 74) | Corall `#FF6C4A` (255, 108, 74) |

En canviar de mode, la crema passa a nit i l'indi a tinta clara. **El corall és l'únic color compartit i no canvia.** El blanc no forma part de cap paleta.

El corall és `#FF6C4A` i no `#FF6B4A` perquè indi i corall arribin al 4,5:1: amb l'antic es quedaven a 4,49.

### Contrast (WCAG AA), només dins de cada paleta

| Mode clar | Ràtio | | Mode fosc | Ràtio | |
|---|---|---|---|---|---|
| Indi / crema | 11,86 | Sí | Tinta clara / nit | 14,42 | Sí |
| Indi / corall | 4,52 | Sí | Nit / corall | 5,71 | Sí |
| Corall / crema | 2,63 | **No** | Corall / tinta clara | 2,53 | **No** |

La ràtio és la mateixa en invertir text i fons. Els veredictes es calculen sense arrodonir. Dins de cada paleta, les combinacions «Sí» ho són també per a text petit, i la mida no salva cap «No».

### Com es fa servir el corall

- **Mode clar: el corall és només forma.** Botons, barres, subratllats, números, el marc i el BIT dels logos. Mai text, ni petit ni gran. Títols i enllaços en indi; l'enllaç porta el subratllat corall.
- **Mode fosc: el corall també pot ser text.** Títols, enllaços i destacats sobre nit. El text llarg continua en tinta clara.
- **Botons corall**: el text va en el color fosc de la paleta. Indi en mode clar, nit en mode fosc. Mai blanc, crema ni tinta clara.
- Regla general: l'indi (o la tinta clara) per a l'estructura, el corall com a accent. Si el corall surt a tot arreu, deixa de cridar l'atenció, encara que passi el contrast (un paràgraf sencer en corall sobre nit és un error d'ús).

A la web és la variable `--sobre-corall` (`Base.astro`). El correu d'accés, que sempre és en mode clar, porta el botó amb text indi.

Tons auxiliars de la web, fora de la paleta: `--fons-targeta`, `--tinta-suau` (text secundari) i `--vora`, cada un amb el seu valor per a cada mode. Pendent de decidir si entren al manual com a tons secundaris.

## Tipografia

| Ús | Família | Per què |
|---|---|---|
| Nom dels logos, títols, botons, etiquetes | Chakra Petch (600 / 700) | Rectes amb cantonades tallades. Les potes del símbol tenen el gruix del seu traç Bold |
| Text llarg | IBM Plex Sans | Neutra i llegible en paràgrafs llargs |
| Codi | JetBrains Mono | Monoespaiada clara, lligadures opcionals |

Totes tres tenen llicència OFL, coherent amb la idea de coneixement obert.

Als logos, tot el nom va en Chakra Petch Bold (700), en corbes.

### Escala de la web

Mides en px de CSS. Als rangs, el valor petit és el del mòbil i el gran el de pantalla ampla.

| Nivell | Família | Pes | Mida (px) | Interlineat |
|---|---|---|---|---|
| Display | Chakra Petch | 700 | 48–80 | 1,0 |
| h1 | Chakra Petch | 700 | 32–44 | 1,2 |
| h2 | Chakra Petch | 700 | 24–30 | 1,2 |
| h3 | Chakra Petch | 600 | 20 | 1,2 |
| Botó | Chakra Petch | 700 | 16 | 1,2 |
| Etiqueta | Chakra Petch | 600 | 13, espaiat +4 % | — |
| Text | IBM Plex Sans | 400 | 17 | 1,6 |
| Negreta | IBM Plex Sans | 600 | 17 | 1,6 |
| Text petit | IBM Plex Sans | 400 | 14 | 1,5 |
| Codi | JetBrains Mono | 400 | 90 % del text (≈15) | 1,5 |
| Codi destacat | JetBrains Mono | 700 | 28–32 | — |

A la versió per imprimir, el text va a 11 pt.

Regles:

- Chakra Petch només per a títols, botons i etiquetes. Mai paràgrafs.
- IBM Plex Sans per a tot el que es llegeix seguit. Mai per sota de 14 px.
- JetBrains Mono només per a codi, dades i noms de fitxer. Mai títols.
- Com a màxim dos pesos per família a cada pàgina.
- Els botons tenen les cantonades tallades, com la Chakra Petch.

## Pendent de validar

Espai de protecció, mides mínimes (de moment, només que l'imagotip no baixa de 128 px), usos incorrectes (deformacions, girs, ombres, contorns, colors fora de paleta), equivalències en paper i la taula de quina peça va a cada lloc. Fins que no s'aprovin, es fan servir els originals sense retocs.
