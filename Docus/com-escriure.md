# Com escriure un capítol

Guia per a qui escriu apunts a AulariBIT (en RogeR i els autors que vinguin). Si saps una mica de Markdown i de LaTeX, ja en saps prou.

## Com s'explica

L'objectiu: que ho entengui algú que no en sap res, sense que se li faci llarg.

- **No donis res per sentat.** Si fas servir una paraula o una idea, o ja s'ha explicat abans o l'expliques allà mateix. Si una cosa encara no s'ha vist (com es compila, què és una classe), no la facis servir per explicar-ne una altra.
- **L'ordre és el més important.** Primer el concepte (una introducció superficial), després un exemple molt bàsic, després el detall i, al final, un exemple real. Tot el més atòmic possible: una idea nova cada vegada. Cada paràgraf ha de recolzar-se només en el que ja s'ha dit.
- **Fàcil no vol dir vague.** Fes servir el vocabulari tècnic correcte (*fitxer objecte*, *enllaçador*, *precondició*), però presenta'l amb una frase que digui què és la primera vegada que surt. Un concepte, un nom: no el canviïs per sinònims.
- **Breu.** Frases curtes, una idea per paràgraf. Si un detall no ajuda a entendre la idea principal, va més avall o fora.
- **Les notes, quan ja es poden entendre.** Una `<Nota>` o un `<Compte>` que parla d'una cosa que encara no s'ha explicat confon: posa-la a l'apartat on ja s'ha vist.
- **La introducció del capítol (el `resum`) és curta:** què veurem i per a què serveix, en una o dues frases.

## On és cada cosa

```
Web/src/content/
  assignatures/par.yaml                      l'assignatura
  persones/roger-bitlloch.yaml               l'autor
Material/
  par/
    02-mesurar-el-paral-lelisme/
      tema.yaml                              el tema
      03-llei-d-amdahl.mdx                   un capítol
```

- El número del davant (`02-`) només serveix per ordenar. A l'adreça no hi surt: `/par/mesurar-el-paral-lelisme/llei-d-amdahl`.
- Els números han d'anar seguits des de l'1 (o des del 0, si el tema té un capítol 0 de presentació), i han de coincidir amb el camp `numero`. Si no, el build peta i et diu on.

## Les dades de dalt (frontmatter)

```yaml
---
titol: "Fracció paral·lelitzable i llei d'Amdahl"
numero: 3
resum: "Si una part del programa no es pot paral·lelitzar, el speed-up té un sostre. La llei d'Amdahl et diu quin és."
estat: esborrany
autors:
  - roger-bitlloch
paginaPdf: 8           # opcional: la pàgina del dossier on és aquest capítol
interactius:           # opcional: eines interactives al capítol (millor, un capítol «Prova-ho» propi)
  - amdahl
---
```

| Camp | Què és |
|---|---|
| `titol` | El títol del capítol |
| `numero` | La posició dins del tema |
| `resum` | 1 o 2 frases (mínim 40 caràcters). És la introducció: surt a dalt del capítol |
| `estat` | `en-preparacio` (encara no té pàgina: a les llistes surt «En preparació», sense enllaç), `esborrany` (text escrit, sense revisar) o `revisat` |
| `autors` | Qui l'ha escrit (el nom del fitxer de `persones/`, sense `.yaml`) |
| `video` | Opcional. L'enllaç de YouTube del vídeo del capítol (surt sota el resum) |
| `collaboradors` | No hi escriguis res: els afegeix `/admin` en acceptar una proposta de qui ha corregit o millorat el capítol |
| `paginaPdf` | Opcional. Fa que l'enllaç al dossier obri aquesta pàgina |
| `interactius` | Opcional. Eines interactives del capítol (la llista és a `src/lib/interactius.ts`). Millor en un capítol «Prova-ho» propi: dins d'un capítol de teoria passa desapercebuda |

Al resum pots fer servir `**negreta**`, `` `codi` `` i `$fórmules$`. Dins de les cometes del YAML, la barra invertida va doble: `"$\\varphi$"`.

## El text

A sota del frontmatter, Markdown normal:

