// Proves de la zona d'usuari: àlies, avisos, assignatures que curses, capítols desats i la
// descàrrega de dades. Contra una D1 de veritat (Miniflare, en memòria).
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { getPlatformProxy } from 'wrangler';
import { T0, obreD1, reinicia, usuariDeProva } from './bd';
import { INACTIVITAT_MAXIMA, esborraCompte, marcaCapitol, netejaCaducats, reclamaBenvinguda } from '../src/lib/acces';
import {
	MAX_ALIES,
	MAX_COLLABORA_ALTRES,
	MAX_CURSANT,
	SENSE_ALIES,
	assignaturesCursant,
	capitolsDesats,
	comSurt,
	dadesDelUsuari,
	desaCapitol,
	desaCursant,
	desaPerfil,
	netejaAlies,
	netejaCollabora,
	perfil,
} from '../src/lib/compte';
import { afegeixAdjunt, creaContribucio, creaProposta, responContribucio } from '../src/lib/contribucions';
import { seguentDe, type TemariMinim } from '../src/lib/continua';
import { APARENCES, esAparenca } from '../src/lib/aparenca';

let proxy: Awaited<ReturnType<typeof getPlatformProxy<{ DB: D1Database }>>>;
let db: D1Database;
let anna: number;

beforeAll(async () => {
	proxy = await obreD1();
	db = proxy.env.DB;
});
afterAll(() => proxy?.dispose());

beforeEach(async () => {
	await reinicia(db);
	anna = await usuariDeProva(db, 'anna@exemple.cat');
});

describe('àlies', () => {
	it('accepta un àlies normal i li treu els espais de sobra', () => {
		expect(netejaAlies('  Anna  B. ')).toBe('Anna B.');
		expect(netejaAlies('rbit')).toBe('rbit');
		expect(netejaAlies('Marc_Puig-1')).toBe('Marc_Puig-1');
		expect(netejaAlies('Núria Ferré')).toBe('Núria Ferré');
	});

	it('entén que no vols àlies', () => {
		expect(netejaAlies('')).toBeNull();
		expect(netejaAlies('   ')).toBeNull();
		expect(netejaAlies(null)).toBeNull();
		expect(netejaAlies(undefined)).toBeNull();
	});

	it('no deixa passar res que sembli codi, un enllaç o un nom massa llarg', () => {
		expect(netejaAlies('<b>hola</b>')).toBeUndefined();
		expect(netejaAlies('https://exemple.cat')).toBeUndefined();
		expect(netejaAlies('a')).toBeUndefined();
		expect(netejaAlies('x'.repeat(MAX_ALIES + 1))).toBeUndefined();
		expect(netejaAlies('-comenca-amb-guio')).toBeUndefined();
		expect(netejaAlies(42)).toBeUndefined();
	});

	it('sense àlies, surts com «un lector»', () => {
		expect(comSurt(null)).toBe(SENSE_ALIES);
		expect(comSurt(undefined)).toBe(SENSE_ALIES);
		expect(comSurt('rbit')).toBe('rbit');
	});
});

describe('perfil i avisos', () => {
	it('un compte nou té els avisos del web sí i els externs no', async () => {
		const jo = await perfil(db, anna);
		expect(jo?.correu).toBe('anna@exemple.cat');
		expect(jo?.alies).toBeNull();
		expect(jo?.avisosRelacionats).toBe(true);
		expect(jo?.avisosExterns).toBe(false);
	});

	it('desa només el que se li passa i deixa la resta com estava', async () => {
		await desaPerfil(db, anna, { alies: 'rbit' });
		expect((await perfil(db, anna))?.alies).toBe('rbit');
		expect((await perfil(db, anna))?.avisosRelacionats).toBe(true);

		await desaPerfil(db, anna, { avisosRelacionats: false });
		expect((await perfil(db, anna))?.alies).toBe('rbit');
		expect((await perfil(db, anna))?.avisosRelacionats).toBe(false);

		// Treure l'àlies és passar-hi null a propòsit, no deixar-lo fora
		await desaPerfil(db, anna, { alies: null });
		expect((await perfil(db, anna))?.alies).toBeNull();

		await desaPerfil(db, anna, {});
		expect((await perfil(db, anna))?.avisosRelacionats).toBe(false);
	});
});

