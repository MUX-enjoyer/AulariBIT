// Proves dels algorismes de les eines interactives: si algun canvi trenca un càlcul,
// ho sabrem abans que ho vegi cap estudiant.
import { describe, expect, it } from 'vitest';
import { analitza, avalua, simplifica, variables } from '../src/lib/algorismes/boolea';
import { Coherencia } from '../src/lib/algorismes/coherencia';
import { ARESTES, PES_MINIM, V, passos } from '../src/lib/algorismes/grafs';
import { EXEMPLES, calcula } from '../src/lib/algorismes/tdg';

/** Minterms d'una expressió, amb les variables en ordre alfabètic */
function minterms(expr: string) {
	const arbre = analitza(expr);
	const vars = [...variables(arbre)].sort();
	const m: number[] = [];
	for (let i = 0; i < 2 ** vars.length; i++) {
		const valors = Object.fromEntries(vars.map((v, k) => [v, Boolean((i >> (vars.length - 1 - k)) & 1)]));
		if (avalua(arbre, valors)) m.push(i);
	}
	return { vars, m };
}

describe('expressions booleanes', () => {
	it('respecta la prioritat: NOT > AND > XOR > OR', () => {
		expect(minterms("a + b c'").m).toEqual([2, 4, 5, 6, 7]); // a + (b·c')
		expect(minterms('a ^ b c').m).toEqual([3, 4, 5, 6]); // a ^ (b·c)
		expect(minterms("!(a+b)").m).toEqual([0]);
		expect(minterms("(a+b)'").m).toEqual([0]);
	});
	it('accepta totes les maneres d’escriure AND i OR', () => {
		const ref = minterms('ab + c').m;
		for (const e of ['a·b + c', 'a*b | c', 'a&b+c', '(a)(b)+c']) expect(minterms(e).m, e).toEqual(ref);
	});
	it('dona errors entenedors', () => {
		expect(() => analitza('(a+b')).toThrow('parèntesi');
		expect(() => analitza('a $ b')).toThrow('«$»');
		expect(() => analitza('')).toThrow();
	});
	it('simplifica amb Quine-McCluskey', () => {
		expect(simplifica([1, 3, 5, 7], 3)).toEqual(['--1']); // c
		expect(simplifica([3, 5, 6, 7], 3).sort()).toEqual(['-11', '1-1', '11-'].sort()); // majoria: bc + ac + ab
		expect(simplifica([1, 2, 4, 7], 3)).toHaveLength(4); // la paritat no es pot simplificar
		expect(simplifica([], 2)).toEqual(['0']);
		expect(simplifica([0, 1, 2, 3], 2)).toEqual(['1']);
	});
	it('la simplificació és equivalent a l’expressió original', () => {
		for (const expr of ["a'b'c + a'bc + ab'c + abc", "ab + a'c + bc", "a'b'c'd' + a'b'cd' + ab'c'd' + ab'cd'", 'a ^ b ^ c ^ d', "abc + ab'c + a'bc"]) {
			const { vars, m } = minterms(expr);
			const termes = simplifica(m, vars.length);
			for (let i = 0; i < 2 ** vars.length; i++) {
				const bits = i.toString(2).padStart(vars.length, '0');
				const cobert = termes.some((t) => [...t].every((b, k) => b === '-' || b === bits[k]));
				expect(cobert, `${expr}, minterm ${i}`).toBe(m.includes(i));
			}
		}
	});
});

describe('coherència de cache', () => {
	it('MSI: lectura, escriptura i lectura d’un altre processador', () => {
		const c = new Coherencia('MSI');
		const e1 = c.llegeix(0);
		expect([e1.bus, e1.despres]).toEqual(['BusRd', 'S']);
		const e2 = c.escriu(0);
		expect([e2.bus, e2.despres, e2.valor]).toEqual(['BusUpgr', 'M', 1]);
		expect(c.memoriaAlDia).toBe(false);
		const e3 = c.llegeix(1);
		expect([e3.bus, e3.flush, e3.valor]).toEqual(['BusRd', 0, 1]);
		expect(c.estats).toEqual(['S', 'S', 'I']);
		expect(c.memoria).toBe(1);
		expect(c.comptes.bus).toBe(3);
	});
	it('MESI: escriure després de llegir sol no fa servir el bus (E → M)', () => {
		const c = new Coherencia('MESI');
		expect(c.llegeix(0).despres).toBe('E');
		const e = c.escriu(0);
		expect([e.bus, e.abans, e.despres]).toEqual([null, 'E', 'M']);
		expect(c.comptes.bus).toBe(1);
		// Amb MSI, la mateixa seqüència fa dues transaccions
		const m = new Coherencia('MSI');
		m.llegeix(0);
		m.escriu(0);
		expect(m.comptes.bus).toBe(2);
	});
	it('una escriptura invalida totes les altres còpies i només n’hi ha una en M', () => {
		const c = new Coherencia('MESI');
		c.llegeix(0);
		c.llegeix(1);
		c.llegeix(2);
		expect(c.estats).toEqual(['S', 'S', 'S']);
		const e = c.escriu(2);
		expect(e.bus).toBe('BusUpgr');
		expect(e.invalidats.map((x) => x.cpu)).toEqual([0, 1]);
		expect(c.estats).toEqual(['I', 'I', 'M']);
		expect(c.comptes.invalidacions).toBe(2);
	});
	it('mai hi ha dues caches amb la línia en M o en E alhora (prova a l’atzar)', () => {
		for (const protocol of ['MSI', 'MESI'] as const) {
			const c = new Coherencia(protocol, 4);
			let darrer = 0;
			for (let k = 0; k < 500; k++) {
				const cpu = Math.floor(Math.random() * 4);
				const e = Math.random() < 0.5 ? c.llegeix(cpu) : c.escriu(cpu);
				if (e.tipus === 'escriptura') darrer = e.valor;
				// Tothom qui té una còpia vàlida veu l'últim valor escrit
				c.estats.forEach((s, i) => s !== 'I' && expect(c.valors[i]).toBe(darrer));
				const exclusius = c.estats.filter((s) => s === 'M' || s === 'E').length;
				expect(exclusius).toBeLessThanOrEqual(1);
				if (exclusius === 1) expect(c.estats.filter((s) => s !== 'I')).toHaveLength(1);
			}
		}
	});
});

