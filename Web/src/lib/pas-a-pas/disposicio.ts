// On va el dibuix d'un pas a pas amb codi (el marc és src/components/pas-a-pas/MarcPasAPas.astro).
// Normalment, el dibuix va al costat del codi. Si el dibuix d'algun pas no hi cap, el marc passa a apilat (classe
// `apilat` a .cos): el dibuix a dalt, l'explicació a sota, tots dos a tota l'amplada, i a baix el codi amb el
// terminal al costat.
// Així no cal fer el dibuix més petit. Amb una sola columna (marc estret), ja va tot un sota l'altre.
// Amb data-apilat al marc, sempre apilat. Cal tornar-ho a mirar quan canvia l'amplada del marc.

import { COMPORTAMENT } from './definicio';

/** L'amplada que fa un dibuix (els seus fills, amb els marges), encara que no hi càpiga */
function ampladaDibuix(dibuix: HTMLElement): number {
	return Math.max(
		0,
		...[...dibuix.children].map((f) => {
			const e = getComputedStyle(f);
			return f.getBoundingClientRect().width + parseFloat(e.marginLeft) + parseFloat(e.marginRight);
		}),
	);
}

/** Posa o treu `apilat` segons si el dibuix més ample hi cap al costat del codi */
export function ajustaDisposicio(marc: HTMLElement, dibuixos: HTMLElement[]) {
	const cos = marc.querySelector<HTMLElement>(':scope > .cos');
	const esquerra = cos?.querySelector<HTMLElement>(':scope > .columna-esquerra');
	if (!cos || !esquerra) return;
	const e = getComputedStyle(marc);
	const amplada = marc.clientWidth - parseFloat(e.paddingLeft) - parseFloat(e.paddingRight);
	const duesColumnes = amplada >= COMPORTAMENT.duesColumnes;
	// L'amplada del codi (el primer de la columna esquerra): la mateixa amb apilat o sense
	const codi = (esquerra.firstElementChild as HTMLElement | null) ?? esquerra;
	const lloc = amplada - codi.offsetWidth - (parseFloat(getComputedStyle(cos).columnGap) || 0);
	const cal = Math.max(0, ...dibuixos.map(ampladaDibuix));
	// Amb data-apilat (<PasAPas apilat>), sempre apilat quan hi ha dues columnes
	cos.classList.toggle('apilat', duesColumnes && (marc.hasAttribute('data-apilat') || cal > lloc + 1));
}
