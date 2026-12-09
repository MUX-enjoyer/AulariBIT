# Exercicis interactius

Disseny acordat el 16-11-2026. Aquest document és l'encàrrec: qui ho programi ha de seguir el que diu aquí i preguntar el que no hi surti.

## La idea

- **Teoria i pràctica, separades.** Cap exercici dins del text de teoria.
- Cada capítol de teoria té el seu capítol de pràctica, amb el mateix número: **«7.1 Teo»** i **«7.1 Pra»**. («Ex» no, que es confon amb examen.)
- Els capítols de teoria es parteixen tant com calgui perquè cada un sigui una dosi curta. Si un capítol demana més de 6 exercicis, s'ha de partir.
- Els exercicis serveixen per **consolidar la teoria i demostrar que s'entenen els exemples**. Les preguntes de nivell examen queden per a un tema final de consolidació, més endavant.
- La majoria de preguntes parteixen de **codi** (o del que toqui a cada assignatura: circuits, càlculs…), no de definicions.
- De moment, **tot gratuït**.

## Quants

**Els que calguin, fins a 6 per capítol de pràctica**: un per cada idea important de la teoria i, com a molt, un d'obert al final. Un capítol curt en pot tenir 3. Prou per comprovar que ho saps; no tants que facin mandra.

## L'esquelet comú

Tots els exercicis, de qualsevol assignatura, tenen les mateixes parts:

1. **Enunciat**: text i, si cal, codi o un dibuix.
2. **Respostes**: opcions, peces o caixes, amb les bones marcades.
3. **Explicació de cada resposta errònia**: una per opció o peça. Quan falles, surt la del teu error, no una de genèrica.
4. **Justificació de la bona**: text i, quan ajudi, un dibuix o diagrama pas a pas (amb els components `Dibuix…` i `PasAPas` que ja hi ha).

**Tot s'ha de poder canviar des de l'editor**: enunciats, respostes, explicacions i justificacions.

## Tipologies

Definides per la mecànica, perquè serveixin a qualsevol temari.

| # | Mecànica | Què fas | Exemples |
|---|---|---|---|
| 1 | **Tria** | Una opció o diverses (text, codi o dibuixos) | Què escriu? Com queda la memòria? Quina instrucció toca? |
| 2 | **Escriu** | Un **número** | PAR: el speedup. IC: un valor en binari |
| 3 | **Omple els forats** | Arrossegues peces als forats; n'hi ha de trampa | Completa el `pop` |
| 4 | **Relaciona** | Arrossegues cada caixa amb la seva parella | Fragment ↔ dibuix. Algorisme ↔ cost |
| 5 | **Classifica** | Arrossegues caixes a grups | Correcte, fuita o penjant |
| 6 | **Ordena** | Poses les caixes en ordre | Les línies del `push` |
| 7 | **Assenyala** | Cliques la línia o la part que falla i després dius per què | Troba l'error |
| 8 | **Obert** | Ho fas pel teu compte i desplegues la solució detallada | Els `<Exercici>` amb `<Solucio>` d'ara |

Detalls:

- **Escriu** és només per a números. Si la resposta és text o codi, o és un **Tria** amb opcions o és un **Obert** amb la pestanya de solució, com ara.
- **Assenyala** va en dos passos (la línia i el perquè), perquè la línia sola es pot encertar per sort.
- Si el codi de l'**Assenyala** no falla sinó que, per exemple, va lent, `pregunta` canvia el «Ara, per què falla?» del segon pas.
- Un **Tria** amb opcions que són dibuixos grans: els dibuixos van a l'enunciat, petits (`<Figura quadricula>`, de dos en dos) i amb una lletra dins d'un cercle corall (`pas` a `DibuixCaches`, `lletra` a `DibuixIteracions`), i les opcions són «A», «B»… amb `ordreFix` (no es barregen).
- Una opció que no és la bona però no és del tot dolenta porta `acceptable`: comptes com a error, però amb la solució surt amb un asterisc, i la justificació diu per què («\* …»).
- **Obert** no es corregeix: enunciat i solució detallada.
- No hi ha exercicis de dibuixar lliurement (moure fletxes): descartat.

## Com es fan

