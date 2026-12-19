// Una D1 de veritat (Miniflare, en memòria) per a les proves, buida i amb l'esquema de les
// migracions. Ho fan servir acces.test.ts, compte.test.ts i contribucions.test.ts.
import { readFileSync, readdirSync } from 'node:fs';
import { getPlatformProxy } from 'wrangler';

/** Les taules, de les filles als pares: així els esborrats no topen amb cap clau forana. */
const TAULES = [
	'peticions',
	'mesures',
	'visites',
	'adjunts',
	'missatges_versions',
	'missatges',
	'contribucions',
	'revisions',
	'propostes',
	'desats',
	'cursant',
	'progres',
	'exercicis',
	'sessions',
	'intents',
	'accessos',
	'usuaris',
	'd1_migrations',
];

export async function obreD1() {
	const proxy = await getPlatformProxy<{ DB: D1Database }>({ persist: false });
	return proxy;
}

/** Deixa la base de dades com acabada de crear, aplicant totes les migracions en ordre. */
export async function reinicia(db: D1Database): Promise<void> {
	for (const taula of TAULES) await db.exec(`DROP TABLE IF EXISTS ${taula}`);
	for (const fitxer of readdirSync('migracions')
		.filter((f) => f.endsWith('.sql'))
		.sort()) {
		const sentencies = readFileSync(`migracions/${fitxer}`, 'utf8')
			.split('--> statement-breakpoint')
			.map((s) => s.trim())
			.filter(Boolean);
		await db.batch(sentencies.map((s) => db.prepare(s)));
	}
}

/** Hora fixa per a totes les proves: així els resultats no depenen de quan es corren. */
export const T0 = 1_800_000_000_000;

/** Crea un usuari directament (sense passar per tot el correu d'accés) i torna el seu id. */
export async function usuariDeProva(db: D1Database, correu = 'anna@exemple.cat', ara = T0): Promise<number> {
	await db.prepare('INSERT INTO usuaris (correu, creat, darrer_acces) VALUES (?1, ?2, ?2)').bind(correu, ara).run();
	const fila = await db.prepare('SELECT id FROM usuaris WHERE correu = ?1').bind(correu).first<{ id: number }>();
	return fila!.id;
}
