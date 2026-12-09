# PRO2 — Programació 2

## Estat, fonts i abast

**Estat: especificació pedagògica proposada, contrastada amb la fitxa pública FIB de Programació II el 4 d’octubre de 2026 (HTTP 200).** Els apunts de PRO2 ja són a `Material/pro2/` (8 temes, 46 capítols) i el tema 7 té 10 pràctiques interactives; la resta de pràctiques i els correctors, no. Les fonts d’Aula Lliure i del repositori públic són històriques; no impliquen que tots els exercicis siguin els del quadrimestre actual. Consulta també la matriu oficial i el nou bloc T10.

Fonts principals: PRO2-F01..F05, PRO2-W01 (fitxa FIB) i PRO2-W02 (repositori públic històric); inventari i limitacions a [FONTS.md](FONTS.md). Els exemples i exercicis d’aquest document són propostes pròpies, no transcripcions d’enunciats oficials.

L’informe docent recomana no alternar modularitat i contenidors abans que estiguin consolidats. La proposta separa aquests blocs i després els integra. Hi ha correctors propis des de les primeres sessions.

Lliçons complementàries amb exemples resolts i pistes concretes: [desenvolupament/pro2-llicons.md](desenvolupament/pro2-llicons.md).

## Objectiu i prerequisits

Construir programes modulars i contenidors correctes, tant amb interfícies abstractes com amb memòria dinàmica. Cal C++ de PRO1: tipus, funcions, vectors, bucles i entrada/sortida.

Diagnòstic inicial proposat: una activitat curta per prerequisit, sense penalització. Si falta un prerequisit, oferir una lliçó pont i tornar a l’activitat. No bloquejar l’accés a la teoria per la nota del diagnòstic.

## Itinerari i estructura web

PRO2-T01 → PRO2-T02 → PRO2-T03 → PRO2-T10 → PRO2-T04 → PRO2-T05; PRO2-T06 → PRO2-T07 + PRO2-T08; PRO2-T01 + PRO2-T03 + PRO2-T08 → PRO2-T09.

Rutes proposades: `/assignatures/pro2/`, `/assignatures/pro2/temes/<slug>/`, `/assignatures/pro2/llicons/<id>/`, `/assignatures/pro2/exercicis/<id>/`. Són decisions proposades per al programa implementador.

Teoria: text, exemples, vídeos curts i PDF gratuïts. Pràctica guiada: resolucions, pistes i activitats segons el model de subscripció del projecte. Es poden mostrar els objectius i metadades d’una activitat abans d’entrar, sense exposar recursos restringits. No hi ha pagaments implementats.

Itinerari ordinari: segueix dependències. Itinerari de repàs: diagnòstic → errors detectats → activitats autònomes → prova integradora. Itinerari de recuperació: prerequisit → exemple traçat → exercici amb pistes → variant sense pistes. El material és consultable lliurement encara que no s’hagi completat el recorregut.

## Contracte de les activitats

Els correctors i casos esperats següents són la proposta de partida. Com es fan de veritat els exercicis (les vuit mecàniques, la pantalla, el progrés) és a [exercicis-interactius.md](../exercicis-interactius.md). Els temps són estimacions de producció pedagògica, no durades oficials. Activitats C/A/T: comprensió, aplicació i transferència, respectivament. Cap component s’ha executat ni validat encara.

## PRO2-T01 — Contractes, eines i modularitat

**Prerequisits:** PRO1: funcions, vectors, C++. **Fonts:** PRO2-F01, PRO2-F02, PRO2-F03, PRO2-F04, PRO2-F05. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de contractes, eines i modularitat, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### PRO2-T01-C01 — Pre/postcondicions

Especifica què accepta una operació i què garanteix. Distingir error del client, resultat vàlid i estat invariant.

**Lliçó PRO2-T01-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T01-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Pre/postcondicions», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T01-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### PRO2-T01-C02 — Classes i encapsulació

Interfície pública, representació privada, constructor i invariant; primer exercicis només de classes, després combinar amb contenidors.

**Lliçó PRO2-T01-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T01-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Classes i encapsulació», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T01-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### PRO2-T01-C03 — Compilació i proves

Separació .hh/.cc, include guards, compilació separada, Makefile i proves d’entrada/sortida. No pressuposis disponibilitat del wrapper docent p2++.

**Lliçó PRO2-T01-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T01-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Compilació i proves», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T01-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### PRO2-T01-E01 — editor de contractes

**Nivell:** C — comprensió (5–10 min). **Conceptes:** PRO2-T01-C01, PRO2-T01-C02, PRO2-T01-C03.

**Enunciat:** Una classe Comptador no negatiu té valor inicial 0 i increment(k). Redacta pre/postcondicions.

**Interacció:** editor de contractes; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Pre k≥0 i absència de desbordament del tipus; post valor_nou=valor_vell+k; invariant valor≥0.

**Error i feedback específic:** Ometre desbordament: mostra el màxim del tipus abans de sumar.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### PRO2-T01-E02 — classificador d’interfície

**Nivell:** A — aplicació (10–20 min). **Conceptes:** PRO2-T01-C01, PRO2-T01-C02, PRO2-T01-C03.

**Enunciat:** Tria on van declaració de mètode, implementació i atribut privat en .hh/.cc.

**Interacció:** classificador d’interfície; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Declaració i atribut dins la classe al .hh; implementació ordinària al .cc. Templates necessiten definició visible en instanciar.

**Error i feedback específic:** Separar templates com mètodes ordinaris sense instanciació explícita: explica visibilitat.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### PRO2-T01-E03 — graf de compilació

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** PRO2-T01-C01, PRO2-T01-C02, PRO2-T01-C03.

**Enunciat:** main.cc inclou A.hh, A.cc inclou A.hh. Què recompiles quan canvia A.hh?

**Interacció:** graf de compilació; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** main.o i A.o, després enllaçar; canvi només a A.cc recompila A.o i enllaça.

**Error i feedback específic:** Recompilar només A.o quan canvia la capçalera: revisa dependències.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament PRO2-T01-P01 (30–45 min, proposta pròpia):** Dissenya una classe Interval amb extrems enters esquerra≤dreta. Inclou constructor, longitud i conté(x), amb interval tancat. Escriu interfície, invariant, dependències de compilació i proves.

