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
      02-fraccio-paral-lelitzable-i-llei-d-amdahl.mdx   un capítol
```

- El número del davant (`02-`) només serveix per ordenar. A l'adreça no hi surt: `/par/mesurar-el-paral-lelisme/llei-d-amdahl`.
- Els números han d'anar seguits des de l'1 (o des del 0, si el tema té un capítol 0 de presentació), i han de coincidir amb el camp `numero`. Si no, el build peta i et diu on.

## Les dades de dalt (frontmatter)

```yaml
---
titol: "Fracció paral·lelitzable i llei d'Amdahl"
numero: 2
resum: "Si una part del programa no es pot paral·lelitzar, el speed-up té un sostre. La llei d'Amdahl et diu quin és."
estat: esborrany
autors:
  - roger-bitlloch
paginaPdf: 14          # opcional: la pàgina del dossier on és aquest capítol
interactius:           # opcional: eines interactives al capítol (millor, un capítol «Prova-ho» propi)
  - amdahl
---
```

| Camp | Què és |
|---|---|
| `titol` | El títol del capítol |
| `numero` | La posició dins del tema |
| `resum` | 1 o 2 frases. És la introducció: surt a dalt del capítol |
| `estat` | `en-preparacio` (encara no té pàgina: a les llistes surt «En preparació», sense enllaç), `esborrany` (text escrit, sense revisar) o `revisat` |
| `autors` | Qui l'ha escrit (el nom del fitxer de `persones/`, sense `.yaml`) |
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

<Exercici titol="Overhead de creació">
L'enunciat, amb fórmules si cal: $n \cdot t_c$.

<Solucio>
La solució, que surt plegada fins que es prem «Mostra la solució».
</Solucio>
</Exercici>

<FiguraDossier pdf="par-teoria.pdf" pagina={14}>Gràfica dels overheads</FiguraDossier>
```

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
- `DibuixNodes` és el dibuix lliure de punters, per als passos d'una operació (un node que encara no és a la cadena, un enllaç que canvia). Les posicions van en caselles (`x` columna, `y` fila). `camps` diu els punters del node (`['seg']` per defecte, `['ant', 'seg']`, `['esq', 'dre']`); `esborrat: true` el pinta alliberat. Una fletxa `tipus: 'nova'` surt en corall i `'vella'`, discontínua; `corba` la corba (útil per a dues fletxes entre els mateixos nodes, una per dalt i l'altra per baix).
- Qualsevol dibuix accepta `miniatura`: és la figura que surt al quadre del capítol (`npm run miniatures`).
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

- `linia` pot ser un número, una llista (`"6,8"`) o un interval (`"3-5"`). Sense `codi`, el dibuix ocupa tota l'amplada; el codi fa com a molt 40 caràcters d'ample. Si el dibuix no hi cap al costat, passa a dalt a tota l'amplada i el terminal va a la dreta del codi (sense terminal, el codi ocupa tota l'amplada).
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

1. Fes el component a `src/components/interactius/` (copia'n un de semblant: la `figure` amb la classe `interactiu`, la `figcaption` amb «Prova-ho» i un `<script>` que funcioni encara que n'hi hagi dues a la mateixa pàgina).
2. Afegeix el nom a `INTERACTIUS` i la fitxa a `INFO`, a `src/lib/interactius.ts`.
3. Afegeix el component a `PER_NOM` i a `PER_COMPONENT`, a `src/components/interactius/registre.ts`.
4. Posa el nom al camp `interactius` dels capítols on toqui. El laboratori i el cercador s'actualitzen sols.

Dins dels components, deixa una línia en blanc abans i després del text si hi ha llistes o diversos paràgrafs.

## Imatges

Desa-les a `Material/<sigla>/extres/figures/` i enllaça-les amb una ruta absoluta:

```markdown
![Graf de tasques de l'exemple](/apunts/par/figures/tdg-exemple.svg)
```

Millor en SVG (es veu bé a qualsevol mida). Si té colors, que siguin els de la marca, i comprova que es vegi bé en mode fosc.

## Abans de publicar

```bash
npm run dev     # mira el capítol a http://localhost:4321
npm run check   # comprova els tipus
npm run build   # si falta un camp o hi ha un número mal posat, peta aquí
npm run enllacos
```

Amb `npm run dev`, cada capítol té un botó **Edita** sota el resum i un llapis (✎) al costat de cada apartat. Obren el fitxer al VS Code (el llapis, a la línia de l'apartat). Deses amb Ctrl+S i la pàgina es torna a carregar sola. Funciona al navegador de sempre (Chrome, Edge); el primer cop et demana permís per obrir el VS Code. A la web publicada no surten.

Quan el text estigui escrit, canvia l'estat a `esborrany`. Quan l'hagis revisat, a `revisat`.

A [/estat](https://aularibit.cat/estat) hi ha un resum de com va la redacció de cada assignatura, tema per tema (no surt al menú).

Els capítols amb text i tres apartats o més (`##`) porten un índex a dalt i una barra de lectura. Tots porten «Has vist algun error?» i «Tinc un dubte», que obren el formulari del Fòrum amb el capítol ja posat.

## Una assignatura o un autor nous

- **Assignatura**: un YAML a `src/content/assignatures/` (copia'n un) i una carpeta a `Material/<sigla>/` amb els temes. La pàgina, la portada i el cercador s'actualitzen sols. Si l'assignatura té sigles noves, afegeix-les a `src/lib/text.ts` perquè s'enllacin soles al currículum.
- **Autor**: un YAML a `src/content/persones/` (copia el d'en RogeR) i una pàgina a `src/pages/` com `RogeR_Bitlloch.astro`, canviant l'identificador.

## Recorda

- Res d'Atenea, diapositives oficials ni enunciats d'examen de la FIB.
- Tot en català, amb frases curtes. L'explicació, en «nosaltres» («ara declarem un punter»); la interfície i els exercicis, en «tu».
