// Les propostes de canvi des del mode «proposa» de /editor: hi pot escriure qualsevol usuari amb
// sessió. Aquí no es toca el repositori; només es guarda el text. Qui fa el commit és /admin en
// acceptar-la (src/pages/api/admin/propostes.ts).
//  - POST: una proposta nova.
//  - GET ?id=: una proposta per obrir-la a l'editor. La pot llegir qui l'ha feta (per corregir-la si
//    l'editor hi ha demanat canvis) i els editors (per retocar-la abans d'acceptar-la).
//  - PUT: tornar a enviar una proposta que l'editor ha retornat amb canvis.
import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { llegeixDeMain } from '../../lib/admin';
import { totesLesAssignatures } from '../../lib/contingut';
import { corregeixProposta, creaProposta, MAX_NOTA, MAX_PROPOSTES_PENDENTS, proposta, type FilProposta } from '../../lib/contribucions';
import { cosJson } from '../../lib/editor/api';
import { camiEditable, rutaWeb, tipusDe } from '../../lib/editor/camins';
import { codiAfegit, missatgeCodi } from '../../lib/editor/codi';
import { contextValidacio, respostaErrors } from '../../lib/editor/context';
import { clientGithub, ErrorEditor } from '../../lib/editor/github';
import { validaFitxer } from '../../lib/editor/validacio';
import { db, esEditor, json, usuariActual } from '../../lib/servidor';
import { MIDA_MAXIMA } from './editor/fitxer';

export const prerender = false;

/** Una petició amb el text d'una proposta: el que comparteixen POST i PUT. Torna l'error o les dades netes. */
async function comprova(context: Parameters<APIRoute>[0], cami: unknown) {
	const usuari = await usuariActual(context.cookies);
	if (!usuari) return { error: json({ error: 'Cal entrar per enviar una proposta.' }, 401) };
	if (context.request.headers.get('origin') !== context.url.origin) return { error: json({ error: 'Petició d’una altra web.' }, 403) };
	const cos = await cosJson(context.request);
	const quin = cami ?? cos.cami;
	if (!camiEditable(quin)) return { error: json({ error: 'D’aquest fitxer no se’n poden fer propostes.' }, 400) };
	if (typeof cos.sha !== 'string' || !/^[0-9a-f]{40}$/.test(cos.sha)) {
		return { error: json({ error: 'No sabem de quina versió del fitxer surt la proposta. Torna’l a obrir.' }, 400) };
	}
	if (typeof cos.text !== 'string' || cos.text.length > MIDA_MAXIMA) return { error: json({ error: 'El text no és vàlid o és massa llarg.' }, 400) };
	const text = cos.text.replace(/\r\n/g, '\n');

	// Que no faci petar la web en acceptar-la (el mateix que comprova l'editor abans d'enviar-la)
	const errors = respostaErrors(validaFitxer(quin, text, await contextValidacio()));
	if (errors) return { error: errors };

	// Si el text és igual que el del repositori, no hi ha res a proposar i no es guarda res.
	// En local sense GITHUB_EDITOR_TOKEN no es pot comparar (els fitxers són al disc): es guarda igual.
	// El text de main es desa amb la proposta: és l'«abans» del canvi que es veu al Fòrum.
	let textBase: string | null = null;
	const token = env.GITHUB_EDITOR_TOKEN;
	if (!token) {
		const local = await llegeixDeMain(quin, context.url);
		if ('text' in local) textBase = local.text.replace(/\r\n/g, '\n');
	}
	if (token) {
		try {
			const ara = await clientGithub(token).llegeix(quin);
			textBase = ara.text.replace(/\r\n/g, '\n');
			if (ara.text.replace(/\r\n/g, '\n') === text) {
				return { error: json({ error: 'Aquí no hi ha cap canvi: el text és igual que el que ja hi ha al web.' }, 400) };
			}
			// Res de codi nou: s'executaria en compilar la web (src/lib/editor/codi.ts)
			const codi = codiAfegit(ara.text, text);
			if (codi.length > 0) return { error: json({ error: missatgeCodi(codi) }, 400) };
		} catch (e) {
			if (e instanceof ErrorEditor) return { error: json({ error: e.per(esEditor(usuari.correu)) }, e.estat) };
			console.error('[propostes]', e);
			return { error: json({ error: 'Alguna cosa ha fallat. Torna-ho a provar.' }, 500) };
		}
	}
	return { usuari, cami: quin, sha: cos.sha, text, textBase, nota: cos.nota, id: Number(cos.id) };
}