```markdown
## Un apartat

Text amb **negreta**, *cursiva*, `codi` i [enllaços](/par/mesurar-el-paral-lelisme).

- Llistes
- de punts

| Taules | també |
|---|---|
| sí | sí |
```

Un salt de línia dins d'un paràgraf es veu com una línia nova del mateix paràgraf; una línia en blanc comença un paràgraf nou. A la web, els paràgrafs surten justificats.

Fes servir `##` per als apartats del capítol (el `#` ja és el títol). Els apartats «x.y.z» del dossier poden ser `##`.

### Fórmules

Com a LaTeX: `$…$` dins del text i `$$…$$` en un bloc a part.

```markdown
El speed-up és $S_p = T_1 / T_p$.

$$
S_p = \frac{1}{(1-\varphi) + \varphi/p}
$$
```

Es converteixen a HTML en compilar, amb KaTeX. Si una fórmula té un error, es veu en corall a la pàgina.

### Codi

Blocs amb el llenguatge (`c`, `cpp`, `bash`…):

````markdown
```c
#pragma omp parallel
#pragma omp single
for (int i = 0; i < n; i++) {
    #pragma omp task firstprivate(i)
    calcula(i);
}
```
````

## Components

Es poden fer servir a qualsevol capítol sense importar res:

```mdx
<Definicio terme="Speed-up">El quocient entre el temps seqüencial i el paral·lel.</Definicio>

<Nota>Un aclariment o una idea de més.</Nota>

<Nota titol="Per què 1/(1 − φ)?">Amb títol també.</Nota>

<Compte titol="Trampa d'examen">Un error habitual.</Compte>

<IdeaClau>La idea que t'has d'endur de l'apartat (les «Idea clau» dels dossiers).</IdeaClau>

<Exemple titol="Un bucle de 100 iteracions">Un exemple resolt.</Exemple>

<Plegat titol="Mostra la pila sencera">Un tros llarg que no cal llegir seguit, com el codi sencer de «Tot junt». Surt plegat.</Plegat>

<Exercici titol="Overhead de creació">
L'enunciat, amb fórmules si cal: $n \cdot t_c$.

<Solucio>
La solució, que surt plegada fins que es prem «Mostra la solució».
</Solucio>
</Exercici>

<FiguraDossier pdf="par-teoria.pdf" pagina={14}>Gràfica dels overheads</FiguraDossier>
```

`<Exercici>` i `<Solucio>` són el sistema antic. Als capítols nous no n'hi posis: els exercicis van a `practica/` (vegeu [exercicis-interactius.md](exercicis-interactius.md)). Només queden a PRO2 (temes 1 a 6 i la consolidació del 7), pendents de passar a pràctica; a PAR no n'hi ha cap.

`FiguraDossier` és per a les figures que encara no s'han passat a la web: posa la descripció i un enllaç a la pàgina del PDF.

### Figures

Les figures es fan amb SVG dins del mateix capítol. Així fan servir els colors del mode clar o fosc sense haver de fer-ne dues versions.

Per a les estructures que es repeteixen hi ha dibuixos que es generen a partir de les dades:

```mdx
<DibuixPila elements={[3, 7, 1]} nom="p" peu="Una pila amb l'1 al cim." />
<DibuixPila piles={[{ nom: 'push(3)', elements: [3] }, { nom: 'push(7)', elements: [3, 7], ressalta: [1] }]} />
<DibuixCua elements={[4, 2, 9]} />
<DibuixLlista elements={[5, 8, 2]} iteradors={{ it: 1, it2: 3 }} />
<DibuixArbre arbre="(5 (3 1 4) (8 . 9))" ordre={[5, 3, 1, 4, 8, 9]} />
<DibuixArbre arbre="(1 2 (3 5 6) 4)" binari={false} />
<DibuixEnllac elements={[3, 7, 1]} variables={[{ nom: 'primer', a: 0 }, { nom: 'n', valor: 3 }]} />
<DibuixEnllac elements={[null, 4, 6]} doble circular />
<DibuixPilaNodes elements={[1, 7, 3]} mida={3} peu="…" />     // una pila amb nodes: cim a dalt i nullptr a sota (del cim al fons)
<DibuixCuaNodes elements={[3, 7, 1]} mida={3} peu="…" />      // una cua amb nodes: primer i ultim, i nullptr al final
<DibuixLlistaNodes inici={{ nom: 'la llista', elements: [5, null, 8], act: 2 }} operacions={[{ nom: 'afegir(6)', elements: [5, 6, 8], act: 2, nous: [1] }]} />   // una llista doble i una branca per operació
<DibuixCrides marcs={[{ nom: 'main' }, { nom: 'crea', variables: [{ nom: 'p', a: 'n' }] }]} heap={[{ id: 'n', valor: 7 }]} reserva={[0, 1]} />   // la pila de crides i el heap
<DibuixMemoria variables={[{ nom: 'p', a: 'x' }, { nom: 'q', a: null }]} heap={[{ id: 'x', valor: 7 }, { id: 'y', valor: 2 }]} />
<DibuixVector elements={[4, 1, 7, 3]} marques={{ i: 2 }} trams={[{ de: 0, fins: 2, text: 'ja tractats' }]} />
<DibuixCompilacio pas="compilar" peu="…" />   // compilar | enllacar | executable | resultat
<Figura miniatura peu="…">…</Figura>          // aquesta figura fa de miniatura del capítol (npm run miniatures)
<DibuixMap parells={[['Aina', 9], ['Pol', 7]]} iteradors={{ it: 'Pol' }} />   // un map (taula ordenada per clau)
<DibuixMap claus={['ase', 'gat']} />                                          // un set
<DibuixArbre arbre="(5 (3 1 4) (8 . 9))" contorn="pre" ordre={[5, 3, 1, 4, 8, 9]} actual={3} />
<DibuixNodes marc={[4, 3]} nodes={[{ id: 'a', x: 0, y: 1, valor: 5 }, { id: 'b', x: 1, y: 1, valor: 8, nuls: ['seg'] }]}
             variables={[{ nom: 'p', x: 0, y: 0 }]} fletxes={[{ de: 'p', a: 'a' }, { de: 'a.seg', a: 'b', tipus: 'nova' }]} />
```

Per a PAR (paral·lelisme), també:

```mdx
<DibuixCronograma files={['P0', 'P1']} fins={12} trams={[{ f: 0, de: 0, a: 4, text: 'A', tipus: 'ressalt' }]} marques={[{ t: 11, text: 'T∞' }]} />
<DibuixTdg nodes={[['A', 4, 1, 0], ['B', 3, 0, 1]]} arestes={['A>B']} critic={['A', 'B']} />
<DibuixIteracions n={16} nt={4} estrategia="cyclic" linia={4} falsSharing />   // block | block-repartit | cyclic | block-cyclic (bs)
<DibuixMatriu files={8} columnes={8} per="files" estrategia="block" nt={4} />
<DibuixRecursio estrategia="leaf" nivells={4} tall={2} />
<DibuixCorba x={[1, 64]} y={[0, 40]} series={[{ nom: 'ideal', estil: 'ideal', punts: [[1, 1], [40, 40]] }]} />
<DibuixCaches cores={[{ nom: 'Core A', linia: 'x = 15' }, { nom: 'Core B', estat: 'I', ressalta: true }]} difusio />
<DibuixNuma nodes={[{ nom: 'N1', estat: 'S' }, { nom: 'N0', home: true, dir: 'S', pb: [0, 1, 0] }]} missatges={[{ de: 0, a: 1, text: 'RdReq' }]} />
```

- Els threads es pinten amb quatre intensitats d'indi (`f-t0` … `f-t3`) i porten sempre el número a dins: no es distingeixen només pel color. El corall queda per a **una sola cosa per figura**: el que s'ha d'aprendre (el camí crític, la línia amb false sharing, la còpia obsoleta…).
- Amb `nu`, el dibuix surt sense la seva `<Figura>`: així en pots posar uns quants junts dins d'una `<Figura peu="…">` (per exemple, els passos d'un protocol). Amb `nu miniatura`, només aquella peça fa de miniatura del capítol.
- Al cronograma, els tipus de tram són `feina`, `ressalt`, `t0`…`t3`, `gestio` (overhead), `espera`, `recurs` (secció crítica), `idle` i `fantasma` (una tasca que es mou); la llegenda dels especials surt sola.

