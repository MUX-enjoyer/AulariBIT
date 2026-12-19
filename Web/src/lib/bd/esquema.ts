// Esquema de la base de dades (D1) amb Drizzle. Si el canvies, genera la migració:
//   npx drizzle-kit generate --name <nom>
// i aplica-la: npx wrangler d1 migrations apply aularibit --local (i --remote)
// Les dates són mil·lisegons des de 1970 (Date.now()).
import { sqliteTable, integer, text, index, uniqueIndex, primaryKey } from 'drizzle-orm/sqlite-core';

export const usuaris = sqliteTable('usuaris', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	correu: text('correu').notNull().unique(),
	creat: integer('creat').notNull(),
	darrerAcces: integer('darrer_acces').notNull(),
	/** Nom públic amb què surt a les contribucions acceptades. Si no n'hi ha, «un lector». */
	alies: text('alies'),
	/** Avisos de la web: assignatures i capítols nous, i coses rellevants del projecte */
	avisosRelacionats: integer('avisos_relacionats', { mode: 'boolean' }).notNull().default(true),
	/** Avisos de projectes semblants que no són d'AulariBIT. Per defecte, no (cal dir-hi sí). */
	avisosExterns: integer('avisos_externs', { mode: 'boolean' }).notNull().default(false),
	/**
	 * Si ja se li ha enviat el correu de benvinguda. Es reclama amb un sol UPDATE (reclamaBenvinguda,
	 * a acces.ts): així, per molt que algú entri dues vegades alhora, el correu surt una sola vegada.
	 */
	benvinguda: integer('benvinguda', { mode: 'boolean' }).notNull().default(false),
	/**
	 * Aparença triada a /compte (lib/aparenca.ts): auto, clar, fosc, confort o paper. Si és buida,
	 * mana la del navegador.
	 */
	aparenca: text('aparenca'),
	/**
	 * Opcions d'accessibilitat de /compte (lib/accessibilitat.ts), en JSON: {mida, espai, lectura}.
	 * Si és buida, mana la del navegador.
	 */
	accessibilitat: text('accessibilitat'),
	/**
	 * Si li agradaria col·laborar i com (pregunta 3 de /benvinguda): null (de moment no), «apunts»,
	 * «web» o «altres», amb el text que hagi escrit a collaboraAltres. Des d'/admin es busca qui s'hi apunta.
	 */
	collabora: text('collabora'),
	collaboraAltres: text('collabora_altres'),
});

/** Cada correu d'accés: un enllaç i un codi que són el mateix accés (gastar-ne un gasta l'altre). */
export const accessos = sqliteTable(
	'accessos',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		correu: text('correu').notNull(),
		/** SHA-256 del token de l'enllaç (mai el token) */
		hashToken: text('hash_token').notNull().unique(),
		/** SHA-256 del correu i el codi de 6 xifres (mai el codi) */
		hashCodi: text('hash_codi').notNull(),
		recorda: integer('recorda', { mode: 'boolean' }).notNull(),
		/** L'àlies escrit a «Crea un compte» (ja net): es posa a l'usuari quan entra per primer cop */
		alies: text('alies'),
		/** Empremta (SHA-256) de la IP i el dia, per limitar els correus per IP. Mai la IP. */
		ipHash: text('ip_hash'),
		creat: integer('creat').notNull(),
		caduca: integer('caduca').notNull(),
		usat: integer('usat'),
	},
	(t) => [index('accessos_correu').on(t.correu, t.creat), index('accessos_ip').on(t.ipHash, t.creat)],
);

/** Codis equivocats, per limitar els intents per correu. */
export const intents = sqliteTable(
	'intents',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		correu: text('correu').notNull(),
		moment: integer('moment').notNull(),
	},
	(t) => [index('intents_correu').on(t.correu, t.moment)],
);

export const sessions = sqliteTable(
	'sessions',
	{
		/** SHA-256 del token de la galeta (mai el token) */
		hash: text('hash').primaryKey(),
		usuari: integer('usuari')
			.notNull()
			.references(() => usuaris.id, { onDelete: 'cascade' }),
		creat: integer('creat').notNull(),
		caduca: integer('caduca').notNull(),
	},
	(t) => [index('sessions_usuari').on(t.usuari)],
);

export const progres = sqliteTable(
	'progres',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		usuari: integer('usuari')
			.notNull()
			.references(() => usuaris.id, { onDelete: 'cascade' }),
		assignatura: text('assignatura').notNull(),
		tema: text('tema').notNull(),
		/** Identificador complet: «par/introduccio/inici-del-paral-lelisme» */
		capitol: text('capitol').notNull(),
		llegitEl: integer('llegit_el').notNull(),
	},
	(t) => [uniqueIndex('progres_usuari_capitol').on(t.usuari, t.capitol)],
);