/**
 * El fil del Fòrum d'una proposta: l'assumpte diu què canvia («Canvi al 2.3 · Amdahl»), amb
 * l'assignatura i el capítol perquè surti als filtres.
 */
async function filDe(cami: string): Promise<FilProposta> {
	const ruta = rutaWeb(cami);
	const slug = ruta.split('/')[1];
	const a = (await totesLesAssignatures()).find((x) => x.slug === slug);
	const sigla = a?.entrada.data.sigla ?? slug.toUpperCase();
	const tipus = tipusDe(cami);
	let assumpte = `Canvi a la fitxa de ${sigla}`;
	let capitol: string | null = null;
	if (tipus === 'tema') {
		const t = a?.temes.find((x) => x.ruta === ruta);
		assumpte = t ? `Canvi al tema ${t.numero} · ${t.titol}` : `Canvi a un tema de ${sigla}`;
	} else if (tipus === 'capitol') {
		// (una pràctica és a la ruta del seu capítol, acabada en /practica)
		const esDe = (x: { ruta: string; practica: { ruta: string } | null }) => x.ruta === ruta || x.practica?.ruta === ruta;
		const t = a?.temes.find((x) => x.capitols.some(esDe));
		const c = t?.capitols.find(esDe);
		if (t && c) {
			assumpte = `Canvi al ${t.numero}.${c.numero}${c.ruta === ruta ? '' : ' Pra'} · ${c.titol}`;
			capitol = c.id;
		} else assumpte = `Capítol nou de ${sigla}`;
	}
	return { assumpte, assignatura: a ? slug : null, capitol };
}

const notaLlarga = () => json({ error: `La nota pot tenir com a màxim ${MAX_NOTA} caràcters.` }, 400);

export const POST: APIRoute = async (context) => {
	const r = await comprova(context, undefined);
	if (r.error) return r.error;
	const feta = await creaProposta(db(), r.usuari.id, {
		cami: r.cami,
		shaBase: r.sha,
		text: r.text,
		textBase: r.textBase,
		nota: r.nota,
		fil: await filDe(r.cami),
	});
	if (feta.estat === 'nota-llarga') return notaLlarga();
	if (feta.estat === 'massa-propostes') {
		return json(
			{ error: `Ja tens ${MAX_PROPOSTES_PENDENTS} propostes esperant resposta, que és el màxim alhora. Espera que les responguem i en podràs enviar més.` },
			429,
		);
	}
	return json({ ok: true, id: feta.id });
};

export const GET: APIRoute = async (context) => {
	const usuari = await usuariActual(context.cookies);
	if (!usuari) return json({ error: 'Cal entrar per veure aquesta proposta.' }, 401);
	const p = await proposta(db(), Number(context.url.searchParams.get('id')));
	// La pot obrir qui l'ha feta i els editors; per a qualsevol altre, com si no existís
	if (!p || (p.usuari !== usuari.id && !esEditor(usuari.correu))) return json({ error: 'Aquesta proposta no existeix.' }, 404);
	return json({
		id: p.id,
		cami: p.cami,
		shaBase: p.shaBase,
		text: p.text,
		nota: p.nota,
		estat: p.estat,
		resposta: p.resposta,
		alies: p.alies,
		meva: p.usuari === usuari.id,
	});
};

export const PUT: APIRoute = async (context) => {
	const usuari = await usuariActual(context.cookies);
	if (!usuari) return json({ error: 'Cal entrar per enviar una proposta.' }, 401);
	// El camí és el de la proposta: no es pot canviar de fitxer en corregir-la
	const cos = await context.request.clone().json().catch(() => ({}));
	const p = await proposta(db(), Number((cos as Record<string, unknown>).id));
	if (!p || p.usuari !== usuari.id) return json({ error: 'Aquesta proposta no existeix.' }, 404);
	if (p.estat !== 'canvis') return json({ error: 'Aquesta proposta ja no es pot corregir: ja està en revisió o tancada.' }, 409);
	const r = await comprova(context, p.cami);
	if (r.error) return r.error;
	const feta = await corregeixProposta(db(), usuari.id, p.id, { shaBase: r.sha, text: r.text, textBase: r.textBase, nota: r.nota });
	if (feta.estat === 'nota-llarga') return notaLlarga();
	if (feta.estat === 'no-es-teva') return json({ error: 'Aquesta proposta ja no es pot corregir.' }, 409);
	return json({ ok: true, id: p.id });
};
