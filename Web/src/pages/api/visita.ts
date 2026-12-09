// Suma una visita a una pàgina (ho crida Base.astro en obrir-la, amb navigator.sendBeacon).
// El cos és el camí i prou, en text. Només es compten les pàgines que existeixen. Es distingeix
// si qui mira no té sessió, en té o és editor (a /estat els editors es poden treure), però res
// més: sense galetes noves ni cap dada de qui és. Només «aquesta pàgina, avui, aquest tipus, +1».
import type { APIRoute } from 'astro';
import { GALETA, GALETA_HOST } from '../../lib/acces';
import { totesLesAssignatures } from '../../lib/contingut';
import { db, esEditor, usuariActual } from '../../lib/servidor';
import { camiNet, comptaVisita, PAGINES_FIXES, type Qui } from '../../lib/visites';

export const prerender = false;

let valides: Set<string> | null = null;
async function paginesValides() {
	if (!valides) {
		const assignatures = await totesLesAssignatures();
		valides = new Set([
			...PAGINES_FIXES,
			...assignatures.flatMap((a) => [a.ruta, ...a.temes.flatMap((t) => [t.ruta, ...t.capitols.flatMap((c) => (c.practica ? [c.ruta, c.practica.ruta] : [c.ruta]))])]),
		]);
	}
	return valides;
}

const res = () => new Response(null, { status: 204 });

export const POST: APIRoute = async ({ cookies, request, url }) => {
	if (request.headers.get('origin') !== url.origin) return res();
	const cami = camiNet((await request.text()).slice(0, 300), await paginesValides());
	if (!cami) return res();
	// Només es mira la sessió si hi ha galeta (la majoria no en té)
	let qui: Qui = 'anonim';
	if (cookies.has(GALETA) || cookies.has(GALETA_HOST)) {
		const usuari = await usuariActual(cookies);
		if (usuari) qui = esEditor(usuari.correu) ? 'editor' : 'usuari';
	}
	try {
		await comptaVisita(db(), cami, new Date(), qui);
	} catch (e) {
		console.error('[visita]', e);
	}
	return res();
};
