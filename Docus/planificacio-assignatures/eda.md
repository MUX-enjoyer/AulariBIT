# EDA — Estructures de Dades i Algorismes

## Estat, fonts i abast

**Estat: especificació pedagògica contrastada amb la fitxa pública EDA de la FIB el 4 d’octubre de 2026 (HTTP 200).** Els apunts d’EDA ja són a `Material/eda/` (7 temes, 33 capítols); les pràctiques i els correctors encara no. Els calendaris i exàmens aportats són històrics; la pàgina pública consultada no confirma les dates d’aquells documents.

Fonts principals: EDA-F01..F06 i EDA-W01 (fitxa pública FIB); inventari i limitacions a [FONTS.md](FONTS.md). Els exemples i exercicis d’aquest document són propostes pròpies, no transcripcions d’enunciats oficials.

Prioritza anàlisi i dividir i vèncer per al primer itinerari, segons Planning i parcial 2024. Introdueix backtracking abans del projecte de joc si aquest el necessita.

## Objectiu i prerequisits

Dissenyar, justificar i implementar algorismes correctes; escollir estructures pel cost; contrastar anàlisi amb experiments. Cal dominar funcions, C++, contenidors bàsics, recursivitat i sumatoris.

Diagnòstic inicial proposat: una activitat curta per prerequisit, sense penalització. Si falta un prerequisit, oferir una lliçó pont i tornar a l’activitat. No bloquejar l’accés a la teoria per la nota del diagnòstic.

## Itinerari i estructura web

EDA-T01 → EDA-T02 → EDA-T03; EDA-T04 → EDA-T05 → EDA-T06 → EDA-T07; EDA-T02 + EDA-T06 → EDA-T08.

Rutes proposades: `/assignatures/eda/`, `/assignatures/eda/temes/<slug>/`, `/assignatures/eda/llicons/<id>/`, `/assignatures/eda/exercicis/<id>/`. Són decisions proposades per al programa implementador.

Teoria: text, exemples, vídeos curts i PDF gratuïts. Pràctica guiada: resolucions, pistes i activitats segons el model de subscripció del projecte. Es poden mostrar els objectius i metadades d’una activitat abans d’entrar, sense exposar recursos restringits. No hi ha pagaments implementats.

Itinerari ordinari: segueix dependències. Itinerari de repàs: diagnòstic → errors detectats → activitats autònomes → prova integradora. Itinerari de recuperació: prerequisit → exemple traçat → exercici amb pistes → variant sense pistes. El material és consultable lliurement encara que no s’hagi completat el recorregut.

## Contracte de les activitats

Els correctors i casos esperats següents són la proposta de partida. Com es fan de veritat els exercicis (les vuit mecàniques, la pantalla, el progrés) és a [exercicis-interactius.md](../exercicis-interactius.md). Els temps són estimacions de producció pedagògica, no durades oficials. Activitats C/A/T: comprensió, aplicació i transferència, respectivament. Cap component s’ha executat ni validat encara.

## EDA-T01 — Anàlisi d’algorismes

**Prerequisits:** C++ bàsic, bucles i sumatoris. **Fonts:** EDA-F01, EDA-F02, EDA-F03, EDA-F04. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de anàlisi d’algorismes, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### EDA-T01-C01 — Mida i model de cost

Defineix n, l’operació comptada i el model RAM. Diferencia recompte exacte, temps mesurat i espai auxiliar.

**Lliçó EDA-T01-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T01-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Mida i model de cost», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T01-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### EDA-T01-C02 — O, Ω, Θ i o

O és una fita superior, Ω inferior i Θ ajustada; no designen casos pitjor o millor. o indica creixement estrictament menor en el límit.

**Lliçó EDA-T01-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T01-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «O, Ω, Θ i o», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T01-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### EDA-T01-C03 — Casos i sumatoris

Separa millor, pitjor i mitjà; el cas mitjà exigeix distribució. Deriva sumes aritmètiques i geomètriques a partir dels límits del bucle.

**Lliçó EDA-T01-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T01-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Casos i sumatoris», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T01-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### EDA-T01-E01 — recompte de passos

**Nivell:** C — comprensió (5–10 min). **Conceptes:** EDA-T01-C01, EDA-T01-C02, EDA-T01-C03.

**Enunciat:** Per i=1..n executem un bucle j=1..i. Quantes iteracions hi ha per n=4 i per n general?

**Interacció:** recompte de passos; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** 10; n(n+1)/2 i Θ(n²). El factor 1/2 no canvia l’ordre.

