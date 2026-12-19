// Mesures: com es fa servir cada pàgina, sense galetes ni res desat al navegador i sense cap dada
// de qui mira. Com a visites.ts, només comptadors per pàgina i dia (taula «mesures»).
//
// El navegador (Base.astro) envia a /api/mesura una llista curta del que ha passat a la pàgina:
//   - en obrir-la: d'on ve (una altra pàgina de la web, o el lloc de fora), l'amplada de la
//     pantalla i l'aparença; l'hora la posa el servidor;
//   - mentre s'hi està: fins on ha llegit (25, 50, 75 i 100 %), què clica i què cerca;
//   - en marxar o amagar-la: quanta estona hi ha estat (visible i amb algú al davant).
// Aquí es valida tot el que arriba (normalitza) i se suma a la fila que toca (desa). Res no lliga
// una mesura amb una altra: no hi ha cap identificador de visita ni de persona.
import { and, eq, gte, inArray, like, or, sql } from 'drizzle-orm';
import { bd } from './acces';
import { diaABarcelona } from './avisos';
import { mesures } from './bd/esquema';
import type { Qui } from './visites';

export const MENES = ['temps', 'lectura', 'origen', 'des-de', 'clic', 'cerca', 'pantalla', 'aparenca', 'hora'] as const;
export type Mena = (typeof MENES)[number];

/** Franges de temps a la pàgina, en segons: [nom, fins a] */
export const FRANGES = [
	['<10 s', 10],
	['10–30 s', 30],
	['30 s–1 min', 60],
	['1–3 min', 180],
	['3–10 min', 600],
	['10–30 min', 1800],
	['>30 min', Infinity],
] as const;
/** Més d'una estona no compta: algú s'ha deixat la pestanya oberta */
export const TEMPS_MAXIM = 3600;
export const FITES = ['25', '50', '75', '100'] as const;
export const PANTALLES = ['mobil', 'tauleta', 'ordinador'] as const;
export const APARENCES = ['clar', 'fosc', 'paper', 'confort'] as const;
/** Quantes mesures pot portar un enviament */
export const MAX_MESURES = 40;

export const franja = (segons: number) => FRANGES.find(([, fins]) => segons < fins)![0];

/** Una fila que s'ha de sumar */
export interface Suma {
	mena: Mena;
	clau: string;
	n: number;
	suma: number;
}

/** Només lletres, xifres i la puntuació de sempre; sense correus ni salts de línia */
const textNet = (t: unknown, max: number): string | null => {
	if (typeof t !== 'string') return null;
	const net = t
		.replace(/\([^)]*\)/g, ' ') // «El teu compte (àlies)»: el que va entre parèntesis pot ser de qui mira
		.replace(/\s+/g, ' ')
		.trim()
		.slice(0, max);
	if (!net || net.includes('@') || /\d{6,}/.test(net)) return null;
	return /^[\p{L}\p{N} .,:;!?¿¡'’«»·\-–+*/=<>&%#()[\]{}"_]+$/u.test(net) ? net : null;
};

/** «www.google.com» → «google.com» */
const llocNet = (t: unknown): string | null => {
	if (typeof t !== 'string') return null;
	const lloc = t.toLowerCase().replace(/^(www|m|l|lm|out)\./, '');
	return /^[a-z0-9.-]{1,80}$/.test(lloc) && lloc.includes('.') ? lloc : null;
};

