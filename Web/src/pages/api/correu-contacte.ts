// El pop-up «Per a qualsevol altra cosa» del Fòrum: un correu lliure a contacte@aularibit.cat.
// No es desa enlloc: s'envia i prou, amb els adjunts dins del correu. El destinatari és fix.
// Arriba com a multipart/form-data (pels fitxers).
import type { APIRoute } from 'astro';
import { netejaCorreu } from '../../lib/acces';
import { MAX_ADJUNTS, MAX_ASSUMPTE, MAX_COS, MIDA_ADJUNT, MIDA_TOTAL_CORREU, MIN_ASSUMPTE, PENJA_ENLLAC, TIPUS_ADJUNT } from '../../lib/contribucions';
import { enviaCorreuContacte } from '../../lib/correu';
import { apuntaPeticio, clausDe, LIMITS_CONTACTE, missatgeLimit } from '../../lib/limits';
import { clauBrevo, db, json, usuariActual } from '../../lib/servidor';

export const prerender = false;

const MIN_MISSATGE = 10;

export const POST: APIRoute = async ({ clientAddress, cookies, request, url }) => {
	if (request.headers.get('origin') !== url.origin) return json({ error: 'Petició d’una altra web.' }, 403);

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

	// Camp trampa: només l'omplen els robots. Se'ls diu que ha anat bé i prou.
	if (text('web').trim()) return json({ ok: true });

	// Amb sessió, el remitent és el teu correu (no es pot canviar); sense, el que hi escriguis
	const usuari = await usuariActual(cookies);
	const de = usuari ? usuari.correu : netejaCorreu(text('de'));
	if (!de) return json({ error: 'Escriu un correu on et puguem contestar.' }, 400);

	const assumpte = text('assumpte').trim().replace(/\s+/g, ' ');
	if (assumpte.length < MIN_ASSUMPTE || assumpte.length > MAX_ASSUMPTE) {
		return json({ error: assumpte ? `L’assumpte pot tenir fins a ${MAX_ASSUMPTE} caràcters.` : 'Posa-hi un assumpte.' }, 400);
	}
	const missatge = text('missatge').trim();
	if (missatge.length < MIN_MISSATGE || missatge.length > MAX_COS) {
		return json({ error: `El missatge ha de tenir entre ${MIN_MISSATGE} i ${MAX_COS} caràcters.` }, 400);
	}

	const fitxers = dades.getAll('fitxers').filter((f): f is File => f instanceof File && f.size > 0);
	if (fitxers.length > MAX_ADJUNTS) return json({ error: `Com a molt ${MAX_ADJUNTS} fitxers.` }, 400);
	for (const f of fitxers) {
		if (!TIPUS_ADJUNT[f.type]) return json({ error: `Aquest tipus de fitxer no el podem enviar: ${f.name}` }, 400);
		if (f.size > MIDA_ADJUNT) return json({ error: `${f.name} és massa gran. ${PENJA_ENLLAC}` }, 400);
	}
	if (fitxers.reduce((t, f) => t + f.size, 0) > MIDA_TOTAL_CORREU) {
		return json({ error: `Els fitxers, entre tots, passen de ${MIDA_TOTAL_CORREU / (1024 * 1024)} MB. ${PENJA_ENLLAC}` }, 400);
	}

	// Ja és tot correcte: ara es mira si encara hi cap (per IP o compte, i el total del dia)
	let ip: string | undefined;
	try {
		ip = clientAddress;
	} catch {}
	const limit = await apuntaPeticio(
		db(),
		'contacte',
		await clausDe(usuari?.id, ip),
		usuari ? LIMITS_CONTACTE.ambCompte : LIMITS_CONTACTE.senseCompte,
	);
	if (!limit.ok) return json({ error: missatgeLimit(limit, 'correus') }, 429);

	const enviat = await enviaCorreuContacte(
		{
			de,
			assumpte,
			missatge,
			adjunts: await Promise.all(fitxers.map(async (f) => ({ nom: f.name || 'fitxer', contingut: await f.arrayBuffer() }))),
		},
		clauBrevo(),
	);
	if (!enviat) return json({ error: 'Ara mateix no el podem enviar. Torna-ho a provar d’aquí a una estona.' }, 502);
	return json({ ok: true });
};
