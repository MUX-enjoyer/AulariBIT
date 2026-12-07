// Descarrega les meves dades (dret d'accés de l'RGPD): tot el que la web sap de tu, en un JSON
// que es baixa i es pot llegir a ull.
import type { APIRoute } from 'astro';
import { dadesDelUsuari } from '../../../lib/compte';
import { db, usuariActual } from '../../../lib/servidor';

export const prerender = false;

export const GET: APIRoute = async ({ cookies }) => {
	const usuari = await usuariActual(cookies);
	if (!usuari) {
		return new Response(JSON.stringify({ error: 'Cal entrar' }), {
			status: 401,
			headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
		});
	}
	const dades = await dadesDelUsuari(db(), usuari);
	return new Response(JSON.stringify(dades, null, '\t'), {
		headers: {
			'content-type': 'application/json; charset=utf-8',
			'content-disposition': 'attachment; filename="aularibit-les-meves-dades.json"',
			'cache-control': 'no-store',
		},
	});
};
