// Un intèrpret petit de C++ per a l'eina «Memòria i punters» (PRO2 7.1).
// Entén el que surt al capítol: int, Node (amb valor i seg), punters de qualsevol nivell (int*, Node*, int**…),
// &, *, ->, ., new, delete, nullptr, cout, assignacions, ++/--, while, for, if/else i blocs.
// S'executa pas a pas (un generador que s'atura després de cada instrucció) i guarda la memòria
// com a objectes: els de la pila (variables, amb nom) i els de la memòria dinàmica (creats amb new).

export type Base = 'int' | 'Node' | 'null';
export interface Tipus {
	base: Base;
	ptr: number;
}
export type Camp = 'valor' | 'seg';
/** On apunta un punter: un objecte sencer o un camp d'un node */
export interface Lloc {
	obj: number;
	camp?: Camp;
}
export type Punter = Lloc | null;
export interface DadaNode {
	valor: number | undefined;
	seg: Punter | undefined;
}
/** int: number; punter: Punter; Node: DadaNode; sense inicialitzar: undefined */
export type Dada = number | Punter | DadaNode | undefined;

export interface Objecte {
	id: number;
	tipus: Tipus;
	zona: 'pila' | 'heap';
	nom?: string;
	dada: Dada;
	viu: boolean;
	/** Fila (pila) o casella (heap) on es dibuixa: no canvia mentre existeix */
	lloc: number;
}

/** a el → al, de el → del, de un → d’un… (els missatges es fan enganxant trossos) */
export const contrau = (t: string) =>
	t
		.replace(/\ba el\b/g, 'al')
		.replace(/\bde el\b/g, 'del')
		.replace(/\bde (un|una|l’)/g, (_, x: string) => (x === 'l’' ? 'de l’' : `d’${x}`));

export class ErrorC extends Error {
	constructor(
		missatge: string,
		/** true: el compilador no ho acceptaria; false: peta (o és indefinit) en executar */
		public compila = false,
		public linia = 0,
		/** El que sortiria de debò al terminal: el missatge de g++ (si no compila) o el del programa en petar ('' si no se sap: comportament indefinit) */
		public terminal = '',
	) {
		super(contrau(missatge));
	}
}

// ── Lèxic ────────────────────────────────────────────────────────────────────

interface Token {
	k: 'num' | 'id' | 'op' | 'str' | 'chr' | 'fi';
	s: string;
	linia: number;
	ini: number;
	fi: number;
}

const OPS = ['->', '==', '!=', '<=', '>=', '&&', '||', '<<', '>>', '++', '--', '+=', '-=', '*=', '::'];

function lexic(codi: string): Token[] {
	const t: Token[] = [];
	let i = 0;
	let linia = 1;
	while (i < codi.length) {
		const c = codi[i];
		if (c === '\n') {
			linia++;
			i++;
		} else if (/\s/.test(c)) i++;
		else if (codi.startsWith('//', i)) {
			while (i < codi.length && codi[i] !== '\n') i++;
		} else if (codi.startsWith('/*', i)) {
			const f = codi.indexOf('*/', i + 2);
			const fi = f < 0 ? codi.length : f + 2;
			for (let j = i; j < fi; j++) if (codi[j] === '\n') linia++;
			i = fi;
		} else if (c === '#') {
			// #include… : no compta
			while (i < codi.length && codi[i] !== '\n') i++;
		} else if (/[0-9]/.test(c)) {
			let j = i;
			while (j < codi.length && /[0-9]/.test(codi[j])) j++;
			t.push({ k: 'num', s: codi.slice(i, j), linia, ini: i, fi: j });
			i = j;
		} else if (/[A-Za-z_]/.test(c)) {
			let j = i;
			while (j < codi.length && /[A-Za-z0-9_]/.test(codi[j])) j++;
			t.push({ k: 'id', s: codi.slice(i, j), linia, ini: i, fi: j });
			i = j;
		} else if (c === '"' || c === "'") {
			let j = i + 1;
			let s = '';
			while (j < codi.length && codi[j] !== c && codi[j] !== '\n') {
				if (codi[j] === '\\' && j + 1 < codi.length) {
					const e = codi[j + 1];
					s += e === 'n' ? '\n' : e === 't' ? '\t' : e;
					j += 2;
				} else s += codi[j++];
			}
			if (codi[j] !== c) throw new ErrorC(`Falta tancar el text amb ${c}.`, true, linia, `missing terminating ${c} character`);
			t.push({ k: c === '"' ? 'str' : 'chr', s, linia, ini: i, fi: j + 1 });
			i = j + 1;
		} else {
			const op = OPS.find((o) => codi.startsWith(o, i)) ?? c;
			if (!OPS.includes(op) && !';,{}()[]=*&+-/%<>!.'.includes(op)) throw new ErrorC(`No entenc el caràcter «${c}».`, true, linia, `stray '${c}' in program`);
			t.push({ k: 'op', s: op, linia, ini: i, fi: i + op.length });
			i += op.length;
		}
	}
	t.push({ k: 'fi', s: '', linia, ini: codi.length, fi: codi.length });
	return t;
}

// ── Arbre ────────────────────────────────────────────────────────────────────

export type Expr = { text: string; linia: number } & (
	| { k: 'num'; v: number }
	| { k: 'null' }
	| { k: 'var'; nom: string }
	| { k: 'un'; op: '*' | '&' | '-' | '!'; e: Expr }
	| { k: 'bin'; op: string; a: Expr; b: Expr }
	| { k: 'camp'; e: Expr; camp: string; fletxa: boolean }
	| { k: 'new'; tipus: Tipus; args: Expr[] | null }
);

interface Declarador {
	nom: string;
	ptr: number;
	init: Expr[] | null;
	/** = expr (copia) o {…}/(…) (construeix) */
	llista: boolean;
	linia: number;
}
export type Stmt = { linia: number; text: string } & (
	| { k: 'decl'; base: 'int' | 'Node'; decls: Declarador[] }
	| { k: 'assig'; op: string; lhs: Expr; rhs: Expr }
	| { k: 'inc'; op: '++' | '--'; e: Expr }
	| { k: 'delete'; e: Expr }
	| { k: 'cout'; parts: (Expr | string)[] }
	| { k: 'expr'; e: Expr }
	| { k: 'while'; cond: Expr; cos: Stmt }
	| { k: 'if'; cond: Expr; si: Stmt; sino: Stmt | null }
	| { k: 'for'; init: Stmt | null; cond: Expr | null; pas: Stmt | null; cos: Stmt }
	| { k: 'bloc'; cos: Stmt[] }
	| { k: 'buit' }
);

const TIPUS_BASE: Record<string, 'int' | 'Node'> = { int: 'int', Node: 'Node', bool: 'int', char: 'int', long: 'int', unsigned: 'int', short: 'int' };

class Parser {
	p = 0;
	constructor(
		private t: Token[],
		private codi: string,
	) {}
	get a() {
		return this.t[this.p];
	}
	es(s: string, d = 0) {
		const x = this.t[this.p + d];
		return x.k !== 'str' && x.k !== 'chr' && x.s === s;
	}
	pren(s?: string): Token {
		const x = this.a;
		if (s !== undefined && !this.es(s)) {
			const vist = x.k === 'fi' ? 'el final del codi' : `«${x.s}»`;
			throw new ErrorC(`Esperava «${s}» i hi ha ${vist}.${s === ';' ? ' Potser falta el punt i coma al final de la línia anterior?' : ''}`, true, s === ';' ? this.t[Math.max(0, this.p - 1)].linia : x.linia, `expected '${s}' ${x.k === 'fi' ? 'at end of input' : `before '${x.s}'`}`);
		}
		this.p++;
		return x;
	}
	text(ini: number) {
		return this.codi.slice(this.t[ini].ini, this.t[this.p - 1].fi).replace(/\s+/g, ' ');
	}

	programa(): Stmt[] {
		const cos: Stmt[] = [];
		while (this.a.k !== 'fi') cos.push(this.stmt());
		return cos;
	}

