# Contracte per implementar les activitats

Aquest document especifica una arquitectura proposada. Cal adaptar-la a les decisions que el projecte encara té pendents. Els components i les taules descrits aquí no existeixen encara a l’aplicació.

## Contingut i dades

Una assignatura conté temes; un tema conté conceptes i lliçons; una activitat apunta a un o més conceptes. Una mateixa activitat pot aparèixer en la lliçó, al banc de pràctica i en un itinerari de repàs. La seva identitat no depèn d’on es mostra.

La font editorial ha de versionar-se a Git. Markdown/MDX i dades estructurades són opcions compatibles amb Astro; abans d’escollir-les definitivament cal concretar com es generaran les fórmules i el PDF. El progrés és estat d’usuari, separat del contingut. D1 és l’opció del projecte per a aquest estat; R2, per als fitxers. No guardar intents dins dels Markdown.

```yaml
id: EDA-T06-E01
version: 1
assignatura: eda
tema: EDA-T06
conceptes: [EDA-T06-C01, EDA-T06-C02]
tipus: bfs-trace
estat: especificat
acces: practica-guiada
temps_minuts: [10, 20]
prerequisits: [EDA-T05]
parametres:
  nodes: [0, 1, 2, 3, 4]
  arestes: [[0, 1], [0, 2], [1, 3], [2, 3]]
  dirigit: false
  origen: 0
  ordre_veins: creixent
resposta:
  camps: [distancies, predecessors, cua_per_pas]
correccio:
  estrategia: bfs-reference
  infinit: null
  validar_predecessors: true
  ordre_fixat: true
```

El YAML és un exemple de contracte, no una dependència ni un fitxer de configuració ja implementat. La resposta correcta és `[0,1,1,2,null]`, amb predecessor de 3 igual a 1 sota l’ordre indicat. Sense ordre de veïns fixat, 2 també pot ser un predecessor vàlid de 3. No comparar aquestes traces amb una única cadena de text.

Separar camps públics —enunciat, paràmetres, requisits— de dades restringides —solució guiada, material de subscripció—. Per a contingut restringit, validar autorització al servidor abans de lliurar-lo. Un corrector descarregat al navegador es pot inspeccionar: decidir explícitament si això és acceptable per a cada activitat.

## Components a construir i correctors

| Component | Entrada de l’estudiant | Correcció | Casos indispensables |
|---|---|---|---|
| Conversor de bases | Dígits, passos i valor | Pes posicional amb enters | Zero, rang màxim, dígit invàlid, zeros inicials |
| Paraula binària | Bits, signe, amplada, operació | Aritmètica modular i interpretació declarada | Mínim Ca2, màxim, carry sense overflow i viceversa |
| Taula de veritat | Valors per combinació | Enumeració de totes les entrades | Funcions constants, diverses sortides, ordre de bits |
| Editor combinacional | Blocs i connexions | Validació del graf, amplades i totes les combinacions petites | Bucles, pins sense connexió, múltiples drivers, circuits equivalents |
| Mapa de Karnaugh | Grups/cobertura | Cobertura i equivalència, optimització segons criteri declarat | Adjacència pels extrems, grups de potència de dos, constants |
| Cronograma | Valor per instant o cicle | Simulació amb model temporal declarat | Estat inicial, flancs, load/reset, senyals desconegudes |
| Autòmat | Estats, transicions, sortides | Simulació de traces; equivalència exhaustiva si és petit | Mealy/Moore, entrada absent, reset, estats inaccessibles |
| Pila/cua/llista | Seqüència d’operacions | Estat abstracte i precondicions | Buit, singleton, eliminacions consecutives |
| Map/set | Operacions i contingut final | Semàntica del TAD | Claus repetides, consulta que insereix, clau absent |
| Arbre abstracte | Nodes, recorreguts, valors | Estructura i invariants | Buit, cadena, claus repetides si admeses, altura declarada |
| Memòria amb punters | Nodes, enllaços i ordre d’operacions | Propietat, accessibilitat i invariants | Àlies, alliberament, còpia, extrems i autoassignació |
| Recompte de cost | Suma, recurrència i classe | Fórmules admeses o equivalència validada | Fita no ajustada, hipòtesis del mestre, distribució del cas mitjà |
| Heap | Vector i passos | Arbre complet i invariant de prioritat | Empats, singleton, sift-down, heap no ordenat globalment |
| Graf | Distàncies, predecessors, ordre o arestes | Propietats del resultat, no solament traça única | Desconnectat, empats, cicles, pesos zero/negatius segons model |
| Backtracking | Prefix, opcions, poda i solucions | Enumeració d’instances petites i justificació de la poda | Desfer, duplicats, cap solució, poda amb hipòtesis falses |
| Consulta espacial | Rectangles i resultats | Oracle lineal amb mateixa semàntica de límits | Contenció, contacte, fora de finestra, element repetit |
| SISA/SISC | Codi, registres, memòria i senyals | Simulador amb ISA i esquemes versionats | Immediats extrems, salts, càrrega de bytes, unitats i alineament |

L’editor combinacional, el verificador d’autòmats, el corrector d’expressions i el simulador SISA són components de complexitat diferent: no estimar-los com una mateixa tasca. SISA exacte està bloquejat fins que es disposi de taules i semàntica comprovades. Una simulació abstracta s’ha d’etiquetar com a tal.

## Pistes i feedback

Per cada activitat, P1 identifica la condició conceptual sense donar el resultat; P2 mostra un primer pas sobre les dades concretes; P3 mostra el desenvolupament restant deixant un pas a l’estudiant. La solució completa es mostra separadament quan el model d’accés ho permet.

