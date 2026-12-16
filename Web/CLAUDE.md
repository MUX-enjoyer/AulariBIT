# AulariBIT · Web

El projecte Astro sencer (src, public, eines, proves, migracions i configuració). Totes les ordres npm i les rutes tècniques d'aquest fitxer són relatives a aquesta carpeta. Les normes generals (idioma, to, marca) són al [CLAUDE.md](../CLAUDE.md) de l'arrel; les del contingut, a [Material/CLAUDE.md](../Material/CLAUDE.md).

## Tecnologia

- **Astro** (TypeScript estricte) amb l'adaptador de Cloudflare. Decisions i motius a [Docus/decisions.md](../Docus/decisions.md).
- **Cloudflare**: Workers per a la web, D1 per a la base de dades, R2 per als fitxers. Configuració a `wrangler.jsonc`.
- Node.js 22 (el mateix que la CI). On és a la màquina, a [Docus/operacions.md](../Docus/operacions.md).

```bash
npm run dev          # servidor local a http://localhost:4321
npm run build        # compila a dist/
npm run check        # astro check (TypeScript)
npm test             # proves (Vitest) de la lògica d'accés
npm run enllacos     # comprova que no hi ha enllaços interns trencats (després del build)
npm run miniatures   # miniatures dels capítols nous (després del build; --totes per refer-les); cal tornar a compilar
npm run migra:local  # aplica les migracions a la D1 local (cal per provar els comptes)
npm run migra        # aplica les migracions a la D1 remota (el desplegament automàtic ja ho fa)
npm run proves       # check + build + enllaços + versió de proves a https://proves-aularibit.aularibit.workers.dev (producció no canvia)
npm run desplega     # NO l'usis: publica la carpeta tal com està, sense commit (només emergències, amb el seu sí)
npm run public       # passa l'últim commit al repo públic (MUX-enjoyer/AulariBIT); vegeu Docus/repo-public.md
npm run porta-pr -- N  # porta al privat el PR N del repo públic
npm run accessibilitat # comprova l'accessibilitat de les pàgines (eines/accessibilitat.mjs)
npm run proves:pro2  # compila i executa els programes de PRO2 de proves/pro2/ (vegeu Docus/decisions.md, 10)
node eines/genera-icones.mjs   # refà les icones de la web
node eines/genera-og.mjs       # refà la imatge per compartir (og.png)
python3 eines/compila-apunts.py <sigla>  # compila els PDF d'una assignatura (vegeu Material/CLAUDE.md)
```

