// Diferències línia a línia entre el text que hi ha a main i el que proposa algú, per ensenyar-les
// a /admin. És un diff senzill fet aquí mateix: el tros igual del principi, el tros igual del final
// i, pel mig, la subseqüència comuna més llarga. Amb fitxers d'apunts n'hi ha prou i així no cal
// cap dependència nova.

export type TipusLinia = 'igual' | 'treta' | 'posada';

export interface Linia {
	tipus: TipusLinia;
	text: string;
	/** Número de línia al text d'abans (null si és una línia posada) */
	abans: number | null;
	/** Número de línia al text de després (null si és una línia treta) */
	despres: number | null;
}

/** Amb trossos més llargs que això, la subseqüència comuna surt massa cara: es marca el bloc sencer. */
const MAX_LCS = 1200;

/** El text en línies, sense comptar com a línia el salt final. Un text buit no té cap línia. */
export function linies(text: string): string[] {
	if (text === '') return [];
	const parts = text.replace(/\r\n/g, '\n').split('\n');
	if (parts.length > 1 && parts[parts.length - 1] === '') parts.pop();
	return parts;
}

export function diferencies(abans: string, despres: string): Linia[] {
	const a = linies(abans);
	const b = linies(despres);
	const sortida: Linia[] = [];

	// El principi igual
	let cap = 0;
	while (cap < a.length && cap < b.length && a[cap] === b[cap]) {
		sortida.push({ tipus: 'igual', text: a[cap], abans: cap + 1, despres: cap + 1 });
		cap++;
	}
	// El final igual (sense trepitjar el principi)
	let peu = 0;
	while (peu < a.length - cap && peu < b.length - cap && a[a.length - 1 - peu] === b[b.length - 1 - peu]) peu++;

	for (const linia of mig(a.slice(cap, a.length - peu), b.slice(cap, b.length - peu), cap)) sortida.push(linia);
	for (let i = a.length - peu; i < a.length; i++) {
		sortida.push({ tipus: 'igual', text: a[i], abans: i + 1, despres: i - a.length + b.length + 1 });
	}
	return sortida;
}

/** El tros del mig, que és el que de debò canvia. */
function mig(a: string[], b: string[], desp: number): Linia[] {
	const treta = (i: number): Linia => ({ tipus: 'treta', text: a[i], abans: desp + i + 1, despres: null });
	const posada = (i: number): Linia => ({ tipus: 'posada', text: b[i], abans: null, despres: desp + i + 1 });
	if (a.length === 0 && b.length === 0) return [];
	if (a.length === 0) return b.map((_, i) => posada(i));
	if (b.length === 0) return a.map((_, i) => treta(i));
	// Massa gros per comparar línia a línia: fora el bloc vell i dins el nou
	if (a.length > MAX_LCS || b.length > MAX_LCS) {
		return [...a.map((_, i) => treta(i)), ...b.map((_, i) => posada(i))];
	}

	// Subseqüència comuna més llarga: quantes línies iguals queden a partir de cada parella
	const n = a.length;
	const m = b.length;
	const ample = m + 1;
	const quantes = new Uint32Array((n + 1) * ample);
	for (let i = n - 1; i >= 0; i--) {
		for (let j = m - 1; j >= 0; j--) {
			quantes[i * ample + j] =
				a[i] === b[j]
					? quantes[(i + 1) * ample + j + 1] + 1
					: Math.max(quantes[(i + 1) * ample + j], quantes[i * ample + j + 1]);
		}
	}

	const sortida: Linia[] = [];
	let i = 0;
	let j = 0;
	while (i < n && j < m) {
		if (a[i] === b[j]) {
			sortida.push({ tipus: 'igual', text: a[i], abans: desp + i + 1, despres: desp + j + 1 });
			i++;
			j++;
		} else if (quantes[(i + 1) * ample + j] >= quantes[i * ample + j + 1]) {
			sortida.push(treta(i++));
		} else {
			sortida.push(posada(j++));
		}
	}
	while (i < n) sortida.push(treta(i++));
	while (j < m) sortida.push(posada(j++));
	return ordena(sortida);
}

/** Dins de cada grup de canvis, primer tot el que es treu i després tot el que es posa: es llegeix millor. */
function ordena(linies: Linia[]): Linia[] {
	const sortida: Linia[] = [];
	for (let i = 0; i < linies.length; ) {
		if (linies[i].tipus === 'igual') {
			sortida.push(linies[i++]);
			continue;
		}
		let fi = i;
		while (fi < linies.length && linies[fi].tipus !== 'igual') fi++;
		const grup = linies.slice(i, fi);
		sortida.push(...grup.filter((l) => l.tipus === 'treta'), ...grup.filter((l) => l.tipus === 'posada'));
		i = fi;
	}
	return sortida;
}

/** Quantes línies es treuen i quantes se'n posen. */
export function resumDiferencies(linies: Linia[]): { tretes: number; posades: number } {
	return {
		tretes: linies.filter((l) => l.tipus === 'treta').length,
		posades: linies.filter((l) => l.tipus === 'posada').length,
	};
}