- **Un exercici per pantalla**, al centre i sense res que distregui. Redisseny acordat el 18-11-2026.
- **La pantalla** (ordinador): el temari a l'esquerra, com a la teoria; l'exercici al mig; el **sumari d'exercicis** a la dreta, on la teoria té el seu sumari. Totes dues columnes es pleguen i arriben fins a baix (la pràctica no té peu). A dalt, una barra: «← 7.1 Teo», el títol al mig i el botó de **pantalla completa** (com F11: amaga també la capçalera de la web; en surts amb el mateix botó, Esc o F11).
- **Cada exercici té una lletra**: el tercer del 7.1 és el **7.1c**, i la seva adreça, `…/practica#c`. Al sumari surt la lletra i el títol, amb un cercle d'estat (buit, fet o solució mirada).
- **Sota l'exercici**, al seu lloc (no és cap barra enganxada; a sota hi ha el peu de la web): el que diu la comprovació i els botons **Reinicia**, **Mostra la solució** (sempre a mà) i **Comprova**, que quan l'encertes passa a **Següent**. Quan falles, aquesta part es pinta i hi surt l'explicació del teu error.
- **Tants intents com vulguis.**
- **Quan l'encertes**: «Correcte.» i, a sobre, la justificació **plegada** («Vols veure per què?»), per si la vols. A l'Obert la justificació és la solució i surt oberta.
- **Ajuda**: a baix del sumari, «Has vist algun error?», «Tinc un dubte» (porten al Fòrum amb l'exercici posat: «Error a l'exercici 7.1c · …») i «Vols col·laborar?».

## Els exercicis que ja hi ha

Els `<Exercici>` de PRO2 (uns 170, entre 4 i 7 per capítol) **passen als capítols de pràctica**. No se n'afegeixen: es converteixen a la mecànica que els escaigui («Què escriu?» → Tria, «Troba l'error» → Assenyala…) i els que no encaixin es queden com a Obert. Estat: fet al tema 7 (la consolidació, no); pendents els temes 1 a 6 de PRO2.

## Per on es comença

Pilot amb **punters** (tema 7 de PRO2), fet: deu capítols de teoria, cadascun amb la seva pràctica. Fet també a PAR: tots els temes tenen pràctica (`Material/par/*/practica/`).

## Pantalla final, progrés i mòbil

- **Pantalla final** (`…/practica#resum`): un resum de tots els exercicis del capítol (quins has encertat a la primera, quins després de fallar, de quins has mirat la solució). Pots prémer el que vulguis per tornar-hi. Sense puntuació. A sota, només «Torna a la teoria» i «Següent».
- **Progrés**: es desa al navegador i, si has entrat, també al compte. Un exercici és fet si l'has encertat; un Obert, si n'has mirat la solució. Una pràctica és feta quan en tens tots els exercicis fets.
- **Mòbil**: una columna. El sumari és una fila de cercles sota la barra, el retorn i els botons van sota l'exercici i l'ajuda va al final. Tot el que s'arrossega es pot fer també tocant la caixa i després el lloc.

## El capítol com a pack: vídeo, teoria i pràctica

- **Pàgina del tema**: una llista, una fila per capítol. A l'esquerra, el cercle de fet; després la miniatura i el títol amb els minuts (porten a la teoria). Si el tema en té, les columnes **Vídeo** (porta a la teoria, on és el vídeo) i **Pràctica** («4 exercicis», «2 de 4» amb una barreta, o plena quan és feta). Si cap capítol del tema té vídeo o pràctica, aquella columna no hi és; si un capítol no en té, el lloc queda en blanc. La Consolidació va a part, al final, com a repàs.
- **Progrés del tema**: una barra amb les peces fetes, «3/23» (cada teoria i cada pràctica és una peça).
- **Temari**: una fila per capítol. A la dreta, les portes al vídeo (▶) i a la pràctica (✎), plenes quan són fetes. On ets es marca tota la fila del capítol i, a la pràctica, a més la seva porta.
- **Estats sempre rodons** (cercles); els quadres són portes, no estats.
- **De la teoria a la pràctica** (sense pestanyes Teo/Pra): la teoria té la mateixa barra que la pràctica, enganxada a dalt. A l'esquerra, on ets (assignatura, tema i l'apartat que llegeixes); al mig, «7.1 Teo · Punters»; a la dreta, tornar a dalt i **«✎ 7.1 Pra →»**, a l'altra banda d'on la pràctica té «← 7.1 Teo». Al final del text, la targeta **«Practica-ho»** (quants exercicis són i «Comença»), i el «Següent» va al capítol següent, sense passar per la pràctica.
- **Capítols «Consolidació»**: es queden com estan. Ja es canviaran quan es faci el tema final de nivell examen.