	esTipus() {
		if (this.a.k !== 'id' || !(this.a.s in TIPUS_BASE)) return false;
		// «Node» sol també podria ser una expressió… però aquí no: sempre és un tipus.
		return true;
	}

	stmt(): Stmt {
		const ini = this.p;
		const linia = this.a.linia;
		const a = this.a;
		if (this.es(';')) {
			this.p++;
			return { k: 'buit', linia, text: ';' };
		}
		if (this.es('{')) {
			this.p++;
			const cos: Stmt[] = [];
			while (!this.es('}')) {
				if (this.a.k === 'fi') throw new ErrorC('Falta tancar un bloc amb «}».', true, linia, "expected '}' at end of input");
				cos.push(this.stmt());
			}
			this.p++;
			return { k: 'bloc', cos, linia, text: '{ … }' };
		}
		if (a.k === 'id' && (a.s === 'using' || a.s === 'struct' || a.s === 'class')) {
			// using namespace std; o la definició de Node: ja hi són.
			let prof = 0;
			while (this.a.k !== 'fi') {
				const x = this.pren();
				if (x.s === '{') prof++;
				else if (x.s === '}') prof--;
				else if (x.s === ';' && prof === 0) break;
			}
			return { k: 'buit', linia, text: this.text(ini) };
		}
		if (a.k === 'id' && a.s === 'while') {
			this.p++;
			this.pren('(');
			const cond = this.expr();
			this.pren(')');
			const text = this.text(ini);
			return { k: 'while', cond, cos: this.stmt(), linia, text };
		}
		if (a.k === 'id' && a.s === 'if') {
			this.p++;
			this.pren('(');
			const cond = this.expr();
			this.pren(')');
			const text = this.text(ini);
			const si = this.stmt();
			let sino: Stmt | null = null;
			if (this.es('else')) {
				this.p++;
				sino = this.stmt();
			}
			return { k: 'if', cond, si, sino, linia, text };
		}
		if (a.k === 'id' && a.s === 'for') {
			this.p++;
			this.pren('(');
			const init = this.es(';') ? (this.p++, null) : this.simple(true);
			const cond = this.es(';') ? null : this.expr();
			this.pren(';');
			const pas = this.es(')') ? null : this.simple(false);
			this.pren(')');
			const text = this.text(ini);
			return { k: 'for', init, cond, pas, cos: this.stmt(), linia, text };
		}
		if (a.k === 'id' && (a.s === 'return' || a.s === 'break' || a.s === 'continue')) {
			throw new ErrorC(`Aquí no hi ha funcions ni «${a.s}»: escriu les instruccions directament.`, true, linia, '(aquesta eina no ho sap executar)');
		}
		return this.simple(true);
	}

	/** Declaració, assignació, ++, delete, cout o expressió. Amb ambPuntIComa, s'acaba amb «;». */
	simple(ambPuntIComa: boolean): Stmt {
		const ini = this.p;
		const linia = this.a.linia;
		const acaba = () => {
			if (ambPuntIComa) this.pren(';');
		};
		let s: Stmt;
		if (this.es('const')) this.p++;
		if (this.esTipus()) {
			const base = TIPUS_BASE[this.pren().s];
			if (this.es('void') || (this.a.k === 'id' && this.es('(', 1))) {
				throw new ErrorC('Aquí no es poden definir funcions: escriu les instruccions directament.', true, linia, '(aquesta eina no ho sap executar)');
			}
			const decls: Declarador[] = [];
			do {
				if (decls.length) this.pren(',');
				let ptr = 0;
				while (this.es('*')) {
					this.p++;
					ptr++;
				}
				const nomT = this.pren();
				if (nomT.k !== 'id') throw new ErrorC(`Esperava el nom de la variable i hi ha «${nomT.s}».`, true, nomT.linia, `expected unqualified-id before '${nomT.s}'`);
				if (this.es('(')) throw new ErrorC('Aquí no es poden definir funcions: escriu les instruccions directament.', true, linia, '(aquesta eina no ho sap executar)');
				let init: Expr[] | null = null;
				let llista = false;
				if (this.es('=')) {
					this.p++;
					init = [this.expr()];
				} else if (this.es('{') || this.es('(')) {
					const tanca = this.es('{') ? '}' : ')';
					this.p++;
					init = this.args(tanca);
					llista = true;
				}
				decls.push({ nom: nomT.s, ptr, init, llista, linia: nomT.linia });
			} while (this.es(','));
			acaba();
			return { k: 'decl', base, decls, linia, text: this.text(ini) };
		}
		if (this.es('delete')) {
			this.p++;
			if (this.es('[')) throw new ErrorC('Aquí no hi ha vectors dinàmics: fes servir delete sense [].', true, linia, '(aquesta eina no ho sap executar)');
			const e = this.expr();
			acaba();
			return { k: 'delete', e, linia, text: this.text(ini) };
		}
		if (this.es('std') && this.es('::', 1)) this.p += 2;
		if (this.es('cout')) {
			this.p++;
			const parts: (Expr | string)[] = [];
			if (!this.es('<<')) throw new ErrorC('Després de cout va «<<».', true, linia, "statement cannot resolve address of overloaded function");
			while (this.es('<<')) {
				this.p++;
				if (this.es('std') && this.es('::', 1)) this.p += 2;
				const x = this.a;
				if (x.k === 'str' || x.k === 'chr') {
					this.p++;
					parts.push(x.s);
				} else if (this.es('endl')) {
					this.p++;
					parts.push('\n');
				} else parts.push(this.expr());
			}
			acaba();
			return { k: 'cout', parts, linia, text: this.text(ini) };
		}
		if (this.es('++') || this.es('--')) {
			const op = this.pren().s as '++' | '--';
			const e = this.unari();
			acaba();
			return { k: 'inc', op, e, linia, text: this.text(ini) };
		}
		const lhs = this.expr();
		if (this.es('=') || this.es('+=') || this.es('-=') || this.es('*=')) {
			const op = this.pren().s;
			const rhs = this.expr();
			acaba();
			s = { k: 'assig', op, lhs, rhs, linia, text: this.text(ini) };
			return s;
		}
		if (this.es('++') || this.es('--')) {
			const op = this.pren().s as '++' | '--';
			acaba();
			return { k: 'inc', op, e: lhs, linia, text: this.text(ini) };
		}
		acaba();
		return { k: 'expr', e: lhs, linia, text: this.text(ini) };
	}

	args(tanca: string): Expr[] {
		const r: Expr[] = [];
		while (!this.es(tanca)) {
			if (r.length) this.pren(',');
			r.push(this.expr());
		}
		this.p++;
		return r;
	}

	expr(): Expr {
		return this.binari(0);
	}

	static NIVELLS = [['||'], ['&&'], ['==', '!='], ['<', '>', '<=', '>='], ['+', '-'], ['*', '/', '%']];

	binari(n: number): Expr {
		if (n >= Parser.NIVELLS.length) return this.unari();
		const ini = this.p;
		let a = this.binari(n + 1);
		while (this.a.k === 'op' && Parser.NIVELLS[n].includes(this.a.s)) {
			const op = this.pren().s;
			const b = this.binari(n + 1);
			a = { k: 'bin', op, a, b, linia: a.linia, text: this.text(ini) };
		}
		return a;
	}

	unari(): Expr {
		const ini = this.p;
		const linia = this.a.linia;
		if (this.es('*') || this.es('&') || this.es('-') || this.es('!')) {
			const op = this.pren().s as '*' | '&' | '-' | '!';
			const e = this.unari();
			return { k: 'un', op, e, linia, text: this.text(ini) };
		}
		if (this.es('new')) {
			this.p++;
			const b = this.pren();
			if (!(b.s in TIPUS_BASE)) throw new ErrorC(`No conec el tipus «${b.s}»: aquí hi ha int i Node.`, true, b.linia, `'${b.s}' does not name a type`);
			let ptr = 0;
			while (this.es('*')) {
				this.p++;
				ptr++;
			}
			let args: Expr[] | null = null;
			if (this.es('(') || this.es('{')) {
				const tanca = this.es('{') ? '}' : ')';
				this.p++;
				args = this.args(tanca);
			} else if (this.es('[')) throw new ErrorC('Aquí no hi ha vectors dinàmics (new T[n]).', true, linia, '(aquesta eina no ho sap executar)');
			return { k: 'new', tipus: { base: TIPUS_BASE[b.s], ptr }, args, linia, text: this.text(ini) };
		}
		if (this.es('++') || this.es('--')) throw new ErrorC('Posa el ++ o el -- en una instrucció a part.', true, linia, '(aquesta eina no ho sap executar)');
		return this.postfix();
	}