/**
 * Els trossos que val la pena ensenyar: cada grup de canvis amb unes línies iguals al voltant.
 * El que queda entre trossos no es pinta (hi ha un salt). Sense canvis, cap tros.
 */
export function trossos<L extends Linia>(linies: L[], context = 3): L[][] {
	const canvia = linies.map((l) => l.tipus !== 'igual');
	const grups: L[][] = [];
	let actual: L[] | null = null;
	for (let i = 0; i < linies.length; i++) {
		const aprop = canvia.slice(Math.max(0, i - context), i + context + 1).includes(true);
		if (!aprop) {
			actual = null;
			continue;
		}
		if (!actual) {
			actual = [];
			grups.push(actual);
		}
		actual.push(linies[i]);
	}
	return grups;
}

// ---- Dins de cada línia: quines paraules han canviat ---------------------------------

/** Un tros d'una línia: igual que a l'altra versió, o canviat (es pinta marcat) */
export interface Tros {
	text: string;
	canviat: boolean;
}

/** Línia amb, si fa parella amb una altra (una treta i una posada), els trossos que han canviat */
export type LiniaAmbParaules = Linia & { trossos?: Tros[] };

/** Paraules, espais i signes, per separat: «a la pila,» → «a», « », «la», « », «pila», «,» */
const peces = (text: string) => text.match(/[\p{L}\p{N}_]+|\s+|[^\p{L}\p{N}_\s]/gu) ?? [];

/** Amb línies més llargues que això (en peces), no es busca el canvi de dins */
const MAX_PECES = 600;

/** Ajunta les peces seguides amb la mateixa marca */
function junta(llista: Tros[]): Tros[] {
	const sortida: Tros[] = [];
	for (const t of llista) {
		const darrer = sortida[sortida.length - 1];
		if (darrer && darrer.canviat === t.canviat) darrer.text += t.text;
		else sortida.push({ ...t });
	}
	return sortida;
}

/**
 * Què ha canviat d'una línia a l'altra, paraula per paraula. Si gairebé no s'assemblen, null: llavors
 * no té gràcia marcar-ne res (ja es veu que és una línia diferent).
 */
export function paraulesCanviades(abans: string, despres: string): { abans: Tros[]; despres: Tros[] } | null {
	const a = peces(abans);
	const b = peces(despres);
	if (a.length > MAX_PECES || b.length > MAX_PECES) return null;
	// Subseqüència comuna més llarga, per peces
	const lcs = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
	for (let i = a.length - 1; i >= 0; i--)
		for (let j = b.length - 1; j >= 0; j--) lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
	const comunes = lcs[0][0];
	// Comptant només les paraules (no els espais), si menys d'un terç és igual, no es marca
	const paraules = (l: string[]) => l.filter((p) => /\S/.test(p)).length;
	if (comunes === 0 || comunes * 3 < Math.max(paraules(a), paraules(b))) return null;
	const ta: Tros[] = [];
	const tb: Tros[] = [];
	let i = 0;
	let j = 0;
	while (i < a.length || j < b.length) {
		if (i < a.length && j < b.length && a[i] === b[j]) {
			ta.push({ text: a[i++], canviat: false });
			tb.push({ text: b[j++], canviat: false });
		} else if (j < b.length && (i >= a.length || lcs[i][j + 1] >= lcs[i + 1][j])) tb.push({ text: b[j++], canviat: true });
		else ta.push({ text: a[i++], canviat: true });
	}
	// Un espai sol entre dos trossos canviats també es marca: es llegeix com un sol canvi
	const tapa = (l: Tros[]) => l.map((t, k) => (!t.canviat && /^\s+$/.test(t.text) && l[k - 1]?.canviat && l[k + 1]?.canviat ? { ...t, canviat: true } : t));
	return { abans: junta(tapa(ta)), despres: junta(tapa(tb)) };
}

/**
 * A cada bloc de canvis (unes línies tretes seguides de les que les substitueixen), la primera
 * treta fa parella amb la primera posada, la segona amb la segona…, i se'n marquen les paraules.
 */
export function ambParaules(linies: Linia[]): LiniaAmbParaules[] {
	const sortida: LiniaAmbParaules[] = linies.map((l) => ({ ...l }));
	let i = 0;
	while (i < sortida.length) {
		if (sortida[i].tipus !== 'treta') {
			i++;
			continue;
		}
		let t = i;
		while (t < sortida.length && sortida[t].tipus === 'treta') t++;
		let p = t;
		while (p < sortida.length && sortida[p].tipus === 'posada') p++;
		const parelles = Math.min(t - i, p - t);
		for (let k = 0; k < parelles; k++) {
			const canvi = paraulesCanviades(sortida[i + k].text, sortida[t + k].text);
			if (!canvi) continue;
			sortida[i + k].trossos = canvi.abans;
			sortida[t + k].trossos = canvi.despres;
		}
		i = p;
	}
	return sortida;
}
