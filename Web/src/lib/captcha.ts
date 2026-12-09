// Cloudflare Turnstile a /login: només surt quan hi ha molts intents seguits. La web té molt poc
// trànsit, així que els llindars són baixos: una persona normal (demanar el codi, escriure'l, algun
// error) no el veu mai.
//
//  - Per IP: 5 enviaments del formulari en 10 minuts.
//  - Global (tothom junt): 20 en 5 minuts.
// Cada enviament de /login (demanar el codi o escriure'l) deixa una fila a «peticions» amb mena
// «login» (la IP, com a empremta: la mateixa dels altres límits). Sense TURNSTILE_SITE_KEY i
// TURNSTILE_SECRET, el captcha queda desactivat i res d'això es fa servir.
import { and, eq, gt, inArray, sql } from 'drizzle-orm';
import { bd } from './acces';
import { peticions } from './bd/esquema';

const MINUT = 60_000;
export const CAPTCHA_PER_IP = 5;
export const FINESTRA_CAPTCHA_IP = 10 * MINUT;
export const CAPTCHA_GLOBAL = 20;
export const FINESTRA_CAPTCHA_GLOBAL = 5 * MINUT;

export const URL_VERIFICACIO = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** Si cal el captcha, a partir dels intents recents d'aquesta IP i de tothom (lògica pura) */
export function calCaptcha(intentsIp: number, intentsGlobal: number): boolean {
	return intentsIp >= CAPTCHA_PER_IP || intentsGlobal >= CAPTCHA_GLOBAL;
}

/** Quants intents recents hi ha, d'aquestes empremtes d'IP (avui i ahir) i de tothom */
export async function intentsLogin(d1: D1Database, claus: string[], ara = Date.now()): Promise<{ ip: number; global: number }> {
	const [fila] = await bd(d1)
		.select({
			global: sql<number>`coalesce(sum(${peticions.moment} > ${ara - FINESTRA_CAPTCHA_GLOBAL}), 0)`,
			ip: sql<number>`coalesce(sum(${peticions.moment} > ${ara - FINESTRA_CAPTCHA_IP} and ${inArray(peticions.clau, claus)}), 0)`,
		})
		.from(peticions)
		.where(and(eq(peticions.mena, 'login'), gt(peticions.moment, ara - Math.max(FINESTRA_CAPTCHA_IP, FINESTRA_CAPTCHA_GLOBAL))));
	return { ip: Number(fila.ip), global: Number(fila.global) };
}

export async function calCaptchaAra(d1: D1Database, claus: string[], ara = Date.now()): Promise<boolean> {
	const n = await intentsLogin(d1, claus, ara);
	return calCaptcha(n.ip, n.global);
}

export async function apuntaIntentLogin(d1: D1Database, claus: string[], ara = Date.now()): Promise<void> {
	await bd(d1).insert(peticions).values({ mena: 'login', clau: claus[0], moment: ara });
}

/** Pregunta a Cloudflare si la resposta del widget és bona. Si Cloudflare no respon, no (millor demanar-ho un altre cop). */
export async function verificaTurnstile(secret: string, resposta: unknown, ip?: string, peticio: typeof fetch = fetch): Promise<boolean> {
	if (typeof resposta !== 'string' || !resposta || resposta.length > 2048) return false;
	const cos = new URLSearchParams({ secret, response: resposta });
	if (ip) cos.set('remoteip', ip);
	try {
		const r = await peticio(URL_VERIFICACIO, { method: 'POST', body: cos });
		return r.ok && ((await r.json()) as { success?: boolean }).success === true;
	} catch {
		return false;
	}
}
