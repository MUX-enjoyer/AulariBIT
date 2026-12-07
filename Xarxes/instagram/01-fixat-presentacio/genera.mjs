// Genera les imatges del carrusel (1080 × 1350) a partir de carrusel.html: una per <section>.
// Les seccions amb data-fitxer (p. ex. les propostes de portada) es desen amb aquell nom,
// i no compten per a la numeració del carrusel.
// Fa servir el playwright-core de Web/ i el Chrome de l'ordinador, com eines/miniatures.mjs.
//
// Ús (des de l'arrel del repositori):
//   node Xarxes/instagram/01-fixat-presentacio/genera.mjs
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(aqui, '../../../Web/package.json'));
const { chromium } = require('playwright-core');

// Fora les imatges d'abans, per si ara n'hi ha menys
for (const f of readdirSync(aqui)) if (/^\d\d\.png$|^complet\.png$/.test(f)) rmSync(path.join(aqui, f));
rmSync(path.join(aqui, 'propostes'), { recursive: true, force: true });

const navegador = await chromium.launch({ channel: 'chrome' });
const pagina = await navegador.newPage({ viewport: { width: 1080, height: 1350 } });
await pagina.goto(pathToFileURL(path.join(aqui, 'carrusel.html')).href);
await pagina.evaluate(() => document.fonts.ready);

let n = 0;
for (const diapo of await pagina.locator('section.diapo').all()) {
	const nom = await diapo.getAttribute('data-fitxer');
	const fitxer = path.join(aqui, nom ?? `${String(++n).padStart(2, '0')}.png`);
	mkdirSync(path.dirname(fitxer), { recursive: true });
	await diapo.screenshot({ path: fitxer });
	console.log('·', path.relative(process.cwd(), fitxer));
}
await navegador.close();
