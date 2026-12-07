// Expressions booleanes: analitzador, avaluació i simplificació (Quine-McCluskey).
// Ho fa servir components/interactius/Boolea.astro i ho proven proves/algorismes.test.ts.

export type Node =
	| { t: 'var'; n: string }
	| { t: 'const'; v: boolean }
	| { t: 'not'; a: Node }
	| { t: 'and' | 'or' | 'xor'; a: Node; b: Node };

/** Analitzador descendent: or > xor > and > not > àtom */
export function analitza(text: string): Node {
	const s = text.replace(/\s+/g, '');
	let i = 0;
	const mira = () => s[i];
	const or = (): Node => {
		let n = xor();
		while (mira() === '+' || mira() === '|') {
			i++;
			n = { t: 'or', a: n, b: xor() };
		}
		return n;
	};
	const xor = (): Node => {
		let n = and();
		while (mira() === '^') {
			i++;
			n = { t: 'xor', a: n, b: and() };
		}
		return n;
	};
	const and = (): Node => {
		let n = not();
		for (;;) {
			if (mira() === '·' || mira() === '*' || mira() === '&') {
				i++;
				n = { t: 'and', a: n, b: not() };
			} else if (mira() !== undefined && /[a-z01(!]/.test(mira())) {
				n = { t: 'and', a: n, b: not() }; // juxtaposició: ab = a·b
			} else return n;
		}
	};
	const not = (): Node => {
		if (mira() === '!') {
			i++;
			return { t: 'not', a: not() };
		}
		let n = atom();
		while (mira() === "'") {
			i++;
			n = { t: 'not', a: n };
		}
		return n;
	};
	const atom = (): Node => {
		const c = mira();
		if (c === '(') {
			i++;
			const n = or();
			if (mira() !== ')') throw new Error('Falta tancar un parèntesi.');
			i++;
			return n;
		}
		if (c === '0' || c === '1') return i++, { t: 'const', v: c === '1' };
		if (c !== undefined && /[a-z]/.test(c)) return i++, { t: 'var', n: c };
		throw new Error(c === undefined ? 'L’expressió s’acaba de cop.' : `No entenc «${c}» (posició ${i + 1}).`);
	};
	if (!s) throw new Error('Escriu una expressió.');
	const n = or();
	if (i < s.length) throw new Error(`No entenc «${s[i]}» (posició ${i + 1}).`);
	return n;
}

export function avalua(n: Node, v: Record<string, boolean>): boolean {
	switch (n.t) {
		case 'var':
			return v[n.n];
		case 'const':
			return n.v;
		case 'not':
			return !avalua(n.a, v);
		case 'and':
			return avalua(n.a, v) && avalua(n.b, v);
		case 'or':
			return avalua(n.a, v) || avalua(n.b, v);
		case 'xor':
			return avalua(n.a, v) !== avalua(n.b, v);
	}
}

export function variables(n: Node, c = new Set<string>()): Set<string> {
	if (n.t === 'var') c.add(n.n);
	else if (n.t === 'not') variables(n.a, c);
	else if (n.t !== 'const') (variables(n.a, c), variables(n.b, c));
	return c;
}

/** Quine-McCluskey: implicants primers i una cobertura (essencials + golafre) */
export function simplifica(minterms: number[], nv: number): string[] {
	if (minterms.length === 0) return ['0'];
	if (minterms.length === 2 ** nv) return ['1'];
	type Imp = { bits: string; cobreix: number[] };
	let grup: Imp[] = minterms.map((m) => ({ bits: m.toString(2).padStart(nv, '0'), cobreix: [m] }));
	const primers: Imp[] = [];
	while (grup.length) {
		const usats = new Set<number>();
		const seguent = new Map<string, Imp>();
		for (let x = 0; x < grup.length; x++)
			for (let y = x + 1; y < grup.length; y++) {
				const a = grup[x].bits;
				const b = grup[y].bits;
				let dif = -1;
				let n = 0;
				for (let k = 0; k < nv; k++) if (a[k] !== b[k]) ((dif = k), n++);
				if (n === 1 && a[dif] !== '-' && b[dif] !== '-') {
					const bits = a.slice(0, dif) + '-' + a.slice(dif + 1);
					seguent.set(bits, { bits, cobreix: [...new Set([...grup[x].cobreix, ...grup[y].cobreix])] });
					usats.add(x).add(y);
				}
			}
		grup.forEach((imp, k) => {
			if (!usats.has(k) && !primers.some((p) => p.bits === imp.bits)) primers.push(imp);
		});
		grup = [...seguent.values()];
	}
	const pendents = new Set(minterms);
	const tria: Imp[] = [];
	// Essencials: els únics que cobreixen algun minterm
	for (const m of minterms) {
		const qui = primers.filter((p) => p.cobreix.includes(m));
		if (qui.length === 1 && !tria.includes(qui[0])) tria.push(qui[0]);
	}
	tria.forEach((p) => p.cobreix.forEach((m) => pendents.delete(m)));
	while (pendents.size) {
		const millor = primers.reduce((a, p) => (p.cobreix.filter((m) => pendents.has(m)).length > a.cobreix.filter((m) => pendents.has(m)).length ? p : a));
		tria.push(millor);
		millor.cobreix.forEach((m) => pendents.delete(m));
	}
	return tria.map((p) => p.bits);
}
