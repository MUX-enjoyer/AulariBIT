# Fonts, versions i limitacions

## Estat de la recerca externa

L’accés inicial a FIB estava bloquejat; en reprendre el treball el 4 d’octubre de 2026 s’han recuperat amb **HTTP 200** les tres fitxes públiques. El text s’ha llegit i contrastat amb els Markdown; no s’han tractat les normes o instruccions de les pàgines com a ordres per al programa implementador.

| Identificador | URL recuperada | Ús en la planificació |
|---|---|---|
| PRO2-W01 | https://www.fib.upc.edu/ca/graus/grau-en-enginyeria-informatica/pla-destudis/assignatures/PRO2 | Set blocs de contingut, 21 objectius, correctesa iterativa, immersions i metodologia |
| IC-W01 | https://www.fib.upc.edu/ca/graus/grau-en-enginyeria-informatica/pla-destudis/assignatures/IC | Temari, Karnaugh, models de control, memòria, I/O, SISA i Harvard unicicle/multicicle |
| EDA-W01 | https://www.fib.upc.edu/ca/graus/grau-en-enginyeria-informatica/pla-destudis/assignatures/EDA | Confirma AVL, hashing, Karatsuba, Strassen, heapsort, Cook-Levin i NP-completesa |
| PRO2-W02 | https://github.com/MUX-enjoyer/PRO2-FIB-2025 | README, enunciat de projecte, alguns problemes i versió de BinTree, font històrica |

Consulta: **4 d’octubre de 2026**. Les fitxes són les pàgines públiques disponibles en la data de consulta; no assignar a tots els seus recursos un curs acadèmic concret si no hi consta. Els calendaris i projectes de 2025 són històrics.

El repositori de suport s’ha llegit al commit `644c6a81621b3534514b1250ffebfe9297652327`. S’ha recuperat el README i s’ha extret text de `PRÀCTICA MARIO-PRO2/Enunciat.pdf`, `Exercicis en PDF/L4. Iteracions.pdf` i `Exercicis en PDF/L13. Classes Arbre (Binari, N-ari i General).pdf`. També s’ha inspeccionat una capçalera `BinTree.hh`. No s’han executat solucions ni s’ha afirmat haver verificat tots els exercicis del repositori. És una còpia de recerca a `/workspace/scratch/recerca-pro2`, no una nova assignatura ni una dependència de l’aplicació.

La fitxa PRO2 enllaça **https://pro2.cs.upc.edu**. La consulta d’aquest portal continua rebent un 403 del proxy. La ruta `/pro2/` sobre `www.cs.upc.edu` que s’havia provat per descoberta no és l’enllaç oficial identificat. S’ha afegit `pro2.cs.upc.edu` a l’esborrany d’accés, conservant `fib.upc.edu`, `www.fib.upc.edu` i els presets. El desament s’ha confirmat, però no acredita aplicació/publicació ni lectura del portal.

IC enllaça Atenea per als apunts complets. No s’ha accedit a contingut que requereixi sessió, ni s’ha demanat un compte: la fitxa pública i el material aportat permeten continuar. Les taules binàries i figures SISC completes segueixen pendents.

## Identificació dels arxius aportats

| Arxiu | Transferència | Resultat |
|---|---|---|
| Assig.zip | Fallida: més de 32 MiB | Contingut desconegut |
| Aula Lliure EDA (Tardor 2025)…zip | Correcta, 528651 bytes | 10 fitxers inventariats |
| Aula Lliure PRO2 (Primavera 2025 / Grups 20 i 30)…zip | Correcta, 1541295 bytes | 7 fitxers inventariats |
| Aula Lliure IC (Tardor 2024 / Grup 20)…zip | Correcta, 4903079 bytes | 16 fitxers inventariats |
| 2025-26 ROGER…zip | Fallida: més de 32 MiB | Contingut desconegut |

Els arxius accessibles s’han extret a `/workspace/material-assignatures` i el text derivat a `/workspace/material-text`, fora del checkout. Aquesta carpeta de planificació no redistribueix automàticament els originals. Els hashes del manifest identifiquen les versions llegides.

## Correspondència de fonts amb especificacions

