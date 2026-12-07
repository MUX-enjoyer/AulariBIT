// Proves de l'editor web: quins fitxers es poden tocar, la capçalera dels capítols, el diff de
// les propostes, la previsualització, els vídeos i com es mou l'esborrany a GitHub (amb un GitHub
// de mentida).
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { camiEditable, rutaWeb, slugDe } from '../src/lib/editor/camins';
import { ambParaules, diferencies, paraulesCanviades, resumDiferencies, trossos } from '../src/lib/editor/diferencies';
import { capitolNou, escriuCapitol, escriuTema, llegeixCapitol, llegeixTema } from '../src/lib/editor/frontmatter';
import { esborraEsborrany, guardaEsborrany, mouEsborranysVells, llegeixEsborrany, quanFa, totsElsEsborranys } from '../src/lib/editor/esborranys';
import { liniesApartats, posicioSincronitzada } from '../src/lib/editor/sincronia';
import { previsualitza } from '../src/lib/editor/previsualitza';
import { validaFitxer } from '../src/lib/editor/validacio';
import { aBase64, clientGithub, deBase64 } from '../src/lib/editor/github';
import { idYoutube } from '../src/lib/video';

const APUNTS = join(__dirname, '../../Material');
const capitols = readdirSync(APUNTS).flatMap((sigla) =>
	statSync(join(APUNTS, sigla)).isDirectory()
		? readdirSync(join(APUNTS, sigla))
				.filter((t) => /^\d{2}-/.test(t))
				.flatMap((t) =>
					readdirSync(join(APUNTS, sigla, t))
						.filter((f) => f.endsWith('.mdx'))
						.map((f) => `Material/${sigla}/${t}/${f}`),
				)
		: [],
);

describe('fitxers editables', () => {
	it('accepta capítols, temes i assignatures', () => {
		expect(camiEditable('Material/par/02-mesurar-el-paral-lelisme/03-llei-d-amdahl.mdx')).toBe(true);
		expect(camiEditable('Material/par/02-mesurar-el-paral-lelisme/tema.yaml')).toBe(true);
		expect(camiEditable('Web/src/content/assignatures/par.yaml')).toBe(true);
	});
	it('accepta tots els capítols que hi ha', () => {
		expect(capitols.length).toBeGreaterThan(10);
		for (const c of capitols) expect(camiEditable(c), c).toBe(true);
	});
	it('rebutja la resta', () => {
		for (const dolent of [
			'.github/workflows/desplega.yml',
			'Web/src/pages/index.astro',
			'Material/par/extres/par-teoria.pdf',
			'Material/pro2/fib/x.mdx',
			'Material/par/02-mesurar/../../../Web/wrangler.jsonc',
			'Material/par/02-mesurar/01-a.mdx/../../x.mdx',
			'/Material/par/02-mesurar/01-a.mdx',
			null,
		]) {
			expect(camiEditable(dolent), String(dolent)).toBe(false);
		}
	});
	it('sap on es veu cada fitxer a la web', () => {
		expect(rutaWeb('Material/par/02-mesurar-el-paral-lelisme/03-llei-d-amdahl.mdx')).toBe('/par/mesurar-el-paral-lelisme/llei-d-amdahl');
		expect(rutaWeb('Material/par/02-mesurar-el-paral-lelisme/tema.yaml')).toBe('/par/mesurar-el-paral-lelisme');
		expect(rutaWeb('Web/src/content/assignatures/pro2.yaml')).toBe('/pro2');
	});
	it('fa noms de fitxer com els que ja hi ha', () => {
		expect(slugDe("Llei d'Amdahl i paral·lelisme")).toBe('llei-d-amdahl-i-paral-lelisme');
		expect(slugDe('  Què és un àrbre?  ')).toBe('que-es-un-arbre');
	});
});

describe('vídeos de YouTube', () => {
	it('entén els enllaços habituals', () => {
		for (const enllac of [
			'https://youtu.be/dQw4w9WgXcQ',
			'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10s',
			'https://youtube.com/shorts/dQw4w9WgXcQ',
			'https://www.youtube.com/embed/dQw4w9WgXcQ',
			'https://m.youtube.com/watch?v=dQw4w9WgXcQ',
		]) {
			expect(idYoutube(enllac), enllac).toBe('dQw4w9WgXcQ');
		}
	});
	it('rebutja el que no és YouTube', () => {
		for (const dolent of ['http://youtu.be/dQw4w9WgXcQ', 'https://vimeo.com/123', 'https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ', 'https://youtu.be/curt', 'no és un enllaç']) {
			expect(idYoutube(dolent), dolent).toBe(null);
		}
	});
});

