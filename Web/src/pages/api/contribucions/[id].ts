// Contestar un fil des de /forum/<id>. Als fils privats, només qui el va obrir (a qualsevol altre,
// 404; els editors contesten des de /admin). Als públics, tothom amb compte; un editor hi contesta
// com a AulariBIT. Si contesta qui l'ha obert, s'avisa l'editor, com una de nova.
import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { contribucio, responContribucio } from '../../../lib/contribucions';
import { enviaCorreuSafata } from '../../../lib/correu';
import { cosJson } from '../../../lib/editor/api';
import { apuntaPeticio, clausDe, LIMITS_AVIS_EDITOR, LIMITS_RESPOSTA, missatgeLimit } from '../../../lib/limits';
import { clauBrevo, db, enSegonPla, esEditor, json, noTrobat, origenWeb, usuariActual } from '../../../lib/servidor';

export const prerender = false;

export const POST: APIRoute = async ({ cookies, locals, params, request, url }) => {
	const id = Number(params.id);
	if (!Number.isInteger(id) || id <= 0) return noTrobat(url);
	const usuari = await usuariActual(cookies);
	if (!usuari) return json({ error: 'Cal entrar per contestar.' }, 401);
	if (request.headers.get('origin') !== url.origin) return json({ error: 'Petició d’una altra web.' }, 403);

	const fil = await contribucio(db(), id);
	const delQueLObre = fil?.usuari === usuari.id;
	if (!fil || (!delQueLObre && !fil.public)) return noTrobat(url);
	const editor = !delQueLObre && esEditor(usuari.correu);

	const limit = await apuntaPeticio(db(), 'resposta', await clausDe(usuari.id, undefined), LIMITS_RESPOSTA);
	if (!limit.ok) return json({ error: missatgeLimit(limit, 'respostes') }, 429);

	const cos = await cosJson(request);
	const qui = editor ? ({ admin: true } as const) : ({ admin: false, usuari: usuari.id } as const);
	const feta = await responContribucio(db(), id, qui, cos.resposta);
	if (!feta.ok) return json({ error: feta.motiu }, 400);
	// Si contesta algú altre, no s'avisa ningú per correu: les respostes es miren al Fòrum
	if (!delQueLObre) return json({ ok: true });

	// Com a molt LIMITS_AVIS_EDITOR correus al dia (entre aquests i els de les contribucions noves)
	enSegonPla(
		locals,
		apuntaPeticio(db(), 'avis-editor', ['tot'], LIMITS_AVIS_EDITOR).then(
			(avis) =>
				avis.ok &&
				enviaCorreuSafata(
					{ mena: 'contribucio', de: usuari.correu, assumpte: fil.assumpte, detall: 'Ha contestat al fil', origen: origenWeb(url) },
					clauBrevo(),
					env.EDITORS,
				).catch(() => false),
		),
	);
	return json({ ok: true });
};