Exemple concret per IC-T05-E02 (`0111+0001`, quatre bits Ca2):

1. P1: «Quin és el màxim enter positiu representable amb quatre bits en complement a dos?»
2. P2: «La suma matemàtica és 7+1. Calcula-la abans d’interpretar els quatre bits del resultat.»
3. P3: «El resultat guardat és 1000. El bit més alt té pes −8; compara’l amb el valor matemàtic.»

Feedback per respostes diferenciades: carry=overflow → explicar que són propietats diferents; resultat=8 → reconèixer la suma matemàtica però recordar que no és representable; resultat=−8 i overflow=false → reconèixer el patró però assenyalar el canvi de signe entre operands positius i resultat.

No validar justificacions amb una llista de paraules ni atribuir una qualificació certa a una valoració automàtica aproximada. Per a proves, dissenys i arguments: rúbrica, solució raonada, autoavaluació explícita o revisió docent. Un LLM pot ajudar a proposar pistes, però no és un oracle matemàtic ni substitueix els casos de prova del corrector.

## Variants i resultats equivalents

Guardar llavor i versió per poder reproduir un intent. El generador ha de mantenir les hipòtesis: vector ordenat per a cerca binària, pesos no negatius per a Dijkstra, arbre sense claus repetides per a reconstrucció unívoca, base/dígits vàlids per a conversions.

Cada generador ha de venir amb un oracle independent adequat a petites instàncies. Quan no hi ha un oracle fiable, publicar exemples fixos revisats abans de generar variants. No validar un algorisme exclusivament amb el mateix codi que el genera.

Acceptar equivalències: arbres amb la mateixa propietat requerida, qualsevol topològic que respecti arestes, qualsevol MST òptim amb empats, predecessors que representin camins mínims, circuits amb mateixa funció, expressions de cost equivalents. Quan importa l’algorisme concret, comprovar també l’invariant i els passos, no només el resultat final.

En enters i bits, usar comparació exacta amb amplada explícita; considerar BigInt per amplades que superin la precisió segura de JavaScript. En flotants, declarar tolerància absoluta/relativa segons problema. No normalitzar expressions de text amb regles improvisades: definir gramàtica, operadors i límits del parser.

## Estat i progrés

Proposta de registre d’intent: id d’usuari o sessió anònima, id i versió d’activitat, llavor, resposta estructurada, resultat del corrector, pistes vistes, data i durada opcional. Cal decidir retenció i consentiment abans de guardar dades personals. No recopilar correus de documents docents ni dades de tercers.

Mantenir estats pedagògics diferents: no iniciat, en curs, completat amb ajuda, completat autònomament i pendent de repàs. El «domini» és una inferència basada en diverses evidències i versions; no una nota oficial FIB ni una conseqüència automàtica d’un encert.

Si canvia el corrector o la semàntica, incrementar versió; conservar historial i explicar si un intent antic deixa de ser comparable. Un error de servei no compta com resposta incorrecta. Per a sessions anònimes es pot començar amb estat local; la sincronització amb D1 requereix una especificació d’identitat i privacitat.

## Codi executable i rendiment

La primera entrega pot usar traces i correctors deterministes sense executar C++. Si s’implementa un jutge propi, cal un servei d’execució aïllada amb recursos, temps, xarxa i filesystem restringits, cua de feines, sortida limitada i entorn de compilació declarat. No executar el codi lliurat dins del Worker de l’aplicació ni en el contenidor que conté secrets.

Els fitxers docents poden parlar de `p2++` i biblioteques específiques: no substituir-los silenciosament per qualsevol compilador. Cal verificar flags, estàndard C++, headers i semàntica abans de dir que un exercici és compatible amb l’entorn.

En comparar eficiència, mostrar model teòric, recompte d’operacions i temps experimental per separat. El navegador no reprodueix un ordinador docent; una simulació amb menys passos no demostra una fita asimptòtica ni un millor rendiment C++.

## Accessibilitat i experiència

Tota interacció ha de funcionar amb teclat. Oferir llista de connexions com a alternativa al circuit dibuixat, taula de valors com a alternativa al cronograma, formulari per a arestes com a alternativa a arrossegar nodes i descripció textual dels enllaços de memòria.

No dependre només del corall/indi per indicar encert o error: text i icones amb nom accessible. Respectar mode clar/fosc de `Base.astro`, focus visible, zoom i moviment reduït. Permetre pausar simulacions i avançar un pas; no penalitzar la velocitat d’ús d’una interfície.

Una activitat ha de tenir: enunciat → model/hipòtesis → resposta → correcció → explicació → variant/repàs. No mostrar informació d’implementació interna tret que sigui part del concepte que s’està aprenent.

## Validació abans de marcar una peça com a publicada

1. Revisió de l’enunciat, la solució i les fonts; cap hipòtesi necessària implícita.
2. Corrector provat amb resposta correcta, alternativa vàlida, error habitual i cas límit.
3. Generador provat contra oracle independent quan existeixi.
4. Flux complet amb teclat, alternativa textual i pantalles petites.
5. Persistència coherent davant recàrrega, canvi de versió i fallada de xarxa, si s’ha implementat.
6. Control d’accés verificat al servidor per al contingut restringit.
7. Compilació Astro i petició funcional a la ruta de la peça.

Aquestes comprovacions són requisits futurs del programa implementador. En aquesta tasca només s’han generat i revisat les especificacions Markdown.
