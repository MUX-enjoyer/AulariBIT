// El formulari del Fòrum (/forum). Arriba com a multipart/form-data, perquè hi pot haver fitxers.
// Primer es guarda la contribució i després es pugen els adjunts: si un fitxer falla (o encara no
// hi ha bucket), la contribució no es perd, i la resposta diu quins fitxers no hi han entrat.
import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import {
	afegeixAdjunt,
	BYTES_CAPCALERA,
	comencaCom,
	creaContribucio,
	detallsDe,
	esTipus,
	esTipusPublic,
	MAX_ADJUNTS,
	MIDA_ADJUNT,
	nomSegur,
	NOMS_TIPUS,
	TIPUS_ADJUNT,
} from '../../lib/contribucions';
import { enviaCorreuSafata } from '../../lib/correu';
import { totesLesAssignatures } from '../../lib/contingut';
import { apuntaPeticio, clausDe, ESPAI_MAXIM_ADJUNTS, espaiAdjunts, LIMITS_AVIS_EDITOR, LIMITS_CONTRIBUCIO, missatgeLimit } from '../../lib/limits';
import { clauBrevo, db, enSegonPla, esEditor, json, origenWeb, usuariActual } from '../../lib/servidor';

export const prerender = false;

/** Slugs d'assignatura i identificadors de capítol que existeixen de debò */
let contingutValid: { assignatures: Set<string>; capitols: Set<string> } | null = null;
async function valid() {
	if (!contingutValid) {
		const assignatures = await totesLesAssignatures();
		contingutValid = {
			assignatures: new Set(assignatures.map((a) => a.slug)),
			capitols: new Set(assignatures.flatMap((a) => a.temes.flatMap((t) => t.capitols.map((c) => c.id)))),
		};
	}
	return contingutValid;
}