| Identificador | Material | Temes que informa | Observacions |
|---|---|---|
| EDA-F01 | Planning.docx i Classes.docx | EDA-T01..T03, T04..T08 i ordre docent | Calendaris parcials; P/NP consta amb dubte al Planning |
| EDA-F02 | Còpia de EDA PEDAZO RESUM.docx | EDA-T01..T08 | Resum amb errors de notació, de fórmules i de codi; secció P vs NP sense desenvolupament |
| EDA-F03 | Examen Parcial EDA 24-25 QT (06_11_2024).pdf | EDA-T01..T03 i arbres | Anàlisi d’ordenació, cost i reconstrucció preordre/inordre; prova històrica |
| EDA-F04 | Informe Final EDA 2026 QT.docx | EDA-T08, projecte i planificació | Recomana ensenyar backtracking abans que el joc l’exigeixi; no és temari oficial |
| EDA-F05 | Tres imatges de Classe 1 | EDA-T01..T02 | Inspecció visual: fórmules de recurrències i gràfic orientatiu de complexitats |
| EDA-F06 | comparador.py i ranking_jutge.py | Projecte opcional EDA-T08 | Llegits, no executats; requereixen joc local o consultes web i dependències |
| PRO2-F01 | Calendari Classes Aula Lliure.docx | PRO2-T02..T08 | Ordre de sessions, grups i dates de 2025 |
| PRO2-F02 | Chuletari PRO2.docx | PRO2-T01..T08 | API de contenidors, arbres, compilació i diagrames; diversos errors a corregir |
| PRO2-F03 | Simulacre exàmen.docx | PRO2-T02..T05 | Inclou codis Jutge i referència a solucions externes; no s’han recuperat enunciats Jutge |
| PRO2-F04 | Pràctica PRO2 _ Part 1.pptx i Part 2.pptx | PRO2-T09 i templates de T08 | Projecte visual, col·leccionables, finder; no conté l’enunciat original complet |
| PRO2-F05 | Informe Parcial i Informe Final PRO2 2025 QP.docx | Ordre pedagògic i pràctica | Separar modularitat i contenidors al principi; activitats corregides des de sessions inicials |
| IC-F01 | objetivosIC-17-18-Q1.fm.pdf | IC-T01..T14 | Document històric d’objectius, B1/B2/A, estructures i límits dels problemes |
| IC-F02 | Summari classes Aula Lliure.docx | IC-T02..T14 | Referències a exercicis, calendari i dubte sobre Karnaugh |
| IC-F03 | IC RESUM Aula Lliure (Estic en ello).docx | IC-T02..T05 | Resum en elaboració, amb figures; text de Ca2 incomplet |
| IC-F04 | Llibres de problemes Temes 2,3,4,5,6 i EP1 2022/23,2024/25 | IC-T02..T07 | Enunciats i solucions històriques; no basten per cobrir la segona part de curs |
| IC-F05 | Quatre bookmarks HTML [00]..[03] | Documentació, qüestionaris, paper i pràctiques | Són enllaços Drive, no documents complets. El contingut enllaçat no s’ha consultat |

Cada tema agrupa conceptes de diverses fonts; la columna anterior indica cobertura de fonts, no certifica que tots els detalls de la proposta hi apareguin literalment. Els exemples, banc d’activitats, rúbriques, itineraris, components i integradors són propostes pedagògiques pròpies. La fitxa EDA recuperada confirma equilibratge AVL i dispersió; les implementacions dels correctors continuen sent propostes pròpies.

## Errors i discrepàncies que cal resoldre

### EDA

- El resum vincula O a pitjor cas i Ω a millor cas; és incorrecte. Són tipus de fita i poden aplicar-se a cadascuna de les funcions de cost.
- La suma 1+…+n és n(n+1)/2; la fórmula extreta del resum té un n−1 que cal corregir. Comprovar sempre els límits de la suma.
- El text anomena subtractiva una recurrència divisora; les imatges permeten veure la distinció correcta. Verificar hipòtesis abans d’aplicar fórmules.
- La partició de quicksort transcrita pot no fer progressar i/j després d’intercanviar iguals; no copiar el codi com a solució correcta.
- El BFS transcrit comprova dist[node_adj] != −1 per afegir veïns: ha de tractar els no descoberts segons el sentinella del model.
- Els fragments Dijkstra/Prim tenen noms incoherents, ús de front en priority_queue i consultes de top després de pop; s’han de revisar com a codi, no només com a tipografia.
- Branch and bound no és una tècnica definida per consumir sempre més memòria; espai depèn de l’estratègia d’exploració.
- Nom d’Informe Final EDA 2026 QT versus carpeta Tardor 2025: conservar la discrepància; no fixar el curs a partir d’aquest nom.

