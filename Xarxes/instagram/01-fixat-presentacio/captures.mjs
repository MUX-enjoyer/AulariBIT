// Fa les captures que surten al carrusel i les desa a captures/:
//  - aularibit.cat a mida d'ordinador i en mode clar (la pantalla sencera o un tros de la columna del text),
//  - un fotograma del vídeo (una diapositiva de Material/<sigla>/diapositives/),
//  - tres pàgines dels apunts de PAR.
// Només cal tornar-ho a fer si la web canvia.
//
// Ús (des de l'arrel del repositori; cal pdftoppm, de poppler):
//   node Xarxes/instagram/01-fixat-presentacio/captures.mjs
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const arrel = path.join(aqui, '../../..');
const require = createRequire(path.join(arrel, 'Web/package.json'));
const { chromium } = require('playwright-core');
const sortida = path.join(aqui, 'captures');
mkdirSync(sortida, { recursive: true });
for (const f of readdirSync(sortida)) rmSync(path.join(sortida, f));

const WEB = 'https://aularibit.cat';

// La columna del text de la web, a 1440 px d'ample, va de x = 421 a 1085: els talls en deixen marge.
// Maneres de trobar el tros:
//   pantalla: tota la finestra, amb la pàgina baixada fins a `y` (la capçalera i el temari són fixos);
//             `retall` en treu només un rectangle
//   figura:   la figura número `figura` de la pàgina (o la que conté el text `peu`), amb `abans` px de
//             pàgina per sobre i `despres` per sota
//   prepara:  codi que s'executa a la pàgina abans de la captura
const CAPTURES = [
	{ nom: 'web', cami: '/par/mesurar-el-paral-lelisme/de-codi-a-tasques-el-tdg', pantalla: true, y: 1800 },
	{ nom: 'teoria', cami: '/par/descomposicio-de-tasques/recursivitat-tree', figura: 0, abans: 205, despres: 30 },
	{ nom: 'interactiu', cami: '/pro2/arbres/arbres-binaris', figura: 0, abans: 10, despres: 10, x: 400, w: 706 },
	// Figures soles, per al collage d'una proposta de portada
	{ nom: 'fig-tdg', cami: '/par/mesurar-el-paral-lelisme/de-codi-a-tasques-el-tdg', peu: 'camí crític', abans: 0, despres: 0, x: 421, w: 664 },
	{ nom: 'fig-arbre', cami: '/pro2/arbres/arbres-binaris', peu: 'Les fulles', abans: 0, despres: 0, x: 421, w: 664 },
	{ nom: 'fig-tasques', cami: '/par/descomposicio-de-tasques/recursivitat-tree', figura: 0, abans: 0, despres: 0, x: 421, w: 664 },
	{
		nom: 'progres',
		cami: '/pro2',
		pantalla: true,
		y: 0,
		retall: { x: 170, y: 462, width: 1090, height: 600 },
		// Com quan has entrat: les rodonetes de «fet» visibles i les quatre primeres marcades
		prepara: () =>
			document.querySelectorAll('.rodona-fet').forEach((b, i) => {
				b.hidden = false;
				if (i < 4) b.setAttribute('aria-pressed', 'true');
			}),
	},
];

const navegador = await chromium.launch({ channel: 'chrome' });
const context = await navegador.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: 'light' });
await context.addInitScript(() => {
	try {
		localStorage.setItem('aparenca', 'clar');
	} catch {}
});
const pagina = await context.newPage();
for (const c of CAPTURES) {
	await pagina.goto(WEB + c.cami, { waitUntil: 'networkidle' });
	await pagina.waitForTimeout(800);
	if (c.prepara) await pagina.evaluate(c.prepara);
	const fitxer = path.join(sortida, `${c.nom}.jpg`);
	if (c.pantalla) {
		await pagina.evaluate((y) => window.scrollTo(0, y), c.y);
		await pagina.waitForTimeout(400);
		await pagina.screenshot({ path: fitxer, quality: 88, ...(c.retall ? { clip: c.retall } : {}) });
	} else {
		const caixa = await pagina.evaluate(([n, peu]) => {
			const totes = [...document.querySelectorAll('figure.figura, figure.interactiu')];
			const f = peu ? totes.find((e) => e.textContent.includes(peu)) : totes[n];
			const r = f.getBoundingClientRect();
			return { y: r.top + scrollY, h: r.height };
		}, [c.figura, c.peu]);
		const clip = { x: c.x ?? 380, width: c.w ?? 760, y: caixa.y - c.abans, height: caixa.h + c.abans + c.despres };
		await pagina.screenshot({ path: fitxer, quality: 88, fullPage: true, clip });
	}
	console.log('·', c.nom);
}

// Fotograma del vídeo: una diapositiva amb diagrama
const diapo = await navegador.newPage({ viewport: { width: 1920, height: 1080 } });
const presentacio = pathToFileURL(path.join(arrel, 'Material/pro2/diapositives/00-introduccio/01-compilar-i-executar.html')).href;
await diapo.goto(presentacio);
await diapo.waitForTimeout(400);
await diapo.goto(presentacio + '#4'); // el número va a l'adreça; cal haver carregat la presentació abans
await diapo.waitForTimeout(800);
await diapo.screenshot({ path: path.join(sortida, 'video.jpg'), quality: 88 });
console.log('· video');
await navegador.close();

// Pàgines dels apunts de PAR: la portada, la del TDG i la de l'arbre de tasques
const pdf = path.join(arrel, 'Material/par/extres/par-teoria.pdf');
for (const p of [1, 8, 22]) {
	execFileSync('pdftoppm', ['-r', '110', '-png', '-singlefile', '-f', String(p), '-l', String(p), pdf, path.join(sortida, `pdf-${p}`)]);
	console.log('· pdf', p);
}
