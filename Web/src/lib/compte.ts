// La zona d'usuari: àlies, avisos per correu, assignatures que curses i capítols desats.
// Com a acces.ts, totes les funcions reben la base de dades i l'hora, perquè les proves les puguin
// controlar, i cap no confia en el que arriba del navegador: tot es neteja aquí.
import { and, eq, inArray } from 'drizzle-orm';
import type { BatchItem } from 'drizzle-orm/batch';
import { bd, capitolsLlegits, type Usuari } from './acces';
import { contribucions, cursant, desats, exercicis, missatges, propostes, usuaris } from './bd/esquema';

/** Un àlies curt, prou per reconèixer algú sense ser un nom i cognoms. */
export const MAX_ALIES = 24;
export const MIN_ALIES = 1;

/**
 * Neteja un àlies. Retorna null si l'usuari no en vol («un lector»), i undefined si no serveix.
 * Només lletres, xifres, punts, guions i espais senzills: res que pugui semblar codi o un enllaç.
 */
export function netejaAlies(entrada: unknown): string | null | undefined {
	if (entrada === null || entrada === undefined) return null;
	if (typeof entrada !== 'string') return undefined;
	const alies = entrada.trim().replace(/\s+/g, ' ');
	if (alies === '') return null;
	if (alies.length < MIN_ALIES || alies.length > MAX_ALIES) return undefined;
	return /^[\p{L}\p{N}][\p{L}\p{N} ._-]*$/u.test(alies) ? alies : undefined;
}

/** L'error quan l'àlies no serveix (a /compte i a «Crea un compte») */
export const MAL_ALIES = `L’àlies pot tenir fins a ${MAX_ALIES} caràcters i només pot portar lletres, xifres, espais, punts, guions i guions baixos.`;

/** L'àlies és obligatori: és el nom amb què surts a la web (i el de la salutació de /compte) */
export const FALTA_ALIES = 'Escriu un àlies: és el nom amb què surts a la web.';

/** Com surt algú a un commit o a un capítol quan no s'ha posat àlies. */
export const SENSE_ALIES = 'un lector';

export const comSurt = (alies: string | null | undefined) => alies ?? SENSE_ALIES;

export interface Perfil {
	correu: string;
	creat: number;
	alies: string | null;
	avisosRelacionats: boolean;
	avisosExterns: boolean;
	/** Aparença desada al compte (lib/aparenca.ts); null si no n'ha triat cap */
	aparenca: string | null;
	/** Opcions d'accessibilitat desades al compte (lib/accessibilitat.ts, en JSON); null si cap */
	accessibilitat: string | null;
	/** Com li agradaria col·laborar (COLLABORA); null si de moment no */
	collabora: string | null;
	collaboraAltres: string | null;
}

/** Les maneres de col·laborar que es pregunten a /benvinguda. «Altres» porta un text lliure. */
export const COLLABORA = {
	apunts: 'Escriure o revisar apunts',
	web: 'Programar o dissenyar la web',
	altres: 'Una altra cosa',
} as const;
export type Collabora = keyof typeof COLLABORA;
export const MAX_COLLABORA_ALTRES = 120;

/** Neteja la tria de col·laborar: null si de moment no (o si no és cap de les opcions). */
export function netejaCollabora(valor: unknown, text: unknown): { collabora: Collabora | null; collaboraAltres: string | null } {
	const collabora = typeof valor === 'string' && valor in COLLABORA ? (valor as Collabora) : null;
	const net = typeof text === 'string' ? text.trim().replace(/\s+/g, ' ').slice(0, MAX_COLLABORA_ALTRES) : '';
	return { collabora, collaboraAltres: collabora === 'altres' && net ? net : null };
}

export async function perfil(d1: D1Database, usuari: number): Promise<Perfil | null> {
	const [fila] = await bd(d1)
		.select({
			correu: usuaris.correu,
			creat: usuaris.creat,
			alies: usuaris.alies,
			avisosRelacionats: usuaris.avisosRelacionats,
			avisosExterns: usuaris.avisosExterns,
			aparenca: usuaris.aparenca,
			accessibilitat: usuaris.accessibilitat,
			collabora: usuaris.collabora,
			collaboraAltres: usuaris.collaboraAltres,
		})
		.from(usuaris)
		.where(eq(usuaris.id, usuari))
		.limit(1);
	return fila ?? null;
}

