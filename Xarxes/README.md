# Xarxes

Material per a les xarxes socials d'AulariBIT (@aularibit a Instagram).

| Carpeta | Què hi ha |
|---|---|
| `posts/` | Una carpeta per publicació, numerada per ordre (`NN-<sigla>-<tema>/`): el `carrusel.html`, els PNG i un `README.md` amb el que s'hi explica, les dades i el peu de foto. |
| `plantilles/` | Tot el que s'aprofita d'un post a l'altre: l'estil (`estil.css`), els dibuixos (`dibuixos.js`), el generador (`genera.mjs`), la guia de com es fan (`README.md`) i la plantilla de temari (`temari/`). |
| `pendents/` | Esborranys aparcats i el que va sobrar d'altres posts, sense número. |
| `idees/` | Temes i ganxos per a posts futurs, per assignatura. |
| [`publicar.md`](publicar.md) | Com es publica o es programa, el calendari, els hashtags comprovats i les dades del perfil. |

## Un post nou

Per tandes: es proposen els temes i els ganxos de tres o quatre posts alhora (de `idees/`), s'aproven d'una vegada i es van fent un per un.

1. Crea'l (des de l'arrel del repositori). Fa `posts/NN-<sigla>-<tema>/` amb el número següent, la plantilla i l'esquelet del README:
   ```bash
   node Xarxes/plantilles/nou.mjs pro2 llista-revessada
   ```
2. Omple el `carrusel.html` seguint [plantilles/README.md](plantilles/README.md) i genera'l. Amb `--mira`, torna a generar sol cada cop que es desa:
   ```bash
   node Xarxes/plantilles/genera.mjs Xarxes/posts/<carpeta> --fletxa --mira
   node Xarxes/plantilles/genera.mjs Xarxes/posts/<carpeta> --guies /tmp/guies   # el que pot tapar Instagram, en vermell
   ```
   Cada vegada fa també:
   - `mosaic.png`: totes les imatges en petit, per revisar el post d'un cop d'ull;
   - `peu.txt`: el peu de foto del README (les línies «> »), a punt per enganxar;
   - avisos si un text toca el número o la fletxa, surt dels marges, el codi no hi cap o un títol o paràgraf acaba amb una paraula sola.
3. Programa'l seguint [publicar.md](publicar.md).

Les imatges es fan en HTML amb la marca de `Docus/marca/` (colors, lletres i logos) i es converteixen a PNG amb el Chrome de l'ordinador (el `playwright-core` de `Web/`). Instagram: 1080 × 1350 (4:5); el perfil retalla la primera imatge a 3:4, així que cal deixar-hi marge als costats.
