# AulariBIT

Web de recursos per aprendre assignatures de la FIB: teoria gratuïta i oberta (vídeos curts + documentació completa) i pràctica guiada amb subscripció. Comença amb **Paral·lelisme (PAR)**. Projecte independent de la FIB i la UPC.

Font de veritat del projecte: [Docus/privat/bases-del-projecte.pdf](Docus/privat/bases-del-projecte.pdf). Resum a [Docus/privat/bases.md](Docus/privat/bases.md). `Docus/privat/` no surt al repo públic (vegeu [Docus/repo-public.md](Docus/repo-public.md)).

## Idioma i to

- Tot en **català** (interfície, contingut, comentaris de codi, missatges de commit).
- To proper i directe. L'explicació dels apunts, en «nosaltres»; la interfície i els exercicis, en «tu». Frases curtes. Res de llenguatge corporatiu.

## Com treballar

- **Canvis quirúrgics.** Toca només el que demana la tasca. Als apunts, no reescriguis ni reordenis la prosa del costat; si hi veus res a millorar, proposa-ho.
- **Si es pot llegir de dues maneres, pregunta.** No triïs una interpretació en silenci.
- **Cap text nou sense permís.** En un redisseny (web, pop-ups, xarxes), el text es pot retocar una mica, però no s'hi afegeixen frases, blocs ni afirmacions noves sense preguntar. Si en delegues la feina a un subagent, digues-li-ho. AulariBIT és per a tothom: no restringeixis el públic a una escola.
- **Publicar és cosa de qui porta el projecte.** Un `git push` a `main` publica aularibit.cat sol: fes commit i push només amb el seu sí. No facis servir `npm run desplega`. Tampoc publiquis al repo públic (`npm run public`) ni a les xarxes sense el seu sí.
- **Abans d'un commit**, mira `git status` i afegeix els fitxers per camí (res de `git add -A`): només els de la teva feina. Mira també si hi ha worktrees a `.claude/worktrees/` sense fusionar.

## Manuals

Els manuals (marca, disseny, temari) segueixen l'estil i la portada del manual de marca:

- Mínim text: res d'obvi ni redundant, ni pàgines que expliquin com es llegeix el manual.
- Molts exemples visuals, en blocs Sí/No, en lloc de paràgrafs. Les peces d'exemple (botons, estats) es dibuixen expressament amb TikZ i les macros de `normes-comu.tex`; captures reals, només per a pàgines senceres.
- Res específic d'una assignatura: els manuals són per a tota la web.
- El manual de disseny ha de ser estable: no s'ha de tocar a cada canvi de la web. El mòbil no s'hi documenta.

## Marca

Guia completa a [Docus/marca.md](Docus/marca.md). Regles que no es poden trencar:

- **Dos colors i prou**: indi `#2E2A6B` i corall `#FF6C4A`. Fons clar crema `#FBF7F2`; fons fosc `#1E1B4B` amb tinta `#F6F1FF`. Cap altre color de marca. Les aparences paper i confort només canvien fons i tintes (decisió 14 a [Docus/decisions.md](Docus/decisions.md)): tenen fons i tintes propis a `Base.astro`, no els «arreglis».
- **Logo**: els SVG de `Docus/marca/` (`isotip/`, `imagotip/`, `xarxes/`, `favicon/`, `construccio/`) es generen amb `Docus/marca/generador/genera.py`. No s'editen a mà; es canvia el generador i es torna a executar. La web fa servir aquesta marca: les còpies són a `Web/public/marca/` i `Web/public/favicon.svg`. El manual de marca és a `Docus/marca/manual-de-marca.tex` (amb el PDF al costat).
- **Dues peces**: isotip (el símbol sol, **sense pins**, per a mida petita) i imagotip «AulariBIT.cat» (amb pins, per a mida gran). Cap pin a l'isotip ni al favicon; per sota de 128 px, isotip.
- **Tipografies** (totes amb llicència OFL): Chakra Petch per a títols, IBM Plex Sans per al text, JetBrains Mono per al codi.
- **Mides de lletra**: només les de l'escala (`--mida-xs` … `--mida-h1` a `Base.astro`), mai un número. Normes i excepcions a [Docus/disseny-web.md](Docus/disseny-web.md).

## Estructura

Les carpetes principals tenen un `README.md` que diu què hi ha. Les que tenen normes pròpies per als agents porten també un `CLAUDE.md` (amb un `AGENTS.md` que hi porta).

- `Docus/`: tot el que és d'AulariBIT i no és de cap assignatura (bases, decisions, guies, manuals, marca). Les bases són a `Docus/privat/`.
- `Material/`: una carpeta per assignatura, cadascuna a la seva manera, i `comu/`. Normes a [Material/CLAUDE.md](Material/CLAUDE.md).
- `Web/`: el projecte Astro sencer. Normes tècniques a [Web/CLAUDE.md](Web/CLAUDE.md).
- `Xarxes/`: material per a les xarxes socials.
- `.github/` i les instruccions dels agents es queden a l'arrel perquè s'apliquin a tot el repositori.

## Per fer X, llegeix Y

| Vull… | Llegeix |
|---|---|
| Escriure o revisar un capítol | [Docus/com-escriure.md](Docus/com-escriure.md) i [Material/CLAUDE.md](Material/CLAUDE.md) |
| Afegir una pràctica | [Docus/exercicis-interactius.md](Docus/exercicis-interactius.md); la sintaxi de les mecàniques, a `Web/src/lib/editor/cataleg.ts` |
| Un component MDX, una pàgina o una API nous | [Web/CLAUDE.md](Web/CLAUDE.md); els components dels capítols, a `Docus/com-escriure.md` (Figures) i `cataleg.ts` |
| Una assignatura nova | `Docus/com-escriure.md`, «Una assignatura o un autor nous» |
| Tocar l'aspecte (colors, lletra, botons) | [Docus/disseny-web.md](Docus/disseny-web.md) (el manual de disseny mana) |
| Logo o marca | [Docus/marca.md](Docus/marca.md) |
| Publicar o actualitzar el repo públic | `Web/CLAUDE.md`, «Publicar»; [Docus/repo-public.md](Docus/repo-public.md) |
| Saber per què es va decidir una cosa | [Docus/decisions.md](Docus/decisions.md) |
