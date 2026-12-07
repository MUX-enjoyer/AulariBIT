// Com es corregeix cada mecànica dels exercicis interactius. Només lògica, sense res de la pàgina:
// el navegador (jugador.ts) hi passa el que ha fet l'estudiant i en rep si és correcte i quines
// explicacions s'han d'ensenyar. No sap res de cap assignatura: només de peces, llocs i opcions.

// ---- Tria ----------------------------------------------------------------------

export interface ResultatTria {
	correcte: boolean;
	/** Les opcions (per posició) que expliquen l'error: les triades que no són bones i, si se'n poden triar diverses, les bones que no has triat */
	errades: number[];
}

/**
 * - bones: si cada opció és bona.
 * - triades: les posicions que has triat.
 * - diverses: si se'n pot triar més d'una (si no, només compta la primera).
 */
export function corregeixTria(bones: boolean[], triades: number[], diverses: boolean): ResultatTria {
	const tria = diverses ? [...new Set(triades)] : triades.slice(0, 1);
	const mal = tria.filter((i) => !bones[i]);
	const falten = diverses ? bones.flatMap((b, i) => (b && !tria.includes(i) ? [i] : [])) : [];
	const errades = [...mal, ...falten].sort((a, b) => a - b);
	return { correcte: tria.length > 0 && errades.length === 0, errades };
}

// ---- Escriu (un número) ----------------------------------------------------------------

/** «3», «3,5», «-2», « 1.000 »… → número; si no ho és, null. Accepta la coma i el punt decimal. */
export function llegeixNumero(text: string): number | null {
	const t = text.trim().replace(/\s/g, '').replace(/^\+/, '');
	if (!/^-?(\d+([.,]\d*)?|[.,]\d+)$/.test(t)) return null;
	const n = Number(t.replace(',', '.'));
	return Number.isFinite(n) ? n : null;
}

export type ResultatEscriu =
	| { tipus: 'buit' }
	| { tipus: 'no-numero' }
	| { tipus: 'bona'; valor: number }
	/** explicacio: la posició de l'explicació d'aquest valor, o -1 si no n'hi ha cap de concreta */
	| { tipus: 'errada'; valor: number; explicacio: number };

/**
 * - resposta: el número bo; marge: quant se'n pot allunyar (0, exacte).
 * - explicats: els valors que tenen una explicació pròpia (en l'ordre de les explicacions; null = la de qualsevol altre valor).
 */
export function corregeixEscriu(text: string, resposta: number, marge: number, explicats: (number | null)[]): ResultatEscriu {
	if (!text.trim()) return { tipus: 'buit' };
	const valor = llegeixNumero(text);
	if (valor === null) return { tipus: 'no-numero' };
	const prop = (a: number, b: number) => Math.abs(a - b) <= marge + 1e-9;
	if (prop(valor, resposta)) return { tipus: 'bona', valor };
	let explicacio = explicats.findIndex((v) => v !== null && prop(valor, v));
	if (explicacio < 0) explicacio = explicats.findIndex((v) => v === null);
	return { tipus: 'errada', valor, explicacio };
}

// ---- Omple els forats, Relaciona i Classifica: peces que van a llocs ------------------------

export interface Peca {
	/** El que es compara: dues peces amb el mateix text són intercanviables */
	text: string;
	/** On va (el número del forat o el nom del grup); null si és de trampa (no va enlloc) */
	va: string | null;
}

export interface ResultatLlocs {
	/** Encara hi ha forats buits (o peces per col·locar, a Classifica): no es corregeix */
	incomplet: boolean;
	correcte: boolean;
	/** Les peces mal posades i on les has posat (null: a la safata, quan havien d'anar a un lloc) */
	errades: { peca: number; lloc: string | null }[];
}

/**
 * - peces: totes les peces.
 * - posicio: on has posat cada peca (el lloc, o null si és a la safata).
 * - llocs: tots els llocs.
 * - mode: «forats» (Omple i Relaciona: cada lloc porta una sola peça, tots s'han d'omplir i les de
 *   trampa es queden a la safata) o «grups» (Classifica: cada peça va a un grup, i hi caben totes les que calgui).
 */
