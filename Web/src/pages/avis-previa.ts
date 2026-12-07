// Vista prèvia d'un avís (src/lib/avisos/llista.ts), només en local: a la web publicada, 404.
//   /avis-previa?id=vaga-11n-2026   → tal com sortirà (amb creu només si l'avís es pot tancar)
import type { APIRoute } from 'astro';
import { AVISOS, AVISOS_VISITA } from '../lib/avisos/llista';
import { paginaAvis } from '../lib/avisos/plantilla';

export const prerender = false;

export const GET: APIRoute = ({ url }) => {
	if (!import.meta.env.DEV) return new Response('No trobat', { status: 404 });
	const id = url.searchParams.get('id');
	const avis = AVISOS.find((a) => a.id === id) ?? AVISOS_VISITA.find((a) => a.id === id) ?? AVISOS[0];
	if (!avis) return new Response('No hi ha cap avís', { status: 404 });
	return new Response(paginaAvis(avis, { creu: 'tancable' in avis ? avis.tancable : true }), {
		headers: { 'content-type': 'text/html; charset=utf-8' },
	});
};
