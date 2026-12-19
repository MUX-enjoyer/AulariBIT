// El que comparteixen /api/visita i /api/mesura: quines pàgines es compten i qui mira (sense
// compte, amb compte o editor, i res més).
import type { AstroCookies } from 'astro';
import { GALETA, GALETA_HOST } from './acces';
import { totesLesAssignatures } from './contingut';
import { esEditor, usuariActual } from './servidor';
import { PAGINES_FIXES, type Qui } from './visites';

let valides: Set<string> | null = null;
/** Les pàgines que es compten: les fixes, les assignatures, els temes, els capítols i les pràctiques */
export async function paginesValides(): Promise<ReadonlySet<string>> {
	if (!valides) {
		const assignatures = await totesLesAssignatures();
		valides = new Set([
			...PAGINES_FIXES,
			...assignatures.flatMap((a) => [a.ruta, ...a.temes.flatMap((t) => [t.ruta, ...t.capitols.flatMap((c) => (c.practica ? [c.ruta, c.practica.ruta] : [c.ruta]))])]),
		]);
	}
	return valides;
}

/** Qui mira. Només es mira la sessió si hi ha galeta (la majoria no en té). */
export async function quiMira(cookies: AstroCookies): Promise<Qui> {
	if (!cookies.has(GALETA) && !cookies.has(GALETA_HOST)) return 'anonim';
	const usuari = await usuariActual(cookies);
	if (!usuari) return 'anonim';
	return esEditor(usuari.correu) ? 'editor' : 'usuari';
}
