// Moderació del Fòrum (només editors): amagar una resposta (o tornar-la a mostrar) i esborrar-la.
//  - POST { id, amaga: true|false }: amagada, la Comunitat no la veu; els editors sí, marcada.
//  - DELETE { id }: fora per sempre.
import type { APIRoute } from 'astro';
import { ambAdmin } from '../../../lib/admin';
import { amagaMissatge, esborraMissatge } from '../../../lib/contribucions';
import { cosJson } from '../../../lib/editor/api';
import { db, json } from '../../../lib/servidor';

export const prerender = false;

const idDe = (cos: Record<string, unknown>) => {
	const id = Number(cos.id);
	return Number.isInteger(id) && id > 0 ? id : null;
};

export const POST: APIRoute = (context) =>
	ambAdmin(context, async () => {
		const cos = await cosJson(context.request);
		const id = idDe(cos);
		if (id === null || typeof cos.amaga !== 'boolean') return json({ error: 'Quina resposta?' }, 400);
		if (!(await amagaMissatge(db(), id, cos.amaga))) return json({ error: 'Aquesta resposta ja no existeix.' }, 404);
		return json({ ok: true });
	});

export const DELETE: APIRoute = (context) =>
	ambAdmin(context, async () => {
		const id = idDe(await cosJson(context.request));
		if (id === null) return json({ error: 'Quina resposta?' }, 400);
		if (!(await esborraMissatge(db(), id))) return json({ error: 'Aquesta resposta ja no existeix.' }, 404);
		return json({ ok: true });
	});
