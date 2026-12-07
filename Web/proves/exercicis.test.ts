// Proves dels exercicis interactius: com es corregeix cada mecànica (lib/exercicis/correccio.ts),
// com es junta el progrés del navegador amb el del compte (lib/exercicis/progres.ts) i com es
// desa a la base de dades (progres-bd.ts, contra una D1 de veritat).
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import type { getPlatformProxy } from 'wrangler';
import { obreD1, reinicia, usuariDeProva } from './bd';
import {
	barreja,
	corregeixEscriu,
	corregeixLlocs,
	corregeixOrdre,
	corregeixTria,
	llavorDe,
	llegeixLinies,
	llegeixNumero,
	type Peca,
} from '../src/lib/exercicis/correccio';
import { exercicisDe, lletraExercici, posicioLletra } from '../src/lib/exercicis/mecaniques';
import { fusiona, llegeixProgres, nouResultat } from '../src/lib/exercicis/progres';
import { desaResultat, progresDelCompte, totElProgresDelCompte } from '../src/lib/exercicis/progres-bd';

describe('Tria', () => {
	const bones = [false, true, false, false];
	test('una sola opció: la bona', () => expect(corregeixTria(bones, [1], false)).toEqual({ correcte: true, errades: [] }));
	test('una sola opció: una errònia, amb la seva explicació', () => expect(corregeixTria(bones, [2], false)).toEqual({ correcte: false, errades: [2] }));
	test('sense triar res no és correcte', () => expect(corregeixTria(bones, [], false).correcte).toBe(false));
	test('diverses: cal triar totes les bones i cap més', () => {
		const b = [true, true, false];
		expect(corregeixTria(b, [0, 1], true)).toEqual({ correcte: true, errades: [] });
		// Si en falta una de bona, s'explica la que falta
		expect(corregeixTria(b, [0], true)).toEqual({ correcte: false, errades: [1] });
		// Si n'hi ha una de més, s'explica la de més
		expect(corregeixTria(b, [0, 1, 2], true)).toEqual({ correcte: false, errades: [2] });
		expect(corregeixTria(b, [2], true)).toEqual({ correcte: false, errades: [0, 1, 2] });
	});
});

describe('Escriu', () => {
	test('llegeix números amb coma o punt', () => {
		expect(llegeixNumero('3')).toBe(3);
		expect(llegeixNumero(' 2,5 ')).toBe(2.5);
		expect(llegeixNumero('-1.25')).toBe(-1.25);
		expect(llegeixNumero('+4')).toBe(4);
		expect(llegeixNumero('tres')).toBeNull();
		expect(llegeixNumero('3x')).toBeNull();
		expect(llegeixNumero('')).toBeNull();
	});
	const explicats = [6, 3, null];
	test('la bona', () => expect(corregeixEscriu('5', 5, 0, explicats)).toEqual({ tipus: 'bona', valor: 5 }));
	test('un error amb explicació pròpia', () => expect(corregeixEscriu('3', 5, 0, explicats)).toEqual({ tipus: 'errada', valor: 3, explicacio: 1 }));
	test('qualsevol altre número: la general', () => expect(corregeixEscriu('9', 5, 0, explicats)).toEqual({ tipus: 'errada', valor: 9, explicacio: 2 }));
	test('sense general: -1', () => expect(corregeixEscriu('9', 5, 0, [6])).toMatchObject({ explicacio: -1 }));
	test('buit i no-número no compten com a intent', () => {
		expect(corregeixEscriu('  ', 5, 0, explicats).tipus).toBe('buit');
		expect(corregeixEscriu('cinc', 5, 0, explicats).tipus).toBe('no-numero');
	});
	test('amb marge', () => {
		expect(corregeixEscriu('3,3', 3.33, 0.05, []).tipus).toBe('bona');
		expect(corregeixEscriu('3,2', 3.33, 0.05, []).tipus).toBe('errada');
	});
});

