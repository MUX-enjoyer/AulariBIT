# Disseny de la web

Normes de disseny de la web, com al [manual de disseny](manual-de-disseny.pdf) (el manual mana: si no diuen el mateix, es corregeix aquest fitxer). La marca (colors, logo i tipografies) és a [marca.md](marca.md).

## Tipografia

### Fonts

- **Chakra Petch**: títols, menú, botons i etiquetes.
- **IBM Plex Sans**: la resta del text.
- **JetBrains Mono**: el codi.

### Mides

Totes les mides de lletra surten d'una escala de nou graons, definida com a variables a `Web/src/layouts/Base.astro`:

| Variable | Mida | Per a què |
|---|---|---|
| `--mida-aparador` | 48–88 px | la sigla gran de l'assignatura, el 404, les fitxes de persona |
| `--mida-xifra` | 28–40 px | les xifres de la portada i la sigla de les targetes |
| `--mida-xs` | 12 px (0.75rem) | etiquetes, molles, comptadors. El mínim recomanat |
| `--mida-s` | 14 px (0.875rem) | text secundari, botons petits, metadades |
| `--mida-m` | 15 px (0.9375rem) | menú, botons, formularis |
| `--mida-text` | 17 px (1.0625rem) | el text |
| `--mida-h3` | 20 px (1.25rem) | subtítols |
| `--mida-h2` | 24–30 px | títols de secció |
| `--mida-h1` | 32–44 px | títol de pàgina |

Normes:

