// Opcions d'accessibilitat de /compte: la mida de la lletra, més espai al text i una lletra de lectura
// fàcil (Atkinson Hyperlegible). Com l'aparença, es desen al navegador (localStorage «accessibilitat»)
// i, si has entrat, al compte (columna usuaris.accessibilitat), perquè et segueixin d'un dispositiu a
// l'altre. Qui les aplica abans de pintar és l'script de Base.astro (window.aplicaAccessibilitat), amb
// html[data-mida], html[data-espai] i html[data-lectura]; els estils són a Base.astro.

export const MIDES = ['normal', 'gran', 'molt-gran'] as const;
export type Mida = (typeof MIDES)[number];

export interface Accessibilitat {
	mida: Mida;
	espai: boolean;
	lectura: boolean;
}

export const PER_DEFECTE: Accessibilitat = { mida: 'normal', espai: false, lectura: false };

export const NOM_MIDA: Record<Mida, string> = { normal: 'Normal', gran: 'Gran', 'molt-gran': 'Molt gran' };

/** Llegeix un valor desat (text JSON o objecte) i el deixa net; el que no s'entén, per defecte */
export function llegeixAccessibilitat(v: unknown): Accessibilitat {
	let o: unknown = v;
	if (typeof v === 'string') {
		try {
			o = JSON.parse(v);
		} catch {
			o = null;
		}
	}
	if (!o || typeof o !== 'object') return { ...PER_DEFECTE };
	const r = o as Record<string, unknown>;
	return {
		mida: (MIDES as readonly unknown[]).includes(r.mida) ? (r.mida as Mida) : 'normal',
		espai: r.espai === true,
		lectura: r.lectura === true,
	};
}

/** Les que hi ha posades ara a la pàgina */
export function accessibilitatActual(): Accessibilitat {
	const d = document.documentElement.dataset;
	return llegeixAccessibilitat({ mida: d.mida ?? 'normal', espai: 'espai' in d, lectura: 'lectura' in d });
}

/** Les posa a la pàgina i les desa al navegador (sense tocar el compte) */
export function posaAccessibilitat(a: Accessibilitat): void {
	window.aplicaAccessibilitat(a);
	try {
		localStorage.setItem('accessibilitat', JSON.stringify(a));
	} catch {}
}

/** Les desa al compte. Sense sessió el servidor respon 401, i no passa res: ja són al navegador. */
export async function desaAccessibilitatAlCompte(a: Accessibilitat): Promise<boolean> {
	try {
		const r = await fetch('/api/compte/perfil', {
			method: 'PUT',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ accessibilitat: a }),
		});
		return r.ok;
	} catch {
		return false;
	}
}