**Solució i criteris:** Longitud com a nombre d’enters dreta−esquerra+1, amb tipus prou ampli; conté usa esquerra≤x≤dreta. Provar singleton, fora i límits; evitar confondre longitud geomètrica dreta−esquerra.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Editor de contracte i diagrama de compilació; proves disponibles també per a exercicis introductoris sense Jutge. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## PRO2-T02 — Piles i cues

**Prerequisits:** PRO2-T01. **Fonts:** PRO2-F01, PRO2-F02, PRO2-F03, PRO2-F04, PRO2-F05. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de piles i cues, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### PRO2-T02-C01 — Pila LIFO

push, top, pop i precondició no buida; parentització, desfer i processament de tokens.

**Lliçó PRO2-T02-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T02-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Pila LIFO», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T02-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### PRO2-T02-C02 — Cua FIFO

push, front, pop; torns, simulació d’esdeveniments i diferència entre observar i extreure.

**Lliçó PRO2-T02-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T02-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Cua FIFO», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T02-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### PRO2-T02-C03 — Tractament de fluxos

Lectura de tokens/línies, sentinelles i final d’entrada; simulació exacta de l’ordre d’operacions.

**Lliçó PRO2-T02-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T02-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Tractament de fluxos», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T02-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### PRO2-T02-E01 — simulador LIFO/FIFO

**Nivell:** C — comprensió (5–10 min). **Conceptes:** PRO2-T02-C01, PRO2-T02-C02, PRO2-T02-C03.

**Enunciat:** En pila i cua insereix 1,2,3 i extreu una vegada. Dona l’element extret i el següent.

**Interacció:** simulador LIFO/FIFO; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Pila: extret 3, següent 2; cua: extret 1, següent 2.

**Error i feedback específic:** Tractar pop com una funció que retorna el valor a STL: cal top/front abans de pop.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### PRO2-T02-E02 — validador de parèntesis

**Nivell:** A — aplicació (10–20 min). **Conceptes:** PRO2-T02-C01, PRO2-T02-C02, PRO2-T02-C03.

**Enunciat:** Decideix si ([)] i ([]) estan ben parentitzats i indica on falla el primer.

**Interacció:** validador de parèntesis; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** ([)] falla al tercer símbol: top és [ i tanca ); ([]) és vàlid.

**Error i feedback específic:** Comptar obertures/tancaments sense tipus: mostra que balanceig numèric és insuficient.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### PRO2-T02-E03 — cua d’atenció

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** PRO2-T02-C01, PRO2-T02-C02, PRO2-T02-C03.

**Enunciat:** Arriben A i B, atenem un, arriba C, atenem un. Dona atesos i pendents.

**Interacció:** cua d’atenció; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Atesos A,B; pendent C.

**Error i feedback específic:** Fer saltar C davant B: mantén visible l’ordre FIFO.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament PRO2-T02-P01 (30–45 min, proposta pròpia):** Simula dos tipus de delimitadors i una cua de tasques: valida cada expressió, afegeix a la cua només les vàlides i processa-les en ordre. Entrades ([]) i ([)] i ().

**Solució i criteris:** Pila per validar tipus i ordre; cua final ([]) i (), en aquest ordre. Rebutjar ([)] a la tercera posició; no tornar a processar una tasca ja extreta.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Pila i cua visibles alhora amb pas únic; mostrar explícitament l’entrada i l’estat abans/després. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## PRO2-T03 — Llistes, iteradors, mapes i conjunts

**Prerequisits:** PRO2-T02. **Fonts:** PRO2-F01, PRO2-F02, PRO2-F03, PRO2-F04, PRO2-F05. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de llistes, iteradors, mapes i conjunts, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### PRO2-T03-C01 — Llistes i iteradors

begin/end, inserció abans de posició, erase que retorna successor; end no es desreferencia i una llista no té accés aleatori O(1).

**Lliçó PRO2-T03-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T03-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Llistes i iteradors», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T03-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### PRO2-T03-C02 — Map i set

Unicitat, ordre, parell clau/valor, find versus operator[]; consultar amb [] pot inserir. Comparació lexicogràfica de pairs.

**Lliçó PRO2-T03-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T03-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Map i set», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T03-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### PRO2-T03-C03 — Selecció de contenidor

Escull per operacions necessàries i invariants, no per familiaritat; cost d’avançar, cercar, inserir i esborrar.

**Lliçó PRO2-T03-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T03-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Selecció de contenidor», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T03-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### PRO2-T03-E01 — editor d’iteradors

**Nivell:** C — comprensió (5–10 min). **Conceptes:** PRO2-T03-C01, PRO2-T03-C02, PRO2-T03-C03.

**Enunciat:** En [1,2,2,3] elimina tots els 2 mentre recorres la llista. Quina posició uses després d’erase?

**Interacció:** editor d’iteradors; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** El successor retornat per erase; resultat [1,3]. Si s’elimina, no incrementis de nou el successor.

**Error i feedback específic:** Incrementar un iterador invalidat o saltar el segon 2: mostra la traça.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### PRO2-T03-E02 — observador de map

**Nivell:** A — aplicació (10–20 min). **Conceptes:** PRO2-T03-C01, PRO2-T03-C02, PRO2-T03-C03.

**Enunciat:** map<string,int> buit; executa m["x"] i després m.find("y"). Dona mida final.

**Interacció:** observador de map; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Mida 1; x s’insereix amb 0, find(y) retorna end i no insereix.

**Error i feedback específic:** Suposar que totes les consultes són pures: destaca la modificació de [].

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### PRO2-T03-E03 — selecció amb cost

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** PRO2-T03-C01, PRO2-T03-C02, PRO2-T03-C03.

**Enunciat:** Cal comptar freqüències i llistar claus ordenades. Proposa contenidor i actualització.

**Interacció:** selecció amb cost; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** map<clau,int>; ++freq[clau], recorregut ordenat. Cost O(log k) per actualització amb k claus.

**Error i feedback específic:** Usar set i perdre freqüències: demana quin valor s’ha de guardar.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament PRO2-T03-P01 (30–45 min, proposta pròpia):** Mantén freqüències de noms a un map i ordre d’arribada a una list. Entrades ana,biel,ana; elimina totes les ocurrències de noms amb freqüència 1.

**Solució i criteris:** Freq ana=2,biel=1; llista final [ana,ana]. En esborrar, usar successor retornat; no inserir claus durant una consulta pura.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Inspector sincronitzat map/list amb iteradors visibles, casos de duplicats consecutius i llista buida. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## PRO2-T04 — Recursivitat i immersió