- **Publicar**: es publica fent `git push` a `main`. El workflow [.github/workflows/desplega.yml](../.github/workflows/desplega.yml) comprova, aplica les migracions de D1 i publica (amb el secret `CLOUDFLARE_API_TOKEN` del repo). Per saber què hi ha a producció: `npx wrangler deployments list` contra `git log`.
- Web publicada: **https://aularibit.cat** (domini propi del Worker `aularibit`). Còpia a https://aularibit.aularibit.workers.dev.
- Base de dades D1 `aularibit` (jurisdicció UE), accessible com a `env.DB` (`import { env } from 'cloudflare:workers'`). Esquema amb Drizzle a `src/lib/bd/esquema.ts`; les migracions van a `migracions/` i es generen amb `npx drizzle-kit generate --name <nom>`.
- Secret `EDITORS` (correus dels editors, separats per comes): cal `npx wrangler secret put EDITORS` abans de publicar; sense ell, ningú no és editor en producció. En local, a `.dev.vars` (`EDITORS=correu@exemple.cat`).
- Secret `IP_SAL` (sal de les empremtes d'IP dels límits): `npx wrangler secret put IP_SAL` amb un text aleatori llarg (p. ex. `openssl rand -hex 32`). Sense ell, l'empremta és un SHA-256 simple i tot funciona igual; en posar-lo, els comptadors d'IP de l'últim dia es reinicien una vegada. En local, a `.dev.vars` si es vol provar.
- **Captcha a /login** (Cloudflare Turnstile, `src/lib/captcha.ts`): només surt quan hi ha molts intents seguits (5 enviaments en 10 minuts des d'una IP, o 20 en 5 minuts entre tothom). Per activar-lo: crea un widget a Cloudflare (Turnstile, mode «Managed», domini aularibit.cat), posa la clau pública a `vars.TURNSTILE_SITE_KEY` de `wrangler.jsonc` i la secreta amb `npx wrangler secret put TURNSTILE_SECRET`. Si en falta una, el captcha queda desactivat. En local, la secreta va a `.dev.vars` (`TURNSTILE_SECRET=`). Cloudflare dona claus de prova que sempre passen: pública `1x00000000000000000000AA`, secreta `1x0000000000000000000000000000000AA`.
- Secret `BREVO_API_KEY` (correus d'accés). Sense clau: en local els correus surten a la consola; a producció els comptes queden desactivats.
- **Vídeos**: camp `video` del YAML del capítol (enllaç de YouTube). Surt sota el resum, amb `youtube-nocookie.com`.
- Després de canviar `wrangler.jsonc`: `npx wrangler types`.
- El secret `GITHUB_EDITOR_TOKEN` (editor web) caduca l'**1-9-2027**. Si l'editor diu «GitHub no accepta el token…», cal fer-ne un de nou (fine-grained, només el repo, Contents: Read and write, Actions: Read-only) i `npx wrangler secret put GITHUB_EDITOR_TOKEN`.
- **Mòbil**: la web no està pensada per a mòbil, però s'hi ha de poder llegir bé. Prioritza el text del capítol i plega la resta amb patrons coneguts (capçalera que marxa en baixar, seccions plegables, calaix lateral).

## Servidor local

Per arrencar el servidor de desenvolupament, en segon pla: `astro dev --background`. Es gestiona amb `astro dev stop`, `astro dev status` i `astro dev logs`.

**Els scripts no carreguen amb `npm run dev`** (comprovat el 9-12-2026, Astro 7.3.5): les pàgines surten, però els scripts donen 404 i no funcionen ni la icona d'usuari, ni el progrés, ni els controls. Per provar-ho de debò, compila i entra al Worker: `npm run build` i `npx wrangler dev -c dist/server/wrangler.json --port <PORT> --persist-to .wrangler/state`. Després de cada `build`, atura'l i torna'l a arrencar: atura també el procés pare (`wrangler`, amb `ps -o ppid`), o el següent peta amb «Address already in use» (port de l'inspector, 9229). No el matis amb `pkill -f`: el patró també troba l'ordre que l'executa. Dos `wrangler dev` alhora necessiten `--inspector-port` diferent. Per entrar amb sessió, afegeix `--var BREVO_API_KEY:x` (sense clau els comptes són desactivats) i crea l'accés a mà.

Documentació d'Astro: https://docs.astro.build. Abans de tocar-ho, mira'n la guia: [rutes](https://docs.astro.build/en/guides/routing/), [components](https://docs.astro.build/en/basics/astro-components/), [components d'altres frameworks](https://docs.astro.build/en/guides/framework-components/), [col·leccions de contingut](https://docs.astro.build/en/guides/content-collections/), [estils](https://docs.astro.build/en/guides/styling/) i [idiomes](https://docs.astro.build/en/guides/internationalization/).

## Peces noves

Receptes deduïdes del codi. Si alguna no et quadra amb el que veus, pregunta abans de seguir-la.

### Un component MDX nou

1. `src/components/mdx/<Nom>.astro`. Copia'n un de semblant (`DibuixPila.astro`): es dibuixa dins d'una `<Figura>` i fa servir els ajuts de `dibuix.ts`. Només els colors de les classes `f-*` de `Figura.astro`, cap color escrit, i cap mida de lletra amb número (només `--mida-…`). Que accepti `nu`, `miniatura` i `alt` com els altres `Dibuix…`.
2. Importa'l i afegeix-lo a `componentsMdx` a `src/components/mdx/index.ts`.
3. Afegeix-lo a `src/lib/editor/cataleg.ts` (nom, grup, descripció i plantilla amb `⟨…⟩`, que ha de compilar). Si no hi és, `npm test` falla.
4. Documenta'l a `Docus/com-escriure.md` (Components o Figures).
5. Comprova: `npm run check && npm test && npm run build`, i mira'l en clar i fosc i a 375 px.

### Una pàgina o una API nova

- Pàgina: `src/pages/<ruta>.astro`, amb `Base.astro` (o `PaginaText.astro` per a text llarg, o `PaginaAssignatura.astro`). Estils amb les variables i mides de `Base.astro` (vegeu [Docus/disseny-web.md](../Docus/disseny-web.md)). Les adreces no acaben en barra (`trailingSlash: 'never'`) i es generen com a fitxer (`build.format: 'file'`).
- Privada (només editors): copia el control d'accés de `src/pages/admin/index.astro` (sense sessió, a `/login`; amb una sessió que no és d'editor, `noTrobat`) i la capçalera `x-robots-tag: noindex`. Que no surti al sitemap: afegeix-la al filtre de `sitemap()` a `astro.config.mjs`.
- Si l'enllaces des del menú, toca `src/components/Capcalera.astro` (o `Peu.astro`).
- `/api/visita` només compta les pàgines que existeixen.
- API (`src/pages/api/`): comprova la sessió i, en les que escriuen, l'origen (`request.headers.get('origin') !== url.origin`); limita-la amb `src/lib/limits.ts` si rep missatges d'usuaris, i no tornis mai el correu d'altri.
- Comprova: `npm run check`, `npm test`, `npm run build` i `npm run enllacos`.

## Normes de codi

- Mides de lletra: només les de l'escala (`--mida-xs` … `--mida-h1`), mai un número.
- Colors: només els de marca i les variables de `Base.astro`, cap color escrit a mà.
- Tot el que es veu igual a tots els pas a pas és a `src/lib/pas-a-pas/definicio.ts`.
- Els components dels capítols s'afegeixen també a `src/lib/editor/cataleg.ts`.
- Normes i excepcions de disseny: [Docus/disseny-web.md](../Docus/disseny-web.md).

## On és cada cosa

- Comptes, accés, visites, editor, propostes, Fòrum i avisos en pop-up: [Docus/arquitectura-web.md](../Docus/arquitectura-web.md).
- Pràctiques (la barra, la pantalla, el progrés): [Docus/exercicis-interactius.md](../Docus/exercicis-interactius.md), «Com es veu a la web».
- Redireccions dels dominis, DNS i el Node a la màquina: [Docus/operacions.md](../Docus/operacions.md).

## Mode clar i fosc

- El mode el marca `data-mode="clar|fosc"` a `<html>`. Els colors es defineixen com a variables a `Base.astro` (`--fons`, `--fons-targeta`, `--tinta`, `--tinta-suau`, `--vora`, `--indi`, `--corall`). No es fa servir `prefers-color-scheme` als estils: només decideix el mode inicial si l'usuari no n'ha triat cap.
- **Aparences** (`src/lib/aparenca.ts`): automàtic, clar, fosc, confort i paper. Es trien a `/compte` (pestanya Compte) i es desen al navegador (`localStorage` «aparenca»; la clau antiga «mode» encara es llegeix) i, amb sessió, al compte (`usuaris.aparenca`): si has entrat, mana la del compte. Confort és fosca i paper és clara (`data-mode`), i només canvien fons i tintes amb `data-tema="confort|paper"` a `Base.astro`, amb l'indi i el corall de sempre. L'interruptor de la capçalera va per parelles: clar ↔ fosc i paper ↔ confort.
- Imatges amb versió per a cada mode: `class="nomes-clar"` i `class="nomes-fosc"`.
- El favicon no segueix el botó sinó l'aspecte del navegador: `public/favicon.svg` (= `Docus/marca/favicon/favicon.svg`) porta el canvi a dins, i `Base.astro` tria `public/marca/favicon-{clar,fosc}.svg` segons el mode del navegador. L'interior de la caixa va pintat del fons (crema o nit).

## Contingut a la web

- Els manuals en PDF de `/projecte` (marca, disseny i temari) són còpies de `Docus/` a `public/documents/` i s'obren en una pestanya nova. Quan se'n refà un, cal tornar-lo a copiar. Les bases no s'hi copien mai: són privades.
- Miniatures dels capítols (quadres de la pàgina de l'assignatura) a `public/miniatures/`, en mode clar i fosc. Les fa `eines/miniatures.mjs` amb el Chrome de l'ordinador (`playwright-core`). Si en falta una, el quadre mostra el número del capítol. Si una figura del capítol porta `miniatura` (`<Figura miniatura>` o `<DibuixCompilacio … miniatura />`), la miniatura és aquesta figura sola, escalada perquè hi càpiga sencera; amb `nu miniatura`, només aquella peça d'una figura. Quan canvia molt un capítol o l'estil, cal refer-les amb `--totes`.
- Enllaços d'interès (repositoris, apunts o webs d'altres bandes): camp `enllacos` del YAML de l'assignatura (`titol`, `href` amb https, i opcionals `descripcio` i `autor`). Surten en un quadre petit a l'esquerra del dels apunts, amb un botó que obre una finestra amb tots els enllaços; sense enllaços, no surt. També surten al Llegat fiber (`/llegat`), a «Materials externs»; allà només s'hi escriu a mà el material que no és d'una assignatura concreta.