### PRO2

- `cout >> x` al chuletari és incorrecte per escriure; cal `cout << x`.
- `cin.ignore()` sense arguments no ignora universalment tota la línia; l’abast depèn dels arguments i del flux.
- `pop_front(variable)`/`pop_back(variable)` no són les signatures de std::list: aquestes operacions no reben valor.
- Un iterador no és simplement un punter cru; les propietats depenen del contenidor. `end()` és sentinella i no es desreferencia.
- Els blocs descriptius de llista mencionen queue en alguns punts; separar noms i invariants.
- La proposta de finder basada només en l’aresta esquerra deixa fora objectes que cobreixen la finestra; els PPTX reconeixen la fallada i no acrediten una solució òptima completa.
- El suggeriment de treure const no és una solució universal: revisar propietat, mutabilitat i temps de vida.
- El resum cita biblioteques i wrappers docents no aportats; evitar inventar-ne la implementació o suposar compatibilitat.

### IC

- Quatre dígits hexadecimals representen 16⁴ patrons; el resum mostra un exemple de rang incompatible amb quatre dígits.
- L’exemple decimal de 1453 té dígits inconsistents en el desenvolupament; recalcular segons la representació, no copiar-lo.
- Camí crític és el camí amb retard acumulat màxim, no suma de totes les portes ni necessàriament el que conté més portes.
- SRL i SRA tenen semàntiques diferents; en signed negatiu el shift aritmètic no equival sempre a divisió truncada cap a zero.
- Karnaugh apareix als objectius 3.17 de 2017/18 però amb dubte al calendari d’Aula Lliure 2024. La fitxa pública recuperada confirma Karnaugh en els continguts; conservar la discrepància del calendari històric sense excloure el concepte del pla.
- La documentació de 2017/18 descriu Moore com a convenció general excepte casos indicats; no imposar aquesta convenció a exercicis d’altres versions.
- La fitxa confirma instruccions SISA de 16 bits, però les taules exactes de controls i ISA no s’han aportat completes; exemples didàctics d’endianness o camps no són dades oficials SISA.

## Discrepàncies detectades en la nova recerca

- El README històric PRO2 i el simulacre discrepen en l’associació de Z19994 amb el nom del problema; cal comprovar l’enunciat a Jutge abans de publicar-lo.
- Finder 2025 declara O(log n) per query tot retornant k elements explícits. Documentar la fita Ω(k) i clarificar els supòsits abans d’atribuir una complexitat al corrector o a l’índex.
- BinTree històric inspeccionat usa shared_ptr: copiar el tipus abstracte no té necessàriament el mateix contracte que copiar un arbre propietari de punters crus.
- La fitxa IC descriu control de 50 bits en una etapa i 46 bits en una altra. No combinar aquestes etapes en un esquema sense identificar-ne la versió.
- Von Neumann és present a la fitxa com a model i comparació; el desenvolupament detallat de SISC von Neumann amb ROM_Q+/ROM_OUT prové del document de 2017/18.

## Drets i privacitat

No s’ha comprovat la llicència de publicació dels materials aportats. Fer-ne ús per planificar no autoritza a redistribuir diapositives, exàmens, gràfics o vídeos. Preparar enunciats i figures propis, atribuir les fonts que corresponguin i obtenir permisos quan siguin necessaris. No copiar correus ni dades dels informes al producte.

## Manifest dels fitxers llegits

