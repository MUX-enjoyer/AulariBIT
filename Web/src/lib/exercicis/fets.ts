// Quantes pràctiques tens fetes, per pintar-les fora de la pràctica (el temari, la llista del tema i
// les barres de progrés). Es llegeix del navegador, on el jugador desa el progrés de cada pràctica.
// Si has entrat, el progrés del compte hi baixa sencer un cop per pàgina (posaAlDiaAmbElCompte): així
// les pràctiques que vas fer en un altre ordinador també compten. Quan arriba, s'avisa amb l'event
// «practiques» perquè es tornin a pintar.
//
// Un exercici és fet si l'has encertat (a la primera o després de fallar) o si n'has mirat la
// solució (també els oberts). No hi ha cap altre estat: fet o pendent.
import { fusiona, llegeixProgres, type EstatExercici } from './progres';

const FETS: EstatExercici[] = ['primera', 'despres', 'solucio', 'vist'];
const clau = (practica: string) => `exercicis:${practica}`;

/** Quants exercicis de la pràctica tens fets (de 0 a total) */
export function exercicisFets(practica: string, total: number): number {
	try {
		const progres = llegeixProgres(JSON.parse(localStorage.getItem(clau(practica)) ?? '{}'), total);
		return Object.values(progres).filter((r) => FETS.includes(r.e)).length;
	} catch {
		return 0;
	}
}

/**
 * Pinta els elements amb data-practica-feta="<id de la pràctica>" i data-total="<exercicis>": hi posa
 * data-estat="fet" si els tens tots fets. No hi ha estat «a mitges»: o és fet o no ho és.
 */
export function pintaPractiques(arrel: Document | HTMLElement = document) {
	arrel.querySelectorAll<HTMLElement>('[data-practica-feta]').forEach((e) => {
		const total = Number(e.dataset.total) || 0;
		const fets = Math.min(total, exercicisFets(e.dataset.practicaFeta!, total));
		e.dataset.estat = total && fets >= total ? 'fet' : '';
	});
}

/** Quantes de les pràctiques donades ([id, exercicis]) tens fetes del tot */
export const practiquesFetes = (practiques: [string, number][]) => practiques.filter(([id, total]) => total > 0 && exercicisFets(id, total) >= total).length;

let alDia: Promise<void> | null = null;

/**
 * Amb sessió, baixa el progrés de totes les pràctiques del compte i el junta amb el del navegador
 * (de cada exercici, mana el més nou). Un sol cop per pàgina; en acabar, l'event «practiques».
 */
export function posaAlDiaAmbElCompte(): Promise<void> {
	alDia ??= fetch('/api/exercicis')
		.then((r) => (r.ok ? r.json() : null))
		.then((dades: unknown) => {
			const d = dades as { usuari?: boolean; practiques?: Record<string, unknown> } | null;
			if (!d?.usuari || !d.practiques) return;
			for (const [id, delCompte] of Object.entries(d.practiques)) {
				try {
					const local = llegeixProgres(JSON.parse(localStorage.getItem(clau(id)) ?? '{}'));
					localStorage.setItem(clau(id), JSON.stringify(fusiona(local, llegeixProgres(delCompte))));
				} catch {}
			}
			document.dispatchEvent(new CustomEvent('practiques'));
		})
		.catch(() => {});
	return alDia;
}

/** Pinta les pràctiques ara (amb el que hi ha al navegador) i un altre cop quan arriba el del compte */
export function pintaPractiquesAlDia(arrel: Document | HTMLElement = document) {
	pintaPractiques(arrel);
	document.addEventListener('practiques', () => pintaPractiques(arrel));
	posaAlDiaAmbElCompte();
}