/** On porta un enllaç: una pàgina de la web, un document, un fil del Fòrum o una àncora */
function enllacNet(t: string, valides: ReadonlySet<string>): string {
	if (t.startsWith('#')) return /^#[\p{L}\p{N}_-]{1,60}$/u.test(t) ? t : '#';
	let cami = t.split(/[?#]/)[0];
	try {
		cami = decodeURIComponent(cami);
	} catch {
		return 'altres';
	}
	if (cami.length > 1) cami = cami.replace(/\/+$/, '');
	if (valides.has(cami)) return cami;
	if (/^\/documents\/[\w.-]{1,80}$/.test(cami)) return cami;
	if (/^\/forum\/\d+$/.test(cami)) return '/forum/fil';
	const fixa = ['/login', '/compte', '/projecte', '/editor', '/admin', '/benvinguda'].find((p) => cami === p || cami.startsWith(`${p}/`));
	return fixa ?? 'altres';
}

/** Què s'ha clicat: «a:/camí», «x:lloc.com», «#àncora» o «b:Text del botó» */
export function clicNet(t: unknown, cami: string, valides: ReadonlySet<string>): string | null {
	if (typeof t !== 'string' || t.length > 300) return null;
	if (t.startsWith('a:')) return `a:${enllacNet(t.slice(2), valides)}`;
	if (t.startsWith('#')) return enllacNet(t, valides);
	if (t.startsWith('x:')) {
		const lloc = llocNet(t.slice(2));
		return lloc ? `x:${lloc}` : null;
	}
	if (t.startsWith('b:')) {
		// Al Fòrum, el text dels botons pot ser d'un fil privat: només es compta que s'hi ha clicat
		if (cami === '/forum' || cami.startsWith('/forum/')) return 'b:(botó del Fòrum)';
		const text = textNet(t.slice(2), 60);
		return text ? `b:${text}` : null;
	}
	return null;
}

/**
 * Converteix el que envia el navegador en les sumes que cal fer. El que no és vàlid es descarta
 * sense dir res. «cami» ha de ser ja un camí net (visites.camiNet).
 */
export function normalitza(cos: unknown, cami: string, valides: ReadonlySet<string>, ara = new Date()): Suma[] {
	if (!cos || typeof cos !== 'object' || !Array.isArray((cos as { e?: unknown }).e)) return [];
	const sumes = new Map<string, Suma>();
	const afegeix = (mena: Mena, clau: string, n = 1, suma = 0) => {
		const k = `${mena}\u0000${clau}`;
		const s = sumes.get(k);
		if (s) {
			s.n += n;
			s.suma += suma;
		} else sumes.set(k, { mena, clau, n, suma });
	};
	let obertura = false;
	for (const e of (cos as { e: unknown[] }).e.slice(0, MAX_MESURES)) {
		if (!e || typeof e !== 'object') continue;
		const { m, c, s } = e as { m?: unknown; c?: unknown; s?: unknown };
		const segons = typeof s === 'number' && Number.isFinite(s) ? Math.max(0, Math.min(Math.round(s), TEMPS_MAXIM)) : 0;
		switch (m) {
			case 'temps':
				// La primera vegada que s'amaga la pàgina, una vista amb la seva franja; si s'hi torna,
				// només s'hi suma l'estona («+»), perquè la mitjana no compti dues vistes
				if (c === 'primer') afegeix('temps', franja(segons), 1, segons);
				else if (c === 'mes' && segons > 0) afegeix('temps', '+', 0, segons);
				break;
			case 'lectura':
				if (FITES.includes(c as (typeof FITES)[number])) afegeix('lectura', c as string);
				break;
			case 'origen': {
				obertura = true;
				if (c === 'directe') afegeix('origen', 'directe');
				else if (typeof c === 'string' && c.startsWith('campanya:')) {
					const nom = c.slice(9).toLowerCase();
					if (/^[\w.-]{1,40}$/.test(nom)) afegeix('origen', `campanya:${nom}`);
				} else {
					const lloc = llocNet(c);
					if (lloc) afegeix('origen', lloc);
				}
				break;
			}
			case 'des-de': {
				obertura = true;
				if (typeof c !== 'string') break;
				const de = enllacNet(c, valides);
				afegeix('des-de', de.startsWith('#') ? cami : de);
				break;
			}
			case 'clic': {
				const clau = clicNet(c, cami, valides);
				if (clau) afegeix('clic', clau);
				break;
			}
			case 'cerca': {
				const q = textNet(typeof c === 'string' ? c.toLowerCase() : c, 40);
				if (q) afegeix('cerca', q, 1, Math.min(segons, 999));
				break;
			}
			case 'pantalla':
				if (PANTALLES.includes(c as (typeof PANTALLES)[number])) afegeix('pantalla', c as string);
				break;
			case 'aparenca':
				if (APARENCES.includes(c as (typeof APARENCES)[number])) afegeix('aparenca', c as string);
				break;
		}
	}
	// L'hora, només una vegada per vista (amb les dades d'obertura), en hora de Barcelona
	if (obertura) afegeix('hora', horaABarcelona(ara));
	return [...sumes.values()];
}

export function horaABarcelona(ara: Date): string {
	const h = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hour: '2-digit', hourCycle: 'h23' }).format(ara);
	return h.padStart(2, '0');
}

/** Suma totes les mesures d'un enviament, en un sol viatge a la base de dades */
export async function desa(d1: D1Database, cami: string, sumes: Suma[], qui: Qui, ara = new Date()): Promise<void> {
	if (!sumes.length) return;
	const dia = diaABarcelona(ara);
	const sentencia = d1.prepare(
		`INSERT INTO mesures (dia, cami, mena, clau, qui, n, suma) VALUES (?, ?, ?, ?, ?, ?, ?)
		 ON CONFLICT (dia, cami, mena, clau, qui) DO UPDATE SET n = n + excluded.n, suma = suma + excluded.suma`,
	);
	await d1.batch(sumes.map((s) => sentencia.bind(dia, cami, s.mena, s.clau, qui, s.n, s.suma)));
}

