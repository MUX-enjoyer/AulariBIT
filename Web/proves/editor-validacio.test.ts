// La comprovació que fa l'editor abans de publicar (src/lib/editor/validacio.ts): ha de deixar
// passar tots els apunts que ja hi ha (que compilen) i aturar els errors habituals.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, test } from 'vitest';
import { comprovaMdx, validaFitxer, type Context } from '../src/lib/editor/validacio';

const ARREL = join(__dirname, '..', '..');
const tots = (d: string): string[] => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? tots(join(d, n)) : [join(d, n)]));

/** Els components de components/mdx/index.ts i els interactius (registre.ts), llegits del codi */
function components(): Set<string> {
	const index = readFileSync(join(ARREL, 'Web/src/components/mdx/index.ts'), 'utf8');
	const noms = new Set([...index.matchAll(/^import (\w+) from '\.\/[\w/]+\.astro'/gm)].map((m) => m[1]));
	const registre = readFileSync(join(ARREL, 'Web/src/components/interactius/registre.ts'), 'utf8');
	const bloc = registre.slice(registre.indexOf('export const PER_COMPONENT'));
	for (const m of bloc.slice(0, bloc.indexOf('}')).matchAll(/^\t(\w+),/gm)) noms.add(m[1]);
	return noms;
}

const context: Context = {
	persones: readdirSync(join(ARREL, 'Web/src/content/persones')).map((f) => f.replace(/\.yaml$/, '')),
	components: components(),
};

describe('els apunts que ja hi ha passen la comprovació', () => {
	const fitxers = [
		...tots(join(ARREL, 'Material')).filter((f) => /\/\d{2}-[a-z0-9-]+\/(tema\.yaml|(practica\/)?\d{2}-[a-z0-9-]+\.mdx)$/.test(f)),
		...tots(join(ARREL, 'Web/src/content/assignatures')),
	];
	test('n’hi ha', () => expect(fitxers.length).toBeGreaterThan(100));
	test.each(fitxers.map((f) => relative(ARREL, f)))('%s', (cami) => {
		expect(validaFitxer(cami, readFileSync(join(ARREL, cami), 'utf8'), context)).toEqual([]);
	});
});

const capitol = (capcalera: string, cos = 'Text.\n') =>
	`---\n${capcalera}\n---\n\n${cos}`;
const BO = [
	'titol: "Prova"',
	'numero: 1',
	'resum: "Un resum prou llarg per passar el mínim de quaranta caràcters."',
	'estat: esborrany',
	'autors:',
	'  - roger-bitlloch',
].join('\n');
const CAMI = 'Material/par/01-introduccio/01-prova.mdx';

describe('capçalera', () => {
	test('una de bona passa', () => expect(validaFitxer(CAMI, capitol(BO), context)).toEqual([]));
	test('els conceptes clau ja no hi poden ser', () => {
		const e = validaFitxer(CAMI, capitol(BO.replace('estat:', 'conceptes:\n  - "u"\nestat:')), context);
		expect(e).toHaveLength(1);
		expect(e[0].missatge).toContain('conceptes');
	});
	test('resum curt, vídeo que no és de YouTube i autor que no existeix', () => {
		const text = capitol(
			BO.replace(/resum: .*/, 'resum: "Curt"').replace('roger-bitlloch', 'ningu') + '\nvideo: "https://vimeo.com/1"',
		);
		const camps = validaFitxer(CAMI, text, context).map((e) => e.camp);
		expect(camps.sort()).toEqual(['autors', 'resum', 'video']);
	});
	test('un camp que no existeix', () => {
		const e = validaFitxer(CAMI, capitol(BO + '\ninventat: 3'), context);
		expect(e[0].missatge).toContain('«inventat»');
	});
	test('YAML trencat', () => {
		expect(validaFitxer(CAMI, capitol(BO + '\n  - : :'), context)[0].missatge).toMatch(/capçalera/);
	});
	test('fitxa de tema amb un camp de més', () => {
		const e = validaFitxer('Material/par/01-introduccio/tema.yaml', 'numero: 1\ntitol: T\nresum: R\nfoto: x\n', context);
		expect(e).toHaveLength(1);
	});
});

