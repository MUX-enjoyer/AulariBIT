# PRO2 · Quantes boles necessita l'arbre? (recursivitat en arbres)

Carrusel de la sèrie de temari, per a la setmana de Nadal (quan es vesteix l'arbre). Surt de PRO2 7.10 (`node_arbre`, `segE`, `segD`, `nullptr`, les operacions recursives com `mida`). Un sol exemple a tot el post: l'arbre 8 (4 (2, ·), 12 (·, 14)), amb forma d'avet (les branques de fora, 4-2 i 12-14, més llargues que les de dins). Té 5 nodes i 6 `nullptr`: a cada `nullptr` hi penja una bola, i la funció `boles(p)` les compta (retorna 1 per a cada `nullptr` i suma les dues branques). En total, 6 boles.

**A programar** per al dimarts 22-12-2026 a les 12:00. Fins al 9-12 era «desmuntar l'arbre», després «muntar-lo amb plantar» després «comptar fulles»; el 9-12 (cinquena volta) es va quedar en comptar els `nullptr` (les boles), amb la recursivitat de dalt cap a baix i la tornada.

1. Portada: «Quantes BOLES necessita el teu arbre de Nadal?», amb l'avet sencer (estrella, sis boles i tronc).
2. Com funciona un arbre per dins? Un node gran amb `segE`, `info` i `segD` a dins; el text, en llista.
3. Si un punter val `nullptr`, vol dir que a sota no hi ha res: un node pot tenir els dos fills, només un, o cap.
4. Però el programa només veu l'arrel (sense boles): no sabem quantes en calen.
5. La idea: cada branca és un arbre més petit, i a dins hi ha subbranques (encerclades també).
6. Des de l'arrel NO ho puc saber, he de baixar (`int esq = …; int dret = …;`). La crida inicial `boles(arrel)` i les crides als fills, de la cantonada de dalt i per fora; cada `nullptr`, un quadrat ratllat.
7. Quan arribem a baix, és fàcil calcular-ho: zoom d'un `nullptr` de la dreta (sota el 14) al `nullptr` gran, amb una sola ratlla; la crida arriba i torna 1. «És el cas base», a part.
8. Després tornem: zoom al subarbre dret (8-12-14), punters apagats i el número a sobre; la tornada surt de la cantonada del fill (`return esq + dret;`).
9. Al final, l'arrel retorna el total a `boles(arrel)`; a sota, només «El nostre arbre necessita 6 boles».
10. La regla (1): cas base, amb el codi i el dibuix del `nullptr`.
11. La regla (2): si no, suma; només les tornades dels fills i la del pare cap amunt.
12. El codi sencer amb el dibuix (`int esq`, `int dret`, `return esq + dret;`).
13. Sense número: «Aprèn a vestir l'arbre de Nadal amb el T7 de PRO2 a».

L'arbre és un dibuix d'aquest mateix `carrusel.html` (`data-arbre`, amb `avet`, `nuls`, `boles`, `arrel`, `branques`, `crides`, `torna`, `main`, `puja`, `senseRestes`, `lupa` i `lupaNul`); el cas base és `data-nul`; el node gran és `data-node`.

```bash
node Xarxes/plantilles/genera.mjs Xarxes/posts/06-pro2-boles-arbre --fletxa --mira
```

## Peu de foto

> El programa no veu l'arbre, només l'arrel. Com pot saber quantes boles hi caben? 🎄👇
>
> En un arbre binari amb punters, cada branca és un arbre més petit. Per comptar les boles fem servir la recursivitat: cada node ho pregunta als seus dos fills; a baix de tot la resposta és fàcil (un nullptr, una bola), i després cada node retorna la suma cap amunt fins a l'arrel.
> Llisca i mira-ho pas a pas 👉
>
> Arbres, punters i recursivitat en C++: tot el T7 de PRO2, explicat pas a pas, a aularibit.cat (enllaç a la bio).
>
> Projecte independent de la FIB i la UPC.
>
> #programació #cplusplus #informàtica #enginyeria #FIB #UPC #estudiants #apunts
