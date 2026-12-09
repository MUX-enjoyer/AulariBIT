// Proves de la lògica d'accés, contra una D1 de veritat (Miniflare, en memòria).
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { getPlatformProxy } from 'wrangler';
import { T0, reinicia } from './bd';
import {
	CADUCITAT_ACCES,
	ESPERA_ENTRE_CORREUS,
	MAX_ERRORS_DIA,
	MAX_ERRORS,
	DIA,
	MINUT,
	SESSIO_CURTA,
	SESSIO_LLARGA,
	capitolsLlegits,
	codiAleatori,
	demanaAcces,
	enllacValid,
	entraAmbCodi,
	entraAmbEnllac,
	empremtesIp,
	esborraCompte,
	fixaSalIp,
	sessioDeToken,
	tancaTotesLesSessions,
	marcaCapitol,
	netejaCorreu,
	tancaSessio,
	usuariDeSessio,
} from '../src/lib/acces';

let proxy: Awaited<ReturnType<typeof getPlatformProxy<{ DB: D1Database }>>>;
let db: D1Database;

beforeAll(async () => {
	proxy = await getPlatformProxy<{ DB: D1Database }>({ persist: false });
	db = proxy.env.DB;
});
afterAll(() => proxy?.dispose());

// Base de dades buida i amb l'esquema de les migracions abans de cada prova
beforeEach(() => reinicia(db));

async function demana(correu = 'anna@exemple.cat', ara = T0, recorda = true) {
	const r = await demanaAcces(db, correu, recorda, ara);
	if (r.estat !== 'enviat') throw new Error(`No s'ha enviat: ${r.estat}`);
	return r;
}

describe('correus i codis', () => {
	it('normalitza el correu i rebutja el que no ho sembla', () => {
		expect(netejaCorreu('  Anna@Exemple.CAT ')).toBe('anna@exemple.cat');
		expect(netejaCorreu('anna')).toBeNull();
		expect(netejaCorreu('anna@exemple')).toBeNull();
		expect(netejaCorreu(42)).toBeNull();
		for (const dolent of ['a@exemple.cat?bcc=x@y.cat', 'a&body=1@exemple.cat', 'a@exemple.cat,b@exemple.cat', '"a"@exemple.cat', 'a%40b@exemple.cat']) {
			expect(netejaCorreu(dolent)).toBeNull();
		}
	});
	it('genera codis de 6 xifres', () => {
		for (let i = 0; i < 200; i++) expect(codiAleatori()).toMatch(/^\d{6}$/);
	});
	it('no deixa demanar un correu nou abans de 2 minuts', async () => {
		await demana();
		const r = await demanaAcces(db, 'anna@exemple.cat', true, T0 + 20_000);
		expect(r).toEqual({ estat: 'espera', segons: 100 });
		const r2 = await demanaAcces(db, 'anna@exemple.cat', true, T0 + ESPERA_ENTRE_CORREUS + 1);
		expect(r2.estat).toBe('enviat');
	});
	it('l’espera entre correus al mateix correu creix: 2 minuts, 5, 10, 30 i 1 hora', async () => {
		let t = T0;
		const ESPERES = [2, 5, 10, 30, 60, 60];
		for (const min of ESPERES) {
			const r = await demanaAcces(db, 'anna@exemple.cat', true, t);
			expect(r.estat).toBe('enviat');
			if (r.estat === 'enviat') expect(r.espera).toBe(min * 60);
			// Un segon abans no hi cap; i diu quant falta
			expect(await demanaAcces(db, 'anna@exemple.cat', true, t + min * MINUT - 1000)).toEqual({ estat: 'espera', segons: 1 });
			t += min * MINUT;
		}
	});
	it('els codis anteriors continuen valent mentre s’espera', async () => {
		const a = await demana('anna@exemple.cat', T0);
		await demana('anna@exemple.cat', T0 + 2 * MINUT);
		expect((await demanaAcces(db, 'anna@exemple.cat', true, T0 + 3 * MINUT)).estat).toBe('espera');
		expect(await enllacValid(db, a.token, T0 + 3 * MINUT)).not.toBeNull();
	});
	it('l’espera es reinicia en entrar bé', async () => {
		await demana('anna@exemple.cat', T0);
		const b = await demana('anna@exemple.cat', T0 + 2 * MINUT);
		expect((await demanaAcces(db, 'anna@exemple.cat', true, T0 + 3 * MINUT)).estat).toBe('espera');
		expect((await entraAmbEnllac(db, b.token, T0 + 3 * MINUT)).estat).toBe('dins');
		// Torna a començar: només els 2 minuts del primer correu
		const c = await demanaAcces(db, 'anna@exemple.cat', true, T0 + 5 * MINUT + 1);
		expect(c.estat).toBe('enviat');
		if (c.estat === 'enviat') expect(c.espera).toBe(2 * 60);
	});
	it('l’espera es reinicia al cap de 24 hores', async () => {
		await demana('anna@exemple.cat', T0);
		await demana('anna@exemple.cat', T0 + 2 * MINUT);
		const d = await demanaAcces(db, 'anna@exemple.cat', true, T0 + DIA + 3 * MINUT);
		expect(d.estat).toBe('enviat');
		if (d.estat === 'enviat') expect(d.espera).toBe(2 * 60);
	});
	it('a la base de dades no hi ha ni el token ni el codi', async () => {
		const { token, codi } = await demana();
		const files = await db.prepare('SELECT * FROM accessos').all();
		const tot = JSON.stringify(files.results);
		expect(tot).not.toContain(token);
		expect(tot).not.toContain(`"${codi}"`);
	});
});

