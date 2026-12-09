# IC — Introducció als Computadors

## Estat, fonts i abast

**Estat: planificació contrastada amb la fitxa pública d’IC de la FIB el 4 d’octubre de 2026 (HTTP 200).** Els apunts d’IC ja són a `Material/ic/` (6 temes, 24 capítols); les pràctiques i els correctors, no. S’ha afegit un prototip propi de von Neumann, amb model diferent de SISC/SISA; veure l’annex i VALIDACIO.md. Els 14 temes provenen de l’organització històrica aportada, no d’una numeració actual acreditada.

Fonts principals: IC-F01..F05 i IC-W01 (fitxa pública FIB); inventari i limitacions a [FONTS.md](FONTS.md). Els exemples i exercicis d’aquest document són propostes pròpies, no transcripcions d’enunciats oficials.

Conserva els 14 temes del document d’objectius de 2017/18 com a base històrica. El resum propi és incomplet després de Ca2; els temes posteriors es basen en objectius i calendari, no en una suposada explicació completa.

Lliçons complementàries amb exemples resolts i pistes concretes: [desenvolupament/ic-llicons.md](desenvolupament/ic-llicons.md).

## Objectiu i prerequisits

Passar de bits i portes a processadors i execució de programes, explicant cada nivell amb traces i invariants. Cal aritmètica elemental i capacitat de seguir un algorisme senzill.

Diagnòstic inicial proposat: una activitat curta per prerequisit, sense penalització. Si falta un prerequisit, oferir una lliçó pont i tornar a l’activitat. No bloquejar l’accés a la teoria per la nota del diagnòstic.

## Itinerari i estructura web

IC-T01 → IC-T02 → IC-T03 → IC-T04 → IC-T05; IC-T03 + IC-T05 → IC-T06 → IC-T07 → IC-T08 → IC-T09 → IC-T10 → IC-T11 → IC-T12 → IC-T13 → IC-T14.

Rutes proposades: `/assignatures/ic/`, `/assignatures/ic/temes/<slug>/`, `/assignatures/ic/llicons/<id>/`, `/assignatures/ic/exercicis/<id>/`. Són decisions proposades per al programa implementador.

Teoria: text, exemples, vídeos curts i PDF gratuïts. Pràctica guiada: resolucions, pistes i activitats segons el model de subscripció del projecte. Es poden mostrar els objectius i metadades d’una activitat abans d’entrar, sense exposar recursos restringits. No hi ha pagaments implementats.

Itinerari ordinari: segueix dependències. Itinerari de repàs: diagnòstic → errors detectats → activitats autònomes → prova integradora. Itinerari de recuperació: prerequisit → exemple traçat → exercici amb pistes → variant sense pistes. El material és consultable lliurement encara que no s’hagi completat el recorregut.

## Contracte de les activitats

Els correctors i casos esperats següents són la proposta de partida. Com es fan de veritat els exercicis (les vuit mecàniques, la pantalla, el progrés) és a [exercicis-interactius.md](../exercicis-interactius.md). Els temps són estimacions de producció pedagògica, no durades oficials. Activitats C/A/T: comprensió, aplicació i transferència, respectivament. Els correctors d’aquests exercicis no s’han implementat; el prototip didàctic de l’annex sí que s’ha executat i es valida separadament.

## IC-T01 — Introducció als computadors

**Prerequisits:** Cap; aritmètica bàsica. **Fonts:** IC-F01, IC-F02, IC-F03, IC-F04. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de introducció als computadors, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### IC-T01-C01 — Informació i codificació

Bit, dígit, paraula i codificació; el significat depèn de la interpretació.

**Lliçó IC-T01-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T01-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Informació i codificació», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T01-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T01-C02 — Algorisme, programa i llenguatges

Diferencia problema, procediment, codi d’alt nivell, assemblador i llenguatge màquina.

**Lliçó IC-T01-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T01-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Algorisme, programa i llenguatges», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T01-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T01-C03 — Subsistemes

Processador, memòria, entrada/sortida i busos; dades i instruccions.

**Lliçó IC-T01-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T01-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Subsistemes», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T01-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### IC-T01-E01 — classificador de conceptes

**Nivell:** C — comprensió (5–10 min). **Conceptes:** IC-T01-C01, IC-T01-C02, IC-T01-C03.

**Enunciat:** Classifica ratolí, RAM i ALU per funció principal.

**Interacció:** classificador de conceptes; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Entrada, memòria i processament respectivament.

**Error i feedback específic:** Classificar per aspecte físic: relaciona funció i flux de dades.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T01-E02 — interpretacions de bits

**Nivell:** A — aplicació (10–20 min). **Conceptes:** IC-T01-C01, IC-T01-C02, IC-T01-C03.

**Enunciat:** La paraula 1111 de 4 bits sempre val 15?

**Interacció:** interpretacions de bits; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** No; unsigned=15, Ca2=−1; altres codificacions tenen altres significats.

**Error i feedback específic:** Assignar valor sense representació: demana context.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T01-E03 — mapa de flux

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** IC-T01-C01, IC-T01-C02, IC-T01-C03.

**Enunciat:** Ordena conceptualment lectura d’instrucció, descodificació i execució.

**Interacció:** mapa de flux; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Lectura → descodificació → execució; és un esquema conceptual, no el cicle exacte de totes les arquitectures.

**Error i feedback específic:** Confondre etapes amb cicles obligatoris: indica el nivell d’abstracció.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament IC-T01-P01 (30–45 min, proposta pròpia):** Explica com una entrada d’usuari es codifica en bits, es guarda, es processa i es mostra, distingint algorisme i programa. Usa un sumador conceptual de dos naturals.

**Solució i criteris:** La codificació defineix significat, memòria conserva patrons, processador executa operacions i I/O comunica resultat. No assignar sempre un cicle a cada pas conceptual.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Mapa de subsistemes amb flux de dades i preguntes de funció; etiquetes accessibles. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## IC-T02 — Representació de naturals

**Prerequisits:** IC-T01. **Fonts:** IC-F01, IC-F02, IC-F03, IC-F04. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de representació de naturals, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### IC-T02-C01 — Sistema posicional

Valor Σxᵢbⁱ amb 0≤xᵢ<b; agrupar quatre bits per a hexadecimal.

**Lliçó IC-T02-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T02-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Sistema posicional», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T02-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T02-C02 — Rang i amplada

n dígits en base b: 0..bⁿ−1; diferenciar nombre de patrons i valor màxim.

**Lliçó IC-T02-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T02-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Rang i amplada», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T02-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T02-C03 — Conversió i extensió

Divisions successives, lectura inversa dels residus i extensió amb zeros sense canviar el valor.

**Lliçó IC-T02-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T02-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Conversió i extensió», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T02-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### IC-T02-E01 — conversor pas a pas

**Nivell:** C — comprensió (5–10 min). **Conceptes:** IC-T02-C01, IC-T02-C02, IC-T02-C03.

**Enunciat:** Converteix 183 decimal a binari i hexadecimal.

**Interacció:** conversor pas a pas; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** 10110111₂ i B7₁₆; 128+32+16+4+2+1.

**Error i feedback específic:** Llegir els residus en ordre de càlcul: mostra potències.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T02-E02 — selector d’amplada

