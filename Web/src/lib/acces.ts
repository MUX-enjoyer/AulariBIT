// Accés sense contrasenya, com al Portal d'Inscripcions:
//  - un sol correu amb un enllaç i un codi de 6 xifres, que són el mateix accés;
//  - obrir l'enllaç no el gasta: el gasta prémer «Entra» (POST);
//  - valen tots els accessos no caducats (15 minuts), i entre correu i correu cal esperar, cada cop més (2 minuts, 5, 10…);
//  - el codi va sempre amb el correu, i hi ha un màxim d'errors per correu;
//  - a la base de dades només hi ha hashos, i el consum es fa en una sola operació.
// Totes les funcions reben la base de dades i l'hora, perquè les proves les puguin controlar.
import { drizzle } from 'drizzle-orm/d1';
import { and, eq, gt, inArray, isNull, lt, sql } from 'drizzle-orm';
import { accessos, adjunts, contribucions, cursant, desats, intents, missatges, peticions, progres, propostes, sessions, usuaris } from './bd/esquema';
import { apuntaInexistent, esperaDelGrau, esperaInexistents } from './limits';

export const MINUT = 60_000;
export const DIA = 24 * 60 * MINUT;
export const CADUCITAT_ACCES = 15 * MINUT;
/** Entre dos correus d'accés al mateix correu (els codis anteriors continuen valent): l'espera mínima */
export const ESPERA_ENTRE_CORREUS = 2 * MINUT;
/**
 * L'espera creix amb cada correu d'accés al mateix correu: després del 1r, 2 min; després del 2n, 5;
 * 10, 30 i, a partir del 5è, 1 hora. Es compta des de l'últim cop que s'ha entrat bé amb aquest
 * correu o, si no, les últimes 24 hores.
 */
export const ESPERES_ENTRE_CORREUS = [ESPERA_ENTRE_CORREUS, 5 * MINUT, 10 * MINUT, 30 * MINUT, 60 * MINUT];
export const MAX_ERRORS = 5;
/** Correus d'accés per IP i hora (perquè ningú no s'acabi la quota de correus de Brevo) */
export const MAX_CORREUS_PER_IP = 10;
/** I, des de la mateixa IP, cada 3 correus d'accés seguits cal esperar 5 minuts (els codis enviats valen igual) */
export const CORREUS_SEGUITS_PER_IP = 3;
export const ESPERA_CORREUS_SEGUITS = 5 * MINUT;
export const FINESTRA_ERRORS = 15 * MINUT;
/** Límit llarg: els intents d'un correu en 24 h, perquè un atac pacient no vagi provant codis finestra rere finestra */
export const MAX_ERRORS_DIA = 15;
/** Amb «Recorda aquest dispositiu» */
export const SESSIO_LLARGA = 30 * DIA;
/** Sense: la galeta s'esborra en tancar el navegador; al servidor caduca igualment al cap d'un dia */
export const SESSIO_CURTA = DIA;

export const bd = (d1: D1Database) => drizzle(d1);
type Bd = ReturnType<typeof bd>;

/**
 * L'usuari intern a nom del qual es van guardar les contribucions enviades sense compte (ara ja no
 * se'n poden enviar, però les d'abans són a la BD). El domini .invalid no existeix: ningú no hi pot
 * rebre cap codi, i netejaCorreu el rebutja perquè no s'hi pugui ni demanar.
 */
export const CORREU_SENSE_COMPTE = 'sense-compte@aularibit.invalid';

/** Normalitza i valida un correu. Retorna null si no ho sembla (o si és l'usuari intern). */
export function netejaCorreu(entrada: unknown): string | null {
	if (typeof entrada !== 'string') return null;
	const correu = entrada.trim().toLowerCase();
	if (correu.length > 254 || correu === CORREU_SENSE_COMPTE) return null;
	// Sense caràcters que a un «mailto:» canviarien el missatge (?bcc=, &body=…) ni a un camp d'HTML
	return /^[^\s@?&"'<>,;%]+@[^\s@?&"'<>,;%]+\.[^\s@?&"'<>,;%]+$/.test(correu) ? correu : null;
}

