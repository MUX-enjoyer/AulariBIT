# AulariBIT · PRO2

Normes pròpies de PRO2. Les generals dels capítols són a [Material/CLAUDE.md](../CLAUDE.md).

## Vocabulari

Un concepte, un nom, a tot el capítol.

- «comanda» (no «ordre»).
- «camí» per a on és un fitxer (no «adreça»: és per a la memòria).
- «*linker*» (no «enllaçador»).
- «capçaleres» o *headers*.
- «biblioteca» (no «llibreria»).
- «referència indefinida (*undefined reference*)».
- «fitxer font».
- «el terminal», masculí.
- Al text, «espai a la memòria», «byte», «valor»; la «casella» és cosa del dibuix.

## Codi i diagrames

- Les funcions, sempre amb claus i el cos a la línia de sota (mai `bool empty() const { return …; }`). Un `if`/`for`/`while` d'una línia pot anar seguit i sense claus.
- Diagrames de memòria: les variables normals, amb el nom a dins (`valor: 'x = 5'`, `fuites={false}`); només els punters són fletxes.
- A piles, cues i llistes, el **final** es dibuixa com una caixa de dada però ratllada, perquè existeix a la memòria.

## Capítols d'estructures amb punters (tema 7)

- Introducció: on actuen les operacions (el cim, el primer, l'últim…) i per què això decideix la representació i el cost, amb un mini dibuix de les operacions en horitzontal.
- Atributs: explica per què hi ha cada un (per exemple, `mida` dona `size()` en Θ(1) a canvi de mantenir-la a cada operació). Es diu `mida`, no `altura`.
- Cada operació modificadora, en el seu apartat: idea general, codi i pas a pas propi (una línia per pas).
- Consultes una per una: text curt, mini dibuix si ajuda i mini fragment de codi.
- Diagrames: el punter d'una variable com `cim` entra per dalt del node (`costat: 'dalt'`), mai pel costat, perquè no es confongui amb els `seg`. Corall per al pas actual (`tipus: 'nova'`); discontínua per al que es desfà.
- La regla dels tres, curta: una taula del que fa cada operació amb la cadena i les privades de copiar i esborrar.
- El codi complet, al final (`## Tot junt`), no al principi.
