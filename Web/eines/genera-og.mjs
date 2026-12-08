// Genera public/og.png (1200 × 630), la imatge que surt quan es comparteix un enllaç
// (WhatsApp, Instagram, xarxes…). Fa una captura d'una pàgina HTML amb Playwright.
//   node eines/genera-og.mjs
// Fa servir el Chrome de l'ordinador (playwright-core).
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const imagotip = readFileSync('public/marca/aularibit-imagotip-clar.svg', 'utf8');
const font = (familia, fitxer) =>
	`data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/${familia}/files/${fitxer}`).toString('base64')}`;

// Com el capçal de la portada: fons crema, el logo gran al centre i el lema amb «qualitat,»
// invertit (tallat) i «accessible a tothom» subratllat en corall.
const html = `<!doctype html><html><head><style>
@font-face { font-family: 'IBM Plex Sans'; font-weight: 400; src: url(${font('ibm-plex-sans', 'ibm-plex-sans-latin-400-normal.woff2')}); }
@font-face { font-family: 'IBM Plex Sans'; font-weight: 700; src: url(${font('ibm-plex-sans', 'ibm-plex-sans-latin-700-normal.woff2')}); }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; background: #FBF7F2; color: #2E2A6B; font-family: 'IBM Plex Sans';
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 44px; }
.logo svg { width: 780px; height: auto; display: block; }
.lema { font-size: 46px; line-height: 1.55; text-align: center; }
.etiqueta { --tall: 0.35em; padding: 0.1em 0.45em; background: #2E2A6B; color: #FBF7F2;
  clip-path: polygon(0 0, calc(100% - var(--tall)) 0, 100% var(--tall), 100% 100%, var(--tall) 100%, 0 calc(100% - var(--tall))); }
.subratllat { text-decoration: underline #FF6C4A; text-decoration-thickness: 0.09em; text-underline-offset: 0.25em; }
</style></head><body>
<div class="logo">${imagotip}</div>
<p class="lema">Coneixement de <span class="etiqueta">qualitat,</span><br>en <strong>català</strong> i <span class="subratllat">accessible a tothom</span>.</p>
</body></html>`;

const navegador = await chromium.launch({ channel: 'chrome' });
const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 } });
await pagina.setContent(html, { waitUntil: 'load' });
await pagina.evaluate(() => document.fonts.ready);
await pagina.screenshot({ path: 'public/og.png' });
await navegador.close();
console.log('✓ public/og.png');
