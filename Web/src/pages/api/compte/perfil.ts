// El teu perfil: l'àlies amb què surts a les contribucions acceptades, les caselles d'avisos i
// l'aparença de la web.
// Només canvia el que arriba al cos: el que no hi és, es queda com estava.
import type { APIRoute } from 'astro';
import { esAparenca } from '../../../lib/aparenca';
import { llegeixAccessibilitat } from '../../../lib/accessibilitat';
import { desaPerfil, FALTA_ALIES, MAL_ALIES, netejaAlies, netejaCollabora, perfil } from '../../../lib/compte';
import { db, json, usuariActual } from '../../../lib/servidor';

export const prerender = false;

export const PUT: APIRoute = async ({ cookies, request, url }) => {
	const usuari = await usuariActual(cookies);
	if (!usuari) return json({ error: 'Cal entrar' }, 401);
	// Les peticions que canvien coses han de venir de la mateixa web
	if (request.headers.get('origin') !== url.origin) return json({ error: 'Petició d’una altra web.' }, 403);

	let cos: Record<string, unknown>;
	try {
		const llegit = await request.json();
		if (!llegit || typeof llegit !== 'object') throw new Error('no és un objecte');
		cos = llegit as Record<string, unknown>;
	} catch {
		return json({ error: 'Petició incorrecta' }, 400);
	}

	const canvis: Parameters<typeof desaPerfil>[2] = {};

	if ('alies' in cos) {
		const alies = netejaAlies(cos.alies);
		if (alies === undefined) return json({ error: MAL_ALIES }, 400);
		// Obligatori: no es pot deixar buit
		if (alies === null) return json({ error: FALTA_ALIES }, 400);
		canvis.alies = alies;
	}
	if ('avisosRelacionats' in cos) {
		if (typeof cos.avisosRelacionats !== 'boolean') return json({ error: 'Petició incorrecta' }, 400);
		canvis.avisosRelacionats = cos.avisosRelacionats;
	}
	if ('avisosExterns' in cos) {
		if (typeof cos.avisosExterns !== 'boolean') return json({ error: 'Petició incorrecta' }, 400);
		canvis.avisosExterns = cos.avisosExterns;
	}
	if ('aparenca' in cos) {
		if (!esAparenca(cos.aparenca)) return json({ error: 'Aquesta aparença no existeix.' }, 400);
		canvis.aparenca = cos.aparenca;
	}
	if ('accessibilitat' in cos) {
		if (!cos.accessibilitat || typeof cos.accessibilitat !== 'object') return json({ error: 'Petició incorrecta' }, 400);
		// Només es desa el que s'entén (lib/accessibilitat.ts)
		canvis.accessibilitat = JSON.stringify(llegeixAccessibilitat(cos.accessibilitat));
	}

	// Col·laborar: la tria i el text de «Una altra cosa» van junts (si no és cap opció, «de moment no»)
	if ('collabora' in cos) Object.assign(canvis, netejaCollabora(cos.collabora, cos.collaboraAltres));

	await desaPerfil(db(), usuari.id, canvis);
	// Si no s'ha tocat l'àlies, el tornem tal com està desat: qui crida sempre en sap el valor bo
	const alies = 'alies' in canvis ? (canvis.alies ?? null) : ((await perfil(db(), usuari.id))?.alies ?? null);
	return json({ ok: true, alies });
};
