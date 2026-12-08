# Repo públic

Hi ha dos repos:

- **`MUX-enjoyer/AulariBIT-privat`**: el de treball. Va connectat a Cloudflare (cada push a `main` publica la web) i hi escriu l'editor de la web.
- **`MUX-enjoyer/AulariBIT`**: el públic. És una còpia del privat sense el que no es publica, perquè tothom vegi com està fet i hi pugui proposar canvis.

## Què no hi va

- `Docus/privat/`: les bases del projecte.
- `Material/pro2/fib/`: el material oficial de la FIB.
- `Material/par/extres/par-guia-laboratoris.pdf`: la guia de laboratoris de PAR.
- `.claude/` i `.vscode/`: la configuració local dels agents i de l'editor.
- `.github/`: els workflows. Al públic no es desplega res, i els PR es comproven quan passen al privat.

La llista és a `EXCLOU`, al principi de `Web/eines/actualitza-public.sh`. Si algun dia hi ha res més que no s'ha de publicar, va en una d'aquestes carpetes o s'afegeix a la llista.

## Actualitzar el públic

Des de `Web/`, amb tot el que vols publicar ja amb commit:

```bash
npm run public
```

Agafa l'últim commit del privat, treu el que és a `EXCLOU`, ensenya què canvia i, si dius «s», ho puja al públic en un sol commit («Al dia amb la web (8-12-2026)»). El públic no té l'historial del privat: cada actualització és un commit nou. Els commits surten amb els dos comptes (RogeR Bitlloch i Mux-Enjoyer).

## Portar un PR del públic al privat

Els PR es fan al públic, però la web surt del privat. Quan n'acceptis un:

```bash
npm run porta-pr -- 12     # 12 és el número del PR
```

Aplica els commits del PR al privat, amb l'autor de qui l'ha fet. Revisa'l, fes push (es publica) i, al públic, tanca el PR amb un comentari: hi arribarà amb la propera actualització.

No es fusiona res directament al públic: el públic sempre és una còpia del privat.