describe('MDX', () => {
	const c = context.components;
	const linies = (cos: string) => comprovaMdx(cos, c).map((e) => e.linia);
	test('etiqueta sense tancar', () => expect(linies('Hola\n\n<Nota titol="x">\nText\n')).toEqual([3]));
	test('tancament que no toca', () => expect(comprovaMdx('<Nota>\n<Compte>\nx\n</Nota>\n', c)[0].missatge).toMatch(/<Compte>/));
	test('component que no existeix', () => expect(comprovaMdx('<Notta>x</Notta>\n', c)[0].missatge).toMatch(/Notta/));
	test('«<» i «{» solts', () => {
		expect(linies('Si a < b, llavors\n')).toEqual([1]);
		expect(linies('x\n\nun { solt\n')).toEqual([3]);
	});
	test('comentari HTML', () => expect(linies('<!-- hola -->\n')).toEqual([1]));
	test('bloc de codi sense tancar', () => expect(linies('Text\n\n```cpp\nint a;\n')).toEqual([3]));
	test('dins de codi i fórmules no compta', () => {
		expect(comprovaMdx('`a < b` i $a < b$ i\n\n```cpp\nif (a < b) { }\n```\n\n$$\n\\{ x \\}\n$$\n', c)).toEqual([]);
	});
	test('atributs amb {…} i cometes', () => {
		expect(comprovaMdx('<PasAPas titol="l\'arbre" codi={`int a = 1;\nif (a < 2) {}`}>\n<Pas linia={1} text="x" />\n</PasAPas>\n', c)).toEqual([]);
	});
});

describe('catàleg de components (menú «Insereix» i ajuda)', () => {
	test('hi són tots els de components/mdx/index.ts', async () => {
		const { PER_NOM } = await import('../src/lib/editor/cataleg');
		const index = readFileSync(join(ARREL, 'Web/src/components/mdx/index.ts'), 'utf8');
		const noms = [...index.matchAll(/^import (\w+) from '\.\/[\w/]+\.astro'/gm)].map((m) => m[1]);
		expect(noms.filter((n) => !PER_NOM.has(n))).toEqual([]);
	});
	test('cada plantilla és un MDX que es pot compilar', async () => {
		const { CATALEG, plantillaNeta } = await import('../src/lib/editor/cataleg');
		for (const c of CATALEG) {
			const { text } = plantillaNeta(c.plantilla);
			const dins = c.nomesDins ? `<${c.nomesDins}>\n${text}\n</${c.nomesDins}>` : text;
			expect(comprovaMdx(dins, context.components), c.nom).toEqual([]);
		}
	});
});

test('el número ha de ser el del nom del fitxer', () => {
	const text = capitol(BO.replace('numero: 1', 'numero: 4'));
	expect(validaFitxer(CAMI, text, context)).toEqual([{ camp: 'numero', missatge: expect.stringContaining('ha de ser 1') }]);
});

describe('les pràctiques (practica/ dins del tema)', () => {
	test('es poden editar, i es veuen a la ruta del capítol acabada en /practica', async () => {
		const { camiEditable, esPractica, rutaWeb, tipusDe } = await import('../src/lib/editor/camins');
		const cami = 'Material/pro2/07-implementacio-d-estructures-amb-punters/practica/01-punters.mdx';
		expect(camiEditable(cami)).toBe(true);
		expect(esPractica(cami)).toBe(true);
		expect(tipusDe(cami)).toBe('capitol');
		expect(rutaWeb(cami)).toBe('/pro2/implementacio-d-estructures-amb-punters/punters/practica');
		expect(rutaWeb(cami.replace('practica/', ''))).toBe('/pro2/implementacio-d-estructures-amb-punters/punters');
		expect(camiEditable('Material/pro2/07-x/altres/01-y.mdx')).toBe(false);
	});
	test('el número ha de ser el del nom del fitxer', () => {
		const cami = 'Material/pro2/07-implementacio-d-estructures-amb-punters/practica/06-piles-enllacades.mdx';
		const text = readFileSync(join(ARREL, cami), 'utf8').replace('numero: 6', 'numero: 3');
		expect(validaFitxer(cami, text, context)).toEqual([{ camp: 'numero', missatge: expect.stringContaining('ha de ser 6') }]);
	});
});
