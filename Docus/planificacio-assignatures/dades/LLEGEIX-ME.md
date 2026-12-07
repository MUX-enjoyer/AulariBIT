# Catàleg per al programa implementador

`cataleg.json` és un índex derivat dels tres Markdown principals. Inclou 32 temes, 96 grups conceptuals i 99 exercicis amb enunciat, solució i els camps disponibles. Els complements tenen referències pròpies; els problemes integradors no s’extreuen en aquesta versió. No és una base de dades completa del curs ni un corrector executable.

Regeneració des de l’arrel del repositori:

```sh
python Docus/planificacio-assignatures/dades/genera-cataleg.py
```

Edita primer els Markdown i regenera el catàleg. El generador verifica identificadors duplicats, referències conceptuals desconegudes i exercicis sense enunciat o solució. Les línies són punts d’entrada al document, no identificadors persistents. Usa `id` com a clau estable.

## Contracte d’importació

- `versio` indica la versió del format, no el quadrimestre acadèmic.
- `estat` declara que és una especificació pedagògica.
- `assignatures[].elements[].tipus` és `tema`, `concepte` o `exercici`.
- `tema` relaciona un concepte o exercici amb el bloc corresponent.
- `conceptes` conté només les referències explícites del camp conceptual; no infereix domini ni corregeix automàticament una associació massa àmplia.
- Els camps absents són informació pendent. No substituir-los per dades inventades.
- `corrector_implementat=false` no es pot convertir en veritable només perquè existeix una solució de referència.
- Les pistes genèriques del banc inicial continuen marcades com `pistes_pendents`. Les ampliacions desenvolupen pistes concretes, però requereixen una vinculació pedagògica explícita abans d’importar-les com a variants.

Les solucions i pistes restringides no han d’anar dins un JSON públic descarregat pel client si la implementació exigeix control d’accés. Aquest fitxer és per a producció de contingut; l’API pública ha de seleccionar els camps que pertoquin. Saneja Markdown/HTML en renderitzar i valida les dades importades. L’exportació no assigna rutes definitives, subscripcions ni resultats d’estudiants.