/** Canvia només el que es passa: el que no hi és, es queda com estava. */
export async function desaPerfil(
	d1: D1Database,
	usuari: number,
	canvis: {
		alies?: string | null;
		avisosRelacionats?: boolean;
		avisosExterns?: boolean;
		aparenca?: string;
		accessibilitat?: string;
		collabora?: Collabora | null;
		collaboraAltres?: string | null;
	},
): Promise<void> {
	const set: Record<string, unknown> = {};
	if ('alies' in canvis) set.alies = canvis.alies;
	if (typeof canvis.avisosRelacionats === 'boolean') set.avisosRelacionats = canvis.avisosRelacionats;
	if (typeof canvis.avisosExterns === 'boolean') set.avisosExterns = canvis.avisosExterns;
	if (typeof canvis.aparenca === 'string') set.aparenca = canvis.aparenca;
	if (typeof canvis.accessibilitat === 'string') set.accessibilitat = canvis.accessibilitat;
	if ('collabora' in canvis) set.collabora = canvis.collabora;
	if ('collaboraAltres' in canvis) set.collaboraAltres = canvis.collaboraAltres;
	if (Object.keys(set).length === 0) return;
	await bd(d1).update(usuaris).set(set).where(eq(usuaris.id, usuari));
}

// Assignatures que curso ------------------------------------------------

/** Quantes assignatures es poden cursar alhora: amb més, això deixa de voler dir res. */
export const MAX_CURSANT = 12;

export async function assignaturesCursant(d1: D1Database, usuari: number): Promise<string[]> {
	const files = await bd(d1)
		.select({ assignatura: cursant.assignatura })
		.from(cursant)
		.where(eq(cursant.usuari, usuari))
		.orderBy(cursant.afegit, cursant.id);
	return files.map((f) => f.assignatura);
}

/**
 * Deixa la llista exactament com diu `slugs`, i en aquest ordre (a /compte es poden reordenar).
 * L'ordre es guarda a `afegit`: la primera porta `ara`, la segona `ara + 1`… Qui valida que els
 * slugs existeixin és l'endpoint, que és qui coneix el contingut.
 */
export async function desaCursant(d1: D1Database, usuari: number, slugs: string[], ara = Date.now()): Promise<void> {
	const vol = [...new Set(slugs)].slice(0, MAX_CURSANT);
	const db = bd(d1);
	const te = await assignaturesCursant(d1, usuari);
	const treure = te.filter((s) => !vol.includes(s));
	const feines: BatchItem<'sqlite'>[] = [];
	if (treure.length > 0) {
		feines.push(db.delete(cursant).where(and(eq(cursant.usuari, usuari), inArray(cursant.assignatura, treure))));
	}
	vol.forEach((assignatura, i) => {
		feines.push(
			te.includes(assignatura)
				? db
						.update(cursant)
						.set({ afegit: ara + i })
						.where(and(eq(cursant.usuari, usuari), eq(cursant.assignatura, assignatura)))
				: db.insert(cursant).values({ usuari, assignatura, afegit: ara + i }),
		);
	});
	if (feines.length === 0) return;
	await db.batch(feines as [BatchItem<'sqlite'>, ...BatchItem<'sqlite'>[]]);
}

// Desa per a després ----------------------------------------------------

export async function capitolsDesats(d1: D1Database, usuari: number): Promise<{ capitol: string; desatEl: number }[]> {
	return bd(d1)
		.select({ capitol: desats.capitol, desatEl: desats.desatEl })
		.from(desats)
		.where(eq(desats.usuari, usuari))
		.orderBy(desats.desatEl);
}

/** Desa o treu un capítol de la llista. L'identificador ha de ser «assignatura/tema/capitol». */
export async function desaCapitol(d1: D1Database, usuari: number, capitol: string, desat: boolean, ara = Date.now()): Promise<void> {
	const db = bd(d1);
	if (desat) {
		await db
			.insert(desats)
			.values({ usuari, capitol, desatEl: ara })
			.onConflictDoNothing({ target: [desats.usuari, desats.capitol] });
	} else {
		await db.delete(desats).where(and(eq(desats.usuari, usuari), eq(desats.capitol, capitol)));
	}
}

