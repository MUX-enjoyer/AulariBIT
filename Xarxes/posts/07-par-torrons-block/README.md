# PAR · El residu del block (amb torrons)

Carrusel de la sèrie de temari, per a la vigília de Nadal. Surt de PAR 5.2 «Block» i «Block amb el residu repartit». Un sol exemple a tot el post, el dels apunts: N = 14 i nt = 5 (14 torrons entre 5 threads).

**A programar** per al dijous 24-12-2026 a les 12:00.

1. Portada: «Divideixes els torrons entre tothom… i algú se'n menja EL TRIPLE», amb la taula.
2. «Tenim 14 trossos de torró i som 5: quants en toquen per cap?»: `14 / 5 = 2` i `14 % 5 = 4`; els 4 que sobren, en corall, a la dreta.
3. Quan arriba l'últim…: el plat fa la volta a la taula (fletxes) i l'últim, molt pillo, es queda els 4 que sobraven (el plat corall, a dalt, on arriba la fletxa). N'acaba tenint 6, el triple!
4. Quan paral·lelitzem, ens passa el mateix: `#pragma omp parallel` amb `id`, `nt`, `BS`, `start` i `end`, i el torró amb la forquilla de cada thread; els 4 que sobren, sense amo.
5. Doncs farem que se'ls quedi l'últim: `if (id == nt - 1) end = N;`. P4 fa el triple de feina que la resta.
6. La solució, amb la taula: repartir els que sobren entre tots, més equitativa (encara que no perfecta).
7. Sense títol: `BS`, `res` i `start`/`end` amb un `if`/`else` (`id < res` en fan un de més), amb el torró.
8. Sense repartir: el codi sencer i el torró, sense text (de costat amb la 9).
9. Repartint d'un en un: el codi sencer (amb l'`if`/`else` de la 7) i el torró, sense text.
10. Sense número: «Aprèn a repartir bé els torrons de Nadal amb el T5 de PAR a».

Els torrons són un dibuix d'aquest mateix `carrusel.html` (`data-torrons`): una fila per persona o thread; els de més, en corall; els que sobren, discontinus en un plat a la dreta (`sobrenDreta`). També hi ha `data-taula` (la taula amb els plats) i `data-torro` (el torró tallat amb la forquilla de cada thread).

El `{` del `#pragma omp parallel` va a la mateixa línia per decisió de l'usuari (9-12), tot i que així no compila.

```bash
node Xarxes/plantilles/genera.mjs Xarxes/posts/07-par-torrons-block --fletxa --mira
```

## Peu de foto

> El teu codi OpenMP va lent i no saps per què? Potser un thread s'està menjant tots els torrons 🎄👇
>
> Quan paral·lelitzes un bucle amb OpenMP i el reparteixes en block, cada thread fa un tros seguit de N / nt iteracions. Però si N no és divisible per nt, el que sobra pot anar tot a l'últim thread, i tots els altres l'esperen.
> Llisca i mira com repartir-ho perquè ningú no en faci més d'un de més 👉
>
> Descomposició de dades i paral·lelisme amb OpenMP: tot el T5 de PAR, explicat pas a pas, a aularibit.cat (enllaç a la bio).
>
> Projecte independent de la FIB i la UPC.
>
> #FIB #UPC #informàtica #enginyeria #estudiants #apunts #programació #openmp
