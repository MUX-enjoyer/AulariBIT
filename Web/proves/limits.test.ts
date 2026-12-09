// Proves dels límits de peticions (src/lib/limits.ts) i de l'espera per correus inexistents del
// login, contra una D1 de veritat (Miniflare, en memòria).
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { getPlatformProxy } from 'wrangler';
import { T0, reinicia, usuariDeProva } from './bd';
import { demanaAcces, MINUT, netejaCaducats } from '../src/lib/acces';
import { apuntaPeticio, clausDe, digues, espaiAdjunts, HORA, type Limit } from '../src/lib/limits';

let proxy: Awaited<ReturnType<typeof getPlatformProxy<{ DB: D1Database }>>>;
let db: D1Database;

beforeAll(async () => {
	proxy = await getPlatformProxy<{ DB: D1Database }>({ persist: false });
	db = proxy.env.DB;
});
afterAll(() => proxy?.dispose());
beforeEach(() => reinicia(db));

const PER_HORA: Limit[] = [{ max: 3, finestra: HORA }];

describe('apuntaPeticio', () => {
	it('deixa passar fins al màxim i després diu quant cal esperar', async () => {
		for (let i = 0; i < 3; i++) expect((await apuntaPeticio(db, 'contacte', ['a'], PER_HORA, T0 + i * MINUT)).ok).toBe(true);
		const r = await apuntaPeticio(db, 'contacte', ['a'], PER_HORA, T0 + 10 * MINUT);
		// La primera surt de la finestra a T0 + 1 hora: falten 50 minuts
		expect(r).toEqual({ ok: false, segons: 50 * 60, total: false });
		expect((await apuntaPeticio(db, 'contacte', ['a'], PER_HORA, T0 + HORA + 1)).ok).toBe(true);
	});

	it('cada IP o compte té el seu compte, i les menes no es barregen', async () => {
		for (let i = 0; i < 3; i++) await apuntaPeticio(db, 'contacte', ['a'], PER_HORA, T0);
		expect((await apuntaPeticio(db, 'contacte', ['b'], PER_HORA, T0)).ok).toBe(true);
		expect((await apuntaPeticio(db, 'contribucio', ['a'], PER_HORA, T0)).ok).toBe(true);
	});

	it('l’empremta d’ahir també compta (no es reinicia a mitjanit)', async () => {
		for (let i = 0; i < 3; i++) await apuntaPeticio(db, 'contacte', ['ahir'], PER_HORA, T0);
		expect((await apuntaPeticio(db, 'contacte', ['avui', 'ahir'], PER_HORA, T0 + MINUT)).ok).toBe(false);
	});

	it('el límit total compta les de tothom', async () => {
		const limits: Limit[] = [{ max: 10, finestra: HORA }, { max: 4, finestra: HORA, total: true }];
		for (const ip of ['a', 'b', 'c', 'd']) expect((await apuntaPeticio(db, 'contacte', [ip], limits, T0)).ok).toBe(true);
		const r = await apuntaPeticio(db, 'contacte', ['e'], limits, T0 + MINUT);
		expect(r).toMatchObject({ ok: false, total: true });
	});

	it('la neteja esborra les de més d’un dia', async () => {
		await apuntaPeticio(db, 'contacte', ['a'], PER_HORA, T0);
		await netejaCaducats(db, T0 + 25 * HORA);
		const fila = await db.prepare('SELECT count(*) AS n FROM peticions').first<{ n: number }>();
		expect(fila?.n).toBe(0);
	});
});

describe('claus', () => {
	it('amb sessió, el compte; sense, les empremtes d’avui i d’ahir', async () => {
		expect(await clausDe(7, '1.2.3.4', T0)).toEqual(['u:7']);
		const [avui, ahir] = await clausDe(null, '1.2.3.4', T0);
		expect(avui).toMatch(/^[0-9a-f]{64}$/);
		expect(ahir).not.toBe(avui);
		expect(avui).not.toContain('1.2.3.4');
	});
});