describe('capçalera dels capítols', () => {
	it('sense canvis, cada capítol queda igual', () => {
		for (const cami of capitols) {
			const text = readFileSync(join(APUNTS, '..', cami), 'utf8').replace(/\r\n/g, '\n');
			const c = llegeixCapitol(text);
			expect(escriuCapitol(c, c.camps, c.cos), cami).toBe(text);
		}
	});
	it('només toca el camp que canvia', () => {
		const text = '---\ntitol: "Abans"\nnumero: 1\n# un comentari\nresum: "Un resum prou llarg per passar la validació de l\'esquema."\nestat: esborrany\nautors:\n  - roger-bitlloch\n---\n\nText.\n';
		const c = llegeixCapitol(text);
		const nou = escriuCapitol(c, { ...c.camps, titol: 'Després', video: 'https://youtu.be/dQw4w9WgXcQ' }, c.cos);
		expect(nou).toBe(text.replace('"Abans"', '"Després"').replace('estat: esborrany\n', 'estat: esborrany\nvideo: "https://youtu.be/dQw4w9WgXcQ"\n'));
		const sense = llegeixCapitol(nou);
		expect(escriuCapitol(sense, { ...sense.camps, video: '' }, sense.cos)).toBe(text.replace('"Abans"', '"Després"'));
	});
	it('afegeix els col·laboradors just després dels autors, i no els repeteix', () => {
		const text = '---\ntitol: "Un títol"\nnumero: 1\nresum: "Un resum prou llarg per passar la validació de l\'esquema."\nestat: esborrany\nautors:\n  - roger-bitlloch\n---\n\nText.\n';
		const c = llegeixCapitol(text);
		expect(c.camps.collaboradors).toEqual([]);
		const nou = escriuCapitol(c, { ...c.camps, collaboradors: ['rbit'] }, c.cos);
		expect(nou).toBe(text.replace('  - roger-bitlloch\n', '  - roger-bitlloch\ncollaboradors:\n  - rbit\n'));
		// Tornar-hi amb el mateix àlies no el duplica (ho decideix qui accepta la proposta)
		const ara = llegeixCapitol(nou);
		expect(ara.camps.collaboradors).toEqual(['rbit']);
		expect(escriuCapitol(ara, ara.camps, ara.cos)).toBe(nou);
		// I treure'ls torna a deixar el fitxer com era
		expect(escriuCapitol(ara, { ...ara.camps, collaboradors: [] }, ara.cos)).toBe(text);
	});
	it('escapa les fórmules com cal', () => {
		const c = llegeixCapitol(capitolNou('Prova', 3, ['roger-bitlloch']));
		const nou = escriuCapitol(c, { ...c.camps, resum: 'Amb $\\varphi$' }, c.cos);
		expect(nou).toContain('resum: "Amb $\\\\varphi$"');
		expect(llegeixCapitol(nou).camps.resum).toBe('Amb $\\varphi$');
	});
	it('treu els conceptes clau d’un fitxer antic', () => {
		const text = '---\ntitol: "Un títol"\nnumero: 1\nresum: "Un resum."\nconceptes:\n  - "A"\nestat: esborrany\nautors:\n  - roger-bitlloch\n---\n\nText.\n';
		const c = llegeixCapitol(text);
		expect(escriuCapitol(c, c.camps, c.cos)).toBe(text.replace('conceptes:\n  - "A"\n', ''));
	});
	it('un capítol nou es llegeix bé, però no es pot publicar fins que l’omples', () => {
		const text = capitolNou('Prova', 3, ['roger-bitlloch']);
		const c = llegeixCapitol(text).camps;
		expect(c.titol).toBe('Prova');
		expect(c.estat).toBe('en-preparacio');
		const errors = validaFitxer('Material/par/01-x/03-prova.mdx', text, { persones: ['roger-bitlloch'], components: new Set() });
		expect(errors.map((e) => e.camp).sort()).toEqual(['resum']);
	});
});