- **12 px és el mínim recomanat, no obligatori.** Més petit costa de llegir i s'evita, però si un dibuix no hi cap d'una altra manera, es pot baixar (i es deixa escrit al codi).
- Cap `font-size` amb un número: sempre `font-size: var(--mida-…)`. Si cap graó no hi va bé, es canvia l'escala, no es fa una excepció.
- Les mides relatives a la lletra del voltant (`0.9em` per al codi dins d'un text) sí que es poden fer servir.
- Fora de l'escala només hi ha:
  - el logotip i el lema de la portada;
  - els dibuixos SVG (`Dibuix*.astro`, `Figura`, interactius), que van en `px` (unitats del dibuix, no `rem`: el dibuix no creix amb la pantalla i el text sí) perquè depenen del dibuix. Hi busquem 12 px com a mínim (12, 13, 14, 15); si hi ha text més petit, és perquè no hi cap (a `DibuixMatriu`, les lletres de sota de les columnes, 11 px);
  - els correus i la pàgina d'avís (`src/lib/correu.ts`, `src/lib/avisos/plantilla.ts`), que no carreguen els estils de la web.

A les pantalles grans, tot creix una mica, com si es fes zoom. Fins a 1536 px d'amplada, la lletra fa la mida normal (16 px). A partir d'aquí, creix 1 px per cada 96 px d'amplada, fins a 22 px. Ho fa `html` a `Base.astro`. Com que tot va en `rem`, creix tot junt i la pàgina no queda buida.

### Capçalera

El menú va a `--mida-m` (15 px) i tots els botons de la capçalera fan 36 px d'alt (`2.25rem`).

## Fletxes dels botons

Cada fletxa vol dir una cosa, i és la mateixa a tota la web:

- **→** (`fletxaDreta`, al final del text): canvia de pàgina dins d'AulariBIT. → també quan canvia gairebé tota la pantalla (p. ex. Següent a la pràctica).
- **←** (`fletxaEsq`, al principi del text): torna enrere.
- **↗** (`fletxaFora`, al final del text): surt d'AulariBIT (YouTube, Instagram, una altra web).
- **↓** (`baixa`, al final del text): baixa un fitxer.
- **Sense fletxa**: una acció a la mateixa pàgina (enviar, comprovar, filtrar, obrir un pop-up) i els enllaços del menú i dels textos. Un botó que obre un pop-up pot portar al principi la icona del que fa («Dona» porta la mà amb la moneda; el «Descarrega» de la pàgina de l'assignatura, la ↓, perquè només obre el pop-up per triar: el «Descarrega» de dins, que és el que baixa, porta la ↓ al final). De moment, «Dona» manté la ↗ del final.

La ← sempre porta text: sola, no s'entén. Les fletxes avancen amb una animació en passar el ratolí per sobre (les classes `fletxa-endavant`, `fletxa-enrere`, `fletxa-fora` i `fletxa-baixa` de `Base.astro`; `Icona.astro` les posa soles).

Sempre amb la icona de `src/lib/icones.ts`, mai amb el caràcter escrit (→), perquè totes facin el mateix gruix i la mateixa mida. Als dibuixos i als interactius, les fletxes també es dibuixen (línia i punta plena, com les de `Puntes.astro`), mai escrites.

La icona va al principi i diu què fa el botó: enviar (l'avió), esborrar (la paperera), editar (el llapis), reiniciar (↺), mostrar la solució (l'ull), afegir o crear (el +), tancar (la creu), col·laborar (la persona amb el +). Els botons principals, sempre amb icona o fletxa. El + només quan no hi ha cap icona més clara: a «Les meves assignatures», «Afegeix assignatures» el porta quan encara no en tens cap; quan ja en tens, hi ha el llapis sol.

## Salts de línia

Les línies d'un mateix text, iguals de llargues: el salt, a una coma o a un punt si pot ser, i mai una paraula sola a l'última línia. A la web ho fa el CSS (`text-wrap: balance` als títols, `pretty` al text, a `Base.astro`); als PDF i als textos curts amb salts a mà, s'hi posen on toca.

## Colors i contrast

Només els colors de marca i les variables de `Base.astro`. Contrast mínim: 4,5:1 el text normal, 3:1 el text gran (24 px, o 19 px en negreta) i les icones.

- **El corall**: el botó principal, on ets (la línia) i el focus del teclat. També fa de **senyal**, sempre que no sigui l'única pista: la ✓ i la ✗ dels exercicis, la icona d'avís, l'estat fet i l'enllaç per sobre. I «BIT» en fosc, com al logo. Res de corall de decoració: ni icones, ni títols, ni etiquetes, tampoc en fosc.
- **El corall que es queda** (decidit el 7-12): les icones i «BIT» d'El projecte, les creus de «Per què» de la portada, la sigla de l'assignatura a les files del Fòrum, les barres de progrés, la icona de la pestanya activa, les icones de les barres del «Prova-ho» de punters, els gràfics de dades del taulell (Administració, a `/compte`), la portada i el Llegat.
- **La icona d'usuari** de la capçalera: corall sense sessió (convida a entrar) i invertida amb sessió.
- **Text que destaca**: `--accent-text`, que és la tinta (indi en clar, tinta clara en fosc). Destaca amb el pes i la lletra, no amb el color.
- **Dins del corall**: `--sobre-corall`, mai blanc.
- **Text suau**: `--tinta-suau`, de 12 px en amunt i mai sobre `--vora`. Mai text del color de `--vora`.
- **Sobre tinta** (el que és invertit): `--fons`.
- **Corall clar** (`--corall-clar`): ressalta el que és teu (al Fòrum, els teus fils i les respostes d'AulariBIT); només com a fons, sense cap línia corall.
- **Peces petites** (etiquetes, insígnies, comptadors, el quadret d'una icona): invertides (fons de tinta, text `--fons`) o amb contorn de tinta. Mai corall. Al Fòrum, tots els tipus («Error» també), els estats i l'etiqueta «AulariBIT», de tinta. Al pas a pas, «Pas a pas» i «Prova-ho», invertides.
- **Línies de l'esquerra**: la corall, només per a on ets i «Continua». Les dels avisos (Fòrum, fil, editor, admin) i la del marc del pas a pas, de tinta.
- **Marcadors de llista**: de tinta (`--accent-text`), també als interactius.

## Formes

- **Plena, tallada** (`.tallat`, dalt a l'esquerra i baix a la dreta, a 45°): botons, targetes, caixes i pop-ups.
- **De contorn, quadrada**: camps, etiquetes i filtres (una vora no pot seguir la diagonal).
- **Pestanya**: tall a dalt a l'esquerra, enganxada al contingut, sense vora a baix. Hi ha dues mides, perquè fan dues feines: la **gran** (`Pestanyes.astro`, a la portada i al Llegat, `--mida-text`, Chakra 700) és la navegació principal de la pàgina; la **petita** (`TemesAssignatura.astro`, T0…T7 de l'assignatura, `--mida-m`) és un filtre dins d'una secció.
- **Rodona**: els estats (fet i pendent) i res més.
- **La capçalera** té les seves píndoles: porta a tota la web, no a la pàgina que mires.

## Estats

- **Triat** (el que has activat tu): invertit, fons `--tinta` i text `--fons`. Mai corall. Caselles i botons de ràdio, `accent-color: var(--tinta)`. L'excepció són els sliders (velocitat, valor d'un interactiu): corall, com una barra de progrés.
- **On ets** (la pàgina que mires): una línia corall de 4 px. A la fila del temari, a la pestanya oberta, a «Continua on ho vas deixar». A la capçalera, el contorn corall de la píndola, igual en clar i en fosc (el text no canvia de color); per sobre, la píndola fa contorn i text corall, i el fons s'enfosqueix una mica.
- **Ratolí per sobre**, segons què fa la peça:
  - si es tria (filtres, opcions, caselles): el contorn es fa corall;
  - si navega (botons secundaris, files, enllaços de llista): el fons s'enfosqueix (`--fons-sobre`, que en fosc aclareix; a tot arreu, no `--fons-targeta`) i la fletxa avança. Sense corall. Al Fòrum, per sobre d'un fil, el títol no se subratlla;
  - pestanya: puja 3 px sense desenganxar-se de la línia, agafa el fons de la pàgina i el contorn es fa corall;
  - botó principal: només avança la fletxa (el fons ja és corall);
  - una fila amb un enllaç a dins (la llista del tema, el temari, els temes de la targeta de l'assignatura): sigui on sigui el ratolí (també al ✓), el fons de tota la fila s'enfosqueix, amb aire a banda i banda, i el títol, que és l'enllaç, es comporta com un enllaç: corall i amb el subratllat corall. El número (T4, 7.1) també es fa corall;
  - una imatge amb el nom a sota (els retrats de «Qui ho fa possible?»): la imatge puja 3 px i el nom es comporta com un enllaç;
  - una targeta amb un botó a dins («Practica-ho», «Trobes a faltar alguna assignatura?»): la targeta no canvia; el botó reacciona quan el ratolí és sobre seu (`<span class="boto">` dins d'un enllaç: la fletxa no es mou fins que hi ets a sobre).
- **Desactivat**: fons de la pàgina enfosquit (`color-mix` de 10 % de tinta; en fosc, aclarit) i text `--tinta-suau`, sense transparència i sense resposta. Igual per al principal i el secundari. Surt poc: sobretot, les fletxes del pas a pas quan arribes al final.
- **Focus del teclat**: contorn corall de 2 px, sempre visible. Als camps (input, textarea, select), mentre escrius, el contorn és de tinta: el corall queda per a l'error.
- **Estats rodons**: només **fet** (cercle corall ple amb ✓) i **pendent** (cercle buit). No n'hi ha cap altre: un exercici on has mirat la solució també és fet. Excepció: a la targeta de l'assignatura, el tema fet porta la marca i el començat, un anell corall que s'omple amb el progrés i el comptador («2/12»); sense començar, res.
- **Opció d'un exercici**: es clica la barra sencera. Per sobre, contorn fi; triada, fons de targeta, contorn de tinta i la marca plena: un punt de tinta dins del cercle o un quadrat de tinta dins del quadrat, amb aire al voltant. Igual en clar i en fosc, i abans i després de Comprova.
- **Després de Comprova** (resposta múltiple): la marca triada es queda com estava i el senyal va a la dreta, en corall. Bona triada, contorn de tinta i ✓; dolenta triada, contorn corall i ✗; la bona que no has triat, contorn discontinu de tinta, «Faltava» (`--tinta-suau`, `--mida-xs`) i ✓; la resta, apagada.

## Botons

Només tres, tots tallats i amb la lletra dels títols:

- **Principal** (`.boto`): corall amb text `--sobre-corall`, amb icona o fletxa. Un per zona. Tots els `.boto` fan la mateixa alçada, la de `--alt-boto` (2,5rem, 40 px) a `Base.astro`; els petits (`.boto.petit`) i els botons de la capçalera (36 px) tenen la seva.
- **Secundari** (`.boto .boto-secundari`): fons de targeta. Sobre una targeta, el fons de la pàgina, perquè es vegi que és un botó; per sobre, s'enfosqueix (`--fons-sobre`). Els botons de text (Desmarca-ho tot, Categoria, Esborra el fil, Copia l'IBAN) també són secundaris, amb la icona al davant. Al final del capítol, un sol secundari: el cercle buit i «Marca'l com a fet»; fet, el cercle corall amb la ✓ i «Marcat com a fet» (clicar-lo el desmarca).
- **Petit**: una icona en tinta (blanca en fosc), per a les eines del marge (tornar a dalt, plegar, pantalla completa). Dins d'una fila o d'un fil pot portar text («Obre'l en una pàgina», al fil obert del Fòrum).
- **Tallat**: tots tres, també «Continua» de la targeta de l'assignatura.

**Variants locals.** A més d'aquests tres, hi ha peces de botó que cada pàgina redefineix al seu CSS: `.boto-quadre` (`[capitol].astro`, `practica.astro`: plegar, pantalla completa), `.boto-costat` (barres laterals del capítol), `.boto-missatge` (`/login`), `.boto-capitol` (`mdx/Boto.astro`) i `.boto-icona`. Són el mateix botó amb una altra mida o forma, no peces noves. Quan se'n toqui una, millor passar-la a `.boto` amb un modificador que no pas copiar-ne el CSS un cop més; de moment es queden com són (la mida del `.boto` ja és una sola, vegeu `--alt-boto`).

## Enllaços

Del color del text (`--tinta`) amb un subratllat corall de 2 px. Per sobre, tot corall.

## Formularis

- **Camp**: quadrat, vora de 1,5 px, fons de la pàgina. Escrivint, la vora es fa de tinta.
- **Error**: el camp porta `aria-invalid="true"` (la vora es fa corall) i, a sota, un element amb la classe `error-camp`: el missatge en negreta i en tinta (blanc en fosc), amb la icona d'avís al davant, sola i en corall (sense quadret). Tots dos estils són a `Base.astro`.

## Caixes dels apunts

`Web/src/components/mdx/Caixa.astro`: una capçalera invertida (fons de tinta) amb la icona i el tipus, i a sota, sobre el fons de targeta, el text. Si la caixa té títol, va a la primera línia de dins, en negreta i un graó per sobre del text (`--mida-h3`); sense títol, la caixa comença amb el text. Totes iguals, «Compte!» també: cap corall. Icones: Nota, la «i» en un cercle (`info`); Compte!, l'avís (`error`); Definició, Exemple, Idea clau i Què n'has de treure, les seves de `icones.ts`.

## Pop-ups

Surten de la plantilla `Web/src/lib/avisos/plantilla.ts`: per sobre de la pàgina enfosquida, l'única peça amb ombra. Un títol curt, punts amb icona i un sol botó principal, a baix a la dreta. El principal no canvia de color per sobre; si n'hi ha un segon («Ja en tens? Inicia sessió»), és secundari (fons de targeta) i va a l'esquerra del principal. Val per a tots els pop-ups, també els que no surten de la plantilla (p. ex. «Entra al teu compte», a `CalCompte.astro`: «Crea un compte» a l'esquerra i «Inicia sessió» a la dreta). Tots porten la fletxa del final, com a la resta de la web: → si canvien de pàgina, ↗ si surten d'AulariBIT. El títol en indi i el tros destacat en corall, sense subratllat (en lletra tan gran, es llegeix bé). La creu, sola i en indi, sense corall; per sobre, un quadrat de fons de targeta al darrere. El cercador també té la creu sola (en lloc de «Esc»).

**Vel i ombra.** El vel de darrere de tots els pop-ups és `--vel` i l'ombra, `--ombra-popup` (`Base.astro`, amb versió fosca: en fosc el vel és més fosc que la pàgina perquè es vegi on acaba la finestra). Cap pop-up porta el seu vel ni la seva ombra. La plantilla dels avisos (`plantilla.ts`) també fa servir `--vel`, amb un valor de reserva per a la pàgina d'avís, que no carrega `Base.astro`.

**Mode.** Tots els pop-ups segueixen el mode (clar, fosc, confort i paper), també els de la plantilla (avisos i «Dona»), com el Cercador, «Cal compte» i el Fòrum. La plantilla pren el fons, la targeta, la tinta i el text sobre corall de les variables de `Base.astro` (`--fons`, `--fons-targeta`, `--tinta`, `--sobre-corall`), amb els valors del mode clar de reserva. El logo canvia a la versió fosca en mode fosc i confort. Res de corall a les peces (decidit el 10-12): la icona gran, en tinta sobre un quadre del color de les targetes; el quadret de les icones dels punts, del color del fons amb la icona en tinta; l'etiqueta, la nota i la insígnia, invertides; i l'isotip gran, el clar o el fosc segons el mode. La pàgina d'avís del Worker (`respostaAvis`) no carrega `Base.astro`: és sempre fosca, amb el quadre un graó més clar que el fons perquè es distingeixi.

**Ombra, només als pop-ups.** El que sura sense tapar la pàgina (el desplegable de l'usuari, «Insereix» i l'ajuda de l'editor, el «Què hi puc escriure?» de MemoriaPunters, la peça i la fila que arrossegues) porta un contorn de 1,5 px (`--vora`; la peça d'exercici, tinta) que segueix el tall. Al desplegable de la capçalera, que és tallat, el contorn és el fons `--vora` amb un `::before` 1,5 px més petit, perquè la diagonal també es vegi.

## Pas a pas

Tots els pas a pas (el `<PasAPas>` dels apunts, els «Prova-ho» i els interactius que avancen pas a pas) surten d'una sola definició: **`Web/src/lib/pas-a-pas/definicio.ts`**. Hi ha els textos, els botons i les tecles, el comportament (segons de «Reprodueix», màxim de punts, amplada per a dues columnes, escala dels dibuixos) i tot l'aspecte (mides, vores, colors i temps, que es converteixen en variables CSS `--pap-…`). Els components no hi posen cap número propi: es canvia allà i canvia a tot arreu.

- **El marc**: `Web/src/components/pas-a-pas/MarcPasAPas.astro`. Capçalera, columnes, botons i peu. La línia de l'esquerra, de tinta.
- **Els controls**: `Web/src/lib/pas-a-pas/control.ts` (`controlaPasAPas`). Qui el fa servir només diu quants passos hi ha i com es pinta cadascun.
- **Capçalera**: el títol a l'esquerra i, a dalt a la dreta, la insígnia de la mena (`TIPUS`: «Pas a pas» amb codi fix, «Prova-ho» amb codi editable, «Mira-ho» sense codi).
- **Controls**: a l'esquerra, ⏮ ◀ ▶ ⏭; al costat, un punt per pas (amb més de 30 passos, una barra on es pot clicar); a la dreta, «Reprodueix» i, a l'extrem, el comptador (3 / 5), que fa sempre la mateixa amplada que «Atura». Tots iguals, cap en corall. Als extrems, els que no fan res queden desactivats, com a tota la web (fons enfosquit al 10 %, text `--tinta-suau`). «Reprodueix» premut (Atura) va invertit. Teclat: ← →, Inici i Fi.
- **Codi**: la columna esquerra fa sempre 40 caràcters de codi (més els números de línia).
- **Terminal** (`Web/src/components/pas-a-pas/Terminal.astro`, s'hi escriu amb `src/lib/pas-a-pas/terminal.ts`): només surt si el programa escriu res (algun pas amb `surt`); sense, el codi ocupa tota l'alçada. Barra «>_ Terminal», el que surt (l'últim, marcat) i un cursor corall darrere. Com a mínim 1 línia (fa l'alçada de l'explicació del costat); si n'hi ha més, baixa sol.
- **Files compartides**: amb codi, el codi i el dibuix van a la fila de dalt, i el terminal i l'explicació a la de baix. Així comencen a la mateixa altura i fan la mateixa alçada. El codi fa només el que ocupa i queda centrat verticalment a l'altura del dibuix.
- **Espais lliures** per a cada mena de pas a pas: `capcal`, `esquerra`, l'escena i `botons` (què és cadascun, a `ESPAIS`).
- **Opcions** (espai `opcions`): el que es tria abans de començar (algorisme, mida, exemple…) va a fora del marc, a dalt, amb botons iguals a tot arreu (el triat, invertit).
- **Velocitat**: els que tenen molts passos porten el botó 1× · 2× · 4×… (`velocitat`), al costat de «Reprodueix».
- **Columnes estretes**: si els punts no hi caben, surt la barra; velocitat, «Reprodueix» i comptador baixen junts a la línia de sota.
- **Explicació**: la classe `explicacio-pas` (la del `<Pas>` i la de tots els interactius); amb `fixa`, fa sempre 2 línies perquè el marc no salti.
- **Qui el fa servir**: tots els `<PasAPas>` dels apunts, el «Prova-ho» de punters (`MemoriaPunters`), `TracadorInvariant` i `PilaCrides` («Pas a pas», amb codi) i `Ordenacio`, `Grafs` i `Reines` («Mira-ho»). Calculen tots els passos de cop i el marc els mostra. `ArbreBinari`, `Diccionari`, `Heap` i `PilaCua` no són pas a pas: només animen una operació quan prems un botó.
- **Mostra**: `/pas-a-pas-previa`, feta amb els components de debò i amb les taules de la definició. Oberta amb `npm run dev`, amb compte d'editor o al Worker compilat amb `--var PREVIA_OBERTA:1`.

## Capítols en preparació

Un capítol «En preparació» no té pàgina. A la llista del tema i al temari surt sense enllaç i amb l'etiqueta «En preparació» (`enPreparacio()` a `Web/src/lib/contingut.ts`). El repàs del tema és una fila com les altres: només el distingeix l'etiqueta «Repàs».
