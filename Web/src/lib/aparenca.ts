// Aparença de la web: automàtic, clar, fosc, confort o paper. La tria es desa al navegador
// (localStorage «aparenca») i, si has entrat, també al compte (columna usuaris.aparenca), perquè
// et segueixi d'un dispositiu a l'altre. Qui l'aplica abans de pintar és l'script de Base.astro
// (window.aplicaAparenca); els colors de cada aparença són a l'estil global de Base.astro.

export const APARENCES = ['auto', 'clar', 'fosc', 'confort', 'paper'] as const;
export type Aparenca = (typeof APARENCES)[number];

export const esAparenca = (v: unknown): v is Aparenca => typeof v === 'string' && (APARENCES as readonly string[]).includes(v);

/** Nom i explicació curta de cada aparença, per a /compte */
export const INFO_APARENCA: Record<Aparenca, { nom: string; descripcio: string }> = {
	auto: { nom: 'Automàtic', descripcio: 'Clar o fosc, com el teu sistema' },
	clar: { nom: 'Clar', descripcio: 'Crema i indi, el de sempre' },
	fosc: { nom: 'Fosc', descripcio: 'La nit de la marca' },
	confort: { nom: 'Confort', descripcio: 'Fosc més suau per llegir molta estona' },
	paper: { nom: 'Paper', descripcio: 'Clar més apagat, que no enlluerna' },
};

/** Clar o fosc de cada aparença: el que decideix les imatges i el codi ressaltat */
export const BASE_APARENCA: Record<Exclude<Aparenca, 'auto'>, 'clar' | 'fosc'> = {
	clar: 'clar',
	fosc: 'fosc',
	confort: 'fosc',
	paper: 'clar',
};

/** L'aparença que hi ha posada ara a la pàgina */
export function aparencaActual(): Aparenca {
	const a = document.documentElement.dataset.aparenca;
	return esAparenca(a) ? a : 'auto';
}

/** La posa a la pàgina i la desa al navegador (sense tocar el compte) */
export function posaAparenca(a: Aparenca): void {
	window.aplicaAparenca(a);
	try {
		localStorage.setItem('aparenca', a);
		// La clau antiga, de quan només hi havia clar i fosc
		localStorage.removeItem('mode');
	} catch {}
	document.dispatchEvent(new CustomEvent('aparenca', { detail: a }));
}

/** La desa al compte. Sense sessió el servidor respon 401, i no passa res: ja és al navegador. */
export async function desaAparencaAlCompte(a: Aparenca): Promise<boolean> {
	try {
		const r = await fetch('/api/compte/perfil', {
			method: 'PUT',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ aparenca: a }),
		});
		return r.ok;
	} catch {
		return false;
	}
}
