# PAR · Snooping o directori (felicitar l'any a tothom)

Carrusel de la sèrie de temari, per al 31 de desembre. Surt de PAR 4.1 (UMA i NUMA), 4.4 «Mecanismes de coherència: snooping vs directori» i 4.8 (bits de presència). Un sol exemple a tot el post: un core escriu la dada X, i dos més en tenen còpia.

**A programar** per al dijous 31-12-2026 a les 12:00.

1. Portada: «Felicites l'any nou a tothom… i el bus COL·LAPSA», 8 cores, fletxes per tot arreu i un sol «Bon any nou!».
2. En una UMA, tots els cores comparteixen el bus. «core», «cache» i «bus» escrits a fora; la memòria a tota l'amplada.
3. Per anar més ràpid, cada core es guarda còpies a la seva cache: el C3 ja en té, el C2 la demana (`BusRd`). I si el C0 vol escriure?
4. Quan un core escriu, les còpies dels altres ja no valen. El C0 no sap qui en té.
5. Amb snooping, totes les caches escolten el bus (`BusRdX`).
6. Però amb 8 cores, el bus COL·LAPSA: massa missatges alhora.
7. La solució: una NUMA, amb la xarxa al mig; la N vol dir no uniforme.
8. Però sense bus, a qui ho dic? (interrogants a sota de les fletxes). Cal portar el control de qui té cada còpia.
9. Per això, un directori: la línia i el seu estat (M, S, U) enganxats, «l'estat és de tota la línia», i què vol dir un 1 i un 0.
10. Ara l'avís només va a qui TOCA, amb el bit de cada node a fora de la caixa.
11. Compara: UMA amb snooping (col·lapsa) a dalt i NUMA amb directori (escala) a baix.
12. Sense número: «Felicita l'any només a qui toca: mira't el T4 de PAR a».

Els dibuixos són d'aquest mateix `carrusel.html`: `data-uma` (cores i caches, el bus i la memòria a baix; missatges, difusió i caos), `data-numa` (quatre nodes al voltant de la xarxa, amb els bits de presència) i `data-directori` (una entrada del directori).

```bash
node Xarxes/plantilles/genera.mjs Xarxes/posts/09-par-bon-any-directori --fletxa --mira
```

## Peu de foto

> Per què 8 cores no van 8 vegades més ràpid? Spoiler: s'estan felicitant l'any pel bus 🥂👇
>
> Quan un core escriu, les còpies de les altres caches s'han d'invalidar: és la coherència de cache. Amb snooping, l'avís va a tothom, i això no escala. Amb un directori, cada línia sap qui en té còpia, i només s'avisa qui toca.
> Llisca i mira la diferència 👉
>
> UMA, NUMA i coherència de cache: tot el T4 de PAR, explicat pas a pas, a aularibit.cat (enllaç a la bio).
>
> Projecte independent de la FIB i la UPC.
>
> #FIB #UPC #informàtica #enginyeria #estudiants #apunts #programació