// ---- Consultes per al taulell ------------------------------------------------------

export interface Filtre {
	desde: string;
	assignatura?: string | null;
	quis: readonly Qui[];
}

function on(f: Filtre, mena: Mena, cami?: string, clau?: string) {
	return and(
		eq(mesures.mena, mena),
		gte(mesures.dia, f.desde),
		inArray(mesures.qui, f.quis.length ? [...f.quis] : ['cap' as Qui]),
		f.assignatura ? or(eq(mesures.cami, `/${f.assignatura}`), like(mesures.cami, `/${f.assignatura}/%`)) : undefined,
		cami ? eq(mesures.cami, cami) : undefined,
		clau ? eq(mesures.clau, clau) : undefined,
	);
}

const n = sql<number>`sum(${mesures.n})`;
const suma = sql<number>`sum(${mesures.suma})`;
const xifres = (f: { n: unknown; suma: unknown }) => ({ n: Number(f.n) || 0, suma: Number(f.suma) || 0 });

/** Les claus d'una mena (p. ex. d'on venen), sumades; opcionalment, només d'una pàgina */
export async function perClau(d1: D1Database, mena: Mena, f: Filtre, cami?: string) {
	const files = await bd(d1)
		.select({ clau: mesures.clau, n, suma })
		.from(mesures)
		.where(on(f, mena, cami))
		.groupBy(mesures.clau);
	return files.map((x) => ({ clau: x.clau, ...xifres(x) })).sort((a, b) => b.n - a.n || b.suma - a.suma);
}

/** Les pàgines on hi ha aquesta mena (i clau), sumades */
export async function perCami(d1: D1Database, mena: Mena, f: Filtre, clau?: string) {
	const files = await bd(d1)
		.select({ cami: mesures.cami, n, suma })
		.from(mesures)
		.where(on(f, mena, undefined, clau))
		.groupBy(mesures.cami);
	return files.map((x) => ({ cami: x.cami, ...xifres(x) })).sort((a, b) => b.n - a.n);
}

/** Cada parella pàgina–clau (p. ex. què es clica a cada pàgina) */
export async function perCamiIClau(d1: D1Database, mena: Mena, f: Filtre) {
	const files = await bd(d1)
		.select({ cami: mesures.cami, clau: mesures.clau, n, suma })
		.from(mesures)
		.where(on(f, mena))
		.groupBy(mesures.cami, mesures.clau);
	return files.map((x) => ({ cami: x.cami, clau: x.clau, ...xifres(x) })).sort((a, b) => b.n - a.n);
}

/**
 * On van des d'una pàgina: les pàgines on s'ha arribat amb aquesta de «des-de». No es filtra
 * per assignatura (pots sortir de PAR cap a la portada).
 */
export async function capOnVan(d1: D1Database, cami: string, f: Filtre) {
	return perCami(d1, 'des-de', { ...f, assignatura: null }, cami);
}

/** Per a cada pàgina: les vistes mesurades, l'estona, les fites de lectura, les entrades i les sortides cap a una altra pàgina */
export async function resumPerPagina(d1: D1Database, f: Filtre) {
	const [temps, lectura, entrades, sortides] = await Promise.all([
		perCami(d1, 'temps', f),
		perCamiIClau(d1, 'lectura', f),
		perCami(d1, 'origen', f),
		// «des-de» és a la pàgina d'arribada; la de sortida és la clau
		bd(d1)
			.select({ clau: mesures.clau, n })
			.from(mesures)
			.where(on({ ...f, assignatura: null }, 'des-de'))
			.groupBy(mesures.clau),
	]);
	const resum = new Map<string, { mesurades: number; segons: number; fites: Record<string, number>; entrades: number; seguents: number }>();
	const de = (cami: string) => {
		let r = resum.get(cami);
		if (!r) resum.set(cami, (r = { mesurades: 0, segons: 0, fites: {}, entrades: 0, seguents: 0 }));
		return r;
	};
	for (const t of temps) Object.assign(de(t.cami), { mesurades: t.n, segons: t.suma });
	for (const l of lectura) de(l.cami).fites[l.clau] = l.n;
	for (const e of entrades) de(e.cami).entrades = e.n;
	for (const s of sortides) if (resum.has(s.clau)) resum.get(s.clau)!.seguents = Number(s.n) || 0;
	return resum;
}
