// /llms-full.txt: tots els capítols escrits en un sol fitxer, per a les IA
import type { APIRoute } from 'astro';
import { assignaturesAmbText, capitolsAmbText, capitolEnMarkdown, LEMA } from '../lib/llms';

export const prerender = true;

export const GET: APIRoute = async () => {
	const trossos = [`# AulariBIT\n\n> ${LEMA}\n`];
	for (const a of await assignaturesAmbText()) {
		for (const { t, c } of capitolsAmbText(a)) trossos.push(capitolEnMarkdown(a, t, c));
	}
	return new Response(trossos.join('\n---\n\n'), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