**Nivell:** A — aplicació (10–20 min). **Conceptes:** IC-T02-C01, IC-T02-C02, IC-T02-C03.

**Enunciat:** Quin rang tenen 4 dígits hexadecimals i quants bits corresponen?

**Interacció:** selector d’amplada; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** 0..65535, 16 bits; 16⁴ patrons.

**Error i feedback específic:** Usar 16² com als apunts: diferencia quatre dígits de dos.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T02-E03 — extensió de rang

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** IC-T02-C01, IC-T02-C02, IC-T02-C03.

**Enunciat:** Estén 1011 unsigned de 4 a 8 bits.

**Interacció:** extensió de rang; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** 00001011, continua valent 11.

**Error i feedback específic:** Replicar el signe en unsigned: reserva extensió de signe per Ca2.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament IC-T02-P01 (30–45 min, proposta pròpia):** Una entrada és unsigned de 8 bits amb valor B7 hexadecimal. Dona decimal, binari, màxim i extensió a 12 bits; comprova el valor resultant.

**Solució i criteris:** 183,10110111,255; extensió 000010110111, mateix valor. Cal separar amplada, base i valor.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Conversor amb pesos activables, validació de dígits i rang; no acceptar truncament silenciós. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## IC-T03 — Circuits lògics combinacionals

**Prerequisits:** IC-T02. **Fonts:** IC-F01, IC-F02, IC-F03, IC-F04. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de circuits lògics combinacionals, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### IC-T03-C01 — Portes i funcions

NOT, AND, OR, XOR, taula de veritat i expressions; circuit combinacional sense memòria ni cicles combinacionals.

**Lliçó IC-T03-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T03-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Portes i funcions», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T03-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T03-C02 — Síntesi i blocs

Suma de minterms, decoder+OR, multiplexor i ROM de 2ⁿ paraules×m bits. Boole i simplificació; Karnaugh consta tant als objectius antics com a la fitxa pública consultada.

**Lliçó IC-T03-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T03-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Síntesi i blocs», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T03-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T03-C03 — Retards i camí crític

Propagació, cronograma i glitches; llargada temporal màxima, no nombre màxim de portes.

**Lliçó IC-T03-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T03-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Retards i camí crític», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T03-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### IC-T03-E01 — taula de veritat editable

**Nivell:** C — comprensió (5–10 min). **Conceptes:** IC-T03-C01, IC-T03-C02, IC-T03-C03.

**Enunciat:** F(A,B)=A XOR B. Omple 00,01,10,11 i dona minterms amb ordre A més significatiu.

**Interacció:** taula de veritat editable; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** 0,1,1,0; ¬A·B+A·¬B, m1+m2.

**Error i feedback específic:** Confondre XOR amb OR: usa el cas 11 com a contraexemple.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T03-E02 — programador de ROM

**Nivell:** A — aplicació (10–20 min). **Conceptes:** IC-T03-C01, IC-T03-C02, IC-T03-C03.

**Enunciat:** Implementa dues sortides a partir de tres entrades. Quina ROM directa mínima cal?

**Interacció:** programador de ROM; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** 8 paraules de 2 bits, 16 bits de dades; contingut per fila segons les dues funcions.

**Error i feedback específic:** Confondre adreces i dades: visualitza 3 fils d’adreça i 2 de sortida.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T03-E03 — cronograma i retard

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** IC-T03-C01, IC-T03-C02, IC-T03-C03.

**Enunciat:** Camí entrada→NOT(1 ns)→AND(2 ns)→OR(3 ns); altre camí entrada→OR(3 ns). Retard crític?

**Interacció:** cronograma i retard; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** 6 ns al primer camí en aquest model; sumar només els elements del mateix camí.

**Error i feedback específic:** Sumar totes les portes del circuit: destaca camins separats.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament IC-T03-P01 (30–45 min, proposta pròpia):** Dissenya dues sortides amb dues entrades: XOR i AND. Proposa portes i ROM, contingut per 00/01/10/11 i retard amb XOR=3 ns,AND=2 ns.

**Solució i criteris:** Files de sortida (XOR,AND): 00,10,10,01; ROM 4×2. En implementació directa retard màxim3 ns; retard ROM no es pot comparar sense dada.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Taula compartida entre portes i ROM, editor d’equivalència exhaustiu per totes quatre entrades. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## IC-T04 — Blocs aritmètics per a naturals

**Prerequisits:** IC-T02, IC-T03. **Fonts:** IC-F01, IC-F02, IC-F03, IC-F04. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de blocs aritmètics per a naturals, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### IC-T04-C01 — HA, FA, INC, ADD i SUB

Suma i carry, resta i borrow amb amplada fixada; composició de cel·les d’un bit.

**Lliçó IC-T04-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T04-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «HA, FA, INC, ADD i SUB», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T04-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T04-C02 — Desplaçaments i operacions bit a bit

SL, SRL, multiplicació/divisió per potències de 2 amb truncament i risc de pèrdua de bits.

**Lliçó IC-T04-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T04-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Desplaçaments i operacions bit a bit», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T04-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T04-C03 — Comparadors i disseny per blocs

Z, EQ, LTU, LEU, multiplexors de busos i combinació per calcular expressions.

**Lliçó IC-T04-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T04-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Comparadors i disseny per blocs», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T04-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### IC-T04-E01 — full adder interactiu

**Nivell:** C — comprensió (5–10 min). **Conceptes:** IC-T04-C01, IC-T04-C02, IC-T04-C03.

**Enunciat:** FA amb a=1,b=1,cin=1. Dona s i cout.

**Interacció:** full adder interactiu; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** s=1,cout=1: valor total 3=11₂.

**Error i feedback específic:** Retornar només el bit de suma: diferencia dues sortides.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T04-E02 — aritmètica d’amplada fixa

**Nivell:** A — aplicació (10–20 min). **Conceptes:** IC-T04-C01, IC-T04-C02, IC-T04-C03.

**Enunciat:** Unsigned 4 bits: 1111+0001. Dona resultat i carry.

**Interacció:** aritmètica d’amplada fixa; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** 0000, carry=1; 16 no és representable en quatre bits.

**Error i feedback específic:** Ignorar bits descartats: mostra valor matemàtic i patró guardat.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T04-E03 — desplaçador editable

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** IC-T04-C01, IC-T04-C02, IC-T04-C03.

**Enunciat:** Unsigned 4 bits 1011: SRL1 i SL1.

**Interacció:** desplaçador editable; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** SRL1=0101 (5); SL1=0110 (6), es perd el bit alt i no es conserva 22.

**Error i feedback específic:** Prometre multiplicació exacta sense representabilitat: comprova rang.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament IC-T04-P01 (30–45 min, proposta pròpia):** Construeix sumador unsigned de 4 bits amb carry i detector de zero del resultat. Calcula 5+11 i 3+4; indica valor matemàtic versus patró.

**Solució i criteris:** 5+11=16: resultat0000,carry1,Z1. 3+4=7: resultat0111,carry0,Z0. Z del resultat no prova que la suma matemàtica sigui zero.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Sumador ripple amb carry per etapa; mostrar retard de camí i amplades. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## IC-T05 — Enters, complement a dos i aritmètica

