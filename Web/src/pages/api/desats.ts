// «Desa per a després»: POST afegeix o treu un capítol de la llista. No té res a veure amb el
// progrés (/api/progres): aquí hi van els capítols que vols tornar a mirar.
// La llista la torna /api/jo, amb tot el que el navegador necessita saber de tu.
import type { APIRoute } from 'astro';
import { desaCapitol } from '../../lib/compte';
import { totesLesAssignatures } from '../../lib/contingut';
import { altraWeb, db, json, usuariActual } from '../../lib/servidor';

export const prerender = false;

let idsValids: Set<string> | null = null;
async function capitolExisteix(id: string) {
	idsValids ??= new Set((await totesLesAssignatures()).flatMap((a) => a.temes.flatMap((t) => t.capitols.map((c) => c.id))));
	return idsValids.has(id);
}

export const POST: APIRoute = async ({ cookies, request, url }) => {
	const altra = altraWeb(request, url);
	if (altra) return altra;
	const usuari = await usuariActual(cookies);
	if (!usuari) return json({ error: 'Cal entrar' }, 401);
	let cos: { capitol?: unknown; desat?: unknown };
	try {
		cos = await request.json();
	} catch {
		return json({ error: 'Petició incorrecta' }, 400);
	}
	if (typeof cos.capitol !== 'string' || typeof cos.desat !== 'boolean' || !(await capitolExisteix(cos.capitol))) {
		return json({ error: 'Capítol desconegut' }, 400);
	}
	await desaCapitol(db(), usuari.id, cos.capitol, cos.desat);
	return json({ ok: true });
};