**Error i feedback específic:** Comptar n² exactament: mostra les longituds 1,2,3,4.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### EDA-T01-E02 — classificació amb justificació

**Nivell:** A — aplicació (10–20 min). **Conceptes:** EDA-T01-C01, EDA-T01-C02, EDA-T01-C03.

**Enunciat:** Per f(n)=3n²+7n, tria totes les afirmacions vàlides entre O(n³), Θ(n²), Ω(n²), o(n²).

**Interacció:** classificació amb justificació; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Les tres primeres són certes; o(n²) és falsa perquè f(n)/n² tendeix a 3.

**Error i feedback específic:** Rebutjar O(n³) perquè no és ajustada: diferencia fita vàlida de fita ajustada.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### EDA-T01-E03 — comparador de models

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** EDA-T01-C01, EDA-T01-C02, EDA-T01-C03.

**Enunciat:** Una cerca lineal troba l’objectiu a la primera posició o no el troba. Dona millor i pitjor cas; pots donar el cas mitjà sense hipòtesis?

**Interacció:** comparador de models; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Millor Θ(1), pitjor Θ(n); no hi ha cas mitjà únic sense distribució.

**Error i feedback específic:** Equiparar Ω a millor cas: aplica les notacions a cada funció de cost per separat.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament EDA-T01-P01 (30–45 min, proposta pròpia):** Compara dues funcions: A recorre tots els parells (i,j), 0≤i<j<n; B ordena el vector en Θ(n log n) i després fa una passada. Determina recompte d’A, cost dels dos algorismes i si això basta per decidir quin resol correctament el problema.

**Solució i criteris:** A fa n(n−1)/2 passos, Θ(n²); B costa Θ(n log n), però la complexitat no prova correcció. Cal contracte del problema i prova de cada estratègia.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Gràfic interactiu de n, n log n i n² amb constants ajustables; escala logarítmica opcional; separar nombre d’operacions de temps. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## EDA-T02 — Recurrències

**Prerequisits:** EDA-T01; recursivitat. **Fonts:** EDA-F01, EDA-F02, EDA-F03, EDA-F04. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de recurrències, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### EDA-T02-C01 — Recurrències subtractives

Formula T(n)=T(n−c)+g(n), amb base explícita, i desplega la suma. Per a més d’una crida, compta els nodes de l’arbre.

**Lliçó EDA-T02-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T02-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Recurrències subtractives», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T02-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### EDA-T02-C02 — Recurrències divisores

Identifica a, b i f(n) a T(n)=aT(n/b)+f(n). Compara f(n) amb n^(log_b a); comprova les hipòtesis del teorema mestre.

**Lliçó EDA-T02-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T02-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Recurrències divisores», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T02-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### EDA-T02-C03 — Espai recursiu

Diferencia nombre total de crides i profunditat simultània de la pila. Comptabilitza la memòria de combinació.

**Lliçó EDA-T02-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T02-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Espai recursiu», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T02-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### EDA-T02-E01 — arbre de recurrència

**Nivell:** C — comprensió (5–10 min). **Conceptes:** EDA-T02-C01, EDA-T02-C02, EDA-T02-C03.

**Enunciat:** T(1)=1, T(n)=2T(n/2)+n per n potència de 2. Omple el cost de cada nivell.

**Interacció:** arbre de recurrència; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Cada nivell intern costa n, hi ha log₂n nivells i n fulles; Θ(n log n).

**Error i feedback específic:** Sumar només el cost d’una branca: visualitza totes les subcrides.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### EDA-T02-E02 — desplegament simbòlic

**Nivell:** A — aplicació (10–20 min). **Conceptes:** EDA-T02-C01, EDA-T02-C02, EDA-T02-C03.

**Enunciat:** T(0)=1 i T(n)=T(n−1)+n. Calcula T(3) i la fórmula general.

**Interacció:** desplegament simbòlic; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** T(3)=7; T(n)=1+n(n+1)/2, Θ(n²).

**Error i feedback específic:** Aplicar mecànicament el mestre divisor a n−1: demana el tipus de reducció.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### EDA-T02-E03 — contrast temps/espai

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** EDA-T02-C01, EDA-T02-C02, EDA-T02-C03.

**Enunciat:** Una funció fa dues crides consecutives de mida n/2 i combina en O(1), sense vectors auxiliars. Dona temps i espai de pila.

