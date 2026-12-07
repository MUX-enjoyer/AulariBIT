<h1 align="center">
  <a href="https://aularibit.cat">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="Docus/marca/imagotip/aularibit-imagotip-fosc.svg">
      <img src="Docus/marca/imagotip/aularibit-imagotip-clar.svg" alt="AulariBIT" width="420">
    </picture>
  </a>
</h1>

<p align="center"><strong>Coneixement de qualitat, en català i accessible a tothom.</strong></p>

<p align="center">
  <a href="https://aularibit.cat">Web</a> ·
  <a href="https://aularibit.cat/forum">Fòrum</a> ·
  <a href="CONTRIBUTING.md">Com col·laborar</a> ·
  <a href="https://www.instagram.com/aularibit/">Instagram</a>
</p>

Web per aprendre les assignatures de la FIB: apunts clars, capítols curts (un per concepte) i exercicis per practicar. La teoria és gratuïta i oberta a tothom.

AulariBIT és un projecte independent de la FIB i la UPC.

## Com està fet

- **Material/**: el contingut. Una carpeta per assignatura, amb un fitxer `.mdx` per capítol (Markdown amb fórmules, codi i dibuixos).
- **Web/**: la web, feta amb [Astro](https://astro.build) i TypeScript, a Cloudflare.
- **Docus/**: com treballem: les [decisions](Docus/decisions.md), [com escriure un capítol](Docus/com-escriure.md) i els manuals de marca, de disseny i del temari.

Cada carpeta té un `README.md` que explica què hi ha.

## Com hi pots participar

- **Has trobat un error o tens un dubte?** Escriu-lo al [Fòrum](https://aularibit.cat/forum).
- **Vols millorar un capítol?** Fes-ho des de la mateixa web, amb l'[editor](https://aularibit.cat/editor), o aquí amb un *pull request*.
- **Vols escriure apunts nous?** Comença per [com escriure un capítol](Docus/com-escriure.md) i el [manual del temari](Docus/manual-del-temari.pdf).

Revisem totes les propostes abans de publicar-les. El que aportis queda sota la mateixa llicència que la resta, i sempre se't reconeix: surts a l'historial i com a col·laborador del capítol. Les condicions són a [CONTRIBUTING.md](CONTRIBUTING.md).

Aquest repositori és una còpia pública de la web. L'actualitzem cada cert temps, i les propostes que hi acceptem passen a la web en la propera actualització.

## Per provar-ho a l'ordinador

Cal Node.js 22 o més nou.

```bash
cd Web
npm install
npm run migra:local   # base de dades local, per provar els comptes
npm run dev           # http://localhost:4321
```

En local, els correus d'accés no s'envien: l'enllaç i el codi surten a la consola. Abans d'enviar un canvi, comprova que tot passa: `npm run check`, `npm test` i `npm run build`.

## Llicència

- **Contingut** (apunts, exercicis i documentació): [CC BY-NC-SA 4.0](LICENSE). El pots fer servir i compartir, citant-ne l'autor, sense vendre'l i amb la mateixa llicència.
- **Codi** (`Web/`): [MIT](Web/LICENSE).
- El nom i el logo d'AulariBIT no hi entren. Les fonts tenen la seva llicència (OFL).
