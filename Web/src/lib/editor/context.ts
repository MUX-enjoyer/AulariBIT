// El que cal saber per comprovar un fitxer (src/lib/editor/validacio.ts) al servidor i a la
// pàgina de l'editor: qui pot ser autor i quins components hi ha. Surt del que s'ha compilat.
import { getCollection } from 'astro:content';
import { componentsMdx } from '../../components/mdx/index';
import type { Context } from './validacio';

export const NOMS_COMPONENTS = Object.keys(componentsMdx).sort();

export async function contextValidacio(): Promise<Context> {
	const persones = await getCollection('persones');
	return { persones: persones.map((p) => p.id), components: new Set(NOMS_COMPONENTS) };
}

/** Si el fitxer té errors, la resposta 400 que els explica (amb la llista, perquè l'editor els ensenyi) */
export function respostaErrors(errors: { missatge: string }[]): Response | null {
	if (!errors.length) return null;
	const primer = errors[0].missatge;
	const mes = errors.length > 1 ? ` (i ${errors.length - 1} ${errors.length === 2 ? 'error' : 'errors'} més)` : '';
	return new Response(JSON.stringify({ error: `No es pot desar: ${primer}${mes}`, errors }), {
		status: 400,
		headers: { 'content-type': 'application/json; charset=utf-8' },
	});
}