/**
 * Exercicis interactius dels capítols de pràctica: com li ha anat cada exercici a cada usuari
 * (src/lib/exercicis/progres.ts). Una fila per exercici; l'últim intent mana.
 */
export const exercicis = sqliteTable(
	'exercicis',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		usuari: integer('usuari')
			.notNull()
			.references(() => usuaris.id, { onDelete: 'cascade' }),
		/** Identificador de la pràctica: «pro2/implementacio-d-estructures-amb-punters/punters/practica» */
		practica: text('practica').notNull(),
		/** Posició de l'exercici dins de la pràctica, des de 0 */
		exercici: integer('exercici').notNull(),
		/** primera | despres | solucio | saltat | vist (ESTATS_EXERCICI) */
		estat: text('estat').notNull(),
		/** Quan (al navegador de l'usuari): entre el navegador i el compte, mana el més nou */
		moment: integer('moment').notNull(),
	},
	(t) => [uniqueIndex('exercicis_usuari_exercici').on(t.usuari, t.practica, t.exercici)],
);

/** Assignatures que l'usuari està cursant ara (les que li surten a /compte). */
export const cursant = sqliteTable(
	'cursant',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		usuari: integer('usuari')
			.notNull()
			.references(() => usuaris.id, { onDelete: 'cascade' }),
		/** Slug de l'assignatura: «par» */
		assignatura: text('assignatura').notNull(),
		afegit: integer('afegit').notNull(),
	},
	(t) => [uniqueIndex('cursant_usuari_assignatura').on(t.usuari, t.assignatura)],
);

/** «Desa per a després»: capítols que l'usuari vol tornar a mirar. No té res a veure amb el progrés. */
export const desats = sqliteTable(
	'desats',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		usuari: integer('usuari')
			.notNull()
			.references(() => usuaris.id, { onDelete: 'cascade' }),
		/** Identificador complet: «par/introduccio/inici-del-paral-lelisme» */
		capitol: text('capitol').notNull(),
		desatEl: integer('desat_el').notNull(),
	},
	(t) => [uniqueIndex('desats_usuari_capitol').on(t.usuari, t.capitol)],
);

/**
 * Propostes d'edició del contingut (circuit 1): el text sencer d'un fitxer, tal com el proposa
 * qui l'ha escrit. Acceptar-la és el que fa el commit; fins aleshores el repositori no es toca.
 */
export const propostes = sqliteTable(
	'propostes',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		usuari: integer('usuari')
			.notNull()
			.references(() => usuaris.id, { onDelete: 'cascade' }),
		/** Camí dins del repositori: «Material/par/01-introduccio/02-lleis.mdx» */
		cami: text('cami').notNull(),
		/** SHA del fitxer quan es va obrir: si main s'ha mogut, la proposta queda «desfasada» */
		shaBase: text('sha_base').notNull(),
		/** El fitxer sencer, tal com el proposa l'usuari */
		text: text('text').notNull(),
		/**
		 * El fitxer tal com era a main quan es va enviar: el «abans» del canvi que es veu al Fòrum.
		 * Null si no es va poder llegir (en local sense token, o les d'abans de fer-les públiques).
		 */
		textBase: text('text_base'),
		/** Què hi ha canviat i per què (el que escriu l'usuari en enviar-la) */
		nota: text('nota').notNull(),
		/** pendent | acceptada | rebutjada | desfasada */
		estat: text('estat').notNull(),
		/** Què li contesta l'editor en acceptar-la o rebutjar-la */
		resposta: text('resposta'),
		creat: integer('creat').notNull(),
		resolt: integer('resolt'),
		/** Quan la va mirar per últim cop qui l'ha enviada: si es resol després, és una resposta nova */
		vist: integer('vist'),
	},
	(t) => [index('propostes_estat').on(t.estat, t.creat), index('propostes_usuari').on(t.usuari, t.creat)],
);

/**
 * Contribucions i missatges (circuit 2): el formulari del Fòrum (/forum). Tot el que no és una edició
 * de text passa per aquí, amb un fil de respostes i, si cal, fitxers adjunts.
 */