describe('previsualització', () => {
	it('pinta Markdown, fórmules i caixes', () => {
		const html = previsualitza('## Apartat\n\nText amb $x^2$ i **negreta**.\n\n<Nota titol="Ull">\n\tA dins, `codi`.\n</Nota>\n\n$$\n\\frac{1}{2}\n$$\n');
		expect(html).toContain('<h2');
		expect(html).toContain('class="katex"');
		expect(html).toContain('katex-display');
		expect(html).toContain('<strong>negreta</strong>');
		expect(html).toContain('pv-caixa nota');
		expect(html).toContain('<code>codi</code>');
	});
	it('no toca els blocs de codi', () => {
		const html = previsualitza('```cpp\nint a = $b$; <Nota>\n```\n');
		expect(html).toContain('$b$');
		expect(html).not.toContain('pv-caixa');
	});
	it('els dibuixos surten com un requadre, encara que portin {…}', () => {
		const html = previsualitza('<DibuixArbre arbre="(5 3 8)" ressalta={[1, 4]} peu="Un **arbre**." />\n');
		expect(html).toContain('pv-dibuix');
		expect(html).toContain('DibuixArbre');
		expect(html).toContain('<strong>arbre</strong>');
	});
	it('no peta amb cap capítol', () => {
		for (const cami of capitols) {
			const c = llegeixCapitol(readFileSync(join(APUNTS, '..', cami), 'utf8'));
			expect(() => previsualitza(c.cos), cami).not.toThrow();
		}
	});
});

describe('base64', () => {
	it('manté els accents i els símbols', () => {
		const text = 'Paral·lelisme: $\\varphi$ → 1/(1−φ) 🙂';
		expect(deBase64(aBase64(text))).toBe(text);
	});
});

/** GitHub de mentida: apunta les crides i respon com GitHub */
function githubFals(respostes: Record<string, [number, unknown?]> = {}) {
	const crides: { metode: string; cami: string; cos: any }[] = [];
	const fetcher = (async (url: string, opcions: RequestInit) => {
		const cami = url.replace('https://api.github.com/repos/MUX-enjoyer/AulariBIT-privat', '');
		const metode = opcions.method ?? 'GET';
		crides.push({ metode, cami, cos: opcions.body ? JSON.parse(String(opcions.body)) : null });
		const [estat, dades] = respostes[`${metode} ${cami.split('?')[0]}`] ?? [200, { content: { sha: 'nou' } }];
		return new Response(dades ? JSON.stringify(dades) : null, { status: estat });
	}) as typeof fetch;
	return { github: clientGithub('token', fetcher), crides };
}

describe('desar a GitHub', () => {
	const CAMI = 'Material/par/02-mesurar-el-paral-lelisme/03-llei-d-amdahl.mdx';
	it('desa directament a main, amb el text en base64', async () => {
		const { github, crides } = githubFals();
		expect(await github.desa(CAMI, 'Paral·lel', 'abc', 'Editor: prova')).toEqual({ sha: 'nou', commit: '' });
		expect(crides).toHaveLength(1);
		expect(crides[0].metode).toBe('PUT');
		expect(crides[0].cami).toBe(`/contents/${CAMI}`);
		expect(crides[0].cos.branch).toBe('main');
		expect(crides[0].cos.sha).toBe('abc');
		expect(deBase64(crides[0].cos.content)).toBe('Paral·lel');
	});
	it('avisa si el fitxer ha canviat des que l’has obert', async () => {
		const { github } = githubFals({ [`PUT /contents/${CAMI}`]: [409, { message: 'sha' }] });
		await expect(github.desa(CAMI, 'x', 'abc', 'Editor: x')).rejects.toThrow(/ha canviat/);
	});
	it('no desa fitxers de fora dels apunts', async () => {
		const { github, crides } = githubFals();
		await expect(github.desa('.github/workflows/desplega.yml', 'x', null, 'Editor: x')).rejects.toThrow();
		expect(crides).toEqual([]);
	});
	it('diu com va l’última publicació', async () => {
		const { github } = githubFals({
			'GET /actions/workflows/desplega.yml/runs': [200, { workflow_runs: [{ status: 'in_progress', head_commit: { message: 'Editor: prova\n\ncos' }, html_url: 'u' }] }],
		});
		expect(await github.publicacio()).toEqual({ estat: 'publicant', commit: 'Editor: prova', url: 'u' });
	});
});

