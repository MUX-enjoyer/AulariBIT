# Sobrant del false sharing (03)

El que es va fer o proposar per al post del false sharing i no es va fer servir. Pot servir per a un altre post o per a una story.

- `portada-no-dona-error.png`: portada alternativa, «No dona cap error, però et FRENA el codi paral·lel», amb el gràfic d'eficiència. Es fa amb la secció `data-fitxer` de `../../posts/03-par-false-sharing/carrusel.html`.
- **Ganxos descartats com a portada:**
  - «Dues variables DIFERENTS i els teus threads es barallen igual»: li va agradar com a explicació, no com a ganxo. Ja és al text de la 6.
  - «Més threads i el codi va MÉS LENT? Culpa del false sharing»: ara és la primera frase del peu de foto.
- **Mesura amb dos threads al mateix nucli** (`OMP_PROC_BIND=close` sense `OMP_PLACES`): el temps creix a cada pas, però poc (0,18 → 0,24 → 0,31 → 0,33 s), perquè comparteixen la cache. Pot servir per explicar per què el false sharing fa més mal entre nuclis diferents. El programa és `../../posts/03-par-false-sharing/mesura.c`.
- **Comptar les invalidacions de debò** amb `perf`, per a un «abans i després» amb números (al post només s'expliquen).