describe('entrar amb el codi', () => {
	it('entra amb el codi bo i crea el compte', async () => {
		const { codi } = await demana();
		const r = await entraAmbCodi(db, 'anna@exemple.cat', codi, T0 + MINUT);
		expect(r.estat).toBe('dins');
		if (r.estat !== 'dins') return;
		const usuari = await usuariDeSessio(db, r.sessio.token, T0 + 2 * MINUT);
		expect(usuari?.correu).toBe('anna@exemple.cat');
	});
	it('accepta el codi amb espais (com «123 456»)', async () => {
		const { codi } = await demana();
		const r = await entraAmbCodi(db, 'anna@exemple.cat', `${codi.slice(0, 3)} ${codi.slice(3)}`, T0 + MINUT);
		expect(r.estat).toBe('dins');
	});
	it('rebutja un codi caducat', async () => {
		const { codi } = await demana();
		const r = await entraAmbCodi(db, 'anna@exemple.cat', codi, T0 + CADUCITAT_ACCES + 1);
		expect(r.estat).toBe('incorrecte');
	});
	it('rebutja un codi ja gastat', async () => {
		const { codi } = await demana();
		expect((await entraAmbCodi(db, 'anna@exemple.cat', codi, T0 + MINUT)).estat).toBe('dins');
		expect((await entraAmbCodi(db, 'anna@exemple.cat', codi, T0 + 2 * MINUT)).estat).toBe('incorrecte');
	});
	it('rebutja el codi bo amb un correu equivocat', async () => {
		const { codi } = await demana();
		await demana('pere@exemple.cat');
		expect((await entraAmbCodi(db, 'pere@exemple.cat', codi, T0 + MINUT)).estat).toBe('incorrecte');
		// I el codi continua servint per al seu correu
		expect((await entraAmbCodi(db, 'anna@exemple.cat', codi, T0 + MINUT)).estat).toBe('dins');
	});
	it('bloqueja després de massa errors, encara que després el codi sigui bo', async () => {
		const { codi } = await demana();
		const dolent = codi === '000000' ? '111111' : '000000';
		for (let i = 1; i < MAX_ERRORS; i++) {
			expect((await entraAmbCodi(db, 'anna@exemple.cat', dolent, T0 + i)).estat).toBe('incorrecte');
		}
		expect((await entraAmbCodi(db, 'anna@exemple.cat', dolent, T0 + MAX_ERRORS)).estat).toBe('massa-intents');
		expect((await entraAmbCodi(db, 'anna@exemple.cat', codi, T0 + MINUT)).estat).toBe('massa-intents');
	});
	it('els errors d\'un correu no bloquegen els altres', async () => {
		await demana();
		const { codi } = await demana('pere@exemple.cat');
		for (let i = 0; i < MAX_ERRORS; i++) await entraAmbCodi(db, 'anna@exemple.cat', '999999', T0 + i);
		expect((await entraAmbCodi(db, 'pere@exemple.cat', codi, T0 + MINUT)).estat).toBe('dins');
	});
	it('valen tots els codis no caducats, no només l\'últim', async () => {
		const primer = await demana('anna@exemple.cat', T0);
		const segon = await demana('anna@exemple.cat', T0 + 2 * MINUT);
		expect(primer.codi === segon.codi).toBe(false);
		expect((await entraAmbCodi(db, 'anna@exemple.cat', primer.codi, T0 + 3 * MINUT)).estat).toBe('dins');
		expect((await entraAmbCodi(db, 'anna@exemple.cat', segon.codi, T0 + 3 * MINUT)).estat).toBe('dins');
	});
});

