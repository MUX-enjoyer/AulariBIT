# Posts de temari · com es fan

La sèrie de temari d'Instagram: un carrusel per concepte (PRO2, PAR…). La base comuna és aquí; la plantilla, a [temari/](temari/); els posts fets, a `../posts/`. Els esborranys aparcats i el que sobra van a `../pendents/`, sense número.

- `estil.css`: l'estil, les mides, els marges segurs i les peces (targeta, codi, terminal, plafó, la regla…).
- `dibuixos.js`: els dibuixos de memòria (PRO2) a partir de `data-memoria`, les iteracions repartides entre threads (PAR) a partir de `data-iteracions`, i on comença el plafó.
- `genera.mjs <carpeta> [--fletxa] [--mira] [--guies <dir>] [--classe <nom> --sortida <dir>]`: fa els PNG i posa el número de cada imatge. `--fletxa` posa la fletxa de «continua» a baix a la dreta (fes-la servir sempre); `--mira` torna a generar cada cop que es desa; `--guies` pinta en vermell el que Instagram pot tapar; `--classe` i `--sortida` serveixen per generar propostes a part. També fa `mosaic.png` i `peu.txt`, i avisa si un text toca el número, surt dels marges o acaba amb una paraula sola.
- `nou.mjs <sigla> <tema>`: crea `../posts/NN-<sigla>-<tema>/` amb el número següent, la plantilla i l'esquelet del README.

## L'estructura

Val per a qualsevol mena de post: un error, com funciona una cosa, una comparació, un truc…

1. **Portada.** Etiqueta de l'assignatura a dalt a l'esquerra i isotip a la dreta (l'únic lloc amb logo). Ganxo centrat, amb una paraula en bloc corall i una altra subratllada. A sota, una targeta inclinada amb el dibuix que crida l'atenció (el resultat, l'error, la pregunta, l'«abans»…). «Llisca» a baix a la dreta.
2. **Imatges del mig, de 3 a 6** (com menys, millor). Un concepte per post: si en surt un altre, va a un altre post. S'encadenen com una frase: cada títol continua l'anterior («Quan…» → «En canvi, si…» → «Per això…» → «Ho pots…»). No cal fer-les servir totes ni en aquest ordre: per a cada post es tria el tipus que millor explica cada pas. De moment n'hi ha quatre, a la plantilla, i se n'afegiran de nous quan calgui:
   - **base**: títol, targeta i una o dues frases;
   - **de costat amb llista**: el codi i el dibuix l'un al costat de l'altre, i opcions o parts amb fletxa;
   - **centrada amb fletxa**: causa → efecte, abans → després, pregunta → resposta;
   - **terminal sol**: l'error de debò, a la mida del text (`.terminal-gran`);
   - **parella sense / amb**: dues imatges seguides amb el mateix codi i el mateix dibuix, perquè es vegi la diferència. La solució s'explica just abans, en una imatge pròpia;
   - **dues targetes amb etiqueta**: el tancament («La regla», «Resum», «La clau», «Compara»…), amb un dibuix a cada targeta si hi cap.
3. **Contraportada**, sense número: una frase que inciti a entrar i lligui amb el ganxo («Si no vols que el codi se't mengi la memòria, mira't el **T7** de **PRO2** a», «Aprèn a malgastar recursos de forma eficient al **T5** de **PAR** a»; tema i assignatura en bloc corall), l'imagotip i una sola peça (un terminal amb «Aprèn a aularibit.cat», el gràfic de «el que saps»…). Que respiri entre el logo, la peça i el peu. A baix, en una franja indi simètrica, «Projecte independent de la FIB i la UPC.». L'adreça, una sola vegada.

## Ganxos

Curts, en «tu», amb una paraula forta. Segons el post:

- Un error: «Per això et **PETA** el programa cada vegada que utilitzes _punters_».
- Com funciona: «Saps què passa **DE VERITAT** quan fas un _fork_?».
- Una comparació: «_Pila_ o _cua_? La diferència en **10 segons**».
- Un truc o una regla: «La regla que et **SALVA** a l'examen de _PAR_».
- Una idea que costa: «Per què 8 nuclis **NO** van 8 vegades més ràpid?».

- Un oxímoron: «Com **MALGASTAR** memòria perquè el codi vagi _millor_».
- Un joc de paraules: «El teu programa es **MENJA** la _memòria_» (amb una targeta mossegada).

Proposa'n sempre dues o tres. A la portada, el dibuix ha de cridar: el resultat de debò (l'error del terminal, el preu i el premi en un gràfic: +33 % de memòria, −56 % de temps), sense llegendes ni res que no calgui.

## Cada imatge del mig