/** Tros aleatori de la clau d'R2, perquè dos fitxers amb el mateix nom no es trepitgin */
function tros(): string {
	const bytes = crypto.getRandomValues(new Uint8Array(8));
	return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const POST: APIRoute = async ({ clientAddress, cookies, locals, request, url }) => {
	// Cal sessió per escriure al Fòrum, amb adjunts o sense
	const usuari = await usuariActual(cookies);
	if (!usuari) return json({ error: 'Cal entrar per escriure al Fòrum.' }, 401);
	if (request.headers.get('origin') !== url.origin) return json({ error: 'Petició d’una altra web.' }, 403);

	// formData() es llegeix sencer a memòria: no s'obre si el cos ja és massa gros (els fitxers màxims més el text).
	const maxCos = MAX_ADJUNTS * MIDA_ADJUNT + 1024 * 1024;
	if (Number(request.headers.get('content-length') ?? 0) > maxCos) {
		return json({ error: 'Petició massa gran.' }, 413);
	}
	let dades: FormData;
	try {
		dades = await request.formData();
	} catch {
		return json({ error: 'Petició incorrecta.' }, 400);
	}

	const text = (nom: string) => {
		const valor = dades.get(nom);
		return typeof valor === 'string' ? valor : '';
	};

	// Camp trampa: és invisible, i només l'omplen els robots. Se'ls diu que ha anat bé i prou.
	if (text('web').trim()) return json({ ok: true });

	// Quantes n'envies: pel compte (i la IP)
	let ip: string | undefined;
	try {
		ip = clientAddress;
	} catch {}
	const limit = await apuntaPeticio(db(), 'contribucio', await clausDe(usuari.id, ip), LIMITS_CONTRIBUCIO);
	if (!limit.ok) return json({ error: missatgeLimit(limit, 'missatges') }, 429);

	// El context, si n'hi ha: només el que existeix de debò; la resta, null (no fa petar res)
	const { assignatures, capitols } = await valid();
	const capitol = capitols.has(text('capitol')) ? text('capitol') : null;
	const deCapitol = capitol?.split('/')[0];
	const assignatura = assignatures.has(text('assignatura')) ? text('assignatura') : (deCapitol ?? null);

	const tipus = text('tipus');
	const resultat = await creaContribucio(db(), usuari.id, {
		tipus,
		assumpte: text('assumpte'),
		cos: text('cos'),
		assignatura,
		capitol,
		detalls: detallsDe(tipus, {
			assignatura: text('assignatura'),
			altraAssignatura: text('altraAssignatura'),
			etiqueta: text('etiqueta'),
			comAjudar: dades.getAll('comAjudar').filter((v): v is string => typeof v === 'string'),
			tipusMaterial: text('tipusMaterial'),
			enllac: text('enllac'),
			onError: text('onError'),
			pagina: text('pagina'),
		}),
		// Només els editors poden obrir un avís: a qualsevol altre, el tipus no val
		editor: esEditor(usuari.correu),
	});
	if (resultat.estat === 'incompleta') return json({ error: resultat.motiu }, 400);
	if (resultat.estat === 'massa-obertes') {
		return json(
			{
				error: 'Ja tens massa coses obertes alhora. Espera que et contestem les que has enviat i, si cal, continua-les des del teu compte.',
			},
			429,
		);
	}
	const id = resultat.id;

	// Els fitxers, un per un: els que no passen el filtre o no es poden pujar es diuen a la resposta
	const fitxers = dades.getAll('fitxers')
		.filter((f): f is File => f instanceof File && f.size > 0)
		.slice(0, MAX_ADJUNTS);
	const bucket: R2Bucket | undefined = env.ADJUNTS;
	const adjuntsFallats: string[] = [];
	// L'R2 té un màxim (ESPAI_MAXIM_ADJUNTS) perquè no passi dels GB gratuïts: si no hi cap, el
	// missatge es desa igual i la resposta ho diu, perquè el fitxer es pugui enviar amb un enllaç
	let ocupat = fitxers.length > 0 ? await espaiAdjunts(db()) : 0;
	for (const fitxer of fitxers) {
		const nom = fitxer.name || 'fitxer';
		if (!TIPUS_ADJUNT[fitxer.type] || fitxer.size > MIDA_ADJUNT || !bucket) {
			adjuntsFallats.push(nom);
			continue;
		}
		// El tipus el posa el navegador: els primers bytes han de ser els del format que diu (el text no en té)
		if (!comencaCom(new Uint8Array(await fitxer.slice(0, BYTES_CAPCALERA).arrayBuffer()), fitxer.type)) {
			adjuntsFallats.push(nom);
			continue;
		}
		if (ocupat + fitxer.size > ESPAI_MAXIM_ADJUNTS) {
			adjuntsFallats.push(nom);
			continue;
		}
		const clau = `contribucions/${id}/${tros()}-${nomSegur(nom)}`;
		try {
			// El fitxer tal qual, sense copiar-lo a memòria: n'hi pot haver de 25 MB
			await bucket.put(clau, fitxer, { httpMetadata: { contentType: fitxer.type } });
			await afegeixAdjunt(db(), id, { clau, nom, tipus: fitxer.type, mida: fitxer.size });
			ocupat += fitxer.size;
		} catch (e) {
			console.error('[contribucions] no s’ha pogut pujar un adjunt', e);
			adjuntsFallats.push(nom);
		}
	}

	// L'avís a l'editor va després de respondre: si el correu falla, la contribució ja és desada.
	// Com a molt LIMITS_AVIS_EDITOR al dia: la resta es veuen igual a /admin.
	enSegonPla(
		locals,
		apuntaPeticio(db(), 'avis-editor', ['tot'], LIMITS_AVIS_EDITOR).then(
			(avis) =>
				avis.ok &&
				enviaCorreuSafata(
					{
						mena: 'contribucio',
						de: usuari.correu,
						assumpte: text('assumpte').trim().replace(/\s+/g, ' '),
						detall: [esTipus(tipus) ? NOMS_TIPUS[tipus] : null, capitol ?? assignatura].filter(Boolean).join(' · ') || undefined,
						origen: origenWeb(url),
					},
					clauBrevo(),
					env.EDITORS,
				).catch(() => false),
		),
	);

	// «public»: els dubtes i els errors surten al Fòrum, i qui no té compte pot anar a mirar-los
	const public_ = esTipusPublic(tipus);
	return json(adjuntsFallats.length > 0 ? { ok: true, id, public: public_, adjuntsFallats } : { ok: true, id, public: public_ });
};
