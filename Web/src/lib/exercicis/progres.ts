// Progrés dels exercicis interactius: com t'ha anat cada exercici d'una pràctica. Es desa al
// navegador i, si has entrat, també al compte (taula «exercicis»). Entre els dos, mana el més nou.
// Aquí no hi ha res que depengui del servidor (ho fa servir el navegador); la base de dades és a progres-bd.ts.

/**
 * - primera: l'has encertat a la primera
 * - despres: l'has encertat després de fallar
 * - solucio: has mirat la solució sense encertar-lo
 * - saltat: has passat al següent sense fer-lo
 * - vist: un exercici obert del qual has desplegat la solució
 */
export const ESTATS_EXERCICI = ['primera', 'despres', 'solucio', 'saltat', 'vist'] as const;
export type EstatExercici = (typeof ESTATS_EXERCICI)[number];

export const esEstat = (v: unknown): v is EstatExercici => typeof v === 'string' && (ESTATS_EXERCICI as readonly string[]).includes(v);

/** El que es desa de cada exercici: l'estat i quan */
export interface Resultat {
	e: EstatExercici;
	t: number;
}

/** Els resultats d'una pràctica, per posició de l'exercici (des de 0) */
export type Progres = Record<number, Resultat>;

/** Junta dos progressos (el del navegador i el del compte): de cada exercici, el més nou. */
export function fusiona(a: Progres, b: Progres): Progres {
	const r: Progres = { ...a };
	for (const [k, v] of Object.entries(b)) {
		const n = Number(k);
		if (!r[n] || v.t > r[n].t) r[n] = v;
	}
	return r;
}

/**
 * El resultat nou d'un exercici. «Saltat» no esborra mai un resultat que ja hi era (passar de llarg
 * un exercici que ja havies fet no el desfà); qualsevol altre, sí: l'últim intent mana.
 */
export function nouResultat(abans: Resultat | undefined, estat: EstatExercici, ara: number): Resultat | null {
	if (estat === 'saltat' && abans) return null;
	return { e: estat, t: ara };
}

/** Llegeix un progrés que ve de fora (localStorage o una petició) i en treu el que no és vàlid. */
export function llegeixProgres(v: unknown, maxim = 100): Progres {
	const r: Progres = {};
	if (!v || typeof v !== 'object') return r;
	for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
		const n = Number(k);
		const res = x as Partial<Resultat> | null;
		if (!Number.isInteger(n) || n < 0 || n >= maxim || !res || !esEstat(res.e) || typeof res.t !== 'number' || !Number.isFinite(res.t)) continue;
		r[n] = { e: res.e, t: res.t };
	}
	return r;
}