**Prerequisits:** IC-T04. **Fonts:** IC-F01, IC-F02, IC-F03, IC-F04. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de enters, complement a dos i aritmètica, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### IC-T05-C01 — Signe i magnitud vs Ca2

Zero duplicat en signe/magnitud; Ca2 té rang −2^(n−1)..2^(n−1)−1 i pes negatiu del bit alt.

**Lliçó IC-T05-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T05-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Signe i magnitud vs Ca2», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T05-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T05-C02 — Extensió, negació i overflow

Replicar bit de signe, negar invertint i sumant 1; mínim negatiu no té oposat representable; carry i overflow són diferents.

**Lliçó IC-T05-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T05-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Extensió, negació i overflow», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T05-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T05-C03 — Comparació i shift aritmètic

LT/LE signats i SRA; shift negatiu no és sempre divisió truncada cap a zero.

**Lliçó IC-T05-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T05-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Comparació i shift aritmètic», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T05-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### IC-T05-E01 — interpretador signed/unsigned

**Nivell:** C — comprensió (5–10 min). **Conceptes:** IC-T05-C01, IC-T05-C02, IC-T05-C03.

**Enunciat:** Interpreta 1110 de 4 bits en unsigned i Ca2, i estén Ca2 a 8 bits.

**Interacció:** interpretador signed/unsigned; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** 14,−2; 11111110.

**Error i feedback específic:** Afegir zeros al negatiu: compara els valors abans/després.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T05-E02 — detector d’overflow

**Nivell:** A — aplicació (10–20 min). **Conceptes:** IC-T05-C01, IC-T05-C02, IC-T05-C03.

**Enunciat:** Ca2 de 4 bits: 0111+0001. Resultat, valor esperat i overflow?

**Interacció:** detector d’overflow; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** 1000=−8; suma matemàtica 8; overflow perquè dos positius donen patró negatiu.

**Error i feedback específic:** Usar carry com a overflow: contrasta amb una suma unsigned.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T05-E03 — shift i arrodoniment

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** IC-T05-C01, IC-T05-C02, IC-T05-C03.

**Enunciat:** Ca2 4 bits: SRA1 de 1101 (−3). És igual a dividir −3 entre 2 truncant cap a zero?

**Interacció:** shift i arrodoniment; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** 1110=−2; no, truncar cap a zero dona −1.

**Error i feedback específic:** Anomenar tota divisió entera equivalent al shift: explicita arrodoniment.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament IC-T05-P01 (30–45 min, proposta pròpia):** Interpreta 1000 i 0111 com Ca2 de 4 bits, intenta negar el primer i suma el segon amb 1. Explica dos casos d’overflow sense usar carry com a substitut.

**Solució i criteris:** 1000=−8,0111=7; negació de −8 donaria 8 no representable i manté patró1000; 7+1 dona1000 amb overflow.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Paraules amb doble interpretació signed/unsigned i eix de rang; feedback sobre mínim negatiu. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## IC-T06 — Circuits lògics seqüencials

**Prerequisits:** IC-T03, IC-T05. **Fonts:** IC-F01, IC-F02, IC-F03, IC-F04. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de circuits lògics seqüencials, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### IC-T06-C01 — Estat, rellotge i registres

Biestable D per flanc, REG, inicialització i reset; diferencia canvi d’entrada de captura al flanc.

**Lliçó IC-T06-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T06-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Estat, rellotge i registres», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T06-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T06-C02 — Moore i Mealy

Sortida de Moore depèn d’estat; Mealy d’estat i entrada. Graf, taula de transició, codificació i síntesi.

**Lliçó IC-T06-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T06-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Moore i Mealy», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T06-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T06-C03 — Cronogrames i període

Valor abans/després del flanc; cronograma simplificat versus retard real. Període limitat pels camins registre→lògica→registre amb paràmetres donats.

**Lliçó IC-T06-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T06-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Cronogrames i període», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T06-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### IC-T06-E01 — cronograma de registre

**Nivell:** C — comprensió (5–10 min). **Conceptes:** IC-T06-C01, IC-T06-C02, IC-T06-C03.

**Enunciat:** Registre inicial 0, flancs en t=2 i 4; D val 1 en [1,3) i 0 després. Dona Q després dels flancs.

**Interacció:** cronograma de registre; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Q=1 després de t=2 i Q=0 després de t=4; canviar D a t=3 no captura immediatament.

**Error i feedback específic:** Fer Q seguir D contínuament: diferencia registre i cable.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T06-E02 — màquina d’estats editable

**Nivell:** A — aplicació (10–20 min). **Conceptes:** IC-T06-C01, IC-T06-C02, IC-T06-C03.

**Enunciat:** Moore de paritat: estat E sortida 0, estat O sortida 1; entrada 1 alterna, 0 conserva. Des d’E, processa 1,0,1.

**Interacció:** màquina d’estats editable; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Estats després de cada captura O,O,E; sortides 1,1,0.

**Error i feedback específic:** Desplaçar sortides un cicle: fixa convenció inicial i després del flanc.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T06-E03 — calculador de període

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** IC-T06-C01, IC-T06-C02, IC-T06-C03.

**Enunciat:** tCQ=1 ns, lògica crítica=6 ns, setup=1 ns, skew=0. Quin període mínim?

**Interacció:** calculador de període; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** 8 ns; freqüència màxima ideal 125 MHz en aquest model.

**Error i feedback específic:** Usar només retard combinacional: mostra captura i estabilització.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament IC-T06-P01 (30–45 min, proposta pròpia):** Dissenya detector Moore que activa sortida quan el darrer parell d’entrades capturades és 11. Proposa estats inicial, últim 1 i acabat en 11, i traça 1,1,0,1,1.

**Solució i criteris:** Estats S0,S1,S2 amb sortides0,0,1; sobre0 tots a S0; sobre1 S0→S1,S1→S2,S2→S2. Després dels flancs sortides0,1,0,0,1.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Editor graf↔taula amb cronograma, estat inicial explícit i comparació amb variant Mealy. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## IC-T07 — Processadors de propòsit específic

**Prerequisits:** IC-T04, IC-T06. **Fonts:** IC-F01, IC-F02, IC-F03, IC-F04. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de processadors de propòsit específic, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### IC-T07-C01 — Camí de dades

Registres amb load, blocs aritmètics, multiplexors i amplada dels busos.

**Lliçó IC-T07-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T07-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Camí de dades», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T07-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T07-C02 — Unitat de control

Estats, condicions i senyals per implementar una descripció funcional; assignacions simultànies llegeixen estat anterior.

**Lliçó IC-T07-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T07-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Unitat de control», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T07-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T07-C03 — Anàlisi i disseny

Tracejar estat i dades, completar esquema/graf i calcular camí crític amb elements donats.

**Lliçó IC-T07-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T07-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Anàlisi i disseny», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T07-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### IC-T07-E01 — registre amb load

**Nivell:** C — comprensió (5–10 min). **Conceptes:** IC-T07-C01, IC-T07-C02, IC-T07-C03.

**Enunciat:** Registre Q=3: primer cicle D=5,load=0; segon D=7,load=1. Dona Q.

