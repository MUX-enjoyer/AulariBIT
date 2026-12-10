# Feina en curs: tanda de desembre (posts 06–09)

Fitxer de traspàs entre xats. Quan tot estigui programat, esborra'l (i treu-ne la línia de `publicar.md` si n'hi ha).

Abans de res, llegeix `Xarxes/README.md`, `Xarxes/plantilles/README.md` (com es fa un carrusel, tipus d'imatge, normes) i `Xarxes/publicar.md` (com es programa). Cada post té el seu `README.md` amb el fil i el peu de foto. Es genera amb `node Xarxes/plantilles/genera.mjs Xarxes/posts/<carpeta> --fletxa`; mira el `mosaic.png` i fes cas dels avisos.

**Res no es programa a Instagram sense el sí de l'usuari.** El 04 i el 05 ja són programats (15-12 i 17-12).

## Criteri general (de l'usuari)

Que tot tingui **molt fil conductor**: primer s'entén bé la teoria, això fa entendre el problema, i el problema porta cap a la solució. A PAR, la solució sempre igual: **primer la fórmula general, després amb l'exemple concret, i després la comparació sense solució / amb solució** (com al 05 del padding).

## 06 · PRO2 treure nodes (dt 22-12) — refer

El concepte està bé, però no s'entén ni l'error ni la solució. Canvi:
- **Començar explicant què és una llista doblement enllaçada** (els nodes, `ant` i `seg`, `primer_node`).
- Explicar **senzillament com s'elimina el node del mig i com es canvien les fletxes**, de manera fàcil, pas a pas.
- L'error del `p = p->seg` després del `delete` (use-after-free) passa a segon pla o fora, si no ajuda a entendre-ho.
- Cal ganxo i final nous coherents amb el contingut nou (el final no pot ser cap broma de loteria; un final normal que inciti a entrar).

**Fet el 9-12 (pendent del sí de l'usuari; s'ha fet servir el primer ganxo).** La versió antiga és a `pendents/pro2-use-after-free/`. Base: PRO2 7.8 (`struct node_llista` amb `info`, `seg`, `ant`; `primer_node`, `ultim_node`) i 7.9 «Eliminar mentre es recorre» (`treu_node`).
- Ganxos per triar: «Treure un node de la llista és **FÀCIL**… si saps quines _fletxes_ moure» · «**DUES** línies per treure un node del mig d'una _llista_» · «Com es **TREU** un node sense trencar la _llista_?».
- Imatges: 1 portada (llista amb el 72215 al mig ressaltat) → 2 què és un node (`info`, `ant`, `seg`, amb el `struct`) → 3 la llista sencera amb `primer_node` i `ultim_node` → 4 `p->ant->seg = p->seg;` (només aquesta fletxa nova) → 5 `p->seg->ant = p->ant;` (l'altra) → 6 `delete p;` (node amb creu, la llista queda bé) → 7 «La regla» (primer les fletxes, després `delete`; si recorres, guarda el següent, com fa `treu_node`). Fora el terminal d'AddressSanitizer (passa a `pendents/` si es vol aprofitar).
- Final: «Aprèn a treure nodes sense trencar la llista amb el **T7** de **PRO2** a».
- Peu de foto: refer-lo segons el ganxo triat.

## 07 · PAR torrons / residu del block (dj 24-12) — fet el 9-12, pendent del sí

- **Portada** amb més ganxo, de l'estil «Divideixes el torró entre tothom… i algú se'n menja el TRIPLE».
- **2a imatge**: els números de l'exemple (14 torrons, 5 persones/threads) en el context general: el problema de dividir, i que **en codi la divisió es fa diferent** (divisió entera, el residu).
- Després, **contextualitzar-ho a PAR**: per què ens interessa repartir la feina equitativament (l'últim thread marca el temps total).
- **Solució**: fórmula general → exemple concret → comparació sense / amb solució.
- **Final**: «Aprèn a repartir bé els torrons de Nadal…» o semblant (amb el T5 de PAR a).

## 08 · PRO2 desmuntar l'arbre (dt 29-12) — fet el 9-12, pendent del sí

- **Títol de portada**: «Desmuntes l'arbre de Nadal… i et deixes les BRANQUES».
- **Dibuix**: un arbre binari que sembli un **arbre de Nadal**, i que amb icones (boles, estrella…) s'acabi de «vestir». Dins de la marca (indi i corall, crema).
- **Abans de res, explicar com funciona la classe `Arbre` amb punters** (`node_arbre` amb `info`, `segE`, `segD`; `primer_node`). Apunts: PRO2 7.10 i 7.11.
- **Explicar bé la recursivitat** de `esborra_node_arbre`, que costa d'entendre: pas a pas, quina crida es fa i quan torna.
- **Cada codi acompanyat d'un diagrama** del que passa.
- **Final**: «Aprèn a desmuntar l'arbre de Nadal sense deixar-te cap branca amb el T7 de PRO2 a».

## 09 · PAR snooping o directori (dj 31-12) — sense comentaris encara

Fet («Felicites l'any a tothom… i el bus COL·LAPSA»). L'usuari encara no l'ha revisat: ensenya-l'hi amb els altres.

## Quan estiguin aprovats

Posa'ls com a «Programat» a `publicar.md` i programa'ls amb Claude in Chrome tal com diu `publicar.md` (4:5, `peu.txt`, hora camp a camp, sense etiqueta d'IA). Comprova abans al `mosaic.png` que els títols surten en Chakra Petch.

## 9-12 (segona volta), amb els comentaris de l'usuari

- Intercanviades les dates: `06-pro2-muntar-arbre` (abans `08-pro2-desmuntar-arbre`) el 22-12 i `08-pro2-treure-nodes` (abans `06`) el 29-12. La llista ara és 2025 ⇄ 2026 ⇄ 2027 i es treu el 2026.
- 06 arbre: refet per muntar-lo amb `plantar`, de baix cap a dalt.
- 07 torrons: el fil nou (dividir → el plat arriba a l'últim → A PAR → solució sense codi → codi general → exemple → sense / amb amb el codi sencer i el vector dels apunts).
- 09 bus: UMA amb bus de debò, snooping explicat abans de fer-lo servir, el bus col·lapsat, NUMA punt a punt i el directori per nodes.
- Tots quatre pendents del sí de l'usuari.

## 9-12 (tercera volta)

- 06 arbre: ara és `06-pro2-boles-arbre`, comptar les boles (les fulles) recursivament amb un arbre asimètric; res de muntar ni desmuntar.
- 07 torrons: taula amb cadires i plats, torró tallat amb forquilles, codi dels apunts partit en «mentre en sobren» i «quan ja no».
- 08 llista: context (per què i com s'hi arriba des de `p`) i el problema de fer `delete` sense moure les fletxes.
- 09 bus: un sol «Bon any nou!», cores sense número a la portada i a la 6, i una imatge de les còpies a la cache.
- Tots quatre pendents del sí de l'usuari.

## 9-12 (quarta volta)

- 06 arbre: ara `06-pro2-boles-arbre`. 5 nodes, 8 (4 (2, ·), 12 (·, 14)), boles decoratives als 4 punters buits; es compten les fulles (2) baixant i tornant.
- 07, 08 i 09: tots els comentaris aplicats. La `{` del `#pragma omp parallel` es queda a la línia de sota (al costat no compila).
- Tots quatre pendents del sí de l'usuari.

## 9-12 (cinquena volta)

- 06: ara `06-pro2-boles-arbre`. Compta `nullptr` (6 boles) amb `boles(p)`: `if (p == nullptr) return 1;` i la suma de les dues branques. Crides per fora (apagades quan tornem), returns amb el número, crida inicial `boles(arrel)`.
- 07: 10 imatges (start i end junts). 08: arcs perpendiculars i text a les fletxes (opcions noves `perpendicular` i `etiqueta` a `plantilles/dibuixos.js`). 09: bus nou, NUMA amb xarxa al mig, la diapo «a qui ho dic?».
- Tots quatre pendents del sí de l'usuari.

## 9-12 (sisena volta)

- 08: zoom a la 7 i la 8 (opció `talla` de `dibuixos.js`), fletxes `ressalta` amb `p->ant`/`p->seg`, tram final recte a les fletxes perpendiculars.
- 07: títol de la 2 amb la pregunta, plat corall a dalt, `{` del pragma a la mateixa línia (l'usuari ho vol, no compila), `if`/`else` a la 7 i la 9.
- Pendents del sí: els quatre posts.

## 9-12 (setena volta)

- 06: 13 imatges (regla en dues), `nullptr` com a quadrat ratllat a la recursivitat, `sum` al codi.
- 09: dues fletxes corall entre bus i memòria, sense línies de la xarxa quan hi ha missatges, directori amb l'estat de la línia i el 0/1 explicats.

## 10-12 (vuitena volta)

- 06: zoom amb línies (`zoom` a `data-arbre`), `int esq`/`int dret`/`return esq + dret`, nullptr amb una ratlla, subbranques.
- 07: comentari a dalt del codi de la 7, títol de la 9 amb aire. 08: zoom al 2026 a la 4, fletxes velles discontínues, regla sense frases d'entrada. 09: la 3 sense «i si».

## 10-12 (novena volta i repàs final)

- 06: sub-branques; «NO» amb fons corall; amb quadrats nullptr el camp del node queda en blanc; la 8 només el subarbre del 12 (el 14 retorna 2).
- 07: els comentaris del codi de la 7, just abans de l'if i de l'else.
- 08: la 4 amb zoom out (es veuen el 2025 i el 2027); creus al mig de la fletxa vella i per sobre; la regla en una sola targeta amb dos codis i dos dibuixos.
- 09: variable A en lloc de X; la 2 amb el C3 fent BusRd A; la 5 amb dues fletxes; la 6 amb tres paràgrafs; peu de foto amb 8 cores.
- Programats el 10-12 a Instagram (4:5, peu.txt, 12:00 PM, sense etiqueta d IA) i marcats «Programat» a publicar.md. Comprovats al calendari de scheduled_content.
