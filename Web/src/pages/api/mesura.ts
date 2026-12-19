// Com es fa servir una pàgina (src/lib/mesures.ts): ho envia Base.astro amb navigator.sendBeacon,
// en obrir-la i en marxar-ne. El cos és JSON: { c: camí, e: [{ m: mena, c: clau, s: xifra }] }.
// Com /api/visita: només pàgines que existeixen, sense galetes noves ni cap dada de qui mira, i
// sempre respon 204 (el navegador no se n'assabenta ni si no s'ha comptat).
import type { APIRoute } from 'astro';
import { desa, normalitza } from '../../lib/mesures';
import { paginesValides, quiMira } from '../../lib/pagines-comptades';
import { db } from '../../lib/servidor';
import { camiNet } from '../../lib/visites';

export const prerender = false;

const res = () => new Response(null, { status: 204 });

export const POST: APIRoute = async ({ cookies, request, url }) => {
	if (request.headers.get('origin') !== url.origin) return res();
	const text = await request.text();
	if (text.length > 8000) return res();
	let cos: unknown;
	try {
		cos = JSON.parse(text);
	} catch {
		return res();
	}
	const valides = await paginesValides();
	const cami = camiNet((cos as { c?: unknown } | null)?.c, valides);
	if (!cami) return res();
	const sumes = normalitza(cos, cami, valides);
	if (!sumes.length) return res();
	try {
		await desa(db(), cami, sumes, await quiMira(cookies));
	} catch (e) {
		console.error('[mesura]', e);
	}
	return res();
};
