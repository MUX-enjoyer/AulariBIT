# PAR · Block, cyclic o block-cyclic

Carrusel de la sèrie de temari. Surt de PAR 5.2 a 5.5 (descomposició de dades). És una comparació: el mateix vector de 16 iteracions, 4 threads i 4 elements per línia de cache a tot el post, i el bucle triangular (la iteració `i` costa `i + 1`) per al balanceig. Els totals són els de 5.5: block 10 · 26 · 42 · 58, cyclic 28 · 32 · 36 · 40.

**Esborrany, aparcat:** massa ambiciós (es perd entre els dibuixos); el false sharing va primer, al 03. **Abans:** el ganxo, les frases i el peu de foto són propostes, pendents del sí de qui publica.

1. Portada: «Block, cyclic o block-cyclic? La diferència en 30 SEGONS», amb les tres files d'iteracions.
2. Amb block, cada thread agafa un tros seguit: codi i fila amb les línies de cache (cap de compartida). Bona localitat.
3. Però si les iteracions no costen igual…: el `for` triangular, les barres i la feina de cada thread (P3 58, en corall). P3 marca el temps i els altres s'esperen.
4. Amb cyclic, les reparteixes per torns: barres i feina de 28 a 40. Equilibrat.
5. Però cada línia de cache la toquen tots: `a[i] = f(i)` i les quatre línies en corall. False sharing.
6. Amb block-cyclic, blocs de BS per torns: BS = 3 (línies compartides) i BS = 4, com la línia (cap). BS gran, localitat; BS petit, balanceig.
7. Compara (etiqueta corall): taula ✓ / ✗ / ≈ i la regla del 5.5 (cost uniforme, block; irregular, block-cyclic alineat).
8. Sense número: «Aprèn molt més sobre com repartir les dades al T5 de PAR a» i el terminal.

A la 6, per veure l'alineació calen 2 threads (com a la web, 5.4): amb 4 threads i BS = 4, block-cyclic seria igual que block. A la taula, la columna de block-cyclic és la versió alineada.

## Com es fa

El dibuix de les iteracions és `data-iteracions` de `../../plantilles/dibuixos.js` (el `DibuixIteracions` de la web a mida d'Instagram: quatre tons d'indi per thread, barres de cost, línies de cache). La taula de la 7 té l'estil al mateix `carrusel.html`.

```bash
node Xarxes/plantilles/genera.mjs Xarxes/pendents/par-block-cyclic --fletxa
```

## Ganxos (tria'n un)

- **A** (el posat): «Block, cyclic o block-cyclic? La diferència en **30 SEGONS**».
- **B**: «4 threads, el mateix bucle… i **3** es passen l'estona esperant» (la portada, amb les barres del block i P3 en corall).
- **C**: «Repartir per torns pot fer el teu codi **MÉS LENT**» (la portada, amb la fila cyclic i les quatre línies en corall).

## Peu de foto (proposta)

> Block, cyclic o block-cyclic? La diferència en 30 segons ⏱️
>
> Block: bona localitat, però si les iteracions no costen igual, un thread fa tota la feina.
> Cyclic: equilibra la feina, però totes les línies de cache acaben compartides (false sharing).
> Block-cyclic: el punt mig. Tria bé la BS i tens el millor de tots dos.
>
> Tot el tema de descomposició de dades, explicat pas a pas, a aularibit.cat (enllaç a la bio).
>
> Projecte independent de la FIB i la UPC.
>
> #FIB #UPC #informàtica #enginyeria #estudiants #apunts #openmp #parallelcomputing #hpc

Els hashtags nous (#openmp, #parallelcomputing, #hpc) encara no estan comprovats al cercador d'Instagram.
