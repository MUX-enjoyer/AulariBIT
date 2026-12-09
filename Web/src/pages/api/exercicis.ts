// Progrés dels exercicis al compte. GET ?practica=<id> → com t'ha anat cada
// exercici; GET sense ?practica= → totes les pràctiques del compte; POST { practica, exercici, estat, moment } → desa el resultat d'un exercici.
// Sense sessió, el GET diu «usuari: false» i el progrés es queda només al navegador.
import type { APIRoute } from 'astro';
import { totesLesAssignatures } from '../../lib/contingut';
import { esEstat } from '../../lib/exercicis/progres';
import { desaResultat, progresDelCompte, totElProgresDelCompte } from '../../lib/exercicis/progres-bd';
import { altraWeb, db, json, usuariActual } from '../../lib/servidor';

export const prerender = false;

/** Les pràctiques que existeixen, amb quants exercicis té cada una */
let practiques: Map<string, number> | null = null;
async function exercicisDe(id: string): Promise<number | undefined> {
	practiques ??= new Map(
		(await totesLesAssignatures()).flatMap((a) =>
			a.temes.flatMap((t) => t.capitols.flatMap((c) => (c.practica ? [[c.practica.id, c.practica.exercicis.length] as const] : []))),
		),
	);
	return practiques.get(id);
}

export const GET: APIRoute = async ({ cookies, url }) => {
	const usuari = await usuariActual(cookies);
	if (!usuari) return json({ usuari: false, progres: {} });
	// Sense ?practica=: totes les pràctiques del compte ({ practiques: { id: progrés } })
	if (!url.searchParams.has('practica')) return json({ usuari: true, practiques: await totElProgresDelCompte(db(), usuari.id) });
	const practica = url.searchParams.get('practica') ?? '';
	if ((await exercicisDe(practica)) === undefined) return json({ error: 'Pràctica desconeguda' }, 400);
	return json({ usuari: true, progres: await progresDelCompte(db(), usuari.id, practica) });
};

export const POST: APIRoute = async ({ cookies, request, url }) => {
	const altra = altraWeb(request, url);
	if (altra) return altra;
	const usuari = await usuariActual(cookies);
	if (!usuari) return json({ error: 'Cal entrar' }, 401);
	let cos: { practica?: unknown; exercici?: unknown; estat?: unknown; moment?: unknown };
	try {
		cos = await request.json();
	} catch {
		return json({ error: 'Petició incorrecta' }, 400);
	}
	const { practica, exercici, estat, moment } = cos;
	const n = typeof practica === 'string' ? await exercicisDe(practica) : undefined;
	if (n === undefined || typeof practica !== 'string') return json({ error: 'Pràctica desconeguda' }, 400);
	if (typeof exercici !== 'number' || !Number.isInteger(exercici) || exercici < 0 || exercici >= n) return json({ error: 'Exercici desconegut' }, 400);
	if (!esEstat(estat)) return json({ error: 'Estat desconegut' }, 400);
	// El moment el posa el navegador (perquè es pugui comparar amb el que hi té desat), però mai del futur
	const ara = Date.now();
	const t = typeof moment === 'number' && Number.isFinite(moment) ? Math.min(moment, ara) : ara;
	await desaResultat(db(), usuari.id, practica, exercici, { e: estat, t });
	return json({ ok: true });
};