	postfix(): Expr {
		const ini = this.p;
		let e = this.primari();
		while (this.es('->') || this.es('.')) {
			const fletxa = this.pren().s === '->';
			const c = this.pren();
			if (c.k !== 'id') throw new ErrorC('Després de -> o . va el nom d’un camp.', true, c.linia, `expected unqualified-id before '${c.s}'`);
			e = { k: 'camp', e, camp: c.s, fletxa, linia: e.linia, text: this.text(ini) };
		}
		if (this.es('[')) throw new ErrorC('Aquí no hi ha vectors ni aritmètica de punters ([ ]).', true, this.a.linia, '(aquesta eina no ho sap executar)');
		if (this.es('(')) throw new ErrorC('Aquí no es poden cridar funcions: escriu les instruccions directament.', true, this.a.linia, '(aquesta eina no ho sap executar)');
		return e;
	}

	primari(): Expr {
		const ini = this.p;
		const x = this.a;
		if (x.k === 'num') {
			this.p++;
			return { k: 'num', v: Number(x.s), linia: x.linia, text: x.s };
		}
		if (x.k === 'id') {
			this.p++;
			if (x.s === 'nullptr' || x.s === 'NULL') return { k: 'null', linia: x.linia, text: x.s };
			if (x.s === 'true' || x.s === 'false') return { k: 'num', v: x.s === 'true' ? 1 : 0, linia: x.linia, text: x.s };
			return { k: 'var', nom: x.s, linia: x.linia, text: x.s };
		}
		if (this.es('(')) {
			this.p++;
			const e = this.expr();
			this.pren(')');
			return { ...e, text: this.text(ini) };
		}
		if (x.k === 'chr') {
			this.p++;
			return { k: 'num', v: x.s.charCodeAt(0) || 0, linia: x.linia, text: `'${x.s}'` };
		}
		if (x.k === 'fi') throw new ErrorC('El codi s’acaba a mitja instrucció.', true, x.linia, 'expected primary-expression at end of input');
		throw new ErrorC(`No esperava «${x.s}» aquí.`, true, x.linia, `expected primary-expression before '${x.s}' token`);
	}
}

export function analitza(codi: string): Stmt[] {
	const t = lexic(codi);
	return new Parser(t, codi).programa();
}

// ── Execució ─────────────────────────────────────────────────────────────────

export const nomTipus = (t: Tipus) => (t.base === 'null' ? 'nullptr' : t.base + '*'.repeat(t.ptr));
const igualTipus = (a: Tipus, b: Tipus) => a.base === b.base && a.ptr === b.ptr;
const esPunter = (t: Tipus) => t.ptr > 0 || t.base === 'null';
/** La variable d’on surt una expressió (p a *p, p->seg->valor…) */
const arrel = (e: Expr): string | undefined => (e.k === 'var' ? e.nom : e.k === 'un' || e.k === 'camp' ? arrel(e.e) : undefined);
const INT: Tipus = { base: 'int', ptr: 0 };
const tipusCamp = (c: Camp): Tipus => (c === 'valor' ? INT : { base: 'Node', ptr: 1 });

interface Valor {
	t: Tipus;
	v: Dada;
}

export interface Pas {
	linia: number;
	/** Text amb `codi` i **negreta** */
	text: string;
	/** Objectes tocats en aquest pas (es ressalten) */
	tocats: number[];
}

const MAX_OBJECTES = 40;

export class Maquina {
	objs: Objecte[] = [];
	ambits: Map<string, number>[] = [new Map()];
	sortida = '';
	private seguent = 1;
	private tocats = new Set<number>();
	private creats: number[] = [];
	private fuitesAbans = new Set<number>();

	obj(id: number) {
		return this.objs.find((o) => o.id === id)!;
	}

	private nouObjecte(tipus: Tipus, zona: 'pila' | 'heap', dada: Dada, nom?: string): Objecte {
		if (this.objs.filter((o) => o.zona === zona).length >= MAX_OBJECTES) {
			throw new ErrorC(zona === 'heap' ? `Ja hi ha ${MAX_OBJECTES} objectes a la memòria dinàmica: per a l’eina, n’hi ha prou. Fes-ne delete o comença de nou.` : 'Hi ha massa variables per dibuixar-les.', false, 0, '(l’eina no en sap dibuixar més)');
		}
		const ocupats = new Set(this.objs.filter((o) => o.zona === zona).map((o) => o.lloc));
		let lloc = 0;
		while (ocupats.has(lloc)) lloc++;
		const o: Objecte = { id: this.seguent++, tipus, zona, nom, dada, viu: true, lloc };
		this.objs.push(o);
		this.tocats.add(o.id);
		if (zona === 'heap') this.creats.push(o.id);
		return o;
	}

	// ── Noms i descripcions ──

	private busca(nom: string): number | undefined {
		for (let i = this.ambits.length - 1; i >= 0; i--) {
			const id = this.ambits[i].get(nom);
			if (id !== undefined) return id;
		}
	}

	/** Com es diu un lloc en un missatge */
	descriu(l: Lloc): string {
		const o = this.objs.find((x) => x.id === l.obj);
		if (!o) return 'una dada que ja no existeix';
		let d: string;
		if (o.nom) d = `\`${o.nom}\``;
		else if (o.tipus.base === 'Node' && o.tipus.ptr === 0) {
			const v = (o.dada as DadaNode | undefined)?.valor;
			d = v === undefined ? 'un node nou' : `el node del ${v}`;
		} else if (o.tipus.ptr === 0) d = typeof o.dada === 'number' ? `l’enter ${o.dada} de la memòria dinàmica` : 'un enter de la memòria dinàmica';
		else d = `un punter de la memòria dinàmica`;
		if (l.camp) d = `el camp \`${l.camp}\` de ${d}`;
		return d;
	}

	private descriuNou(o: Objecte): string {
		if (o.tipus.ptr > 0) return `un punter nou (\`${nomTipus(o.tipus)}\`)`;
		if (o.tipus.base === 'Node') {
			const n = o.dada as DadaNode;
			return n.valor === undefined ? 'un node nou (sense valors)' : `un node nou (\`valor\` = ${n.valor}, \`seg\` = ${n.seg ? 'una adreça' : 'nullptr'})`;
		}
		return typeof o.dada === 'number' ? `un enter nou que val ${o.dada}` : 'un enter nou, sense valor';
	}

	/** Noms de les variables punter que apunten a aquest lloc */
	private quiApunta(l: Lloc, excepte?: number): string[] {
		return this.objs
			.filter((o) => o.viu && o.nom && o.id !== excepte && o.tipus.ptr > 0)
			.filter((o) => {
				const p = o.dada as Punter | undefined;
				return p && p.obj === l.obj && p.camp === l.camp;
			})
			.map((o) => `\`${o.nom}\``);
	}

	// ── Memòria ──

	private llegeixLloc(l: Lloc, t: Tipus, text: string): Dada {
		const o = this.objs.find((x) => x.id === l.obj);
		if (!o || !o.viu) throw new ErrorC(`\`${text}\` vol fer servir ${o ? this.descriu(l) : 'una dada'} que ja no existeix: és un **punter penjant**. Comportament indefinit: pot semblar que funciona, donar valors estranys o petar.`, false, 0, '(comportament indefinit: pot sortir qualsevol cosa, o res)');
		const d = l.camp ? (o.dada as DadaNode)[l.camp] : o.dada;
		if (d === undefined) throw new ErrorC(`\`${text}\` no té cap valor: no l’has inicialitzat. ${esPunter(t) ? 'Un punter sense inicialitzar apunta a qualsevol lloc.' : ''}`.trim(), false, 0, '(comportament indefinit: pot sortir qualsevol cosa, o res)');
		if (t.base === 'Node' && t.ptr === 0) {
			const n = d as DadaNode;
			return { valor: n.valor, seg: n.seg };
		}
		return d;
	}

