// Suma una visita a una pàgina (ho crida Base.astro en obrir-la, amb navigator.sendBeacon).
// El cos és el camí i prou, en text. Només es compten les pàgines que existeixen. Es distingeix
// si qui mira no té sessió, en té o és editor (al taulell els editors es poden treure), però res
// més: sense galetes noves ni cap dada de qui és. Només «aquesta pàgina, avui, aquest tipus, +1».
import type { APIRoute } from 'astro';
import { paginesValides, quiMira } from '../../lib/pagines-comptades';
import { db } from '../../lib/servidor';
import { camiNet, comptaVisita } from '../../lib/visites';

export const prerender = false;

const res = () => new Response(null, { status: 204 });

export const POST: APIRoute = async ({ cookies, request, url }) => {
	if (request.headers.get('origin') !== url.origin) return res();
	const cami = camiNet((await request.text()).slice(0, 300), await paginesValides());
	if (!cami) return res();
	try {
		await comptaVisita(db(), cami, new Date(), await quiMira(cookies));
	} catch (e) {
		console.error('[visita]', e);
	}
	return res();
};
