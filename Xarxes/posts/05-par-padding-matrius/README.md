# PAR · Padding a les matrius

Carrusel de la sèrie de temari, continuació del false sharing (03). Surt de PAR 5.7 «Padding contra el false sharing» (les matrius). Un sol exemple a tot el post, el dels apunts: `int M[4][6]`, una fila per thread, línies de 4 `int` (16 bytes, com al 03) i 2 columnes de padding.

**A programar** per al dijous 17-12-2026 a les 12:00.

1. Portada (Paral·lelisme): «Com MALGASTAR memòria perquè el codi vagi millor», amb el preu i el premi: +33 % de memòria, −56 % de temps (8 threads), sense llegenda.
2. Repartim una matriu per files: el codi complet (cada thread dobla la seva fila) i la matriu. Cada thread només canvia la seva fila; sembla que no hi ha false sharing…
3. Però mirem com es guarda la matriu a memòria: les files seguides, i les línies que no coincideixen amb les files.
4. I la línia de cache queda partida: només les files 0 i 1, amb la línia 1 compartida (corall).
5. La solució: afegir espai perquè cada fila ocupi línies senceres. La fórmula general (`CL` bytes per línia, `ELEMS = CL / sizeof(int)`, `PAD = ELEMS - COLS % ELEMS`), explicada breument a baix, i una fila de 6 + 2 (el que falta, amb un guió).
6. Sense padding: el codi i la matriu. P0 i P1 es barallen per una línia, P2 i P3 per una altra: false sharing.
7. Amb padding: el mateix codi amb el càlcul sencer (`COLS`, `CL`, `ELEMS`, `PAD`) i la matriu, amb «padding» a la dreta, de costat amb la 6. Sense `alignas`: s'assumeix que la matriu comença alineada.
8. Ara cada fila té les seves línies: la memòria amb el padding.
9. Abans i després: els temps mesurats (en ms), 33 % més de memòria i 2,3 vegades més ràpid amb 8 threads.
10. Sense número: «Aprèn a malgastar recursos de forma eficient al T5 de PAR a», l'imagotip i el mateix gràfic que el final del 03 (una mica més petit i tot més amunt, perquè respiri).

Els threads fan servir `"colors": "distints"` de `dibuixos.js` (indi clar, corall clar, indi mitjà i sorra), perquè es distingeixin més que amb els tons d'indi.

La matriu és `data-matriu` de `../../plantilles/dibuixos.js` (el `DibuixMatriu` de la web a mida d'Instagram); la memòria en fila, `data-iteracions`.

```bash
node Xarxes/plantilles/genera.mjs Xarxes/posts/05-par-padding-matrius --fletxa
```

## Les dades (la 8)

Mesurades el 9-12-2026 al mateix portàtil que el 03 (AMD Ryzen 7 8840HS, 8 nuclis) amb `mesura.c`, `OMP_PLACES=cores OMP_PROC_BIND=spread`: una fila per thread, i cada thread incrementa la seva fila 20 milions de vegades. És l'exemple dels apunts multiplicat per 4, perquè la línia real és de 64 bytes (16 `int`): 24 columnes (línia i mitja) i 8 de padding. Al post, cada thread dobla la seva fila (`M[i][j] *= 2`); a la mesura, la incrementa moltes vegades: el patró d'accés és el mateix. La feina de cada thread és fixa, així que l'ideal és que el temps no canviï. El millor de 5 execucions.

| threads | sense padding | amb padding |
|---|---|---|
| 1 | 0,147 s | 0,147 s |
| 2 | 0,352 s | 0,154 s |
| 4 | 0,394 s | 0,178 s |
| 8 | 0,538 s | 0,237 s |

Memòria: 32 columnes en lloc de 24 (+33 %). Amb 16 threads (dos per nucli) surt 0,575 s / 0,480 s: no es fa servir.

## Peu de foto (proposta)

> Cada thread té la seva fila… i tot i així es barallen. 🤔
>
> La matriu es guarda fila a fila, i si una fila no omple línies de cache senceres, el final d'una i el principi de la següent cauen a la mateixa línia: false sharing.
> La solució és afegir columnes que no fas servir per a res. Un 33 % més de memòria, i més del doble de ràpid. Llisca 👉
>
> Tot el tema de descomposició de dades, explicat pas a pas, a aularibit.cat (enllaç a la bio).
>
> Projecte independent de la FIB i la UPC.
>
> #FIB #UPC #informàtica #enginyeria #estudiants #apunts #programació