export function corregeixLlocs(peces: Peca[], posicio: (string | null)[], llocs: string[], mode: 'forats' | 'grups'): ResultatLlocs {
	const errades: ResultatLlocs['errades'] = [];
	if (mode === 'grups') {
		if (posicio.some((p, i) => p === null && peces[i].va !== null)) return { incomplet: true, correcte: false, errades };
		peces.forEach((p, i) => {
			if (posicio[i] !== p.va) errades.push({ peca: i, lloc: posicio[i] });
		});
		return { incomplet: false, correcte: errades.length === 0, errades };
	}
	if (llocs.some((l) => !posicio.includes(l))) return { incomplet: true, correcte: false, errades };
	// Cada lloc, quin text espera (el de la peça que hi va)
	const espera = new Map<string, string>();
	for (const p of peces) if (p.va !== null) espera.set(p.va, p.text);
	peces.forEach((p, i) => {
		const lloc = posicio[i];
		if (lloc !== null && espera.get(lloc) !== p.text) errades.push({ peca: i, lloc });
	});
	return { incomplet: false, correcte: errades.length === 0, errades };
}

// ---- Ordena -------------------------------------------------------------------

export interface ResultatOrdre {
	correcte: boolean;
	/** Les peces fora de lloc: «abans» si l'has posada massa amunt, «despres» si massa avall */
	desplacades: { peca: number; sentit: 'abans' | 'despres' }[];
}

/** La subseqüència creixent més llarga (les posicions de `v` que la formen) */
function creixentMesLlarga(v: number[]): Set<number> {
	const n = v.length;
	const llarg = new Array<number>(n).fill(1);
	const ant = new Array<number>(n).fill(-1);
	for (let i = 0; i < n; i++)
		for (let j = 0; j < i; j++)
			if (v[j] < v[i] && llarg[j] + 1 > llarg[i]) {
				llarg[i] = llarg[j] + 1;
				ant[i] = j;
			}
	let fi = 0;
	for (let i = 1; i < n; i++) if (llarg[i] > llarg[fi]) fi = i;
	const r = new Set<number>();
	for (let i = n ? fi : -1; i >= 0; i = ant[i]) r.add(i);
	return r;
}

/**
 * - textos: el text de cada peça, en l'ordre bo (la peça i va a la posició i).
 * - ordre: les peces tal com les has posat (ordre[k] = quina peça hi ha a la posició k).
 * És correcte si els textos queden en l'ordre bo (dues línies iguals es poden intercanviar). Les
 * desplaçades són les que no formen part de la tira més llarga que ja està en ordre.
 */
export function corregeixOrdre(textos: string[], ordre: number[]): ResultatOrdre {
	const correcte = ordre.length === textos.length && ordre.every((p, k) => textos[p] === textos[k]);
	if (correcte) return { correcte, desplacades: [] };
	const bones = creixentMesLlarga(ordre);
	const desplacades = ordre.flatMap((p, k) => {
		if (bones.has(k)) return [];
		// Massa amunt si davant seu hi ha alguna peça que hauria d'anar abans que ella
		const massaAmunt = ordre.slice(k + 1).some((q) => q < p);
		return [{ peca: p, sentit: massaAmunt ? ('abans' as const) : ('despres' as const) }];
	});
	return { correcte, desplacades };
}

// ---- Assenyala ----------------------------------------------------------------

/** «3», «3,5», «3-5» → [3], [3, 5], [3, 4, 5] */
export function llegeixLinies(s: string | undefined): number[] {
	return (s ?? '')
		.split(',')
		.map((t) => t.trim())
		.filter(Boolean)
		.flatMap((t) => {
			const [a, b] = t.split('-').map((x) => Number(x.trim()));
			if (!Number.isInteger(a)) return [];
			return Number.isInteger(b) && b >= a ? Array.from({ length: b - a + 1 }, (_, k) => a + k) : [a];
		});
}

// ---- Ordre de les peces a la pantalla -----------------------------------------------------

/** Un número que surt sempre igual d'un text (per barrejar igual cada cop que s'obre la pàgina) */
export function llavorDe(text: string): number {
	let h = 2166136261;
	for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
	return h >>> 0;
}

/**
 * Les posicions 0…n−1 barrejades, sempre igual per a la mateixa llavor. Amb dues peces o més, mai
 * no queden en l'ordre bo (si no, a Ordena ja estaria fet).
 */
export function barreja(n: number, llavor: number): number[] {
	const r = Array.from({ length: n }, (_, i) => i);
	let s = llavor || 1;
	const aleatori = () => {
		s ^= s << 13;
		s ^= s >>> 17;
		s ^= s << 5;
		return (s >>> 0) / 4294967296;
	};
	for (let i = n - 1; i > 0; i--) {
		const j = Math.floor(aleatori() * (i + 1));
		[r[i], r[j]] = [r[j], r[i]];
	}
	if (n > 1 && r.every((v, i) => v === i)) r.push(r.shift()!);
	return r;
}
