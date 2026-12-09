// Les propostes no poden afegir codi al capítol (src/lib/editor/codi.ts).
import { describe, expect, it } from 'vitest';
import { avisCodiEditor, codiAfegit, esLiteral } from '../src/lib/editor/codi';

const BASE = `---
titol: Prova
---

Text amb una fórmula $\\frac{a}{b}$ i \`codi {x}\`.

<DibuixPila elements={["a", "b"]} ressalta={[0]} />

\`\`\`cpp
int main() { return f(); }
\`\`\`
`;

describe('codiAfegit', () => {
	it('deixa canviar el text i les dades dels dibuixos', () => {
		const nou = BASE.replace('Text amb', 'Un text amb').replace('ressalta={[0]}', "ressalta={[1, -2]} titol={{ nom: 'Pila', buida: false }}");
		expect(codiAfegit(BASE, nou)).toEqual([]);
	});

	it('no compta el codi dels blocs, del codi en línia ni de les fórmules', () => {
		const nou = `${BASE}\n\`\`\`js\nexport const x = fetch('a');\n\`\`\`\n\nI $\\sqrt{x}$ i \`{process.env}\`.\n`;
		expect(codiAfegit(BASE, nou)).toEqual([]);
	});

	it('atura import, export i expressions que fan coses', () => {
		expect(codiAfegit(BASE, `import x from 'node:fs';\n${BASE}`)).toHaveLength(1);
		expect(codiAfegit(BASE, `${BASE}\nexport const a = await fetch('https://exemple.cat');\n`).length).toBeGreaterThan(0);
		expect(codiAfegit(BASE, `${BASE}\n{process.env.CLOUDFLARE_API_TOKEN}\n`)).toEqual(['{process.env.CLOUDFLARE_API_TOKEN}']);
		expect(codiAfegit(BASE, BASE.replace('ressalta={[0]}', 'ressalta={[0].map((x) => x)}'))).toHaveLength(1);
		expect(codiAfegit(BASE, BASE.replace('ressalta={[0]}', 'ressalta={`${globalThis.x}`}'))).toHaveLength(1);
	});

	it('atura l’HTML que executa coses', () => {
		expect(codiAfegit(BASE, `${BASE}\n<script>alert(1)</script>\n`).length).toBeGreaterThan(0);
		expect(codiAfegit(BASE, `${BASE}\n<img src="x" onerror="alert(1)" />\n`).length).toBeGreaterThan(0);
		expect(codiAfegit(BASE, `${BASE}\n[clica](javascript:alert(1))\n`).length).toBeGreaterThan(0);
		expect(codiAfegit(BASE, `${BASE}\n<iframe src="https://exemple.cat"></iframe>\n`).length).toBeGreaterThan(0);
	});

	it('el codi que ja hi era no compta', () => {
		const ambCodi = `import X from './x';\n${BASE}\n{x.map((y) => y)}\n`;
		expect(codiAfegit(ambCodi, ambCodi.replace('Text amb', 'Text nou amb'))).toEqual([]);
		// Però duplicar-lo sí
		expect(codiAfegit(ambCodi, `${ambCodi}\n{x.map((y) => y)}\n`)).toHaveLength(1);
	});
});

describe('esLiteral', () => {
	it('distingeix dades de codi', () => {
		for (const e of ['{4}', '{-1.5}', '{"hola"}', "{['a', 'b']}", '{[{ nom: "Core A", linia: \'x = 15\' }]}', '{true}', '{null}', '{`text`}'])
			expect(esLiteral(e), e).toBe(true);
		for (const e of ['{x}', '{f()}', '{a + b}', '{`${x}`}', '{() => 1}', '{new Date()}', '{x.y}'])
			expect(esLiteral(e), e).toBe(false);
	});
});

describe('SEG-06: avís a l’editor', () => {
	it('surt el primer tros de codi afegit, escurçat', () => {
		const noves = codiAfegit('Text\n', `Text\nimport x from '${'a'.repeat(100)}';\n`);
		expect(noves).toHaveLength(1);
		const avis = avisCodiEditor(noves);
		expect(avis).toContain('import x from');
		expect(avis).toContain('…');
	});
	it('sense codi afegit no hi ha res a avisar', () => {
		expect(codiAfegit('Text\n', 'Text nou\n')).toEqual([]);
	});
});
