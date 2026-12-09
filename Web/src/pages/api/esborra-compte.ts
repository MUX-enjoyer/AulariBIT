// Esborra el compte i tot el que en sabem. Cal haver marcat la casella de confirmació.
import type { APIRoute } from 'astro';
import { esborraCompte } from '../../lib/acces';
import { clausAdjunts } from '../../lib/contribucions';
import { altraWeb, db, esborraGaleta, esborraFitxers, usuariActual } from '../../lib/servidor';

export const prerender = false;

export const POST: APIRoute = async ({ cookies, request, url, redirect }) => {
	const altra = altraWeb(request, url);
	if (altra) return altra;
	const usuari = await usuariActual(cookies);
	if (!usuari) return redirect('/login?torna=/compte', 303);
	const dades = await request.formData();
	if (dades.get('confirmo') !== 'si') return redirect('/compte?error=confirma#compte', 303);
	// Les claus dels adjunts, abans d'esborrar les files: després ja no sabríem quins fitxers eren
	const claus = await clausAdjunts(db(), usuari.id);
	await esborraCompte(db(), usuari);
	await esborraFitxers(claus);
	esborraGaleta(cookies);
	return redirect('/compte-esborrat', 303);
};