describe('límit diari', () => {
	it('passat MAX_ERRORS_DIA intents en 24 h, ni el codi bo no serveix', async () => {
		let codi = '';
		for (let i = 0; i < 6; i++) {
			// Un codi nou cada 61 minuts, perquè ni la finestra de 15 minuts ni l'espera creixent hi intervinguin
			codi = (await demana('anna@exemple.cat', T0 + i * 61 * MINUT)).codi;
			const dolent = codi === '000000' ? '111111' : '000000';
			for (let j = 0; j < 3; j++) await entraAmbCodi(db, 'anna@exemple.cat', dolent, T0 + i * 61 * MINUT + (j + 1) * 1000);
		}
		expect(6 * 3).toBeGreaterThan(MAX_ERRORS_DIA);
		const t = T0 + 6 * 61 * MINUT;
		expect((await entraAmbCodi(db, 'anna@exemple.cat', codi, t)).estat).toBe('massa-intents-dia');
		// L'endemà, el límit ja no hi és
		const nou = (await demana('anna@exemple.cat', T0 + 2 * DIA)).codi;
		expect((await entraAmbCodi(db, 'anna@exemple.cat', nou, T0 + 2 * DIA + MINUT)).estat).toBe('dins');
	});
});

describe("entrar amb l'enllaç", () => {
	it('obrir l\'enllaç no el gasta; prémer «Entra» sí', async () => {
		const { token } = await demana();
		expect(await enllacValid(db, token, T0 + MINUT)).toEqual({ correu: 'anna@exemple.cat', recorda: true });
		expect(await enllacValid(db, token, T0 + MINUT)).not.toBeNull();
		expect((await entraAmbEnllac(db, token, T0 + MINUT)).estat).toBe('dins');
		expect(await enllacValid(db, token, T0 + MINUT)).toBeNull();
		expect((await entraAmbEnllac(db, token, T0 + MINUT)).estat).toBe('caducat');
	});
	it("gastar l'enllaç gasta el codi, i al revés", async () => {
		const a = await demana();
		await entraAmbEnllac(db, a.token, T0 + MINUT);
		expect((await entraAmbCodi(db, 'anna@exemple.cat', a.codi, T0 + MINUT)).estat).toBe('incorrecte');

		const b = await demana('anna@exemple.cat', T0 + 2 * MINUT);
		await entraAmbCodi(db, 'anna@exemple.cat', b.codi, T0 + 3 * MINUT);
		expect((await entraAmbEnllac(db, b.token, T0 + 3 * MINUT)).estat).toBe('caducat');
	});
	it("l'enllaç caduca als 15 minuts", async () => {
		const { token } = await demana();
		expect((await entraAmbEnllac(db, token, T0 + CADUCITAT_ACCES + 1)).estat).toBe('caducat');
	});
	it('dues peticions alhora només obren una sessió', async () => {
		const { token } = await demana();
		const resultats = await Promise.all([entraAmbEnllac(db, token, T0 + 1), entraAmbEnllac(db, token, T0 + 1)]);
		expect(resultats.filter((r) => r.estat === 'dins')).toHaveLength(1);
		const { results } = await db.prepare('SELECT count(*) AS n FROM sessions').all<{ n: number }>();
		expect(results[0].n).toBe(1);
	});
});