**Interacció:** contrast temps/espai; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Temps Θ(n) amb treball constant a cada fulla; pila Θ(log n).

**Error i feedback específic:** Sumar les dues piles com si estiguessin actives alhora: mostra l’execució en profunditat.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament EDA-T02-P01 (30–45 min, proposta pròpia):** Compara T(1)=1: T₁(n)=T₁(n/2)+1 i T₂(n)=2T₂(n/2)+n, n potència de dos. Dibuixa arbres i dona temps, profunditat i hipòtesis.

**Solució i criteris:** T₁=Θ(log n), T₂=Θ(n log n); profunditat Θ(log n) en tots dos, però memòria auxiliar depèn del treball i de dades conservades.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Arbre recursiu amb selecció de nivell i recompte; controlar a,b i exponent de g només dins de les hipòtesis implementades. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## EDA-T03 — Ordenació i dividir i vèncer

**Prerequisits:** EDA-T01, EDA-T02. **Fonts:** EDA-F01, EDA-F02, EDA-F03, EDA-F04. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de ordenació i dividir i vèncer, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### EDA-T03-C01 — Selecció i inserció

Invariants de prefix ordenat; selecció és Θ(n²) en comparacions, inserció depèn de les inversions i pot ser Θ(n).

**Lliçó EDA-T03-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T03-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Selecció i inserció», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T03-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### EDA-T03-C02 — Cerca binària i fusió

Cerca en dades ordenades amb interval ben definit; fusió de dues seqüències ordenades i mergesort Θ(n log n), memòria auxiliar segons implementació.

**Lliçó EDA-T03-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T03-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Cerca binària i fusió», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T03-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### EDA-T03-C03 — Partició i altres descomposicions

Quicksort: partició amb progrés, pitjor Θ(n²) i esperat Θ(n log n) amb hipòtesis. Exponenciació ràpida; Karatsuba i Strassen presents als apunts i confirmats entre els objectius de la fitxa pública.

**Lliçó EDA-T03-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T03-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Partició i altres descomposicions», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T03-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### EDA-T03-E01 — traçador d’ordenació

**Nivell:** C — comprensió (5–10 min). **Conceptes:** EDA-T03-C01, EDA-T03-C02, EDA-T03-C03.

**Enunciat:** Ordena [3,1,2] per inserció. Escriu el vector després de cada inserció i els intercanvis.

**Interacció:** traçador d’ordenació; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** [1,3,2], [1,2,3]; 1 i 1 intercanvis, 2 en total.

**Error i feedback específic:** Confondre inserció amb selecció: destaca l’invariant del prefix.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### EDA-T03-E02 — depuració d’intervals

**Nivell:** A — aplicació (10–20 min). **Conceptes:** EDA-T03-C01, EDA-T03-C02, EDA-T03-C03.

**Enunciat:** Cerca 7 a [1,3,5,7,9] amb interval inclusiu [0,4]. Dona les posicions centrals fins a trobar-lo.

**Interacció:** depuració d’intervals; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** 2 (valor 5), després 3 (valor 7); cal recórrer [m+1,r] quan el valor és menor que l’objectiu.

**Error i feedback específic:** Repetir m sense reduir interval: mostra una entrada de dos elements que no acaba.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### EDA-T03-E03 — reconstrucció interactiva d’arbre

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** EDA-T03-C01, EDA-T03-C02, EDA-T03-C03.

**Enunciat:** Preordre [2,1,3] i inordre [1,2,3], claus distintes. Reconstrueix i compara cerca lineal de l’arrel amb índex de posicions.

**Interacció:** reconstrucció interactiva d’arbre; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Arrel 2, fills 1 i 3. Cerca repetida pot costar Θ(n²); mapa de posicions amb accés O(1) esperat permet O(n) esperat.

**Error i feedback específic:** Suposar que cada arbre és equilibrat: inclou una cadena i valida correspondència de recorreguts.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament EDA-T03-P01 (30–45 min, proposta pròpia):** Ordena [4,1,3,2] per fusió, després cerca 3 per cerca binària. Dona subdivisions, resultats de fusió i intervals; compara amb inserció si el vector inicial ja fos ordenat.

**Solució i criteris:** Fusions [1,4] i [2,3], resultat [1,2,3,4]; cerca binària en [0,3]: mig 1→2, després mig 2→3. Inserció sobre vector ordenat és Θ(n) en implementació amb comprovació i sortida ràpida.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Ordenador amb recompte de comparacions, no només animació; casos ordenat, invers, duplicats i tots iguals. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## EDA-T04 — Diccionaris i arbres de cerca

