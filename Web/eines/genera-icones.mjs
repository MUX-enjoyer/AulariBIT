// Genera les icones PNG de l'app (manifest i iPhone) a partir dels SVG de Docus/marca:
//   node eines/genera-icones.mjs
// Fa servir el Chrome de l'ordinador (playwright-core). Els SVG no es toquen: només es rasteritzen.
// Les icones són d'una mida petita: isotip (sense pins), mai l'imagotip.
import { readFileSync, mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';

// Icona de xarxes: l'isotip al 58 % d'un quadrat crema
const xarxes = readFileSync('../Docus/marca/xarxes/aularibit-xarxes-clar.svg', 'utf8');
// Isotip sol, sense fons
const isotip = readFileSync('../Docus/marca/isotip/aularibit-isotip-clar.svg', 'utf8');

// [fitxer, mida, html]
const icones = [
	// Icona normal: la de xarxes, tal com és
	['icona-192.png', 192, `<div class="ple">${xarxes}</div>`],
	['icona-512.png', 512, `<div class="ple">${xarxes}</div>`],
	// «Maskable»: fons crema fins a la vora i l'isotip dins de la zona segura (cercle del 80 %: la diagonal del 56 % hi cap)
	['icona-maskable-512.png', 512, `<div class="fons"><div class="segur">${isotip}</div></div>`],
	// iPhone: quadrada i sense transparència (iOS arrodoneix les cantonades)
	['apple-touch-icon.png', 180, `<div class="ple">${xarxes}</div>`],
];

mkdirSync('public/icones', { recursive: true });
const navegador = await chromium.launch({ channel: 'chrome' });
for (const [fitxer, mida, contingut] of icones) {
	const pagina = await navegador.newPage({ viewport: { width: mida, height: mida } });
	await pagina.setContent(`<!doctype html><style>
		* { margin: 0; } html, body { width: ${mida}px; height: ${mida}px; background: transparent; }
		.ple svg { width: ${mida}px; height: ${mida}px; display: block; }
		.fons { width: ${mida}px; height: ${mida}px; background: #FBF7F2; display: grid; place-items: center; }
		.segur svg { width: ${mida * 0.56}px; height: ${mida * 0.56}px; display: block; }
	</style>${contingut}`);
	await pagina.screenshot({ path: `public/icones/${fitxer}`, omitBackground: true });
	await pagina.close();
	console.log(`✓ public/icones/${fitxer}`);
}
await navegador.close();