**Interacció:** registre amb load; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** 3 després del primer,7 després del segon.

**Error i feedback específic:** Capturar amb load=0: mostra habilitació.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T07-E02 — programació de control

**Nivell:** A — aplicació (10–20 min). **Conceptes:** IC-T07-C01, IC-T07-C02, IC-T07-C03.

**Enunciat:** PPE calcula suma de naturals 1..3 amb i inicial 1,s inicial 0. Estat ADD actualitza s←s+i,i←i+1; test següent comprova i≤3. Dona traça.

**Interacció:** programació de control; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Després d’ADD: (i,s)=(2,1),(3,3),(4,6); el test final surt.

**Error i feedback específic:** Usar i ja incrementat a la mateixa suma: totes dues assignacions usen estat anterior.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T07-E03 — comprovació de graf

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** IC-T07-C01, IC-T07-C02, IC-T07-C03.

**Enunciat:** Un estat espera start i un altre carrega dades. Per què no s’ha de carregar mentre start=0?

**Interacció:** comprovació de graf; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** La fase d’espera conserva dades; load només s’activa a l’estat/condició especificats.

**Error i feedback específic:** Càrrega incondicional: valida espera durant diversos cicles.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament IC-T07-P01 (30–45 min, proposta pròpia):** Dissenya PPE que carrega X quan start=1 i decrementa fins a zero. Especifica registres, SUB/INC adequat, test Z, load i estats; traça X=2 i X=0.

**Solució i criteris:** Espera→càrrega→test→decrement→test; X=2 passa2,1,0; X=0 acaba sense decrementar. No provar un valor nou al mateix instant com si fos estat anterior.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Camí de dades sincronitzat amb graf de control; destacar senyals per estat. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## IC-T08 — Unitat de procés general

**Prerequisits:** IC-T07. **Fonts:** IC-F01, IC-F02, IC-F03, IC-F04. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de unitat de procés general, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### IC-T08-C01 — AL, CMP i ALUupg

Selecció d’operació, zero i comparació; la taula F/OP s’ha d’importar de la versió docent, no inventar-la.

**Lliçó IC-T08-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T08-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «AL, CMP i ALUupg», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T08-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T08-C02 — Banc de registres

Vuit registres segons objectius aportats, dos ports de lectura i un d’escriptura; adreces, dada i habilitació.

**Lliçó IC-T08-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T08-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Banc de registres», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T08-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T08-C03 — Paraula de control

Mnemonics de microoperacions, camps, don’t-care i hex; una sola escriptura per cicle en el model aportat.

**Lliçó IC-T08-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T08-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Paraula de control», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T08-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### IC-T08-E01 — execució de microoperació

**Nivell:** C — comprensió (5–10 min). **Conceptes:** IC-T08-C01, IC-T08-C02, IC-T08-C03.

**Enunciat:** R1=4,R2=6; executa R3←R1+R2, amb enable d’escriptura. Dona canvis.

**Interacció:** execució de microoperació; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** R3=10, R1/R2 no canvien; lectures dels dos registres i escriptura a R3.

**Error i feedback específic:** Modificar registres font: separa lectures de destinació.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T08-E02 — conflicte de recursos

**Nivell:** A — aplicació (10–20 min). **Conceptes:** IC-T08-C01, IC-T08-C02, IC-T08-C03.

**Enunciat:** Es poden fer R1←R2+R3 i R4←R5+R6 alhora en UPG amb una ALU i un port d’escriptura?

**Interacció:** conflicte de recursos; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** No en aquest model; calen dues operacions/cicles o canviar els recursos.

**Error i feedback específic:** Pensar que registres diferents eliminen conflicte: identifica ALU i port.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T08-E03 — paraula de control simbòlica

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** IC-T08-C01, IC-T08-C02, IC-T08-C03.

**Enunciat:** Per R3←R1+R2 tria lectura A,B, destí, funció i write-enable. No es dona codificació binària.

**Interacció:** paraula de control simbòlica; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** A=1,B=2,destí=3,funció=ADD,write=1; no es pot donar hexadecimal sense taula de camps.

**Error i feedback específic:** Inventar codis: el corrector només compara camps simbòlics fins a disposar de la taula.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament IC-T08-P01 (30–45 min, proposta pròpia):** En UPG amb una ALU i un port d’escriptura, intercanvia R1=4,R2=9 usant R0 temporal en tres microoperacions. Dona la traça.

**Solució i criteris:** R0←R1, R1←R2, R2←R0; resultats (R0,R1,R2)=(4,4,9),(4,9,9),(4,9,4). No pressuposa registre zero cablejat: R0 és temporal escrivible en aquest model.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Banc de registres amb paraules de control simbòliques; codificació real pendent de taula. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## IC-T09 — Entrada/sortida i handshaking

**Prerequisits:** IC-T08. **Fonts:** IC-F01, IC-F02, IC-F03, IC-F04. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de entrada/sortida i handshaking, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### IC-T09-C01 — Ports d’entrada i sortida

Lectura de dades, captura, escriptura i senyals de disponibilitat; IOsim i IOKeyPrint segons documentació docent.

**Lliçó IC-T09-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T09-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Ports d’entrada i sortida», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T09-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T09-C02 — Handshake de quatre fases

Emissor posa dades i req, receptor reconeix amb ack, emissor baixa req, receptor baixa ack; dades estables durant la transferència segons contracte.

**Lliçó IC-T09-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T09-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Handshake de quatre fases», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T09-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T09-C03 — Control amb espera

Graf amb bucles d’espera; una dada es consumeix una vegada, no en cada cicle amb senyal activa.

**Lliçó IC-T09-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T09-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Control amb espera», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T09-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### IC-T09-E01 — ordenador de protocol

**Nivell:** C — comprensió (5–10 min). **Conceptes:** IC-T09-C01, IC-T09-C02, IC-T09-C03.

**Enunciat:** Ordena req↑, ack↑, req↓, ack↓ en handshake de quatre fases que parteix de req=ack=0.

**Interacció:** ordenador de protocol; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** req↑ → ack↑ → req↓ → ack↓; dades vàlides abans de la captura acordada.

**Error i feedback específic:** Baixar req abans de l’ack: descriu pèrdua de la petició.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T09-E02 — cronograma d’espera

**Nivell:** A — aplicació (10–20 min). **Conceptes:** IC-T09-C01, IC-T09-C02, IC-T09-C03.

**Enunciat:** El receptor respon tres cicles després de req. Què ha de fer l’emissor amb dades i req durant l’espera?

**Interacció:** cronograma d’espera; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Mantenir dades estables i req activa fins a ack segons el protocol donat.

**Error i feedback específic:** Canviar dada mentre espera: detecta transferència amb valor ambigu.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T09-E03 — consum únic

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** IC-T09-C01, IC-T09-C02, IC-T09-C03.

**Enunciat:** ready roman 1 quatre cicles per al mateix element. Cal sumar l’element quatre vegades?

**Interacció:** consum únic; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** No; el control consumeix una vegada i espera la fase següent del protocol.