describe('peces que van a llocs', () => {
	// El pop de la pila: 1 _cim, 2 _cim->seg, 3 aux, i dues de trampa (un altre _cim i nullptr)
	const peces: Peca[] = [
		{ text: '_cim', va: '1' },
		{ text: '_cim->seg', va: '2' },
		{ text: 'aux', va: '3' },
		{ text: '_cim', va: null },
		{ text: 'nullptr', va: null },
	];
	const llocs = ['1', '2', '3'];
	test('forats buits: incomplet', () => {
		expect(corregeixLlocs(peces, ['1', '2', null, null, null], llocs, 'forats')).toMatchObject({ incomplet: true, correcte: false });
	});
	test('tot al seu lloc', () => {
		expect(corregeixLlocs(peces, ['1', '2', '3', null, null], llocs, 'forats')).toEqual({ incomplet: false, correcte: true, errades: [] });
	});
	test('la de trampa igual que la bona, al forat de la bona, compta com a bona', () => {
		// Les dues «_cim»: la que posa «va="1"» es queda a la safata i la de trampa va al forat 1
		expect(corregeixLlocs(peces, [null, '2', '3', '1', null], llocs, 'forats')).toEqual({ incomplet: false, correcte: true, errades: [] });
	});
	test('dues peces iguals es poden intercanviar', () => {
		expect(corregeixLlocs(peces, [null, '2', '3', '1', null], llocs, 'forats').correcte).toBe(true);
	});
	test('una peça bona al forat equivocat i una de trampa', () => {
		expect(corregeixLlocs(peces, ['1', '3', null, null, '2'], llocs, 'forats')).toEqual({
			incomplet: false,
			correcte: false,
			errades: [
				{ peca: 1, lloc: '3' },
				{ peca: 4, lloc: '2' },
			],
		});
	});
	test('la trampa igual que una bona, al forat on no va', () => {
		expect(corregeixLlocs(peces, ['1', '2', null, '3', null], llocs, 'forats').errades).toEqual([{ peca: 3, lloc: '3' }]);
	});
	const grups: Peca[] = [
		{ text: 'a', va: 'fuita' },
		{ text: 'b', va: 'correcte' },
		{ text: 'c', va: 'fuita' },
	];
	test('classifica: cal posar-les totes', () => {
		expect(corregeixLlocs(grups, ['fuita', null, 'fuita'], ['fuita', 'correcte'], 'grups').incomplet).toBe(true);
	});
	test('classifica: cada una al seu grup, i les errades amb on les has posat', () => {
		expect(corregeixLlocs(grups, ['fuita', 'correcte', 'fuita'], ['fuita', 'correcte'], 'grups').correcte).toBe(true);
		expect(corregeixLlocs(grups, ['correcte', 'correcte', 'fuita'], ['fuita', 'correcte'], 'grups').errades).toEqual([{ peca: 0, lloc: 'correcte' }]);
	});
});

describe('Ordena', () => {
	const textos = ['Node* seg = act->seg;', 'act->seg = ant;', 'ant = act;', 'act = seg;'];
	test('en ordre', () => expect(corregeixOrdre(textos, [0, 1, 2, 3])).toEqual({ correcte: true, desplacades: [] }));
	test('una peça massa amunt', () => {
		// act = seg (la 3) posada la primera: és ella la que està fora de lloc, massa amunt
		expect(corregeixOrdre(textos, [3, 0, 1, 2])).toEqual({ correcte: false, desplacades: [{ peca: 3, sentit: 'abans' }] });
	});
	test('una peça massa avall', () => {
		expect(corregeixOrdre(textos, [1, 2, 3, 0])).toEqual({ correcte: false, desplacades: [{ peca: 0, sentit: 'despres' }] });
	});
	test('dues línies iguals es poden intercanviar', () => {
		expect(corregeixOrdre(['a', 'x', 'x', 'b'], [0, 2, 1, 3]).correcte).toBe(true);
	});
});

describe('Assenyala', () => {
	test('les línies: una, diverses o un interval', () => {
		expect(llegeixLinies('3')).toEqual([3]);
		expect(llegeixLinies('4,5,7')).toEqual([4, 5, 7]);
		expect(llegeixLinies('3-5')).toEqual([3, 4, 5]);
		expect(llegeixLinies('')).toEqual([]);
		expect(llegeixLinies(undefined)).toEqual([]);
	});
});

describe('barreja', () => {
	test('sempre igual amb la mateixa llavor, i mai en l’ordre bo', () => {
		for (let n = 2; n < 8; n++)
			for (let k = 0; k < 50; k++) {
				const llavor = llavorDe(`exercici ${n} ${k}`);
				const r = barreja(n, llavor);
				expect(r).toEqual(barreja(n, llavor));
				expect([...r].sort((a, b) => a - b)).toEqual([...Array(n).keys()]);
				expect(r.every((v, i) => v === i)).toBe(false);
			}
	});
	test('amb una peça o cap', () => {
		expect(barreja(1, 5)).toEqual([0]);
		expect(barreja(0, 5)).toEqual([]);
	});
});

describe('els exercicis d’un capítol de pràctica', () => {
	test('en ordre, amb la mecànica i el títol, i sense comptar el que hi ha dins del codi', () => {
		const mdx = [
			'<Tria titol="Què escriu?">',
			'x',
			'</Tria>',
			'',
			'```mdx',
			'<Escriu titol="dins del codi" resposta="1">',
			'```',
			'',
			'<Assenyala',
			'\ttitol="Troba l\'error"',
			'\tlinia="2"',
			'>',
			'</Assenyala>',
			'<Obert>',
			'</Obert>',
		].join('\n');
		expect(exercicisDe(mdx)).toEqual([
			{ mecanica: 'Tria', titol: 'Què escriu?' },
			{ mecanica: 'Assenyala', titol: "Troba l'error" },
			{ mecanica: 'Obert', titol: '' },
		]);
	});
});