describe('sessions i compte', () => {
	it('«Recorda aquest dispositiu» dona 30 dies; si no, un dia', async () => {
		const a = await demana('anna@exemple.cat', T0, true);
		const r = await entraAmbEnllac(db, a.token, T0);
		expect(r.estat === 'dins' && r.sessio.caduca).toBe(T0 + SESSIO_LLARGA);

		const b = await demana('pere@exemple.cat', T0, false);
		const r2 = await entraAmbEnllac(db, b.token, T0);
		expect(r2.estat === 'dins' && r2.sessio.caduca).toBe(T0 + SESSIO_CURTA);
		if (r2.estat !== 'dins') return;
		expect(await usuariDeSessio(db, r2.sessio.token, T0 + SESSIO_CURTA + 1)).toBeNull();
	});
	it('sortir tanca la sessió', async () => {
		const a = await demana();
		const r = await entraAmbEnllac(db, a.token, T0);
		if (r.estat !== 'dins') throw new Error();
		await tancaSessio(db, r.sessio.token);
		expect(await usuariDeSessio(db, r.sessio.token, T0)).toBeNull();
	});
	it('desa el progrés i esborrar el compte ho esborra tot', async () => {
		const a = await demana();
		const r = await entraAmbEnllac(db, a.token, T0);
		if (r.estat !== 'dins') throw new Error();
		const usuari = (await usuariDeSessio(db, r.sessio.token, T0))!;
		await marcaCapitol(db, usuari.id, 'par/tema/capitol-1', true, T0);
		await marcaCapitol(db, usuari.id, 'par/tema/capitol-1', true, T0 + 1); // dues vegades: una sola fila
		await marcaCapitol(db, usuari.id, 'par/tema/capitol-2', true, T0);
		await marcaCapitol(db, usuari.id, 'par/tema/capitol-2', false, T0);
		expect((await capitolsLlegits(db, usuari.id)).map((f) => f.capitol)).toEqual(['par/tema/capitol-1']);

		await esborraCompte(db, usuari);
		for (const taula of ['usuaris', 'sessions', 'progres', 'accessos']) {
			const { results } = await db.prepare(`SELECT count(*) AS n FROM ${taula}`).all<{ n: number }>();
			expect(results[0].n, taula).toBe(0);
		}
	});
});

describe('neteja', () => {
	it('esborra els comptes inactius de fa més de dos anys, amb el progrés', async () => {
		const { netejaCaducats, INACTIVITAT_MAXIMA } = await import('../src/lib/acces');
		const a = await demana('vell@exemple.cat', T0);
		const r = await entraAmbEnllac(db, a.token, T0);
		if (r.estat !== 'dins') throw new Error();
		const vell = (await usuariDeSessio(db, r.sessio.token, T0))!;
		await marcaCapitol(db, vell.id, 'par/tema/capitol', true, T0);

		const b = await demana('nou@exemple.cat', T0 + INACTIVITAT_MAXIMA);
		await entraAmbEnllac(db, b.token, T0 + INACTIVITAT_MAXIMA);

		await netejaCaducats(db, T0 + INACTIVITAT_MAXIMA + MINUT);
		const { results } = await db.prepare('SELECT correu FROM usuaris').all<{ correu: string }>();
		expect(results.map((f) => f.correu)).toEqual(['nou@exemple.cat']);
		const p = await db.prepare('SELECT count(*) AS n FROM progres').all<{ n: number }>();
		expect(p.results[0].n).toBe(0);
	});
});

describe('límit per IP', () => {
	it('no deixa demanar més de 10 correus per hora des de la mateixa IP', async () => {
		const { MAX_CORREUS_PER_IP } = await import('../src/lib/acces');
		for (let i = 0; i < MAX_CORREUS_PER_IP; i++) {
			// En grups de 3, amb els 5 minuts d'espera entre grup i grup
			const r = await demanaAcces(db, `persona${i}@exemple.cat`, true, T0 + Math.floor(i / 3) * 5 * MINUT + i, '203.0.113.7');
			expect(r.estat, `correu ${i}`).toBe('enviat');
		}
		expect((await demanaAcces(db, 'una-mes@exemple.cat', true, T0 + 20 * MINUT, '203.0.113.7')).estat).toBe('massa-correus');
		// Una altra IP sí que pot
		expect((await demanaAcces(db, 'una-mes@exemple.cat', true, T0 + 20 * MINUT, '198.51.100.1')).estat).toBe('enviat');
		// Al cap d'una hora, la primera IP torna a poder
		expect((await demanaAcces(db, 'una-altra@exemple.cat', true, T0 + 61 * MINUT, '203.0.113.7')).estat).toBe('enviat');
	});
	it('cada 3 correus seguits des de la mateixa IP, 5 minuts d’espera', async () => {
		const ip = '203.0.113.8';
		const enviats = [];
		for (let i = 0; i < 3; i++) enviats.push(await demanaAcces(db, `p${i}@exemple.cat`, true, T0 + i * 1000, ip));
		expect(enviats.map((r) => r.estat)).toEqual(['enviat', 'enviat', 'enviat']);
		expect(await demanaAcces(db, 'p3@exemple.cat', true, T0 + 10_000, ip)).toEqual({ estat: 'espera-ip', segons: 292 });
		// Si és el mateix correu d'abans de fa menys de 2 minuts, mana aquesta espera (i porta al codi)
		expect((await demanaAcces(db, 'p2@exemple.cat', true, T0 + 10_000, ip)).estat).toBe('espera');
		// Els codis enviats continuen valent
		const primer = enviats[0];
		if (primer.estat !== 'enviat') throw new Error(primer.estat);
		expect(await enllacValid(db, primer.token, T0 + 10_000)).not.toBeNull();
		expect((await demanaAcces(db, 'p3@exemple.cat', true, T0 + 2000 + 5 * MINUT, ip)).estat).toBe('enviat');
	});
	it('no desa mai la IP, només una empremta', async () => {
		await demanaAcces(db, 'anna@exemple.cat', true, T0, '203.0.113.7');
		const { results } = await db.prepare('SELECT * FROM accessos').all();
		expect(JSON.stringify(results)).not.toContain('203.0.113.7');
	});
});