describe('diferències d’una proposta', () => {
	it('només marca les línies que canvien', () => {
		const d = diferencies('un\ndos\ntres\n', 'un\nDOS\ntres\n');
		expect(d.map((l) => l.tipus)).toEqual(['igual', 'treta', 'posada', 'igual']);
		expect(resumDiferencies(d)).toEqual({ tretes: 1, posades: 1 });
		const treta = d.find((l) => l.tipus === 'treta')!;
		expect([treta.text, treta.abans, treta.despres]).toEqual(['dos', 2, null]);
		const posada = d.find((l) => l.tipus === 'posada')!;
		expect([posada.text, posada.abans, posada.despres]).toEqual(['DOS', null, 2]);
	});
	it('sense canvis, cap línia marcada i cap tros', () => {
		const text = 'un\ndos\n';
		const d = diferencies(text, text);
		expect(d.every((l) => l.tipus === 'igual')).toBe(true);
		expect(trossos(d)).toEqual([]);
	});
	it('troba les línies posades pel mig', () => {
		const d = diferencies('a\nb\nc\n', 'a\nx\ny\nb\nc\n');
		expect(resumDiferencies(d)).toEqual({ tretes: 0, posades: 2 });
		expect(d.filter((l) => l.tipus === 'posada').map((l) => l.text)).toEqual(['x', 'y']);
		expect(d.filter((l) => l.tipus === 'igual').map((l) => l.text)).toEqual(['a', 'b', 'c']);
	});
	it('primer el que es treu i després el que es posa', () => {
		const d = diferencies('a\nb\nc\nd\n', 'a\nB\nC\nd\n');
		expect(d.map((l) => `${l.tipus[0]}${l.text}`)).toEqual(['ia', 'tb', 'tc', 'pB', 'pC', 'id']);
	});
	it('no compta el salt de línia final com una línia buida', () => {
		expect(diferencies('a\n', 'a')).toHaveLength(1);
	});
	it('els trossos amaguen el que queda lluny dels canvis', () => {
		const abans = Array.from({ length: 40 }, (_, i) => `linia ${i}`).join('\n') + '\n';
		const despres = abans.replace('linia 20', 'LINIA 20');
		const grups = trossos(diferencies(abans, despres), 2);
		expect(grups).toHaveLength(1);
		// Dues línies de context a cada banda, i la línia treta i la posada
		expect(grups[0]).toHaveLength(6);
		expect(grups[0][0].text).toBe('linia 18');
	});
	it('separa els trossos quan els canvis són lluny', () => {
		const abans = Array.from({ length: 40 }, (_, i) => `linia ${i}`).join('\n') + '\n';
		const despres = abans.replace('linia 2\n', 'LINIA 2\n').replace('linia 30', 'LINIA 30');
		expect(trossos(diferencies(abans, despres), 2)).toHaveLength(2);
	});
});

describe('fitxa del tema', () => {
	const temes = readdirSync(APUNTS).flatMap((sigla) =>
		statSync(join(APUNTS, sigla)).isDirectory()
			? readdirSync(join(APUNTS, sigla))
					.filter((t) => /^\d{2}-/.test(t) && existsSync(join(APUNTS, sigla, t, 'tema.yaml')))
					.map((t) => join(APUNTS, sigla, t, 'tema.yaml'))
			: [],
	);
	it('sense canvis, torna el fitxer igual', () => {
		expect(temes.length).toBeGreaterThan(10);
		for (const f of temes) {
			const text = readFileSync(f, 'utf8');
			const t = llegeixTema(text);
			expect(escriuTema(t, t.camps), f).toBe(text);
		}
	});
	it('només toca el camp que canvia', () => {
		const text = 'numero: 2\ntitol: "Abans"\nresum: "R"\npdf: par-teoria.pdf\n';
		const t = llegeixTema(text);
		expect(escriuTema(t, { ...t.camps, titol: 'Després' })).toBe(text.replace('Abans', 'Després'));
	});
});

