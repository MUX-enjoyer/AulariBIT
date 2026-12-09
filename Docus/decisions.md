# Decisions

Registre de les decisions de la web: què vam triar, per què, i què vam descartar. Les anem prenent per ordre, perquè cada una condiciona les següents.

## Què ha de fer la web

- **Apunts**: repositori de PDF (fets amb LaTeX).
- **Vídeos**: de YouTube o penjats a la web.
- **Text web**: lliçons amb imatges i figures interactives.
- **Exercicis interactius**.
- **Usuaris**: comptes a una base de dades (quants n'hi ha, què fan, qui té subscripció).
- Diverses assignatures i, més endavant, diversos autors.

## Punt de partida

- Només hi ha el domini aularibit.cat: no hi ha cap allotjament contractat.
- Es fa tot de zero; no cal reaprofitar res del Portal d'Inscripcions.
- Projecte sense ànim de lucre: el cost fix ha de ser mínim mentre no hi hagi subscriptors.

## Mapa

| # | Decisió | Estat |
|---|---|---|
| 1 | Tecnologia | **Astro** (3-10-2026) |
| 2 | Allotjament i base de dades | **Cloudflare** (3-10-2026) |
| 3 | Com s'escriu el contingut (LaTeX, Markdown o tots dos) | **MDX + PDF de LaTeX** (4-10-2026) |
| 4 | Com s'organitza el contingut (assignatura → tema → lliçó…) | **Assignatura → tema → capítol** (4-10-2026) |
| 5 | Comptes: com s'entra i quines dades es guarden (RGPD) | **Correu amb enllaç i codi** (4-10-2026) |
| 6 | Vídeos: on s'allotgen els gratuïts i els de pagament | Els gratuïts, a YouTube (`youtube-nocookie.com`, camp `video` del capítol); els de pagament, pendent |
| 7 | Exercicis interactius: com es fan i on es guarda el progrés | **Fet** (16-11-2026): vegeu [exercicis-interactius.md](exercicis-interactius.md) |
| 8 | Pagaments i subscripció (segona fase) | Pendent |
| 9 | Figures dels capítols | **SVG en línia i pas a pas** (21-10-2026) |
| 10 | Proves del codi de PRO2 | **Compilar i comparar la sortida** |
| 11 | Publicació | **Amb `git push` a `main`** (22-10-2026) |
| 12 | Contribucions i editor web | **Propostes revisades pels editors** (5-11 i 12-11-2026) |
| 13 | Fòrum | **Fils públics a `/forum`** (8 a 13-11-2026) |
| 14 | Aparences | **Automàtic, clar, fosc, confort i paper** |
| 15 | Assignatures independents | **Dibuixos lliures, format comú** (3-12-2026) |
| 16 | Donacions | **Stripe i transferència bancària** (2-12-2026) |

## 1. Tecnologia

**Decidit: Astro, com a web completa** (contingut estàtic + servidor per als comptes, al mateix projecte).

La web és sobretot contingut (lliçons, PDF, vídeos) amb peces interactives a dins, i necessita un servidor per als comptes i el contingut de pagament.

**A. Astro, com a web completa (recomanada).**
- Les lliçons s'escriuen en Markdown/MDX, amb fórmules, codi i components interactius dins del text.
- Les pàgines de teoria surten estàtiques (ràpides i barates); les de compte i de pagament es generen al servidor, amb la mateixa eina.
- Els components interactius es poden escriure en el que vulguem (JS pla, Svelte, React…), i només carreguen JavaScript on cal.
- En contra: cal aprendre Astro i TypeScript, i instal·lar Node.js.

**B. SvelteKit.**
- Molt bo per a aplicacions molt interactives.
- En contra: està pensat per a aplicacions, no per a contingut; les col·leccions de lliçons i el Markdown s'han de muntar a mà.

**C. PHP + MySQL.**
- La tecnologia coneguda; funciona en qualsevol allotjament barat.
- En contra: escriure lliçons amb figures interactives és molt més feixuc, i el cercador, l'índex i la navegació s'han de fer de zero.

**D. Next.js.**
- Molt popular i amb molta documentació.
- En contra: és pesat, obliga a fer servir React i on funciona millor és a Vercel.

## 2. Allotjament i base de dades

**Decidit: Cloudflare.** Workers (web), D1 (base de dades SQLite), R2 (PDF i fitxers). Cost 0 € al començament i cap servidor a mantenir. L'accés a la base de dades anirà per un ORM perquè es pugui canviar d'allotjament sense reescriure la web.

Opcions que es van comparar:

| | Cost inicial | Manteniment | Base de dades | Fitxers (PDF, vídeos) |
|---|---|---|---|---|
| **Cloudflare** (Workers + D1 + R2) | 0 € (pla gratuït) | Cap servidor a mantenir | D1 (SQLite) | R2, sense cost per descàrrega |
| **Servidor propi** (VPS, p. ex. Hetzner) | ~5 € al mes | Actualitzacions, seguretat i còpies són feina teva | PostgreSQL | Al disc del servidor |
| **Vercel + Neon** | 0 € (pla gratuït) | Cap servidor a mantenir | PostgreSQL | Cal un servei a part |

Si l'accés a la base de dades es fa amb un ORM (p. ex. Drizzle), es pot canviar d'allotjament més endavant sense reescriure la web.

## 3. Com s'escriu el contingut

**Decidit: MDX per al text web, i els PDF fets amb LaTeX com a descàrrega.** Cada capítol és un fitxer `.mdx` amb unes dades a dalt (frontmatter) i el text a sota. Els dossiers en PDF continuen existint i s'enllacen des de l'assignatura i des de cada tema.

- **Fórmules**: amb `$…$` i `$$…$$`, com a LaTeX. Es converteixen a HTML amb KaTeX en compilar: no cal JavaScript al navegador, només el CSS de KaTeX, servit per la web.
- **Codi**: blocs de codi amb Shiki, amb dos temes (clar i fosc) que segueixen el botó de mode.
- **Format curt** (resums, currículum): admet `**negreta**`, `` `codi` `` i `$fórmula$`.
- Astro 7 fa servir un processador de Markdown nou (Sätteri) que ja reconeix les fórmules. Per això no calen `remark-math` ni `rehype-katex`: un connector petit (`eines/katex.mjs`) passa cada fórmula per KaTeX.
- Els esquemes són estrictes: si a un capítol li falta un camp (o en porta un que no toca), el build peta i diu quin fitxer és.

**A. MDX + PDF (triada).**
- Les fórmules s'escriuen igual que a LaTeX, i el text es pot copiar dels dossiers.
- Es poden posar components interactius dins del text quan calgui.
- En contra: hi ha dues versions del contingut (web i PDF) que s'han de mantenir.

**B. Només LaTeX, convertit a web (p. ex. amb Pandoc).**
- Una sola font.
- En contra: la conversió de figures i entorns propis dona problemes, i no permet components interactius.

**C. Només PDF.**
- Zero feina extra.
- En contra: no es pot llegir bé al mòbil, no es pot enllaçar un concepte i no es pot desar el progrés per capítols.

## 4. Com s'organitza el contingut

**Decidit: assignatura → tema → capítol**, amb autors. Un capítol és un concepte (més o menys un apartat «1.3» d'un dossier), i cada tema acaba amb un capítol de consolidació.

```
Web/src/content/
  assignatures/par.yaml          sigla, nom, quadrimestre, ordre, descripció, destacada, nota, pdfs[], autors[]
  persones/roger-bitlloch.yaml   nom, pàgina, inicials, foto, presentació, enllaços, seccions[]
Material/
  par/01-introduccio-al-paral-lelisme/
    tema.yaml                    numero, titol, resum, pdf
    01-inici-del-paral-lelisme.mdx   titol, numero, resum, estat, autors
```

- **Rutes**: `/par`, `/par/<tema>`, `/par/<tema>/<capitol>`. El número de la carpeta i del fitxer serveix per ordenar; a la ruta no hi surt (`/par/mesurar-el-paral-lelisme/escalabilitat`). Els números han d'anar seguits des de l'1 (o des del 0, si el tema té un capítol 0 de presentació): si no, el build peta.
- **Estat** de cada capítol: `en-preparacio` (encara no té pàgina: a les llistes surt «En preparació», sense enllaç), `esborrany` (text sense revisar) i `revisat`.
- **Autors**: cada assignatura i cada capítol porta una llista d'autors que apunta a `persones/`. Afegir un autor és afegir-hi un YAML.
- **PDF**: van a `Material/<sigla>/extres/`. Les pàgines només enllacen els que hi són de debò (la llista es calcula en compilar, a `astro.config.mjs`), perquè un PDF que encara no s'ha penjat no deixi un enllaç trencat.
- Totes les pàgines de contingut són **estàtiques**. El progrés s'omple al navegador amb una crida a l'API.
- Canvis respecte de la proposta inicial: `persones` porta `pagina` en lloc de `slug` (és la ruta de la pàgina, «RogeR_Bitlloch») i `inicials` (per al monograma). Els capítols poden portar `paginaPdf` (opcional) per enllaçar la pàgina exacta del dossier.

## 5. Comptes

**Decidit: accés sense contrasenya per correu, amb un enllaç i un codi de 6 xifres**, com al Portal d'Inscripcions. Base de dades D1 amb Drizzle i correu amb Brevo.

- Un sol correu amb **dues maneres d'entrar que són el mateix accés**: l'enllaç i el codi. Gastar-ne una gasta l'altra. El codi és per quan llegeixes el correu al mòbil i entres des de l'ordinador.
- **Obrir l'enllaç no el gasta**: ensenya un botó «Entra», i el que el gasta és prémer-lo. Hi ha bústies que obren tots els enllaços per comprovar-los.
- Valen **tots els accessos no caducats** (15 minuts), no només l'últim. Entre correu i correu al mateix correu, una espera que creix: 2 minuts després del primer, 5 després del segon, 10, 30 i, del cinquè en endavant, 1 hora (es reinicia en entrar bé o al cap de 24 h). Els correus que no tenen compte, des d'una IP, també: cada 3, 2 minuts, després 5, 10, 30 i 1 hora (es reinicia al cap de 24 h), perquè provar correus que no existeixen surti car. El codi va sempre amb el correu, i hi ha un màxim de 5 errors per correu cada 15 minuts i de 15 al dia (SEG-01: no s'invaliden els codis anteriors, perquè demanar-ne un de nou per error no els trenqui).
- «Recorda aquest dispositiu» (marcat per defecte): sessió de 30 dies. Sense marcar: galeta de sessió, que s'esborra en tancar el navegador (al servidor caduca igualment al cap d'un dia).
- El compte es crea la primera vegada que s'entra. La web no diu mai si un correu té compte o no.
- A la base de dades només hi ha **hashos SHA-256** dels tokens, els codis i les sessions. El consum es fa amb un sol `UPDATE … WHERE usat IS NULL AND caduca > ara`, perquè dues peticions alhora no obrin dues sessions.
- Galeta `HttpOnly`, `Secure` i `SameSite=Lax`. Astro comprova l'origen dels POST (`security.checkOrigin`).
- **Dades que es guarden**: correu, progrés (capítols llegits i quan), data d'alta i d'últim accés. Res més. Tot és a Cloudflare, a la UE. Vegeu `/privacitat`.
- **Correu**: Brevo, per l'API HTTP, amb el secret `BREVO_API_KEY`. Tot l'enviament és a `src/lib/correu.ts`. En local, sense clau, l'enllaç i el codi surten a la consola. A producció sense clau, `/entra` diu que els comptes arriben aviat.

Taules: `usuaris`, `accessos`, `intents` (codis equivocats), `sessions` i `progres` (clau única per usuari i capítol). Les migracions són a `migracions/` i es generen amb `npx drizzle-kit generate`.

Es va descartar:
- **Contrasenyes**: cal guardar-les bé, recuperar-les i protegir-les, per desar només un progrés.
- **Entrar amb Google/GitHub**: depèn de tercers i no tothom en té compte; el correu el té tothom.
- **Sessions d'Astro amb KV**: el progrés ja va a D1, i així hi ha un sol lloc amb dades.


## 9. Figures dels capítols

**Decidit: SVG en línia dins del capítol, amb el component `<Figura>` i dibuixos parametritzables** (els `Dibuix…` de `src/components/mdx/`). Es va decidir en començar el curs de PRO2.

- Com que l'SVG és dins de la pàgina, els colors surten de les variables del mode (`--tinta`, `--corall`, `--fons-targeta`…) a través de classes (`f-caixa`, `f-text`…). Una sola figura serveix per al mode clar i el fosc.
- Els dibuixos que es repeteixen es generen en compilar a partir de dades (`elements={[3, 7, 1]}`, `arbre="(5 (3 1 4) (8 . 9))"`): un exercici pot tenir tantes figures com calgui sense escriure SVG a mà, i totes tenen el mateix estil.
- Cada dibuix genera sol el text alternatiu (`aria-label`) a partir de les dades. Es pot canviar amb `alt`.
- L'SVG porta l'amplada natural del `viewBox` i `max-width: 100%`: al mòbil s'encongeix i a l'ordinador no es fa enorme.

Es va descartar:
- **Fitxers SVG a part** (`extres/figures/`): calen dues versions (clar i fosc) o colors fixos, i cada canvi és editar un fitxer a mà.
- **Una llibreria de diagrames** (Mermaid…): afegeix JavaScript al navegador i no controles l'estil ni els colors de marca.

**Ampliat (21-10-2026): animacions pas a pas.** Per a les estructures de dades, una tira de dibuixos estàtics un sota l'altre costava de seguir. Ara hi ha `<PasAPas>`, com als cursos i vídeos de programació: el codi amb la línia que s'executa marcada, el dibuix de l'estructura en aquell moment i una explicació curta, amb botons (i teclat) per avançar, tornar enrere o reproduir-ho sol.

- Cada pas és un dibuix dels de sempre, generat en compilar: el navegador només n'ensenya un cada vegada (un fos suau entre passos). El JavaScript és mínim i no dibuixa res.
- Sense JavaScript o en imprimir, es veuen tots els passos seguits: no es perd contingut.
- Dibuixos nous per poder-ho explicar tot pas a pas: `DibuixNodes` (punters lliures, enllaços nous en corall i vells discontinus) i `DibuixMap`; i a `DibuixArbre`, el contorn dels recorreguts.

Es va descartar animar el moviment de cada caixa (com un vídeo de debò): cal dibuixar-ho al navegador amb JavaScript, i el fos entre passos amb el canvi marcat en corall ja s'entén igual.

## 10. Proves del codi de PRO2

De moment només PRO2 en té (PAR no porta programes complets). Tot programa complet dels capítols de PRO2 és a `Web/proves/pro2/` i `npm run proves:pro2` el compila amb `g++ -std=c++17 -Wall -Wextra -Werror` i n'executa la sortida contra l'esperada (`nom.in` → `nom.out`). Una carpeta és un programa de diversos fitxers (`.hh` i `.cc`). `proves/pro2/comu/` té una implementació pròpia de `BinTree` (i de `Tree` quan calgui) amb la mateixa interfície que fa servir l'assignatura, perquè les proves no depenguin del material de la FIB.

## 11. Publicació

**Decidit: cada `git push` a `main` publica aularibit.cat sol.** El workflow `.github/workflows/desplega.yml` ho comprova, aplica les migracions de D1 i fa `wrangler deploy`.

- Així, el que hi ha a producció és sempre un commit. Per provar sense tocar producció, `npm run proves`.

Es va descartar:
- **Publicar a mà** (`npm run desplega`): puja la carpeta tal com està, encara que no hi hagi commit, i no se sap què hi ha publicat. Es queda només per a emergències.

## 12. Contribucions i editor web

**Decidit: tothom amb compte pot proposar canvis, i els publica un editor.** Les normes tècniques són a [Web/CLAUDE.md](../Web/CLAUDE.md).

- **Editor web** (`/editor`): CodeMirror, pensat per a ordinador. No hi ha «Desa»: el text es guarda sol al navegador i res va a la base de dades fins que s'envia.
- **Editors** (`EDITORS`): «Publiquen», que és un commit directe a `main`. Només ells creen capítols nous.
- **La resta**: «Envia a revisió». L'editor l'accepta, la rebutja, demana canvis o la retoca i la publica.
- **Atribució**: l'àlies del perfil (o «un lector») va al commit i als `collaboradors` del capítol, no als `autors`.
- **Administració** a `/admin`, amb el mateix pany que `/editor`.

## 13. Fòrum

**Decidit: un sol lloc públic per preguntar, avisar i col·laborar, a `/forum`.**

- **Públics**: dubtes, errors i propostes de canvi (amb el diff, comentaris i «Ho he revisat»). **Privats**: col·laborar i material.
- El llegeix tothom, sense compte. Hi respon tothom amb compte; les respostes dels admins surten com a «AulariBIT».
- **Moderació**: els editors poden amagar, mostrar i esborrar respostes. Hi ha un límit de missatges per minut.
- Cada assignatura hi porta amb la franja «Dubtes», a sobre dels temes.

## 14. Aparences

**Decidit: automàtic, clar, fosc, confort i paper.** Confort és fosca i paper és clara; només canvien el fons i les tintes, amb l'indi i el corall de sempre ([marca.md](marca.md)).

- Es trien a `/compte` i es desen al navegador i, amb sessió, al compte.

## 15. Assignatures independents

**Decidit: cada assignatura dibuixa a la seva manera.** Comú a totes només hi ha el format: les caixes, les pestanyes, el marc del pas a pas i els colors de les variables, perquè surtin bé a totes les aparences.

## 16. Donacions

**Decidit: un pop-up «Fes una aportació» amb dues maneres de donar**: amb targeta a Stripe (enllaç de donació, l'import el tries tu) i per transferència bancària (l'IBAN, amb un botó per copiar-lo).

- No és cap subscripció: els pagaments queden per a la decisió 8.

Es va descartar:
- **Ko-fi**: es volia una cosa més austera i amb la marca d'AulariBIT.
