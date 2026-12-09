// La teva resposta al Fòrum, durant els primers 15 minuts (FINESTRA_EDICIO): editar-la i esborrar-la.
//  - PATCH { cos }: canvia el text.
//  - DELETE: l'esborra.
// Cadascú, només les seves; un editor, les d'AulariBIT (les de la resta les modera a /api/admin/missatges).
import type { APIRoute } from 'astro';
import { editaResposta, esborraResposta } from '../../../lib/contribucions';
import { cosJson } from '../../../lib/editor/api';
import { apuntaPeticio, clausDe, LIMITS_EDICIO, missatgeLimit } from '../../../lib/limits';
import { db, esEditor, json, noTrobat, usuariActual } from '../../../lib/servidor';

export const prerender = false;

const prepara = async ({ cookies, params, request, url }: Parameters<APIRoute>[0]) => {
	const id = Number(params.id);
	if (!Number.isInteger(id) || id <= 0) return { ok: false as const, resposta: await noTrobat(url) };
	const usuari = await usuariActual(cookies);
	if (!usuari) return { ok: false as const, resposta: json({ error: 'Cal entrar.' }, 401) };
	if (request.headers.get('origin') !== url.origin) return { ok: false as const, resposta: json({ error: 'Petició d’una altra web.' }, 403) };
	const limit = await apuntaPeticio(db(), 'edicio', await clausDe(usuari.id, undefined), LIMITS_EDICIO);
	if (!limit.ok) return { ok: false as const, resposta: json({ error: missatgeLimit(limit, 'canvis') }, 429) };
	const qui = esEditor(usuari.correu) ? ({ editor: true } as const) : ({ editor: false, usuari: usuari.id } as const);
	return { ok: true as const, id, qui };
};

export const PATCH: APIRoute = async (context) => {
	const p = await prepara(context);
	if (!p.ok) return p.resposta;
	const feta = await editaResposta(db(), p.id, p.qui, (await cosJson(context.request)).cos);
	return feta.ok ? json({ ok: true }) : json({ error: feta.motiu }, 400);
};

export const DELETE: APIRoute = async (context) => {
	const p = await prepara(context);
	if (!p.ok) return p.resposta;
	const feta = await esborraResposta(db(), p.id, p.qui);
	return feta.ok ? json({ ok: true }) : json({ error: feta.motiu }, 400);
};