	private escriuLloc(l: Lloc, v: Dada) {
		const o = this.obj(l.obj);
		if (l.camp) (o.dada as DadaNode)[l.camp] = v as never;
		else o.dada = v && typeof v === 'object' && 'valor' in v ? { ...v } : v;
		this.tocats.add(o.id);
	}

	/** Segueix un punter (per a *p i p->camp) */
	private segueix(v: Valor, e: Expr): Lloc {
		const p = v.v as Punter | undefined;
		if (p === undefined) throw new ErrorC(`\`${e.text}\` no està inicialitzat: no se sap on apunta, i seguir-lo és comportament indefinit.`, false, 0, 'Segmentation fault (core dumped)');
		if (p === null) throw new ErrorC(`\`${e.text}\` val \`nullptr\`: no apunta a cap dada. Seguir-lo fa petar el programa (**violació de segment**). Comprova \`${e.text} != nullptr\` abans.`, false, 0, 'Segmentation fault (core dumped)');
		const o = this.objs.find((x) => x.id === p.obj);
		if (!o || !o.viu) throw new ErrorC(`\`${e.text}\` és un **punter penjant**: ${o ? this.descriu(p) : 'la dada'} ja s’ha alliberat. Fer-lo servir és comportament indefinit: pot semblar que funciona, donar valors estranys o petar.`, false, 0, '(comportament indefinit: pot sortir qualsevol cosa, o res)');
		return p;
	}

	// ── Expressions ──

	/** Una expressió que és un lloc de la memòria (es pot assignar o prendre’n l’adreça) */
	lloc(e: Expr): { l: Lloc; t: Tipus } {
		if (e.k === 'var') {
			const id = this.busca(e.nom);
			if (id === undefined) throw new ErrorC(`\`${e.nom}\` no està declarada. Declara-la primer (p. ex. \`int* ${e.nom} = nullptr;\`).`, true, 0, `'${e.nom}' was not declared in this scope`);
			return { l: { obj: id }, t: this.obj(id).tipus };
		}
		if (e.k === 'un' && e.op === '*') {
			const v = this.avalua(e.e);
			if (v.t.ptr === 0) throw new ErrorC(`\`${e.e.text}\` no és un punter (és ${nomTipus(v.t)}): no es pot fer \`*\`.`, true, 0, `invalid type argument of unary '*' (have '${nomTipus(v.t)}')`);
			const l = this.segueix(v, e.e);
			return { l, t: { base: v.t.base, ptr: v.t.ptr - 1 } };
		}
		if (e.k === 'camp') {
			let base: { l: Lloc; t: Tipus };
			if (e.fletxa) {
				const v = this.avalua(e.e);
				if (!(v.t.base === 'Node' && v.t.ptr === 1)) {
					throw new ErrorC(`\`->\` és per a punters a node, i \`${e.e.text}\` és ${nomTipus(v.t)}.${v.t.base === 'Node' && v.t.ptr === 0 ? ` Fes servir \`${e.e.text}.${e.camp}\`.` : ''}`, true, 0, `base operand of '->' has non-pointer type '${nomTipus(v.t)}'`);
				}
				base = { l: this.segueix(v, e.e), t: { base: 'Node', ptr: 0 } };
			} else {
				base = this.lloc(e.e);
				if (!(base.t.base === 'Node' && base.t.ptr === 0)) {
					throw new ErrorC(`\`.\` és per a nodes, i \`${e.e.text}\` és ${nomTipus(base.t)}.${base.t.base === 'Node' && base.t.ptr === 1 ? ` Amb un punter, fes servir \`${e.e.text}->${e.camp}\`.` : ''}`, true, 0, `request for member '${e.camp}' in '${e.e.text}', which is of ${base.t.ptr ? 'pointer' : 'non-class'} type '${nomTipus(base.t)}'${base.t.base === 'Node' && base.t.ptr === 1 ? " (maybe you meant to use '->' ?)" : ''}`);
				}
			}
			if (e.camp !== 'valor' && e.camp !== 'seg') throw new ErrorC(`Un \`Node\` només té els camps \`valor\` i \`seg\` (no \`${e.camp}\`).`, true, 0, `'struct Node' has no member named '${e.camp}'`);
			if (base.l.camp) throw new ErrorC('Aquí els nodes no tenen nodes a dins.', true, 0, '(aquesta eina no ho sap executar)');
			return { l: { obj: base.l.obj, camp: e.camp }, t: tipusCamp(e.camp) };
		}
		throw new ErrorC(`\`${e.text}\` no és una variable ni un lloc de la memòria: no s’hi pot assignar res.`, true, 0, 'lvalue required as left operand of assignment');
	}

	avalua(e: Expr): Valor {
		switch (e.k) {
			case 'num':
				return { t: INT, v: e.v };
			case 'null':
				return { t: { base: 'null', ptr: 0 }, v: null };
			case 'var':
			case 'camp': {
				const { l, t } = this.lloc(e);
				return { t, v: this.llegeixLloc(l, t, e.text) };
			}
			case 'un': {
				if (e.op === '*') {
					const { l, t } = this.lloc(e);
					return { t, v: this.llegeixLloc(l, t, e.text) };
				}
				if (e.op === '&') {
					if (e.e.k === 'num' || e.e.k === 'null' || e.e.k === 'new' || e.e.k === 'bin') throw new ErrorC(`\`${e.e.text}\` no és cap lloc de la memòria: no té adreça.`, true, 0, "lvalue required as unary '&' operand");
					const { l, t } = this.lloc(e.e);
					return { t: { base: t.base, ptr: t.ptr + 1 }, v: { ...l } };
				}
				const v = this.enter(e.e);
				return { t: INT, v: e.op === '-' ? -v : v ? 0 : 1 };
			}
			case 'bin': {
				if (e.op === '&&' || e.op === '||') {
					const a = this.cert(e.a);
					if (e.op === '&&' ? !a : a) return { t: INT, v: a ? 1 : 0 };
					return { t: INT, v: this.cert(e.b) ? 1 : 0 };
				}
				if (e.op === '==' || e.op === '!=') {
					const a = this.avalua(e.a);
					const b = this.avalua(e.b);
					if (esPunter(a.t) || esPunter(b.t)) {
						if (!(esPunter(a.t) && esPunter(b.t)) || (a.t.base !== 'null' && b.t.base !== 'null' && !igualTipus(a.t, b.t))) {
							throw new ErrorC(`No es poden comparar ${nomTipus(a.t)} i ${nomTipus(b.t)}.`, true, 0, `comparison between distinct pointer types '${nomTipus(a.t)}' and '${nomTipus(b.t)}' lacks a cast`);
						}
						const pa = a.v as Punter;
						const pb = b.v as Punter;
						const igual = pa === null || pb === null ? pa === pb : pa.obj === pb.obj && pa.camp === pb.camp;
						return { t: INT, v: igual === (e.op === '==') ? 1 : 0 };
					}
					if (a.t.base === 'Node' || b.t.base === 'Node') throw new ErrorC('Dos nodes no es poden comparar amb == (compara’n els camps).', true, 0, "no match for 'operator==' (operand types are 'Node' and 'Node')");
					return { t: INT, v: (a.v === b.v) === (e.op === '==') ? 1 : 0 };
				}
				const a = this.enter(e.a);
				const b = this.enter(e.b);
				let v: number;
				switch (e.op) {
					case '+': v = a + b; break;
					case '-': v = a - b; break;
					case '*': v = a * b; break;
					case '/':
					case '%':
						if (b === 0) throw new ErrorC(`\`${e.text}\`: dividir per zero fa petar el programa.`, false, 0, 'Floating point exception (core dumped)');
						v = e.op === '/' ? Math.trunc(a / b) : a % b;
						break;
					case '<': v = +(a < b); break;
					case '>': v = +(a > b); break;
					case '<=': v = +(a <= b); break;
					default: v = +(a >= b);
				}
				return { t: INT, v };
			}
			case 'new': {
				const t = e.tipus;
				let dada: Dada;
				if (t.base === 'Node' && t.ptr === 0) {
					if (e.args === null) dada = { valor: undefined, seg: undefined };
					else {
						if (e.args.length > 2) throw new ErrorC('Un `Node` té dos camps: `Node{valor, seg}`.', true, 0, "too many initializers for 'Node'");
						const valor = e.args[0] ? this.enter(e.args[0]) : 0;
						const seg = e.args[1] ? this.converteix(this.avalua(e.args[1]), { base: 'Node', ptr: 1 }, e.args[1].text) : null;
						dada = { valor, seg: seg as Punter };
					}
				} else if (e.args === null) dada = undefined;
				else if (e.args.length === 0) dada = t.ptr ? null : 0;
				else if (e.args.length === 1) dada = this.converteix(this.avalua(e.args[0]), t, e.args[0].text);
				else throw new ErrorC(`Un ${nomTipus(t)} es crea amb un sol valor.`, true, 0, `scalar object requires one element in initializer`);
				const o = this.nouObjecte(t, 'heap', dada);
				return { t: { base: t.base, ptr: t.ptr + 1 }, v: { obj: o.id } };
			}
		}
	}

