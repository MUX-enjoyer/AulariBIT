// Genera public/og.png (1200 × 630), la imatge que surt quan es comparteix un enllaç
// (WhatsApp, Instagram, xarxes…). Fa una captura d'una pàgina HTML amb Playwright.
//   node eines/genera-og.mjs
// Fa servir el Chrome de l'ordinador (playwright-core).
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const imagotip = readFileSync('public/marca/aularibit-imagotip-clar.svg', 'utf8');
const lletra = (pes) =>
	`data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/chakra-petch/files/chakra-petch-latin-${pes}-normal.woff2`).toString('base64')}`;
const text = `data:font/woff2;base64,${readFileSync('node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2').toString('base64')}`;

const html = `<!doctype html><html><head><style>
@font-face { font-family: 'Chakra Petch'; font-weight: 700; src: url(${lletra(700)}); }
@font-face { font-family: 'IBM Plex Sans'; font-weight: 400; src: url(${text}); }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; background: #2E2A6B; display: grid; place-items: center; }
.targeta { width: 1120px; height: 550px; background: #FBF7F2; padding: 64px 72px; display: flex; flex-direction: column; justify-content: space-between;
  clip-path: polygon(40px 0, 100% 0, 100% calc(100% - 40px), calc(100% - 40px) 100%, 0 100%, 0 40px); }
.logo svg { width: 520px; height: auto; display: block; }
h1 { font-family: 'Chakra Petch'; font-weight: 700; font-size: 58px; line-height: 1.1; color: #2E2A6B; max-width: 900px; }
.peu { display: flex; justify-content: space-between; align-items: center; font-family: 'IBM Plex Sans'; font-size: 26px; color: #5C5891; }
.web { font-family: 'Chakra Petch'; font-weight: 700; color: #FF6C4A; font-size: 30px; }
</style></head><body><div class="targeta">
<div class="logo">${imagotip}</div>
<h1>Coneixement de qualitat, en català i accessible a tothom.</h1>
<div class="peu"><span>Apunts i eines per aprendre les assignatures de la FIB</span><span class="web">aularibit.cat</span></div>
</div></body></html>`;

const navegador = await chromium.launch({ channel: 'chrome' });
const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 } });
await pagina.setContent(html, { waitUntil: 'load' });
await pagina.evaluate(() => document.fonts.ready);
await pagina.screenshot({ path: 'public/og.png' });
await navegador.close();
console.log('✓ public/og.png');
