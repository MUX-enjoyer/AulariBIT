// Comú a totes les rutes de /api/editor: només hi entren els editors amb sessió.
// A qualsevol altre (sense sessió, o amb sessió però sense ser editor) li responem 404,
// com si l'API no existís. Les peticions que canvien coses han de venir de la mateixa web.
import { env } from 'cloudflare:workers';
import type { APIContext } from 'astro';
import { eq } from 'drizzle-orm';
import { bd } from '../acces';
import { usuaris } from '../bd/esquema';
import { db, editorActual, esEditor, json, noTrobat, usuariActual } from '../servidor';
import { clientGithub, EDITOR_NO_FUNCIONA, ErrorEditor, type ClientGithub } from './github';

/** Qui fa la feina: l'id i l'àlies (per posar-lo al missatge del commit) */
export interface Qui {
	id: number;
	alies: string | null;
}

export async function ambEditor(context: APIContext, feina: (github: ClientGithub, qui: Qui) => Promise<Response>): Promise<Response> {
	const editor = await editorActual(context.cookies);
	if (!editor) return noTrobat(context.url);
	const [fila] = await bd(db()).select({ alies: usuaris.alies }).from(usuaris).where(eq(usuaris.id, editor.id)).limit(1);
	return ambToken(context, (github) => feina(github, { id: editor.id, alies: fila?.alies ?? null }), true);
}

/**
 * Com `ambEditor`, però per a qualsevol usuari amb sessió: és el que fa servir el mode «proposa»
 * de /editor per obrir un fitxer i veure'l abans de proposar-hi un canvi. Sense sessió, 401.
 *
 * Compte: aquí el token GITHUB_EDITOR_TOKEN treballa en nom d'un usuari qualsevol. Només s'hi val
 * per LLEGIR (`fitxers` i `llegeix`) i només sobre els camins de `camiEditable`, que són fitxers
 * públics: ja es veuen al web i al repositori, de manera que això no ensenya res que no se pugui
 * saber sense entrar. Tot el que escriu (el PUT, que fa un commit a main) es queda amb `ambEditor`.
 */
export async function ambSessio(context: APIContext, feina: (github: ClientGithub) => Promise<Response>): Promise<Response> {
	const usuari = await usuariActual(context.cookies);
	if (!usuari) return json({ error: 'Cal entrar per poder llegir els apunts des d’aquí.' }, 401);
	return ambToken(context, feina, esEditor(usuari.correu));
}

/** El que comparteixen tots dos: l'origen, el token i la traducció dels errors. */
async function ambToken(context: APIContext, feina: (github: ClientGithub) => Promise<Response>, editor = false): Promise<Response> {
	if (context.request.method !== 'GET' && context.request.headers.get('origin') !== context.url.origin) {
		return json({ error: 'Petició d’una altra web.' }, 403);
	}
	const token = env.GITHUB_EDITOR_TOKEN;
	if (!token) {
		// El detall tècnic és per als editors; a qui proposa, un missatge humà
		console.error('[editor] Falta el secret GITHUB_EDITOR_TOKEN');
		return json({ error: editor ? 'Falta el secret GITHUB_EDITOR_TOKEN: l’editor no pot llegir ni desar.' : EDITOR_NO_FUNCIONA }, 503);
	}
	try {
		return await feina(clientGithub(token));
	} catch (e) {
		if (e instanceof ErrorEditor) return json({ error: e.per(editor) }, e.estat);
		console.error('[editor]', e);
		return json({ error: 'Alguna cosa ha fallat. Torna-ho a provar.' }, 500);
	}
}

/** Cos JSON d'una petició, o {} si no n'és */
export async function cosJson(request: Request): Promise<Record<string, unknown>> {
	try {
		const cos = await request.json();
		return cos && typeof cos === 'object' ? (cos as Record<string, unknown>) : {};
	} catch {
		return {};
	}
}

/**
 * Missatge de commit: el que escriu l'editor (una línia, curt) o un per defecte. Amb `qui`, l'àlies
 * de qui publica al final: tots els commits de l'editor surten a nom de l'amo del token, i així
 * l'historial diu qui ha fet cada canvi.
 */
export function missatgeCommit(entrada: unknown, perDefecte: string, qui?: string | null): string {
	const text = typeof entrada === 'string' ? entrada.replace(/\s+/g, ' ').trim().slice(0, 120) : '';
	return `Editor: ${text || perDefecte}${qui ? ` (${qui})` : ''}`;
}