export async function sha256(text: string): Promise<string> {
	const resum = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
	return [...new Uint8Array(resum)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Token aleatori de 256 bits, en base64url */
export function tokenAleatori(): string {
	const bytes = crypto.getRandomValues(new Uint8Array(32));
	return btoa(String.fromCharCode(...bytes))
		.replace(/\+/g, '-')
		.replace(/\//g, '_')
		.replace(/=+$/, '');
}

/** Codi de 6 xifres, sense biaix */
export function codiAleatori(): string {
	const limit = 4_294_000_000; // múltiple d'un milió, per no afavorir cap codi
	let n: number;
	do n = crypto.getRandomValues(new Uint32Array(1))[0];
	while (n >= limit);
	return String(n % 1_000_000).padStart(6, '0');
}

const hashCodi = (correu: string, codi: string) => sha256(`codi:${correu}:${codi}`);
const hashToken = (token: string) => sha256(`enllac:${token}`);
const hashSessio = (token: string) => sha256(`sessio:${token}`);

export type ResultatDemanda =
	/** `espera`: els segons que caldrà esperar per demanar-ne un altre al mateix correu */
	| { estat: 'enviat'; token: string; codi: string; espera: number }
	| { estat: 'espera'; segons: number }
	/** «Inicia sessió» amb massa correus seguits que no tenen compte (des d'aquesta IP) */
	| { estat: 'espera-inexistents'; segons: number }
	/** Massa correus d'accés seguits des d'aquesta IP (CORREUS_SEGUITS_PER_IP) */
	| { estat: 'espera-ip'; segons: number }
	| { estat: 'massa-correus' }
	| { estat: 'correu-invalid' }
	| { estat: 'sense-compte' }
	| { estat: 'ja-te-compte' };

/**
 * Què vol fer qui demana el correu: entrar a un compte que ja té, o crear-ne un de nou.
 * Sense mode (com fins ara), serveix per a les dues coses: si no hi ha compte, es crea en entrar.
 */
export type ModeAcces = 'entra' | 'crea';

// Sal secreta de les empremtes d'IP (secret IP_SAL). El middleware la fixa a cada petició. Sense ella,
// l'empremta és un SHA-256 simple (i algú que tingués la base de dades podria provar les IP una a una).
let salIp: string | undefined;
export function fixaSalIp(sal: string | undefined) {
	salIp = sal || undefined;
}

/** HMAC-SHA-256 en hexadecimal */
async function hmac(clau: string, text: string): Promise<string> {
	const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(clau), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
	const firma = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(text));
	return [...new Uint8Array(firma)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Empremta de la IP: canvia cada dia i no permet recuperar la IP (amb IP_SAL, tampoc provant-les una a una). */
const hashIp = (ip: string, dia: number) => (salIp ? hmac(salIp, `ip:${ip}:${dia}`) : sha256(`ip:${ip}:${dia}`));

/**
 * Les empremtes de la IP d'avui i d'ahir: es desa la d'avui, i la d'ahir també compta perquè els
 * límits no es reiniciïn a mitjanit. Les fan servir el login i src/lib/limits.ts.
 */
export async function empremtesIp(ip: string, ara = Date.now()): Promise<[string, string]> {
	const dia = Math.floor(ara / DIA);
	return [await hashIp(ip, dia), await hashIp(ip, dia - 1)];
}

/** Si ja hi ha un compte amb aquest correu (ja net). */
export async function teCompte(d1: D1Database, correu: string): Promise<boolean> {
	const [fila] = await bd(d1).select({ id: usuaris.id }).from(usuaris).where(eq(usuaris.correu, correu)).limit(1);
	return Boolean(fila);
}

/**
 * Quan s'han demanat els correus d'accés d'aquest correu dins de la finestra de l'espera creixent
 * (les últimes 24 h, comptades des de l'última entrada bona), del més nou al més vell.
 */
async function correusDesDeLaFinestra(d1: D1Database, correu: string, ara: number): Promise<number[]> {
	const db = bd(d1);
	const [entrada] = await db
		.select({ usat: sql<number | null>`max(${accessos.usat})` })
		.from(accessos)
		.where(eq(accessos.correu, correu));
	const des = Math.max(ara - DIA, entrada?.usat ?? 0);
	const files = await db
		.select({ creat: accessos.creat })
		.from(accessos)
		.where(and(eq(accessos.correu, correu), gt(accessos.creat, des)))
		.orderBy(sql`${accessos.creat} desc`);
	return files.map((f) => f.creat);
}

/**
 * Crea un accés nou (enllaç + codi) per a aquest correu, si no se n'ha demanat cap fa poc (l'espera creix) i si des d'aquesta IP no se n'han demanat massa l'última hora.
 * Les dues condicions es comproven dins del mateix INSERT, perquè dues peticions alhora no se
 * les puguin saltar.
 * Amb mode «entra», només si el compte ja existeix; amb mode «crea», només si encara no existeix.
 * Si no toca, no s'envia res i el resultat ho diu, perquè la pàgina porti a l'altra opció.
 */
export async function demanaAcces(
	d1: D1Database,
	entrada: unknown,
	recorda: boolean,
	ara = Date.now(),
	ip?: string,
	mode?: ModeAcces,
	/** Només amb «crea»: l'àlies ja net (netejaAlies), que tindrà el compte quan s'entri */
	alies?: string | null,
): Promise<ResultatDemanda> {
	const correu = netejaCorreu(entrada);
	if (!correu) return { estat: 'correu-invalid' };

	// L'empremta d'avui és la que es desa; la d'ahir també compta, perquè el límit no es reiniciï a mitjanit
	const [ipHash, ipAhir] = ip ? await empremtesIp(ip, ara) : [null, null];

	if (mode) {
		// Cada 3 correus seguits sense compte, una espera que creix abans de provar-ne cap altre (també
		// un que sí que en tingui): així no es pot anar provant correus per saber qui hi és
		if (mode === 'entra' && ipHash && ipAhir) {
			const segons = await esperaInexistents(d1, [ipHash, ipAhir], ara);
			if (segons > 0) return { estat: 'espera-inexistents', segons };
		}
		const existeix = await teCompte(d1, correu);
		if (mode === 'entra' && !existeix) {
			if (ipHash) await apuntaInexistent(d1, [ipHash], ara);
			return { estat: 'sense-compte' };
		}
		if (mode === 'crea' && existeix) return { estat: 'ja-te-compte' };
	}

	// L'espera entre correus al mateix correu creix a cada demanda (ESPERES_ENTRE_CORREUS). Aquí es
	// mira l'espera llarga; el mínim de 2 minuts, a més, el guarda l'INSERT de sota (dues peticions alhora).
	const previs = await correusDesDeLaFinestra(d1, correu, ara);
	if (previs.length > 0) {
		const falten = previs[0] + esperaDelGrau(ESPERES_ENTRE_CORREUS, previs.length) - ara;
		if (falten > 0) return { estat: 'espera', segons: Math.max(1, Math.ceil(falten / 1000)) };
	}

	// Cada 3 correus seguits des d'aquesta IP, 5 minuts d'espera. Es compten els de la finestra en
	// què encara valen (CADUCITAT_ACCES): si els últims són 3, 6, 9… i l'últim és recent, cal esperar.
	if (ipHash && ipAhir) {
		const recents = await bd(d1)
			.select({ creat: accessos.creat })
			.from(accessos)
			.where(and(inArray(accessos.ipHash, [ipHash, ipAhir]), gt(accessos.creat, ara - CADUCITAT_ACCES)))
			.orderBy(sql`${accessos.creat} desc`);
		if (recents.length > 0 && recents.length % CORREUS_SEGUITS_PER_IP === 0) {
			const falten = recents[0].creat + ESPERA_CORREUS_SEGUITS - ara;
			if (falten > 0) {
				// Però si és el mateix correu i encara no ha passat el minut, mana aquell missatge (porta al codi)
				const [mateix] = await bd(d1)
					.select({ creat: accessos.creat })
					.from(accessos)
					.where(and(eq(accessos.correu, correu), gt(accessos.creat, ara - ESPERA_ENTRE_CORREUS)))
					.limit(1);
				if (mateix) return { estat: 'espera', segons: Math.max(1, Math.ceil((mateix.creat + ESPERA_ENTRE_CORREUS - ara) / 1000)) };
				return { estat: 'espera-ip', segons: Math.ceil(falten / 1000) };
			}
		}
	}

	const token = tokenAleatori();
	const codi = codiAleatori();
	const resultat = await d1
		.prepare(
			`INSERT INTO accessos (correu, hash_token, hash_codi, recorda, ip_hash, creat, caduca, alies)
			 SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?12
			 WHERE NOT EXISTS (SELECT 1 FROM accessos WHERE correu = ?1 AND creat > ?8)
			   AND (?5 IS NULL OR (SELECT count(*) FROM accessos WHERE ip_hash IN (?5, ?9) AND creat > ?10) < ?11)`,
		)
		.bind(
			correu,
			await hashToken(token),
			await hashCodi(correu, codi),
			recorda ? 1 : 0,
			ipHash,
			ara,
			ara + CADUCITAT_ACCES,
			ara - ESPERA_ENTRE_CORREUS,
			ipAhir,
			ara - 60 * MINUT,
			MAX_CORREUS_PER_IP,
			mode === 'crea' ? (alies ?? null) : null,
		)
		.run();
	if (resultat.meta.changes === 1) return { estat: 'enviat', token, codi, espera: esperaDelGrau(ESPERES_ENTRE_CORREUS, previs.length + 1) / 1000 };

	// No s'ha inserit: per què?
	const [darrer] = await bd(d1)
		.select({ creat: accessos.creat })
		.from(accessos)
		.where(and(eq(accessos.correu, correu), gt(accessos.creat, ara - ESPERA_ENTRE_CORREUS)))
		.orderBy(sql`${accessos.creat} desc`)
		.limit(1);
	if (darrer) {
		return { estat: 'espera', segons: Math.max(1, Math.ceil((darrer.creat + ESPERA_ENTRE_CORREUS - ara) / 1000)) };
	}
	return { estat: 'massa-correus' };
}

/** Diu si l'enllaç encara serveix (sense gastar-lo): per ensenyar el botó «Entra». */
export async function enllacValid(d1: D1Database, token: string, ara = Date.now()): Promise<{ correu: string; recorda: boolean } | null> {
	if (!token) return null;
	const [fila] = await bd(d1)
		.select({ correu: accessos.correu, recorda: accessos.recorda })
		.from(accessos)
		.where(and(eq(accessos.hashToken, await hashToken(token)), isNull(accessos.usat), gt(accessos.caduca, ara)))
		.limit(1);
	return fila ?? null;
}

export interface SessioNova {
	token: string;
	recorda: boolean;
	caduca: number;
	correu: string;
}

export type ResultatEntrada =
	| { estat: 'dins'; sessio: SessioNova }
	| { estat: 'incorrecte' }
	| { estat: 'massa-intents' }
	| { estat: 'massa-intents-dia' }
	| { estat: 'caducat' };

/** Entra amb l'enllaç del correu (el POST del botó «Entra»). */
export async function entraAmbEnllac(d1: D1Database, token: string, ara = Date.now()): Promise<ResultatEntrada> {
	if (!token) return { estat: 'caducat' };
	const db = bd(d1);
	// Una sola operació: si dues peticions arriben alhora, només una troba usat = NULL
	const gastats = await db
		.update(accessos)
		.set({ usat: ara })
		.where(and(eq(accessos.hashToken, await hashToken(token)), isNull(accessos.usat), gt(accessos.caduca, ara)))
		.returning({ correu: accessos.correu, recorda: accessos.recorda, alies: accessos.alies });
	if (gastats.length === 0) return { estat: 'caducat' };
	const [g] = gastats;
	return { estat: 'dins', sessio: await obreSessio(db, g.correu, g.recorda, ara, g.alies) };
}

/**
 * Entra amb el correu i el codi de 6 xifres.
 * Cada intent s'apunta abans de comprovar el codi, i després es compta: així, encara que arribin
 * moltes peticions alhora, només les MAX_ERRORS primeres arriben a provar un codi.
 */
export async function entraAmbCodi(d1: D1Database, entradaCorreu: unknown, entradaCodi: unknown, ara = Date.now()): Promise<ResultatEntrada> {
	const correu = netejaCorreu(entradaCorreu);
	const codi = typeof entradaCodi === 'string' ? entradaCodi.replace(/\s/g, '') : '';
	if (!correu) return { estat: 'incorrecte' };
	const db = bd(d1);

	await db.insert(intents).values({ correu, moment: ara });
	const [{ n }] = await db
		.select({ n: sql<number>`count(*)` })
		.from(intents)
		.where(and(eq(intents.correu, correu), gt(intents.moment, ara - FINESTRA_ERRORS)));
	if (n > MAX_ERRORS) return { estat: 'massa-intents' };
	const [{ nDia }] = await db
		.select({ nDia: sql<number>`count(*)` })
		.from(intents)
		.where(and(eq(intents.correu, correu), gt(intents.moment, ara - DIA)));
	if (nDia > MAX_ERRORS_DIA) return { estat: 'massa-intents-dia' };

	if (/^\d{6}$/.test(codi)) {
		const gastats = await db
			.update(accessos)
			.set({ usat: ara })
			.where(
				and(
					eq(accessos.correu, correu),
					eq(accessos.hashCodi, await hashCodi(correu, codi)),
					isNull(accessos.usat),
					gt(accessos.caduca, ara),
				),
			)
			.returning({ recorda: accessos.recorda, alies: accessos.alies });
		if (gastats.length > 0) {
			return { estat: 'dins', sessio: await obreSessio(db, correu, gastats[0].recorda, ara, gastats[0].alies) };
		}
	}

	return n >= MAX_ERRORS ? { estat: 'massa-intents' } : { estat: 'incorrecte' };
}

/**
 * Crea l'usuari si cal (la primera vegada que entra) i li obre una sessió. L'àlies de «Crea un
 * compte» només es posa en crear-lo: a un compte que ja existeix no se li canvia.
 */
async function obreSessio(db: Bd, correu: string, recorda: boolean, ara: number, alies?: string | null): Promise<SessioNova> {
	await db
		.insert(usuaris)
		.values({ correu, creat: ara, darrerAcces: ara, alies: alies ?? null })
		.onConflictDoUpdate({ target: usuaris.correu, set: { darrerAcces: ara } });
	const [usuari] = await db.select({ id: usuaris.id }).from(usuaris).where(eq(usuaris.correu, correu));

	const token = tokenAleatori();
	const caduca = ara + (recorda ? SESSIO_LLARGA : SESSIO_CURTA);
	await db.insert(sessions).values({ hash: await hashSessio(token), usuari: usuari.id, creat: ara, caduca });
	// Entrar bé esborra els intents fallits d'aquest correu. Els accessos caducats no s'esborren aquí:
	// els fa servir el límit per IP i ja els neteja netejaCaducats.
	await db.delete(intents).where(eq(intents.correu, correu));
	return { token, recorda, caduca, correu };
}

export interface Usuari {
	id: number;
	correu: string;
	creat: number;
}

/** L'usuari de la galeta de sessió, si la sessió encara val. */
export async function usuariDeSessio(d1: D1Database, token: string | undefined, ara = Date.now()): Promise<Usuari | null> {
	if (!token) return null;
	const db = bd(d1);
	const [fila] = await db
		.select({ id: usuaris.id, correu: usuaris.correu, creat: usuaris.creat, darrerAcces: usuaris.darrerAcces })
		.from(sessions)
		.innerJoin(usuaris, eq(sessions.usuari, usuaris.id))
		.where(and(eq(sessions.hash, await hashSessio(token)), gt(sessions.caduca, ara)))
		.limit(1);
	if (!fila) return null;
	// Darrer accés: com a molt una escriptura per hora
	if (fila.darrerAcces < ara - 60 * MINUT) {
		await db.update(usuaris).set({ darrerAcces: ara }).where(eq(usuaris.id, fila.id));
	}
	return { id: fila.id, correu: fila.correu, creat: fila.creat };
}

/**
 * Diu si a aquest usuari li toca el correu de benvinguda, i se'l queda: el marca i torna true una
 * sola vegada. És un sol UPDATE, de manera que si algú entra dues vegades alhora (l'enllaç i el
 * codi, posem), només una de les dues peticions se'l queda i el correu surt un cop.
 */
export async function reclamaBenvinguda(d1: D1Database, usuari: number): Promise<boolean> {
	const meves = await bd(d1)
		.update(usuaris)
		.set({ benvinguda: true })
		.where(and(eq(usuaris.id, usuari), eq(usuaris.benvinguda, false)))
		.returning({ id: usuaris.id });
	return meves.length === 1;
}

/** Tanca totes les sessions d'un usuari (en tots els dispositius). */
export async function tancaTotesLesSessions(d1: D1Database, usuari: number): Promise<void> {
	await bd(d1).delete(sessions).where(eq(sessions.usuari, usuari));
}

/**
 * De la galeta antiga «sessio» a la nova «__Host-sessio»: si el token val, diu quan caduca i si la
 * galeta tenia data (les «recorda» duren més que SESSIO_CURTA), perquè la nova sigui igual.
 */
export async function sessioDeToken(d1: D1Database, token: string, ara = Date.now()): Promise<{ recorda: boolean; caduca: number } | null> {
	const [fila] = await bd(d1)
		.select({ creat: sessions.creat, caduca: sessions.caduca })
		.from(sessions)
		.where(and(eq(sessions.hash, await hashSessio(token)), gt(sessions.caduca, ara)))
		.limit(1);
	return fila ? { recorda: fila.caduca - fila.creat > SESSIO_CURTA, caduca: fila.caduca } : null;
}

export async function tancaSessio(d1: D1Database, token: string | undefined): Promise<void> {
	if (!token) return;
	await bd(d1)
		.delete(sessions)
		.where(eq(sessions.hash, await hashSessio(token)));
}

/**
 * Esborra l'usuari i tot el que en sabem: progrés, capítols desats, assignatures, propostes,
 * contribucions (amb el fil i els adjunts), respostes al Fòrum, sessions, accessos i intents.
 * Els fitxers d'R2 no s'esborren aquí: això ho fa qui crida la funció, que és qui té el bucket.
 */
export async function esborraCompte(d1: D1Database, usuari: Usuari): Promise<void> {
	const db = bd(d1);
	const meves = db.select({ id: contribucions.id }).from(contribucions).where(eq(contribucions.usuari, usuari.id));
	await db.batch([
		// Les seves respostes als fils dels altres (Fòrum) i, després, els fils seus sencers
		db.delete(missatges).where(eq(missatges.autor, usuari.id)),
		db.delete(missatges).where(inArray(missatges.contribucio, meves)),
		db.delete(adjunts).where(inArray(adjunts.contribucio, meves)),
		db.delete(contribucions).where(eq(contribucions.usuari, usuari.id)),
		db.delete(propostes).where(eq(propostes.usuari, usuari.id)),
		db.delete(cursant).where(eq(cursant.usuari, usuari.id)),
		db.delete(desats).where(eq(desats.usuari, usuari.id)),
		db.delete(progres).where(eq(progres.usuari, usuari.id)),
		db.delete(sessions).where(eq(sessions.usuari, usuari.id)),
		db.delete(accessos).where(eq(accessos.correu, usuari.correu)),
		db.delete(intents).where(eq(intents.correu, usuari.correu)),
		db.delete(usuaris).where(eq(usuaris.id, usuari.id)),
	]);
}

/** Comptes sense cap accés en aquest temps s'esborren (ho diu /privacitat). */
export const INACTIVITAT_MAXIMA = 2 * 365 * DIA;

/**
 * Neteja general: accessos i sessions caducats, intents vells i comptes inactius (amb tot el que
 * tenien). Torna les claus dels fitxers d'R2 que han quedat sense amo, perquè qui la crida els
 * esborri del bucket: aquí no el tenim.
 */
export async function netejaCaducats(d1: D1Database, ara = Date.now()): Promise<string[]> {
	const db = bd(d1);
	const inactius = lt(usuaris.darrerAcces, ara - INACTIVITAT_MAXIMA);
	// Les claus es llegeixen abans d'esborrar: després ja no hi serien
	const morts = db.select({ id: usuaris.id }).from(usuaris).where(inactius);
	const seves = db.select({ id: contribucions.id }).from(contribucions).where(inArray(contribucions.usuari, morts));
	const claus = await db.select({ clau: adjunts.clau }).from(adjunts).where(inArray(adjunts.contribucio, seves));

	await db.batch([
		db.delete(accessos).where(lt(accessos.caduca, ara - DIA)),
		db.delete(sessions).where(lt(sessions.caduca, ara)),
		db.delete(intents).where(lt(intents.moment, ara - DIA)),
		// Els límits de src/lib/limits.ts miren com a molt un dia enrere
		db.delete(peticions).where(lt(peticions.moment, ara - DIA)),
		// Tot el que penja d'aquests usuaris s'esborra en cascada (ON DELETE CASCADE)
		db.delete(usuaris).where(inactius),
	]);
	return claus.map((c) => c.clau);
}

// Progrés ---------------------------------------------------------------

export async function capitolsLlegits(d1: D1Database, usuari: number): Promise<{ capitol: string; llegitEl: number }[]> {
	return bd(d1)
		.select({ capitol: progres.capitol, llegitEl: progres.llegitEl })
		.from(progres)
		.where(eq(progres.usuari, usuari))
		.orderBy(progres.llegitEl);
}

/** Marca o desmarca un capítol. L'identificador ha de ser «assignatura/tema/capitol». */
export async function marcaCapitol(d1: D1Database, usuari: number, capitol: string, llegit: boolean, ara = Date.now()): Promise<void> {
	const [assignatura, tema] = capitol.split('/');
	const db = bd(d1);
	if (llegit) {
		await db
			.insert(progres)
			.values({ usuari, assignatura, tema, capitol, llegitEl: ara })
			.onConflictDoNothing({ target: [progres.usuari, progres.capitol] });
	} else {
		await db.delete(progres).where(and(eq(progres.usuari, usuari), eq(progres.capitol, capitol)));
	}
}

// Galeta -----------------------------------------------------------------

/** Nom antic de la galeta (i el de local, sense https). Es continua llegint perquè ningú no quedi fora. */
export const GALETA = 'sessio';
/** Nom nou, amb https: el prefix __Host- obliga el navegador a Secure, Path=/ i cap Domain */
export const GALETA_HOST = '__Host-sessio';

/** Opcions de la galeta: HttpOnly, Secure i SameSite=Lax. Sense «recorda», sense data (de sessió). */
export function opcionsGaleta(sessio: { recorda: boolean; caduca: number }, segura: boolean) {
	return {
		path: '/',
		httpOnly: true,
		secure: segura,
		sameSite: 'lax' as const,
		...(sessio.recorda ? { expires: new Date(sessio.caduca) } : {}),
	};
}
