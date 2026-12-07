// Auditoria d'accessibilitat (axe-core) de les pàgines principals, en mode clar i fosc.
// Cal tenir el servidor en marxa (npm run dev) i Playwright instal·lat (global o local).
//   node eines/accessibilitat.mjs [camí1 camí2 …]
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

const require = createRequire(import.meta.url);
let playwright;
try {
	playwright = require('playwright');
} catch {
	playwright = createRequire(`${execSync('npm root -g').toString().trim()}/`)('playwright');
}
const axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const BASE = process.env.BASE ?? 'http://localhost:4321';
const pagines = process.argv.slice(2).length
	? process.argv.slice(2)
	: ['/', '/par', '/par/mesurar-el-paral-lelisme', '/par/mesurar-el-paral-lelisme/fraccio-paral-lelitzable-i-llei-d-amdahl', '/RogeR_Bitlloch', '/privacitat', '/no-existeix'];

const navegador = await playwright.chromium.launch();
let total = 0;
for (const mode of ['clar', 'fosc']) {
	const context = await navegador.newContext({ viewport: { width: 1280, height: 900 } });
	await context.addInitScript((m) => localStorage.setItem('mode', m), mode);
	const pagina = await context.newPage();
	for (const cami of pagines) {
		await pagina.goto(BASE + cami, { waitUntil: 'networkidle' });
		await pagina.evaluate(() => document.querySelector('astro-dev-toolbar')?.remove());
		await pagina.addScriptTag({ content: axe });
		const problemes = await pagina.evaluate(async () =>
			// @ts-ignore
			(await window.axe.run(document, { resultTypes: ['violations'] })).violations.map((v) => ({
				id: v.id,
				impacte: v.impact,
				exemples: v.nodes.slice(0, 3).map((n) => `${n.target.join(' ')}: ${n.any[0]?.message ?? ''}`),
			})),
		);
		total += problemes.length;
		console.log(`${problemes.length ? '✗' : '✓'} [${mode}] ${cami}`);
		for (const p of problemes) console.log(`    ${p.impacte} ${p.id}\n      ${p.exemples.join('\n      ')}`);
	}
	await context.close();
}
await navegador.close();
process.exit(total ? 1 : 0);
