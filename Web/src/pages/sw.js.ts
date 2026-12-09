// Service worker (/sw.js). Es genera en compilar perquè cada publicació tingui una versió
// pròpia: així, quan s'activa, esborra la memòria cau de l'anterior i no creix sense fi.
import type { APIRoute } from 'astro';

const VERSIO = `aularibit-${__VERSIO_BUILD__}`;

const CODI = String.raw`// Service worker d'AulariBIT: permet llegir sense connexió les pàgines que ja has visitat.
// - Pàgines: primer la xarxa; si no n'hi ha, la còpia desada; si tampoc, /sense-connexio.
// - Fitxers de /_astro (CSS, JS, fonts; el nom canvia si canvien): de la còpia desada.
// - L'API, les pàgines de compte, l'entrada, l'editor, l'administració i els fils del Fòrum no es desen mai,
//   ni cap resposta amb cache-control no-store o private. En tancar sessió, /compte esborra aquesta memòria cau.
// - Cada publicació té una versió nova: en activar-se, esborra les còpies de l'anterior.
const VERSIO = '__VERSIO__';
const INICIALS = [
	'/',
	'/sense-connexio',
	'/favicon.svg',
	'/favicon.ico',
	'/marca/aularibit-imagotip-clar.svg',
	'/marca/aularibit-imagotip-fosc.svg',
	'/marca/aularibit-isotip-clar.svg',
	'/marca/aularibit-isotip-fosc.svg',
	'/marca/favicon-clar.svg',
	'/marca/favicon-fosc.svg',
];
const MAI = [/^\/api\//, /^\/entra/, /^\/compte/, /^\/login/, /^\/editor/, /^\/admin/, /^\/estat/, /^\/forum\//, /^\/benvinguda/];

self.addEventListener('install', (e) => {
	e.waitUntil(caches.open(VERSIO).then((c) => c.addAll(INICIALS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
	e.waitUntil(
		caches
			.keys()
			.then((claus) => Promise.all(claus.filter((k) => k !== VERSIO).map((k) => caches.delete(k))))
			.then(() => self.clients.claim()),
	);
});

self.addEventListener('fetch', (e) => {
	const peticio = e.request;
	if (peticio.method !== 'GET') return;
	const url = new URL(peticio.url);
	if (url.origin !== location.origin || MAI.some((re) => re.test(url.pathname))) return;

	if (url.pathname.startsWith('/_astro/')) {
		e.respondWith(
			caches.match(peticio).then(
				(desat) =>
					desat ||
					fetch(peticio).then((resposta) => {
						if (resposta.ok) {
							const copia = resposta.clone();
							caches.open(VERSIO).then((c) => c.put(peticio, copia));
						}
						return resposta;
					}),
			),
		);
		return;
	}

	e.respondWith(
		fetch(peticio)
			.then((resposta) => {
				// Una resposta redirigida no es pot fer servir per a una navegació: no es desa
				if (resposta.ok && resposta.type === 'basic' && !resposta.redirected && !/no-store|private/.test(resposta.headers.get('cache-control') || '')) {
					const copia = resposta.clone();
					caches.open(VERSIO).then((c) => c.put(peticio, copia));
				}
				return resposta;
			})
			.catch(async () => {
				const desat = await caches.match(peticio);
				if (desat) return desat;
				if (peticio.mode === 'navigate') return (await caches.match('/sense-connexio')) || Response.error();
				return Response.error();
			}),
	);
});
`.replace('__VERSIO__', VERSIO);

export const GET: APIRoute = () =>
	new Response(CODI, { headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-cache' } });
