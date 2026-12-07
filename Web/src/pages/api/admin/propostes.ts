// Respondre una proposta des de /admin. Rebutjar-la només la tanca; demanar-hi canvis la torna a qui
// l'ha feta (que la pot corregir i tornar a enviar des de l'editor); acceptar-la és el que fa el
// commit a main (i, per tant, la publica). Si l'editor l'ha retocada abans (a /editor?proposta=…),
// arriba el text retocat a `text`, i és aquest el que es publica.
//
// L'ordre d'acceptar és aquest, i importa:
//   1. es llegeix el fitxer de main (per tenir el sha d'ara i veure si la proposta és desfasada);
//   2. es tanca la proposta amb resolProposta, que només tanca les pendents i en una sola
//      operació: si dos editors cliquen alhora, només un passa d'aquí i només es fa un commit;
//   3. si és un capítol, s'afegeix l'àlies de qui l'ha proposat al camp «collaboradors»;
//   4. es desa (el commit).
// Si el pas 4 falla, la proposta ja està acceptada: queda escrit a la resposta que el canvi encara
// no s'ha publicat i s'ha d'aplicar a mà. És preferible a fer el commit abans de tancar-la, perquè
// aleshores dos clics alhora podrien fer dos commits del mateix.
import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { ambAdmin, apuntaCommitFallit, nomCurtFitxer } from '../../../lib/admin';
import { MAX_NOTA, proposta, resolProposta } from '../../../lib/contribucions';
import { cosJson, missatgeCommit } from '../../../lib/editor/api';
import { contextValidacio, respostaErrors } from '../../../lib/editor/context';
import { validaFitxer } from '../../../lib/editor/validacio';
import { MIDA_MAXIMA } from '../editor/fitxer';
import { tipusDe } from '../../../lib/editor/camins';
import { codiAfegit } from '../../../lib/editor/codi';
import { escriuCapitol, llegeixCapitol } from '../../../lib/editor/frontmatter';
import { clientGithub, ErrorEditor } from '../../../lib/editor/github';
import { db, json } from '../../../lib/servidor';

export const prerender = false;

export const POST: APIRoute = (context) =>
	ambAdmin(context, async () => {
		const cos = await cosJson(context.request);
		const id = Number(cos.id);
		if (!Number.isInteger(id) || id <= 0) return json({ error: 'Quina proposta?' }, 400);
		const accio = cos.accio === 'accepta' || cos.accio === 'rebutja' || cos.accio === 'canvis' ? cos.accio : null;
		if (!accio) return json({ error: 'Digues si l’acceptes, la rebutges o hi demanes canvis.' }, 400);
		const resposta = (typeof cos.resposta === 'string' ? cos.resposta.trim() : '').slice(0, MAX_NOTA);
		if (accio === 'rebutja' && !resposta) {
			return json({ error: 'Digues per què no l’acceptes: qui l’ha enviada ho ha de poder entendre.' }, 400);
		}
		if (accio === 'canvis' && !resposta) {
			return json({ error: 'Digues quins canvis cal fer: qui l’ha enviada ho ha de poder entendre.' }, 400);
		}
		const retocat = typeof cos.text === 'string' ? cos.text.replace(/\r\n/g, '\n') : null;
		if (retocat !== null && retocat.length > MIDA_MAXIMA) return json({ error: 'El text és massa llarg.' }, 400);

		const p = await proposta(db(), id);
		if (!p) return json({ error: 'Aquesta proposta no existeix.' }, 404);
		if (p.estat !== 'pendent') return json({ error: `Aquesta proposta ja està ${p.estat}.` }, 409);

		if (accio === 'rebutja' || accio === 'canvis') {
			const estat = accio === 'rebutja' ? 'rebutjada' : 'canvis';
			if (!(await resolProposta(db(), id, estat, resposta))) {
				return json({ error: 'Algú altre acaba de respondre aquesta proposta.' }, 409);
			}
			return json({ ok: true, estat });
		}

		// El text retocat ha de passar la mateixa comprovació que qualsevol publicació
		if (retocat !== null) {
			const errors = respostaErrors(validaFitxer(p.cami, retocat, await contextValidacio()));
			if (errors) return errors;
		}

		const token = env.GITHUB_EDITOR_TOKEN;
		if (!token) return json({ error: 'Falta el secret GITHUB_EDITOR_TOKEN: sense token no es pot fer el commit.' }, 503);
		const github = clientGithub(token);

		// 1. Com està el fitxer ara mateix a main
		const ara = await github.llegeix(p.cami);
		// El fitxer ha canviat des que es va fer la proposta: acceptar-la s'enduria els canvis del mig
		if (ara.sha !== p.shaBase && cos.confirma !== true) {
			return json(
				{
					error: 'El fitxer ha canviat des que es va fer la proposta. Si l’acceptes, el text proposat substituirà el que hi ha ara i es perdran els canvis del mig.',
					desfasada: true,
				},
				409,
			);
		}

		// Una proposta no pot portar codi nou (ja es filtra en enviar-la; aquí, per si el fitxer ha
		// canviat pel mig o la proposta és d'abans del filtre). No es pot confirmar: s'ha de fer a mà.
		const codi = codiAfegit(ara.text, p.text);
		if (codi.length > 0) {
			return json(
				{
					error: `Aquesta proposta afegeix codi al capítol (${codi[0].replace(/\s+/g, ' ').slice(0, 60)}…), i això no es pot acceptar des d'aquí. Rebutja-la o aplica el canvi a mà.`,
				},
				409,
			);
		}

		// 2. Tancar-la abans de tocar el repositori: això és el que garanteix un sol commit
		if (!(await resolProposta(db(), id, 'acceptada', resposta || null))) {
			return json({ error: 'Algú altre acaba de respondre aquesta proposta.' }, 409);
		}

		// 3. Els crèdits del capítol. Sense àlies no s'hi posa res (no hi volem «un lector»).
		let text = retocat ?? p.text;
		if (tipusDe(p.cami) === 'capitol' && p.alies) {
			try {
				const capitol = llegeixCapitol(text);
				if (!capitol.camps.collaboradors.includes(p.alies)) {
					const collaboradors = [...capitol.camps.collaboradors, p.alies];
					text = escriuCapitol(capitol, { ...capitol.camps, collaboradors }, capitol.cos);
				}
			} catch (e) {
				// La capçalera no es deixa llegir: es desa el text tal com l'ha enviat, sense crèdits
				console.error('[admin] no s’han pogut posar els col·laboradors', id, e);
			}
		}

		// 4. El commit
		const de = p.alies ? `de ${p.alies}` : 'd’un lector';
		const missatge = missatgeCommit(`${nomCurtFitxer(p.cami)} — proposta ${de}${retocat !== null ? ', retocada' : ''}`, `proposta ${de}`);
		try {
			const fet = await github.desa(p.cami, text, ara.sha, missatge);
			return json({ ok: true, estat: 'acceptada', sha: fet.sha, commit: fet.commit });
		} catch (e) {
			const quasi = e instanceof ErrorEditor && e.estat === 409;
			const motiu = quasi ? 'el fitxer ha tornat a canviar pel mig' : 'hi ha hagut un problema tècnic';
			console.error('[admin] proposta acceptada però sense commit', id, e);
			await apuntaCommitFallit(db(), id, resposta || null, motiu);
			return json(
				{
					ok: false,
					acceptada: true,
					error: `La proposta queda acceptada, però el commit NO s’ha fet: ${motiu}. El canvi s’ha d’aplicar a mà (queda apuntat a la resposta de la proposta).`,
				},
				e instanceof ErrorEditor ? e.estat : 502,
			);
		}
	});