**Prerequisits:** PRO2-T01; funcions. **Fonts:** PRO2-F01, PRO2-F02, PRO2-F03, PRO2-F04, PRO2-F05. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de recursivitat i immersió, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### PRO2-T04-C01 — Contracte recursiu

Cas base, reducció estricta i hipòtesi de les subcrides; no justificar una funció només amb exemples.

**Lliçó PRO2-T04-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T04-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Contracte recursiu», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T04-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### PRO2-T04-C02 — Immersió

Funció auxiliar amb paràmetres o resultat enriquit per expressar l’invariant; distingir acumulador, índex i estat compartit.

**Lliçó PRO2-T04-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T04-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Immersió», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T04-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### PRO2-T04-C03 — Cost i efectes

Còpies, const/referència i retorn; evitar repetir subproblemes i mantenir l’entrada segons el contracte.

**Lliçó PRO2-T04-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T04-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Cost i efectes», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T04-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### PRO2-T04-E01 — pila de crides

**Nivell:** C — comprensió (5–10 min). **Conceptes:** PRO2-T04-C01, PRO2-T04-C02, PRO2-T04-C03.

**Enunciat:** Defineix suma(v,i) per sumar des d’i fins al final. Traça v=[2,4,1], i=0.

**Interacció:** pila de crides; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Base i=size dona 0; retorna 1,5,7 durant el retorn; variant size−i.

**Error i feedback específic:** Accedir v[i] abans de comprovar i=size: destaca la base.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### PRO2-T04-E02 — disseny d’immersió

**Nivell:** A — aplicació (10–20 min). **Conceptes:** PRO2-T04-C01, PRO2-T04-C02, PRO2-T04-C03.

**Enunciat:** Cal retornar si un vector està ordenat i el seu màxim en una passada recursiva. Quina informació retorna l’auxiliar?

**Interacció:** disseny d’immersió; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Una auxiliar sobre prefix v[0..k) retorna (ordenat,darrer,màxim). Per k=0, ordenat=true i els altres valors són absents. Per afegir v[k], ordenat_nou=ordenat_vell i (k=0 o darrer≤v[k]); darrer_nou=v[k]; màxim_nou=v[k] si k=0, o max(màxim_vell,v[k]) altrament. També són vàlids altres dissenys amb contracte complet.

**Error i feedback específic:** Afegir estat sense necessitat ni invariant: accepta dissenys diferents si la combinació és correcta.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### PRO2-T04-E03 — detector de còpies

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** PRO2-T04-C01, PRO2-T04-C02, PRO2-T04-C03.

**Enunciat:** Una funció recursiva rep vector<int> per valor i fa n crides de decrement. Quin cost introdueix la còpia d’un vector de mida n a cada crida?

**Interacció:** detector de còpies; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Θ(n²) total de còpies si cada crida copia el mateix vector de mida n; const& elimina aquest cost.

**Error i feedback específic:** Analitzar només el nombre de crides: mostra mida de cada còpia.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament PRO2-T04-P01 (30–45 min, proposta pròpia):** Dissenya una funció recursiva sobre vector que retorni suma i nombre d’elements positius sense dues passades. Traça [−2,3,0,5].

**Solució i criteris:** Retorn enriquit (suma,positius), base (0,0), combina valor i indicador v[i]>0. Resultat (6,2); variant size−i i const& per no copiar vector.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Visualització de pila i retorn de tuples; comprovació de casos buit, només zeros i només negatius. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## PRO2-T05 — Arbres binaris i generals

**Prerequisits:** PRO2-T04. **Fonts:** PRO2-F01, PRO2-F02, PRO2-F03, PRO2-F04, PRO2-F05. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de arbres binaris i generals, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### PRO2-T05-C01 — Representació abstracta

Arbre buit, arrel, fills i fulla; BinTree/Tree docents no són necessàriament std ni comparteixen interfície exacta.

**Lliçó PRO2-T05-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T05-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Representació abstracta», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T05-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### PRO2-T05-C02 — Recorreguts i agregats

Preordre/inordre/postordre, mida, alçada amb convenció explícita i condicions d’accés a value.

**Lliçó PRO2-T05-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T05-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Recorreguts i agregats», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T05-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### PRO2-T05-C03 — Construcció i expressions

Crear arbres a partir de subarbres; avaluar expressions booleanes i retornar informació auxiliar per evitar recorreguts repetits.

**Lliçó PRO2-T05-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T05-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Construcció i expressions», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T05-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### PRO2-T05-E01 — traçador de recorreguts

**Nivell:** C — comprensió (5–10 min). **Conceptes:** PRO2-T05-C01, PRO2-T05-C02, PRO2-T05-C03.

**Enunciat:** Arrel 2, fills 1 i 3. Dona preordre, inordre i postordre.

**Interacció:** traçador de recorreguts; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** [2,1,3], [1,2,3], [1,3,2].

**Error i feedback específic:** Aplicar inordre als arbres generals sense convenció: delimita el cas binari.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### PRO2-T05-E02 — avaluador d’expressions

**Nivell:** A — aplicació (10–20 min). **Conceptes:** PRO2-T05-C01, PRO2-T05-C02, PRO2-T05-C03.

**Enunciat:** Arrel AND amb fills true i OR(false,true). Dona valors en postordre.

**Interacció:** avaluador d’expressions; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** true, false, true, true per OR, true per AND; resultat true.

**Error i feedback específic:** Llegir value a arbre buit: valida l’estructura i l’aritat abans d’avaluar.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### PRO2-T05-E03 — immersió de mida/alçada

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** PRO2-T05-C01, PRO2-T05-C02, PRO2-T05-C03.

**Enunciat:** Retorna mida i alçada d’un arbre d’una sola arrel; buit té alçada −1 en arestes.

**Interacció:** immersió de mida/alçada; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Buit (0,−1), fulla (1,0); mida=1+Σmida_fills, alçada=1+max alçada_fills.

**Error i feedback específic:** Barrejar alçada en nodes i arestes: mostra les dues convencions.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament PRO2-T05-P01 (30–45 min, proposta pròpia):** Avalua un arbre d’expressió booleana i compta nodes en una única funció recursiva. NOT té un fill, AND/OR poden tenir diversos, fulles són literals. Usa AND(true,NOT(false)).

