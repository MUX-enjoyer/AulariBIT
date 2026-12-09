# Operacions

Coses d'explotació que no són codi: el Node a la màquina, els dominis i el correu. És el detall que abans era a [Web/CLAUDE.md](../Web/CLAUDE.md).

## Node.js

Node.js 22 (el mateix que la CI). A Linux és a `~/.local/opt/node`, enllaçat des de `~/.local/bin` (ja és al `PATH`).

## Redireccions

- **Redireccions**: el Worker `aularibit-redireccio` ([Web/redireccio/](../Web/redireccio/)) envia amb un 301 els dominis secundaris (`www.aularibit.cat`, `aularibit.com` i `www.aularibit.com`, tots dos dominis a Cloudflare) a `https://aularibit.cat`, mantenint el camí. Es publica a part: `npm run desplega:redireccio`.

## DNS

- **DNS (a Cloudflare)**: el correu continua a Nominalia. No es toquen els registres MX, TXT (SPF), SRV ni els CNAME `pop`, `authsmtp` i `autoconfig`, que han d'estar en «DNS only». Si el MX deixa d'apuntar a Nominalia durant 7 dies, Nominalia esborra la bústia.
