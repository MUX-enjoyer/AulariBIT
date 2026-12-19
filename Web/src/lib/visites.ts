// Visites: un comptador per pàgina, dia i tipus de visita (sense compte, amb compte o editor),
// sense galetes ni cap dada de qui mira. El navegador avisa /api/visita en obrir una pàgina
// (Base.astro) i aquí se suma 1 a la fila que toca. /estat ho llegeix per dia i per pàgina.
// Com a compte.ts, les funcions reben la base de dades i l'hora, perquè les proves les controlin.
import { and, gte, like, or, eq, sql } from 'drizzle-orm';
import { bd } from './acces';
import { diaABarcelona } from './avisos';
import { visites } from './bd/esquema';

/** Pàgines fixes que es compten, a més de les assignatures, els temes i els capítols */
export const PAGINES_FIXES = ['/', '/llegat', '/llegat/especialitat-computacio', '/forum', '/projecte', '/privacitat', '/RogeR_Bitlloch'];

/**
 * El camí net d'una pàgina, o null si no s'ha de comptar: sense paràmetres ni barra final, i
 * només si és una pàgina que existeix (`valides`). Així ningú pot omplir la taula de brossa.
 */
export function camiNet(entrada: unknown, valides: ReadonlySet<string>): string | null {
	if (typeof entrada !== 'string' || entrada.length > 300) return null;
	let cami = entrada.trim().split(/[?#]/)[0];
	try {
		cami = decodeURIComponent(cami);
	} catch {
		return null;
	}
	if (cami.length > 1) cami = cami.replace(/\/+$/, '');
	return valides.has(cami) ? cami : null;
}

/** Qui mira: sense sessió, amb sessió o un editor. No se'n desa res més (ni quin compte). */
export type Qui = (typeof visites.$inferSelect)['qui'];
export const QUIS: readonly Qui[] = ['anonim', 'usuari', 'editor'];
/** Vistes de cada tipus */
export type Recompte = Record<Qui, number>;
export const zero = (): Recompte => ({ anonim: 0, usuari: 0, editor: 0 });
/** Els tipus que es compten si no se'n tria cap altre: tots menys els editors */
export const QUIS_PER_DEFECTE: readonly Qui[] = ['anonim', 'usuari'];
/** El total d'un recompte, comptant només aquests tipus */
export const totalDe = (r: Recompte, quis: readonly Qui[] = QUIS_PER_DEFECTE) => quis.reduce((t, q) => t + r[q], 0);

/** Suma una visita a aquesta pàgina avui (en hora de Barcelona) */
export async function comptaVisita(d1: D1Database, cami: string, ara = new Date(), qui: Qui = 'anonim'): Promise<void> {
	await bd(d1)
		.insert(visites)
		.values({ dia: diaABarcelona(ara), cami, qui, vistes: 1 })
		.onConflictDoUpdate({ target: [visites.dia, visites.cami, visites.qui], set: { vistes: sql`${visites.vistes} + 1` } });
}

/** El dia de fa n dies, «AAAA-MM-DD» */
export function diaDeFa(dies: number, ara = new Date()): string {
	return diaABarcelona(new Date(ara.getTime() - dies * 24 * 3600 * 1000));
}

/** Filtre per assignatura: la seva pàgina i tot el que hi penja */
function deLAssignatura(slug: string | null) {
	return slug ? or(eq(visites.cami, `/${slug}`), like(visites.cami, `/${slug}/%`)) : undefined;
}

/** Les tres sumes (una per tipus), per a un select agrupat */
const sumes = {
	anonim: sql<number>`sum(case when ${visites.qui} = 'anonim' then ${visites.vistes} else 0 end)`,
	usuari: sql<number>`sum(case when ${visites.qui} = 'usuari' then ${visites.vistes} else 0 end)`,
	editor: sql<number>`sum(case when ${visites.qui} = 'editor' then ${visites.vistes} else 0 end)`,
};
const recompte = (f: { anonim: unknown; usuari: unknown; editor: unknown }): Recompte => ({
	anonim: Number(f.anonim) || 0,
	usuari: Number(f.usuari) || 0,
	editor: Number(f.editor) || 0,
});

/** Visites de cada dia des de `desde` (inclòs), per tipus. Els dies sense cap visita no hi surten. */
export async function visitesPerDia(d1: D1Database, desde: string, assignatura: string | null = null) {
	const files = await bd(d1)
		.select({ dia: visites.dia, ...sumes })
		.from(visites)
		.where(and(gte(visites.dia, desde), deLAssignatura(assignatura)))
		.groupBy(visites.dia)
		.orderBy(visites.dia);
	return files.map((f) => ({ dia: f.dia, ...recompte(f) }));
}

/** Les vistes de cada pàgina des de `desde` (inclòs), per tipus i sense ordre */
export async function visitesPerCami(d1: D1Database, desde: string, assignatura: string | null = null) {
	const files = await bd(d1)
		.select({ cami: visites.cami, ...sumes })
		.from(visites)
		.where(and(gte(visites.dia, desde), deLAssignatura(assignatura)))
		.groupBy(visites.cami);
	return files.map((f) => ({ cami: f.cami, ...recompte(f) }));
}

/** Les pàgines més vistes des de `desde` (inclòs), comptant només aquests tipus de visita */
export async function mesVistes(
	d1: D1Database,
	desde: string,
	assignatura: string | null = null,
	quantes = 25,
	quis: readonly Qui[] = QUIS_PER_DEFECTE,
) {
	return (await visitesPerCami(d1, desde, assignatura))
		.filter((f) => totalDe(f, quis) > 0)
		.sort((a, b) => totalDe(b, quis) - totalDe(a, quis) || a.cami.localeCompare(b.cami))
		.slice(0, quantes);
}

/** Tots els dies de `desde` a avui, amb 0 als que no tenen visites (per al gràfic) */
export function omplDies(files: ({ dia: string } & Recompte)[], dies: number, ara = new Date()) {
	const perDia = new Map(files.map((f) => [f.dia, f]));
	return Array.from({ length: dies }, (_, i) => {
		const dia = diaDeFa(dies - 1 - i, ara);
		const f = perDia.get(dia);
		return { dia, ...(f ? recompte(f) : zero()) };
	});
}
