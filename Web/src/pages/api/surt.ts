// Tanca la sessió i torna a la portada. Amb «totes=si», tanca les de tots els dispositius.
import type { APIRoute } from 'astro';
import { tancaSessio, tancaTotesLesSessions } from '../../lib/acces';
import { altraWeb, db, esborraGaleta, tokenGaleta, usuariActual } from '../../lib/servidor';

export const prerender = false;

export const POST: APIRoute = async ({ cookies, request, url, redirect }) => {
	const altra = altraWeb(request, url);
	if (altra) return altra;
	const totes = (await request.formData().catch(() => null))?.get('totes') === 'si';
	const usuari = totes ? await usuariActual(cookies) : null;
	if (usuari) await tancaTotesLesSessions(db(), usuari.id);
	else await tancaSessio(db(), tokenGaleta(cookies));
	esborraGaleta(cookies);
	return redirect('/', 303);
};