**Prerequisits:** EDA-T01; arbres de PRO2. **Fonts:** EDA-F01, EDA-F02, EDA-F03, EDA-F04. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de diccionaris i arbres de cerca, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### EDA-T04-C01 — TAD diccionari

Clau/valor, consulta, assignació i eliminació; separa contracte i estructura interna. Distingeix map ordenat de taula hash.

**Lliçó EDA-T04-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T04-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «TAD diccionari», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T04-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### EDA-T04-C02 — BST

Invariant d’ordre, cerca, inserció i eliminació amb 0,1,2 fills. El cost és Θ(h); un BST no equilibrat pot tenir h=n.

**Lliçó EDA-T04-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T04-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «BST», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T04-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### EDA-T04-C03 — Equilibri i dispersió

Explica necessitat d’equilibri, col·lisions i cost esperat de hashing. AVL, rotacions i dispersió consten a la fitxa pública consultada; desenvolupar-los en lliçons pròpies dins aquest tema.

**Lliçó EDA-T04-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T04-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Equilibri i dispersió», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T04-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### EDA-T04-E01 — simulador de TAD

**Nivell:** C — comprensió (5–10 min). **Conceptes:** EDA-T04-C01, EDA-T04-C02, EDA-T04-C03.

**Enunciat:** Assigna (a,2), (b,3), (a,5), elimina b i consulta a. Dona mida i resultat.

**Interacció:** simulador de TAD; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Mida 1, valor de a=5; assignar una clau existent substitueix el valor.

**Error i feedback específic:** Crear dues entrades amb a: recorda unicitat de claus.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### EDA-T04-E02 — editor de BST

**Nivell:** A — aplicació (10–20 min). **Conceptes:** EDA-T04-C01, EDA-T04-C02, EDA-T04-C03.

**Enunciat:** Insereix 4,2,6,1,3,5,7; elimina 4 usant el successor.

**Interacció:** editor de BST; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Arrel 5; elimina el 5 original del subarbre dret; inordre final [1,2,3,5,6,7].

**Error i feedback específic:** Copiar successor sense eliminar-lo: verifica unicitat i l’inordre.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### EDA-T04-E03 — explorador de cost

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** EDA-T04-C01, EDA-T04-C02, EDA-T04-C03.

**Enunciat:** Insereix 1..8 en un BST sense equilibri. Quants nodes es consulten cercant 8?

**Interacció:** explorador de cost; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** 8 nodes; altura en arestes 7. Cercar costa Θ(n) en aquesta família.

**Error i feedback específic:** Afirmar O(log n) per qualsevol BST: visualitza la cadena.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament EDA-T04-P01 (30–45 min, proposta pròpia):** Implementa un índex de contactes que permet inserir, actualitzar, eliminar i recórrer claus ordenades. Compara BST cadena, arbre equilibrat i hash, incloent cost del llistat.

**Solució i criteris:** BST costa O(h) per operació; equilibrat O(log n); hash pot tenir cost esperat O(1) però no dona ordre, que exigeix ordenar les claus O(n log n). Un recorregut BST ordenat costa O(n).

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** BST amb insercions manuals i comptador d’altura; equilibri com a extensió explícita, no funció ja disponible. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## EDA-T05 — Cues de prioritat i heaps

**Prerequisits:** EDA-T04. **Fonts:** EDA-F01, EDA-F02, EDA-F03, EDA-F04. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de cues de prioritat i heaps, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### EDA-T05-C01 — Prioritat i empats

Operacions push/top/pop, ordre mínim o màxim i desempat. Una cua de prioritat no és FIFO.

**Lliçó EDA-T05-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T05-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Prioritat i empats», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T05-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### EDA-T05-C02 — Heap binari

Arbre complet amb invariant de prioritat; representació vectorial amb fills 2i+1 i 2i+2, sift-up i sift-down.

**Lliçó EDA-T05-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T05-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Heap binari», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T05-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### EDA-T05-C03 — Cost i aplicacions

Top O(1), inserir/extreure O(log n), heapify bottom-up O(n). Fusió k-vies i ús a algorismes de grafs.

**Lliçó EDA-T05-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T05-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Cost i aplicacions», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T05-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### EDA-T05-E01 — heap editable

**Nivell:** C — comprensió (5–10 min). **Conceptes:** EDA-T05-C01, EDA-T05-C02, EDA-T05-C03.

