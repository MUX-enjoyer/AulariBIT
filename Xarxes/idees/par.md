# Idees de posts de PAR (temes 4 i 5)

Un concepte per post, amb la forma de `../plantilles/README.md`. Els ganxos són propostes: cap no es publica sense el sí de qui porta el compte. Entre parèntesis, el capítol d'on surt i el dibuix de la portada.

## Tema 5 · Descomposició de dades

1. **Block, cyclic o block-cyclic** (5.2–5.5). Primer esborrany a [../pendents/par-block-cyclic/](../pendents/par-block-cyclic/): massa dibuixos i massa coses donades per sabudes. Cal simplificar-lo, i millor després del false sharing.
2. **El residu del block** (5.2). L'últim thread s'emporta tot el que sobra (fins a `nt − 1` iteracions de més); repartint-lo d'un en un, la diferència és d'1.
   - «Per això l'últim thread **SEMPRE** acaba tard»
   - «14 iteracions, 5 threads… i un en fa **el triple**» (N = 14: P4 en fa 6 i els altres, 2)
3. **Files o columnes** (5.6). La matriu es guarda per files: repartir per columnes destrossa la localitat.
   - «El mateix codi, els mateixos threads… i per columnes va **MÉS LENT**»
   - «Files o columnes? Una de les dues et **CASTIGA** la cache»
4. **Padding** (5.7). Espai buit perquè cada thread tingui les seves línies de cache.
   - «Afegir memòria **BUIDA** fa el teu codi més ràpid»
   - «El truc que treu el false sharing: **no fer res**»

## Tema 4 · Arquitectures paral·leles

5. **False sharing** (4.3). Fet: [../posts/03-par-false-sharing/](../posts/03-par-false-sharing/). La coherència va per línies, no per variables: dues variables diferents a la mateixa línia, escrites per dos threads, es comporten com una de compartida.
   - «Dues variables **DIFERENTS**, i els threads es barallen igual»
   - «Per què 8 threads **NO** van 8 vegades més ràpid (i no és culpa teva)»
6. **First touch** (4.11). A NUMA, la pàgina va al node del primer thread que la toca: si inicialitzes en sèrie, tot acaba en un sol node.
   - «El `for` que fa **LENT** el teu programa és el que no és paral·lel»
   - «Qui inicialitza una dada decideix **ON VIU**»
7. **MSI pas a pas** (4.5–4.6). Què fa cada cache quan dos cores llegeixen i escriuen la mateixa dada: M, S, I.
   - «Saps què passa **DE VERITAT** quan dos cores escriuen la mateixa variable?»
8. **Test-and-set o test-and-test-and-set** (4.12). Esperar un lock fent test-and-set satura el bus; llegint primer, cada core espera a la seva cache.
   - «El teu lock **SATURA** el bus mentre espera»
9. **Snooping o directori** (4.4, 4.8). Avisar tothom de cada escriptura no escala; el directori només avisa qui té còpia.
   - «Per què un supercomputador **NO** pot cridar a tothom»
10. **UMA, NUMA o memòria distribuïda** (4.1). Comparació de les tres famílies.
   - «UMA, NUMA o distribuïda? La diferència en **30 segons**» (el mateix format que el 03: si funciona, en pot ser una sèrie)

## Ordre proposat

Primer els que enganxen més a qui fa PAR ara: false sharing (5), first touch (6) i files o columnes (3). El false sharing va abans que el padding (4), que n'és la solució; i el MSI (7), abans de snooping o directori (9).
