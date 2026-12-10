# PAR · Test-and-set o test-and-test-and-set (les campanades)

Carrusel de la sèrie de temari, per al 31 de desembre. Surt de PAR 4.12 «Sincronització de baix nivell» (test-and-set i test-and-test-and-set). Un sol exemple a tot el post, el cronograma dels apunts: Core 0 té el lock i la resta espera.

**A programar** per al dijous 31-12-2026 a les 12:00.

1. Portada: «Tothom esperant les campanades… i el bus COL·LAPSA», amb el cronograma del test-and-set (el bus ple de trànsit).
2. Un lock es fa amb test-and-set: el codi dels apunts; `t&s` llegeix i escriu un 1 en un sol pas, i si ja hi havia un 1, ho tornem a provar.
3. Però cada intent és una escriptura: demana la línia pel bus i invalida les còpies dels altres.
4. I com més threads esperen, PITJOR: el bus no para, i qui té el lock també el necessita.
5. La solució: primer mirar, després provar (test-and-test-and-set): mentre és ocupat, cada thread llegeix la seva còpia, sense bus.
6. Ara el bus només treballa quan toca: quan s'allibera, tothom torna a llegir i prova un `t&s`.
7. La regla: amb test-and-set, cada intent surt al bus; amb test-and-test-and-set, espera llegint i prova quan toca.
8. Sense número: «Acaba l'any sense col·lapsar el bus: mira't el T4 de PAR a».

El cronograma és un dibuix d'aquest mateix `carrusel.html` (`data-crono`), com el `DibuixCronograma` dels apunts.

```bash
node Xarxes/plantilles/genera.mjs Xarxes/posts/09-par-campanades-lock --fletxa --mira
```

## Peu de foto

> Esperar també costa: depèn de com esperis. 🔔
>
> Un spinlock amb test-and-set escriu a cada intent, i cada escriptura surt al bus i invalida la cache dels altres. Amb test-and-test-and-set, els threads esperen llegint la seva còpia i només proven quan el lock s'allibera.
> Llisca i mira la diferència 👉
>
> Tot el tema d'arquitectures paral·leles, explicat pas a pas, a aularibit.cat (enllaç a la bio).
>
> Projecte independent de la FIB i la UPC.
>
> #FIB #UPC #informàtica #enginyeria #estudiants #apunts #programació
