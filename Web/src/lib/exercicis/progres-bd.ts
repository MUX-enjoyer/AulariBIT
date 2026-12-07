// El progrés dels exercicis al compte (taula «exercicis»). La lògica és a progres.ts.
import { and, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import { exercicis } from '../bd/esquema';
import { esEstat, type Progres, type Resultat } from './progres';

export async function progresDelCompte(d1: D1Database, usuari: number, practica: string): Promise<Progres> {
	const files = await drizzle(d1)
		.select({ exercici: exercicis.exercici, estat: exercicis.estat, moment: exercicis.moment })
		.from(exercicis)
		.where(and(eq(exercicis.usuari, usuari), eq(exercicis.practica, practica)));
	const r: Progres = {};
	for (const f of files) if (esEstat(f.estat)) r[f.exercici] = { e: f.estat, t: f.moment };
	return r;
}

/** Tot el progrés del compte, pràctica per pràctica (per pintar les fetes al temari i a la llista del tema) */
export async function totElProgresDelCompte(d1: D1Database, usuari: number): Promise<Record<string, Progres>> {
	const files = await drizzle(d1)
		.select({ practica: exercicis.practica, exercici: exercicis.exercici, estat: exercicis.estat, moment: exercicis.moment })
		.from(exercicis)
		.where(eq(exercicis.usuari, usuari));
	const r: Record<string, Progres> = {};
	for (const f of files) if (esEstat(f.estat)) (r[f.practica] ??= {})[f.exercici] = { e: f.estat, t: f.moment };
	return r;
}

/** Desa el resultat d'un exercici, si és més nou que el que hi havia (i amb la mateixa regla del «saltat»). */
export async function desaResultat(d1: D1Database, usuari: number, practica: string, exercici: number, res: Resultat): Promise<void> {
	const db = drizzle(d1);
	const [abans] = await db
		.select({ estat: exercicis.estat, moment: exercicis.moment })
		.from(exercicis)
		.where(and(eq(exercicis.usuari, usuari), eq(exercicis.practica, practica), eq(exercicis.exercici, exercici)));
	if (abans && (abans.moment >= res.t || res.e === 'saltat')) return;
	await db
		.insert(exercicis)
		.values({ usuari, practica, exercici, estat: res.e, moment: res.t })
		.onConflictDoUpdate({ target: [exercicis.usuari, exercicis.practica, exercicis.exercici], set: { estat: res.e, moment: res.t } });
}
