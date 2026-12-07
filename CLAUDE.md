# AulariBIT

Web de recursos per aprendre assignatures de la FIB: teoria gratuïta i oberta (vídeos curts + documentació completa) i pràctica guiada amb subscripció. Comença amb **Paral·lelisme (PAR)**. Projecte independent de la FIB i la UPC.

Font de veritat del projecte: [Docus/privat/bases-del-projecte.pdf](Docus/privat/bases-del-projecte.pdf). Resum a [Docus/privat/bases.md](Docus/privat/bases.md). `Docus/privat/` no surt al repo públic (vegeu [Docus/repo-public.md](Docus/repo-public.md)).

## Idioma i to

- Tot en **català** (interfície, contingut, comentaris de codi, missatges de commit).
- To proper i directe. L'explicació dels apunts, en «nosaltres»; la interfície i els exercicis, en «tu». Frases curtes. Res de llenguatge corporatiu.

## Com treballar

- **Canvis quirúrgics.** Toca només el que demana la tasca. Als apunts, no reescriguis ni reordenis la prosa del costat; si hi veus res a millorar, proposa-ho.
- **Si es pot llegir de dues maneres, pregunta.** No triïs una interpretació en silenci.

## Marca

Guia completa a [Docus/marca.md](Docus/marca.md). Regles que no es poden trencar:

- **Dos colors i prou**: indi `#2E2A6B` i corall `#FF6C4A`. Fons clar crema `#FBF7F2`; fons fosc `#1E1B4B` amb tinta `#F6F1FF`. Cap altre color de marca.
- **Logo**: els SVG de `Docus/marca/` (`isotip/`, `imagotip/`, `xarxes/`, `favicon/`, `construccio/`) es generen amb `Docus/marca/generador/genera.py`. No s'editen a mà; es canvia el generador i es torna a executar. La web fa servir aquesta marca: les còpies són a `Web/public/marca/` i `Web/public/favicon.svg`. El manual de marca és a `Docus/marca/manual-de-marca.tex` (amb el PDF al costat).
- **Dues peces**: isotip (el símbol sol, **sense pins**, per a mida petita) i imagotip «AulariBIT.cat» (amb pins, per a mida gran). Cap pin a l'isotip ni al favicon; per sota de 128 px, isotip.
- **Tipografies** (totes amb llicència OFL): Chakra Petch per a títols, IBM Plex Sans per al text, JetBrains Mono per al codi.
- **Mides de lletra**: només les de l'escala (`--mida-xs` … `--mida-h1` a `Base.astro`), mai un número. Normes i excepcions a [Docus/disseny-web.md](Docus/disseny-web.md).

## Estructura

Cada carpeta té un `README.md` que diu què hi ha. Les que tenen normes pròpies per als agents porten també un `CLAUDE.md` (amb un `AGENTS.md` que hi porta).

- `Docus/`: tot el que és d'AulariBIT i no és de cap assignatura (bases, decisions, guies, manuals, marca). Les bases són a `Docus/privat/`.
- `Material/`: una carpeta per assignatura, cadascuna a la seva manera, i `comu/`. Normes a [Material/CLAUDE.md](Material/CLAUDE.md).
- `Web/`: el projecte Astro sencer. Normes tècniques a [Web/CLAUDE.md](Web/CLAUDE.md).
- `Xarxes/`: material per a les xarxes socials.
- `.github/` i les instruccions dels agents es queden a l'arrel perquè s'apliquin a tot el repositori.