**Error i feedback específic:** Confondre nivell alt amb quatre esdeveniments: representa l’estat de transacció.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament IC-T09-P01 (30–45 min, proposta pròpia):** Dissenya receptor amb handshake de quatre fases que acumula cada dada una sola vegada. Traça una petició que es manté alta quatre cicles.

**Solució i criteris:** Captura/acumula una vegada, puja ack i espera req baixa; després baixa ack i queda disponible. No consumir cada cicle amb req alta.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Cronograma req/ack/data i estat; pausa, pas a pas i introducció d’espera variable. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## IC-T10 — Unitat de control general i inici de SISA

**Prerequisits:** IC-T08, IC-T09. **Fonts:** IC-F01, IC-F02, IC-F03, IC-F04. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de unitat de control general i inici de sisa, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### IC-T10-C01 — Programa i seqüenciació

PC, instruccions en memòria, avanç i salts; contrast amb unitat específica cablejada.

**Lliçó IC-T10-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T10-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Programa i seqüenciació», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T10-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T10-C02 — Formats i semàntica

Opcode, registres i immediats; assemblar/desassemblar amb taula SISA validada. No usar opcodes de MIPS/RISC-V com a substitut.

**Lliçó IC-T10-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T10-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Formats i semàntica», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T10-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T10-C03 — Lògica de control

Decodificador/ROM, paraula de control per instrucció i bits irrellevants; MOVHI i ALU segons objectius aportats.

**Lliçó IC-T10-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T10-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Lògica de control», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T10-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### IC-T10-E01 — descodificador de camps

**Nivell:** C — comprensió (5–10 min). **Conceptes:** IC-T10-C01, IC-T10-C02, IC-T10-C03.

**Enunciat:** Format didàctic de 8 bits: op[7:6], dest[5:3], src[2:0]. Descodifica 10 011 101. No és SISA real.

**Interacció:** descodificador de camps; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** op=2,dest=3,src=5; exemple de lectura de camps, no d’assemblatge SISA.

**Error i feedback específic:** Confondre format didàctic i ISA docent: etiqueta visible a tota l’activitat.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T10-E02 — simulador de semàntica

**Nivell:** A — aplicació (10–20 min). **Conceptes:** IC-T10-C01, IC-T10-C02, IC-T10-C03.

**Enunciat:** Microsemàntica donada: R2←R1+3, R1=5. Dona R2 i registres no afectats.

**Interacció:** simulador de semàntica; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** R2=8, altres es conserven segons la semàntica donada; bytes SISA pendents de taula.

**Error i feedback específic:** Suposar efectes addicionals: només aplicar els especificats.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T10-E03 — control de senyals

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** IC-T10-C01, IC-T10-C02, IC-T10-C03.

**Enunciat:** Una instrucció només compara i no desa resultat. Què val write-enable del banc?

**Interacció:** control de senyals; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** 0; camps de destí poden ser irrellevants si cap altre efecte els usa.

**Error i feedback específic:** Posar x en qualsevol camp: x només quan canviar-lo no altera comportament.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament IC-T10-P01 (30–45 min, proposta pròpia):** Mostra com un programa emmagatzemat substitueix una UCE concreta: cada instrucció selecciona microoperació i seqüenciació. Especifica què falta per codificar un ADD SISA real.

**Solució i criteris:** Calen taula opcode, camps, semàntica, amplades, control i regla PC. Es pot traçar microoperació simbòlica, però no inventar bytes ni opcodes.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Descodificador de camps amb dues pestanyes: model didàctic i SISA real només quan la font estigui disponible. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## IC-T11 — Memòria i instruccions de càrrega/emmagatzematge

**Prerequisits:** IC-T10. **Fonts:** IC-F01, IC-F02, IC-F03, IC-F04. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de memòria i instruccions de càrrega/emmagatzematge, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### IC-T11-C01 — RAM i adreçament

Adreça, dada, lectura/escriptura, byte/paraula i capacitat; l’objectiu aportat descriu un subsistema de 64 KiB.

**Lliçó IC-T11-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T11-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «RAM i adreçament», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T11-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T11-C02 — LD, ST, LDB i STB

Semàntica de càrrega i emmagatzematge, mida, extensió i alineament segons ISA; confirmar endianness abans de corregir bytes.

**Lliçó IC-T11-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T11-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «LD, ST, LDB i STB», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T11-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T11-C03 — Control i programes

Traça registres/memòria, senyals de control i bucles amb dades; distingir valor i adreça.

**Lliçó IC-T11-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T11-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Control i programes», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T11-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### IC-T11-E01 — dimensionador de RAM

**Nivell:** C — comprensió (5–10 min). **Conceptes:** IC-T11-C01, IC-T11-C02, IC-T11-C03.

**Enunciat:** Memòria de 64 KiB adreçada per bytes. Quants bits d’adreça i quin interval?

**Interacció:** dimensionador de RAM; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** 16 bits; 0..65535, un byte per adreça.

**Error i feedback específic:** Dir 64 Kbits: separa bits i bytes.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T11-E02 — traça de càrrega i store

**Nivell:** A — aplicació (10–20 min). **Conceptes:** IC-T11-C01, IC-T11-C02, IC-T11-C03.

**Enunciat:** Model explícit: load copia M[a] a registre i store copia registre a M[a], unitat una paraula. M[10]=7; R1←M[10], M[11]←R1.

**Interacció:** traça de càrrega i store; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** R1=7,M[11]=7,M[10] es conserva; és semàntica abstracta, no codificació SISA.

**Error i feedback específic:** Modificar la font en llegir: mostra còpia, no trasllat.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T11-E03 — endianness declarat

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** IC-T11-C01, IC-T11-C02, IC-T11-C03.

**Enunciat:** Una paraula de 16 bits 0x1234 s’emmagatzema a adreça 100 en un model little-endian. Dona bytes 100 i 101.

**Interacció:** endianness declarat; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** 0x34 i 0x12; no traslladar aquesta resposta a SISA sense confirmar la seva convenció.

**Error i feedback específic:** Inferir convenció universal: el model s’ha de mostrar a l’enunciat.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament IC-T11-P01 (30–45 min, proposta pròpia):** Model byte-addressed little-endian declarat: M[100]=34h,M[101]=12h. Carrega una paraula i desa-la a102. Defineix controls i bytes finals.

**Solució i criteris:** Valor1234h, bytes102=34h,103=12h; lectura no altera100/101. El model és didàctic, no prova endianness SISA.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Memòria en taula amb diferenciació d’adreça/dada, bytes/paraules i controls read/write. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## IC-T12 — SISC Harvard unicicle i multicicle

**Prerequisits:** IC-T11. **Fonts:** IC-F01, IC-F02, IC-F03, IC-F04. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de sisc harvard unicicle i multicicle, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### IC-T12-C01 — Harvard unicicle

Memòries separades, camí de dades, control i totes les instruccions completes en un cicle del model.

**Lliçó IC-T12-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T12-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Harvard unicicle», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T12-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T12-C02 — Harvard multicicle

Recursos, registres temporals, fases i control seqüencial; els objectius antics indiquen instruccions de 3 o 4 cicles.

**Lliçó IC-T12-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T12-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Harvard multicicle», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T12-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T12-C03 — Rendiment

Temps=sumatori de cicles×període; camí crític i freqüència. CPI petit no garanteix execució més ràpida.