	private enter(e: Expr): number {
		const v = this.avalua(e);
		if (esPunter(v.t) || v.t.base === 'Node') throw new ErrorC(`\`${e.text}\` és ${nomTipus(v.t)}, i aquí cal un enter.${esPunter(v.t) && v.t.base === 'int' && v.t.ptr === 1 ? ` Volies \`*${e.text}\`?` : ''}`, true, 0, `invalid conversion from '${nomTipus(v.t)}' to 'int'`);
		return v.v as number;
	}

	private cert(e: Expr): boolean {
		const v = this.avalua(e);
		if (v.t.base === 'Node' && v.t.ptr === 0) throw new ErrorC('Un node no és cert ni fals.', true, 0, "could not convert from 'Node' to 'bool'");
		return esPunter(v.t) ? v.v !== null : v.v !== 0;
	}

	/** Comprova que un valor es pot guardar en un lloc de tipus t (com faria el compilador) */
	private converteix(v: Valor, t: Tipus, text: string): Dada {
		if (igualTipus(v.t, t)) return v.v;
		if (t.ptr > 0 && v.t.base === 'null') return null;
		const pista =
			t.ptr === v.t.ptr + 1 && t.base === v.t.base
				? ` Potser volies l’adreça: \`&${text}\`.`
				: t.ptr + 1 === v.t.ptr && t.base === v.t.base
					? ` Potser volies la dada apuntada: \`*${text}\`.`
					: t.ptr > 0 && v.t.ptr === 0 && v.t.base === 'int' && v.v === 0
						? ' Per dir «no apunta a cap dada», fes servir `nullptr`.'
						: '';
		throw new ErrorC(`\`${text}\` és ${nomTipus(v.t)} i aquí cal ${nomTipus(t)}.${pista}`, true, 0, `${v.t.base === 'int' && t.base === 'int' ? 'invalid conversion from' : 'cannot convert'} '${nomTipus(v.t)}' to '${nomTipus(t)}'`);
	}

	// ── Fuites i neteja ──

	/** Objectes vius de la memòria dinàmica on ja no arriba cap punter des de les variables */
	fuites(): Set<number> {
		const vist = new Set<number>();
		const pendents = this.objs.filter((o) => o.zona === 'pila' && o.viu).map((o) => o.id);
		while (pendents.length) {
			const id = pendents.pop()!;
			if (vist.has(id)) continue;
			vist.add(id);
			const o = this.obj(id);
			if (!o.viu) continue;
			for (const p of this.punters(o)) if (p && !vist.has(p.obj)) pendents.push(p.obj);
		}
		return new Set(this.objs.filter((o) => o.zona === 'heap' && o.viu && !vist.has(o.id)).map((o) => o.id));
	}

	/** Els punters que guarda un objecte (el seu valor, o el seg d’un node) */
	punters(o: Objecte): Punter[] {
		if (o.tipus.ptr > 0) return o.dada === undefined ? [] : [o.dada as Punter];
		if (o.tipus.base === 'Node') {
			const s = (o.dada as DadaNode | undefined)?.seg;
			return s === undefined ? [] : [s];
		}
		return [];
	}

	/** Els objectes morts només es dibuixen mentre algun punter viu hi apunta */
	private neteja() {
		const apuntats = new Set<number>();
		for (const o of this.objs) if (o.viu) for (const p of this.punters(o)) if (p) apuntats.add(p.obj);
		this.objs = this.objs.filter((o) => o.viu || apuntats.has(o.id));
	}

	private entraAmbit() {
		this.ambits.push(new Map());
	}

	private surtAmbit() {
		const a = this.ambits.pop()!;
		for (const id of a.values()) {
			const o = this.objs.find((x) => x.id === id);
			if (o) o.viu = false;
		}
		this.neteja();
	}

	// ── Instruccions ──

	private tanca(linia: number, text: string): Pas {
		const fuites = this.fuites();
		const noves = [...fuites].filter((id) => !this.fuitesAbans.has(id));
		this.fuitesAbans = fuites;
		if (noves.length) {
			const qui = noves.map((id) => this.descriu({ obj: id }));
			text += ` Ningú no apunta ${qui.length > 1 ? 'a ' + qui.join(', ') : 'a ' + qui[0]}: és una **fuita de memòria** (ja no se’n podrà fer delete).`;
		}
		const pas: Pas = { linia, text: contrau(text), tocats: [...this.tocats] };
		this.tocats = new Set();
		this.creats = [];
		this.neteja();
		return pas;
	}

	private textNew() {
		if (!this.creats.length) return '';
		return this.creats.map((id) => `\`new\` crea ${this.descriuNou(this.obj(id))} a la memòria dinàmica.`).join(' ') + ' ';
	}

	/** «apunta a …» o «val nullptr», amb els àlies */
	private textDesti(p: Punter, excepte?: number) {
		if (p === null) return `apunta a \`nullptr\`.`;
		const altres = this.quiApunta(p, excepte);
		const dest = this.objs.find((o) => o.id === p.obj);
		let t = `apunta a ${this.descriu(p)}.`;
		if (dest && !dest.viu) t += ' Compte: aquesta dada ja s’ha alliberat, és un **punter penjant**.';
		if (altres.length) t += ` ${altres.join(' i ')} també hi ${altres.length > 1 ? 'apunten' : 'apunta'}: són **àlies**.`;
		return t;
	}

	*executa(prog: Stmt[]): Generator<Pas, void, void> {
		for (const s of prog) yield* this.stmt(s);
	}