**Solució i criteris:** Retorna parell (valor,nodes); fulla (literal,1), NOT nega únic fill, AND/OR agreguen fills. Exemple (true,4); rebutjar aritats no conformes al contracte.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Arbre d’expressions editable amb validació d’aritat i postordre; explicar AND/OR buits només si el contracte els permet. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## PRO2-T06 — Memòria dinàmica i propietat

**Prerequisits:** PRO2-T01, PRO2-T04. **Fonts:** PRO2-F01, PRO2-F02, PRO2-F03, PRO2-F04, PRO2-F05. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de memòria dinàmica i propietat, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### PRO2-T06-C01 — Adreça, punter i referència

nullptr, desreferència, àlies i temps de vida; separar variable punter, node i valor.

**Lliçó PRO2-T06-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T06-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Adreça, punter i referència», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T06-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### PRO2-T06-C02 — Reserva i alliberament

new/delete, nodes accessibles, fuites, doble alliberament i ús després d’alliberar; visualització amb identificadors de nodes.

**Lliçó PRO2-T06-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T06-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Reserva i alliberament», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T06-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### PRO2-T06-C03 — Còpia i destrucció

Còpia profunda, assignació, autoassignació i destructor; regla de tres per contenidors propietaris amb punters crus; comparar amb RAII com a context.

**Lliçó PRO2-T06-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T06-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Còpia i destrucció», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T06-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### PRO2-T06-E01 — mapa de memòria

**Nivell:** C — comprensió (5–10 min). **Conceptes:** PRO2-T06-C01, PRO2-T06-C02, PRO2-T06-C03.

**Enunciat:** p apunta a un node amb valor 7; q=p; q->valor=9. Quin valor veu p?

**Interacció:** mapa de memòria; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** 9, perquè p i q són àlies del mateix node, no còpies dels nodes.

**Error i feedback específic:** Confondre còpia del punter i del node: mostra una sola reserva.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### PRO2-T06-E02 — diagnòstic de vida

**Nivell:** A — aplicació (10–20 min). **Conceptes:** PRO2-T06-C01, PRO2-T06-C02, PRO2-T06-C03.

**Enunciat:** p=new Node; q=p; delete p; es pot llegir q->valor?

**Interacció:** diagnòstic de vida; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** No, q és penjant; posar p=nullptr no arregla q.

**Error i feedback específic:** Creure que un punter no nul és vàlid: separa adreça i objecte viu.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### PRO2-T06-E03 — còpia profunda

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** PRO2-T06-C01, PRO2-T06-C02, PRO2-T06-C03.

**Enunciat:** Copia una llista [1,2], modifica el primer valor de la còpia a 8. Què han de conservar original i còpia?

**Interacció:** còpia profunda; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Original [1,2], còpia [8,2], nodes diferents; alliberar qualsevol no afecta l’altra.

**Error i feedback específic:** Còpia superficial: detecta adreces compartides i doble delete.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament PRO2-T06-P01 (30–45 min, proposta pròpia):** Una classe propietària d’una cadena enllaçada té còpia, assignació i destructor. Especifica què passa quan b=a, a=a i es destrueix a abans que b.

**Solució i criteris:** b té còpia profunda independent; autoassignació preserva estat; destruir a no invalida b. Provar buida, singleton i diversos nodes, amb recompte de reserves/alliberaments.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Simulador de nodes identificats i dos objectes propietaris; detector de fuites, àlies propietaris i doble alliberament. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## PRO2-T07 — Implementació de piles, cues i llistes

**Prerequisits:** PRO2-T06; PRO2-T02, PRO2-T03. **Fonts:** PRO2-F01, PRO2-F02, PRO2-F03, PRO2-F04, PRO2-F05. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de implementació de piles, cues i llistes, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### PRO2-T07-C01 — Pila enllaçada

ptopitem i mida; push/pop preserven propietat, ordre i absència de cicles.

**Lliçó PRO2-T07-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T07-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Pila enllaçada», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T07-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### PRO2-T07-C02 — Cua enllaçada

first,last i mida; invariant buit amb tots dos nuls, singleton amb first=last i last->next=nullptr.

**Lliçó PRO2-T07-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T07-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Cua enllaçada», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T07-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### PRO2-T07-C03 — Llista doblement enllaçada

next/prev, extrems o sentinelles segons representació; preservació d’enllaços recíprocs i invalidació documentada.

**Lliçó PRO2-T07-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T07-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Llista doblement enllaçada», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T07-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### PRO2-T07-E01 — editor de punters de pila

**Nivell:** C — comprensió (5–10 min). **Conceptes:** PRO2-T07-C01, PRO2-T07-C02, PRO2-T07-C03.

**Enunciat:** Pila top→2→1. Simula pop amb variables temporals i dona estat final.

**Interacció:** editor de punters de pila; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Guardar node 2, moure top a node 1, disminuir mida i alliberar node 2.

**Error i feedback específic:** Alliberar abans de llegir next: mostra l’ús després de delete.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### PRO2-T07-E02 — cas límit de cua

**Nivell:** A — aplicació (10–20 min). **Conceptes:** PRO2-T07-C01, PRO2-T07-C02, PRO2-T07-C03.

**Enunciat:** Cua amb un node 5; executa pop. Quins són first,last,mida?

**Interacció:** cas límit de cua; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** nullptr,nullptr,0. Cal actualitzar last quan desapareix l’últim node.

**Error i feedback específic:** Deixar last penjant: comprova posterior push sobre cua buida.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### PRO2-T07-E03 — reconnexió de llista

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** PRO2-T07-C01, PRO2-T07-C02, PRO2-T07-C03.

**Enunciat:** Llista A↔B↔C sense sentinelles, elimina B. Dona les actualitzacions necessàries.

**Interacció:** reconnexió de llista; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** A.next=C i C.prev=A; després alliberar B i decrementar mida.

**Error i feedback específic:** Arreglar només next: el recorregut invers exposa la incoherència.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament PRO2-T07-P01 (30–45 min, proposta pròpia):** Implementa una cua enllaçada i executa push(1),push(2),pop(),pop(),push(3). Dona invariants de first,last,mida després de cada pas.

**Solució i criteris:** Estats [1],[1,2],[2],[],[3]; first i last nuls només en buit, iguals en singleton, last.next nul sempre. pop de buit segueix la precondició/contracte declarat.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Editor de punters amb comprovador d’invariant després de cada operació; connexions accessibles per formulari. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## PRO2-T08 — Arbres amb punters i contenidors genèrics