**Lliçó IC-T12-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T12-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Rendiment», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T12-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### IC-T12-E01 — comparador de rendiment

**Nivell:** C — comprensió (5–10 min). **Conceptes:** IC-T12-C01, IC-T12-C02, IC-T12-C03.

**Enunciat:** Programa de 10 instruccions: unicicle 8 ns/cicle; multicicle 2 ns/cicle, 6 instruccions de 3 cicles i 4 de 4. Quin triga menys?

**Interacció:** comparador de rendiment; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Unicicle 80 ns; multicicle (18+16)×2=68 ns. Speedup 80/68≈1,176.

**Error i feedback específic:** Comparar només CPI: integra període i nombre de cicles.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T12-E02 — mapa de recursos

**Nivell:** A — aplicació (10–20 min). **Conceptes:** IC-T12-C01, IC-T12-C02, IC-T12-C03.

**Enunciat:** Per què Harvard pot llegir instrucció i accedir a dada al mateix cicle?

**Interacció:** mapa de recursos; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Hi ha memòries/ports separats segons model; no competeixen pel mateix port únic.

**Error i feedback específic:** Generalitzar a qualsevol memòria: dibuixa recursos exactes.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T12-E03 — fases amb estat

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** IC-T12-C01, IC-T12-C02, IC-T12-C03.

**Enunciat:** Una instrucció multicicle ha fet fetch però encara no writeback. El registre destí ja ha de contenir el resultat final?

**Interacció:** fases amb estat; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** No, només quan el model activa l’escriptura; temporals retenen resultats intermedis.

**Error i feedback específic:** Actualitzar destí abans de la fase prevista: mostra enables per cicle.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament IC-T12-P01 (30–45 min, proposta pròpia):** Compara un programa amb 50 instruccions A de3 cicles i 50 B de4: unicicle10 ns, multicicle2 ns. Calcula temps, CPI i speedup, i explica quan canviaria el resultat.

**Solució i criteris:** Unicicle1000 ns,CPI1; multicicle700 ns,CPI3,5; speedup10/7≈1,429. Depèn de barreja d’instruccions i període determinat pel camí crític.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Calculador de rendiment amb gràfic per barreja, valors i hipòtesis visibles; no confondre GHz amb velocitat global. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## IC-T13 — SISC von Neumann

**Prerequisits:** IC-T12. **Fonts:** IC-F01, IC-F02, IC-F03, IC-F04. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de sisc von neumann, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### IC-T13-C01 — Memòria compartida

Codi i dades en la mateixa memòria; conflicte de recursos segons nombre de ports.

**Lliçó IC-T13-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T13-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Memòria compartida», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T13-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T13-C02 — Unitat de control i fases

Fetch, registre d’instrucció, descodificació, execució i accessos; ROM de pròxim estat i ROM de controls segons objectius.

**Lliçó IC-T13-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T13-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Unitat de control i fases», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T13-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T13-C03 — Modificacions i cronogrames

Traça de buses, PC i memòria; introduir nova instrucció afecta dades i control, no només un opcode.

**Lliçó IC-T13-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T13-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Modificacions i cronogrames», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T13-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### IC-T13-E01 — planificador de recursos

**Nivell:** C — comprensió (5–10 min). **Conceptes:** IC-T13-C01, IC-T13-C02, IC-T13-C03.

**Enunciat:** Memòria amb un únic port; una fase vol llegir instrucció i escriure dada alhora. És vàlida?

**Interacció:** planificador de recursos; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** No; cal separar accessos o afegir recursos.

**Error i feedback específic:** Confondre memòria compartida amb ports il·limitats: explicita el port únic.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T13-E02 — registre d’instrucció

**Nivell:** A — aplicació (10–20 min). **Conceptes:** IC-T13-C01, IC-T13-C02, IC-T13-C03.

**Enunciat:** Després del fetch, la memòria s’usa per una dada. Per què cal retenir la instrucció en IR?

**Interacció:** registre d’instrucció; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Perquè la seva codificació continuï disponible mentre el port retorna dades diferents.

**Error i feedback específic:** Fer dependre l’opcode del bus de memòria variable: visualitza l’IR.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T13-E03 — extensió d’arquitectura

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** IC-T13-C01, IC-T13-C02, IC-T13-C03.

**Enunciat:** Proposes una instrucció que escriu dos registres alhora en un banc d’un port. És suficient afegir una fila a la ROM?

**Interacció:** extensió d’arquitectura; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** No; calen més cicles o canvi del banc/camí de dades, a més del control.

**Error i feedback específic:** Modificar només opcode: comprova recursos i efectes simultanis.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament IC-T13-P01 (30–45 min, proposta pròpia):** Converteix un camí Harvard amb lectura de codi/dada simultània en model von Neumann d’un sol port. Especifica IR, fases i controls que eviten conflicte.

**Solució i criteris:** Separar fetch i accés de dades, retenir instrucció a IR i dades necessàries en temporals; graf de control activa una sola operació de memòria per cicle. Quantitat exacta de fases segons esquema, no universal.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Animació de bus únic i ús del port per cicle, amb verificador de conflictes. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## IC-T14 — Llenguatge màquina i assemblador SISA

**Prerequisits:** IC-T10, IC-T11, IC-T13. **Fonts:** IC-F01, IC-F02, IC-F03, IC-F04. Correspondència concreta a FONTS.md. **Dedicació orientativa:** 60–100 min de teoria i 60–120 min de pràctica, a ajustar amb una prova pilot.

**Resultat observable:** explicar els conceptes de llenguatge màquina i assemblador sisa, resoldre les activitats següents i justificar les condicions en què les solucions són vàlides.

### Conceptes i lliçons

#### IC-T14-C01 — Etiquetes i directives

Separar .data/.text, símbols, adreces, hi/lo i ocupació en memòria; directives no són necessàriament instruccions executables.

**Lliçó IC-T14-L01:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T14-E01` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Etiquetes i directives», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T14-E01`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T14-C02 — Control de flux i JALR

Condicions, salts, bucles i retorn segons semàntica SISA; desplaçaments, PC i alineament han d’estar especificats.

**Lliçó IC-T14-L02:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T14-E02` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Control de flux i JALR», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T14-E02`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

#### IC-T14-C03 — Assemblatge i verificació

Codificar/desassemblar amb taula oficial, traçar programes petits i memòria final; límit pedagògic antic de fins a 15 instruccions incloent directives.

**Lliçó IC-T14-L03:** definició i notació → motivació → exemple treballat → límits/contraexemple → resum. Desenvolupar el cas d’`IC-T14-E03` com a exemple després que l’estudiant l’hagi intentat; crear una variant diferent per evitar memoritzar-lo.

**Vídeo proposat (5–8 min):** plantejar el problema de «Assemblatge i verificació», mostrar una traça o construcció, justificar el pas clau i tancar amb la condició que sol oblidar-se. **Text/PDF:** mateixa notació i numeració del concepte, exemple amb passos i requadre de condicions.

**Activitat de comprovació:** `IC-T14-E03`. Quan l’activitat integra altres conceptes, tots han de constar a les metadades. Una pregunta no acredita tot el concepte.