**Enunciat:** Insereix 4,1,3 a un min-heap vectorial buit. Dona el vector i top.

**Interacció:** heap editable; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** [1,4,3], top=1; després d’extreure 1 queda [3,4].

**Error i feedback específic:** Exigir vector totalment ordenat: mostra que l’ordre entre germans és lliure.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### EDA-T05-E02 — verificador d’invariant

**Nivell:** A — aplicació (10–20 min). **Conceptes:** EDA-T05-C01, EDA-T05-C02, EDA-T05-C03.

**Enunciat:** És un min-heap [1,5,2,4]? Dona el primer pare/fill que el viola.

**Interacció:** verificador d’invariant; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** No: pare índex 1 amb valor 5, fill índex 3 amb valor 4.

**Error i feedback específic:** Comprovar només l’arrel: recorre totes les relacions pare/fill.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### EDA-T05-E03 — laboratori de fusió

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** EDA-T05-C01, EDA-T05-C02, EDA-T05-C03.

**Enunciat:** Fusiona [1,4], [2,5], [3,6] mantenint un candidat per llista en una cua de prioritat.

**Interacció:** laboratori de fusió; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Resultat [1,2,3,4,5,6]; sis extraccions i reposicions quan hi ha successor; O(N log k) per k≥2.

**Error i feedback específic:** Posar tots els N elements al heap: diferencia l’estratègia i l’espai O(k).

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament EDA-T05-P01 (30–45 min, proposta pròpia):** Fusiona k llistes ordenades amb un heap de candidats. Per [1,7],[2,3],[4,8] traça les extraccions i especifica empats, llistes buides i invariant.

**Solució i criteris:** Resultat [1,2,3,4,7,8]; cada candidat és el següent menor d’una llista. Empats resolts per valor i índex si es fixa ordre; espai O(k), temps O(N log k) per k≥2, O(N) per k=1.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Heap de candidats amb colors per origen i taula accessible; comparar amb cerca lineal del mínim entre k caps. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## EDA-T06 — Grafs: representació, BFS i DFS

**Prerequisits:** EDA-T05; cues i recursivitat. **Fonts:** EDA-F01, EDA-F02, EDA-F03, EDA-F04. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de grafs: representació, bfs i dfs, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### EDA-T06-C01 — Model i representació

Dirigit/no dirigit, pesat/no pesat; llista d’adjacència O(V+E) i matriu O(V²). Defineix convenció de recompte d’arestes.

**Lliçó EDA-T06-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T06-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Model i representació», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T06-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### EDA-T06-C02 — BFS

Cua, marcar en descobrir, distància mínima en nombre d’arestes i predecessors; nodes inaccessibles amb valor separat.

**Lliçó EDA-T06-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T06-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «BFS», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T06-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### EDA-T06-C03 — DFS i dependències

Pila/recursió, components i cicles; ordre topològic només en DAG. Ordenar veïns fixa la traça però no la correcció general.

**Lliçó EDA-T06-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T06-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «DFS i dependències», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T06-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### EDA-T06-E01 — BFS pas a pas

**Nivell:** C — comprensió (5–10 min). **Conceptes:** EDA-T06-C01, EDA-T06-C02, EDA-T06-C03.

**Enunciat:** Graf no dirigit amb arestes 0–1,0–2,1–3,2–3 i node 4 aïllat. Des de 0, veïns creixents, dona distàncies i predecessor de 3.

**Interacció:** BFS pas a pas; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Distàncies [0,1,1,2,∞]; predecessor de 3=1 amb aquest ordre.

**Error i feedback específic:** Marcar només en extreure duplica treball: mostra descoberta i cua separades.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### EDA-T06-E02 — classificació de representacions

**Nivell:** A — aplicació (10–20 min). **Conceptes:** EDA-T06-C01, EDA-T06-C02, EDA-T06-C03.

**Enunciat:** Per 1000 nodes i 1500 arestes, compara memòria asimptòtica de matriu i adjacència.

**Interacció:** classificació de representacions; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Matriu Θ(V²), adjacència Θ(V+E); el graf dispers afavoreix adjacència.

**Error i feedback específic:** Inferir memòria exacta sense tipus: demana bytes per cel·la i estructura.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### EDA-T06-E03 — ordre topològic editable

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** EDA-T06-C01, EDA-T06-C02, EDA-T06-C03.

**Enunciat:** Arestes A→C,B→C,C→D. Dona un ordre vàlid; afegeix D→A i decideix si continua existint.

