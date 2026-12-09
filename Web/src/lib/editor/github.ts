// L'editor web desa els canvis al repositori de GitHub, directament a main: cada «Desa» és un
// commit, i el workflow desplega.yml el publica com qualsevol push (main = producció).
// Tot passa per aquest fitxer, amb el token GITHUB_EDITOR_TOKEN (només aquest repositori).
import { camiEditable } from './camins';

export const REPO = 'MUX-enjoyer/AulariBIT-privat';
export const BRANCA = 'main';
export const WORKFLOW_DESPLEGA = 'desplega.yml';

/** El que li diem a qui no és editor quan falla la connexió amb GitHub (el detall tècnic, només per als editors i a la consola) */
export const EDITOR_NO_FUNCIONA = 'L’editor no funciona ara mateix. Torna-ho a provar més tard o escriu-nos al Fòrum.';

export class ErrorEditor extends Error {
	constructor(
		readonly estat: number,
		missatge: string,
		/** Si el missatge és tècnic, el que ha de veure qui no és editor */
		readonly perATothom?: string,
	) {
		super(missatge);
	}
	/** El missatge segons qui el llegeix */
	per(editor: boolean): string {
		return editor ? this.message : (this.perATothom ?? this.message);
	}
}

/** Text ⇄ base64 amb UTF-8 (atob i btoa només entenen bytes) */
export function aBase64(text: string): string {
	const bytes = new TextEncoder().encode(text);
	let binari = '';
	for (let i = 0; i < bytes.length; i += 0x8000) binari += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
	return btoa(binari);
}

export function deBase64(b64: string): string {
	return new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), (c) => c.charCodeAt(0)));
}

/** Una publicació (workflow desplega.yml): l'última, o la d'un commit concret */
export interface Publicacio {
	estat: 'en-cua' | 'publicant' | 'publicat' | 'error';
	/** Missatge del commit que publica */
	commit: string;
	url: string;
	/** El pas que s'està fent ara o, si ha fallat, el que ha fallat («Compila la web»…) */
	pas?: string;
}

const estatDe = (run: { status: string; conclusion: string | null }): Publicacio['estat'] =>
	run.status === 'completed' ? (run.conclusion === 'success' ? 'publicat' : 'error') : run.status === 'in_progress' ? 'publicant' : 'en-cua';

type Fetch = typeof fetch;

export function clientGithub(token: string, fetcher: Fetch = fetch) {
	async function crida<T = any>(metode: string, cami: string, cos?: unknown): Promise<{ estat: number; dades: T }> {
		const resposta = await fetcher(`https://api.github.com/repos/${REPO}${cami}`, {
			method: metode,
			headers: {
				authorization: `Bearer ${token}`,
				accept: 'application/vnd.github+json',
				'x-github-api-version': '2022-11-28',
				'user-agent': 'aularibit-editor',
				...(cos ? { 'content-type': 'application/json' } : {}),
			},
			body: cos ? JSON.stringify(cos) : undefined,
		});
		const text = await resposta.text();
		let dades: any = null;
		try {
			dades = text ? JSON.parse(text) : null;
		} catch {}
		if (resposta.status === 401 || resposta.status === 403) {
			console.error('[editor] GitHub no accepta el token', resposta.status);
			throw new ErrorEditor(502, 'GitHub no accepta el token de l’editor (GITHUB_EDITOR_TOKEN). Potser ha caducat.', EDITOR_NO_FUNCIONA);
		}
		if (resposta.status >= 500) {
			console.error('[editor] GitHub no respon', resposta.status);
			throw new ErrorEditor(502, `GitHub no respon bé (${resposta.status}). Torna-ho a provar d’aquí a una estona.`, EDITOR_NO_FUNCIONA);
		}
		return { estat: resposta.status, dades };
	}

	return {
		/** Tots els fitxers editables de main */
		async fitxers(): Promise<string[]> {
			const { estat, dades } = await crida('GET', `/git/trees/${BRANCA}?recursive=1`);
			if (estat !== 200) throw new ErrorEditor(502, 'No s’ha pogut llegir la llista de fitxers.');
			return (dades.tree as { path: string; type: string }[])
				.filter((f) => f.type === 'blob' && camiEditable(f.path))
				.map((f) => f.path)
				.sort();
		},

		async llegeix(cami: string): Promise<{ text: string; sha: string }> {
			if (!camiEditable(cami)) throw new ErrorEditor(400, 'Aquest fitxer no es pot editar des d’aquí.');
			const { estat, dades } = await crida('GET', `/contents/${encodeURI(cami)}?ref=${BRANCA}`);
			if (estat === 404) throw new ErrorEditor(404, 'Aquest fitxer no existeix.');
			if (estat !== 200 || typeof dades?.content !== 'string') throw new ErrorEditor(502, 'No s’ha pogut llegir el fitxer.');
			return { text: deBase64(dades.content), sha: dades.sha };
		},

		/** Desa un fitxer a main (un commit). Sense sha, el crea (i falla si ja existeix). Torna el sha del fitxer i el del commit. */
		async desa(cami: string, text: string, sha: string | null, missatge: string): Promise<{ sha: string; commit: string }> {
			if (!camiEditable(cami)) throw new ErrorEditor(400, 'Aquest fitxer no es pot editar des d’aquí.');
			const { estat, dades } = await crida('PUT', `/contents/${encodeURI(cami)}`, {
				message: missatge,
				content: aBase64(text),
				branch: BRANCA,
				...(sha ? { sha } : {}),
			});
			if (estat === 409 || (estat === 422 && !sha)) {
				throw new ErrorEditor(
					409,
					sha
						? 'Aquest fitxer ha canviat des que l’has obert (potser des de l’ordinador). Copia el teu text, torna’l a obrir i aplica-hi els canvis.'
						: 'Ja hi ha un fitxer amb aquest nom.',
				);
			}
			if (estat !== 200 && estat !== 201) throw new ErrorEditor(502, dades?.message ?? 'No s’ha pogut desar.');
			return { sha: dades.content.sha, commit: dades.commit?.sha ?? '' };
		},

		/**
		 * Com va la publicació: la del commit `commit` (si se'n diu un) o l'última. Null si el token no
		 * pot llegir les Actions o si la del commit encara no ha començat (GitHub triga uns segons).
		 */
		async publicacio(commit?: string): Promise<Publicacio | null> {
			const filtre = commit && /^[0-9a-f]{40}$/.test(commit) ? `&head_sha=${commit}` : '';
			const { estat, dades } = await crida('GET', `/actions/workflows/${WORKFLOW_DESPLEGA}/runs?branch=${BRANCA}&per_page=1${filtre}`);
			const run = estat === 200 ? dades.workflow_runs?.[0] : null;
			if (!run) return null;
			const publicacio: Publicacio = {
				estat: estatDe(run),
				commit: String(run.head_commit?.message ?? '').split('\n')[0],
				url: run.html_url,
			};
			// Per a un commit concret, també quin pas fa (o en quin ha fallat): així es pot dir per què
			if (filtre && publicacio.estat !== 'publicat') {
				const feines = await crida('GET', `/actions/runs/${run.id}/jobs`);
				const passos = (feines.estat === 200 ? (feines.dades.jobs ?? []) : []).flatMap((j: any) => j.steps ?? []);
				const pas =
					publicacio.estat === 'error'
						? passos.find((p: any) => p.conclusion === 'failure')
						: passos.find((p: any) => p.status === 'in_progress');
				if (pas?.name) publicacio.pas = String(pas.name);
			}
			return publicacio;
		},
	};
}

export type ClientGithub = ReturnType<typeof clientGithub>;