## Com es veu a la web (detall tècnic)

Les rutes són relatives a `Web/`.

- **Pràctiques** (el disseny és a dalt): la pràctica d'un capítol és `Material/<sigla>/<NN-tema>/practica/<mateix nom que el capítol>.mdx` (col·lecció `practiques`, mateixa capçalera que un capítol) i es veu a `/<sigla>/<tema>/<capitol>/practica`, com a «7.1 Pra» al costat de «7.1 Teo». A la teoria (ordinador), la barra de dalt només porta el capítol al mig («7.1 Teo – Títol») entre dues fletxetes tènues (capítol anterior i següent, saltant pràctiques) i no s'enganxa: se'n va en baixar. «← Torna a PRO2» (sempre amb el text; porta a l'assignatura amb el tema obert), tornar a dalt i pantalla completa van centrats als marges de banda i banda (`.eines-costat`, de 9,5rem com a mínim), enganxats a dalt. Al mòbil, la barra s'enganxa i porta «Torna» i el ↑. Sota la barra, el títol (amb l'estrella) i «Fet per…», i el resum. La meitat dreta del quadre «En aquest capítol» és la porta als exercicis («Practica-ho», la llista a, b, c… i el botó corall «Exercicis 7.1 →»); si no hi ha quadre, el botó va a la dreta de «Fet per…». Plegats, els botons del temari i del sumari queden a la mateixa altura que els de la barra. El fet es marca al final del capítol. Amb el temari i el sumari tancats, el text s'eixampla (`--amplada-text` passa a 54rem). Al temari i a la llista del tema, el número i el nom van separats amb un guió («7.1 – Punters»). A la pàgina de l'assignatura, a dalt, «← Torna a les assignatures» (`/#assignatures`). La pràctica té la mateixa estructura: a la barra (enganxada a l'ordinador), «← Torna a la teoria» centrat al marge esquerre (el mateix botó que «Torna a PRO2»), «7.1 Pra – Títol» al mig i la pantalla completa centrada al marge dret; al final de la teoria, la targeta «Practica-ho», i el «Següent» de la teoria salta la pràctica. Cap exercici dins de la teoria. Vuit mecàniques (`Tria`, `Escriu`, `Omple`, `Relaciona`, `Classifica`, `Ordena`, `Assenyala`, `Obert`, a `src/components/mdx/exercicis/`), amb `<Explicacio>` per a cada error (no ha de dir la resposta) i `<Justificacio>` per a la bona. El jugador (`src/lib/exercicis/`) en passa un per pantalla i desa el progrés al navegador i al compte (taula `exercicis`, `/api/exercicis`). Hi ha pràctiques a PAR (tots els temes) i a PRO2 (tema 7). A l'ordinador, el temari i els sumaris de la dreta són fixos (amb un lloc reservat, `.lloc-temari` i `.lloc-lateral`): el peu passa per sota i les seves capçaleres es veuen sempre. La pàgina de pràctica es desplaça sencera, amb el peu a baix: temari a l'esquerra, exercici al mig amb, just a sota (no enganxats), el retorn i els botons (Reinicia, Mostra la solució, Comprova → Següent), i el sumari d'exercicis a la dreta; botó de pantalla completa (`src/lib/pantalla-completa.ts`, `html[data-completa]` amaga la capçalera). Cada exercici es diu per la seva lletra, **7.1c**, i és a `…/practica#c` (l'id el posa `Exint.astro`); el Fòrum entén `?exercici=c`. Fora de la pràctica (temari i llista del tema), les pràctiques fetes es llegeixen del navegador (`src/lib/exercicis/fets.ts`). La pàgina del tema és una llista amb el pack de cada capítol (teoria, vídeo, pràctica).