describe('aparença', () => {
	it('no en té cap fins que en tria una, i es desa sense tocar la resta', async () => {
		expect((await perfil(db, anna))?.aparenca).toBeNull();
		await desaPerfil(db, anna, { alies: 'rbit' });
		await desaPerfil(db, anna, { aparenca: 'confort' });
		expect((await perfil(db, anna))?.aparenca).toBe('confort');
		expect((await perfil(db, anna))?.alies).toBe('rbit');
	});

	it('només accepta les aparences que existeixen', () => {
		for (const a of APARENCES) expect(esAparenca(a)).toBe(true);
		expect(esAparenca('rosa')).toBe(false);
		expect(esAparenca(null)).toBe(false);
	});
});

describe('assignatures que curso', () => {
	it('desa la llista sencera: afegeix les noves i treu les que ja no hi són', async () => {
		await desaCursant(db, anna, ['par', 'pro2'], T0);
		expect(await assignaturesCursant(db, anna)).toEqual(['par', 'pro2']);

		await desaCursant(db, anna, ['pro2', 'eda'], T0 + 1000);
		expect((await assignaturesCursant(db, anna)).sort()).toEqual(['eda', 'pro2']);

		await desaCursant(db, anna, [], T0 + 2000);
		expect(await assignaturesCursant(db, anna)).toEqual([]);
	});

	it('no es repeteix i no en passa del màxim', async () => {
		await desaCursant(db, anna, ['par', 'par', 'par'], T0);
		expect(await assignaturesCursant(db, anna)).toEqual(['par']);

		await desaCursant(db, anna, Array.from({ length: MAX_CURSANT + 5 }, (_, i) => `a${i}`), T0);
		expect(await assignaturesCursant(db, anna)).toHaveLength(MAX_CURSANT);
	});

	it('desar dues vegades el mateix no canvia res', async () => {
		await desaCursant(db, anna, ['par'], T0);
		await desaCursant(db, anna, ['par'], T0 + 1000);
		expect(await assignaturesCursant(db, anna)).toEqual(['par']);
	});

	it('guarda l\'ordre en què les envies', async () => {
		await desaCursant(db, anna, ['par', 'pro2', 'eda'], T0);
		await desaCursant(db, anna, ['eda', 'par', 'pro2'], T0 + 1000);
		expect(await assignaturesCursant(db, anna)).toEqual(['eda', 'par', 'pro2']);
		await desaCursant(db, anna, ['pro2', 'ic', 'eda'], T0 + 2000);
		expect(await assignaturesCursant(db, anna)).toEqual(['pro2', 'ic', 'eda']);
	});

	it('cada usuari té la seva llista', async () => {
		const marc = await usuariDeProva(db, 'marc@exemple.cat');
		await desaCursant(db, anna, ['par'], T0);
		await desaCursant(db, marc, ['eda'], T0);
		expect(await assignaturesCursant(db, anna)).toEqual(['par']);
		expect(await assignaturesCursant(db, marc)).toEqual(['eda']);
	});
});

describe('desa per a després', () => {
	it('desa, no es repeteix i es pot treure', async () => {
		await desaCapitol(db, anna, 'par/01-introduccio/02-lleis', true, T0);
		await desaCapitol(db, anna, 'par/01-introduccio/02-lleis', true, T0 + 500);
		expect(await capitolsDesats(db, anna)).toEqual([{ capitol: 'par/01-introduccio/02-lleis', desatEl: T0 }]);

		await desaCapitol(db, anna, 'par/01-introduccio/02-lleis', false);
		expect(await capitolsDesats(db, anna)).toEqual([]);
	});

	it('treure un que no hi era no peta', async () => {
		await desaCapitol(db, anna, 'par/x/y', false);
		expect(await capitolsDesats(db, anna)).toEqual([]);
	});

	it('és una cosa diferent de «fet»', async () => {
		await desaCapitol(db, anna, 'par/01-introduccio/02-lleis', true, T0);
		await marcaCapitol(db, anna, 'eda/01-cost/01-cost', true, T0);
		expect(await capitolsDesats(db, anna)).toHaveLength(1);
		expect((await capitolsDesats(db, anna))[0].capitol).toBe('par/01-introduccio/02-lleis');
	});
});

