// Progrés de l'usuari: GET llista els capítols llegits; POST marca o desmarca un capítol.
import type { APIRoute } from 'astro';
import { capitolsLlegits, marcaCapitol } from '../../lib/acces';
import { onContinuar } from '../../lib/continua';
import { totesLesAssignatures } from '../../lib/contingut';
import { altraWeb, db, json, usuariActual } from '../../lib/servidor';

export const prerender = false;

export const GET: APIRoute = async ({ cookies, url }) => {
	const usuari = await usuariActual(cookies);
	if (!usuari) return json({ usuari: false, llegits: [] });
	const assignatura = url.searchParams.get('assignatura');
	const files = await capitolsLlegits(db(), usuari.id);
	const llegits = files.map((f) => f.capitol).filter((id) => !assignatura || id.startsWith(`${assignatura}/`));
	return json({ usuari: true, llegits, continua: await onContinuar(files) });
};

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
	let cos: { capitol?: unknown; llegit?: unknown };
	try {
		cos = await request.json();
	} catch {
		return json({ error: 'Petició incorrecta' }, 400);
	}
	if (typeof cos.capitol !== 'string' || typeof cos.llegit !== 'boolean' || !(await capitolExisteix(cos.capitol))) {
		return json({ error: 'Capítol desconegut' }, 400);
	}
	await marcaCapitol(db(), usuari.id, cos.capitol, cos.llegit);
	return json({ ok: true });
};
