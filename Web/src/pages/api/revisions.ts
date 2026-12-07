// «Ho he revisat» d'una proposta de canvi, al seu fil del Fòrum. Hi pot clicar tothom amb compte
// menys qui l'ha escrita, i només mentre és pendent. Tornar-hi a clicar ho desfà.
//  - POST { id, revisat: true|false }: torna quantes revisions té ara.
import type { APIRoute } from 'astro';
import { revisaProposta } from '../../lib/contribucions';
import { cosJson } from '../../lib/editor/api';
import { db, json, usuariActual } from '../../lib/servidor';

export const prerender = false;

export const POST: APIRoute = async ({ cookies, request, url }) => {
	const usuari = await usuariActual(cookies);
	if (!usuari) return json({ error: 'Cal entrar per revisar una proposta.' }, 401);
	if (request.headers.get('origin') !== url.origin) return json({ error: 'Petició d’una altra web.' }, 403);
	const cos = await cosJson(request);
	const id = Number(cos.id);
	if (!Number.isInteger(id) || id <= 0 || typeof cos.revisat !== 'boolean') return json({ error: 'Quina proposta?' }, 400);
	const n = await revisaProposta(db(), id, usuari.id, cos.revisat);
	if (n === null) return json({ error: 'Aquesta proposta ja no es pot revisar.' }, 409);
	return json({ ok: true, revisions: n });
};