describe('peticions simultànies', () => {
	it('molts codis alhora: només els 5 primers es comproven', async () => {
		const { codi } = await demana();
		const dolents = Array.from({ length: 40 }, (_, i) => String((Number(codi) + 1 + i) % 1_000_000).padStart(6, '0'));
		// Entre els 40 intents simultanis hi ha el bo, al final
		const resultats = await Promise.all([...dolents, codi].map((c) => entraAmbCodi(db, 'anna@exemple.cat', c, T0 + MINUT)));
		expect(resultats.filter((r) => r.estat === 'dins')).toHaveLength(0);
		const { results } = await db.prepare('SELECT count(*) AS n FROM intents').all<{ n: number }>();
		expect(results[0].n).toBe(41);
	});
	it('dues demandes alhora per al mateix correu: només surt un correu', async () => {
		const resultats = await Promise.all([1, 2, 3].map(() => demanaAcces(db, 'anna@exemple.cat', true, T0)));
		expect(resultats.filter((r) => r.estat === 'enviat')).toHaveLength(1);
	});
	it('el límit per IP no es reinicia a mitjanit', async () => {
		const { MAX_CORREUS_PER_IP } = await import('../src/lib/acces');
		const mitjanit = Math.ceil(T0 / 86_400_000) * 86_400_000;
		for (let i = 0; i < MAX_CORREUS_PER_IP; i++) {
			await demanaAcces(db, `p${i}@exemple.cat`, true, mitjanit - 30 * MINUT + Math.floor(i / 3) * 5 * MINUT + i, '203.0.113.9');
		}
		expect((await demanaAcces(db, 'despres@exemple.cat', true, mitjanit + MINUT, '203.0.113.9')).estat).toBe('massa-correus');
	});
	it('entrar no fa baixar el comptador de la IP', async () => {
		const { MAX_CORREUS_PER_IP } = await import('../src/lib/acces');
		const accessos = [];
		for (let i = 0; i < MAX_CORREUS_PER_IP; i++) accessos.push(await demanaAcces(db, `jo${i}@exemple.cat`, true, T0 + i * 6 * MINUT, '203.0.113.10'));
		expect(accessos.every((r) => r.estat === 'enviat')).toBe(true);
		const darrer = accessos.at(-1)!;
		if (darrer.estat !== 'enviat') throw new Error(darrer.estat);
		await entraAmbEnllac(db, darrer.token, T0 + 55 * MINUT);
		expect((await demanaAcces(db, 'jo-nou@exemple.cat', true, T0 + 58 * MINUT, '203.0.113.10')).estat).toBe('massa-correus');
	});
});