describe('descarrega les meves dades', () => {
	it('hi surt tot el que sabem de tu, i les dates es llegeixen', async () => {
		await desaPerfil(db, anna, { alies: 'rbit' });
		await desaCursant(db, anna, ['par'], T0);
		await marcaCapitol(db, anna, 'par/01-introduccio/02-lleis', true, T0);
		await desaCapitol(db, anna, 'par/01-introduccio/03-amdahl', true, T0);
		await creaProposta(db, anna, { cami: 'Material/par/01-introduccio/02-lleis.mdx', shaBase: 'a'.repeat(40), text: 'hola', nota: 'Hi faltava una coma.' }, T0);
		const c = await creaContribucio(db, anna, { tipus: 'dubte', assumpte: 'No entenc Amdahl', cos: 'x'.repeat(50) }, T0);
		if (c.estat !== 'enviada') throw new Error('no enviada');
		await responContribucio(db, c.id, { admin: true }, 'Ara t’ho explico.', T0 + 1000);

		const dades = await dadesDelUsuari(db, { id: anna, correu: 'anna@exemple.cat', creat: T0 });
		expect(dades.compte?.correu).toBe('anna@exemple.cat');
		expect(dades.compte?.alies).toBe('rbit');
		expect(dades.assignaturesCursant).toEqual(['par']);
		expect(dades.capitolsFets).toHaveLength(1);
		expect(dades.capitolsDesats).toHaveLength(1);
		expect(dades.propostes).toHaveLength(1);
		expect(dades.contribucions).toHaveLength(1);
		expect(dades.contribucions[0].respostes).toEqual([
			{ de: 'AulariBIT', cos: 'Ara t’ho explico.', creat: new Date(T0 + 1000).toISOString() },
		]);
		// Les dates han de ser llegibles, no mil·lisegons
		expect(dades.capitolsFets[0].quan).toBe(new Date(T0).toISOString());
		// I es pot desar com a JSON sense sorpreses
		expect(() => JSON.stringify(dades)).not.toThrow();
	});

	it('un compte acabat de fer no peta i surt buit', async () => {
		const dades = await dadesDelUsuari(db, { id: anna, correu: 'anna@exemple.cat', creat: T0 });
		expect(dades.capitolsFets).toEqual([]);
		expect(dades.contribucions).toEqual([]);
		expect(dades.propostes).toEqual([]);
	});
});

describe('esborrar el compte', () => {
	it('no deixa cap rastre a cap taula', async () => {
		await desaPerfil(db, anna, { alies: 'rbit' });
		await desaCursant(db, anna, ['par'], T0);
		await marcaCapitol(db, anna, 'par/a/b', true, T0);
		await desaCapitol(db, anna, 'par/a/c', true, T0);
		await creaProposta(db, anna, { cami: 'Material/par/a/b.mdx', shaBase: 'a'.repeat(40), text: 'hola', nota: 'Una coma de més.' }, T0);
		const c = await creaContribucio(db, anna, { tipus: 'error', assumpte: 'Enllaç trencat', cos: 'x'.repeat(50) }, T0);
		if (c.estat !== 'enviada') throw new Error('no enviada');
		await responContribucio(db, c.id, { admin: true }, 'Gràcies, arreglat.', T0 + 1000);

		await esborraCompte(db, { id: anna, correu: 'anna@exemple.cat', creat: T0 });

		for (const taula of ['usuaris', 'progres', 'desats', 'cursant', 'propostes', 'contribucions', 'missatges', 'adjunts']) {
			const fila = await db.prepare(`SELECT count(*) as n FROM ${taula}`).first<{ n: number }>();
			expect(fila!.n, `han quedat files a ${taula}`).toBe(0);
		}
	});

	it('la neteja dels comptes inactius diu quins fitxers han quedat sense amo', async () => {
		const c = await creaContribucio(db, anna, { tipus: 'material', assumpte: 'Apunts meus', cos: 'x'.repeat(50) }, T0);
		if (c.estat !== 'enviada') throw new Error('no enviada');
		await afegeixAdjunt(db, c.id, { clau: `contribucions/${c.id}/abc-apunts.pdf`, nom: 'apunts.pdf', tipus: 'application/pdf', mida: 10 }, T0);

		// Encara hi entra: no s'esborra res i no hi ha cap fitxer per treure
		expect(await netejaCaducats(db, T0 + INACTIVITAT_MAXIMA - 1000)).toEqual([]);

		// Dos anys sense entrar: el compte marxa i ens diu quin fitxer hem de treure del bucket
		const claus = await netejaCaducats(db, T0 + INACTIVITAT_MAXIMA + 1000);
		expect(claus).toEqual([`contribucions/${c.id}/abc-apunts.pdf`]);
		const fila = await db.prepare('SELECT count(*) as n FROM usuaris').first<{ n: number }>();
		expect(fila!.n).toBe(0);
	});

	it('no s’emporta les dades de ningú altre', async () => {
		const marc = await usuariDeProva(db, 'marc@exemple.cat');
		await marcaCapitol(db, marc, 'par/a/b', true, T0);
		await desaCursant(db, marc, ['eda'], T0);
		await marcaCapitol(db, anna, 'par/a/b', true, T0);

		await esborraCompte(db, { id: anna, correu: 'anna@exemple.cat', creat: T0 });

		expect(await assignaturesCursant(db, marc)).toEqual(['eda']);
		const fila = await db.prepare('SELECT count(*) as n FROM progres').first<{ n: number }>();
		expect(fila!.n).toBe(1);
	});
});