describe('el nom de cada exercici (7.1c)', () => {
	test('la lletra va per ordre i es pot desfer', () => {
		expect([0, 1, 2, 5].map(lletraExercici)).toEqual(['a', 'b', 'c', 'f']);
		for (let n = 0; n < 26; n++) expect(posicioLletra(lletraExercici(n))).toBe(n);
	});
	test('el que no és una lletra minúscula no és cap exercici', () => {
		expect(['', 'C', 'ab', '3', 'resum', 'exercici-2'].map(posicioLletra)).toEqual([-1, -1, -1, -1, -1, -1]);
	});
});

describe('progrés', () => {
	test('entre el navegador i el compte, mana el més nou de cada exercici', () => {
		const navegador = { 0: { e: 'primera' as const, t: 10 }, 1: { e: 'saltat' as const, t: 30 } };
		const compte = { 0: { e: 'despres' as const, t: 20 }, 1: { e: 'solucio' as const, t: 5 }, 2: { e: 'vist' as const, t: 1 } };
		expect(fusiona(navegador, compte)).toEqual({ 0: { e: 'despres', t: 20 }, 1: { e: 'saltat', t: 30 }, 2: { e: 'vist', t: 1 } });
	});
	test('saltar-se un exercici que ja havies fet no el desfà', () => {
		expect(nouResultat({ e: 'primera', t: 1 }, 'saltat', 5)).toBeNull();
		expect(nouResultat(undefined, 'saltat', 5)).toEqual({ e: 'saltat', t: 5 });
		expect(nouResultat({ e: 'primera', t: 1 }, 'despres', 5)).toEqual({ e: 'despres', t: 5 });
	});
	test('el que ve de fora es neteja', () => {
		expect(llegeixProgres({ 0: { e: 'primera', t: 1 }, 1: { e: 'inventat', t: 1 }, 7: { e: 'vist', t: 2 }, x: { e: 'vist', t: 1 }, 2: { e: 'vist' } }, 5)).toEqual({
			0: { e: 'primera', t: 1 },
		});
		expect(llegeixProgres(null)).toEqual({});
		expect(llegeixProgres('hola')).toEqual({});
	});
});

describe('progrés al compte (D1)', () => {
	let proxy: Awaited<ReturnType<typeof getPlatformProxy<{ DB: D1Database }>>>;
	let db: D1Database;
	let anna: number;
	const P = 'pro2/implementacio-d-estructures-amb-punters/punters/practica';

	beforeAll(async () => {
		proxy = await obreD1();
		db = proxy.env.DB;
	});
	afterAll(() => proxy?.dispose());
	beforeEach(async () => {
		await reinicia(db);
		anna = await usuariDeProva(db, 'anna@exemple.cat');
	});

	test('desa i llegeix, i el més nou mana', async () => {
		await desaResultat(db, anna, P, 0, { e: 'despres', t: 100 });
		await desaResultat(db, anna, P, 2, { e: 'vist', t: 50 });
		// Un de més vell no trepitja el que hi ha
		await desaResultat(db, anna, P, 0, { e: 'primera', t: 10 });
		expect(await progresDelCompte(db, anna, P)).toEqual({ 0: { e: 'despres', t: 100 }, 2: { e: 'vist', t: 50 } });
		await desaResultat(db, anna, P, 0, { e: 'primera', t: 200 });
		expect((await progresDelCompte(db, anna, P))[0]).toEqual({ e: 'primera', t: 200 });
	});
	test('«saltat» no esborra un exercici fet', async () => {
		await desaResultat(db, anna, P, 1, { e: 'primera', t: 100 });
		await desaResultat(db, anna, P, 1, { e: 'saltat', t: 300 });
		expect((await progresDelCompte(db, anna, P))[1]).toEqual({ e: 'primera', t: 100 });
	});
	test('cada usuari i cada pràctica, a part', async () => {
		const bernat = await usuariDeProva(db, 'bernat@exemple.cat');
		await desaResultat(db, anna, P, 0, { e: 'primera', t: 1 });
		await desaResultat(db, anna, 'pro2/x/y/practica', 0, { e: 'saltat', t: 1 });
		expect(await progresDelCompte(db, bernat, P)).toEqual({});
		expect(await progresDelCompte(db, anna, P)).toEqual({ 0: { e: 'primera', t: 1 } });
	});
	test('tot el progrés del compte, pràctica per pràctica, i res del dels altres', async () => {
		const bernat = await usuariDeProva(db, 'bernat@exemple.cat');
		await desaResultat(db, anna, P, 0, { e: 'primera', t: 1 });
		await desaResultat(db, anna, P, 2, { e: 'vist', t: 2 });
		await desaResultat(db, anna, 'pro2/x/y/practica', 1, { e: 'despres', t: 3 });
		await desaResultat(db, bernat, P, 1, { e: 'primera', t: 4 });
		expect(await totElProgresDelCompte(db, anna)).toEqual({
			[P]: { 0: { e: 'primera', t: 1 }, 2: { e: 'vist', t: 2 } },
			'pro2/x/y/practica': { 1: { e: 'despres', t: 3 } },
		});
		expect(await totElProgresDelCompte(db, await usuariDeProva(db, 'carla@exemple.cat'))).toEqual({});
	});
});
