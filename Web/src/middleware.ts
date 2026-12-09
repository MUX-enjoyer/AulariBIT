// Capçaleres de seguretat per a les pàgines que es generen al servidor (entra, compte, api).
// Les estàtiques les reben de public/_headers.
import { env } from 'cloudflare:workers';
import { defineMiddleware } from 'astro:middleware';
import { fixaSalIp, GALETA, GALETA_HOST, opcionsGaleta, sessioDeToken } from './lib/acces';

const CAPCALERES: Record<string, string> = {
	'X-Content-Type-Options': 'nosniff',
	'X-Frame-Options': 'DENY',
	'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
	'Strict-Transport-Security': 'max-age=31536000',
	// Només informa (consola del navegador), no bloqueja res: es va estrenyent a mesura que es veu què falla
	'Content-Security-Policy-Report-Only': "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-src https://www.youtube-nocookie.com https://challenges.cloudflare.com; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
	// Cap finestra d'una altra web no es pot comunicar amb la nostra, i ningú de fora d'aularibit.cat no en pot incrustar els fitxers
	'Cross-Origin-Opener-Policy': 'same-origin',
	'Cross-Origin-Resource-Policy': 'same-site',
};

export const onRequest = defineMiddleware(async (context, next) => {
	fixaSalIp(env.IP_SAL);
	// Galeta antiga «sessio» amb https: es passa a __Host-sessio (mateix token i mateixa durada) i s'esborra l'antiga
	const antiga = context.cookies.get(GALETA)?.value;
	if (antiga && context.url.protocol === 'https:' && !context.cookies.has(GALETA_HOST)) {
		const s = await sessioDeToken(env.DB, antiga).catch(() => null);
		if (s) context.cookies.set(GALETA_HOST, antiga, opcionsGaleta(s, true));
		context.cookies.delete(GALETA, { path: '/' });
	}
	const resposta = await next();
	if (context.isPrerendered) return resposta;
	for (const [nom, valor] of Object.entries(CAPCALERES)) {
		if (!resposta.headers.has(nom)) resposta.headers.set(nom, valor);
	}
	if (!resposta.headers.has('Referrer-Policy')) resposta.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	return resposta;
});
