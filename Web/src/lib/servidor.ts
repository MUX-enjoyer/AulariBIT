// Ajudants per a les pàgines i l'API que es generen al servidor (prerender = false).
import { env } from 'cloudflare:workers';
import type { AstroCookies } from 'astro';
import { GALETA, opcionsGaleta, usuariDeSessio, type SessioNova } from './acces';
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

/** Correus que poden fer servir l'editor (EDITORS, a wrangler.jsonc, separats per comes). */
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

export const clauBrevo = () => env.BREVO_API_KEY;

export function usuariActual(cookies: AstroCookies) {
	return usuariDeSessio(env.DB, cookies.get(GALETA)?.value);
}

export function desaGaleta(cookies: AstroCookies, sessio: SessioNova, url: URL) {
	cookies.set(GALETA, sessio.token, opcionsGaleta(sessio, url.protocol === 'https:'));
}

export function esborraGaleta(cookies: AstroCookies) {
	cookies.delete(GALETA, { path: '/' });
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

export function json(dades: unknown, estat = 200): Response {
	return new Response(JSON.stringify(dades), {
		status: estat,
		headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
	});
}