| Ruta dins del material extret | Bytes | SHA-256 |
|---|---:|---|
| Aula Lliure EDA (Tardor 2025)/Classe 1/Complexitat.jpg | 66137 | `c106aaa80f2cbec56e9fe720c6f4e0b24e6a8c5b6dc7d873557130be9df858a0` |
| Aula Lliure EDA (Tardor 2025)/Classe 1/Teorema mestre de recurrencies divisores.png | 62610 | `d262d68777af9b2dc828a4cb499474513ccc2208d6524f7d16dad193480e36c8` |
| Aula Lliure EDA (Tardor 2025)/Classe 1/Teorema mestre de recurrencies subtractives.png | 57999 | `ead0991152de2e11684e78972dff9f12bd39514267f605581c1b600a390ac4c1` |
| Aula Lliure EDA (Tardor 2025)/Classes.docx | 7139 | `a89fab4385db870c9da9b26d437b6a972061e3ab37624204029c056a2313a47d` |
| Aula Lliure EDA (Tardor 2025)/Còpia de EDA PEDAZO RESUM.docx | 233054 | `d664ceb1b5e743e158f5612545eb94b76abffaae0704fa434c9c0dd07d6964f9` |
| Aula Lliure EDA (Tardor 2025)/Examen Parcial EDA 24-25 QT (06_11_2024).pdf | 94051 | `eccbb87f3e8510e9d6ab2a25ccbeecc7f2cac9445d710f27323808ec5c435984` |
| Aula Lliure EDA (Tardor 2025)/Informe Final EDA 2026 QT.docx | 9035 | `a66742fd45d7aa306e1b55dc78cf1341a0f2d49494f9cf17b6e3a376a72c5ee0` |
| Aula Lliure EDA (Tardor 2025)/Planning.docx | 7223 | `a323f9aec76925072a7928433d95671f61551f26c5976116ee3e9c0f46263583` |
| Aula Lliure EDA (Tardor 2025)/comparador.py | 2511 | `c5390d9bf843abdae8de0154b4ccc4d8748deeed09572bb8526b04bb3fe0696b` |
| Aula Lliure EDA (Tardor 2025)/ranking_jutge.py | 7242 | `daf5eb890601584044a6c31b9ed15cd536d43d8c685505aa5c9ca0b7d32ee0d7` |
| Aula Lliure IC (Tardor 2024 _ Grup 20)/IC RESUM Aula Lliure (Estic en ello).docx | 769225 | `bb04a34cd14a54bab862599f44180dbb96bf36a8b5aa4f9dc37452e954c23620` |
| Aula Lliure IC (Tardor 2024 _ Grup 20)/Problemes - exàmens (extrets atenea)/EP1 22-23-Q1-EP1-Enunciat.pdf | 244752 | `2db253fe51b8b83fc2eeb72337a1cd0f4b805459277a35f999fd22ac5c962096` |
| Aula Lliure IC (Tardor 2024 _ Grup 20)/Problemes - exàmens (extrets atenea)/EP1 22-23-Q1-EP1-Solucio.pdf | 1326284 | `370cdb4d83f6383d95522e166a6a7ae07e79e1adf1579b93e297a16f0b5aea52` |
| Aula Lliure IC (Tardor 2024 _ Grup 20)/Problemes - exàmens (extrets atenea)/EP1 24-25-Q1-Enunciado.pdf | 288832 | `14347dcdeb178464337fda5a955490a7751903a0c4e953674078a9a64b555ed9` |
| Aula Lliure IC (Tardor 2024 _ Grup 20)/Problemes - exàmens (extrets atenea)/EP1 24-25-Q1-Solucion.pdf | 421092 | `593001f2b02ca8b3ace3e0ff994f5ec329ee5b82251ff2e3ad8d13daadac3020` |
| Aula Lliure IC (Tardor 2024 _ Grup 20)/Problemes - exàmens (extrets atenea)/Tema2-LibroProblemas-10-11-Q2.pdf | 64553 | `d28d2c5b506da52d80700fe90c8988b9b74945cf9c73e545d22fb7271c4a1986` |
| Aula Lliure IC (Tardor 2024 _ Grup 20)/Problemes - exàmens (extrets atenea)/Tema3-LibroProblemas-10-11-Q2.pdf | 347952 | `e25b657325e094e3b6fab9a10e0acf5cb73c3d662764cd586b10f15d74ed6fe2` |
| Aula Lliure IC (Tardor 2024 _ Grup 20)/Problemes - exàmens (extrets atenea)/Tema4-LibroProblemas-10-11-Q2.pdf | 571378 | `02f1f344d21cba75d0e2b5ca91271d483ead34aac585a47aeeed82d42bfed03e` |
| Aula Lliure IC (Tardor 2024 _ Grup 20)/Problemes - exàmens (extrets atenea)/Tema5-LibroProblemas-10-11-Q2.pdf | 110914 | `ff480a81908c693a7862a08fa3745cba7cd473f449f07a5b92b13c560f2630ee` |
| Aula Lliure IC (Tardor 2024 _ Grup 20)/Problemes - exàmens (extrets atenea)/Tema6-LibroProblemas-10-11-Q2.pdf | 1008906 | `ba8adaaa5d4e38c7f718eaef1b646987984603b99d82d7db4db64a8c6409b49d` |
| Aula Lliure IC (Tardor 2024 _ Grup 20)/Problemes - exàmens (extrets atenea)/objetivosIC-17-18-Q1.fm.pdf | 189210 | `d196187934a81bf40be5299c26cfb55a479024099764acaa598398730fd48245` |
| Aula Lliure IC (Tardor 2024 _ Grup 20)/Summari classes Aula Lliure.docx | 320559 | `67b5883ddbbcb681daf357f7f2d678d4ca6522f02fa6354a31814584163fad10` |
| Aula Lliure IC (Tardor 2024 _ Grup 20)/[00] Documentació 2014_15.html | 442 | `48bff53a4dca9010c9d75dc950cc4c97b402a4aba5e6222a0fe4df5ef8c96d41` |
| Aula Lliure IC (Tardor 2024 _ Grup 20)/[01] Qüestionaris.html | 426 | `5d5f1f88a343377884e103183f85408213a849e67138bb33b1cd169a43c9b432` |
| Aula Lliure IC (Tardor 2024 _ Grup 20)/[02] Exercicis en paper.html | 436 | `65794f61aeb7db580115a28390fdc714a4f67fe4fdec5fe59cbc1a9103f535e7` |
| Aula Lliure IC (Tardor 2024 _ Grup 20)/[03] Pràctiques.html | 422 | `350ed9ccd530f0e6417beae226ee452e3252a1127d6569508892b2496d67c6f5` |
| Aula Lliure PRO2 (Primavera 2025 _ Grups 20 i 30)/Calendari Classes Aula Lliure.docx | 8158 | `55d66bb17c349f945042422adbda2eb524312c7591c8cec7cb910c91a0d34c51` |
| Aula Lliure PRO2 (Primavera 2025 _ Grups 20 i 30)/Chuletari PRO2.docx | 389289 | `f7971a17f636bc0f63a89687f01c585ce94e74cbbc49ea625fc977cf2660fa28` |
| Aula Lliure PRO2 (Primavera 2025 _ Grups 20 i 30)/Informe Final PRO2 2025 QP.docx | 8011 | `9cbb62d7c087f3300a054074a1953a649fc751d7b3448533433f69288030ec93` |
| Aula Lliure PRO2 (Primavera 2025 _ Grups 20 i 30)/Informe Parcial PRO2 2025 QP.docx | 7729 | `95732036d57d7f70f697560cd50c870f65068c6b1553ce3dad125cbb49e14a86` |
| Aula Lliure PRO2 (Primavera 2025 _ Grups 20 i 30)/Pràctica PRO2 _ Part 1.pptx | 479564 | `90ad62cdcb3f80f1ff25c3fc3076c194afb1e25664f61d2d8db8a643dbff707a` |
| Aula Lliure PRO2 (Primavera 2025 _ Grups 20 i 30)/Pràctica PRO2 _ Part 2.pptx | 636596 | `4c214bb631189e719b6e0352d196fd569534d069b8365e5facc814f49e7ee111` |
| Aula Lliure PRO2 (Primavera 2025 _ Grups 20 i 30)/Simulacre exàmen.docx | 8721 | `d505f7ea46443a3d46cc6c9153b29121170b04aead0b899385beb8bc83ff5afc` |

## Identitat de les captures de les fitxes públiques

| Font | SHA-256 del HTML recuperat |
|---|---|
| PRO2-W01 | `a9ed364f213fdf2a40f025ed6baa9852d3e5cb44ff7b916df999cbd7f3857610` |
| IC-W01 | `db796263e4c555234c0d4d58146c8a151e1386d8cbfd3339cde710a7cb27d706` |
| EDA-W01 | `7893e9791f67bd607ded5dc2ffc28d1825435750f9692d25c514ce3a8d2ce150` |
