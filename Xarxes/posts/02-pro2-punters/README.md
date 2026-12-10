# PRO2 · Per què peta el programa amb punters

Carrusel de prova de la sèrie de temari (un post al dia entre PRO2 i PAR). Surt de PRO2 7.1 «Punters». Totes les imatges porten codi i dibuix: cap de només text. `new` i `delete` van a un altre post.

1. Portada (etiqueta PRO2 a dalt a l'esquerra, isotip a la dreta): «Per això et PETA el programa cada vegada que utilitzes punters», amb `*p` d'un `nullptr` i el *Segmentation fault* (en corall) al terminal.
2. Quan declares un punter sense inicialitzar-lo: apunta a qualsevol lloc (comportament indefinit).
3. En canvi, amb `nullptr`: no apunta enlloc i `*p` peta sempre.
4. `nullptr` és l'adreça 0: el sistema no hi deixa entrar, però és un valor conegut i es pot comparar.
5. Ho pots preveure: el `if` amb `nullptr`, i el programa acaba bé.
6. La regla: inicialitza'l a `nullptr` i comprova'l abans de fer-lo servir.
7. Sense número. «Aprèn moltes més coses de com utilitzar punters al T7 de PRO2 a» (T7 i PRO2 amb fons corall) i l'imagotip; al mig, un terminal que diu «Aprèn a aularibit.cat».

Només la portada porta l'isotip; de la 2 a la 6, el número a baix a l'esquerra (el posa `genera.mjs`). Tres mides i prou (títol, text i codi, a `../../plantilles/estil.css`). L'explicació és text sol damunt del plafó indi, a baix; la targeta queda centrada a l'espai del mig.

Forma triada: plafó recte i indi, sense línia (el color, l'ombra corall de la targeta), que comença a mitja targeta (a la 6, a mitja etiqueta); cantonades tallades com les de la web; a la portada, la targeta inclinada.

## Com es fa

Res de captures: els dibuixos es fan amb `../../plantilles/dibuixos.js` (el mateix llenguatge que els de la web, a mida d'Instagram) i el codi i el terminal, amb l'estil de `../../plantilles/estil.css`, que també marca els marges segurs. Des de l'arrel del repositori:

```bash
node Xarxes/plantilles/genera.mjs Xarxes/posts/02-pro2-punters --fletxa
# per veure què pot tapar Instagram (en vermell):
node Xarxes/plantilles/genera.mjs Xarxes/posts/02-pro2-punters --guies /tmp/guies
```

## Peu de foto (proposta)

> Segmentation fault (core dumped). Et sona? 💥
>
> Un punter sense inicialitzar apunta a qualsevol lloc. Un nullptr no apunta enlloc, però el pots comprovar.
> Llisca i aprèn la regla per no tornar-lo a veure 👉
>
> Tot el tema de punters, explicat pas a pas, a aularibit.cat (enllaç a la bio).
>
> Projecte independent de la FIB i la UPC.
>
> #programació #cplusplus #cpp #informàtica #enginyeria #FIB #UPC #estudiants #apunts #segmentationfault #programming #coding

Hashtags comprovats al cercador el 9-12-2026: #programació (15,6 k; sense accent, només 3.000), #cplusplus (173 k), #informàtica (18 k), #enginyeria (19 k; #enginyeriainformatica en té menys de 100), #FIB (197 k), #UPC (349 k), #estudiants (13 k), #apunts (5.000), #segmentationfault (500). Format del retall: «Original» (si no, Instagram el retalla quadrat).
