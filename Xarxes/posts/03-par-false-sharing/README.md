# PAR · Què és el false sharing

Carrusel de la sèrie de temari. Surt de PAR 4.2 i 4.3 (el padding, del 5.7). Un sol concepte, explicat des de zero, i un sol exemple a tot el post: `int v[4]`, una línia de cache de 4 ints (com a la web), el core A escriu `v[0]` i el B, `v[1]`.

**Programat** a Instagram per al dijous 10-12-2026 a les 12:00 (des de la web, 13 imatges en 4:5).

El peu de foto del post programat ja és el nou (canviat el 9-12 des de instagram.com/scheduled_content).

El fil: el ganxo (et frena el codi paral·lel sense cap error) → més threads i va més lent? → la cache i per què cal la coherència → el cas: A escriu i la còpia de B s'invalida (Write-Invalidate) → per simplificar-ho, la coherència va per línies, i cada línia té un estat → s'invalida encara que no comparteixin dades → passa a cada escriptura (false sharing) → i a cada instrucció perdem temps: el flush → la solució → el padding, en codi.

1. Portada (etiqueta «Paral·lelisme»): «AIXÒ et frena el codi sense que te n’adonis», amb l'eficiència mesurada (100% · 14% · 10% · 4%).
2. Afegeixes threads… i va més lent?: els temps mesurats. Funciona bé, però amb més recursos tarda més. Per entendre-ho, cal mirar com funciona la memòria cache.
3. Cada core té la seva memòria cache: cache A, cache B, bus i memòria. Còpies per anar més ràpid; el problema: si un escriu, la còpia de l'altre queda vella. Cal mantenir la coherència.
4. Quan A escriu, la còpia de B s'invalida: la política Write-Invalidate (4.4). Encara sense estats.
5. Per simplificar-ho, la coherència es manté per l'amplada de línia de cache: la línia de `v` amb el lloc de l'estat (fletxa) i els tres estats: S (Shared), M (Modified), I (Invalid).
6. Això fa que s'invalidin encara que facin servir dades diferents: A treballa amb `v[0]` (M) i B amb `v[1]`, però com que estan a la mateixa línia, la cache de B s'invalida igual (I).
7. I això passa constantment: quatre passos, cada instrucció del color del seu thread. És el false sharing.
8. A cada instrucció, perdem temps: la línia passa de A a B (fletxa corall, sense dibuixar el bus). D'aquesta acció en diem flush.
9. Que cada thread treballi a la seva pròpia línia (una sota l'altra, amb «-» als espais buits). Espai buit entre elles: el padding.
10. Sense padding: el codi complet i la seva estructura (v[0]…v[3] a la mateixa línia).
11. Amb padding: el codi complet, comentat (`PER_LINIA` = 16 / sizeof(int), `v[nt * PER_LINIA]`, `v[id * PER_LINIA]++`), i la seva estructura (4 línies, un element a cada una). En l'exemple, 4 int per línia. La `{` va a la línia del `#pragma`, per decisió de l'usuari (GCC no ho compila).
12. Abans i després del padding: els temps mesurats sense i amb padding (la taula de sota). Sense padding: N invalidacions (cada instrucció invalida les línies de les altres caches). Amb padding: cap invalidació (en estar tots en línies separades, no hi ha false sharing).
13. Sense número: «Aprèn molt més sobre el false sharing al T4 de PAR a», l'imagotip i un gràfic que puja («el que saps» / «dies a aularibit.cat»).

Portada alternativa a `propostes/portada-b.png`: «No dona cap error, però et FRENA el codi paral·lel», amb el mateix gràfic.

## Les dades (la 1 i la 2)

Mesurades el 9-12-2026 en un portàtil amb un AMD Ryzen 7 8840HS (8 nuclis, 16 fils) amb `mesura.c`, un thread per nucli (`OMP_PLACES=cores`), com al dibuix (Core A, Core B): 400 milions de `v[id]++` en total, repartits entre els threads; el millor de 6 execucions.

| threads | temps (junts) | eficiència (portada) | temps (amb padding) |
|---|---|---|---|
| 1 | 0,18 s | 100 % | 0,088 s |
| 2 | 0,64 s | 14 % | 0,045 s |
| 4 | 0,45 s | 10 % | 0,026 s |
| 8 | 0,61 s | 4 % | 0,017 s |

Eficiència = T(1) / (threads × T).

No creix a cada pas (amb 4 va una mica més ràpid que amb 2), però sempre és molt més lent que amb 1. Amb dos threads al mateix nucli (`OMP_PROC_BIND=close` sense `OMP_PLACES`) creix a cada pas, però molt menys (0,18 → 0,24 → 0,31 → 0,33 s), perquè comparteixen la cache.

```bash
gcc -O2 -fopenmp mesura.c -o /tmp/mesura && OMP_PROC_BIND=close OMP_PLACES=cores /tmp/mesura
```

## Com es fa

Els estats, dins de la marca: S buida amb vora indi, M indi plena, I corall. Dibuixos de `../../plantilles/dibuixos.js`: `data-caches` (cores, caches amb l'estat, bus i memòria), `data-pingpong` (el pas a pas, amb els estats) i `data-iteracions` (la línia, amb `textos`, `sobre` i caselles buides per al padding).

```bash
node Xarxes/plantilles/genera.mjs Xarxes/posts/03-par-false-sharing --fletxa
```

## Peu de foto (proposta)

> Més threads i el programa va MÉS LENT? 🐢
>
> No dona cap error: és el false sharing.
>
> La coherència de cache va per línies, no per variables. Si dos threads escriuen variables diferents que són a la mateixa línia, cada escriptura invalida la còpia de l'altre, i la línia ha de viatjar d'una cache a l'altra a cada instrucció.
>
> La solució és el padding: deixar espai buit perquè cada thread treballi a la seva pròpia línia. Ningú invalida la línia de ningú, i el codi torna a anar ràpid. Llisca i mira com es fa 👉
>
> Tot el tema de coherència de cache, explicat pas a pas, a aularibit.cat (enllaç a la bio).
>
> Projecte independent de la FIB i la UPC.
>
> #FIB #UPC #informàtica #enginyeria #estudiants #apunts #openmp #parallelcomputing #hpc

Hashtags comprovats el 9-12: #openmp (676 posts), #parallelcomputing (2.062), #hpc (181.833).
