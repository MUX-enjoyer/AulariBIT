// Miniatures dels capítols (la vista prèvia dels quadres de la pàgina de l'assignatura).
// Fa una captura de cada capítol de dist/ en mode clar i en mode fosc amb el Chrome de l'ordinador
// i la desa a public/miniatures/<assignatura>/<tema>/<capitol>-<mode>.webp.
// Cal haver compilat abans (npm run build). Després, torna a compilar perquè les miniatures hi surtin.
//   node eines/miniatures.mjs            → només els capítols que no en tenen
//   node eines/miniatures.mjs --totes    → totes de nou (després de canviar el text o l'estil)
//   node eines/miniatures.mjs par/mesurar-el-paral-lelisme  → només les que comencen així
// Si el capítol té una figura marcada amb `miniatura` (<Figura miniatura> o un Dibuix… miniatura),
// la miniatura és aquesta figura sola, centrada, en lloc del començament de la pàgina.
import { createServer } from 'node:http';
import { readFileSync, readdirSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname, extname, relative } from 'node:path';
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const ARREL = 'dist/client';
const SORTIDA = 'public/miniatures';
// La captura es fa a 800×500 (el text ocupa tota l'amplada) i es desa a 480×300 (prou per als quadres, també en pantalles denses)
const AMPLE = 480;
const ALT = 300;

const args = process.argv.slice(2);
const totes = args.includes('--totes');
const filtres = args.filter((a) => !a.startsWith('--'));

if (!existsSync(ARREL)) {
	console.error('No hi ha dist/client: primer fes «npm run build».');
	process.exit(1);
}

// Capítols: les pàgines a tres nivells, <assignatura>/<tema>/<capitol>.html
function capitols(dir = ARREL) {
	return readdirSync(dir).flatMap((nom) => {
		const cami = join(dir, nom);
		if (statSync(cami).isDirectory()) return capitols(cami);
		const ruta = relative(ARREL, cami).replaceAll('\\', '/');
		return ruta.endsWith('.html') && ruta.split('/').length === 3 ? [ruta.slice(0, -5)] : [];
	});
}

const TIPUS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json' };

// Servidor mínim de dist/client (/par → par.html, com Cloudflare)
const servidor = createServer((req, res) => {
	let cami = decodeURIComponent(new URL(req.url, 'http://x').pathname);
	let fitxer = join(ARREL, cami);
	if (!existsSync(fitxer) || statSync(fitxer).isDirectory()) fitxer = join(ARREL, `${cami}.html`);
	if (!existsSync(fitxer)) {
		res.writeHead(404).end();
		return;
	}
	res.writeHead(200, { 'content-type': TIPUS[extname(fitxer)] ?? 'application/octet-stream' });
	res.end(readFileSync(fitxer));
});
await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${servidor.address().port}`;

// Fora tot el que no és el capítol: capçalera, temari, molles, barres i avisos
const CSS_CAPTURA = `
	.capcalera, .temari, .obre-temari, .molles, .barra-lectura, .avis, .salta { display: none !important; }
	html { scrollbar-width: none; }
`;

const navegador = await chromium.launch({ channel: 'chrome' });
let fetes = 0;
const llista = capitols().filter((r) => !filtres.length || filtres.some((f) => r.startsWith(f)));

for (const mode of ['clar', 'fosc']) {
	const context = await navegador.newContext({ viewport: { width: 800, height: 500 }, reducedMotion: 'reduce' });
	await context.addInitScript((m) => {
		localStorage.setItem('mode', m);
		localStorage.setItem('temari', 'tancat');
	}, mode);
	await context.route(/\/api\//, (r) => r.fulfill({ status: 404 }));
	const pagina = await context.newPage();
	for (const ruta of llista) {
		const desti = join(SORTIDA, `${ruta}-${mode}.webp`);
		if (!totes && existsSync(desti)) continue;
		await pagina.goto(`${base}/${ruta}`, { waitUntil: 'networkidle' });
		await pagina.addStyleTag({ content: CSS_CAPTURA });
		await pagina.evaluate(() => {
			const figura = document.querySelector('[data-miniatura]');
			if (!figura) return;
			// Pot ser una figura sencera o una sola peça de dins (amb `nu miniatura`): llavors la posem dins
			// d'una còpia buida de la seva figura, perquè els colors (les classes f-*) només s'apliquen dins de .figura
			let copia = figura.cloneNode(true);
			if (!figura.matches('figure')) {
				const pare = figura.closest('figure.figura');
				const dibuixPare = pare?.querySelector('.dibuix');
				if (pare && dibuixPare) {
					copia = pare.cloneNode(false);
					const d = dibuixPare.cloneNode(false);
					d.append(...figura.cloneNode(true).childNodes);
					copia.append(d);
				}
			}
			copia.removeAttribute('data-miniatura');
			copia.querySelector('figcaption')?.remove();
			copia.querySelectorAll('svg').forEach((svg) => (svg.style.minWidth = ''));
			const dibuix = copia.querySelector('.dibuix');
			if (dibuix) dibuix.style.overflow = 'visible';
			const fons = document.createElement('div');
			fons.style.cssText = 'position:fixed;inset:0;z-index:1000;display:grid;place-items:center;background:var(--fons);overflow:hidden';
			// La figura es col·loca com a la pàgina (amb l'amplada del text, i els dibuixos que no hi caben a sota)
			// i després s'escala sencera perquè ompli la captura sense tallar-se
			copia.style.cssText = 'margin:0;width:760px;transform-origin:center';
			fons.append(copia);
			document.body.append(fons);
			const peces = [...(dibuix ?? copia).children].map((c) => c.getBoundingClientRect());
			const esq = Math.min(...peces.map((r) => r.left));
			const dre = Math.max(...peces.map((r) => r.right));
			const dalt = Math.min(...peces.map((r) => r.top));
			const baix = Math.max(...peces.map((r) => r.bottom));
			const k = Math.min(720 / (dre - esq), 430 / (baix - dalt), 2.2);
			const cx = (esq + dre) / 2 - copia.getBoundingClientRect().left - 380;
			const cy = (dalt + baix) / 2 - copia.getBoundingClientRect().top - copia.getBoundingClientRect().height / 2;
			copia.style.transform = `scale(${k}) translate(${-cx}px, ${-cy}px)`;
		});
		await pagina.evaluate(() => document.fonts.ready);
		const png = await pagina.screenshot({ type: 'png' });
		mkdirSync(dirname(desti), { recursive: true });
		await sharp(png).resize(AMPLE, ALT).webp({ quality: 72 }).toFile(desti);
		fetes++;
		process.stdout.write(`\r${fetes} miniatures`);
	}
	await context.close();
}

await navegador.close();
servidor.close();
console.log(`\n✓ ${fetes} miniatures noves a ${SORTIDA} (${llista.length} capítols). Torna a compilar perquè hi surtin.`);
