// Perquè la vista prèvia ensenyi el mateix tros que l'editor: es fan servir els apartats (#, ##…)
// com a punts de referència, que surten igual al text i a la vista prèvia.

/** Les línies (des de 1) del text que són un apartat (#, ##…), fora dels blocs de codi */
export function liniesApartats(text: string): number[] {
	const llista: number[] = [];
	let dinsCodi = false;
	text.split('\n').forEach((linia, i) => {
		if (/^[\t ]*(```|~~~)/.test(linia)) dinsCodi = !dinsCodi;
		else if (!dinsCodi && /^[\t ]*#{1,6}\s/.test(linia)) llista.push(i + 1);
	});
	return llista;
}

/**
 * On ha d'anar la vista prèvia perquè ensenyi el mateix que l'editor: entre els dos apartats que
 * envolten la línia de dalt, a la mateixa proporció. `posicions` són les alçades dels apartats a la
 * vista prèvia (en el mateix ordre que `apartats`); `inici` i `final`, on comença i acaba el text.
 */
export function posicioSincronitzada(linia: number, apartats: number[], posicions: number[], inici: number, final: number, totalLinies: number): number {
	const n = Math.min(apartats.length, posicions.length);
	let k = -1;
	while (k + 1 < n && apartats[k + 1] <= linia) k++;
	const lDe = k < 0 ? 1 : apartats[k];
	const lFins = k + 1 < n ? apartats[k + 1] : totalLinies + 1;
	const pDe = k < 0 ? inici : posicions[k];
	const pFins = k + 1 < n ? posicions[k + 1] : final;
	const fraccio = lFins > lDe ? (linia - lDe) / (lFins - lDe) : 0;
	return pDe + fraccio * (pFins - pDe);
}
