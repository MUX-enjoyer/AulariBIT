// Recorre les pàgines compilades (dist/client) i falla si algun enllaç intern
// porta a una pàgina o fitxer que no existeix. S'executa després de `npm run build`:
//   node eines/comprova-enllacos.mjs
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ARREL = 'dist/client';
const PAGINES = 'src/pages';

/**
 * Rutes que es generen al servidor: no són fitxers a dist/client, però existeixen.
 * En lloc de mantenir-ne una llista a mà (que es queda vella de seguida), es treuen de les
 * pàgines que porten «prerender = false». Els trossos entre claudàtors són comodins:
 * [id] val per a un tros i [...cami] per a la resta del camí.
 */
function delServidor(dir = PAGINES, prefix = '') {
	return readdirSync(dir).flatMap((nom) => {
		const cami = join(dir, nom);
		if (statSync(cami).isDirectory()) return delServidor(cami, `${prefix}/${nom}`);
		if (!/\.(astro|ts|js)$/.test(nom)) return [];
		if (!/prerender\s*=\s*false/.test(readFileSync(cami, 'utf8'))) return [];
		const base = nom.replace(/\.(astro|ts|js)$/, '');
		const ruta = base === 'index' ? prefix || '/' : `${prefix}/${base}`;
		const patro = ruta
			.split('/')
			.map((tros) => {
				if (/^\[\.\.\..+\]$/.test(tros)) return '.*';
				if (/^\[.+\]$/.test(tros)) return '[^/]+';
				// Als camins de les pàgines, l'únic caràcter especial que hi surt és el punt (sw.js)
				return tros.split('.').join('\\.');
			})
			.join('/');
		return [new RegExp(`^${patro}$`)];
	});
}

const DEL_SERVIDOR = delServidor();

function htmls(dir) {
	return readdirSync(dir).flatMap((nom) => {
		const cami = join(dir, nom);
		if (statSync(cami).isDirectory()) return htmls(cami);
		return nom.endsWith('.html') ? [cami] : [];
	});
}

function existeix(ruta) {
	const neta = decodeURIComponent(ruta.split(/[?#]/)[0]).replace(/\/$/, '');
	if (neta === '') return true;
	if (DEL_SERVIDOR.some((re) => re.test(neta))) return true;
	return [neta, `${neta}.html`, `${neta}/index.html`].some((c) => {
		const f = join(ARREL, c);
		return existsSync(f) && statSync(f).isFile();
	});
}

if (!existsSync(ARREL)) {
	console.error(`No hi ha ${ARREL}: executa abans npm run build.`);
	process.exit(1);
}

const pagines = htmls(ARREL);
const trencats = [];
let comptats = 0;
for (const pagina of pagines) {
	const html = readFileSync(pagina, 'utf8');
	const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
	for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
		const ruta = m[1].replaceAll('&amp;', '&');
		if (ruta.startsWith('#')) {
			comptats++;
			if (ruta.length > 1 && !ids.has(decodeURIComponent(ruta.slice(1)))) trencats.push([pagina, ruta]);
			continue;
		}
		if (!ruta.startsWith('/') || ruta.startsWith('//')) continue;
		comptats++;
		if (!existeix(ruta)) trencats.push([pagina, ruta]);
	}
}

if (trencats.length) {
	console.error(`✗ ${trencats.length} enllaços trencats:`);
	for (const [pagina, ruta] of trencats) console.error(`  ${pagina.replace(ARREL, '')} → ${ruta}`);
	process.exit(1);
}
console.log(`✓ ${pagines.length} pàgines, ${comptats} enllaços interns i ${DEL_SERVIDOR.length} rutes del servidor, cap de trencat.`);