	private *stmt(s: Stmt): Generator<Pas, void, void> {
		try {
			switch (s.k) {
				case 'buit':
					return;
				case 'bloc':
					this.entraAmbit();
					try {
						for (const x of s.cos) yield* this.stmt(x);
					} finally {
						this.surtAmbit();
					}
					return;
				case 'decl': {
					const frases: string[] = [];
					for (const d of s.decls) {
						const t: Tipus = { base: s.base, ptr: d.ptr };
						if (this.ambits[this.ambits.length - 1].has(d.nom)) throw new ErrorC(`\`${d.nom}\` ja està declarada. Per canviar-la, no repeteixis el tipus: \`${d.nom} = …;\``, true, 0, `redeclaration of '${nomTipus(t)} ${d.nom}'`);
						let dada: Dada;
						if (d.init === null) dada = t.base === 'Node' && t.ptr === 0 ? { valor: undefined, seg: undefined } : undefined;
						else if (t.base === 'Node' && t.ptr === 0 && d.llista) {
							const [a, b] = d.init;
							dada = { valor: a ? this.enter(a) : 0, seg: b ? (this.converteix(this.avalua(b), { base: 'Node', ptr: 1 }, b.text) as Punter) : null };
						} else if (d.llista && d.init.length === 0) dada = t.ptr ? null : 0;
						else if (d.llista && d.init.length > 1) throw new ErrorC(`Un ${nomTipus(t)} es crea amb un sol valor.`, true, 0, `scalar object '${d.nom}' requires one element in initializer`);
						else dada = this.converteix(this.avalua(d.init[0]), t, d.init[0].text);
						const o = this.nouObjecte(t, 'pila', dada, d.nom);
						this.ambits[this.ambits.length - 1].set(d.nom, o.id);
						const nom = `\`${d.nom}\``;
						if (t.ptr > 0) {
							frases.push(dada === undefined ? `${nom} és un punter nou (\`${nomTipus(t)}\`) sense inicialitzar: no se sap on apunta.` : `${nom} és un punter nou (\`${nomTipus(t)}\`) i ${this.textDesti(dada as Punter, o.id)}`);
						} else if (t.base === 'Node') frases.push(`${nom} és un node nou, a la pila.`);
						else frases.push(dada === undefined ? `${nom} és una variable nova, sense valor encara.` : `${nom} és una variable nova i val ${dada}.`);
					}
					yield this.tanca(s.linia, this.textNew() + frases.join(' '));
					return;
				}
				case 'assig': {
					const { l, t } = this.lloc(s.lhs);
					const nom = `\`${s.lhs.text}\``;
					const descr = s.lhs.k === 'var' ? '' : ` (${this.descriu(l)})`;
					if (s.op !== '=') {
						if (t.ptr > 0 || t.base === 'Node') throw new ErrorC(`\`${s.op}\` és per a enters: aquí no fem aritmètica de punters.`, true, 0, '(aquesta eina no ho sap executar)');
						const a = this.llegeixLloc(l, t, s.lhs.text) as number;
						const b = this.enter(s.rhs);
						const v = s.op === '+=' ? a + b : s.op === '-=' ? a - b : a * b;
						this.escriuLloc(l, v);
						yield this.tanca(s.linia, `${nom}${descr} ara val ${v}.`);
						return;
					}
					const v = this.avalua(s.rhs);
					const dada = this.converteix(v, t, s.rhs.text);
					const desti = this.obj(l.obj);
					if (!desti.viu) throw new ErrorC(`${nom} és memòria alliberada: escriure-hi és comportament indefinit.`, false, 0, '(comportament indefinit: pot sortir qualsevol cosa, o res)');
					this.escriuLloc(l, dada);
					const nou = this.textNew();
					if (t.ptr > 0) yield this.tanca(s.linia, `${nou}${nom}${descr} ${s.lhs.k === 'var' ? 'ara ' : ''}${this.textDesti(dada as Punter, s.lhs.k === 'var' ? l.obj : undefined)}`);
					else if (t.base === 'Node') yield this.tanca(s.linia, `Es copia el node sencer (\`valor\` i \`seg\`) a ${nom}${descr}.`);
					else {
						const via = arrel(s.lhs);
						const altres = s.lhs.k === 'var' ? [] : this.quiApunta(l).filter((n) => n !== `\`${via}\``);
						yield this.tanca(s.linia, `${nom}${descr} ara val ${dada}.${altres.length ? ` Ho veu tothom qui hi apunta (${altres.join(', ')}).` : ''}`);
					}
					return;
				}
				case 'inc': {
					const { l, t } = this.lloc(s.e);
					if (t.ptr > 0 || t.base === 'Node') throw new ErrorC(`\`${s.op}\` és per a enters: aquí no fem aritmètica de punters. Per avançar en una cadena, \`p = p->seg\`.`, true, 0, '(aquesta eina no ho sap executar)');
					const v = (this.llegeixLloc(l, t, s.e.text) as number) + (s.op === '++' ? 1 : -1);
					this.escriuLloc(l, v);
					yield this.tanca(s.linia, `\`${s.e.text}\` ara val ${v}.`);
					return;
				}
				case 'delete': {
					const v = this.avalua(s.e);
					if (v.t.ptr === 0) throw new ErrorC(`\`delete\` va amb un punter, i \`${s.e.text}\` és ${nomTipus(v.t)}.`, true, 0, `type '${nomTipus(v.t)}' argument given to 'delete', expected pointer`);
					const p = v.v as Punter | undefined;
					if (p === undefined) throw new ErrorC(`\`${s.e.text}\` no està inicialitzat: fer-ne delete és comportament indefinit.`, false, 0, 'free(): invalid pointer\nAborted (core dumped)');
					if (p === null) {
						yield this.tanca(s.linia, `\`delete\` d’un \`nullptr\` no fa res (és vàlid).`);
						return;
					}
					const o = this.objs.find((x) => x.id === p.obj);
					if (!o || !o.viu) throw new ErrorC(`${o ? this.descriu(p) : 'Aquesta dada'} ja s’havia alliberat: és un **doble delete** (comportament indefinit; normalment el programa peta).`, false, 0, 'free(): double free detected in tcache 2\nAborted (core dumped)');
					if (o.zona === 'pila') throw new ErrorC(`${this.descriu(p)} és una variable normal (a la pila), no ve d’un \`new\`: no se’n pot fer delete.`, false, 0, 'free(): invalid pointer\nAborted (core dumped)');
					if (p.camp) throw new ErrorC('Només es pot fer delete d’un objecte sencer creat amb new, no d’un camp.', false, 0, 'free(): invalid pointer\nAborted (core dumped)');
					const desc = this.descriu(p);
					o.viu = false;
					this.tocats.add(o.id);
					const penjants = this.quiApunta(p);
					let t = `\`delete ${s.e.text}\` allibera ${desc}.`;
					if (penjants.length) t += ` ${penjants.join(' i ')} encara ${penjants.length > 1 ? 'guarden' : 'guarda'} l’adreça: ${penjants.length > 1 ? 'són punters penjants' : 'és un **punter penjant**'} (${penjants.length > 1 ? 'posa’ls' : 'posa’l'} a \`nullptr\`).`;
					yield this.tanca(s.linia, t);
					return;
				}
				case 'cout': {
					let txt = '';
					for (const x of s.parts) {
						if (typeof x === 'string') txt += x;
						else {
							const v = this.avalua(x);
							if (v.t.ptr > 0 || v.t.base === 'null') {
								const p = v.v as Punter | undefined;
								if (p === undefined) throw new ErrorC(`\`${x.text}\` no està inicialitzat.`, false, 0, '(comportament indefinit: pot sortir qualsevol cosa, o res)');
								txt += p === null ? '0' : `0x${(0x1000 + p.obj * 16 + (p.camp === 'seg' ? 8 : 0)).toString(16)}`;
							} else if (v.t.base === 'Node') throw new ErrorC('Un node sencer no es pot escriure amb cout: escriu-ne els camps.', true, 0, "no match for 'operator<<' (operand types are 'std::ostream' and 'Node')");
							else txt += String(v.v);
						}
					}
					this.sortida += txt;
					const vist = txt.replace(/\n/g, ' ').trim();
					yield this.tanca(s.linia, vist ? `Escriu \`${vist}\`.` : 'Escriu un salt de línia.');
					return;
				}
				case 'expr': {
					this.avalua(s.e);
					yield this.tanca(s.linia, this.creats.length ? `${this.textNew()}Però l’adreça no es guarda enlloc.` : `\`${s.e.text}\` es calcula, però no es guarda enlloc: no canvia res.`);
					return;
				}
				case 'if': {
					const c = this.cert(s.cond);
					yield this.tanca(s.linia, `\`${s.cond.text}\` és ${c ? '**cert**' : '**fals**'}: ${c ? 'entra a l’if' : s.sino ? 'va a l’else' : 'se’l salta'}.`);
					if (c) yield* this.ambBloc(s.si);
					else if (s.sino) yield* this.ambBloc(s.sino);
					return;
				}
				case 'while': {
					for (;;) {
						const c = this.cert(s.cond);
						yield this.tanca(s.linia, `\`${s.cond.text}\` és ${c ? '**cert**: executa el cos del bucle' : '**fals**: surt del bucle'}.`);
						if (!c) return;
						yield* this.ambBloc(s.cos);
					}
				}
				case 'for': {
					this.entraAmbit();
					try {
						if (s.init) yield* this.stmt(s.init);
						for (;;) {
							if (s.cond) {
								const c = this.cert(s.cond);
								yield this.tanca(s.linia, `\`${s.cond.text}\` és ${c ? '**cert**: executa el cos del bucle' : '**fals**: surt del bucle'}.`);
								if (!c) return;
							}
							yield* this.ambBloc(s.cos);
							if (s.pas) yield* this.stmt(s.pas);
						}
					} finally {
						this.surtAmbit();
					}
				}
			}
		} catch (e) {
			if (e instanceof ErrorC && !e.linia) e.linia = s.linia;
			throw e;
		}
	}