describe('correu de benvinguda', () => {
	it('només li toca una vegada, encara que entri dues vegades alhora', async () => {
		expect(await reclamaBenvinguda(db, anna)).toBe(true);
		expect(await reclamaBenvinguda(db, anna)).toBe(false);

		// L'enllaç i el codi poden arribar al mateix moment: només un se'l queda
		const marc = await usuariDeProva(db, 'marc@exemple.cat');
		const alhora = await Promise.all([reclamaBenvinguda(db, marc), reclamaBenvinguda(db, marc)]);
		expect(alhora.filter(Boolean)).toHaveLength(1);
	});

	it('a un usuari que no existeix, no li toca', async () => {
		expect(await reclamaBenvinguda(db, 999)).toBe(false);
	});
});

// Pura: sense base de dades
describe('per on continues una assignatura', () => {
	const cap = (tema: number, n: number) => ({
		id: `par/t${tema}/c${n}`,
		titol: `Capítol ${tema}.${n}`,
		ruta: `/par/t${tema}/c${n}`,
		numero: n,
	});
	const par: TemariMinim = {
		sigla: 'PAR',
		temes: [
			{ numero: 1, capitols: [cap(1, 1), cap(1, 2)] },
			{ numero: 2, capitols: [cap(2, 1), cap(2, 2)] },
		],
	};

	it('sense cap capítol llegit, et fa començar pel primer', () => {
		expect(seguentDe(par, new Set())).toEqual({
			quin: 'comenca',
			capitol: { titol: 'Capítol 1.1', ruta: '/par/t1/c1', on: 'PAR · 1.1' },
			total: 4,
			fets: 0,
		});
	});

	it('si has saltat capítols, et torna al primer forat i no al següent de l’últim', () => {
		const r = seguentDe(par, new Set(['par/t1/c1', 'par/t2/c1']));
		expect(r.quin).toBe('repren');
		expect(r.capitol?.ruta).toBe('/par/t1/c2');
		expect(r.fets).toBe(2);
	});

	it('amb tots llegits, no hi ha botó', () => {
		const r = seguentDe(par, new Set(['par/t1/c1', 'par/t1/c2', 'par/t2/c1', 'par/t2/c2']));
		expect(r).toEqual({ quin: 'acabada', capitol: null, total: 4, fets: 4 });
	});

	it('no compta els capítols d’altres assignatures', () => {
		expect(seguentDe(par, new Set(['pro2/t1/c1'])).fets).toBe(0);
	});

	it('una assignatura sense capítols no té botó', () => {
		expect(seguentDe({ sigla: 'EDA', temes: [] }, new Set(['par/t1/c1']))).toEqual({
			quin: 'buida',
			capitol: null,
			total: 0,
			fets: 0,
		});
	});
});

describe('donar un cop de mà', () => {
	it("neteja la tria: només les opcions que hi ha, i el text només amb «Una altra cosa»", () => {
		expect(netejaCollabora('no', '')).toEqual({ collabora: null, collaboraAltres: null });
		expect(netejaCollabora('<b>', 'hola')).toEqual({ collabora: null, collaboraAltres: null });
		expect(netejaCollabora('apunts', 'no compta')).toEqual({ collabora: 'apunts', collaboraAltres: null });
		expect(netejaCollabora('altres', '  Fer   vídeos ')).toEqual({ collabora: 'altres', collaboraAltres: 'Fer vídeos' });
		expect(netejaCollabora('altres', 'x'.repeat(500)).collaboraAltres).toHaveLength(MAX_COLLABORA_ALTRES);
	});
});
