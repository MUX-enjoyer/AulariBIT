# Docus

Tot el que és d'AulariBIT i no és de cap assignatura.

- [Bases del projecte](privat/bases.md) (resum) i el document sencer: [bases-del-projecte.pdf](privat/bases-del-projecte.pdf), amb el `.tex` al costat. Són a `privat/`, que no surt al repo públic.
- [Repo públic](repo-public.md): què s'hi publica i com s'actualitza.
- [Decisions de la web](decisions.md): per què Astro, Cloudflare, MDX, com s'organitza el contingut i com van els comptes.
- [Com escriure un capítol](com-escriure.md).
- [Arquitectura de la web](arquitectura-web.md) (comptes, editor, Fòrum, avisos) i [operacions](operacions.md) (Node, dominis, DNS).
- [Disseny de la web](disseny-web.md) i [exercicis interactius](exercicis-interactius.md).
- Manuals, en LaTeX i en PDF: [de disseny](manual-de-disseny.pdf) i [del temari](manual-del-temari.pdf). Comparteixen l'aspecte (`normes-comu.tex`).
- [Guia de marca](marca.md). Tot el material de marca és a [marca/](marca/): el manual, els logos, la lletra i el generador. És la carpeta que es passa a qui hagi de fer servir la marca.
- [Esborranys](esborranys/README.md): documents a mig fer, com la guia de la web en LaTeX. No manen.
- [Planificació de les assignatures](planificacio-assignatures/INDEX.md): la proposta del 4-10-2026 de temes, lliçons i exercicis per a EDA, PRO2 i IC, amb l'estat actual. És un mapa de partida, no la norma: l'estat real és a `Material/`, a [exercicis-interactius.md](exercicis-interactius.md) i al codi.

## Quin mana

- Logo i identitat: `marca/manual-de-marca.tex`. `marca.md` és el resum per treballar.
- Disseny de la web: `manual-de-disseny.tex`. `disseny-web.md` és el resum per treballar.
- Temari: `manual-del-temari.tex`.
- Els `.md` i els `.tex` han d'anar alhora: si canvies un, canvia l'altre al mateix commit. Si es contradiuen, mana el `.tex`, i la feina és no deixar que es contradiguin.
- Als capítols és al revés: si el `.mdx` i el `T<N>.tex` del PDF es contradiuen, mana el `.mdx` (vegeu [com-escriure.md](com-escriure.md)).
- Els documents d'[esborranys/](esborranys/README.md) no manen. Si es contradiuen amb un manual, té raó el manual.

Els manuals es compilen amb XeLaTeX dues vegades (índex i llistes) des de la seva carpeta, o amb `tectonic -X compile <fitxer>.tex`.

Els logos vectorials dels documents s'actualitzen amb `node Docus/marca/generador/prepara-manual.mjs` des de l'arrel.