describe('iniciar sessió o crear un compte', () => {
	it('per iniciar sessió cal que el compte existeixi, i no envia res si no hi és', async () => {
		const r = await demanaAcces(db, 'nou@exemple.cat', true, T0, undefined, 'entra');
		expect(r.estat).toBe('sense-compte');
		expect((await db.prepare('SELECT count(*) AS n FROM accessos').first<{ n: number }>())?.n).toBe(0);
	});
	it('per crear un compte cal que encara no existeixi', async () => {
		const { codi } = await demana();
		await entraAmbCodi(db, 'anna@exemple.cat', codi, T0 + MINUT);
		const r = await demanaAcces(db, 'Anna@Exemple.cat', true, T0 + 5 * MINUT, undefined, 'crea');
		expect(r.estat).toBe('ja-te-compte');
	});
	it('cada mode envia el correu quan toca', async () => {
		expect((await demanaAcces(db, 'nou@exemple.cat', true, T0, undefined, 'crea')).estat).toBe('enviat');
		const { codi } = await demana('anna@exemple.cat', T0);
		await entraAmbCodi(db, 'anna@exemple.cat', codi, T0 + MINUT);
		expect((await demanaAcces(db, 'anna@exemple.cat', true, T0 + 5 * MINUT, undefined, 'entra')).estat).toBe('enviat');
	});
	it("el compte nou té l'àlies escrit en crear-lo, tant amb el codi com amb l'enllaç", async () => {
		const aliesDe = async (correu: string) =>
			(await db.prepare('SELECT alies FROM usuaris WHERE correu = ?').bind(correu).first<{ alies: string | null }>())?.alies;
		const amb = await demanaAcces(db, 'nou@exemple.cat', true, T0, undefined, 'crea', 'Nou');
		if (amb.estat !== 'enviat') throw new Error(amb.estat);
		await entraAmbCodi(db, 'nou@exemple.cat', amb.codi, T0 + MINUT);
		expect(await aliesDe('nou@exemple.cat')).toBe('Nou');

		const enllac = await demanaAcces(db, 'altre@exemple.cat', true, T0, undefined, 'crea', 'Altre');
		if (enllac.estat !== 'enviat') throw new Error(enllac.estat);
		await entraAmbEnllac(db, enllac.token, T0 + MINUT);
		expect(await aliesDe('altre@exemple.cat')).toBe('Altre');

		// Iniciar sessió no toca l'àlies, encara que se n'hi passi un
		const entra = await demanaAcces(db, 'nou@exemple.cat', true, T0 + 5 * MINUT, undefined, 'entra', 'Un altre');
		if (entra.estat !== 'enviat') throw new Error(entra.estat);
		await entraAmbCodi(db, 'nou@exemple.cat', entra.codi, T0 + 6 * MINUT);
		expect(await aliesDe('nou@exemple.cat')).toBe('Nou');
	});
});

describe('SEG-12: sessions i empremta d’IP', () => {
	async function entra(correu: string, recorda: boolean, quan = T0) {
		const d = await demana(correu, quan, recorda);
		const r = await entraAmbCodi(db, correu, d.codi, quan + MINUT);
		if (r.estat !== 'dins') throw new Error(r.estat);
		return r.sessio;
	}

	it('«tanca totes les sessions» treu les de tots els dispositius, només d’aquest usuari', async () => {
		const a1 = await entra('anna@exemple.cat', true);
		const a2 = await entra('anna@exemple.cat', false, T0 + 10 * MINUT);
		const b = await entra('berta@exemple.cat', true);
		const anna = await usuariDeSessio(db, a1.token, T0 + 2 * MINUT);
		await tancaTotesLesSessions(db, anna!.id);
		expect(await usuariDeSessio(db, a1.token, T0 + 2 * MINUT)).toBeNull();
		expect(await usuariDeSessio(db, a2.token, T0 + 2 * MINUT)).toBeNull();
		expect(await usuariDeSessio(db, b.token, T0 + 2 * MINUT)).not.toBeNull();
	});

	it('sessioDeToken diu si la sessió és de les que recorden', async () => {
		const llarga = await entra('anna@exemple.cat', true);
		const curta = await entra('berta@exemple.cat', false);
		expect((await sessioDeToken(db, llarga.token, T0 + 2 * MINUT))?.recorda).toBe(true);
		expect((await sessioDeToken(db, curta.token, T0 + 2 * MINUT))?.recorda).toBe(false);
		expect(await sessioDeToken(db, 'inventat', T0)).toBeNull();
	});

	it('amb sal, l’empremta canvia, no depèn de la sal si no n’hi ha i no es pot treure la IP', async () => {
		fixaSalIp(undefined);
		const [senseSal] = await empremtesIp('1.2.3.4', T0);
		fixaSalIp('secret');
		const [ambSal, ambSalAhir] = await empremtesIp('1.2.3.4', T0);
		expect(ambSal).not.toBe(senseSal);
		expect(ambSal).toMatch(/^[0-9a-f]{64}$/);
		expect(ambSalAhir).not.toBe(ambSal);
		expect((await empremtesIp('1.2.3.4', T0))[0]).toBe(ambSal);
		fixaSalIp('altre');
		expect((await empremtesIp('1.2.3.4', T0))[0]).not.toBe(ambSal);
		fixaSalIp(undefined);
		expect((await empremtesIp('1.2.3.4', T0))[0]).toBe(senseSal);
	});
});
