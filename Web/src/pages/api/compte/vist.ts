// Marca com a vista una contribució o una proposta teva (en desplegar-la a la pestanya Missatges de
// /compte): així se'n va el punt de «resposta nova». Rep { clau: "c12" } (contribució) o "p3" (proposta).
import type { APIRoute } from 'astro';
import { marcaVista } from '../../../lib/contribucions';
import { db, json, usuariActual } from '../../../lib/servidor';

export const prerender = false;

export const POST: APIRoute = async ({ cookies, request, url }) => {
	const usuari = await usuariActual(cookies);
	if (!usuari) return json({ error: 'Cal entrar' }, 401);
	if (request.headers.get('origin') !== url.origin) return json({ error: 'Petició d’una altra web.' }, 403);
	let clau: unknown;
	try {
		clau = ((await request.json()) as { clau?: unknown })?.clau;
	} catch {
		return json({ error: 'Petició incorrecta' }, 400);
	}
	const m = typeof clau === 'string' ? /^([cp])([1-9]\d{0,9})$/.exec(clau) : null;
	if (!m) return json({ error: 'Petició incorrecta' }, 400);
	await marcaVista(db(), usuari.id, m[1] === 'c' ? 'contribucio' : 'proposta', Number(m[2]));
	return json({ ok: true });
};
