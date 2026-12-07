// Contestar una contribució des de /admin i canviar-ne l'estat. Es pot fer tot dos a la vegada
// (contestar i tancar-la); si només es canvia l'estat, no s'escriu res al fil.
// PATCH en canvia el tipus i l'assignatura (si s'ha triat malament).
// DELETE esborra el fil sencer: missatges, adjunts (també els fitxers de l'R2) i tot.
import type { APIRoute } from 'astro';
import { ambAdmin } from '../../../lib/admin';
import { env } from 'cloudflare:workers';
import {
	canviaEstatContribucio,
	contribucio,
	esborraContribucio,
	esTipus,
	ESTATS_CONTRIBUCIO,
	recategoritzaContribucio,
	responContribucio,
	type EstatContribucio,
} from '../../../lib/contribucions';
import { totesLesAssignatures } from '../../../lib/contingut';
import { cosJson } from '../../../lib/editor/api';
import { db, json } from '../../../lib/servidor';

export const prerender = false;

export const POST: APIRoute = (context) =>
	ambAdmin(context, async () => {
		const cos = await cosJson(context.request);
		const id = Number(cos.id);
		if (!Number.isInteger(id) || id <= 0) return json({ error: 'Quina contribució?' }, 400);
		const resposta = typeof cos.resposta === 'string' ? cos.resposta.trim() : '';
		const estat = (ESTATS_CONTRIBUCIO as readonly string[]).includes(String(cos.estat)) ? (cos.estat as EstatContribucio) : null;
		if (!resposta && !estat) return json({ error: 'Escriu una resposta o canvia l’estat.' }, 400);

		const fil = await contribucio(db(), id);
		if (!fil) return json({ error: 'Aquesta contribució no existeix.' }, 404);

		if (resposta) {
			const feta = await responContribucio(db(), id, { admin: true }, resposta);
			if (!feta.ok) return json({ error: feta.motiu }, 400);
		}
		// L'estat, després de contestar: respondre la deixa «en curs» i aquí es tanca si cal
		if (estat) await canviaEstatContribucio(db(), id, estat);
		return json({ ok: true });
	});

// PATCH { id, tipus, assignatura, etiqueta }: canvia de què va el fil i de quina assignatura és (null,
// cap). Al Calaix de sastre, en lloc d'assignatura, l'etiqueta (text lliure i curt)
export const PATCH: APIRoute = (context) =>
	ambAdmin(context, async () => {
		const cos = await cosJson(context.request);
		const id = Number(cos.id);
		if (!Number.isInteger(id) || id <= 0) return json({ error: 'Quina contribució?' }, 400);
		if (!esTipus(cos.tipus)) return json({ error: 'Aquest tipus no existeix.' }, 400);
		const assignatura = cos.assignatura === null || cos.assignatura === '' ? null : cos.assignatura;
		if (assignatura !== null && !(await totesLesAssignatures()).some((a) => a.slug === assignatura)) {
			return json({ error: 'Aquesta assignatura no existeix.' }, 400);
		}
		const fet = await recategoritzaContribucio(db(), id, { tipus: cos.tipus, assignatura: assignatura as string | null, etiqueta: typeof cos.etiqueta === 'string' ? cos.etiqueta : null });
		if (!fet.ok) return json({ error: fet.motiu }, fet.noTrobat ? 404 : 400);
		return json({ ok: true });
	});

export const DELETE: APIRoute = (context) =>
	ambAdmin(context, async () => {
		const cos = await cosJson(context.request);
		const id = Number(cos.id);
		if (!Number.isInteger(id) || id <= 0) return json({ error: 'Quina contribució?' }, 400);
		const claus = await esborraContribucio(db(), id);
		if (!claus) return json({ error: 'Aquesta contribució no existeix.' }, 404);
		// Els fitxers, després: si l'R2 falla, el fil ja no hi és i només queden fitxers orfes
		const bucket: R2Bucket | undefined = env.ADJUNTS;
		if (bucket && claus.length > 0) {
			try {
				await bucket.delete(claus);
			} catch (e) {
				console.error('[admin] no s’han pogut esborrar els adjunts', e);
			}
		}
		return json({ ok: true });
	});
