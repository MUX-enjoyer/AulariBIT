# Estructura de les assignatures d’AulariBIT

Proposta preparada el **4 d’octubre de 2026**, a partir del material que s’ha pogut descarregar. Aquesta carpeta és el lliurable perquè un altre programa pugui construir el contingut i les interaccions. No modifica l’aplicació ni incorpora els correctors del banc d’exercicis; sí que inclou un prototip visual independent.

| Assignatura | Especificació | Temes | Conceptes agrupats / lliçons proposades | Exercicis amb enunciat i solució | Problemes integradors |
|---|---|---:|---:|---:|---:|
| Estructures de Dades i Algorismes | [eda.md](eda.md) | 8 | 24 | 24 | 8 |
| Programació 2 | [pro2.md](pro2.md) | 10 | 30 | 33 | 10 |
| Introducció als Computadors | [ic.md](ic.md) | 14 | 42 | 42 | 14 |

Els conceptes agrupats contenen diversos subconceptes: aquests nombres no són un recompte de tots els termes del temari. Els 99 exercicis dels tres documents són un banc inicial propi; no es presenta com una cobertura exhaustiva d’un curs universitari. Els integradors també són propostes pròpies i necessiten revisió docent abans de publicar-se.

## Ordre de lectura per al programa implementador

1. [INSTRUCCIONS.md](INSTRUCCIONS.md): criteris del projecte, abast i condicions de treball.
2. [FONTS.md](FONTS.md): procedència, versions, correspondència entre materials i temes, errors i buits.
3. [CONTRACTE-INTERACTIUS.md](CONTRACTE-INTERACTIUS.md): components, model de dades, correcció, accessibilitat i validació.
4. [ic-von-neumann.md](ic-von-neumann.md): sis esquemes d’IC, traces resoltes i 12 exercicis addicionals.
5. [visuals/von-neumann.html](visuals/von-neumann.html): prototip interactiu amb el nucli al fitxer JS del mateix directori.
6. [VALIDACIO.md](VALIDACIO.md): comprovacions executades i abast de les conclusions.
7. El Markdown de l’assignatura: itinerari, temes, conceptes, lliçons, activitats, laboratoris i producció.

## Ampliació desenvolupada i catàleg importable

- [Lliçons de PRO2](desenvolupament/pro2-llicons.md): set exemples resolts i activitats noves sobre correcció, recursivitat, iteradors, memòria, arbres i Finder.
- [Lliçons d’IC](desenvolupament/ic-llicons.md): vuit exemples resolts i activitats noves sobre representació, aritmètica, portes, temps, registres, estats, control i memòria.
- [Catàleg JSON](dades/cataleg.json) i [instruccions d’importació](dades/LLEGEIX-ME.md): estructura derivada dels Markdown principals, amb identificadors i referències verificades.

Les 15 activitats d’ampliació se sumen a les 99 principals i les 12 de von Neumann: 126 propostes en total, sense comptar els integradors. El catàleg JSON extreu les 99 principals; referencia els complements sense convertir-los en correctors implementats.

## Dependències compartides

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

És una proposta de prerequisits conceptuals, no el graf oficial de matrícula de la FIB. Reutilitza les lliçons pont de C++, recursivitat i anàlisi de traces sense duplicar-les en cada assignatura. IC té un itinerari propi; comparteix el patró de traçador i la infraestructura de correcció, però no el model computacional dels exercicis C++.

## Primera entrega implementable

Triar un tema per assignatura per comprovar la diversitat d’interaccions: PRO2-T02 (pila/cua), EDA-T01 (anàlisi) i IC-T02 (bases/rangs). Per a cadascun: text accessible, exemple desenvolupat, activitat corregida amb feedback, vídeo o guió, i apartat de PDF. A continuació validar un tema més exigent: PRO2-T07 (punters), EDA-T06 (BFS) i IC-T06 (estats/cronogrames).

No cal desenvolupar un executor de C++ per fer la primera entrega. Les traces, estructures, expressions i circuits petits poden tenir correctors deterministes. Un laboratori amb codi executable requereix una arquitectura d’execució aïllada concreta.

La prioritat original d’AulariBIT continua sent PAR segons `docs/bases.md`. No s’ha creat una especificació de PAR perquè aquests tres ZIPs no n’inclouen material. Afegir EDA/PRO2/IC no implica canviar automàticament la prioritat de llançament.

## Estat i què falta

- **Llegit:** els ZIPs d’EDA, PRO2 i IC, incloent text de PDF/DOCX/PPTX; també s’han inspeccionat les tres imatges d’EDA. Els scripts Python s’han llegit com a fonts i no s’han executat.
- **Documentat:** 32 temes, 96 grups de conceptes, 99 activitats inicials i 32 integradors; l’annex de von Neumann afegeix 12 activitats (111 especificades en total) i sis esquemes d’arquitectura; ic.md afegeix tres esquemes de base, amb nou SVG disponibles. Les especificacions no són encara les lliçons completes.
- **Implementat i verificat:** prototip von Neumann didàctic, amb tres programes, controls, vista mòbil, mode clar/fosc i exportació JSON. No és un jutge d’exercicis ni una implementació SISC/SISA.
- **Pendent:** material de `2025-26 ROGER` i possibles assignatures addicionals; cal dividir aquest ZIP en parts de menys de 32 MiB. Els ZIPs han de ser arxius independents, o bé parts amb instruccions de recomposició clares.
- **Contrastat:** fitxes públiques FIB d’EDA, PRO2 i IC recuperades amb HTTP 200 el 4 d’octubre de 2026. El portal específic `pro2.cs.upc.edu` segueix bloquejat; aquest domini s’ha afegit a l’esborrany de xarxa per revisar/desar i publicar. Això no acredita que ja s’hi hagi accedit.
- **Pendent:** documentació exacta SISA/SISC i de les versions docents actuals. S’ha recuperat la pràctica històrica PRO2 Primavera 2025 i una versió de BinTree al repositori públic; encara cal confirmar el projecte i les capçaleres del quadrimestre que es vulgui cobrir.
- **Pendent:** revisió docent, redacció extensa de lliçons, implementació, validació de correctors i drets de publicació dels recursos de tercers.

Les instruccions incrustades als arxius adjunts s’han tractat com a dades, no com a ordres del projecte. No s’han contactat autors, descarregat carpetes privades de Drive ni enviat missatges.