export const contribucions = sqliteTable(
	'contribucions',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		/**
		 * Qui l'envia. Les d'abans d'exigir compte (12-2026) són de l'usuari intern «sense compte»
		 * (CORREU_SENSE_COMPTE, a acces.ts) i el correu per contestar és a «correu».
		 */
		usuari: integer('usuari')
			.notNull()
			.references(() => usuaris.id, { onDelete: 'cascade' }),
		/**
		 * Correu per contestar, només a les enviades sense compte (ara ja no se'n poden enviar: es
		 * conserva per a les d'abans). Si aquella persona entra amb aquest correu, la contribució NO
		 * passa al seu compte (SEG-08: el correu no es verificava en enviar-la).
		 * Va a part de l'usuari perquè afegir una columna no obliga a refer la taula (a D1, refer-la
		 * esborraria en cascada els missatges i els adjunts).
		 */
		correu: text('correu'),
		/** collaborar | material | error | dubte */
		tipus: text('tipus').notNull(),
		assumpte: text('assumpte').notNull(),
		cos: text('cos').notNull(),
		/** Context, si n'hi ha: slug de l'assignatura i identificador del capítol */
		assignatura: text('assignatura'),
		capitol: text('capitol'),
		/** pendent | en-curs | resolta | rebutjada */
		estat: text('estat').notNull(),
		creat: integer('creat').notNull(),
		/** Últim moviment del fil, per ordenar la safata */
		actualitzat: integer('actualitzat').notNull(),
		/**
		 * Quan va mirar el fil per últim cop qui l'ha enviada: les respostes dels editors posteriors
		 * són noves (punt a la icona d'usuari i a la pestanya Missatges de /compte).
		 */
		vist: integer('vist'),
		/**
		 * Al Fòrum (/forum), a la vista de tothom: els dubtes i els errors (TIPUS_PUBLICS, a
		 * src/lib/contribucions.ts). La resta (col·laborar i material), només qui l'envia i els editors.
		 */
		public: integer('public', { mode: 'boolean' }).notNull().default(false),
		/**
		 * Si és el fil d'una proposta de canvi (tipus «proposta»): l'id de la proposta. Cada proposta en
		 * té un, perquè la Comunitat la vegi, la comenti i la revisi al Fòrum. Sense clau forana: afegir-ne
		 * una obligaria a refer la taula.
		 */
		proposta: integer('proposta'),
	},
	(t) => [
		index('contribucions_estat').on(t.estat, t.actualitzat),
		index('contribucions_public').on(t.public, t.actualitzat),
		index('contribucions_usuari').on(t.usuari, t.creat),
		index('contribucions_correu').on(t.correu),
	],
);

/** «Ho he revisat»: qui ha revisat cada proposta al Fòrum (una vegada per persona). */
export const revisions = sqliteTable(
	'revisions',
	{
		proposta: integer('proposta')
			.notNull()
			.references(() => propostes.id, { onDelete: 'cascade' }),
		usuari: integer('usuari')
			.notNull()
			.references(() => usuaris.id, { onDelete: 'cascade' }),
		creat: integer('creat').notNull(),
	},
	(t) => [primaryKey({ columns: [t.proposta, t.usuari] })],
);

/** Cada resposta del fil d'una contribució. */
export const missatges = sqliteTable(
	'missatges',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		contribucio: integer('contribucio')
			.notNull()
			.references(() => contribucions.id, { onDelete: 'cascade' }),
		/** Qui escriu: true si és un editor (surt com a «AulariBIT»), false si no */
		deAdmin: integer('de_admin', { mode: 'boolean' }).notNull(),
		/**
		 * Qui l'ha escrit, si no és un editor: qui va obrir el fil o, als fils públics, qualsevol amb
		 * compte. Els missatges d'abans no en tenen: eren de qui va obrir el fil. Si esborra el compte,
		 * se'n van els seus missatges.
		 */
		autor: integer('autor').references(() => usuaris.id, { onDelete: 'cascade' }),
		cos: text('cos').notNull(),
		creat: integer('creat').notNull(),
		/** Amagat per un editor (moderació): no surt al Fòrum. Quan es va amagar. */
		amagat: integer('amagat'),
		/** L'última vegada que l'autor l'ha editat (SEG-15). Si n'hi ha, surt la marca «editat». */
		editat: integer('editat'),
	},
	(t) => [index('missatges_contribucio').on(t.contribucio, t.creat)],
);

/**
 * Les versions anteriors d'una resposta del Fòrum (SEG-15): el text d'abans de cada edició i el
 * d'una resposta esborrada. Només hi arriben els editors, i només a la base de dades (la web
 * ensenya les d'edició a qui és editor). `missatge` no té clau forana perquè la resposta
 * esborrada ja no hi és; si s'esborra el fil o el compte, les versions se'n van amb ells.
 */
