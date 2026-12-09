# Planificació de les assignatures

Proposta del 4-10-2026 de temes, lliçons i exercicis per a EDA, PRO2 i IC. La fem servir com a mapa de partida, no com a norma: l'estat real és a `Material/`, a [exercicis-interactius.md](../exercicis-interactius.md) i al codi. Si es contradiuen, té raó el material publicat.

## Estat

| Assignatura | Especificació | Temes proposats | Apunts a `Material/` | Pràctiques |
|---|---|---:|---|---|
| Estructures de Dades i Algorismes | [eda.md](eda.md) | 8 | 7 temes, 33 capítols | cap |
| Programació 2 | [pro2.md](pro2.md) | 10 | 8 temes, 46 capítols | 10 (tema 7) |
| Introducció als Computadors | [ic.md](ic.md) | 14 | 6 temes, 24 capítols | cap |

PAR no hi és: no en tenim cap planificació d'aquest tipus, i els apunts són a `Material/par/`. Els nombres de temes proposats i els de `Material/` no coincideixen perquè cada assignatura s'ha organitzat a la seva manera.

Cada especificació té conceptes agrupats, lliçons, exercicis amb enunciat i solució, i un problema integrador per tema. Els 99 exercicis són un banc inicial propi, no una cobertura exhaustiva d'un curs. Els integradors necessiten revisió docent abans de publicar-se.

## Què hi ha

- [FONTS.md](FONTS.md): d'on surt cada cosa, versions, errors i buits.
- [VALIDACIO.md](VALIDACIO.md): comprovacions fetes el 4-10-2026 i què no demostren.
- [ic-von-neumann.md](ic-von-neumann.md): sis esquemes d'IC, traces resoltes i 12 exercicis addicionals. El prototip és a [visuals/von-neumann.html](visuals/von-neumann.html) (una màquina didàctica pròpia, no SISC/SISA).
- [Lliçons de PRO2](desenvolupament/pro2-llicons.md) i [lliçons d'IC](desenvolupament/ic-llicons.md): exemples resolts i activitats noves.
- [Catàleg JSON](dades/cataleg.json) i [com regenerar-lo](dades/LLEGEIX-ME.md): índex derivat dels Markdown, amb identificadors estables.

## Dependències entre assignatures

```mermaid
flowchart LR
  PRO1[Prerequisits de PRO1] --> P[PRO2: contractes i contenidors]
  P --> PR[PRO2: recursivitat i arbres]
  PR --> M[PRO2: memòria i implementacions]
  PR --> EA[EDA: anàlisi i dividir i vèncer]
  P --> ED[EDA: diccionaris i heaps]
  ED --> EG[EDA: grafs]
  EA --> EB[EDA: backtracking]
  EG --> EB
  B[Aritmètica i bits] --> IC[IC: circuits i processadors]
```

És una proposta de prerequisits conceptuals, no el graf oficial de matrícula de la FIB. IC té un itinerari propi: comparteix amb la resta el patró de traçador, però no el model dels exercicis de C++.

## Què falta

- Revisió docent i drets de publicació dels recursos de tercers.
- Documentació exacta de SISA/SISC i de les versions docents actuals.
- Confirmar el projecte i les capçaleres del quadrimestre de PRO2 que es vulgui cobrir.
- Pràctiques d'EDA, d'IC i de la resta de PRO2, i els seus correctors.