**Interacció:** ordre topològic editable; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** A,B,C,D o B,A,C,D; amb D→A hi ha cicle A→C→D→A, cap ordre vàlid.

**Error i feedback específic:** Acceptar només una ordenació: valida les restriccions de totes les arestes.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament EDA-T06-P01 (30–45 min, proposta pròpia):** Un laberint té caselles transitables i bloquejades, moviments ortogonals i cost unitari. Dissenya un BFS que retorni camí mínim o absència; usa una graella 3×3 amb centre bloquejat.

**Solució i criteris:** Adjacències només a transitables dins dels límits; marcar en descobrir i guardar predecessor. De (0,0) a (2,2) hi ha camins de longitud 4; acceptar qualsevol mínim.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Graella editable i alternativa en taula; mostrar cua, distàncies i predecessors per pas, amb ordre de veïns declarat. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## EDA-T07 — Grafs: camins mínims i arbres generadors

**Prerequisits:** EDA-T05, EDA-T06. **Fonts:** EDA-F01, EDA-F02, EDA-F03, EDA-F04. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de grafs: camins mínims i arbres generadors, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### EDA-T07-C01 — Dijkstra

Relaxació, distàncies provisionals i extracció mínima; exigeix pesos no negatius. Ignora entrades obsoletes a la cua.

**Lliçó EDA-T07-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T07-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Dijkstra», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T07-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### EDA-T07-C02 — Prim

Arbre generador mínim en graf no dirigit: aresta mínima del tall, no distància mínima a l’origen. En graf desconnectat, bosc o error segons contracte.

**Lliçó EDA-T07-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T07-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Prim», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T07-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### EDA-T07-C03 — Correcció i cost

Arguments d’invariant/tall i O((V+E)log V) amb heap binari en models habituals; documenta la implementació i el tractament d’entrades duplicades.

**Lliçó EDA-T07-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T07-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Correcció i cost», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T07-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### EDA-T07-E01 — relaxació de distàncies

**Nivell:** C — comprensió (5–10 min). **Conceptes:** EDA-T07-C01, EDA-T07-C02, EDA-T07-C03.

**Enunciat:** Graf dirigit A→B:4,A→C:1,C→B:2. Calcula distàncies des d’A.

**Interacció:** relaxació de distàncies; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** d(A)=0,d(C)=1,d(B)=3; predecessor B=C.

**Error i feedback específic:** Fixar B en descobrir-lo: permet relaxar 4 a 3 abans de finalitzar-lo.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### EDA-T07-E02 — constructor de MST

**Nivell:** A — aplicació (10–20 min). **Conceptes:** EDA-T07-C01, EDA-T07-C02, EDA-T07-C03.

**Enunciat:** Triangle no dirigit AB=2,AC=3,BC=1. Construeix un arbre mínim i compara’l amb camins mínims des d’A.

**Interacció:** constructor de MST; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** MST AB i BC, cost 3; camí mínim A→C pot ser AC o AB+BC, cost 3.

**Error i feedback específic:** Sumar distàncies a l’origen per obtenir cost del MST: separa els objectius.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### EDA-T07-E03 — diagnòstic de prerequisits

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** EDA-T07-C01, EDA-T07-C02, EDA-T07-C03.

**Enunciat:** A→B=2,A→C=5,C→B=−10. Per què no es pot usar la prova habitual de Dijkstra?

**Interacció:** diagnòstic de prerequisits; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Pot finalitzar B amb 2 abans de descobrir camí de cost −5 via C. Cal un algorisme adequat a pesos negatius.

**Error i feedback específic:** Pensar que una cua mínima resol sempre: mostra el node finalitzat massa aviat.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament EDA-T07-P01 (30–45 min, proposta pròpia):** Graf no dirigit AB=1,AC=2,BC=2,BD=5,CD=1. Troba camins mínims des d’A i un MST, i explica per què no són la mateixa pregunta.

**Solució i criteris:** Distàncies A0,B1,C2,D3. MST AB,AC,CD o AB,BC,CD, cost4. Els camins mínims minimitzen distància a l’origen; MST minimitza suma d’arestes amb connexió global.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Dos panells sobre el mateix graf per comparar Dijkstra i Prim; acceptar empats i desconnexió amb contractes diferents. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## EDA-T08 — Backtracking, poda i límits computacionals

**Prerequisits:** EDA-T02, EDA-T06. **Fonts:** EDA-F01, EDA-F02, EDA-F03, EDA-F04. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de backtracking, poda i límits computacionals, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### EDA-T08-C01 — Espai de cerca

