# Diapositives

Diapositives per gravar el vídeo de cada capítol. Una presentació per capítol, en HTML, amb l'estètica de la web i del manual de marca.

Obre [index.html](index.html) amb el navegador (doble clic) i tria'n una.

## Tecles

| Tecla | Què fa |
|---|---|
| `→`, `espai`, `Re Pàg`, clic | Endavant. Si la diapositiva té passos, primer els mostra d'un en un |
| `←`, `Av Pàg` | Enrere |
| `Inici`, `Fi` | Primera i última |
| `M` | Mode clar o fosc (es recorda) |
| `F` | Pantalla completa |
| `?` | Ajuda |
| `Ctrl+P` | Desa-les en PDF: una diapositiva per pàgina, a 1920 × 1080 i amb tots els passos visibles |

L'adreça porta el número de la diapositiva (`…/02-makefile.html#5`), i `?mode=fosc` obre en mode fosc. El cursor s'amaga sol si no el mous.

## Com estan fetes

- `diapos.css`: colors, tipografies i tipus de diapositiva. Les fonts es baixen de Google Fonts: cal connexió la primera vegada.
- `diapos.js`: escala el llenç (1920 × 1080) a la finestra, posa el peu, ressalta el codi i porta la navegació. Sense dependències.
- `Material/<sigla>/diapositives/<NN-tema>/<NN-capitol>.html`: una presentació per capítol, amb els mateixos noms que els temes i capítols de l'assignatura.

Cada diapositiva és un `<section class="diapo">`. Tipus:

- `portada`: el logo i el nom del capítol. Sempre la primera.
- (cap classe): títol `<h2>` i contingut.
- `final`: el logotip, una frase i el capítol següent.

Peces que pots fer servir a dins:

- `<pre data-nom="C++"><code class="cpp">…</code></pre>`: codi (`cpp`, `bash` o `make`). `class="mitja"` o `class="petit"` si no hi cap; `data-destaca="2,5-7"` marca línies amb una barra corall. Dins de l'HTML, `<` s'escriu `&lt;`.
- `<aside class="caixa compte|nota|definicio">` amb `<p class="cap-caixa"><span class="tipus">Compte!</span>Títol</p>`: les caixes de la web.
- `<div class="costat">` (dues columnes) o `costat tres`, `<div class="targeta">`, `<div class="centre">`.
- `<div class="figura">` amb un SVG: les mateixes classes `f-*` que les figures de la web.
- `class="pas"` en un element, o `data-passos` en un contenidor (cada fill és un pas): surten d'un en un.

Si el contingut no hi cap, no s'encongeix: surt per sota del peu. Retalla text o fes el codi més petit.
