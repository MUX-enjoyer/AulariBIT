// Límits de les peticions que gasten coses: correus (el pla de Brevo és de 300 al dia, i els codis
// d'entrar en surten del mateix sac) i espai a l'R2 (els adjunts).
//
//  - Cada petició que passa deixa una fila a «peticions», amb l'empremta de la IP del dia (la
//    mateixa que el límit del login: no permet recuperar la IP) o el compte, si n'hi ha.
//  - Els límits per IP o compte frenen una persona; el total del dia frena moltes IP alhora. Entre
//    contacte@ i els avisos a l'editor, com a molt 80 correus al dia: en queden 220 per als codis.
//  - La comprovació i l'apunt són un sol INSERT … WHERE, com a demanaAcces: dues peticions alhora
//    no se'l poden saltar.
// Totes les funcions reben la base de dades i l'hora, perquè les proves les puguin controlar.
import { and, desc, eq, gt, inArray, sql } from 'drizzle-orm';
// De acces.ts només se'n fan servir funcions: acces.ts també importa aquest fitxer, i les constants
// d'allà encara no existirien quan s'avaluen les d'aquí.
import { bd, empremtesIp } from './acces';
import { adjunts, peticions } from './bd/esquema';

const MINUT = 60_000;
export const HORA = 60 * MINUT;
const DIA = 24 * HORA;

export type Mena = 'contacte' | 'contribucio' | 'resposta' | 'edicio' | 'avis-editor' | 'correu-inexistent' | 'login';

export interface Limit {
	max: number;
	/** Quanta estona enrere es compten les peticions */
	finestra: number;
	/** Compta les de tothom, no només les d'aquesta IP o compte */
	total?: boolean;
}

/** El correu lliure a contacte@ (el pop-up del Fòrum): per a tothom, amb o sense compte */
export const LIMITS_CONTACTE = {
	senseCompte: [
		{ max: 2, finestra: MINUT },
		{ max: 3, finestra: HORA },
		{ max: 6, finestra: DIA },
		{ max: 40, finestra: DIA, total: true },
	],
	ambCompte: [
		{ max: 2, finestra: MINUT },
		{ max: 5, finestra: HORA },
		{ max: 10, finestra: DIA },
		{ max: 40, finestra: DIA, total: true },
	],
} satisfies Record<string, Limit[]>;

/** Contribucions noves del formulari del Fòrum (amb compte, a més, n'hi ha 5 d'obertes alhora). El
 *  del minut frena els bots: una persona no n'escriu més de dues en un minut. */
export const LIMITS_CONTRIBUCIO: Limit[] = [
	{ max: 2, finestra: MINUT },
	{ max: 5, finestra: HORA },
	{ max: 10, finestra: DIA },
];

/** Respostes als fils del Fòrum (els editors no hi passen: contesten per /api/admin) */
export const LIMITS_RESPOSTA: Limit[] = [
	{ max: 3, finestra: MINUT },
	{ max: 10, finestra: HORA },
	{ max: 30, finestra: DIA },
];

/**
 * Correus d'avís a l'editor (contribució nova o resposta al fil). Si se supera, la contribució es
 * desa igual i només no surt el correu: es veu a /admin.
 */
/** Editar o esborrar la teva resposta (dins dels 15 minuts): una mica més que respondre */
export const LIMITS_EDICIO: Limit[] = [
	{ max: 6, finestra: MINUT },
	{ max: 30, finestra: HORA },
];
export const LIMITS_AVIS_EDITOR: Limit[] = [{ max: 40, finestra: DIA, total: true }];

/**
 * Una espera que creix: la que toca després del grau `n` (1 = el primer), i l'última es repeteix.
 * Les fan servir els correus d'accés (acces.ts) i els correus inexistents (aquí).
 */
export function esperaDelGrau(escala: readonly number[], n: number): number {
	return escala[Math.min(Math.max(n, 1), escala.length) - 1];
}

/**
 * «Inicia sessió» amb correus que no tenen compte (per IP): cada 3, una espera que creix a cada
 * grup (2 min, 5, 10, 30 i, a partir del cinquè grup, 1 hora). Provar correus que no existeixen
 * surt cada cop més car.
 */
export const INEXISTENTS_SEGUITS = 3;
export const ESPERES_INEXISTENTS = [2 * MINUT, 5 * MINUT, 10 * MINUT, 30 * MINUT, HORA];
/** Els correus inexistents més vells que això ja no compten: l'escala es reinicia al cap d'un dia */
export const FINESTRA_INEXISTENTS = DIA;

/** Tots els adjunts junts, a l'R2: per sota dels 10 GB gratuïts, amb marge */
export const ESPAI_MAXIM_ADJUNTS = 8 * 1024 ** 3;

/**
 * Les claus de qui fa la petició: «u:<id>» amb sessió; sense, les empremtes de la IP d'avui i d'ahir
 * (perquè el límit no es reiniciï a mitjanit). La primera és la que es desa.
 */
export async function clausDe(usuari: number | null | undefined, ip: string | undefined, ara = Date.now()): Promise<string[]> {
	if (usuari) return [`u:${usuari}`];
	if (!ip) return ['sense-ip'];
	return empremtesIp(ip, ara);
}