describe('grafs', () => {
	const final = (alg: Parameters<typeof passos>[0], s = 0) => passos(alg, s).at(-1)!;
	it('Dijkstra troba les distàncies mínimes', () => {
		expect(final('dijkstra').dist).toEqual([0, 3, 2, 8, 10, 11, 5, 14]);
	});
	it('BFS compta arestes i visita per nivells', () => {
		const f = final('bfs');
		expect(f.ordre.map((v) => V[v]).join('')).toBe('ABCGDEFH');
		expect(f.dist).toEqual([0, 1, 1, 2, 2, 3, 1, 3]);
	});
	it('DFS visita tots els vèrtexs una sola vegada', () => {
		const f = final('dfs', 3);
		expect(new Set(f.ordre).size).toBe(V.length);
		expect(f.ordre[0]).toBe(3);
	});
	it('Prim i Kruskal donen un arbre d’expansió del mateix pes mínim', () => {
		const pes = (arbre: [number, number][]) =>
			arbre.reduce((t, [a, b]) => t + ARESTES.find(([x, y]) => (x === a && y === b) || (x === b && y === a))![2], 0);
		expect(PES_MINIM).toBe(17);
		for (const alg of ['prim', 'kruskal'] as const) {
			for (const origen of [0, 4, 7]) {
				const arbre = final(alg, origen).arbre;
				expect(arbre, `${alg} des de ${V[origen]}`).toHaveLength(V.length - 1);
				expect(pes(arbre)).toBe(17);
			}
		}
	});
});

describe('graf de tasques', () => {
	it('calcula T1, T∞ i el paral·lelisme de l’exemple', () => {
		const r = calcula(EXEMPLES[0]);
		expect(r.t1).toBe(16);
		expect(r.tinf).toBe(10);
		// A→B→E→G i A→D→F→G fan 10: tots dos camins són crítics
		expect([...r.critic].sort()).toEqual(['A', 'B', 'D', 'E', 'F', 'G']);
		expect(r.procs).toBe(3);
	});
	it('una cadena no té paral·lelisme', () => {
		const r = calcula(EXEMPLES[3]);
		expect(r.t1).toBe(r.tinf);
		expect(r.procs).toBe(1);
	});
	it('la reducció pot fer les sis tasques alhora', () => {
		const r = calcula(EXEMPLES[2]);
		expect(r.procs).toBe(6);
		expect(r.tinf).toBe(1 + 2 + 3);
	});
	it('Pmin pot ser més petit que les tasques que poden anar alhora', () => {
		// Dividir i vèncer: totes les tasques són crítiques, i les quatre F han d'anar alhora
		const r = calcula(EXEMPLES[1]);
		expect(r.tinf).toBe(1 + 1 + 3 + 2 + 2);
		expect(r.procs).toBe(4);
		expect(r.critic.size).toBe(10);
	});
	it('la planificació de Pmin acaba en T∞ i no solapa tasques al mateix processador', () => {
		for (const ex of EXEMPLES) {
			const r = calcula(ex);
			expect(Math.max(...r.fi.values())).toBe(r.tinf);
			for (const a of ex.tasques)
				for (const b of ex.tasques)
					if (a !== b && r.carril.get(a.id) === r.carril.get(b.id))
						expect(r.fi.get(a.id)! <= r.inici.get(b.id)! || r.fi.get(b.id)! <= r.inici.get(a.id)!).toBe(true);
		}
	});
	it('cap tasca comença abans que acabin les seves dependències', () => {
		for (const ex of EXEMPLES) {
			const r = calcula(ex);
			for (const [de, a] of ex.arestes) expect(r.inici.get(a)!).toBeGreaterThanOrEqual(r.fi.get(de)!);
		}
	});
});