- `ressalta` pinta de corall les posicions que li dius (o els valors, a `DibuixArbre`).
- A `DibuixLlista`, un iterador igual a la mida apunta a `end()`. A `DibuixEnllac`, un `null` a `elements` és un sentinella i un punter amb `a: null` val `nullptr`. A `DibuixMemoria`, les caselles on no arriba cap punter surten com a fuites, i `titols={['…', '…']}` canvia els títols de les dues columnes.
- A `DibuixArbre`, cada `( … )` és un node (valor i fills), un número sol és una fulla i `.` és un arbre buit: `(8 . 9)` és un 8 amb només fill dret.
- `DibuixMap` ordena les claus sol, com un `map` de debò. `ressalta` i `esborrades` reben claus; un iterador a `'end'` dibuixa la fila d'`end()`.
- `DibuixArbre`: `contorn` (`pre`, `in` o `post`) dibuixa el passeig al voltant de l'arbre i un punt on es visita cada node; `actual` posa una anella al node on és el recorregut.
- `DibuixNodes` és el dibuix lliure de punters, per als passos d'una operació (un node que encara no és a la cadena, un enllaç que canvia). Les posicions van en caselles (`x` columna, `y` fila). `camps` diu els punters del node (`['seg']` per defecte, `['ant', 'seg']`, `['esq', 'dre']`); `esborrat: true` el pinta alliberat, amb una creu (al pas següent, treu-lo). Una fletxa `tipus: 'nova'` surt en corall i `'vella'`, discontínua; `corba` la corba (útil per a dues fletxes entre els mateixos nodes, una per dalt i l'altra per baix).
- A `DibuixPilaNodes` i `DibuixCuaNodes`, sense elements surt l'estructura buida, amb els punters a `nullptr`. Amb `piles` o `cues` (`{ nom, elements, ressalta }`) en surten unes quantes de costat, i `noms` canvia els noms dels punters de la cua.
- A `DibuixLlistaNodes`, cada element es queda sempre a la mateixa columna (`null` hi deixa un forat). `nous` pinta els nodes creats, `trets` posa una creu als alliberats i `abans` diu d'on ve `act`.
- Un punter que val `nullptr` sempre és una fletxa, tan recta com es pugui, cap a un quadrat amb una ratlla (`CaixaNul`): el 7.1 de PRO2 ho explica. Mai la paraula ni la ratlla sola dins la casella. Els dibuixos el posen sols. A `DibuixNodes`, `nuls` diu quins punters del node hi van, `nul: true` és el mateix per a una variable, `nulsNous` i `nulNou` pinten la fletxa de corall i `nulCap` canvia el costat. Amb `{ id, x, y, nullptr: true }` el quadrat és un node més, i hi poden anar unes quantes variables.
- `noms` (a `DibuixNodes` i `DibuixEnllac`) escriu el nom de cada punter, `seg` o `ant`.
- A `DibuixLlistaNodes`, `separades` posa cada cas en una fila a part, amb el nom a sobre. Va bé dins d'un `<Costat codi>`: el codi a l'esquerra i els dibuixos a la dreta.
- `DibuixCridesNiades` és per a la recursivitat: cada crida és un quadre amb el seu codi, dins de la que l'ha cridat. `torna` hi dibuixa el que retorna, `reserva` fixa la mida i `detall` diu quant codi s'hi veu (`tot`, `linia` o `nom`).
- El `<PasAPas>` amb `apilat` posa el dibuix a dalt i el codi a sota, per als dibuixos amples.
- `DibuixCrides` és per veure entrar i sortir d'una funció: `marcs` va de `main` (a baix) a la crida d'ara (a dalt). `reserva` diu quantes variables ha de tenir lloc cada marc i `files`, quantes dades el heap, perquè el dibuix no salti entre passos.
- Qualsevol dibuix accepta `miniatura`: és la figura que surt al quadre del capítol, sota el número i el títol (`npm run miniatures`). Si cap no en porta, hi surt la primera.
- Tots generen sols el text alternatiu. Si vols un altre text, posa `alt="…"`. El peu (`peu`) accepta `` `codi` `` i `**negreta**`, però no fórmules (`$…$` sortiria tal qual): escriu-les amb caràcters normals (·, −, ≤…).