	/** El cos d’un if o d’un bucle té el seu àmbit, encara que no porti claus */
	private *ambBloc(s: Stmt): Generator<Pas, void, void> {
		if (s.k === 'bloc') yield* this.stmt(s);
		else {
			this.entraAmbit();
			try {
				yield* this.stmt(s);
			} finally {
				this.surtAmbit();
			}
		}
	}
}

// ── Una execució sencera, fins a un pas ─────────────────────────────────────

export interface Estat {
	maquina: Maquina;
	/** Passos fets (el darrer és l’actual) */
	passos: Pas[];
	error: ErrorC | null;
	acabat: boolean;
}

export const MAX_PASSOS = 5000;

/** Executa el programa fins al pas n (0 = res encara). */
export function executaFins(prog: Stmt[], n: number): Estat {
	const maquina = new Maquina();
	const gen = maquina.executa(prog);
	const passos: Pas[] = [];
	let error: ErrorC | null = null;
	let acabat = false;
	try {
		while (passos.length < n) {
			const r = gen.next();
			if (r.done) {
				acabat = true;
				break;
			}
			passos.push(r.value);
		}
	} catch (e) {
		if (e instanceof ErrorC) error = e;
		else throw e;
	}
	return { maquina, passos, error, acabat };
}

/** Quants passos té el programa sencer (fins a MAX_PASSOS), o on falla */
export function comptaPassos(prog: Stmt[]): { passos: number; error: ErrorC | null; infinit: boolean } {
	const gen = new Maquina().executa(prog);
	let n = 0;
	try {
		while (n <= MAX_PASSOS) {
			if (gen.next().done) return { passos: n, error: null, infinit: false };
			n++;
		}
		return { passos: n, error: null, infinit: true };
	} catch (e) {
		if (e instanceof ErrorC) return { passos: n, error: e, infinit: false };
		throw e;
	}
}

// ── Dibuix (SVG) ─────────────────────────────────────────────────────────────


/** Descripció en text del dibuix, per als lectors de pantalla */
export function descripcio(m: Maquina): string {
	const fuites = m.fuites();
	const parts = m.objs.map((o) => {
		const qui = o.nom ? o.nom : m.descriu({ obj: o.id });
		if (!o.viu) return `${qui}: ja no existeix`;
		const ps = m.punters(o);
		let t = qui;
		if (o.tipus.ptr > 0) t += ps.length ? (ps[0] ? ` apunta a ${m.descriu(ps[0])}` : ' és nullptr') : ' sense inicialitzar';
		else if (o.tipus.base === 'Node') t += `, valor ${(o.dada as DadaNode).valor ?? '?'}, seg ${ps.length ? (ps[0] ? `apunta a ${m.descriu(ps[0])}` : 'nullptr') : '?'}`;
		else t += ` val ${o.dada ?? '?'}`;
		if (fuites.has(o.id)) t += ' (fuita)';
		return t;
	});
	return contrau(parts.length ? `Memòria: ${parts.join('; ')}.` : 'Memòria buida: encara no hi ha cap variable.');
}

// ── Dibuix com el dels apunts ────────────────────────────────────────────────
// El mateix dibuix que <DibuixMemoria> (src/components/mdx/DibuixMemoria.astro), amb les mateixes mides i classes f-*
// (les pinta <Figura>): a l'esquerra, els punters (o la pila de crides); a la dreta, les dades (o la memòria dinàmica).
// Sense new, com al 7.1: «punter» i «dada», i les variables normals surten a la dreta com a «x = 5».
// Amb new, com al 7.2: «pila de crides» i «memòria dinàmica».
// Una variable a la qual apunta algun punter va sempre a la dreta (amb el nom), perquè la fletxa hi pugui arribar.

const ampladaText = (t: string, mida = 15) => [...t].length * mida * 0.6;
const ampladaCaixa = (textos: string[], minim = 40, marge = 18) => Math.max(minim, ...textos.map((t) => ampladaText(t) + marge));
const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

interface VarD {
	nom: string;
	valor?: string;
	a?: number | null; // id de la casella; null: nullptr
}
interface CasD {
	id: number;
	nom?: string;
	valor?: string;
	a?: number | null; // un punter dins de la casella (seg d'un node, o la casella és un punter)
	teA: boolean;
	alliberada: boolean;
	fuita: boolean;
}