describe('sincronitzar la vista prèvia', () => {
	it('troba els apartats fora dels blocs de codi', () => {
		expect(liniesApartats('# A\ntext\n```\n# no\n```\n\t## B\n')).toEqual([1, 6]);
	});
	it('va a la mateixa proporció entre dos apartats', () => {
		// Apartats a les línies 10 i 20; a la vista prèvia, a 100 i 300
		expect(posicioSincronitzada(15, [10, 20], [100, 300], 0, 500, 30)).toBe(200);
		expect(posicioSincronitzada(1, [10, 20], [100, 300], 0, 500, 30)).toBe(0);
		expect(posicioSincronitzada(31, [10, 20], [100, 300], 0, 500, 30)).toBe(500);
	});
});

describe('esborranys del navegador', () => {
	const magatzem = () => {
		const m = new Map<string, string>();
		return {
			getItem: (k: string) => m.get(k) ?? null,
			setItem: (k: string, v: string) => void m.set(k, v),
			removeItem: (k: string) => void m.delete(k),
			key: (i: number) => [...m.keys()][i] ?? null,
			get length() {
				return m.size;
			},
		};
	};
	it('es guarden, es llegeixen i s’esborren per camí', () => {
		const m = magatzem();
		const e = { cami: 'Material/par/01-x/01-a.mdx', sha: 'abc', text: 'hola', hora: 1 };
		expect(guardaEsborrany(e, m)).toBe(true);
		expect(llegeixEsborrany(e.cami, undefined, m)).toEqual(e);
		expect(llegeixEsborrany('Material/par/01-x/02-b.mdx', undefined, m)).toBeNull();
		guardaEsborrany({ ...e, proposta: 4, text: 'de la proposta' }, m);
		expect(totsElsEsborranys(m)).toEqual([e]);
		expect(llegeixEsborrany(e.cami, 4, m)?.text).toBe('de la proposta');
		esborraEsborrany(e.cami, undefined, m);
		expect(llegeixEsborrany(e.cami, undefined, m)).toBeNull();
	});
	it('els esborranys desats a Apunts/ passen a Material/', () => {
		const m = magatzem();
		const e = { cami: 'Apunts/par/01-x/01-a.mdx', sha: 'abc', text: 'hola', hora: 1 };
		m.setItem('editor-esborrany:Apunts/par/01-x/01-a.mdx#3', JSON.stringify(e));
		mouEsborranysVells(m);
		expect(llegeixEsborrany('Material/par/01-x/01-a.mdx', 3, m)).toEqual({ ...e, cami: 'Material/par/01-x/01-a.mdx' });
		expect(m.getItem('editor-esborrany:Apunts/par/01-x/01-a.mdx#3')).toBeNull();
	});
	it('si el navegador no deixa guardar, ho diu', () => {
		const ple = { ...magatzem(), setItem: () => { throw new Error('ple'); } };
		expect(guardaEsborrany({ cami: 'x', sha: null, text: '', hora: 0 }, ple)).toBe(false);
	});
	it('diu quan fa', () => {
		const ara = new Date(2026, 10, 12, 18, 40).getTime();
		expect(quanFa(ara - 10_000, ara)).toBe('fa un moment');
		expect(quanFa(ara - 5 * 60_000, ara)).toBe('fa 5 minuts');
		expect(quanFa(ara - 3 * 3600_000, ara)).toBe('avui a les 15:40');
	});
});

describe('diff paraula per paraula', () => {
	it('marca només el que canvia dins de la línia', () => {
		const c = paraulesCanviades("Pensa en el botó d'un editor de text.", 'Pensa en el botó del teu editor de text preferit.')!;
		expect(c.abans.filter((t) => t.canviat).map((t) => t.text)).toEqual(["d'un"]);
		expect(c.despres.filter((t) => t.canviat).map((t) => t.text)).toEqual(['del teu', ' preferit']);
		expect(c.despres.map((t) => t.text).join('')).toBe('Pensa en el botó del teu editor de text preferit.');
	});
	it('si les línies no s’assemblen, no marca res', () => {
		expect(paraulesCanviades('Una cosa', 'Una altra frase del tot diferent i molt més llarga')).toBeNull();
	});
	it('fa parelles dins de cada bloc de canvis', () => {
		const l = ambParaules(diferencies('a\nla pila buida\nb\n', 'a\nla pila plena\nb\n'));
		expect(l.filter((x) => x.trossos).map((x) => x.tipus)).toEqual(['treta', 'posada']);
	});
});