### Pas a pas

Per veure com canvia una estructura línia a línia, com als vídeos de programació, fes un `<PasAPas>`: a l'esquerra el codi amb la línia que s'executa marcada, a la dreta el dibuix, a sota l'explicació, i botons per anar endavant, enrere o reproduir-ho sol (també amb les fletxes del teclat). Cada `<Pas>` és un moment: un dibuix qualsevol (o diversos) i el text.

```mdx
<PasAPas titol="push i pop" codi={`stack<int> p;
p.push(3);
p.pop();`}>
	<Pas linia={1} text="Una pila nova és buida.">
		<DibuixPila elements={[]} capacitat={1} />
	</Pas>
	<Pas linia={2} text="`push(3)` el posa a dalt.">
		<DibuixPila elements={[3]} ressalta={[0]} capacitat={1} />
	</Pas>
	<Pas linia="2-3" text="…">…</Pas>
</PasAPas>
```

- `linia` pot ser un número, una llista (`"6,8"`) o un interval (`"3-5"`). Sense `codi`, el dibuix ocupa tota l'amplada; el codi fa com a molt 40 caràcters d'ample. Si el dibuix no hi cap al costat, passa a dalt a tota l'amplada i el terminal va a la dreta del codi (sense terminal, el codi ocupa tota l'amplada). El marc, els botons i el terminal són comuns: vegeu «Pas a pas» a [disseny-web.md](disseny-web.md); tot es defineix a `Web/src/lib/pas-a-pas/definicio.ts`.
- El `<Pas>` pot portar `surt`: el que escriu el programa en aquell pas. Va al terminal, que només surt si algun pas en té.
- El `<PasAPas>` admet `tipus` (`pas-a-pas`, per defecte amb `codi`; `prova-ho`; `mira-ho`, per defecte sense `codi`), `peu`, `interval` (segons entre passos en reproduir) i `escala` (mida dels dibuixos, 1 és la normal). Mostra de tots: `/pas-a-pas-previa`.
- Perquè el dibuix no salti d'un pas a l'altre, fes que tots facin la mateixa mida: `capacitat` a `DibuixPila`, `DibuixCua`, `DibuixLlista` i `DibuixMap`, i `marc` a `DibuixNodes`.
- El text del pas admet `` `codi` `` i `**negreta**` (no fórmules). Si porta cometes dobles, escriu-lo com a ``text={`…`}``.
- Sense JavaScript, o en imprimir, surten tots els passos un sota l'altre.

Per a una figura feta a mà, posa l'SVG dins de `<Figura>` i fes servir les classes de colors (`f-caixa`, `f-ressalt`, `f-buit`, `f-text`, `f-etiqueta`, `f-linia`, `f-linia-corall`…, la llista és a `Web/src/components/mdx/Figura.astro`):

```mdx
<Figura peu="El que diu el peu.">
	<svg viewBox="0 0 200 60" width="200" role="img" aria-label="Què es veu a la figura">
		<rect class="f-caixa" x="10" y="10" width="60" height="40" />
		<text class="f-text" x="40" y="30">x</text>
	</svg>
</Figura>
```

Cap color escrit a mà: només les classes. Comprova que la figura es llegeix a 375 px d'amplada.

Les eines interactives es posen a l'apartat on toquen amb `<Eina>`, seguides del que l'estudiant n'ha de treure:

```mdx
<Eina nom="amdahl">

- La part seqüencial et posa un sostre…
- …

</Eina>
```

Posa també el nom al camp `interactius` del frontmatter (així surt al laboratori i al cercador); si el capítol ja la porta amb `<Eina>`, la pàgina no la repeteix a dalt. També es poden posar pel nom del component (`<Amdahl />`, `<Grafs />`…, la llista és a `src/components/interactius/registre.ts`), però sense conclusions.

### Una eina interactiva nova

