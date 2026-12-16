// Genera les històries d'Instagram (1080 × 1920) a partir de histories.html: una per <section class="diapo">,
// desada amb el nom del seu data-fitxer. Fa servir el playwright-core de Web/ i el Chrome de l'ordinador.
//
// Ús (des de l'arrel del repositori):
//   node Xarxes/histories/genera.mjs            (les imatges)
//   node Xarxes/histories/genera.mjs --guies    (a més, pinta en vermell el que Instagram tapa, a guies/)
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(aqui, '../../Web/package.json'));
const { chromium } = require('playwright-core');
const guies = process.argv.includes('--guies');

const navegador = await chromium.launch({ channel: 'chrome' });
const pagina = await navegador.newPage({ viewport: { width: 1080, height: 1920 } });
await pagina.goto(pathToFileURL(path.join(aqui, 'histories.html')).href);
await pagina.evaluate(() => document.fonts.ready);
if (guies) await pagina.evaluate(() => document.body.classList.add('guies'));
const desti = guies ? path.join(aqui, 'guies') : aqui;
mkdirSync(desti, { recursive: true });

// Avisa si un text surt de la zona segura (dalt, la barra del perfil; baix, la de respondre)
const avisos = await pagina.evaluate(() => {
	const fora = [];
	for (const d of document.querySelectorAll('section.diapo')) {
		const r = d.getBoundingClientRect();
		for (const t of d.querySelectorAll('h1, p, .etiqueta, .enllac')) {
			const q = t.getBoundingClientRect();
			if (q.top - r.top < 200 || r.bottom - q.bottom < 250) fora.push(`${d.dataset.fitxer}: «${t.textContent.trim().slice(0, 40)}» toca la zona tapada`);
		}
	}
	return fora;
});
for (const a of avisos) console.log('Avís:', a);

for (const d of await pagina.locator('section.diapo').all()) {
	const nom = await d.getAttribute('data-fitxer');
	await d.screenshot({ path: path.join(desti, `${nom}.png`) });
	console.log(path.join(desti, `${nom}.png`));
}
await navegador.close();
