// Qui ets, vist des del navegador. Les pàgines de contingut són estàtiques: la capçalera, els
// botons dels capítols i les barres de progrés s'omplen amb això.
// Una sola petició a /api/jo per pàgina, per molta gent que la demani: la promesa es guarda.
// Quan canvies alguna cosa, crida «apunta» (si ja saps el resultat) o «refresca» (si no).

export interface Continua {
	titol: string;
	ruta: string;
	on: string;
	tema?: string;
	num?: string;
}

export interface Jo {
	/** Si hi ha sessió oberta */
	usuari: boolean;
	/** Si els comptes funcionen (hi ha clau de correu). Si és false, no cal convidar ningú a entrar. */
	comptes: boolean;
	/** Si pots entrar a /admin i a l'editor */
	editor: boolean;
	correu?: string;
	alies?: string | null;
	/** Aparença desada al compte (lib/aparenca.ts) */
	aparenca?: string | null;
	/** Opcions d'accessibilitat desades al compte, en JSON (lib/accessibilitat.ts) */
	accessibilitat?: string | null;
	/** Identificadors «assignatura/tema/capitol» */
	llegits: string[];
	desats: string[];
	/** Slugs de les assignatures que curses */
	cursant: string[];
	continua?: Continua | null;
	/** Converses i propostes amb una resposta que encara no has mirat */
	respostesNoves?: number;
}

const BUIT: Jo = { usuari: false, comptes: false, editor: false, llegits: [], desats: [], cursant: [] };

let promesa: Promise<Jo> | null = null;
const escoltants = new Set<(jo: Jo) => void>();

/** Qui ets. Si l'API no respon (en local sense servidor, o sense connexió), fa com si no hi fossis. */
export function jo(): Promise<Jo> {
	promesa ??= fetch('/api/jo', { headers: { accept: 'application/json' } })
		.then((r) => (r.ok ? (r.json() as Promise<Jo>) : BUIT))
		.catch(() => BUIT);
	return promesa;
}

/** Fa que la pròxima crida a jo() torni a preguntar-ho al servidor, i avisa tothom. */
export async function refresca(): Promise<Jo> {
	promesa = null;
	const nou = await jo();
	escoltants.forEach((f) => f(nou));
	return nou;
}

/** Canvia el que ja sabem sense tornar a preguntar (després d'un POST que ha anat bé). */
export async function apunta(canvi: (jo: Jo) => void): Promise<Jo> {
	const actual = await jo();
	canvi(actual);
	escoltants.forEach((f) => f(actual));
	return actual;
}

/** Avisa'm cada vegada que canviï alguna cosa (i ara mateix, amb el que ja sabem). */
export function escolta(f: (jo: Jo) => void): void {
	escoltants.add(f);
	jo().then(f);
}
