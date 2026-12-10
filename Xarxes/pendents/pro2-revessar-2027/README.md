# PRO2 · Revessar una llista (arriba el 2027)

Carrusel de la sèrie de temari, per a l'última setmana de l'any. Surt de PRO2 7.9 «`revessar`: girar la llista». Un sol exemple a tot el post: la llista 7, 2, 0, 2, que girada fa 2, 0, 2, 7.

**A programar** per al dimarts 29-12-2026 a les 12:00.

1. Portada: «Gira la llista… i arriba el 2027», amb `l.revessar();` i la llista girada (2, 0, 2, 7).
2. Tenim la llista 7, 2, 0, 2, i la volem girar: des de fora, un `new` i un `delete` per element; des de dins, n'hi ha prou de girar les fletxes, sense crear ni esborrar cap node.
3. Cada node intercanvia `ant` i `seg` (`swap`): les fletxes del 7 no es mouen, només canvia quina és quina.
4. I passem al següent, que ara és a `ant` (`n = n->ant`).
5. Quan `n` arriba a `nullptr`, tots estan girats; però `primer_node` encara apunta al 7.
6. Per acabar, `primer_node` i `ultim_node` s'intercanvien: seguint els `seg`, 2, 0, 2, 7.
7. Tot junt: el codi dels apunts; cost lineal i sense memòria extra.
8. Sense número: «Comença el 2027 amb el T7 de PRO2 a».

Els nodes són `data-nodes` de `../../plantilles/dibuixos.js`, amb `etiquetes` (els noms dels camps, que es giren) i `compacte`.

```bash
node Xarxes/plantilles/genera.mjs Xarxes/posts/08-pro2-revessar-2027 --fletxa --mira
```

## Peu de foto

> Per girar una llista no cal tornar-la a construir: n'hi ha prou que cada node intercanviï les seves fletxes. 🔄
>
> En una llista doblement enllaçada, cada node fa swap del seu ant i el seu seg, i al final primer_node i ultim_node s'intercanvien. Cap new, cap delete i una sola volta.
> Llisca i mira-ho pas a pas 👉
>
> Tota la implementació d'estructures amb punters, explicada pas a pas, a aularibit.cat (enllaç a la bio).
>
> Projecte independent de la FIB i la UPC.
>
> #programació #cplusplus #cpp #informàtica #enginyeria #FIB #UPC #estudiants #apunts
