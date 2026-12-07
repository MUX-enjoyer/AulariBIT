// Les vuit mecàniques dels exercicis interactius (Docus/exercicis-interactius.md). Són el nom del
// component que s'escriu al capítol de pràctica i l'etiqueta que surt a la pantalla.

export const MECANIQUES = {
	Tria: 'Tria',
	Escriu: 'Escriu',
	Omple: 'Omple els forats',
	Relaciona: 'Relaciona',
	Classifica: 'Classifica',
	Ordena: 'Ordena',
	Assenyala: 'Assenyala',
	Obert: 'Obert',
} as const;

export type Mecanica = keyof typeof MECANIQUES;

/**
 * La lletra d'un exercici dins de la seva pràctica: a, b, c… (n'hi ha com a molt 6, però n'hi caben
 * 26). L'exercici es diu «7.1c» i l'adreça és …/practica#c.
 */
export const lletraExercici = (n: number) => String.fromCharCode(97 + Math.min(Math.max(n, 0), 25));

/** La posició d'un exercici a partir de la seva lletra (o -1 si no n'és cap) */
export const posicioLletra = (lletra: string) => (/^[a-z]$/.test(lletra) ? lletra.charCodeAt(0) - 97 : -1);

/** Els exercicis d'un text MDX, en ordre: el nom del component i el títol (si en té). Fora dels blocs de codi. */
export function exercicisDe(mdx: string | undefined): { mecanica: Mecanica; titol: string }[] {
	const senseCodi = (mdx ?? '').replace(/^[ \t]*(`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ \t]*\1[ \t]*$/gm, '');
	const noms = Object.keys(MECANIQUES).join('|');
	const re = new RegExp(`^[ \\t]*<(${noms})\\b([^>]*)`, 'gm');
	return [...senseCodi.matchAll(re)].map((m) => ({
		mecanica: m[1] as Mecanica,
		titol: /\btitol=(?:"([^"]*)"|'([^']*)')/.exec(m[2])?.slice(1).find((t) => t !== undefined) ?? '',
	}));
}
