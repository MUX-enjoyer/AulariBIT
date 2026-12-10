# PRO2 · Les fuites de memòria

Carrusel de la sèrie de temari. Surt de PRO2 7.2 «Memòria dinàmica» (la dada orfe i la taula d'errors). Un sol concepte: què passa quan deixes de fer servir un punter i la dada es queda a la memòria. Un sol exemple a tot el post: la funció dels apunts que fa `new int(3)`, que aquí es diu `fuita()`.

**A programar** per al dimarts 15-12-2026 a les 12:00.

1. Portada (PRO2): «El teu programa es MENJA la memòria», amb el codi (`while (true) fuita();`) i l'error del terminal, en una targeta amb mossegades a la cantonada (i molles).
2. Quan fas `new`: el `main` crida `fuita`; `p` a la pila de crides i el 3 es crea a la memòria dinàmica.
3. Però quan acaba `fuita`, `p` s'esborra: el 3 es queda sense punter, has perdut on és i no el podràs alliberar mai (fuita).
4. Un cop no és greu…: `while (true) fuita();` dins del `main`; com més temps funciona, més memòria es menja.
5. Però quan s'acaba la memòria, PETA (en bloc corall): només el terminal (a la mida del text). Quan s'arriba al límit del sistema operatiu, `new` llança `bad_alloc` i el programa s'atura; el sistema recupera tota la memòria (fins i tot les fuites).
6. Posar-lo a `nullptr` tampoc l'esborra: `p = nullptr` només treu la fletxa (la que hi havia, discontínua i amb una creu corall); el 3 continua sent una fuita.
7. Per solucionar-ho, fes `delete` abans de perdre el punter (sense `p = nullptr`, per no liar): la fletxa es queda (en corall: apunta a una dada que ja no hi és) i el 3, amb una creu sencera. «Quan acabi la funció `fuita`, no quedarà res a la memòria dinàmica.»
8. La regla, amb el mateix dibuix a cada targeta: cada `new`, exactament un `delete` (fletxa corall i el 3 esborrat); i perquè no se't perdi cap dada, allibera-la abans de perdre l'últim punter (`delete p;` primer i `p = nullptr;` després: la fletxa treta i el 3 esborrat).
9. Sense número: «Si no vols que el codi se't mengi la memòria, mira't el T7 de PRO2 a» i l'imagotip, amb el terminal «Aprèn a aularibit.cat».

L'error de la 1 i la 5 és el de debò: g++ i la memòria limitada amb `ulimit -v 200000` (sense límit, Linux sol matar el programa abans: «Killed»). La 1 en mostra les dues últimes línies.

Les mossegades són un SVG del mateix `carrusel.html` (`.mossegada`): cercles del color del fons que es mengen la targeta i la seva ombra, amb la vora indi només per sobre de la targeta.

```bash
node Xarxes/plantilles/genera.mjs Xarxes/posts/04-pro2-fuites --fletxa
```

## Peu de foto (proposta)

> Al principi no dona cap error… però cada vegada ocupa més, fins que peta. 🍪
>
> Una dada creada amb new viu fins que algú en fa delete. Si perds l'últim punter que hi arribava, ja no la podràs alliberar mai: és una fuita de memòria.
> Llisca i aprèn la regla perquè no et torni a passar 👉
>
> Tota la memòria dinàmica, explicada pas a pas, a aularibit.cat (enllaç a la bio).
>
> Projecte independent de la FIB i la UPC.
>
> #programació #cplusplus #cpp #informàtica #enginyeria #FIB #UPC #estudiants #apunts

Hashtags: els del 02, comprovats el 9-12-2026.
