// Tanca la sessió i torna a la portada.
import type { APIRoute } from 'astro';
import { GALETA, tancaSessio } from '../../lib/acces';
import { db, esborraGaleta } from '../../lib/servidor';

export const prerender = false;

export const POST: APIRoute = async ({ cookies, redirect }) => {
	await tancaSessio(db(), cookies.get(GALETA)?.value);
	esborraGaleta(cookies);
	return redirect('/', 303);
};
