// Ajudants per a les pàgines i l'API que es generen al servidor (prerender = false).
import { env } from 'cloudflare:workers';
import type { AstroCookies } from 'astro';
import { GALETA, GALETA_HOST, opcionsGaleta, usuariDeSessio, type SessioNova } from './acces';
export { camiDeTornada } from './tornada';

/** Els comptes funcionen si hi ha clau de Brevo, o en local (els correus surten a la consola). */
export function comptesActius(): boolean {
	return Boolean(env.BREVO_API_KEY) || import.meta.env.DEV;
}

/**
 * Mentre no hi hagi comptes per a tothom, només poden entrar els editors: als altres correus no
 * se'ls envia res. Quan s'obrin els comptes, posa-ho a true.
 */
export const COMPTES_OBERTS = true;

/** Correus que poden fer servir l'editor (EDITORS, un secret, separats per comes). */
export function esEditor(correu: string | null | undefined): boolean {
	if (!correu) return false;
	const llista = (env.EDITORS ?? '')
		.split(',')
		.map((c) => c.trim().toLowerCase())
		.filter(Boolean);
	if (llista.length === 0) return import.meta.env.DEV;
	return llista.includes(correu.toLowerCase());
}

/** L'usuari de la sessió, només si és editor. */
export async function editorActual(cookies: AstroCookies) {
	const usuari = await usuariActual(cookies);
	return usuari && esEditor(usuari.correu) ? usuari : null;
}

/** La pàgina 404 de la web (estàtica), amb l'estat 404: per a les pàgines que han de fer com si no existissin. */
export async function noTrobat(url: URL): Promise<Response> {
	let html = 'No trobat';
	try {
		const pagina = await env.ASSETS.fetch(new URL('/404.html', url));
		if (pagina.ok) html = await pagina.text();
	} catch {}
	return new Response(html, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

export const db = () => env.DB;

/**
 * Esborra fitxers adjunts del bucket (R2). Si el bucket no hi és (en local, o abans de crear-lo),
 * no fa res i no es queixa: el que mana és que la fila de la base de dades ja no hi sigui.
 */
export async function esborraFitxers(claus: string[]): Promise<void> {
	if (claus.length === 0) return;
	const bucket = (env as { ADJUNTS?: R2Bucket }).ADJUNTS;
	if (!bucket) return;
	try {
		await bucket.delete(claus);
	} catch (e) {
		console.error('[adjunts] no s’han pogut esborrar els fitxers', e);
	}
}

/** Les claus de Turnstile, o null si falta alguna (llavors no hi ha captcha) */
export function turnstile(): { siteKey: string; secret: string } | null {
	return env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET ? { siteKey: env.TURNSTILE_SITE_KEY, secret: env.TURNSTILE_SECRET } : null;
}

export const clauBrevo = () => env.BREVO_API_KEY;

/** El token de la galeta de sessió: la nova (__Host-sessio) o, si encara no n'hi ha, l'antiga (sessio). */
export function tokenGaleta(cookies: AstroCookies): string | undefined {
	return cookies.get(GALETA_HOST)?.value ?? cookies.get(GALETA)?.value;
}

export function usuariActual(cookies: AstroCookies) {
	return usuariDeSessio(env.DB, tokenGaleta(cookies));
}

/** Amb https, __Host-sessio (i fora l'antiga); en local, sense https, «sessio» com sempre. */
export function desaGaleta(cookies: AstroCookies, sessio: SessioNova, url: URL) {
	const segura = url.protocol === 'https:';
	if (segura) cookies.delete(GALETA, { path: '/' });
	cookies.set(segura ? GALETA_HOST : GALETA, sessio.token, opcionsGaleta(sessio, segura));
}

export function esborraGaleta(cookies: AstroCookies) {
	cookies.delete(GALETA, { path: '/' });
	cookies.delete(GALETA_HOST, { path: '/' });
}

/** Fa una feina després de respondre (Cloudflare), o l'espera si no es pot (en local). */
export function enSegonPla(locals: object, feina: Promise<unknown>) {
	const context = (locals as { cfContext?: { waitUntil(p: Promise<unknown>): void } }).cfContext;
	if (context) context.waitUntil(feina.catch(() => {}));
	else return feina.catch(() => {});
}

/** Origen dels enllaços dels correus: a producció, sempre el domini bo (no el de la petició). */
export function origenWeb(url: URL): string {
	return import.meta.env.DEV ? url.origin : 'https://aularibit.cat';
}

/** Si la petició que escriu no ve d'aquesta mateixa web, la resposta 403 (defensa en profunditat contra CSRF). Si ve d'aquí, null. */
export function altraWeb(request: Request, url: URL): Response | null {
	return request.headers.get('origin') === url.origin ? null : json({ error: 'Petició d’una altra web.' }, 403);
}

export function json(dades: unknown, estat = 200): Response {
	return new Response(JSON.stringify(dades), {
		status: estat,
		headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
	});
}