export function dibuixaApunts(m: Maquina, tocats: number[], uid: string, ambNew: boolean): { svg: string; amplada: number; alcada: number } {
	const vius = m.objs.filter((o) => o.viu || o.zona === 'heap');
	const apuntats = new Set<number>();
	const destiDe = (p: Punter | undefined) => (p ? p.obj : p);
	for (const o of vius) {
		if (!o.viu) continue;
		if (o.tipus.ptr > 0 && o.dada) apuntats.add((o.dada as Lloc).obj);
		if (o.tipus.base === 'Node' && o.tipus.ptr === 0) {
			const s = (o.dada as DadaNode | undefined)?.seg;
			if (s) apuntats.add(s.obj);
		}
	}
	const fuites = m.fuites();
	const aDreta = (o: Objecte) => o.zona === 'heap' || apuntats.has(o.id) || (!ambNew && o.tipus.ptr === 0);
	const valorDe = (o: Objecte): string => {
		if (!o.viu) return '?';
		if (o.tipus.base === 'Node' && o.tipus.ptr === 0) {
			const v = (o.dada as DadaNode | undefined)?.valor;
			return v === undefined ? '?' : String(v);
		}
		return o.dada === undefined ? '?' : String(o.dada);
	};
	const variables: VarD[] = vius
		.filter((o) => o.zona === 'pila' && !aDreta(o))
		.sort((a, b) => a.lloc - b.lloc)
		.map((o) => (o.tipus.ptr > 0 && o.dada !== undefined ? { nom: o.nom!, a: destiDe(o.dada as Punter) } : { nom: o.nom!, valor: valorDe(o) }));
	const heap: CasD[] = vius
		.filter(aDreta)
		.map((o) => {
			const node = o.tipus.base === 'Node' && o.tipus.ptr === 0;
			const ptr = o.tipus.ptr > 0;
			const nomEnCaixa = o.zona === 'pila' && !ptr && !node;
			return {
				id: o.id,
				nom: o.zona === 'pila' && !nomEnCaixa ? o.nom : undefined,
				valor: ptr ? undefined : nomEnCaixa ? `${o.nom} = ${valorDe(o)}` : valorDe(o),
				a: !o.viu ? undefined : node ? destiDe((o.dada as DadaNode | undefined)?.seg) : ptr ? destiDe(o.dada as Punter) : undefined,
				teA: node || ptr,
				alliberada: !o.viu,
				fuita: fuites.has(o.id),
			};
		});
	const titols = ambNew ? ['pila de crides', 'memòria dinàmica'] : ['punter', 'dada'];

	const H = 30;
	const FILA = 46;
	const DALT = 26;
	const esPunterV = (v: VarD) => v.valor === undefined;
	const WNOM = Math.max(16, ...variables.map((v) => ampladaText(v.nom, 13))) + 8;
	const WVAR = ampladaCaixa(variables.filter((v) => !esPunterV(v)).map((v) => v.valor!), 30);
	const xVar = WNOM + 4;
	const nomesPunter = (c: CasD) => c.teA && c.valor === undefined;
	const WV = ampladaCaixa(heap.filter((c) => !nomesPunter(c)).map((c) => c.valor!), 36);
	const WP = 20;
	const xHeap = variables.length ? xVar + Math.max(24, variables.some((v) => !esPunterV(v)) ? WVAR : 0) + 90 : 0;
	const xPunter = (c: CasD) => (nomesPunter(c) ? 0 : WV);
	const ampladaCasella = (c: CasD) => (nomesPunter(c) ? WP : WV + (c.teA ? WP : 0));
	const yFila = (i: number) => DALT + i * FILA;
	const yHeap = (i: number) => DALT + i * FILA;
	const migHeap = (i: number) => yHeap(i) + H / 2;
	const filaDe = (id: number | null | undefined) => heap.findIndex((c) => c.id === id);
	const maxHeapW = Math.max(WV, ...heap.map(ampladaCasella));
	const punterHeap = heap.filter((c) => c.teA && filaDe(c.a) >= 0);
	const etiquetaDe = (c: CasD) => (c.alliberada ? 'alliberada' : c.fuita ? 'fuita' : (c.nom ?? ''));
	const WETIQ = Math.max(0, ...heap.map((c) => (etiquetaDe(c) ? ampladaText(etiquetaDe(c), 13) + 8 : 0)));
	// Un punter nullptr apunta a un quadrat amb una ratlla (com CaixaNul.astro), a la dreta de la seva casella
	const NW = 18;
	const NH = 18;
	const XNUL = NW + 14;
	const caixaNul = (x: number, ym: number) =>
		`<g data-nul><rect class="f-caixa" x="${x}" y="${ym - NH / 2}" width="${NW}" height="${NH}"/><line class="f-linia" x1="${x + 3}" y1="${ym + NH / 2 - 3}" x2="${x + NW - 3}" y2="${ym - NH / 2 + 3}"/></g>`;
	const ambNulVar = variables.some((v) => esPunterV(v) && v.a === null);
	const ambNulHeap = heap.some((c) => c.teA && c.a === null);
	const amplada = !variables.length && !heap.length
		? ampladaText('encara no hi ha cap variable', 13) + 4
		: !heap.length
		? Math.max(xVar + Math.max(24, variables.some((v) => !esPunterV(v)) ? WVAR : 0) + 8 + (ambNulVar ? XNUL : 0), ampladaText(titols[0], 13) + 4)
		: Math.max(xHeap + maxHeapW + (ambNulHeap ? XNUL : 0) + 16 + punterHeap.length * 10 + WETIQ, xHeap + ampladaText(titols[1], 13) + 4);
	const alcada = Math.max(DALT + Math.max(1, variables.length, heap.length) * FILA - 8, DALT + H);

	let s = `<defs>
		<marker id="${uid}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="f-punta" d="M0,0 L10,5 L0,10 z"/></marker>
		<marker id="${uid}-corall" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="f-punta-corall" d="M0,0 L10,5 L0,10 z"/></marker>
	</defs>`;
	if (variables.length) s += `<text class="f-etiqueta f-inici" x="0" y="8">${titols[0]}</text>`;
	if (heap.length) s += `<text class="f-etiqueta f-inici" x="${xHeap}" y="8">${titols[1]}</text>`;
	if (!variables.length && !heap.length) s += `<text class="f-etiqueta f-inici" x="0" y="${DALT + H / 2}">encara no hi ha cap variable</text>`;

	variables.forEach((v, i) => {
		const y = yFila(i);
		const w = esPunterV(v) ? 24 : WVAR;
		const desti = filaDe(v.a);
		s += `<text class="f-etiqueta-forta f-final" x="${xVar - 6}" y="${y + H / 2}">${esc(v.nom)}</text>`;
		s += `<rect class="f-caixa" x="${xVar}" y="${y}" width="${w}" height="${H}"/>`;
		if (!esPunterV(v)) s += `<text class="f-text" x="${xVar + w / 2}" y="${y + H / 2}">${esc(v.valor!)}</text>`;
		else if (v.a === null) {
			s += `<circle class="f-punt" cx="${xVar + w / 2}" cy="${y + H / 2}" r="2.5"/>`;
			s += `<line class="f-linia" x1="${xVar + w / 2}" y1="${y + H / 2}" x2="${xVar + w + 13}" y2="${y + H / 2}" marker-end="url(#${uid})"/>`;
			s += caixaNul(xVar + w + 14, y + H / 2);
		}
		else if (desti >= 0) {
			const penja = heap[desti].alliberada;
			s += `<circle class="f-punt" cx="${xVar + w / 2}" cy="${y + H / 2}" r="2.5"/>`;
			s += `<line class="${penja ? 'f-linia-corall' : 'f-linia'}" x1="${xVar + w / 2}" y1="${y + H / 2}" x2="${xHeap - 2}" y2="${migHeap(desti)}" marker-end="url(#${uid}${penja ? '-corall' : ''})"/>`;
		}
	});

	heap.forEach((c, i) => {
		const y = yHeap(i);
		const w = ampladaCasella(c);
		const perduda = c.alliberada || c.fuita;
		const r = tocats.includes(c.id) && !perduda;
		const k = punterHeap.indexOf(c);
		const desti = filaDe(c.a);
		const xRuta = xHeap + maxHeapW + (ambNulHeap ? XNUL : 0) + 12 + k * 10;
		s += `<rect class="${perduda ? 'f-fuita' : r ? 'f-ressalt' : 'f-caixa'}" x="${xHeap}" y="${y}" width="${w}" height="${H}"/>`;
		if (!nomesPunter(c)) s += `<text class="${r ? 'f-text-ressalt' : 'f-text'}" x="${xHeap + WV / 2}" y="${y + H / 2}">${esc(c.valor!)}</text>`;
		if (c.teA && !nomesPunter(c)) s += `<line class="f-linia" x1="${xHeap + WV}" y1="${y}" x2="${xHeap + WV}" y2="${y + H}"/>`;
		if (c.teA && c.a === null) {
			s += `<circle class="f-punt" cx="${xHeap + xPunter(c) + WP / 2}" cy="${y + H / 2}" r="2.5"/>`;
			s += `<line class="f-linia" x1="${xHeap + xPunter(c) + WP / 2}" y1="${y + H / 2}" x2="${xHeap + maxHeapW + 13}" y2="${y + H / 2}" marker-end="url(#${uid})"/>`;
			s += caixaNul(xHeap + maxHeapW + 14, y + H / 2);
		}
		if (c.teA && c.a === undefined && !c.alliberada) s += `<text class="${r ? 'f-text-ressalt' : 'f-text'}" x="${xHeap + xPunter(c) + WP / 2}" y="${y + H / 2}">?</text>`;
		if (c.teA && desti >= 0) {
			const penja = heap[desti].alliberada;
			s += `<circle class="f-punt" cx="${xHeap + xPunter(c) + WP / 2}" cy="${y + H / 2}" r="2.5"/>`;
			s += `<path class="${penja ? 'f-linia-corall' : 'f-linia'}" d="M${xHeap + xPunter(c) + WP / 2},${y + H / 2} H${xRuta} V${yHeap(desti) + H / 2 - 6} H${xHeap + ampladaCasella(heap[desti]) + 1}" marker-end="url(#${uid}${penja ? '-corall' : ''})"/>`;
		}
		const et = etiquetaDe(c);
		if (et) s += `<text class="${perduda ? 'f-etiqueta f-inici' : 'f-etiqueta-forta f-inici'}" x="${xHeap + maxHeapW + (ambNulHeap ? XNUL : 0) + 14 + punterHeap.length * 10}" y="${y + H / 2}">${esc(et)}</text>`;
	});
	return { svg: s, amplada, alcada };
}
