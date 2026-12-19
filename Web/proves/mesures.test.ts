// Les mesures: què s'accepta del navegador i com se suma
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { clicNet, desa, franja, horaABarcelona, normalitza, perCamiIClau, perClau, resumPerPagina } from '../src/lib/mesures';
import { obreD1, reinicia } from './bd';

const valides = new Set(['/', '/par', '/par/mesurar/amdahl', '/forum']);
const ara = new Date('2026-12-17T10:30:00Z'); // 11:30 a Barcelona

describe('normalitza', () => {
	it("en obrir una pàgina: d'on ve, pantalla, aparença i l'hora", () => {
		const s = normalitza(
			{ e: [{ m: 'origen', c: 'www.google.com' }, { m: 'pantalla', c: 'mobil' }, { m: 'aparenca', c: 'fosc' }] },
			'/par',
			valides,
			ara,
		);
		expect(s).toEqual([
			{ mena: 'origen', clau: 'google.com', n: 1, suma: 0 },
			{ mena: 'pantalla', clau: 'mobil', n: 1, suma: 0 },
			{ mena: 'aparenca', clau: 'fosc', n: 1, suma: 0 },
			{ mena: 'hora', clau: '11', n: 1, suma: 0 },
		]);
	});
	it('les campanyes i les pàgines de la web', () => {
		expect(normalitza({ e: [{ m: 'origen', c: 'campanya:Instagram' }] }, '/', valides, ara)[0].clau).toBe('campanya:instagram');
		expect(normalitza({ e: [{ m: 'des-de', c: '/par/' }] }, '/', valides, ara)[0].clau).toBe('/par');
		expect(normalitza({ e: [{ m: 'des-de', c: '/no-hi-es' }] }, '/', valides, ara)[0].clau).toBe('altres');
	});
	it("l'estona: una vista la primera vegada, només segons després", () => {
		expect(normalitza({ e: [{ m: 'temps', c: 'primer', s: 95 }] }, '/', valides, ara)).toEqual([{ mena: 'temps', clau: '1–3 min', n: 1, suma: 95 }]);
		expect(normalitza({ e: [{ m: 'temps', c: 'mes', s: 20 }] }, '/', valides, ara)).toEqual([{ mena: 'temps', clau: '+', n: 0, suma: 20 }]);
		expect(normalitza({ e: [{ m: 'temps', c: 'primer', s: 99999 }] }, '/', valides, ara)[0]).toMatchObject({ clau: '>30 min', suma: 3600 });
	});
	it('agrupa les repetides i descarta el que no val', () => {
		const s = normalitza(
			{ e: [{ m: 'lectura', c: '25' }, { m: 'lectura', c: '25' }, { m: 'lectura', c: '33' }, { m: 'inventada', c: 'x' }, null, 7] },
			'/',
			valides,
			ara,
		);
		expect(s).toEqual([{ mena: 'lectura', clau: '25', n: 2, suma: 0 }]);
		expect(normalitza('brossa', '/', valides, ara)).toEqual([]);
		expect(normalitza({ e: Array.from({ length: 100 }, () => ({ m: 'lectura', c: '50' })) }, '/', valides, ara)[0].n).toBe(40);
	});
	it('les cerques, en minúscula i sense correus', () => {
		expect(normalitza({ e: [{ m: 'cerca', c: '  Amdahl  ', s: 3 }] }, '/', valides, ara)).toEqual([{ mena: 'cerca', clau: 'amdahl', n: 1, suma: 3 }]);
		expect(normalitza({ e: [{ m: 'cerca', c: 'jo@exemple.cat', s: 0 }] }, '/', valides, ara)).toEqual([]);
	});
});

describe('clics', () => {
	it('enllaços, llocs de fora, àncores i botons', () => {
		expect(clicNet('a:/par/mesurar/amdahl', '/', valides)).toBe('a:/par/mesurar/amdahl');
		expect(clicNet('a:/forum/123', '/', valides)).toBe('a:/forum/fil');
		expect(clicNet('a:/documents/manual.pdf', '/', valides)).toBe('a:/documents/manual.pdf');
		expect(clicNet('a:/qualsevol/cosa', '/', valides)).toBe('a:altres');
		expect(clicNet('x:www.youtube.com', '/', valides)).toBe('x:youtube.com');
		expect(clicNet('#què-és', '/', valides)).toBe('#què-és');
		expect(clicNet('b:Prova-ho', '/', valides)).toBe('b:Prova-ho');
	});
	it('res de qui mira', () => {
		expect(clicNet('b:El teu compte (jo@exemple.cat)', '/', valides)).toBe('b:El teu compte');
		expect(clicNet('b:jo@exemple.cat', '/', valides)).toBeNull();
		expect(clicNet('b:Un fil privat', '/forum', valides)).toBe('b:(botó del Fòrum)');
		expect(clicNet('b:', '/', valides)).toBeNull();
	});
});

describe('franges i hores', () => {
	it('franja', () => {
		expect(franja(0)).toBe('<10 s');
		expect(franja(10)).toBe('10–30 s');
		expect(franja(1800)).toBe('>30 min');
	});
	it('hora de Barcelona', () => {
		expect(horaABarcelona(new Date('2026-12-17T23:30:00Z'))).toBe('00');
		expect(horaABarcelona(new Date('2026-07-17T10:00:00Z'))).toBe('12');
	});
});

describe('a la D1', () => {
	let proxy: Awaited<ReturnType<typeof obreD1>>;
	let db: D1Database;
	beforeAll(async () => {
		proxy = await obreD1();
		db = proxy.env.DB;
	});
	afterAll(() => proxy.dispose());
	beforeEach(() => reinicia(db));

	const f = { desde: '2026-12-01', quis: ['anonim', 'usuari'] as const };

	it('suma i separa per tipus de visita', async () => {
		await desa(db, '/par', [{ mena: 'clic', clau: 'b:Prova-ho', n: 1, suma: 0 }], 'anonim', ara);
		await desa(db, '/par', [{ mena: 'clic', clau: 'b:Prova-ho', n: 2, suma: 0 }], 'anonim', ara);
		await desa(db, '/par', [{ mena: 'clic', clau: 'b:Prova-ho', n: 5, suma: 0 }], 'editor', ara);
		expect(await perClau(db, 'clic', f)).toEqual([{ clau: 'b:Prova-ho', n: 3, suma: 0 }]);
		expect(await perCamiIClau(db, 'clic', { ...f, quis: ['editor'] })).toEqual([{ cami: '/par', clau: 'b:Prova-ho', n: 5, suma: 0 }]);
		expect(await perClau(db, 'clic', { ...f, assignatura: 'pro2' })).toEqual([]);
	});

	it('el resum de cada pàgina', async () => {
		await desa(db, '/par', [
			{ mena: 'temps', clau: '1–3 min', n: 2, suma: 200 },
			{ mena: 'temps', clau: '+', n: 0, suma: 40 },
			{ mena: 'lectura', clau: '100', n: 1, suma: 0 },
			{ mena: 'origen', clau: 'google.com', n: 2, suma: 0 },
		], 'anonim', ara);
		// Una de les dues vistes de /par va després a /par/mesurar/amdahl
		await desa(db, '/par/mesurar/amdahl', [{ mena: 'des-de', clau: '/par', n: 1, suma: 0 }], 'anonim', ara);
		const r = (await resumPerPagina(db, f)).get('/par')!;
		expect(r).toEqual({ mesurades: 2, segons: 240, fites: { '100': 1 }, entrades: 2, seguents: 1 });
	});
});
