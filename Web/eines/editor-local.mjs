// Editor web en local (npm run dev): si no hi ha GITHUB_EDITOR_TOKEN a .dev.vars, l'API de
// /api/editor llegeix i desa directament els fitxers de l'ordinador (Material/ i les fitxes de les
// assignatures), en lloc de passar per GitHub. Per publicar, commit i push com sempre.
// Només funciona amb astro dev (el servidor de Vite només escolta a localhost).
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ARREL = fileURLToPath(new URL('../../', import.meta.url));

/** Hi ha token a .dev.vars? Llavors l'API normal (amb GitHub) fa la feina. */
function teToken() {
	const vars = join(ARREL, 'Web', '.dev.vars');
	return existsSync(vars) && /^GITHUB_EDITOR_TOKEN\s*=\s*\S/m.test(readFileSync(vars, 'utf8'));
}

const sha = (text) => createHash('sha1').update(text).digest('hex');

function tots(dir) {
	if (!existsSync(dir)) return [];
	return readdirSync(dir).flatMap((nom) => {
		const cami = join(dir, nom);
		return statSync(cami).isDirectory() ? tots(cami) : [relative(ARREL, cami).split(sep).join('/')];
	});
}

function respon(res, estat, dades) {
	res.statusCode = estat;
	res.setHeader('content-type', 'application/json; charset=utf-8');
	res.setHeader('cache-control', 'no-store');
	res.end(JSON.stringify(dades));
}

async function cos(req) {
	let text = '';
	for await (const tros of req) text += tros;
	try {
		return JSON.parse(text);
	} catch {
		return {};
	}
}

/** @returns {import('vite').Plugin} */
export function editorLocal() {
	return {
		name: 'aularibit-editor-local',
		apply: 'serve',
		configureServer(server) {
			server.middlewares.use(async (req, res, next) => {
				const url = new URL(req.url ?? '/', 'http://localhost');
				if (!url.pathname.startsWith('/api/editor/') || teToken()) return next();
				// Només des de l'ordinador mateix: si el servidor s'obre a la xarxa (--host) o algú el
				// fa servir amb un nom que no és el d'aquesta màquina (DNS rebinding), no escriu res
				if (!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.headers.host ?? '')) {
					return respon(res, 403, { error: 'Només es pot fer servir des de localhost.' });
				}
				// Peticions d'una altra web, fora (igual que a l'API de debò)
				if (req.method !== 'GET' && req.headers.origin && new URL(req.headers.origin).host !== req.headers.host) {
					return respon(res, 403, { error: 'Petició d’una altra web.' });
				}
				const accio = url.pathname.slice('/api/editor/'.length);
				try {
					// La mateixa llista que l'API de debò (Node llegeix el TypeScript directament)
					const { camiEditable } = await import('../src/lib/editor/camins.ts');
					if (accio === 'estat') return respon(res, 200, { local: true, publicacio: null });
					if (accio === 'fitxers') {
						const fitxers = [...tots(join(ARREL, 'Material')), ...tots(join(ARREL, 'Web/src/content/assignatures'))].filter(camiEditable).sort();
						return respon(res, 200, { fitxers });
					}
					if (accio === 'fitxer' && req.method === 'GET') {
						const cami = url.searchParams.get('cami') ?? '';
						if (!camiEditable(cami)) return respon(res, 400, { error: 'Aquest fitxer no es pot editar des d’aquí.' });
						const disc = join(ARREL, cami);
						if (!existsSync(disc)) return respon(res, 404, { error: 'Aquest fitxer no existeix.' });
						const text = readFileSync(disc, 'utf8').replace(/\r\n/g, '\n');
						return respon(res, 200, { cami, text, sha: sha(text) });
					}
					if (accio === 'fitxer' && req.method === 'PUT') {
						const { cami, text, sha: anterior } = await cos(req);
						if (!camiEditable(cami) || typeof text !== 'string') return respon(res, 400, { error: 'Petició no vàlida.' });
						const disc = join(ARREL, cami);
						if (existsSync(disc)) {
							const ara = readFileSync(disc, 'utf8').replace(/\r\n/g, '\n');
							if (!anterior) return respon(res, 409, { error: 'Ja hi ha un fitxer amb aquest nom.' });
							if (sha(ara) !== anterior) return respon(res, 409, { error: 'Aquest fitxer ha canviat des que l’has obert. Torna’l a obrir.' });
						}
						mkdirSync(dirname(disc), { recursive: true });
						const net = text.replace(/\r\n/g, '\n');
						// Amb els mateixos salts de línia que tenia el fitxer (a Windows, sovint CRLF)
						const crlf = existsSync(disc) && readFileSync(disc, 'utf8').includes('\r\n');
						writeFileSync(disc, crlf ? net.replace(/\n/g, '\r\n') : net);
						return respon(res, 200, { sha: sha(net) });
					}
					return respon(res, 404, { error: 'No trobat' });
				} catch (error) {
					return respon(res, 500, { error: String(error) });
				}
			});
		},
	};
}