// Descarrega les meves dades --------------------------------------------

/**
 * Tot el que la web sap d'aquest usuari, en un objecte que es pot desar com a JSON.
 * És el dret d'accés de l'RGPD: si hi afegeixes una taula nova amb dades d'usuari, afegeix-la aquí.
 */
export async function dadesDelUsuari(d1: D1Database, usuari: Usuari) {
	const db = bd(d1);
	const [jo, llegits, guardats, cursa, meves, contrib, lesMeves, practiques] = await Promise.all([
		perfil(d1, usuari.id),
		capitolsLlegits(d1, usuari.id),
		capitolsDesats(d1, usuari.id),
		assignaturesCursant(d1, usuari.id),
		db
			.select({ id: propostes.id, cami: propostes.cami, nota: propostes.nota, estat: propostes.estat, resposta: propostes.resposta, creat: propostes.creat })
			.from(propostes)
			.where(eq(propostes.usuari, usuari.id))
			.orderBy(propostes.creat),
		db
			.select({
				id: contribucions.id,
				tipus: contribucions.tipus,
				assumpte: contribucions.assumpte,
				cos: contribucions.cos,
				estat: contribucions.estat,
				creat: contribucions.creat,
			})
			.from(contribucions)
			.where(eq(contribucions.usuari, usuari.id))
			.orderBy(contribucions.creat),
		// Tot el que has escrit als fils (també als dels altres, al Fòrum)
		db
			.select({ contribucio: missatges.contribucio, cos: missatges.cos, creat: missatges.creat })
			.from(missatges)
			.where(eq(missatges.autor, usuari.id))
			.orderBy(missatges.creat),
		// Com t'han anat els exercicis de les pràctiques
		db
			.select({ practica: exercicis.practica, exercici: exercicis.exercici, estat: exercicis.estat, moment: exercicis.moment })
			.from(exercicis)
			.where(eq(exercicis.usuari, usuari.id))
			.orderBy(exercicis.practica, exercicis.exercici),
	]);

	const fils =
		contrib.length === 0
			? []
			: await db
					.select({
						contribucio: missatges.contribucio,
						deAdmin: missatges.deAdmin,
						autor: missatges.autor,
						cos: missatges.cos,
						creat: missatges.creat,
					})
					.from(missatges)
					.where(
						inArray(
							missatges.contribucio,
							contrib.map((c) => c.id),
						),
					)
					.orderBy(missatges.creat);

	return {
		generat: new Date().toISOString(),
		compte: jo && { ...jo, creat: new Date(jo.creat).toISOString() },
		assignaturesCursant: cursa,
		capitolsFets: llegits.map((c) => ({ capitol: c.capitol, quan: new Date(c.llegitEl).toISOString() })),
		capitolsDesats: guardats.map((c) => ({ capitol: c.capitol, quan: new Date(c.desatEl).toISOString() })),
		exercicis: practiques.map((e) => ({ practica: e.practica, exercici: e.exercici + 1, estat: e.estat, quan: new Date(e.moment).toISOString() })),
		propostes: meves.map((p) => ({ ...p, creat: new Date(p.creat).toISOString() })),
		contribucions: contrib.map((c) => ({
			...c,
			creat: new Date(c.creat).toISOString(),
			respostes: fils
				.filter((m) => m.contribucio === c.id)
				.map((m) => ({
					de: m.deAdmin ? 'AulariBIT' : m.autor !== null && m.autor !== usuari.id ? 'algú de la Comunitat' : 'tu',
					cos: m.cos,
					creat: new Date(m.creat).toISOString(),
				})),
		})),
		// El que has contestat als fils dels altres, al Fòrum
		respostesAlForum: lesMeves
			.filter((m) => !contrib.some((c) => c.id === m.contribucio))
			.map((m) => ({ fil: m.contribucio, cos: m.cos, creat: new Date(m.creat).toISOString() })),
		// Això no hi és a propòsit: mai desem la teva IP, ni el token de la sessió, ni els codis d'accés.
		queNoDesem: ['la teva adreça IP', 'els codis i els enllaços d’accés (només n’hi ha el resum criptogràfic)'],
	};
}
