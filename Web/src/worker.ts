// Punt d'entrada del Worker: el d'Astro, amb un pas al davant per als avisos que no es poden tancar.
// Els dies d'un avís sense creu (src/lib/avisos/llista.ts) tota la web respon l'avís abans de
// servir res, ni pàgines estàtiques ni API: el contingut no arriba al navegador i no es pot treure.
// Perquè passi també per les pàgines estàtiques, a wrangler.jsonc hi ha «run_worker_first».
import { handle } from '@astrojs/cloudflare/handler';
import { avisQueTapa, quedaTapada } from './lib/avisos';
import { AVISOS } from './lib/avisos/llista';
import { respostaAvis } from './lib/avisos/plantilla';

export default {
	async fetch(request: Request, env: Env, context: ExecutionContext) {
		// AVIS_FORCAT="<id>" (a vars o amb --var) fa sortir aquell avís qualsevol dia, per provar-lo
		const forcat = (env as { AVIS_FORCAT?: string }).AVIS_FORCAT;
		const avis = avisQueTapa(AVISOS, new Date(), forcat);
		if (avis && quedaTapada(new URL(request.url).pathname)) return respostaAvis(avis);
		return handle(request, env, context);
	},
} satisfies ExportedHandler<Env>;
