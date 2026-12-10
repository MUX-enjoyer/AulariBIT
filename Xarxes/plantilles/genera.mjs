// Genera les imatges d'un carrusel (1080 × 1350) a partir del seu carrusel.html: una per <section class="diapo">.
// Les seccions amb data-fitxer (p. ex. les propostes de portada) es desen amb aquell nom
// i no compten per a la numeració del carrusel.
// Fa servir el playwright-core de Web/ i el Chrome de l'ordinador.
//
// Ús (des de l'arrel del repositori):
//   node Xarxes/plantilles/genera.mjs Xarxes/posts/<carpeta> --fletxa
//   … --mira                 (torna a generar cada cop que es desa el carrusel o la plantilla)
//   … --guies <carpeta>      (pinta en vermell el que Instagram pot tapar i desa les imatges a part)
//   … --classe <nom> --sortida <carpeta>   (una proposta: una classe al <body>, desada a part)
//
// A més de les imatges:
//   - avisa si un text toca el número o la fletxa, surt de la imatge o acaba amb una paraula sola en una línia;
//   - fa mosaic.png, totes les imatges en petit, per revisar el post d'un cop d'ull;
//   - copia el peu de foto del README.md (les línies que comencen amb «> ») a peu.txt, a punt per enganxar.
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkdirSync, readdirSync, rmSync, readFileSync, writeFileSync, existsSync, watch } from 'node:fs';
import path from 'node:path';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(aqui, '../../Web/package.json'));
const { chromium } = require('playwright-core');

const carpeta = path.resolve(process.argv[2] ?? '.');
const arg = (nom) => { const i = process.argv.indexOf(nom); return i > 0 ? process.argv[i + 1] : null; };
const classe = arg('--classe');
const guies = arg('--guies') ? path.resolve(arg('--guies')) : null;
const desti = guies ?? (arg('--sortida') ? path.resolve(arg('--sortida')) : carpeta);
const fletxa = process.argv.includes('--fletxa');
const mira = process.argv.includes('--mira');
const proposta = Boolean(guies || classe);

const navegador = await chromium.launch({ channel: 'chrome' });

async function genera() {
	// Fora les imatges d'abans, per si ara n'hi ha menys
	mkdirSync(desti, { recursive: true });
	for (const f of readdirSync(desti)) if (/^\d\d\.png$/.test(f)) rmSync(path.join(desti, f));
	rmSync(path.join(desti, 'propostes'), { recursive: true, force: true });

	const pagina = await navegador.newPage({ viewport: { width: 1080, height: 1350 } });
	await pagina.goto(pathToFileURL(path.join(carpeta, 'carrusel.html')).href);
	await pagina.evaluate(() => document.fonts.ready);

	if (guies) await pagina.evaluate(() => document.body.classList.add('guies'));
	if (classe) await pagina.evaluate((c) => { document.body.classList.add(c); dispatchEvent(new Event('resize')); }, classe);

	// El número de cada imatge («2 / 7»), menys a la portada, a la final (.final) i a les propostes
	await pagina.evaluate((fletxa) => {
		const totes = [...document.querySelectorAll('section.diapo:not([data-fitxer])')];
		totes.forEach((d, i) => {
			if (i === 0 || d.classList.contains('final')) return;
			const n = document.createElement('div');
			n.className = 'pagina';
			n.innerHTML = `<b>${i + 1}</b> / ${totes.length}`;
			d.append(n);
			if (fletxa) d.insertAdjacentHTML('beforeend', '<svg class="seguent" viewBox="0 0 80 34"><path d="M4 17H72M58 4L72 17L58 30" /></svg>');
		});
	}, fletxa);

	const avisos = await pagina.evaluate(comprova);

	let n = 0;
	const fets = [];
	for (const diapo of await pagina.locator('section.diapo').all()) {
		const nom = await diapo.getAttribute('data-fitxer');
		const fitxer = path.join(desti, nom ?? `${String(++n).padStart(2, '0')}.png`);
		mkdirSync(path.dirname(fitxer), { recursive: true });
		await diapo.screenshot({ path: fitxer });
		if (!nom) fets.push(fitxer);
	}
	await pagina.close();
	console.log(`· ${fets.length} imatges a ${path.relative(process.cwd(), desti) || '.'}`);

	if (!proposta) {
		await mosaic(fets);
		peu();
	}
	if (avisos.length) for (const a of avisos) console.log('⚠', a);
	else console.log('✓ Cap text toca el número ni surt de la imatge.');
}

