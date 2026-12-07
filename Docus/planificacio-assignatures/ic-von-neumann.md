# IC — Esquemes, von Neumann i execució pas a pas

Complement de [ic.md](ic.md), amb esquemes propis i activitats per als temes de control, memòria i arquitectura. Les fonts són la [fitxa pública d’IC de la FIB](https://www.fib.upc.edu/ca/graus/grau-en-enginyeria-informatica/pla-destudis/assignatures/IC), consultada el 4 d’octubre de 2026, i `objetivosIC-17-18-Q1.fm.pdf` aportat per l’usuari, especialment els objectius 13.1–13.11.

La fitxa pública tracta el model von Neumann en la introducció i la transició cap al control general, i descriu explícitament implementacions **SISC Harvard unicicle i multicicle**. La font de 2017/18 desenvolupa a més el **SISC von Neumann**, incloent dues ROM de control. Es mantenen aquests nivells i versions distingits: el nombre de temes o de cicles dels documents antics no es trasllada automàticament a un curs actual.

Els Mermaid següents són esquemes funcionals originals. No són reproduccions dels esquemes oficials, ni especifiquen tots els pins, amplades o selectors del SISC. El simulador associat usa una màquina didàctica pròpia descrita més avall.

## Esquemes exportats per consultar o reutilitzar

| Esquema | SVG |
|---|---|
| Organització von Neumann | [IC-VN-S01](visuals/esquemes/ic-vn-s01.svg) |
| Harvard i von Neumann | [IC-VN-S02](visuals/esquemes/ic-vn-s02.svg) |
| Camí de dades del prototip | [IC-VN-S03](visuals/esquemes/ic-vn-s03.svg) |
| Control amb dues ROM, nivell funcional | [IC-VN-S04](visuals/esquemes/ic-vn-s04.svg) |
| Graf de fases del prototip | [IC-VN-S05](visuals/esquemes/ic-vn-s05.svg) |
| Lectura d’instrucció i càrrega de dades | [IC-VN-S06](visuals/esquemes/ic-vn-s06.svg) |

Els SVG són una renderització dels Mermaid d’aquesta especificació. Si es modifica un diagrama, regenerar el corresponent SVG amb la mateixa versió i revisar-ne l’aparença. No copiar un SVG antic com si incorporés els canvis del Markdown.

## 1. Del sistema al circuit: quatre nivells d’esquema

| Nivell | Què ha de poder explicar l’estudiant | Què no permet deduir per si sol |
|---|---|---|
| Arquitectura | Programa, estat visible, memòria, instruccions i efectes | Connexió exacta de portes o nombre de fases |
| Camí de dades | On són operands/resultats i per quins camins circulen | Senyals binaris sense taula de control |
| Control | Quan es llegeix, captura, escriu i salta | Temps real sense retards i requisits temporals |
| Circuit temporal | Camí crític, captura i estabilització | Rendiment global sense programa i nombre de cicles |

Cada lliçó ha de començar indicant el nivell de l’esquema. Evitar que l’alumne intenti respondre una pregunta de senyals exactes a partir d’un dibuix que només mostra subsistemes.

### Esquema IC-VN-S01 — Organització funcional von Neumann

```mermaid
flowchart LR
  subgraph CPU[Processador]
    UC[Unitat de control]
    RF[Banc de registres]
    ALU[Unitat aritmètica i lògica]
    UC -. permisos i selectors .-> RF
    UC -. operació .-> ALU
    RF -->|operands| ALU
    ALU -->|resultat| RF
  end
  MEM[Memòria principal: instruccions i dades]
  IO[Subsistema d'entrada i sortida]
  CPU <-->|adreces, dades i control| MEM
  CPU <-->|ports, dades i control| IO
```

**Missatge de la lliçó:** instruccions i dades pertanyen a la mateixa memòria del model; el programa guardat determina les operacions. Això no implica que qualsevol computador real tingui un únic cable o un únic port físic: el model de ports s’ha de donar a l’enunciat. Una arquitectura amb memòria unificada pot tenir memòries cau, diversos busos o ports.

**Comprovació:** demanar a l’estudiant on es guarda una instrucció, on es conserva un operand i quin bloc decideix activar una escriptura. No acceptar «l’ALU ho controla tot».

### Esquema IC-VN-S02 — Harvard i von Neumann

```mermaid
flowchart LR
  subgraph H[Harvard didàctic]
    HC[Processador]
    HI[Memòria d'instruccions]
    HD[Memòria de dades]
    HI -->|instrucció| HC
    HC <-->|dada| HD
  end
  subgraph V[Von Neumann didàctic amb un port]
    VC[Processador]
    VM[Memòria compartida]
    VC <-->|accés d'instrucció o de dada| VM
  end
```

**Comparació observable:** amb dos recursos separats, un accés a instrucció i un accés a dada poden no competir. Amb una sola memòria d’un port, no es poden fer dues operacions independents sobre el port al mateix instant. D’aquí no se segueix que Harvard sigui sempre més ràpid: cal comparar períodes, fases, recursos i programa.

**Exemple:** una càrrega necessita llegir la instrucció i llegir una dada. Al model d’un port es planifiquen en fases diferents. La lectura de registres pot passar mentre el port de memòria està lliure; no és una tercera lectura del mateix port.

## 2. Els registres que fan possible el pas a pas

| Element del model didàctic | Funció | Error habitual | Activitat |
|---|---|---|---|
| PC | Adreça de la pròxima instrucció a buscar | Confondre-la amb la instrucció que encara és a IR | IC-VN-E01 |
| IR | Conserva la instrucció ja llegida | Fer-la canviar en llegir una dada | IC-VN-E02 |
| MAR | Conserva l’adreça de l’accés de memòria | Confondre adreça i contingut | IC-VN-E03 |
| MDR | Conserva el valor llegit o a escriure | Esperar que sigui sempre el resultat de l’ALU | IC-VN-E04 |
| R0..R3 | Estat de dades accessible a les instruccions pròpies | Escriure abans del pas WB | IC-VN-E05 |
| A/B | Operands retinguts per a l’operació en curs | Usar un valor que encara no s’ha capturat | IC-VN-E06 |
| Resultat pendent | Valor entre EXEC i WB | Confondre calcular amb desar | IC-VN-E05 |

MAR/MDR i aquests noms de temporals són una tria del model didàctic. Per als exercicis SISC, usar els noms i la representació que apareguin a l’esquema docent de la versió corresponent; no afirmar que tots els processadors necessiten aquests registres amb aquests noms.

### Esquema IC-VN-S03 — Camí de dades del model simbòlic

```mermaid
flowchart TB
  PC[PC]
  AD[Adreça de LD/ST a IR]
  AM{Selecció d'adreça}
  MAR[MAR]
  M[Memòria unificada: un port]
  MDR[MDR]
  IR[IR]
  RF[R0..R3: banc de registres]
  AB[Operands A i B]
  IMM[Immediat de LDI]
  ALU[ADD o SUB]
  PEND[Resultat pendent]
  WB{Selecció de writeback}
  PC --> AM
  AD --> AM
  AM --> MAR
  MAR -->|adreça| M
  M -->|lectura| MDR
  MDR -->|FETCH| IR
  RF -->|ST: operand A| MDR
  MDR -->|escriptura| M
  RF --> AB
  AB --> ALU
  ALU --> PEND
  IMM --> PEND
  MDR -->|LD| WB
  PEND -->|ADD, SUB, LDI| WB
  WB -->|WB i RegWrite| RF
  IR -. instrucció i camps .-> AD
  IR -. camp immediat .-> IMM
```

El camí de salts al PC i els fils de control s’ometen per llegibilitat i s’especifiquen a les taules següents. El PC s’incrementa després de FETCH; un salt pres el substitueix pel destí durant EXEC. El registre R0 és escrivible, no està cablejat a zero.

## 3. Control: què decideix i què ha de retenir

La unitat de control no calcula la suma dels operands: selecciona l’operació i activa els permisos necessaris. El seu estat ha de distingir fases que tenen efectes diferents encara que l’opcode sigui el mateix.

### Esquema IC-VN-S04 — Control amb estat i dues ROM: nivell funcional històric

```mermaid
flowchart LR
  Q[Registre d'estat Q]
  OP[Opcode o classe d'instrucció]
  COND[Condicions de la unitat de procés]
  NEXT[ROM de pròxim estat: ROM_Q+]
  OUT[ROM de sortides: ROM_OUT]
  Q --> NEXT
  OP --> NEXT
  COND --> NEXT
  NEXT -->|Q següent al flanc| Q
  Q --> OUT
  OUT --> CTRL[Paraula de control]
  CTRL --> DP[Unitat de procés, memòria i I/O]
  DP --> COND
```

La font IC de 2017/18 demana conèixer `ROM_Q+` i `ROM_OUT` per a SISC von Neumann. Aquest diagrama expressa dependències funcionals; **no determina el nombre de bits d’adreça de cada ROM ni l’esquema intern exacte**. Cal la figura i la taula docents abans de construir-ne el contingut binari.

Per al model genèric, una ROM de sortides de Moore pot associar estat a senyals; la descodificació de l’opcode i les condicions participa en la transició. Si un disseny combina estat i opcode per obtenir sortides, s’ha d’indicar aquesta dependència en lloc de declarar que totes les sortides depenen només de Q.

**Important sobre `x`:** distingir «bit indiferent per al comportament exigit» de «valor desconegut perquè no es coneix la implementació». La font històrica 13.4–13.5 tracta bits que no es poden determinar sense saber com s’han implementat les `x` de la ROM. No corregir aquests casos com si necessàriament fossin 0.

### Esquema IC-VN-S05 — Fases del simulador propi

```mermaid
stateDiagram-v2
  [*] --> FETCH
  FETCH --> DECODE: llegir instrucció i avançar PC
  DECODE --> EXEC: retenir operands
  EXEC --> WB: LDI, ADD o SUB
  EXEC --> MEM: LD o ST
  MEM --> WB: LD
  MEM --> FETCH: ST completat
  WB --> FETCH: escriure registre
  EXEC --> FETCH: JZ o JMP
  EXEC --> ATURAT: HALT
  ATURAT --> [*]
```

Aquest graf no s’ha copiat del SISC: és el graf del [prototip interactiu](visuals/von-neumann.html). Un pas equival a una fase d’aquest model. No totes les instruccions executen totes les fases i no es modela pipeline.

| Fase | Lectura/operació | Estat escrit al final | Què es conserva |
|---|---|---|---|
| FETCH | Instrucció a M[PC] | MAR, MDR simbòlic, IR, PC+1 | Registres de dades |
| DECODE | Opcode i registres font | A/B del model | Memòria i registres de dades |
| EXEC aritmètic | ADD/SUB o immediat LDI | Resultat pendent; banderes en ADD/SUB | El registre destí encara no canvia |
| EXEC LD/ST | Adreça literal de l’operand | MAR; MDR per a ST | Encara no s’ha accedit a la dada de memòria |
| MEM LD | M[MAR] → MDR | MDR i resultat pendent | Registre destí |
| MEM ST | MDR → M[MAR] | Una cel·la de memòria | Banc de registres |
| WB | Resultat pendent → Rd | Un registre | Memòria |
| EXEC salt | Predicat o salt incondicional | PC si és pres | Registres i memòria |

En maquinari real, les lectures i captures tenen restriccions temporals. Aquí FETCH agrupa adreça, lectura i captura en una fase idealitzada. El model només serveix per entendre dependències i efectes, no per dimensionar un circuit físic.

## 4. Una càrrega: instrucció i dada no són la mateixa lectura

### Esquema IC-VN-S06 — Seqüència de LD del model

```mermaid
sequenceDiagram
  participant C as Control
  participant P as PC/IR
  participant M as Memòria unificada
  participant T as MAR/MDR
  participant R as Registres
  C->>M: FETCH: llegir instrucció a PC
  M-->>P: IR conserva LD Rd,a i PC avança
  C->>R: DECODE: identificar Rd
  C->>T: EXEC: MAR rep a
  C->>M: MEM: llegir dada a MAR
  M-->>T: MDR rep la dada
  C->>R: WB: Rd rep MDR
```

**Exemple complet:** PC=0, R0=0 i M[24]=7. A M[0] hi ha `LD R0,24`.

| Pas | Fase executada | PC després | IR | MAR | MDR | R0 després | Accés al port |
|---:|---|---:|---|---:|---|---:|---|
| 1 | FETCH | 1 | LD R0,24 | 0 | LD R0,24 simbòlic | 0 | Lectura M[0] |
| 2 | DECODE | 1 | LD R0,24 | 0 | LD R0,24 simbòlic | 0 | Cap |
| 3 | EXEC | 1 | LD R0,24 | 24 | LD R0,24 simbòlic | 0 | Cap |
| 4 | MEM | 1 | LD R0,24 | 24 | 7 | 0 | Lectura M[24] |
| 5 | WB | 1 | LD R0,24 | 24 | 7 | 7 | Cap |

La fila 4 és la clau: llegir la dada canvia MDR, però IR continua conservant la instrucció. La fila 5 diferencia «la dada ja ha arribat» de «el registre destí ja s’ha escrit».

## 5. Instruccions i estat del prototip

| Instrucció pròpia | Semàntica | Fases | Efecte de memòria |
|---|---|---|---|
| LDI Rd,k | Rd ← k, amb 0≤k≤65535 | FETCH, DECODE, EXEC, WB | Només lectura de codi |
| LD Rd,a | Rd ← M[a] com a dada | FETCH, DECODE, EXEC, MEM, WB | Lectura de codi i dada en fases diferents |
| ST Rs,a | M[a] ← Rs | FETCH, DECODE, EXEC, MEM | Lectura de codi i escriptura de dada |
| ADD Rd,Rs | Rd ← (Rd+Rs) mod 65536 | FETCH, DECODE, EXEC, WB | Només lectura de codi |
| SUB Rd,Rs | Rd ← (Rd−Rs) mod 65536 | FETCH, DECODE, EXEC, WB | Només lectura de codi |
| JZ R,a | PC ← a si R=0 | FETCH, DECODE, EXEC | Només lectura de codi |
| JMP a | PC ← a | FETCH, DECODE, EXEC | Només lectura de codi |
| HALT | Atura el model | FETCH, DECODE, EXEC | Només lectura de codi |

**Regles explícites:** 32 cel·les amb adreçament per paraules; quatre registres de 16 bits; memòria d’un port; instruccions simbòliques, sense opcode binari. Els operands de LD/ST són adreces literals. JZ comprova el registre retingut a DECODE, no la bandera Z de l’última operació. ADD/SUB actualitzen zero, carry/borrow unsigned i overflow signed. LDI, LD, ST i salts conserven les banderes.

**Limitació conscient:** les cel·les d’instruccions i dades comparteixen espai, però el prototip les etiqueta per validar entrades. No permet llegir una instrucció com a nombre ni modificar codi. Una màquina binària von Neumann pot fer-ho si la seva arquitectura i protecció ho permeten. L’etiquetatge és una simplificació de la visualització, no una propietat general de von Neumann.

No existeixen perifèrics, interrupcions, caches, pipeline, flags docents ni codificació SISA en aquest prototip. No introduir-los a les lliçons com si ja s’haguessin implementat.

### Demostracions preparades

| Demostració | Comportament esperat | Resultat verificat del model |
|---|---|---|
| Suma | Inicialitza 3,0,1; suma 3+2+1, decrementa i salta | M[24]=6, R0=0, R1=6; 16 instruccions i 58 fases |
| Memòria | Carrega 7 i 5, suma i desa | M[26]=12; 5 instruccions i 21 fases |
| Desbordament | Suma unsigned 65535+1 i desa | M[24]=0; carry=1, overflow signed=0; 5 instruccions i 19 fases |

Els recomptes corresponen al graf didàctic d’aquest document. «58 fases» no és el temps d’execució ni el nombre de cicles del mateix programa a SISC.

## 6. Exercicis nous amb enunciat, resposta i feedback

### IC-VN-E01 — PC i instrucció en curs

**Enunciat:** al programa de memòria, avança només FETCH de la primera instrucció. Quins valors tenen PC i IR? Quina instrucció s’executarà després de DECODE?

**Resposta:** PC=1, IR=`LD R0,24`; s’executa la instrucció a IR, no la que actualment apunta PC. **Pista:** separa «pròxima lectura» de «instrucció retinguda». **Error:** dir que ja s’executa M[1]. **Corrector:** parell (PC,opcode,operands), sense comparar el format exacte d’una cadena.

### IC-VN-E02 — Per què cal IR?

**Enunciat:** després de MEM de `LD R0,24`, MDR conté 7. Què ha de contenir IR i per què?

**Resposta:** `LD R0,24`; ha de conservar la instrucció mentre la memòria retorna una dada. **Pista:** quin bloc encara identifica el registre destí? **Error:** substituir IR per 7. **Corrector:** valor estructurat d’IR més autoavaluació de l’explicació.

### IC-VN-E03 — Adreça versus dada

**Enunciat:** M[24]=7; estem llegint aquesta cel·la. Indica MAR i MDR després de la lectura.

**Resposta:** MAR=24, MDR=7. **Pista:** una adreça selecciona; una dada és el contingut. **Error:** intercanviar-los. **Variant:** M[7]=24 per mostrar que poden coincidir els nombres sense tenir la mateixa funció.

### IC-VN-E04 — Lectura i escriptura al mateix port

**Enunciat:** una fase demana llegir M[3] com a instrucció i escriure simultàniament M[24] amb un únic port. És legal al model? Com ho reorganitzes?

**Resposta:** no; separar FETCH i MEM-ST en fases. **Pista:** compta operacions independents del port, no registres. **Error:** pensar que adreces diferents eliminen el conflicte. **Corrector:** planificador que permet un únic accés per fase; amb dos ports declarats la resposta pot ser diferent.

### IC-VN-E05 — Calcular no és escriure

**Enunciat:** R0=7,R1=5; després d’EXEC de `ADD R0,R1`, abans de WB, dona R0 i resultat pendent.

**Resposta:** R0=7, pendent=12. Després de WB, R0=12. **Pista:** mira RegWrite. **Error:** actualitzar R0 a EXEC. **Corrector:** valida valors abans/després, no només resultat final.

### IC-VN-E06 — Instrucció de store

**Enunciat:** després de completar `ST R0,26` amb R0=12, què canvia a memòria i quins registres de dades canvien?

**Resposta:** M[26]=12; cap registre R0..R3 canvia. **Pista:** segueix l’origen i el destí de la dada. **Error:** tractar ST com LD invertint el sentit. **Corrector:** comparació de l’estat modificat amb l’anterior.

### IC-VN-E07 — Salt no pres i salt pres

**Enunciat:** en el bucle de suma, IR=`JZ R0,7` i PC ja val 6 després de FETCH. Dona PC final si R0=2 i si R0=0.

**Resposta:** 6 si no és pres; 7 si és pres. **Pista:** el PC seqüencial ja s’ha actualitzat. **Error:** incrementar-lo una altra vegada durant el salt. **Corrector:** dues instàncies que comprovin el predicat del registre seleccionat.

### IC-VN-E08 — Banderes i interpretacions

**Enunciat:** ADD opera 65535+1 en 16 bits. Dona resultat unsigned, carry i overflow signed.

**Resposta:** 0, carry=1, overflow signed=0: en signed, −1+1=0 és representable. **Pista:** interpreta els mateixos bits de dues maneres. **Error:** confondre carry i overflow. **Variant:** 32767+1: resultat unsigned 32768, carry=0, overflow signed=1.

### IC-VN-E09 — Recompte de fases

**Enunciat:** un programa executa 2 LD, 1 ADD, 1 ST i 1 HALT al graf didàctic. Quantes instruccions i fases executa?

**Resposta:** 5 instruccions; 2×5+4+4+3=21 fases. **Pista:** no totes les instruccions tenen WB i no totes tenen MEM. **Error:** fer 5×5. **Corrector:** primer histogram per classe, després suma; fora del prototip cal el graf docent.

### IC-VN-E10 — ROM i informació insuficient

**Enunciat:** dues implementacions de ROM_OUT posen un bit indiferent a 0 i a 1 respectivament. L’enunciat no diu quina s’usa. Què pots afirmar sobre el seu valor observat?

**Resposta:** no és determinable; la indiferència significa que les dues opcions compleixen el comportament exigit, no que el bit físic valgui sempre zero. **Pista:** distingeix especificació i implementació. **Error:** forçar 0 per completar la taula. **Corrector:** símbol d’indeterminació admès i justificació.

### IC-VN-E11 — Temps i camí crític

**Enunciat:** camí actiu registre→ALU→selector→registre amb tCQ=1 ns, ALU=4 ns, selector=1 ns i setup=1 ns; skew=0. Quin període necessita aquesta fase? Pots dir que tot el processador té període 7 ns?

**Resposta:** aquest camí requereix 7 ns. El període global ha de cobrir tots els camins/fases pertinents; pot haver-hi un altre de més lent. **Pista:** trobar un camí no és comprovar-los tots. **Error:** fixar freqüència global a partir d’un únic camí. **Corrector:** resultat numèric i selecció de la condició que falta.

### IC-VN-E12 — Extensió d’instrucció

**Enunciat:** afegeix simbòlicament `INC Rd`, que incrementa un registre. Amb ADD actual pots expressar-lo? Què canvia si vols una instrucció pròpia al model i què caldria per afegir-la a SISC?

**Resposta:** carregar 1 en un altre registre i sumar és una seqüència possible; una instrucció pròpia necessita semàntica, descodificació, selecció d’operand, control, fases i proves. A SISC cal també una codificació vàlida i comprovació del camí de dades/documents exactes. **Pista:** separa expressar un resultat i ampliar l’ISA. **Error:** afegir només un nom o un opcode. **Avaluació:** rúbrica de disseny, no una única cadena de resposta.

## 7. Seqüència de lliçons i vídeos

| Lliçó | Esquema | Exemple que cal desenvolupar | Activitats | Vídeo |
|---|---|---|---|---|
| IC-VN-L01: programa emmagatzemat | S01,S02 | Comparar dos accessos a memòria | E04 | Memòria de codi i dades (6 min) |
| IC-VN-L02: registres i captura | S03 | Traça completa d’un LD | E01–E03 | PC no és IR (7 min) |
| IC-VN-L03: control i fases | S04,S05 | ADD, LD i ST al mateix graf | E05,E06,E09 | Qui activa RegWrite? (8 min) |
| IC-VN-L04: salts i bucles | S05 | Suma 3+2+1 | E07 | Seguir el PC sense perdre l’IR (7 min) |
| IC-VN-L05: representació i errors | Paraules/flags del simulador | Carry sense overflow i viceversa | E08 | Mateixos bits, dos significats (5 min) |
| IC-VN-L06: SISC i informació donada | S04 més esquema docent quan es tingui | ROM, x i controls | E10–E12 | Del model didàctic al circuit docent (8 min) |

El PDF ha d’incloure les taules de fases, una traça resolta i les hipòtesis del model al costat dels esquemes. No posar només una captura de l’animació: la versió textual ha de permetre estudiar sense navegador.

## 8. Instruccions d’ús i integració per a l’altre programa

El prototip està a `visuals/von-neumann.html` i carrega `visuals/von-neumann.js`. També hi ha un [ZIP amb tots dos fitxers i instruccions](visuals/von-neumann-demo.zip) per descarregar-lo i conservar-los junts. Es pot obrir com a fitxer local sense xarxa. Si es copien a una altra ubicació, conservar els dos fitxers al mateix directori. Botons: fase, instrucció completa, reproducció/pausa, reinici, canvi de programa, mode clar/fosc i exportació de traça JSON.

Abans d’integrar-lo al web, separar presentació, model i metadades d’activitat. El nucli `Machine` no depèn del DOM; el contracte de progrés ha de guardar versió del model, demo i llavor quan n’hi hagi. El reset refà l’estat i buida la traça. La taula, els valors textuals i els controls són l’alternativa al dibuix.

Per al SISC exacte, cal substituir el model amb taules i esquemes versionats; no n’hi ha prou amb canviar el títol. Validar contra exercicis resolts docents de la mateixa versió: estat final, paraula de control, memòria, salts i nombre de cicles. La fitxa pública confirma instruccions SISA de 16 bits, però no aporta totes les codificacions. A més, descriu paraules de control de 50 bits en una etapa i de 46 en una altra: són dissenys/etapes diferents i no s’han de barrejar en una sola taula.

## 9. Verificació feta en aquesta tasca

El nucli s’ha executat amb els tres programes de la taula de demostracions. S’han comprovat resultats, nombre de fases/instruccions, captura d’IR, escriptura diferida de LD, immutabilitat després de HALT, reinici i errors de PC/destí invàlid. La comprovació del navegador i la revisió visual es registren a `VALIDACIO.md`.

Cap resultat del prototip acredita una implementació SISC/SISA. Les activitats E01–E12 estan especificades per al programa implementador; el prototip visualitza les seves dades però encara no desa intents ni les corregeix com un banc d’exercicis.