1. Fes el component a `src/components/interactius/`. Si avança pas a pas, fes servir el marc comú `MarcPasAPas` (vegeu «Pas a pas» a [disseny-web.md](disseny-web.md)) i copia'n un: `Reines.astro` («Mira-ho») o `PilaCrides.astro` («Pas a pas»). Que el `<script>` funcioni encara que n'hi hagi dues a la mateixa pàgina.
2. Afegeix el nom a `INTERACTIUS` i la fitxa a `INFO`, a `src/lib/interactius.ts`.
3. Afegeix el component a `PER_NOM` i a `PER_COMPONENT`, a `src/components/interactius/registre.ts`.
4. Posa el nom al camp `interactius` dels capítols on toqui. El laboratori i el cercador s'actualitzen sols.

Dins dels components, deixa una línia en blanc abans i després del text si hi ha llistes o diversos paràgrafs.

## Una pràctica

Cada capítol de teoria té la seva pràctica. On va el fitxer i com es veu, a [exercicis-interactius.md](exercicis-interactius.md), «Com es veu a la web»; un bon model és `Material/par/02-mesurar-el-paral-lelisme/practica/03-llei-d-amdahl.mdx`.

- **Capçalera**: la mateixa que un capítol (`titol`, `numero`, `resum`, `estat`, `autors`), amb el `numero` igual al del fitxer i el `resum` de 40 caràcters com a mínim.
- **Regles**: com a molt 6 exercicis (si en cal més, es parteix el capítol); cada error té la seva `<Explicacio>`, que diu què ha pensat malament qui el tria i no pas la resposta; la bona porta la seva `<Justificacio>`. Els enunciats, en «tu».
- **Els exercicis** es posen un darrere l'altre al text. Cada un surt amb una lletra (7.1c) segons l'ordre. El nombre d'exercicis el compta la pràctica, no cal escriure'l enlloc.
- **Dibuixos a l'enunciat**: els mateixos `Dibuix…` de la teoria. Si les opcions són dibuixos, posa'ls petits a l'enunciat (`<Figura quadricula>`) i fes que les opcions siguin «A», «B»… amb `ordreFix`. Una opció que no és la bona però no és del tot dolenta porta `acceptable`.

| Mecànica | Què fa qui l'ha de resoldre | Què cal posar |
|---|---|---|
| `<Tria>` | Una opció o diverses (`diverses`) | Una `<Opcio bona>` i les errònies, cada una amb `<Explicacio>` |
| `<Escriu resposta="3">` | Un número | Una `<Explicacio valor="4">` per a cada error concret i una de general |
| `<Omple codi={`…___…`}>` | Arrossega peces als forats (`___`) | Una `<Peca va="1">` per forat i peces de trampa (sense `va`) |
| `<Relaciona>` | Una caixa amb la seva parella | `<Grup nom="a">` i `<Peca va="a">` |
| `<Classifica>` | Peces a grups | `<Grup nom="…">` i `<Peca va="…">` amb `<Explicacio si="…">` |
| `<Ordena>` | Posa les peces en ordre | Les `<Peca>` en l'ordre bo; surten barrejades |
| `<Assenyala linia="2" codi={`…`}>` | Toca la línia que falla i diu per què | Les `<Opcio>` del perquè i una `<Explicacio linia="1">` per a les altres línies |
| `<Obert>` | Ho fa pel seu compte | L'enunciat i la solució a `<Justificacio>` (no es corregeix) |

Les plantilles de cada una són al menú «Insereix» de l'editor i a `Web/src/lib/editor/cataleg.ts`.

## Imatges

Les figures són SVG dins del capítol (vegeu «Figures»), no fitxers a part: així es veuen bé en mode clar i fosc (decisió 9 a [decisions.md](decisions.md)). Si cal una imatge que no es pot dibuixar (una captura, una foto), el fitxer va a `Web/src/assets/<sigla>/` (p. ex. `Web/src/assets/par/`). Si es reaprofita entre assignatures, va a `Web/src/assets/comu/`. S'importa al `.mdx` amb el camí relatiu des del capítol, i Astro l'optimitza i hi posa la mida:

```mdx
import captura from '../../../Web/src/assets/par/captura.png';

<img src={captura.src} alt="Descripció de la imatge" width={captura.width} />
```

També val la sintaxi de Markdown amb el mateix camí: `![Descripció](../../../Web/src/assets/par/captura.png)`. Compta els `../` des de la carpeta del capítol (`Material/<sigla>/<NN-tema>/`). Posa sempre el text alternatiu. Els SVG no s'hi posen: es dibuixen dins del capítol.