export type ResultatLimit = { ok: true } | { ok: false; segons: number; total: boolean };

/** La condició SQL d'un límit, amb els paràmetres que fa servir a partir del número `primer` */
function filtre(limit: Limit, claus: string[], ara: number, primer: number): { sql: string; params: unknown[] } {
	const params: unknown[] = [ara - limit.finestra];
	let condicio = `mena = ?1 AND moment > ?${primer}`;
	if (!limit.total) condicio += ` AND clau IN (${claus.map((_, i) => `?${primer + 1 + i}`).join(', ')})`;
	if (!limit.total) params.push(...claus);
	return { sql: condicio, params };
}

/**
 * Apunta una petició si cap límit no ho impedeix. Si no hi cap, diu quant cal esperar (el primer
 * moment en què tornarà a haver-hi lloc) i si és el límit de tothom.
 */
export async function apuntaPeticio(d1: D1Database, mena: Mena, claus: string[], limits: Limit[], ara = Date.now()): Promise<ResultatLimit> {
	const params: unknown[] = [mena, claus[0], ara];
	const condicions = limits.map((l) => {
		const f = filtre(l, claus, ara, params.length + 1);
		params.push(...f.params);
		const max = params.push(l.max);
		return `(SELECT count(*) FROM peticions WHERE ${f.sql}) < ?${max}`;
	});
	const resultat = await d1
		.prepare(`INSERT INTO peticions (mena, clau, moment) SELECT ?1, ?2, ?3 WHERE ${condicions.join(' AND ')}`)
		.bind(...params)
		.run();
	if (resultat.meta.changes === 1) return { ok: true };

	// No hi cap: quin límit és i fins quan
	let pitjor: ResultatLimit = { ok: false, segons: 1, total: false };
	for (const l of limits) {
		const f = filtre(l, claus, ara, 2);
		// La petició que fa lloc en sortir de la finestra és la max-èsima més nova
		const fila = await d1
			.prepare(`SELECT moment FROM peticions WHERE ${f.sql} ORDER BY moment DESC LIMIT 1 OFFSET ?${2 + f.params.length}`)
			.bind(mena, ...f.params, l.max - 1)
			.first<{ moment: number }>();
		if (!fila) continue;
		const segons = Math.max(1, Math.ceil((fila.moment + l.finestra - ara) / 1000));
		if (segons > pitjor.segons) pitjor = { ok: false, segons, total: Boolean(l.total) };
	}
	return pitjor;
}

/**
 * Login amb correus que no tenen compte: si els d'avui n'han estat 3 (o 6, o 9…), cal esperar
 * des de l'últim, i cada grup espera més que l'anterior (ESPERES_INEXISTENTS). Torna els segons
 * que falten, o 0 si pot provar.
 */
export async function esperaInexistents(d1: D1Database, claus: string[], ara = Date.now()): Promise<number> {
	const files = await bd(d1)
		.select({ moment: peticions.moment })
		.from(peticions)
		.where(and(eq(peticions.mena, 'correu-inexistent'), inArray(peticions.clau, claus), gt(peticions.moment, ara - FINESTRA_INEXISTENTS)))
		.orderBy(desc(peticions.moment));
	if (files.length === 0 || files.length % INEXISTENTS_SEGUITS !== 0) return 0;
	const falten = files[0].moment + esperaDelGrau(ESPERES_INEXISTENTS, files.length / INEXISTENTS_SEGUITS) - ara;
	return falten > 0 ? Math.ceil(falten / 1000) : 0;
}

export async function apuntaInexistent(d1: D1Database, claus: string[], ara = Date.now()): Promise<void> {
	await bd(d1).insert(peticions).values({ mena: 'correu-inexistent', clau: claus[0], moment: ara });
}

/** Quants bytes ocupen ara tots els adjunts de l'R2 */
export async function espaiAdjunts(d1: D1Database): Promise<number> {
	const [fila] = await bd(d1)
		.select({ total: sql<number>`coalesce(sum(${adjunts.mida}), 0)` })
		.from(adjunts);
	return Number(fila?.total ?? 0);
}

/** «2 minuts», «1 hora»…: el temps d'espera, arrodonit cap amunt i dit en català */
export function digues(segons: number): string {
	if (segons < 60) return segons === 1 ? '1 segon' : `${segons} segons`;
	const minuts = Math.ceil(segons / 60);
	if (minuts < 60) return minuts === 1 ? '1 minut' : `${minuts} minuts`;
	const hores = Math.ceil(minuts / 60);
	return hores === 1 ? '1 hora' : `${hores} hores`;
}

/** El missatge quan no hi cap: el total del dia, o el de la persona */
export function missatgeLimit(r: { segons: number; total: boolean }, que: string): string {
	if (r.total) return 'Avui ja n’hem rebut massa per aquesta via. Torna-ho a provar demà.';
	return `Has enviat massa ${que} en poca estona. Torna-ho a provar d’aquí a ${digues(r.segons)}.`;
}
