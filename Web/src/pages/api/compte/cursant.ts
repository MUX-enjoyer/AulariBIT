// Les assignatures que curses. El pop-up de /compte envia la llista sencera, i aquí es comprova
// que cada slug sigui una assignatura que existeix de debò (les altres s'ignoren). Les que encara
// no són a la web («Properament») no s'hi poden afegir: només s'hi queden si ja les cursaves.
import type { APIRoute } from 'astro';
import { assignaturesCursant, desaCursant, MAX_CURSANT } from '../../../lib/compte';
import { PUBLICADES, totesLesAssignatures } from '../../../lib/contingut';
import { db, json, usuariActual } from '../../../lib/servidor';

export const prerender = false;

export const PUT: APIRoute = async ({ cookies, request, url }) => {
	const usuari = await usuariActual(cookies);
	if (!usuari) return json({ error: 'Cal entrar' }, 401);
	// Les peticions que canvien coses han de venir de la mateixa web
	if (request.headers.get('origin') !== url.origin) return json({ error: 'Petició d’una altra web.' }, 403);

	let demanades: unknown;
	try {
		const cos = await request.json();
		demanades = (cos as { assignatures?: unknown })?.assignatures;
	} catch {
		return json({ error: 'Petició incorrecta' }, 400);
	}
	if (!Array.isArray(demanades)) return json({ error: 'Petició incorrecta' }, 400);

	const ara = await assignaturesCursant(db(), usuari.id);
	const existents = new Set(
		(await totesLesAssignatures())
			.filter((a) => PUBLICADES.includes(a.sigla) || ara.includes(a.slug))
			.map((a) => a.slug),
	);
	const assignatures = [...new Set(demanades.filter((s): s is string => typeof s === 'string' && existents.has(s)))].slice(
		0,
		MAX_CURSANT,
	);

	await desaCursant(db(), usuari.id, assignatures);
	return json({ ok: true, assignatures: await assignaturesCursant(db(), usuari.id) });
};