Estat parcial, opcions, cas de solució, extensió i desfer; separa enumeració, decisió i optimització.

**Lliçó EDA-T08-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T08-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Espai de cerca», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T08-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### EDA-T08-C02 — Poda i branch and bound

Poda de factibilitat versus fita de l’objectiu; una fita segura no pot descartar una solució millor. Branch and bound no exigeix sempre més memòria: depèn de l’estratègia.

**Lliçó EDA-T08-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T08-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Poda i branch and bound», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T08-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### EDA-T08-C03 — P, NP i joc

Verificació versus cerca, reduccions a nivell introductori i P vs NP com a qüestió oberta. Joc com a projecte opcional amb llavors fixes; no garantia de millora per rànquing.

**Lliçó EDA-T08-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`EDA-T08-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «P, NP i joc», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `EDA-T08-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### EDA-T08-E01 — arbre de cerca amb poda

**Nivell:** C — comprensió (5–10 min). **Conceptes:** EDA-T08-C01, EDA-T08-C02, EDA-T08-C03.

**Enunciat:** Enumera subconjunts de [1,2,3] que sumin 3, incloent/excloent cada element; tots són positius.

**Interacció:** arbre de cerca amb poda; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** {1,2} i {3}; es pot podar suma>3 perquè cap extensió positiva la redueix.

**Error i feedback específic:** Aplicar la mateixa poda amb negatius: aporta contraexemple [4,−1].

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### EDA-T08-E02 — traçador de desfer

**Nivell:** A — aplicació (10–20 min). **Conceptes:** EDA-T08-C01, EDA-T08-C02, EDA-T08-C03.

**Enunciat:** Genera permutacions de [1,2,3] amb vector used. Què s’ha de restaurar després de la crida?

**Interacció:** traçador de desfer; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** La marca used de l’element i la longitud del prefix; les sis permutacions han d’aparèixer una vegada.

**Error i feedback específic:** Deixar used activat: mostra la primera solució i les branques perdudes.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### EDA-T08-E03 — avaluació de garanties

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** EDA-T08-C01, EDA-T08-C02, EDA-T08-C03.

**Enunciat:** Un algorisme troba una solució ràpida en 50 casos petits. Demostra això que el problema és en P?

**Interacció:** avaluació de garanties; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** No. Cal un algorisme correcte amb fita polinòmica per totes les entrades del model.

**Error i feedback específic:** Confondre dades experimentals amb prova: compara instàncies i asimptòtica.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament EDA-T08-P01 (30–45 min, proposta pròpia):** Busca subconjunts de [2,3,5,7] amb suma 10. Defineix estat, opcions, restauració i dues podes segures amb tots els nombres positius.

**Solució i criteris:** Solucions {3,7},{2,3,5}; podar suma>10 i suma+suma_restants<10. El cas base ha de poder detectar suma exacta abans o al final sense duplicar sortides.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Arbre de cerca amb recompte de nodes; comparar sense poda/amb poda; petits casos amb negatius per ensenyar quan deixa de ser segura. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## Contrastació de continguts amb EDA-W01