- Títol a dalt (que obre la frase), targeta amb el que mostra la idea (codi, dibuix, terminal; els dibuixos, els de cada assignatura: memòria a PRO2, arbres de tasques a PAR…) i, a baix, una o dues frases. Mai una imatge de només text.
- L'explicació és text sol damunt del plafó indi, sense caixa, amb un salt de línia per frase i una línia en blanc entre idees. Una paraula destacada en corall (negreta) per frase, com a molt.
- Equilibra els títols (cap paraula sola en una línia); si cal, posa els `<br />` a mà.
- Títol, targeta, explicació i número queden a la mateixa distància (ho fa el CSS). Mira sempre les imatges: res de forats a baix.
- Per a llistes, `.opcio` amb fletxa; entre causa i efecte, `.explicacio.centrada` amb la fletxa `.avall`; si no hi cap, el codi i el dibuix de costat (`.cos.costat`).
- Si el text toca el número, no l'apretis: escurça el títol (dues línies millor que tres), treu del codi el que ja s'ha vist o fes el dibuix més petit.
- Un sol exemple a tot el post, amb noms que parlin (la funció que perd memòria es diu `fuita()`). El codi complet a la primera imatge on surt; després, només el tros que canvia.
- No facis servir res que no s'hagi explicat (p. ex. `alignas` en un post de padding): si cal, se suposa i prou.
- Les fórmules, en general (`PAD = ELEMS - COLS % ELEMS`), amb una línia d'explicació per terme i el valor de l'exemple entre parèntesis.

## Forma i colors

- Mode clar a tot el post. Plafó indi recte a sang, **sense línia**, que entra per darrere de la targeta i comença a la seva meitat (a la regla, a mitja etiqueta, amb `data-des=".etiqueta"`). El color el posa l'ombra corall de la targeta.
- Cantonades tallades com a la web: dalt a l'esquerra i baix a la dreta. Res d'inclinacions, menys la targeta de la portada.
- Tres mides i prou: títol (80), text (38) i codi (32), també als dibuixos.
- Sobre crema, el corall no va mai en text: només en blocs, subratllats i ombres. Sobre indi, sí.
- Els dibuixos parlen com els de la web de cada assignatura (a PRO2, el punter és una caixa amb un punt i una fletxa; `nullptr`, la caixa ratllada en diagonal).
- Què ha canviat, al dibuix de memòria: una dada perduda és la caixa corall discontínua («fuita»); una fletxa que hem tret (`p = nullptr`), discontínua i apagada amb una creu corall (`antiga`); una dada esborrada (`delete`), la caixa amb una creu corall sencera (`esborrada`), i la fletxa que encara hi apunta, en corall (`corall`).
- Quan cal distingir threads (files d'una matriu, una línia partida), els colors `"colors": "distints"` (indi clar, corall clar, indi mitjà i sorra) en lloc dels quatre tons d'indi.
- El codi sempre amb colors (`.pc`, `.fn`, `.num`, `.com`, `.dir`), també a PRO2.
- Gràfics: dades mesurades de debò (el programa, a la carpeta del post, i la taula al README), en la unitat que doni menys xifres (ms millor que 0,154 s). La llegenda, només si cal.

## Marges

- El comptador del carrusel tapa dalt a la dreta: allà només hi va l'isotip de la portada.
- En vertical (com un reel) es tapen la part de baix i la dreta: el text queda fora d'aquestes zones (comprova-ho amb `--guies`).
- El número de la imatge va a baix a l'esquerra (el posa `genera.mjs`, menys a la portada i al final).

## Text

- «Tu» a tot arreu. Frases curtes del capítol, escurçades; el text nou (ganxo, final, peu de foto), sempre amb el sí de qui publica.
- Els errors del terminal, de debò: provoca'ls (p. ex. `bad_alloc` amb `ulimit -v`) i copia'ls tal com surten. Explica per què passen (el límit del sistema operatiu) i què passa després (en aturar-se, el sistema recupera tota la memòria).
- Rigor tècnic: el text ha de ser correcte encara que sigui curt (per exemple, el que «no apunta enlloc» és `p`, no `*p`).

## Publicar

Peu de foto: la primera frase no repeteix el ganxo (el complementa: una pregunta, un detall que la portada no diu), tres o quatre línies del que s'hi aprèn, l'enllaç a la bio i «Projecte independent de la FIB i la UPC.»; hashtags reals, en català o del nínxol UPC/FIB (comprova al cercador d'Instagram que existeixen i quants posts tenen; res només en anglès). Es publica (o es programa, a les 12:00) des del navegador i només amb el sí de qui porta el compte. Al pas «Crop», la proporció 4:5.
