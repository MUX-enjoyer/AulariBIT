// El comptador de visites: quins camins es compten i com s'omplen els dies del gràfic
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { camiNet, comptaVisita, diaDeFa, mesVistes, omplDies, QUIS, totalDe, visitesPerDia, zero } from '../src/lib/visites';
import { obreD1, reinicia } from './bd';

const valides = new Set(['/', '/par', '/par/mesurar/amdahl', '/llegat']);

describe('camí net', () => {
	it('accepta les pàgines que existeixen, sense paràmetres ni barra final', () => {
		expect(camiNet('/', valides)).toBe('/');
		expect(camiNet('/par/', valides)).toBe('/par');
		expect(camiNet('/par/mesurar/amdahl?x=1#apartat', valides)).toBe('/par/mesurar/amdahl');
		expect(camiNet('/llegat%2F', valides)).toBe('/llegat');
	});
	it('rebutja la resta', () => {
		for (const dolent of ['/no-existeix', '/admin', '', 'par', null, 42, '/%E0%A4%A', 'x'.repeat(400)]) {
			expect(camiNet(dolent, valides)).toBeNull();
		}
	});
});

describe('dies del gràfic', () => {
	const ara = new Date('2026-11-07T10:00:00Z');
	it('compta enrere en hora de Barcelona', () => {
		expect(diaDeFa(0, ara)).toBe('2026-11-07');
		expect(diaDeFa(6, ara)).toBe('2026-11-01');
	});
	it('posa 0 als dies sense visites i acaba avui', () => {
		const serie = omplDies([{ dia: '2026-11-05', anonim: 3, usuari: 1, editor: 0 }], 3, ara);
		expect(serie).toEqual([
			{ dia: '2026-11-05', anonim: 3, usuari: 1, editor: 0 },
			{ dia: '2026-11-06', ...zero() },
			{ dia: '2026-11-07', ...zero() },
		]);
	});
});

describe('comptador a la D1', () => {
	let proxy: Awaited<ReturnType<typeof obreD1>>;
	let db: D1Database;
	beforeAll(async () => {
		proxy = await obreD1();
		db = proxy.env.DB;
	});
	afterAll(() => proxy.dispose());
	beforeEach(() => reinicia(db));

	const dia1 = new Date('2026-11-06T10:00:00Z');
	const dia2 = new Date('2026-11-07T10:00:00Z');

	it('suma per pàgina i dia', async () => {
		await comptaVisita(db, '/par/a/b', dia1);
		await comptaVisita(db, '/par/a/b', dia1);
		await comptaVisita(db, '/par', dia2);
		await comptaVisita(db, '/pro1/x', dia2);
		expect((await visitesPerDia(db, '2026-11-01')).map((f) => [f.dia, f.anonim])).toEqual([
			['2026-11-06', 2],
			['2026-11-07', 2],
		]);
		expect((await mesVistes(db, '2026-11-01')).map((f) => [f.cami, f.anonim])[0]).toEqual(['/par/a/b', 2]);
	});

	it('separa sense compte, amb compte i editors', async () => {
		await comptaVisita(db, '/par', dia1, 'anonim');
		await comptaVisita(db, '/par', dia1, 'usuari');
		await comptaVisita(db, '/par', dia1, 'usuari');
		await comptaVisita(db, '/pro1', dia1, 'editor');
		await comptaVisita(db, '/pro1', dia1, 'editor');
		await comptaVisita(db, '/pro1', dia1, 'editor');
		await comptaVisita(db, '/pro1', dia1, 'editor');
		expect(await visitesPerDia(db, '2026-11-01')).toEqual([{ dia: '2026-11-06', anonim: 1, usuari: 2, editor: 4 }]);
		// Per defecte, sense editors: /pro1 no hi surt; amb editors, passa davant
		expect((await mesVistes(db, '2026-11-01')).map((f) => f.cami)).toEqual(['/par']);
		expect((await mesVistes(db, '2026-11-01', null, 25, QUIS)).map((f) => f.cami)).toEqual(['/pro1', '/par']);
		// Només els que no tenen compte, o cap tipus
		expect((await mesVistes(db, '2026-11-01', null, 25, ['anonim'])).map((f) => [f.cami, totalDe(f, ['anonim'])])).toEqual([['/par', 1]]);
		expect(await mesVistes(db, '2026-11-01', null, 25, [])).toEqual([]);
	});

	it('filtra per assignatura (i no confon /par amb /parxx)', async () => {
		await comptaVisita(db, '/par', dia1);
		await comptaVisita(db, '/par/a/b', dia1);
		await comptaVisita(db, '/parxx', dia1);
		expect((await mesVistes(db, '2026-11-01', 'par')).map((f) => f.cami).sort()).toEqual(['/par', '/par/a/b']);
		expect(await visitesPerDia(db, '2026-11-07', 'par')).toEqual([]);
	});
});