**Prerequisits:** PRO2-T05, PRO2-T06. **Fonts:** PRO2-F01, PRO2-F02, PRO2-F03, PRO2-F04, PRO2-F05. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de arbres amb punters i contenidors genèrics, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### PRO2-T08-C01 — Nodes i propietat d’arbre

info, fill esquerre/dret i nullptr; sense àlies propietaris ni cicles; destrucció postordre.

**Lliçó PRO2-T08-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T08-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Nodes i propietat d’arbre», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T08-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### PRO2-T08-C02 — Operacions estructurals

Còpia profunda, poda, cerca i agregats. Retornar/desar l’enllaç substituït per no perdre l’arrel del subarbre.

**Lliçó PRO2-T08-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T08-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Operacions estructurals», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T08-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### PRO2-T08-C03 — Templates i const

Paràmetre de tipus, definicions visibles, propietat i temps de vida d’elements retornats; no eliminar const només per fer compilar.

**Lliçó PRO2-T08-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T08-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Templates i const», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T08-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### PRO2-T08-E01 — ordre d’alliberament

**Nivell:** C — comprensió (5–10 min). **Conceptes:** PRO2-T08-C01, PRO2-T08-C02, PRO2-T08-C03.

**Enunciat:** Arrel A amb fills B i C. Dona un ordre segur de destrucció.

**Interacció:** ordre d’alliberament; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** B,C,A o C,B,A: fills abans del pare; usar només els enllaços mentre el pare és viu.

**Error i feedback específic:** Esborrar A primer i després consultar A->left: assenyala la lectura invàlida.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### PRO2-T08-E02 — còpia d’arbre

**Nivell:** A — aplicació (10–20 min). **Conceptes:** PRO2-T08-C01, PRO2-T08-C02, PRO2-T08-C03.

**Enunciat:** Copia arbre 2(1,3). Quantes reserves noves fan falta i quins casos base?

**Interacció:** còpia d’arbre; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Tres nodes nous; copiar nullptr retorna nullptr; copiar node crea nou valor i còpies dels dos fills.

**Error i feedback específic:** Compartir fills entre dues còpies propietàries: comprova mutació i destrucció independents.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### PRO2-T08-E03 — contracte de consulta

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** PRO2-T08-C01, PRO2-T08-C02, PRO2-T08-C03.

**Enunciat:** Un finder retorna punters a objectes interns. Què ha de documentar si s’esborra un objecte després de consultar?

**Interacció:** contracte de consulta; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Els punters de consulta afectats queden invalidats; alternatives: identificadors estables o còpies segons necessitats.

**Error i feedback específic:** Treure const per evitar errors: conserva contracte de modificació i propietat.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament PRO2-T08-P01 (30–45 min, proposta pròpia):** Poda totes les fulles d’un arbre binari amb punters i després destrueix el resultat. A l’arbre 2(1,3), quines fulles s’han d’eliminar si només es podaven les fulles originals?

**Solució i criteris:** S’eliminen 1 i 3 i queda 2; no eliminar 2 perquè s’ha tornat fulla després. Cal comprovar si era fulla abans de recórrer fills, retornar l’arrel substituïda i alliberar cada node una vegada.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Poda pas a pas amb instantània inicial de fulles; comparar amb poda repetida, que té contracte diferent. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## PRO2-T09 — Projecte visual i consulta espacial

**Prerequisits:** PRO2-T01, PRO2-T03, PRO2-T08. **Fonts:** PRO2-F01, PRO2-F02, PRO2-F03, PRO2-F04, PRO2-F05. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de projecte visual i consulta espacial, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### PRO2-T09-C01 — Model d’objectes i animació

Classe de col·leccionable, estat collected, sprite, comptador i posició base; update i paint separats.

**Lliçó PRO2-T09-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T09-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Model d’objectes i animació», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T09-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### PRO2-T09-C02 — Col·lisions i rectangle

Definir coordenades, límits oberts/tancats i intersecció en dues dimensions; comparar arestes no és suficient quan un rectangle conté l’altre.

**Lliçó PRO2-T09-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T09-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Col·lisions i rectangle», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T09-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### PRO2-T09-C03 — Finder i eficiència

Primer oracle lineal correcte, després índex compatible amb la consulta. No prometre O(log n+k) amb un map només per aresta esquerra sense hipòtesis.

**Lliçó PRO2-T09-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`PRO2-T09-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Finder i eficiència», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `PRO2-T09-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### PRO2-T09-E01 — col·lisió manipulable

**Nivell:** C — comprensió (5–10 min). **Conceptes:** PRO2-T09-C01, PRO2-T09-C02, PRO2-T09-C03.

**Enunciat:** Rectangles semioberts A=[0,10)×[0,10), B=[2,3)×[2,3), C=[10,12)×[0,2). Quins intersecten A?

**Interacció:** col·lisió manipulable; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** B sí (contenció), C no (només toca el límit). Condició max(esquerres)<min(dretes) en ambdós eixos.

**Error i feedback específic:** Comprovar només si una aresta està dins: mostra contenció i contacte.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### PRO2-T09-E02 — màquina d’estat d’objecte

**Nivell:** A — aplicació (10–20 min). **Conceptes:** PRO2-T09-C01, PRO2-T09-C02, PRO2-T09-C03.

**Enunciat:** Un personatge toca dos frames seguits una moneda amb collected=false. Quants increments cal fer?

**Interacció:** màquina d’estat d’objecte; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Un; la primera col·lisió canvia collected a true i les següents no puntuen ni pinten.

**Error i feedback específic:** Incrementar cada frame: condiciona l’acció a la transició de l’estat.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### PRO2-T09-E03 — comparador oracle/índex

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** PRO2-T09-C01, PRO2-T09-C02, PRO2-T09-C03.

**Enunciat:** Finestra x=[5,6); objecte x=[0,10). Un índex que només retorna esquerres dins [5,6) el troba?

**Interacció:** comparador oracle/índex; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** No. La consulta ha de comprovar solapament, també intervals que comencen abans i cobreixen la finestra.

**Error i feedback específic:** Acceptar un índex ràpid però incomplet: genera casos de contenció, absència i duplicats.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament PRO2-T09-P01 (30–45 min, proposta pròpia):** Construeix consulta de rectangles visibles i recollida de monedes. Comença amb oracle lineal, contrasta índex amb 100 instàncies petites generades i mesura separadament 10000 objectes.

