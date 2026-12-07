# AulariBIT · Material

Tot el que és d'assignatures. Cada assignatura és un món: els temes i capítols, els PDF amb el `.tex` al costat, les diapositives dels vídeos… i, si n'hi ha, `fib/` amb el material de la FIB. `comu/` és el que comparteixen totes. Les normes generals (idioma, to, marca) són al [CLAUDE.md](../CLAUDE.md) de l'arrel; com es veu tot a la web, a [Web/CLAUDE.md](../Web/CLAUDE.md).

## Contingut

- Jerarquia **assignatura → tema → capítol** (decisió 4 a `Docus/decisions.md`). Esquemes estrictes a `Web/src/content.config.ts`: si falta un camp, el build peta.
- Capítols en MDX: fórmules amb `$…$` (KaTeX en compilar), codi amb Shiki. Format curt (resums): `**negreta**`, `` `codi` ``, `$fórmula$`.
- **Pràctiques**: la pràctica d'un capítol és `Material/<sigla>/<NN-tema>/practica/<mateix nom que el capítol>.mdx`, amb la mateixa capçalera que el capítol. Mecàniques i com es veuen, a [Web/CLAUDE.md](../Web/CLAUDE.md) i [Docus/exercicis-interactius.md](../Docus/exercicis-interactius.md).
- PDF a `Material/<sigla>/extres/`: només s'enllacen si el fitxer hi és. Cada PDF té el seu `.tex` al costat. A `extres/`, `<sigla>-teoria.tex` (tots els temes), el preàmbul i la plantilla d'un tema (`<sigla>-tema.tex`); a cada tema, `<sigla>-tema-N.tex` i el text del tema (`TN.tex` i les figures de `TN/`). L'aspecte de marca comú és a `Material/comu/aularibit-dossier.tex`. La web només en copia els PDF. Es compilen tots amb `python eines/compila-apunts.py <sigla>` (des de `Web/`; cal Tectonic), que també posa les pàgines als YAML i llista on comença cada apartat: el `paginaPdf` dels capítols és la pàgina del PDF sencer i s'ha de revisar si canvia la paginació.
- Material de la FIB (Atenea, diapositives, enunciats): no es publica mai. Es guarda a `Material/<sigla>/fib/` (fora d'`extres/` i dels temes, perquè la web no el copiï) i només serveix de referència.
- El chuletari de PRO2 (`Material/pro2/extres/pro2-chuletari.pdf`) és obra de RogeR Bitlloch: es pot publicar i fer servir per als temes.
- **Diapositives**: una presentació HTML per capítol per gravar els vídeos (`Material/<sigla>/diapositives/<NN-tema>/<NN-capitol>.html`), amb el motor comú a `Material/comu/diapositives/`. Com funcionen, a [comu/diapositives/README.md](comu/diapositives/README.md).
