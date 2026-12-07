// El que necessita /admin i només /admin: el pany (només editors), la llista d'usuaris i dues
// coses per acabar d'acceptar una proposta. La lògica de les safates és a contribucions.ts.
import { env } from 'cloudflare:workers';
import { desc, eq, sql } from 'drizzle-orm';
import type { APIContext } from 'astro';
import { bd, type Usuari } from './acces';
import { contribucions, progres, propostes, sessions, usuaris } from './bd/esquema';
import { esPractica, tipusDe } from './editor/camins';
import { clientGithub, ErrorEditor } from './editor/github';
import { editorActual, json, noTrobat } from './servidor';

/**
 * Només els editors. A qualsevol altre (sense sessió o amb sessió d'un altre), 404: igual que
 * /editor i /api/editor, l'API fa com si no existís.
 */
export async function ambAdmin(context: APIContext, feina: (usuari: Usuari) => Promise<Response>): Promise<Response> {
	const usuari = await editorActual(context.cookies);
	if (!usuari) return noTrobat(context.url);
	if (context.request.method !== 'GET' && context.request.headers.get('origin') !== context.url.origin) {
		return json({ error: 'Petició d’una altra web.' }, 403);
	}
	try {
		return await feina(usuari);
	} catch (e) {
		if (e instanceof ErrorEditor) return json({ error: e.message }, e.estat);
		console.error('[admin]', e);
		return json({ error: 'Alguna cosa ha fallat. Torna-ho a provar.' }, 500);
	}
}

/**
 * Com està ara el fitxer a main, per comparar-lo amb el text d'una proposta. No peta mai: si no es
 * pot llegir (sense token en local, el fitxer esborrat…), torna el motiu i la pàgina ho diu.
 */
export async function llegeixDeMain(cami: string, origen?: URL): Promise<{ text: string; sha: string } | { error: string }> {
	const token = env.GITHUB_EDITOR_TOKEN;
	// En local sense token, el fitxer de l'ordinador (el dona eines/editor-local.mjs), perquè també
	// s'hi pugui veure el diff
	if (!token && import.meta.env.DEV && origen) {
		try {
			const r = await fetch(new URL(`/api/editor/fitxer?cami=${encodeURIComponent(cami)}`, origen));
			if (r.ok) return (await r.json()) as { text: string; sha: string };
		} catch {}
	}
	if (!token) return { error: 'Falta el secret GITHUB_EDITOR_TOKEN: no es pot comparar amb el que hi ha ara a main.' };
	try {
		return await clientGithub(token).llegeix(cami);
	} catch (e) {
		if (e instanceof ErrorEditor) return { error: e.message };
		console.error('[admin] no s’ha pogut llegir el fitxer de main', cami, e);
		return { error: 'No s’ha pogut llegir el fitxer de main.' };
	}
}

export interface FilaUsuari {
	id: number;
	correu: string;
	alies: string | null;
	creat: number;
	darrerAcces: number;
	/** Sessions que encara no han caducat (no sabem res del dispositiu: només que n'hi ha) */
	sessionsObertes: number;
	capitolsFets: number;
	propostes: number;
	contribucions: number;
}

/** Tots els comptes, l'últim que ha entrat primer. */
export async function llistaUsuaris(d1: D1Database, ara = Date.now()): Promise<FilaUsuari[]> {
	return bd(d1)
		.select({
			id: usuaris.id,
			correu: usuaris.correu,
			alies: usuaris.alies,
			creat: usuaris.creat,
			darrerAcces: usuaris.darrerAcces,
			sessionsObertes: sql<number>`(select count(*) from ${sessions} where ${sessions.usuari} = ${usuaris.id} and ${sessions.caduca} > ${ara})`,
			capitolsFets: sql<number>`(select count(*) from ${progres} where ${progres.usuari} = ${usuaris.id})`,
			propostes: sql<number>`(select count(*) from ${propostes} where ${propostes.usuari} = ${usuaris.id})`,
			contribucions: sql<number>`(select count(*) from ${contribucions} where ${contribucions.usuari} = ${usuaris.id})`,
		})
		.from(usuaris)
		.orderBy(desc(usuaris.darrerAcces));
}

/**
 * Nom curt del fitxer per al missatge del commit: «PAR 1.2», «PAR 1 (tema)», «PAR (fitxa)».
 * Surt del camí, que ja porta els números (02-mesurar/03-amdahl.mdx).
 */
export function nomCurtFitxer(cami: string): string {
	const tipus = tipusDe(cami);
	if (tipus === 'assignatura') return `${(cami.split('/').pop() ?? '').replace(/\.yaml$/, '').toUpperCase()} (fitxa)`;
	const parts = cami.split('/');
	const [, sigla, tema] = parts;
	const fitxer = parts[parts.length - 1];
	const numTema = Number(tema.slice(0, 2));
	if (tipus === 'tema') return `${sigla.toUpperCase()} ${numTema} (tema)`;
	return `${sigla.toUpperCase()} ${numTema}.${Number(fitxer.slice(0, 2))}${esPractica(cami) ? ' Pra' : ''}`;
}

/**
 * Deixa escrit a la proposta que s'ha acceptat però que el commit no ha anat bé. La proposta ja
 * està tancada (això no la torna a obrir): només hi afegeix una línia a la resposta, perquè qui
 * l'ha enviada vegi a /compte què ha passat i a l'editor no se li perdi la feina pendent.
 */
export async function apuntaCommitFallit(d1: D1Database, id: number, resposta: string | null, motiu: string): Promise<void> {
	const avis = `El canvi s’ha acceptat, però encara no s’ha publicat (${motiu}). L’aplicarem a mà.`;
	await bd(d1)
		.update(propostes)
		.set({ resposta: resposta ? `${resposta}\n\n${avis}` : avis })
		.where(eq(propostes.id, id));
}
