// Miniatures dels capítols (la vista prèvia dels quadres de la pàgina de l'assignatura).
// Fa una captura de cada capítol de dist/ en mode clar i en mode fosc amb el Chrome de l'ordinador
// i la desa a public/miniatures/<assignatura>/<tema>/<capitol>-<mode>.webp.
// Cal haver compilat abans (npm run build). Després, torna a compilar perquè les miniatures hi surtin.
//   node eines/miniatures.mjs            → només els capítols que no en tenen
//   node eines/miniatures.mjs --totes    → totes de nou (després de canviar el text o l'estil)
//   node eines/miniatures.mjs par/mesurar-el-paral-lelisme  → només les que comencen així
// Cada miniatura és un cartell: el número i el nom del capítol ben grans i, en una targeta, la imatge.
// Amb una imatge ampla, el títol va a dalt; amb una d'alta, a l'esquerra. El fons és indi a tots, amb el número en corall.
// Si el capítol té una figura marcada amb `miniatura` (<Figura miniatura> o un Dibuix… miniatura),
// la imatge és aquesta figura sola, centrada; si no, la primera figura del capítol (a un «Prova-ho», la de l'eina
// uns quants passos endavant). Sense cap dibuix, el primer bloc de codi o el text.
import { createServer } from 'node:http';
import { readFileSync, readdirSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname, extname, relative } from 'node:path';
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const ARREL = 'dist/client';
const SORTIDA = 'public/miniatures';
// La captura es fa a 960×540 i es desa a 720×405 (prou per als quadres, també en pantalles denses)
const AMPLE = 720;
const ALT = 405;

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
	const context = await navegador.newContext({ viewport: { width: 960, height: 540 }, reducedMotion: 'reduce' });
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
		// Un «Prova-ho» comença sense res dibuixat: l'avancem uns quants passos
		if (!(await pagina.$('[data-miniatura]'))) {
			for (let i = 0; i < 3; i++) await pagina.evaluate(() => document.querySelector('.eina [data-accio="endavant"]')?.click());
		}
		await pagina.evaluate(() => document.fonts.ready);
		await pagina.evaluate(() => {
			const fes = (pare, estil, text) => {
				const e = document.createElement('div');
				e.style.cssText = estil;
				if (text) e.textContent = text;
				pare.append(e);
				return e;
			};
			const h1 = document.querySelector('h1[data-pagefind-meta^="num:"]');
			const copiaTitol = h1.cloneNode(true);
			copiaTitol.querySelectorAll('button, svg').forEach((e) => e.remove());
			const titol = copiaTitol.textContent.trim();

			// La imatge: la figura marcada, o la primera del capítol, o el primer bloc de codi, o el text
			const text = document.querySelector('.text-capitol');
			const figura = document.querySelector('[data-miniatura]') ?? [...text.querySelectorAll('figure.figura')].find((f) => f.querySelector('svg')?.getBoundingClientRect().width > 40);
			let copia;
			if (figura) {
				// Pot ser una figura sencera o una sola peça de dins (amb `nu miniatura`): llavors la posem dins
				// d'una còpia buida de la seva figura, perquè els colors (les classes f-*) només s'apliquen dins de .figura
				copia = figura.cloneNode(true);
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
				// Les línies, més gruixudes: la miniatura es veu petita
				copia.querySelectorAll('.f-caixa, .f-linia, .f-ressalt, .f-linia-corall, .f-buit').forEach((e) => (e.style.strokeWidth = '2.2'));
				// Fora l'original: si és en un pas amagat, la còpia agafaria d'allà les puntes de les fletxes, i no es veurien
				figura.remove();
			}

			const accent = 'var(--corall)';
			const lletra = '#FBF7F2';
			const cartell = fes(document.body, `position:fixed;inset:0;z-index:1000;overflow:hidden;background:var(--indi);font-family:var(--font-titol);font-weight:700`);

			// Quant fa la imatge a mida natural
			const prova = fes(cartell, 'position:absolute;left:0;top:0;width:760px;visibility:hidden');
			let caixa = { esq: 0, dalt: 0, w: 760, h: 300 };
			if (copia) {
				copia.style.cssText = 'margin:0;width:760px';
				prova.append(copia);
				const dibuix = copia.querySelector('.dibuix');
				if (dibuix) dibuix.style.overflow = 'visible';
				// Fora l'espai buit de cada dibuix (els passos d'un <PasAPas> en reserven): així es veu més gran
				copia.querySelectorAll('.dibuix svg[viewBox]').forEach((svg) => {
					const b = svg.getBBox();
					if (!b.width) return;
					const [, , vw] = svg.getAttribute('viewBox').split(/\s+/).map(Number);
					const k = (Number(svg.getAttribute('width')) || vw) / vw;
					svg.setAttribute('viewBox', `${b.x - 6} ${b.y - 4} ${b.width + 12} ${b.height + 8}`);
					svg.setAttribute('width', (b.width + 12) * k);
					svg.removeAttribute('height');
				});
				const peces = [...(dibuix ?? copia).children].map((c) => c.getBoundingClientRect());
				const esq = Math.min(...peces.map((r) => r.left));
				const dalt = Math.min(...peces.map((r) => r.top));
				caixa = { esq, dalt, w: Math.max(...peces.map((r) => r.right)) - esq, h: Math.max(...peces.map((r) => r.bottom)) - dalt };
			}
			// Les zones del títol i de la targeta: la disposició on la imatge es veu més gran
			const DALT = { t: [44, 22, 872, 168], c: [52, 206, 846, 284] };
			const COSTAT = { t: [44, 40, 350, 460], c: [420, 44, 490, 440] };
			const escala = ({ c: [, , w, h] }) => Math.min((w - 56) / caixa.w, (h - 44) / caixa.h, 3.2);
			const alta = copia && escala(COSTAT) > escala(DALT);
			const zona = alta ? COSTAT : DALT;

			const [tx, ty, tw, th] = zona.t;
			const cap = fes(cartell, `position:absolute;left:${tx}px;top:${ty}px;width:${tw}px;height:${th}px;display:flex;${alta ? 'flex-direction:column;justify-content:center;gap:14px' : 'align-items:center;gap:34px'}`);
			fes(cap, `flex:none;font-size:${alta ? 170 : 160}px;line-height:0.85;letter-spacing:-0.04em;color:${accent}`, h1.dataset.pagefindMeta.slice(4));
			const nom = fes(cap, `min-width:0;line-height:1.02;text-wrap:balance;overflow-wrap:normal;hyphens:none;color:${lletra}`, titol);
			for (let mida = alta ? 70 : 88; mida >= 30; mida -= 2) {
				nom.style.fontSize = `${mida}px`;
				if (nom.scrollWidth <= nom.clientWidth + 1 && cap.scrollWidth <= tw && nom.offsetHeight <= (alta ? th - 165 : th)) break;
			}

			// La targeta, amb la cantonada tallada
			const [cx, cy, cw, ch] = zona.c;
			const forma = 'clip-path:polygon(0 0, calc(100% - 34px) 0, 100% 34px, 100% 100%, 0 100%)';
			const marc = fes(cartell, `position:absolute;left:${cx}px;top:${cy}px;width:${cw}px;height:${ch}px`);
			const targeta = fes(marc, `position:absolute;inset:0;overflow:hidden;background:var(--fons);${forma}`);
			if (copia) {
				const k = escala(zona);
				const dins = fes(targeta, `position:absolute;left:${cw / 2}px;top:${ch / 2}px;width:760px;transform-origin:0 0;transform:scale(${k}) translate(${-(caixa.esq + caixa.w / 2)}px, ${-(caixa.dalt + caixa.h / 2)}px)`);
				dins.append(copia);
			} else {
				const peca = (text.querySelector('pre') ?? text).cloneNode(true);
				peca.style.cssText += ';margin:0;border:0;background:none;zoom:1.5';
				const dins = fes(targeta, 'position:absolute;inset:18px 30px 0;overflow:hidden;font-family:var(--font-text);font-weight:400');
				dins.classList.add('text-capitol');
				dins.append(peca);
			}
			prova.remove();
		});
		const png = await pagina.screenshot({ type: 'png' });
		mkdirSync(dirname(desti), { recursive: true });
		await sharp(png).resize(AMPLE, ALT).webp({ quality: 80 }).toFile(desti);
		fetes++;
		process.stdout.write(`\r${fetes} miniatures`);
	}
	await context.close();
}

await navegador.close();
servidor.close();
console.log(`\n✓ ${fetes} miniatures noves a ${SORTIDA} (${llista.length} capítols). Torna a compilar perquè hi surtin.`);