describe('login amb correus que no tenen compte', () => {
	const IP = '5.6.7.8';
	const entra = (correu: string, ara: number) => demanaAcces(db, correu, true, ara, IP, 'entra');

	it('cada 3 correus inexistents, una espera (també per als que sí que existeixen)', async () => {
		await usuariDeProva(db, 'anna@exemple.cat');
		for (let i = 0; i < 3; i++) expect((await entra(`no${i}@exemple.cat`, T0 + i * 1000)).estat).toBe('sense-compte');
		expect(await entra('no3@exemple.cat', T0 + 10_000)).toEqual({ estat: 'espera-inexistents', segons: 112 });
		expect((await entra('anna@exemple.cat', T0 + 10_000)).estat).toBe('espera-inexistents');
		// Passats els 2 minuts, se'n poden tornar a provar 3
		expect((await entra('no3@exemple.cat', T0 + 2000 + 2 * MINUT)).estat).toBe('sense-compte');
		expect((await entra('no4@exemple.cat', T0 + 3000 + 2 * MINUT)).estat).toBe('sense-compte');
		expect((await entra('no5@exemple.cat', T0 + 4000 + 2 * MINUT)).estat).toBe('sense-compte');
		expect((await entra('no6@exemple.cat', T0 + 5000 + 2 * MINUT)).estat).toBe('espera-inexistents');
	});

	it('l’espera creix a cada grup de 3: 2 minuts, 5, 10, 30 i 1 hora', async () => {
		let t = T0;
		for (const min of [2, 5, 10, 30, 60, 60]) {
			for (let i = 0; i < 3; i++) expect((await entra(`no${t}-${i}@exemple.cat`, t + i)).estat).toBe('sense-compte');
			const ultim = t + 2;
			expect(await entra('un-altre@exemple.cat', ultim + min * MINUT - 1000)).toEqual({ estat: 'espera-inexistents', segons: 1 });
			t = ultim + min * MINUT;
		}
	});

	it('l’escala es reinicia al cap d’un dia', async () => {
		for (let i = 0; i < 6; i++) await entra(`no${i}@exemple.cat`, T0 + i * 1000);
		expect((await entra('no9@exemple.cat', T0 + 10 * MINUT)).estat).toBe('sense-compte');
		expect((await entra('no10@exemple.cat', T0 + 25 * HORA)).estat).toBe('sense-compte');
		expect((await entra('no11@exemple.cat', T0 + 25 * HORA + 1)).estat).toBe('sense-compte');
		expect((await entra('no12@exemple.cat', T0 + 25 * HORA + 2)).estat).toBe('sense-compte');
		expect(await entra('no13@exemple.cat', T0 + 25 * HORA + 3)).toEqual({ estat: 'espera-inexistents', segons: 120 });
	});

	it('una altra IP no ha d’esperar', async () => {
		for (let i = 0; i < 3; i++) await entra(`no${i}@exemple.cat`, T0);
		expect((await demanaAcces(db, 'no9@exemple.cat', true, T0, '9.9.9.9', 'entra')).estat).toBe('sense-compte');
	});
});

describe('espai dels adjunts', () => {
	it('suma la mida de tots els fitxers', async () => {
		expect(await espaiAdjunts(db)).toBe(0);
		const u = await usuariDeProva(db);
		await db
			.prepare("INSERT INTO contribucions (usuari, tipus, assumpte, cos, estat, creat, actualitzat) VALUES (?1, 'dubte', 'a', 'b', 'pendent', ?2, ?2)")
			.bind(u, T0)
			.run();
		for (const [clau, mida] of [['x', 1000], ['y', 2500]] as const) {
			await db
				.prepare("INSERT INTO adjunts (contribucio, clau, nom, tipus, mida, creat) VALUES (1, ?1, 'f', 'application/pdf', ?2, ?3)")
				.bind(clau, mida, T0)
				.run();
		}
		expect(await espaiAdjunts(db)).toBe(3500);
	});
});

describe('digues', () => {
	it('diu el temps en català, arrodonit cap amunt', () => {
		expect(digues(1)).toBe('1 segon');
		expect(digues(52)).toBe('52 segons');
		expect(digues(61)).toBe('2 minuts');
		expect(digues(3600)).toBe('1 hora');
		expect(digues(3601)).toBe('2 hores');
	});
});