### Exercicis interactius especificats

#### IC-T14-E01 — taula de símbols

**Nivell:** C — comprensió (5–10 min). **Conceptes:** IC-T14-C01, IC-T14-C02, IC-T14-C03.

**Enunciat:** Model didàctic: .data comença a 100; cada word ocupa 2 bytes, x i y tenen una word cadascun. Adreces?

**Interacció:** taula de símbols; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** x=100,y=102; no confondre valor inicial amb adreça ni aplicar directives sense mida donada.

**Error i feedback específic:** Incrementar una adreça per paraula en memòria byte-addressed: explicita unitat.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T14-E02 — simulador de bucle abstracte

**Nivell:** A — aplicació (10–20 min). **Conceptes:** IC-T14-C01, IC-T14-C02, IC-T14-C03.

**Enunciat:** s=0,i=1; mentre i≤3 executa s←s+i;i←i+1. Dona s,i al final i quines proves han d’acompanyar traducció SISA.

**Interacció:** simulador de bucle abstracte; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** s=6,i=4; provar límit 0,1,3 i comprovar salts/actualitzacions amb semàntica real.

**Error i feedback específic:** Salt amb condició invertida: compara traça pseudocodi i assemblador.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.
#### IC-T14-E03 — assemblador pendent de font

**Nivell:** T — transferència/diagnòstic (15–30 min). **Conceptes:** IC-T14-C01, IC-T14-C02, IC-T14-C03.

**Enunciat:** Especifica proves per assemblar/desassemblar una instrucció SISA amb immediat negatiu, sense inventar-ne els bytes.

**Interacció:** assemblador pendent de font; entrada estructurada dels valors i passos quan pertoqui, amb explicació breu obligatòria per a les justificacions. El corrector valida el resultat estructurat; la justificació oberta s’avalua amb rúbrica i solució comentada, no per coincidència de paraules.

**Solució de referència:** Cal taula d’opcode/camps, amplada i signe d’immediat, ordre de bytes i política d’errors; roundtrip i extrems representables.

**Error i feedback específic:** Inventar una codificació plausible: bloqueja aquest corrector fins a obtenir taula validada.

**Pistes a redactar:** condició indicada al feedback → primer pas → desenvolupament parcial, segons el contracte comú.

**Variants i proves:** un cas mínim, un d’ordinari, un de límit i un contraexemple de l’error anterior; conservar les hipòtesis. Equivalència i generació segons el contracte comú.

**Finalització:** resultat correcte i justificació suficient; intents, pistes, versions i repàs segons el contracte comú.

### Integració, errors i criteri de publicació

**Problema de tancament IC-T14-P01 (30–45 min, proposta pròpia):** Planifica traducció del sumatori 1..n amb n guardat en memòria a un programa SISA. Dona proves, taula de símbols i contracte abans de codificar.

**Solució i criteris:** Pre n≥0 i sense desbordament; post suma=n(n+1)/2; provar0,1,3 i límit del tipus. Cal ISA/directives i punts d’entrada de la versió. No donar binari ni sintaxi concreta inventats.

**Rúbrica integradora:** model i hipòtesis (2 punts), procediment/construcció (3), resultat i traça (3), justificació i cas límit (2). La puntuació és pròpia d’AulariBIT i no reprodueix pesos oficials.

**Laboratori/visualització del tema:** Editor assemblador amb traces i memòria final; començar amb pseudocodi contrastat, activar assemblador real després de validar font. El laboratori és una peça planificada, no implementada; inclou taula/text equivalents i controls de teclat.

**Materials del tema:** índex amb objectius i prerequisits; tres lliçons; tres vídeos; secció del PDF; activitats C/A/T; resolucions pas a pas; esquema de repàs; laboratori quan es justifica. Tots els exemples nous han de revisar-se matemàticament i amb les proves del corrector.

**Criteri de domini proposat:** resoldre dues variants noves d’aplicació sense pistes i explicar el contraexemple principal. És una regla pedagògica configurable, no una equivalència amb aprovar l’assignatura FIB. Si falla, tornar al concepte responsable, no repetir tot el tema.

## Esquemes de base per connectar els temes amb el processador

Esquemes funcionals propis, relacionats amb IC-T04, T06 i T07. Les amplades i la semàntica es declaren a cada cas; no són captures d’un simulador docent. Versions SVG: [sumador](visuals/esquemes/ic-base-s01.svg), [registre](visuals/esquemes/ic-base-s02.svg) i [PPE](visuals/esquemes/ic-base-s03.svg).

### IC-S01 — Full adder a partir de dos half adders

```mermaid
flowchart LR
  A[Bit A] --> X1[XOR]
  B[Bit B] --> X1
  A --> C1[AND]
  B --> C1
  X1 -->|suma parcial| X2[XOR]
  CI[Carry d'entrada] --> X2
  X1 --> C2[AND]
  CI --> C2
  X2 --> S[Bit de suma S]
  C1 --> O[OR]
  C2 --> O
  O --> CO[Carry de sortida]
```

**Equacions:** `S=A XOR B XOR Cin`; `Cout=(A AND B) OR ((A XOR B) AND Cin)`. Totes les connexions són d’un bit. El valor aritmètic compleix `A+B+Cin = S+2·Cout`. Exemple A=B=Cin=1: S=1,Cout=1; vinculat a IC-T04-E01. Repetir cel·les permet un sumador de n bits amb carry entre posicions; el camí del carry pot determinar el retard, però cal conèixer retards de portes per calcular-lo.

**Interacció a implementar:** tres commutadors d’entrada, valors de fils per pas combinacional, taula de veritat completa i mode de retards amb temps donats. El mode instantani no ha de fer creure que la propagació real és nul·la.

### IC-S02 — Registre amb habilitació de càrrega

```mermaid
flowchart LR
  D[Dada nova D] -->|entrada 1| MUX{Selector de n bits}
  Q[Sortida Q: estat actual] -->|entrada 0: conservar| MUX
  LD[Load] -. selecciona .-> MUX
  MUX --> REG[Registre de n bits: captura al flanc]
  CLK[Rellotge] -. flanc actiu .-> REG
  REG --> Q
```

**Semàntica:** al flanc, si load=1, Qnou=D; si load=0, Qnou=Qvell. La realimentació passa per un registre, no forma un cicle purament combinacional. D pot canviar entre flancs sense que Q canviï. Exemple de IC-T07-E01: Q inicial3, (D,load)=(5,0) deixa3; després (7,1) deixa7.

**Interacció a implementar:** establir D/load, avançar un flanc i contrastar cronograma amb registre. Diferenciar explícitament el valor abans i després del flanc; afegir reset només amb prioritat, polaritat i sincronisme especificats.

### IC-S03 — Unitat de control i unitat de procés d’un PPE

```mermaid
flowchart LR
  IN[Entrades X i Y] --> UP[Unitat de procés: registres, comparador i restes]
  UC[Unitat de control: espera, càrrega, prova i actualització] -->|load i selecció d'operació| UP
  UP -->|igualtat i ordre| UC
  UP --> OUT[Resultat]
  START[Start] --> UC
  CLK[Rellotge] -. captura .-> UP
  CLK -. canvi d'estat .-> UC
```

