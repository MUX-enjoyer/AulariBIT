# AulariBIT · Material

Tot el que és d'assignatures. Cada assignatura és un món: els temes i capítols, els PDF amb el `.tex` al costat, les diapositives dels vídeos… i, si n'hi ha, `fib/` amb el material de la FIB. `comu/` és el que comparteixen totes. Les normes generals (idioma, to, marca) són al [CLAUDE.md](../CLAUDE.md) de l'arrel; com es veu tot a la web, a [Web/CLAUDE.md](../Web/CLAUDE.md).

## Contingut

- Jerarquia **assignatura → tema → capítol** (decisió 4 a `Docus/decisions.md`). Esquemes estrictes a `Web/src/content.config.ts`: si falta un camp, el build peta.
- Capítols en MDX: fórmules amb `$…$` (KaTeX en compilar), codi amb Shiki. Format curt (resums): `**negreta**`, `` `codi` ``, `$fórmula$`.
- **Pràctiques**: una per capítol, a la carpeta `practica/` del tema. On van, la capçalera i com es veuen, a [Docus/exercicis-interactius.md](../Docus/exercicis-interactius.md), «Com es veu a la web».
- PDF a `Material/<sigla>/extres/`: només s'enllacen si el fitxer hi és. Cada PDF té el seu `.tex` al costat. A `extres/`, `<sigla>-teoria.tex` (tots els temes), el preàmbul i la plantilla d'un tema (`<sigla>-tema.tex`); a cada tema, `<sigla>-tema-N.tex` i el text del tema (`TN.tex` i les figures de `TN/`). L'aspecte de marca comú és a `Material/comu/aularibit-dossier.tex`. La web només en copia els PDF. Es compilen tots amb `python eines/compila-apunts.py <sigla>` (des de `Web/`; cal Tectonic), que també posa les pàgines als YAML i llista on comença cada apartat: el `paginaPdf` dels capítols és la pàgina del PDF sencer i s'ha de revisar si canvia la paginació.
- Material de la FIB (Atenea, diapositives, enunciats): no es publica mai. Es guarda a `Material/<sigla>/fib/` (fora d'`extres/` i dels temes, perquè la web no el copiï) i només serveix de referència.
- El chuletari de PRO2 (`Material/pro2/extres/pro2-chuletari.pdf`) és obra de RogeR Bitlloch: es pot publicar i fer servir per als temes.
- **Diapositives**: una presentació HTML per capítol per gravar els vídeos (`Material/<sigla>/diapositives/<NN-tema>/<NN-capitol>.html`), amb el motor comú a `Material/comu/diapositives/`. Com funcionen, a [comu/diapositives/README.md](comu/diapositives/README.md).

## Com s'escriu i es revisa un capítol

L'ordre d'explicar (concepte, exemple bàsic, detall, exemple real) i el to són a [Docus/com-escriure.md](../Docus/com-escriure.md), «Com s'explica». Aquí, el format i la manera de treballar.

**Format**

- Una frase per línia dins del paràgraf (cada salt de línia es veu com una línia nova); una línia en blanc comença un paràgraf nou.
- Subapartats numerats per passos: `### 1. Compilar`, `#### 1.1. Preprocessar`. Els `####` no surten a l'índex.
- Comandes: posa la **sintaxi** amb `<espais>` (`g++ -c <fitxer.cc>`), no un exemple concret. Els `[ ]` només per al que és opcional. Cada pas porta la seva comanda on s'explica.
- Avisos curts dins del text amb `**Alerta:**`. La informació lateral (diferències entre sistemes, llenguatges interpretats) dins d'una `<Nota titol="…">`.
- Llistes de parts o opcions, en taula: primera columna amb el `codi` sense negreta, i `<br />` per saltar de línia dins d'una casella.
- Un exemple dins d'una llista, com a punt en cursiva: ``- *`cout`, per exemple, …*``.
- Molts diagrames: un per cada idea (abans/després, la memòria amb les adreces…). Si un procés es dibuixa en diversos passos, repeteix el diagrama amb el pas actual ressaltat.
- Cada instrucció de codi amb el seu exemple **pas a pas** (`<PasAPas>`) just després de la teoria. Els avisos importants, amb `<Compte>`, i el codi ✗ / ✓ de costat si cal (`<Costat>`).
- Els salts de línia, equilibrats: línies igual de llargues, el salt a una coma o a un punt, i cap última línia amb una paraula sola. A la web ho fa el CSS; als textos curts i als PDF, a mà.

**Redacció**

- Cada terme es presenta amb una frase que digui què és abans de fer-lo servir. Un concepte, un nom: no el canviïs per sinònims dins del capítol.
- El **vocabulari** el decideix cada assignatura (a `Material/<sigla>/CLAUDE.md`, si en té). Al text, «nosaltres»; a la interfície i als exercicis, «tu».
- Posa el terme anglès quan és el que l'estudiant veurà als missatges d'error o sentirà a classe.
- Més breu que complet: talla repeticions i detalls que no ajuden. Dins d'un procés, primer com funciona, després el problema que causa i, al final, la solució.
- Als capítols nous no hi van exercicis: van a `practica/`.
- Si trobes un error tècnic al text, corregeix-lo i explica per què, sense canviar l'estil de qui ho ha escrit.

**Manera de treballar**

- **No reestructuris** un capítol per tu mateix. Si hi veus una millora, escriu la llista de canvis proposats i espera que triïn quins s'apliquen. Si algú canvia la teva proposta, respecta-ho.
- Si et passen un fragment i pregunten què en penses, respon amb punts concrets (què està bé, què canviaries i per què) i una proposta que respecti l'estructura. No l'apliquis fins que ho diguin.
- Les notes de l'autor dins del `.mdx` («EXPLICA BE…») són tasques: fes-les al lloc i treu la nota.
- En un redisseny, retoca el text una mica, però no hi afegeixis contingut nou (frases, blocs, afirmacions) sense preguntar. AulariBIT és per a tothom: no restringeixis el públic a una escola.
- Quan hagis de donar text per copiar, mai un bloc de codi dins d'un altre bloc de codi: el xat talla les tanques i el build es pot trencar.
- Cada assignatura és independent: no imposis l'estil dels diagrames o del vocabulari d'una a una altra. Només el marc (caixes, pestanyes, pas a pas, colors) és comú.