## Abans de publicar

Des de `Web/`, per aquest ordre:

```bash
npm run dev         # mira el capítol a http://localhost:4321
npm run check       # comprova els tipus
npm test            # proves (també les passa la CI)
npm run build       # si falta un camp o hi ha un número mal posat, peta aquí
npm run enllacos    # comprova els enllaços interns; cal haver fet el build
npm run miniatures  # només si el capítol és nou o una figura porta `miniatura`; després, torna a fer el build
```

Si el text del capítol canvia el PDF del dossier, recompila'l: `python3 eines/compila-apunts.py <sigla>` (a Linux, `python` pot no existir). El text del dossier és a `T<N>.tex`, a la carpeta del tema, a part del `.mdx`: cap dels dos no s'actualitza sol des de l'altre. Haurien de dir el mateix i les diferències s'han d'anar conciliant; si es contradiuen, mana el `.mdx` (és el que veu qui llegeix la web).

Si afegeixes, treus o canvies el nom d'un capítol, renumera els fitxers i els `numero` (també els de `practica/`) i revisa `paginaPdf`. L'adreça depèn del nom del fitxer: deixa una redirecció de la vella a la nova a `redirects` d'`Web/astro.config.mjs`, perquè no es trenqui cap enllaç.

Amb `npm run dev`, cada capítol té un botó **Edita** sota el resum i un llapis (✎) al costat de cada apartat. Obren el fitxer al VS Code (el llapis, a la línia de l'apartat). Deses amb Ctrl+S i la pàgina es torna a carregar sola. Funciona al navegador de sempre (Chrome, Edge); el primer cop et demana permís per obrir el VS Code. A la web publicada no surten.

Quan el text estigui escrit, canvia l'estat a `esborrany`. Quan l'hagis revisat, a `revisat`.

Al teu compte, a Administració → [Redacció](https://aularibit.cat/compte?vista=redaccio#admin), hi ha un resum de com va la redacció de cada assignatura, tema per tema (no surt al menú).

Els capítols amb text i tres apartats o més (`##`) porten un índex a dalt i una barra de lectura. Tots porten «Has vist algun error?» i «Tinc un dubte», que obren el formulari del Fòrum amb el capítol ja posat.

## Una assignatura o un autor nous

- **Assignatura**:
  1. `Web/src/content/assignatures/<sigla>.yaml` (copia'n un; l'esquema és a `src/lib/esquemes.ts`).
  2. `Material/<sigla>/` amb un `README.md` i, per tema, una carpeta numerada amb `tema.yaml` (sense `tema.yaml`, la web ignora la carpeta). La pàgina, la portada i el cercador s'actualitzen sols.
  3. Sigles noves: afegeix-les a `SIGLES` i a l'expressió regular de `textEnLinia`, a `src/lib/text.ts` (són dues llistes a mà), perquè s'enllacin soles.
  4. Eines interactives: si n'hi ha, amplia `ambit` a `src/lib/interactius.ts` (ara només admet `par`, `eda` i `ic`).
  5. PDF (opcional): `extres/<sigla>-teoria.tex`, `preambul.tex` i `<sigla>-tema.tex`; es compilen amb `python eines/compila-apunts.py <sigla>` (des de `Web/`; vegeu [Material/CLAUDE.md](../Material/CLAUDE.md)).
  6. Si cal una norma pròpia (vocabulari…), `Material/<sigla>/CLAUDE.md` amb el seu `AGENTS.md`.
  7. `npm run build`, `npm run miniatures` i `npm run enllacos`. Quan una adreça canvia de nom, la vella es deixa a `redirects` d'`astro.config.mjs`.
- **Autor**: un YAML a `src/content/persones/` (copia el d'en RogeR) i una pàgina a `src/pages/` com `RogeR_Bitlloch.astro`, canviant l'identificador.

## Recorda

- Res d'Atenea, diapositives oficials ni enunciats d'examen de la FIB.
- Tot en català, amb frases curtes. L'explicació, en «nosaltres» («ara declarem un punter»); la interfície i els exercicis, en «tu».