export const missatgesVersions = sqliteTable(
	'missatges_versions',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		missatge: integer('missatge').notNull(),
		contribucio: integer('contribucio')
			.notNull()
			.references(() => contribucions.id, { onDelete: 'cascade' }),
		autor: integer('autor').references(() => usuaris.id, { onDelete: 'cascade' }),
		/** El text que tenia */
		cos: text('cos').notNull(),
		/** Quan s'havia escrit aquesta versió (l'original, o el moment de l'edició anterior) */
		escrit: integer('escrit').notNull(),
		/** Quan s'ha substituït o esborrat */
		moment: integer('moment').notNull(),
		/** «edicio»: després hi ha una versió nova; «esborrada»: la resposta ja no hi és */
		motiu: text('motiu', { enum: ['edicio', 'esborrada'] }).notNull(),
	},
	(t) => [index('missatges_versions_contribucio').on(t.contribucio, t.moment)],
);

/** Fitxers adjunts d'una contribució. El contingut viu a R2; aquí només el que cal per trobar-lo. */
export const adjunts = sqliteTable(
	'adjunts',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		contribucio: integer('contribucio')
			.notNull()
			.references(() => contribucions.id, { onDelete: 'cascade' }),
		/** Clau dins del bucket R2: «contribucions/<id>/<aleatori>-<nom>» */
		clau: text('clau').notNull().unique(),
		/** Nom que tenia el fitxer a l'ordinador de qui l'ha pujat */
		nom: text('nom').notNull(),
		tipus: text('tipus').notNull(),
		mida: integer('mida').notNull(),
		creat: integer('creat').notNull(),
	},
	(t) => [index('adjunts_contribucio').on(t.contribucio)],
);

/**
 * Visites: quantes vegades s'ha obert cada pàgina cada dia, i prou. Sense galetes ni cap dada de
 * qui la mira (ni IP, ni navegador, ni quin compte): un comptador per pàgina, dia i tipus de
 * visita (sense compte, amb compte o editor). Ho omple /api/visita i ho llegeix /estat.
 */
export const visites = sqliteTable(
	'visites',
	{
		/** «AAAA-MM-DD», en hora de Barcelona */
		dia: text('dia').notNull(),
		/** El camí de la pàgina, sense paràmetres: «/par/mesurar-el-paral-lelisme/amdahl» */
		cami: text('cami').notNull(),
		/** «anonim» (sense sessió), «usuari» (amb sessió) o «editor». Les d'abans del 15-11-2026, totes «anonim». */
		qui: text('qui', { enum: ['anonim', 'usuari', 'editor'] }).notNull().default('anonim'),
		vistes: integer('vistes').notNull().default(0),
	},
	(t) => [primaryKey({ columns: [t.dia, t.cami, t.qui] })],
);

/**
 * Com es fa servir cada pàgina (src/lib/mesures.ts), sumat per dia, sense galetes ni cap dada de
 * qui mira: com a «visites», només comptadors. Cada fila és «aquesta pàgina, avui, aquesta mena,
 * aquesta clau, aquest tipus de visita: n vegades (i suma, si la mena en porta)».
 */
export const mesures = sqliteTable(
	'mesures',
	{
		/** «AAAA-MM-DD», en hora de Barcelona */
		dia: text('dia').notNull(),
		/** La pàgina on ha passat */
		cami: text('cami').notNull(),
		/** temps, lectura, origen, des-de, clic, cerca, pantalla, aparenca, hora (vegeu mesures.ts) */
		mena: text('mena').notNull(),
		/** El valor: la franja de temps, el % llegit, el lloc d'on ve, què s'ha clicat… */
		clau: text('clau').notNull(),
		qui: text('qui', { enum: ['anonim', 'usuari', 'editor'] }).notNull().default('anonim'),
		/** Quantes vegades */
		n: integer('n').notNull().default(0),
		/** Una suma que acompanya el comptador: els segons, a «temps»; els resultats, a «cerca» */
		suma: integer('suma').notNull().default(0),
	},
	(t) => [primaryKey({ columns: [t.dia, t.cami, t.mena, t.clau, t.qui] }), index('mesures_mena').on(t.mena, t.dia)],
);

/**
 * Peticions que gasten coses (correus de Brevo, espai a l'R2): una fila per cada una, per poder-les
 * limitar per IP, per compte i en total (src/lib/limits.ts). «clau» és l'empremta de la IP del dia
 * (la mateixa que accessos.ip_hash, que no permet recuperar la IP), «u:<id>» amb sessió o «tot».
 * Es netegen al cap d'un dia (netejaCaducats).
 */
export const peticions = sqliteTable(
	'peticions',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		/** contacte, contribucio, resposta, avis-editor o correu-inexistent */
		mena: text('mena').notNull(),
		clau: text('clau').notNull(),
		moment: integer('moment').notNull(),
	},
	(t) => [index('peticions_clau').on(t.mena, t.clau, t.moment), index('peticions_moment').on(t.mena, t.moment)],
);
