// Un fitxer: GET el llegeix de main; PUT el publica a main (un commit, que es publica sol).
// Llegir-lo pot fer-ho qualsevol usuari amb sessió (el mode «proposa» de /editor): el contingut és
// públic. Publicar-lo, només els editors, i només si passa la comprovació de l'esquema i de l'MDX
// (src/lib/editor/validacio.ts): un fitxer amb errors faria petar el build i aturaria la web.
import type { APIRoute } from 'astro';
import { ambEditor, ambSessio, cosJson, missatgeCommit } from '../../../lib/editor/api';
import { contextValidacio, respostaErrors } from '../../../lib/editor/context';
import { ErrorEditor } from '../../../lib/editor/github';
import { validaFitxer } from '../../../lib/editor/validacio';
import { json } from '../../../lib/servidor';

export const prerender = false;

/** Prou per al capítol més llarg, amb marge */
export const MIDA_MAXIMA = 500_000;

export const GET: APIRoute = (context) =>
	ambSessio(context, async (github) => {
		const cami = context.url.searchParams.get('cami') ?? '';
		return json({ cami, ...(await github.llegeix(cami)) });
	});

export const PUT: APIRoute = (context) =>
	ambEditor(context, async (github, qui) => {
		const cos = await cosJson(context.request);
		const cami = String(cos.cami ?? '');
		const text = cos.text;
		if (typeof text !== 'string' || text.length > MIDA_MAXIMA) throw new ErrorEditor(400, 'El text no és vàlid o és massa llarg.');
		const net = text.replace(/\r\n/g, '\n');
		const errors = respostaErrors(validaFitxer(cami, net, await contextValidacio()));
		if (errors) return errors;
		const sha = typeof cos.sha === 'string' && /^[0-9a-f]{40}$/.test(cos.sha) ? cos.sha : null;
		const nom = cami.split('/').slice(1).join('/');
		const missatge = missatgeCommit(cos.missatge, sha ? `actualitza ${nom}` : `crea ${nom}`, qui.alies);
		return json(await github.desa(cami, net, sha, missatge));
	});
