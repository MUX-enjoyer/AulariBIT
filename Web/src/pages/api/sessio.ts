// Qui és l'usuari (per a la icona de la capçalera).
// La informació completa que fa servir el navegador és a /api/jo; això es queda per a qui només
// necessita saber si hi ha sessió.
import type { APIRoute } from 'astro';
import { netejaCaducats } from '../../lib/acces';
import { comptesActius, db, enSegonPla, esborraFitxers, json, usuariActual } from '../../lib/servidor';

export const prerender = false;

export const GET: APIRoute = async ({ cookies, locals }) => {
	// De tant en tant (1 de cada 200 peticions), neteja el que ha caducat i els comptes inactius
	// (després de respondre, perquè la icona d'usuari no hagi d'esperar). Els comptes esborrats
	// deixen fitxers sense amo al bucket: la neteja ens diu quins i aquí se'n va el rastre.
	if (comptesActius() && Math.random() < 0.005) {
		await enSegonPla(locals, netejaCaducats(db()).then(esborraFitxers));
	}
	const usuari = await usuariActual(cookies);
	return json({ comptes: comptesActius(), usuari: usuari ? { correu: usuari.correu } : null });
};
