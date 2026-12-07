// Capçaleres de seguretat per a les pàgines que es generen al servidor (entra, compte, api).
// Les estàtiques les reben de public/_headers.
import { defineMiddleware } from 'astro:middleware';

const CAPCALERES: Record<string, string> = {
	'X-Content-Type-Options': 'nosniff',
	'X-Frame-Options': 'DENY',
	'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
	'Strict-Transport-Security': 'max-age=31536000',
};

export const onRequest = defineMiddleware(async (context, next) => {
	const resposta = await next();
	if (context.isPrerendered) return resposta;
	for (const [nom, valor] of Object.entries(CAPCALERES)) {
		if (!resposta.headers.has(nom)) resposta.headers.set(nom, valor);
	}
	if (!resposta.headers.has('Referrer-Policy')) resposta.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	return resposta;
});
