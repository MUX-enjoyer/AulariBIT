// Tot el que el navegador necessita saber de tu en una sola petició: si hi ha sessió, l'àlies, els
// capítols fets, els desats, les assignatures que curses, on ho vas deixar, l'aparença que tens triada
// i quantes respostes noves tens.
// Les pàgines de contingut són estàtiques, i per això la capçalera i els botons dels capítols
// s'omplen des d'aquí (mira src/lib/jo.ts, que la fa una sola vegada per pàgina).
import type { APIRoute } from 'astro';
import { capitolsLlegits } from '../../lib/acces';
import { assignaturesCursant, capitolsDesats, perfil } from '../../lib/compte';
import { onContinuar } from '../../lib/continua';
import { respostesNoves } from '../../lib/contribucions';
import { comptesActius, db, esEditor, json, usuariActual } from '../../lib/servidor';

export const prerender = false;

export const GET: APIRoute = async ({ cookies }) => {
	const usuari = await usuariActual(cookies);
	if (!usuari) {
		return json({ usuari: false, comptes: comptesActius(), editor: false, llegits: [], desats: [], cursant: [] });
	}
	const [jo, fets, desats, cursant, noves] = await Promise.all([
		perfil(db(), usuari.id),
		capitolsLlegits(db(), usuari.id),
		capitolsDesats(db(), usuari.id),
		assignaturesCursant(db(), usuari.id),
		respostesNoves(db(), usuari.id),
	]);
	return json({
		usuari: true,
		comptes: true,
		// Perquè la capçalera sàpiga si ha d'ensenyar l'enllaç a /admin
		editor: esEditor(usuari.correu),
		correu: usuari.correu,
		alies: jo?.alies ?? null,
		aparenca: jo?.aparenca ?? null,
		accessibilitat: jo?.accessibilitat ?? null,
		llegits: fets.map((f) => f.capitol),
		desats: desats.map((d) => d.capitol),
		cursant,
		continua: await onContinuar(fets),
		// Converses i propostes amb una resposta que encara no has mirat (el punt de la capçalera)
		respostesNoves: noves.contribucions.length + noves.propostes.length,
	});
};