// S'executa dins de la pàgina: retorna els avisos de cada imatge numerada.
function comprova() {
	const avisos = [];
	const toca = (a, b, marge = 6) => a.left < b.right + marge && a.right > b.left - marge && a.top < b.bottom + marge && a.bottom > b.top - marge;
	const curt = (el) => el.textContent.replace(/\s+/g, ' ').trim().slice(0, 40);
	const diapos = [...document.querySelectorAll('section.diapo:not([data-fitxer])')];
	diapos.forEach((d, i) => {
		const nom = `${String(i + 1).padStart(2, '0')}.png`;
		const caixa = d.getBoundingClientRect();
		const fixos = [...d.querySelectorAll(':scope > .pagina, :scope > .seguent')].map((e) => e.getBoundingClientRect());
		const textos = [...d.querySelectorAll('h1, h2, h3, p, li, .codi, .terminal, .targeta')].filter((e) => !e.closest('.pagina') && e.offsetParent);
		for (const e of textos) {
			const r = e.getBoundingClientRect();
			if (fixos.some((f) => toca(r, f))) avisos.push(`${nom}: «${curt(e)}» toca el número o la fletxa`);
			if (e.matches('h1, h2, h3, p, li') && (r.right > caixa.right - 40 || r.left < caixa.left + 40 || r.bottom > caixa.bottom - 20))
				avisos.push(`${nom}: «${curt(e)}» surt dels marges`);
			if (e.matches('.codi, .terminal') && e.scrollWidth > e.clientWidth + 1) avisos.push(`${nom}: el codi «${curt(e)}» no hi cap d'amplada`);
		}
		// Una paraula sola a l'última línia d'un títol o d'un paràgraf
		for (const e of d.querySelectorAll('h1, h2, p')) {
			if (e.closest('.codi, .terminal, .pagina')) continue;
			// Paraules en ordre: una línia nova comença quan la paraula torna a l'esquerra i baixa
			const linies = [];
			let abans = null;
			const cami = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
			for (let t; (t = cami.nextNode()); ) {
				for (const m of t.data.matchAll(/\S+/g)) {
					const rang = document.createRange();
					rang.setStart(t, m.index);
					rang.setEnd(t, m.index + m[0].length);
					const r = rang.getBoundingClientRect();
					if (!r.height) continue;
					const enganxada = abans && m.index === 0 && r.left <= abans.right + 1 && r.left >= abans.right - 1;
					if (!abans || (r.left < abans.left && r.top > abans.top + r.height / 2)) linies.push(0);
					if (!enganxada) linies[linies.length - 1]++;
					abans = r;
				}
			}
			if (linies.length > 1 && linies.at(-1) === 1) avisos.push(`${nom}: «${curt(e)}» acaba amb una paraula sola a l'última línia`);
		}
	});
	return [...new Set(avisos)];
}

// Totes les imatges en petit, en una sola, per revisar el post d'un cop d'ull
async function mosaic(fitxers) {
	if (!fitxers.length) return;
	const cols = Math.min(5, fitxers.length), w = 324, h = 405;
	const p = await navegador.newPage({ viewport: { width: cols * w + (cols + 1) * 12, height: 100 } });
	const imatges = fitxers.map((f) => `<img src="data:image/png;base64,${readFileSync(f).toString('base64')}" />`).join('');
	await p.setContent(`<style>body{margin:0;padding:12px;background:#d8d4ce;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:12px}img{width:${w}px;height:${h}px;display:block}</style>${imatges}`, { waitUntil: 'load' });
	await p.screenshot({ path: path.join(desti, 'mosaic.png'), fullPage: true });
	await p.close();
}

// El peu de foto del README.md (les línies «> …») a peu.txt
function peu() {
	const readme = path.join(carpeta, 'README.md');
	if (!existsSync(readme)) return;
	const linies = readFileSync(readme, 'utf8').split('\n').filter((l) => /^>( |$)/.test(l)).map((l) => l.replace(/^> ?/, ''));
	if (linies.length && !linies.join('').includes('⟨')) writeFileSync(path.join(carpeta, 'peu.txt'), linies.join('\n').trim() + '\n');
}

await genera();

if (!mira) await navegador.close();
else {
	console.log('Mirant els canvis (Ctrl+C per parar)…');
	let espera = null, ocupat = false, pendent = false;
	const torna = () => {
		clearTimeout(espera);
		espera = setTimeout(async () => {
			if (ocupat) { pendent = true; return; }
			ocupat = true;
			try { console.log('\n↻', new Date().toLocaleTimeString('ca')); await genera(); }
			catch (e) { console.log('✗', e.message); }
			ocupat = false;
			if (pendent) { pendent = false; torna(); }
		}, 300);
	};
	watch(path.join(carpeta, 'carrusel.html'), torna);
	if (existsSync(path.join(carpeta, 'README.md'))) watch(path.join(carpeta, 'README.md'), torna);
	watch(aqui, (_, f) => { if (f && /\.(css|js)$/.test(f)) torna(); });
}