**Solució i criteris:** Comparar conjunts d’identificadors sense duplicats, incloent contenció i vores; collected impedeix puntuar dues vegades. Correctesa contra oracle abans de mesurar; 100 proves no demostren correctesa universal ni cost asimptòtic.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Escena rectangular pròpia sense reutilitzar joc docent complet; una animació mostra errors d’índex i un panell mostra candidats versus coincidències. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## Contrastació amb la fitxa pública de la FIB

La [fitxa de Programació II](https://www.fib.upc.edu/ca/graus/grau-en-enginyeria-informatica/pla-destudis/assignatures/PRO2), consultada el **4 d’octubre de 2026** amb resposta HTTP 200, confirma 7,5 ECTS i aquests set blocs de continguts. La consulta és de la fitxa pública disponible en aquella data; la pàgina no acredita per si sola la versió de cada material de laboratori.

| Bloc de la fitxa | Cobertura en aquesta proposta | Acció pedagògica |
|---|---|---|
| Estructures de dades lineals | T02,T03 | Contracte, ús i selecció de pila, cua, llista, map i set |
| Estructures arborescents | T05 | Binaris i connexió amb n-aris/generals presents als objectius |
| Correctesa de programes iteratius | **T10, afegit després de contrastar la fitxa** | Invariant, inicialització, preservació, sortida i terminació |
| Programació recursiva i correctesa | T04,T05 | Inducció, immersió d’especificació i conversió de recursió final |
| Millores d’eficiència | T04,T09,T10 | Evitar càlcul repetit, afegir informació i distingir temps d’espai |
| Disseny modular i basat en objectes | T01,T09 | Rols, classes, dependències, compilació, proves i documentació |
| Tipus recursius de dades | T06,T07,T08 | Memòria dinàmica i operacions sobre representació amb nodes |

Aquesta proposta té més subdivisions que la fitxa. Els números T01..T10 són identificadors d’AulariBIT i no números oficials de temari. L’ordre de producció recomanat ara és T01 → T02 → T03 → **T10** → T04 → T05 → T06 → T07 → T08, amb T09 quan els prerequisits del projecte estiguin consolidats.

### Matriu dels 21 objectius de la fitxa consultada

Resum propi en el mateix ordre de la fitxa, sense reproduir-ne el text complet. Les evidències proposades no són proves oficials ni equivalències de nota.

| Objectiu de la fitxa | Capacitat resumida | Lliçons/temes | Evidència pròpia |
|---:|---|---|---|
| 1 | Separar especificació i implementació d’una classe | T01 | Interfície, invariant i dos clients independents de representació |
| 2 | Aplicar esquemes a vectors d’objectes | T01,T10 | Recorregut amb invariant sobre objectes |
| 3 | Millorar representació i operacions | T07,T08,T09 | Comparació abans/després preservant contracte |
| 4 | Explicar fases del disseny modular | T01 | Especificació → disseny → implementació → prova |
| 5 | Identificar i reutilitzar abstraccions | T01,T09 | Model de classes justificat des de l’enunciat |
| 6 | Dissenyar/modificar programa modular | T01,T09 | Afegir funcionalitat sense trencar clients existents |
| 7 | Escriure codi i documentació comprensibles | T01,T09 | Interfícies documentades i decisions de representació |
| 8 | Compilar/enllaçar manualment i amb make | T01 | Graf de dependències i reconstrucció després d’un canvi |
| 9 | Col·laborar, provar i depurar sistemàticament | T09 | Pla de proves, repartiment i registre de defectes |
| 10 | Cerca/recorregut en estructures lineals | T02,T03,T10 | Traça, correctesa i cas buit |
| 11 | Cerca/recorregut en arbres | T05 | Funció recursiva amb base i composició |
| 12 | Justificar algorismes iteratius | T10 | Invariant i argument de terminació |
| 13 | Justificar algorismes recursius | T04,T05 | Inducció i variant de les crides |
| 14 | Distingir immersió d’especificació i eficiència | T04 ampliat | Contracte original/auxiliar i explicació del benefici |
| 15 | Convertir recursió lineal final en iteració | T04 ampliat | Equivalència d’estats i resultat |
| 16 | Distingir cost lineal/quadràtic en casos senzills | T10 | Recompte de visites i costos d’operacions |
| 17 | Millorar recursivitat amb immersió d’eficiència | T04,T05 | Retorn enriquit i una sola visita per node |
| 18 | Millorar algoritme iteratiu | T10 | Acumulador o finestra que evita recomptar |
| 19 | Implementar estructures enllaçades | T06,T07,T08 | Invariants de representació i propietat |
| 20 | Cercar/recórrer representació enllaçada directament | T07,T08 | Algorisme amb nodes i límits d’accés |
| 21 | Distingir usuari, especificador i implementador | T01 | Classificar responsabilitats i informació visible |

### Esquema PRO2-S01 — Contracte i dependències

```mermaid
flowchart LR
  CLI[Client: usa operacions públiques] --> API[Interfície .hh: tipus i contractes]
  IMPL[Implementació .cc: representació i mètodes] --> API
  API -. invariant i especificació .-> IMPL
  CLI --> OBJ1[Objecte main.o]
  IMPL --> OBJ2[Objecte classe.o]
  OBJ1 --> LINK[Enllaç]
  OBJ2 --> LINK
  LINK --> EXE[Executable]
```

La fletxa del client a la interfície no autoritza el client a manipular nodes privats. El Makefile ha de declarar dependències de capçaleres; no representa només l’ordre d’execució d’ordres. Els templates requereixen definicions visibles en instanciar o una estratègia d’instanciació explícita.

### Ampliació de T04 — Tres immersions diferents

1. **Reforçar precondició / parametritzar subproblema:** l’operació pública sobre tot un vector es resol amb auxiliar sobre un prefix/interval, amb límits vàlids. El contracte auxiliar permet expressar correctament les subcrides.
2. **Afeblir postcondició:** buscar «qualsevol posició vàlida» en una auxiliar pot permetre després obtenir el resultat més restringit demanat pel client amb passos addicionals. Formular amb cura les implicacions lògiques; retornar més informació no és automàticament afeblir una postcondició.
3. **Immersió d’eficiència:** retorna o transporta informació que evita recalcular. Exemple: una visita retorna `(alçada,equilibrat)` i usa alçades dels fills ja calculades. És una millora de cost, encara que el resultat públic continuï sent només `equilibrat`.

**Exemple de retorn enriquit:** per un arbre binari, base buida `(-1,true)` amb alçada en arestes. Combina `h=1+max(he,hd)` i `ok=oke && okd && abs(he-hd)<=1`. L’algorisme visita cada node una vegada si l’accés als fills és O(1). Recalcular alçades a cada node pot costar Θ(n²) en una cadena.

**Recursió lineal final:** `suma(v,i,acc)` retorna `acc` si i=size; altrament crida `suma(v,i+1,acc+v[i])`. La versió iterativa manté i i acc amb invariant `acc=Σv[0..i)`. Una funció que combina el resultat després de tornar, o fa dues crides, no es converteix necessàriament amb aquest esquema simple. No prometre que el compilador C++ eliminaria sempre la pila.

### Ampliació de T09 — Contracte Finder recuperat

S’ha llegit l’enunciat **Mario PRO2 (2025 Primavera)** al [repositori públic de l’autor](https://github.com/MUX-enjoyer/PRO2-FIB-2025), commit `644c6a81621b3534514b1250ffebfe9297652327`. És una còpia històrica; no acredita l’enunciat del quadrimestre actual.

- Finder guarda **punters a objectes**, no n’assumeix automàticament la propietat. La vida dels objectes i l’estabilitat de les adreces depenen del contenidor que els guarda.
- T ha d’oferir `get_rect()`; cal especificar què passa si canvia el rectangle i quan s’ha de cridar `update`.
- Interfície històrica: `add(const T*)`, `update(const T*)`, `remove(const T*)` i `std::set<const T*> query(pro2::Rect) const`.
- La consulta retorna tots els objectes amb rectangle parcialment o totalment solapat. **No treure `const` ni canviar el retorn a `set<T>`** per fer compilar: alteraria l’especificació històrica.
- Atenció a `vector<Platform>`: una reassignació de la reserva pot invalidar els punters guardats al Finder. Definir una política d’estabilitat: finalitzar la construcció abans d’indexar o usar un emmagatzematge que garanteixi les adreces necessàries.

**Discrepància de complexitat:** l’enunciat històric demana `O(log n)` per a `query`, però retornar explícitament k coincidències ja exigeix Ω(k) de treball i l’ús de `std::set` té el seu cost de construcció. Cal clarificar supòsits de mida de rectangles, nombre de coincidències, estructures i model de cost abans de prometre aquesta fita. No substituir-la silenciosament per O(log n+k) ni atribuir aquesta fita a qualsevol índex bidimensional.

**Pla de validació espacial:** primer intersecció correcta i oracle lineal; després add/update/remove; després estabilitat de punters; finalment experiments de rendiment sobre n, k, distribució i moviment. Incloure rectangles que contenen la càmera, rectes de frontera, objectes que surten i tornen a entrar i actualitzacions repetides. Una comparació visual de FPS no prova la fita asimptòtica.

### Biblioteques d’arbres: observació concreta

Una versió de `BinTree.hh` del repositori històric usa nodes amb `shared_ptr`. La còpia del tipus abstracte pot compartir estructura; **no és equivalent a copiar un arbre propietari de punters crus**. Aquesta observació serveix per explicar la separació entre ús de TAD (T05) i implementació propietària (T08). Per al laboratori real, vincular una versió concreta de la capçalera a cada activitat, documentar cost i mutabilitat i no deduir-los només del nom `BinTree`.

### Codis i referències que requereixen correcció

El simulacre aportat associa Z19994 a «Nombre d’expressions amb avaluació negativa»; el README històric del repositori associa Z19994 a «Mostra carpetes indentades», i conté una solució d’examen amb codi X30191 per a expressions negatives. **No publicar aquesta associació sense comprovar l’enunciat a Jutge.** Els codis són identificadors, no una garantia que títols transcrits en resums siguin correctes.

## PRO2-T10 — Correctesa iterativa i millores d’eficiència

**Fonts:** PRO2-W01, objectius 12,16,18 i continguts de correctesa/millores. **Prerequisits:** T01 i ús de contenidors T02–T03. **Dedicació orientativa:** tres lliçons de 25–40 min i sis activitats de 10–25 min. Situar aquest bloc abans de la justificació recursiva de T04.

### PRO2-T10-C01 — Invariant i contracte

Un invariant és una propietat que es manté als punts acordats del bucle; no és simplement «la variable no canvia». Per demostrar un recorregut: inicialització, preservació, postcondició en sortir i absència d’accessos invàlids. Separar invariant de variant: aquesta última permet provar terminació.

**Lliçó L01:** suma d’un prefix amb i i s. Pre: vector vàlid i sense desbordament en el tipus triat. Invariant: `0≤i≤n` i `s=Σv[0..i)`. Base i=0,s=0; pas suma v[i] abans d’incrementar; sortida i=n dona resultat complet. Variant n−i, natural estrictament decreixent.

### PRO2-T10-C02 — Cerca, partició i cost de recorregut

La correctesa ha de justificar la part processada i la que queda. En cercar x, invariant: el prefix anterior a i no conté x; a la sortida s’ha trobat o s’ha inspeccionat tot. En fusionar dues seqüències, invariant: la sortida és ordenada i conté els elements consumits. El cost de cada operació del contenidor importa: incrementar un iterador de llista no és indexar un vector.

**Lliçó L02:** cerca lineal → primera posició → fusió/intersecció amb dos iteradors; explicar per què cada iterador avança i com això acota el cost total. Distingir proves i experiments d’una justificació universal.

### PRO2-T10-C03 — Estat auxiliar que elimina treball repetit

Mantenir suma, mínim o altra informació pot evitar una passada repetida; però s’ha de preservar el nou invariant. No tota informació s’actualitza amb una simple resta: el màxim d’una finestra quan surt l’element màxim n’és un contraexemple.

**Lliçó L03:** finestres de suma amb acumulador → intersecció ordenada → comparació amb retorn enriquit recursiu. Mostrar Θ(nk) versus Θ(n) quan es recalculen sumes de finestres, sota accés O(1) al vector i k≤n.

### PRO2-T10-E01 — Invariant del sumatori

**Enunciat:** v=[2,−1,4], i=2 i s=1 abans de la següent iteració. És coherent amb `s=Σv[0..i)`? Què valdran i,s després del pas i de la sortida?

**Resposta:** sí; després del pas i=3,s=5 i ja s’ha processat tot. **Interacció:** taula abans/després amb comprovador de prefix. **P1:** quins índexs pertanyen a [0,2)? **P2:** 2+(−1)=1. **Error:** sumar v[2] dues vegades o interpretar prefix inclusiu. **Variants:** vector buit, singleton, negatius i zero, sempre amb política de desbordament definida.

### PRO2-T10-E02 — Inicialització i terminació

**Enunciat:** bucle `i=0; while(i<n){...; i+=1;}` amb n≥0. Per què n−i és una variant? Seria vàlida amb i sense actualitzar?

**Resposta:** és natural als punts d’entrada i decreix en una unitat per iteració; sense actualització no decreix i la terminació no queda demostrada. **Interacció:** seleccionar propietats i traçar n=0,1,3. **Pista:** invariant descriu estat correcte; variant impedeix una successió infinita. **Error:** afirmar que el resultat correcte prova que el bucle acaba.

### PRO2-T10-E03 — Primera posició trobada

**Enunciat:** cerca x=4 a [1,4,4]. Proposa invariant per retornar la primera posició i traça el final.

**Resposta:** prefix [0,i) sense x; s’atura a i=1, retorn1. Si i=n, x no hi és. **Interacció:** marcar prefix descartat i posició actual. **Pista:** què garanteix que no hi havia un 4 abans? **Error:** retornar2 perquè també és vàlid com a coincidència, però no com a primera. **Casos:** absent, primer, últim i repetits.

### PRO2-T10-E04 — Intersecció lineal amb dos iteradors

**Enunciat:** calcula intersecció de [1,3,5,7] i [2,3,7], com a conjunts ordenats sense duplicats. Què avances quan un valor és més petit? Quants avanços totals com a màxim?

**Resposta:** [3,7]; avança el menor; en igualtat emet i avança tots dos. Com a màxim n+m avanços; O(n+m) amb iteradors d’avanç O(1). **Interacció:** dues files i cursors. **Pista:** el menor pot aparèixer després en l’altra seqüència si el valor actual de l’altra ja és més gran? **Error:** reiniciar la cerca per cada element. **Variant:** seqüències buides i disjuntes; amb duplicats cal un altre contracte.

### PRO2-T10-E05 — Finestres de suma

**Enunciat:** v=[2,1,4,3], k=2. Calcula sumes de finestres i defineix actualització que evita recalcular.

**Resposta:** [3,5,7]; nova_suma=suma_anterior−element_que_surt+element_que_entra. Cost O(n), incloent inicialització O(k), versus O((n−k+1)k). **Interacció:** finestra desplaçable amb total i nombres de lectures. **P1:** quins dos elements canvien? **P2:** de [2,1] a [1,4], resta2 i suma4. **Error:** sumar el nou element sense treure l’anterior. **Casos:** k=1,k=n; rebutjar k≤0 o k>n si el contracte no els admet.

### PRO2-T10-E06 — Màxim de finestra: contraexemple

**Enunciat:** la finestra [5,1] té màxim5. En desplaçar a [1,2], pots actualitzar el màxim només amb `max(màxim_anterior,element_entrant)`?

**Resposta:** no: donaria5 i el màxim és2; ha sortit l’element que sostenia la informació. **Interacció:** construir un contraexemple i justificar-lo. **Pista:** quina informació perds quan surt el5? **Error:** reutilitzar fórmula de suma per a qualsevol agregat. **Ampliació:** una cua monòtona resol el problema, però no exigir-la aquí sense una lliçó específica i contrastació de temari.

### Problema integrador PRO2-T10-P01

**Enunciat:** sobre vector d’objectes amb `valor()`, retornar les sumes de totes les finestres de k objectes, amb 1≤k≤n i sense modificar-los. Defineix contracte, invariant, algorisme, cost i proves. Usa valors [2,1,4,3], k=2 per a la traça.

**Solució:** inicialitzar suma del primer prefix de mida k; per cada desplaçament resta el valor sortint i afegeix l’entrant; invariant: suma és la de la finestra actual i sortida conté totes les finestres anteriors en ordre. Resultat [3,5,7], temps O(n) si `valor()` és O(1), espai de sortida O(n−k+1), auxiliar O(1). Provar k=1,k=n, negatius i límit de representació. Sense hipòtesi sobre `valor()` no prometre O(n).

**Rúbrica pròpia:** contracte i representabilitat2; invariant i terminació3; algorisme i resultat3; cost i casos2. **Laboratori:** finestra amb opcions «recalcular»/«actualitzar», recompte de lectures i invariant verificable a cada pas. Aquesta activitat està especificada; no s’ha implementat encara.


## Avaluació integradora i repàs

Proposta pròpia: primera prova de contenidors, recursivitat i arbres; segona de propietat, còpia i implementació amb punters; projecte visual amb proves d’intersecció i comparació del finder amb un oracle. Referències Jutge del simulacre aportat: Z82639, X38940, Z19994, X38065, X19702, X62454 i X18324. Enllaços/enunciats vigents i permisos pendents de comprovació. La discrepància de Z19994 queda documentada a la contrastació de fonts; no publicar el títol del simulacre sense revisar-lo.

Repàs orientatiu a 2, 7 i 21 dies: variant nova del concepte amb més errors, sense repetir sempre el mateix exemple. Permetre ajustar notificacions; no pressuposis que hi ha servei de correu ni autorització per enviar-lo.

## Ordre de producció

1. Revisar fonts i tancar el temari vigent; redactar completament PRO2-T01 i provar un tema amb interacció característica.
2. Implementar el format de lliçó i una activitat amb feedback, teclat i persistència quan pertoqui.
3. Completar els blocs segons dependències, amb una prova pilot abans d’escalar els correctors.
4. Redactar problemes integradors i validar les variants; després afegir vídeos i PDF coherents amb la web.
5. Ampliar laboratoris i projectes només quan la base funcioni. No presentar el pla com a catàleg ja publicat.

## Punts pendents específics

Falten interfícies docents completes de BinTree/Tree i implementacions base amb punters; no fixar signatures definitives fins a tenir-les. S’ha recuperat una còpia històrica de l’enunciat de la pràctica de Primavera 2025 al repositori públic; contrastar-la amb el projecte que s’implementi. No donar per òptima l’estructura suggerida a les diapositives.
