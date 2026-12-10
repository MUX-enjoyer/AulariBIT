# PRO2 · Treure un node d'una llista doblement enllaçada

Carrusel de la sèrie de temari, per a l'última setmana de l'any. Surt de PRO2 7.8 (`node_llista`, `primer_node`, `ultim_node`, `eliminar`) i 7.9 (`treu_node`). Un sol exemple a tot el post: una llista doblement enllaçada amb tres anys (2025, 2026, 2027), de la qual traiem el 2026, l'any que s'acaba.

**A programar** per al dimarts 29-12-2026 a les 12:00. Refet el 9-12: la primera versió (l'error de `p = p->seg` després del `delete`) és a `../../pendents/pro2-use-after-free/`.

1. Portada: «Treure un node és FÀCIL… si saps quines fletxes moure» (els arcs surten i arriben de dalt a baix).
2. Cada node de la llista té tres parts: el `struct` i, en llista, `info`, `seg` i `ant`.
3. Si n'ajuntem uns quants, tenim una llista: un punter a cada punta (`primer_node`, `ultim_node`) i els extrems a `nullptr`.
4. Des d'un node, arribes als seus veïns: zoom al 2026, amb `p->ant` i `p->seg` escrits al costat de les fletxes.
5. Volem treure el 2026, ara que s'acaba: `delete p;   // i ja està?`
6. Què passaria si féssim `delete`? La llista queda trencada; si hi accedim, el més normal és que peti.
7. Per això, primer cal canviar les fletxes: zoom al 2025 i el 2026 (el 2027 no es veu), `p->ant` i `p->seg` ressaltades i la fletxa vella discontínua i la nova `p->ant->seg`; es veu l'inici del 2027.
8. Després, el següent també: zoom al 2026 i el 2027, amb `p->seg`, `p->ant` i la fletxa nova `p->seg->ant`.
9. Llavors ja podem fer `delete`, sense por que peti.
10. La regla, amb un dibuix a cada targeta.
11. Sense número: «Aprèn a treure nodes sense trencar la llista amb el T7 de PRO2 a».

Els nodes són `data-nodes` de `../../plantilles/dibuixos.js`.

```bash
node Xarxes/plantilles/genera.mjs Xarxes/posts/08-pro2-treure-nodes --fletxa --mira
```

## Peu de foto

> Si fas el delete abans d'hora, el programa peta… o pitjor: sembla que funciona. L'ordre bo, aquí 🎆👇
>
> En una llista doblement enllaçada, cada node sap quin és l'anterior i quin el següent. Per treure'n un del mig, els veïns se'l salten i, després, el delete.
> Llisca i mira-ho fletxa a fletxa 👉
>
> Llistes, punters i memòria dinàmica en C++: tot el T7 de PRO2, explicat pas a pas, a aularibit.cat (enllaç a la bio).
>
> Projecte independent de la FIB i la UPC.
>
> #programació #cplusplus #informàtica #enginyeria #FIB #UPC #estudiants #apunts