Font: [fitxa EDA de la FIB](https://www.fib.upc.edu/ca/graus/grau-en-enginyeria-informatica/pla-destudis/assignatures/EDA), consultada el 4 d’octubre de 2026. S’han llegit objectius i els set blocs de continguts; la numeració d’AulariBIT continua sent pròpia.

| Bloc de la fitxa | Cobertura | Desenvolupament que cal assegurar |
|---|---|---|
| Anàlisi d’algorismes | T01,T02 | Cost temporal/espacial, casos i recurrències |
| Dividir i vèncer | T03 | Mergesort, quicksort, Karatsuba i Strassen |
| Diccionaris | T04 | Taules/llistes ordenades o no, hashing, BST i AVL |
| Cues de prioritat | T05 | Heaps i heapsort |
| Grafs | T06,T07 | Representacions explícites/implícites, DFS/BFS/topològic, Dijkstra i Prim |
| Generació i cerca exhaustiva | T08 | Subconjunts, permutacions, motxilla i viatjant |
| Intractabilitat | Secció pròpia de T08 | P/NP, Cook-Levin, reduccions i NP-completesa |

**T03, Karatsuba:** representar operands amb base i partició declarades; calcular tres productes recursius, recombinar i derivar T(n)=3T(n/2)+Θ(n), Θ(n^(log₂3)). Comparar amb quatre productes, tractar longitud imparella i mostrar que la millora asimptòtica no elimina constants.

**T03, Strassen:** partició de matrius en quatre blocs, set productes i sumes/restes de recombinació, T(n)=7T(n/2)+Θ(n²). Donar dimensions compatibles i política de padding; verificar contra multiplicació convencional en matrius petites. No confondre nombre d’operacions aritmètiques amb estabilitat numèrica ni prometre que sempre és més ràpid.

**T04, hashing:** funció de dispersió, capacitat, factor de càrrega, col·lisions i estratègia de resolució. Exemple amb encadenament i h(k)=k mod5: claus2,7,12 comparteixen cubell2, consulta ha de comparar claus. Separar cost esperat amb hipòtesis, amortitzat de redimensionar i pitjor cas. Per adreçament obert, explicar per què una eliminació pot requerir tombstones.

**T04, AVL:** invariant d’ordre més diferència d’alçades ≤1, actualització d’alçades i casos LL/RR/LR/RL. Exemple d’inserció3,2,1: rotació dreta a3 dona arrel2 amb fills1,3. Validar ordenació i alçades; una rotació ha de conservar els valors i la propietat BST. La prova del límit logarítmic ha d’estar separada de l’animació.

**T05, heapsort:** construir heap bottom-up O(n), extreure/reubicar n elements amb cost O(n log n), prefix actiu i sufix ordenat. Declarar si s’usa max-heap per ordenar ascendent, espai auxiliar de la implementació i si és estable. No fer servir la seqüència del vector heap com si ja fos un vector ordenat.

**T08, motxilla i viatjant:** explicitar decisió versus optimització, restriccions i objectiu. Per motxilla, pes acumulat i valor, amb una poda de factibilitat i una fita de valor admissible; per viatjant, prefix de recorregut, visitats i tancament del cicle. Una poda que funciona per pesos positius no s’aplica sense aquestes hipòtesis.

**T08, intractabilitat:** dividir la lliçó en P (decisió amb temps polinòmic), NP (certificat verificable en temps polinòmic), reducció polinòmica, NP-dur i NP-complet. Cook-Levin: SAT és NP-complet, no «SAT s’ha demostrat exponencial». Per demostrar dificultat de B, reduir un problema difícil conegut A a B; invertir la direcció no prova la mateixa afirmació. P=NP continua sent obert. Evitar afirmar que un programa ràpid en mostres petites decideix aquesta qüestió.

Els 24 exercicis inicials d’EDA no cobreixen per si sols tots aquests subconceptes. El programa implementador ha d’ampliar el banc amb activitats específiques de col·lisions, rotacions, recombinació, heapsort i reduccions abans de marcar el temari com a complet. Aquesta tasca ha contrastat l’estructura i detallat les peces necessàries; no ha implementat tots els correctors.

## Avaluació integradora i repàs

Proposta pròpia: anàlisi d’un codi (cost i prova), disseny d’una estructura, problema de graf i problema d’enumeració. Rúbrica separada per correcció, justificació, cost i casos límit. Incloure un problema d’arbres per connectar amb el parcial 2024. El joc és un projecte opcional, no substitueix teoria ni prova individual.

Repàs orientatiu a 2, 7 i 21 dies: variant nova del concepte amb més errors, sense repetir sempre el mateix exemple. Permetre ajustar notificacions; no pressuposis que hi ha servei de correu ni autorització per enviar-lo.

## Ordre de producció

1. Revisar fonts i tancar el temari vigent; redactar completament EDA-T01 i provar un tema amb interacció característica.
2. Implementar el format de lliçó i una activitat amb feedback, teclat i persistència quan pertoqui.
3. Completar els blocs segons dependències, amb una prova pilot abans d’escalar els correctors.
4. Redactar problemes integradors i validar les variants; després afegir vídeos i PDF coherents amb la web.
5. Ampliar laboratoris i projectes només quan la base funcioni. No presentar el pla com a catàleg ja publicat.

## Punts pendents específics

La fitxa pública confirma hashing, AVL, Karatsuba, Strassen, heapsort i nocions d’intractabilitat; cal desenvolupar-ne el contingut i les activitats fins al nivell de la versió docent. No descartar-los com a complements opcionals. Falta enunciat i reglament complet del joc; els scripts Python aportats no s’han executat. Les tres imatges s’han inspeccionat; cal recrear-les amb notació correcta i marca pròpia abans de publicar-les.