**Cas funcional:** calcular MCD per restes successives, amb precondició X>0,Y>0. Carregar operands; si X=Y, acabar; si X>Y, escriure X←X−Y; altrament escriure Y←Y−X; tornar a comprovar. Invariant MCD(X,Y) conservat; la suma X+Y decreix estrictament a cada resta amb operands positius. No usar aquest argument si s’admeten zeros sense ampliar l’algorisme.

**Traça pròpia:** entrades6,4 → registres6,4 → 2,4 → 2,2 → resultat2. Prova i actualització poden ocupar estats separats segons els recursos triats; el graf funcional no fixa cicles SISC. La unitat de control rep condicions i governa permisos; la unitat de procés conserva operands i calcula.

**Interacció a implementar:** triar X,Y, veure estat de control i valors de registres, completar senyals de càrrega i predir l’actualització. Validar positius, cas igual i divisibilitat. El simulador von Neumann de l’annex no implementa aquest PPE: comparteixen la idea de separar control i dades, però tenen models diferents.


## Fitxa pública consultada i esquemes d’arquitectura

S’ha recuperat la [fitxa d’IC de la FIB](https://www.fib.upc.edu/ca/graus/grau-en-enginyeria-informatica/pla-destudis/assignatures/IC) el **4 d’octubre de 2026**, amb resposta HTTP 200. Confirma representacions, síntesi combinacional —incloent Karnaugh—, seqüencials, PPE, UPG, control general, memòria/I/O, SISA i processadors unicicle/multicicle.

La fitxa pública presenta una organització diferent de la dels 14 temes del document de 2017/18. Els identificadors d’aquest document són els d’AulariBIT; mantenir-los estables evita perdre la correspondència amb els materials aportats.

| Contingut de la fitxa pública | Temes d’AulariBIT | Observació |
|---|---|---|
| Introducció i model de computador | T01 | Inclou von Neumann conceptual |
| Representació de naturals | T02 | Base, rang, extensió i conversió |
| Combinacionals | T03 | La síntesi mínima amb Karnaugh sí que consta a la fitxa consultada |
| Blocs aritmètics per a naturals | T04 | Operacions, comparadors i resultat no representable |
| Enters i blocs aritmètics | T05 | Ca2, rang, extensió i operacions |
| Seqüencials | T06 | Moore/Mealy, registres, síntesi i temps |
| PPE i entrada/sortida | T07,T09 | Control específic i handshake de quatre fases |
| UPG i control general | T08,T10 | Banc de registres, ALU i programa emmagatzemat |
| Memòria i entrada/sortida | T11,T09 | RAM, LD/ST i ports amb sincronització per enquesta |
| Llenguatge màquina/assemblador | T14 | SISA, semàntica i traces |
| Processador unicicle | Primera part de T12 | La fitxa especifica SISC Harvard |
| Processador multicicle | Segona part de T12 | La fitxa especifica SISC Harvard |
| SISC von Neumann detallat | T13 i annex visual | Desenvolupament explícit a la font històrica 2017/18; no donar per confirmat un bloc independent actual |

La fitxa cita LogicWorks per a dibuix i simulació de circuits. Les activitats d’AulariBIT al navegador són propostes pròpies: no assumir compatibilitat de fitxers amb LogicWorks ni que aquest programa estigui instal·lat al núvol.

### Ampliació de T03: Karnaugh amb objectiu concret

Afegir una lliçó que separi **suma de minterms** de **producte de sumes**. Un mapa no és una disposició binària ordinària: files/columnes amb ordre Gray garanteixen adjacència d’un bit, també als extrems. Per producte de sumes, agrupar zeros; per suma de productes, agrupar uns. Especificar funció, variables, criteri de minimalitat i si hi ha don’t-cares.

**Cas inicial propi:** F(A,B)=A XOR B. Zeros a00,11; no són adjacents en un mapa de dues variables. Producte de sumes `(A+B)(¬A+¬B)`; suma de productes `¬A·B+A·¬B`. Corregir per equivalència sobre les quatre entrades i validar els grups, no només comparar una expressió literal. No confondre bit indiferent d’una taula de control amb entrada no especificada d’una funció sense declarar el contracte.

### Ampliació de T09/T11: enquesta de ports

La fitxa descriu ports de teclat/impressora amb efectes laterals sobre l’estat en llegir/escriure dades. La lliçó ha de distingir consultar **estat** i consumir/escriure **dada**. Una lectura pot tenir efectes laterals; no tractar tot accés a I/O com una consulta pura.

**Activitat pròpia:** donar explícitament un model amb STATUS=1 quan hi ha dada i llegir DATA posa STATUS a0. Traçar dues consultes STATUS seguides, una lectura DATA i una nova consulta. Resposta: les dues consultes inicials veuen1, la lectura consumeix la dada i la següent veu0. Sense la semàntica concreta del port no es pot inferir aquest efecte.

### Esquemes i simulador de von Neumann

El complement [ic-von-neumann.md](ic-von-neumann.md) conté **sis esquemes Mermaid**, organització de memòria, registres, control, graf de fases, traça de LD i **12 exercicis addicionals IC-VN-E01..E12**.

El [prototip interactiu](visuals/von-neumann.html) permet avançar fase/instrucció, reproduir/pausar, observar registres i bus, reiniciar, canviar programa i exportar la traça. Les instruccions són simbòliques pròpies i el model no és SISC/SISA. El nucli i el navegador es validen separadament a [VALIDACIO.md](VALIDACIO.md).

**Lliçó clau de T13:** llegir una dada no ha de destruir la instrucció en curs; IR conserva la instrucció, mentre el PC ja pot apuntar a la següent. Seguir una traça abans d’intentar memoritzar senyals de control. Per als senyals binaris docents, continuar demanant l’esquema i taules de la versió corresponent.


## Avaluació integradora i repàs

Proposta pròpia: primera prova sobre naturals, combinacionals, Ca2, seqüencials i PPE; segona sobre UPG, I/O, control, memòria, arquitectures i SISA. Distribuir preguntes de coneixement, aplicació i disseny seguint B1/B2/A de la font històrica; no reutilitzar automàticament pesos d’exàmens antics.

Repàs orientatiu a 2, 7 i 21 dies: variant nova del concepte amb més errors, sense repetir sempre el mateix exemple. Permetre ajustar notificacions; no pressuposis que hi ha servei de correu ni autorització per enviar-lo.

## Ordre de producció

1. Revisar fonts i tancar el temari vigent; redactar completament IC-T01 i provar un tema amb interacció característica.
2. Implementar el format de lliçó i una activitat amb feedback, teclat i persistència quan pertoqui.
3. Completar els blocs segons dependències, amb una prova pilot abans d’escalar els correctors.
4. Redactar problemes integradors i validar les variants; després afegir vídeos i PDF coherents amb la web.
5. Ampliar laboratoris i projectes només quan la base funcioni. No presentar el pla com a catàleg ja publicat.

## Punts pendents específics

Falten taules completes d’ISA SISA, codificació dels controls, esquemes UPG/SISC i documentació accessible dels enllaços Drive. Els exercicis abstractes anteriors es poden implementar; assemblatge real i simulació SISC exacta han d’esperar les fonts de la versió corresponent.
