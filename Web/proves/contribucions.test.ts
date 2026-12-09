// Proves de les dues vies per col·laborar: les propostes d'edició del text i les contribucions
// del formulari amb el seu fil de respostes. Contra una D1 de veritat (Miniflare, en memòria).
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { getPlatformProxy } from 'wrangler';
import { T0, obreD1, reinicia, usuariDeProva } from './bd';
import { CORREU_SENSE_COMPTE, demanaAcces, entraAmbCodi, esborraCompte, netejaCorreu } from '../src/lib/acces';
import {
	MAX_CONTRIBUCIONS_OBERTES,
	MAX_PROPOSTES_PENDENTS,
	NOMS_TIPUS,
	TIPUS,
	afegeixAdjunt,
	amagaMissatge,
	corregeixProposta,
	editaResposta,
	esborraMissatge,
	esborraResposta,
	FINESTRA_EDICIO,
	revisaProposta,
	esborraContribucio,
	canviaEstatContribucio,
	clausAdjunts,
	comencaCom,
	TIPUS_ADJUNT,
	contribucio,
	contribucionsAmbFilDe,
	filsForum,
	respostesNoves,
	contribucionsDe,
	detallsDe,
	separaDetalls,
	creaContribucio,
	creaProposta,
	esTipus,
	nomSegur,
	proposta,
	propostesDe,
	recategoritzaContribucio,
	resolProposta,
	responContribucio,
	safataContribucions,
	safataPropostes,
} from '../src/lib/contribucions';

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

const SHA = 'a'.repeat(40);
const unaProposta = (nota = 'Hi faltava una coma al segon paràgraf.') => ({
	cami: 'Material/par/01-introduccio/02-lleis.mdx',
	shaBase: SHA,
	text: '---\ntitol: Lleis\n---\n\nText nou.\n',
	nota,
});

async function proposaOK(usuari = anna, ara = T0) {
	const r = await creaProposta(db, usuari, unaProposta(), ara);
	if (r.estat !== 'enviada') throw new Error(`no enviada: ${r.estat}`);
	return r.id;
}

async function contribueixOK(usuari = anna, ara = T0, assumpte = 'No entenc la llei d’Amdahl') {
	const r = await creaContribucio(db, usuari, { tipus: 'dubte', assumpte, cos: 'x'.repeat(50) }, ara);
	if (r.estat !== 'enviada') throw new Error(`no enviada: ${r.estat}`);
	return r.id;
}

describe('propostes: enviar-ne', () => {
	it('guarda el text sencer i el SHA de base, i neix pendent', async () => {
		const id = await proposaOK();
		const p = await proposta(db, id);
		expect(p?.estat).toBe('pendent');
		expect(p?.shaBase).toBe(SHA);
		expect(p?.text).toContain('Text nou.');
		expect(p?.cami).toBe('Material/par/01-introduccio/02-lleis.mdx');
		expect(p?.correu).toBe('anna@exemple.cat');
		expect(p?.resolt).toBeNull();
	});

	it('la nota és opcional, però no pot ser llarguíssima', async () => {
		expect((await creaProposta(db, anna, unaProposta('x'.repeat(2001)), T0)).estat).toBe('nota-llarga');
		expect((await creaProposta(db, anna, unaProposta(''), T0)).estat).toBe('enviada');
		// La nota es desa sense espais als extrems
		const id = await proposaOK();
		const r = await creaProposta(db, anna, unaProposta('   Una nota amb espais.   '), T0);
		expect(r.estat).toBe('enviada');
		if (r.estat === 'enviada') expect((await proposta(db, r.id))?.nota).toBe('Una nota amb espais.');
		expect(id).toBeGreaterThan(0);
	});

	it('no deixa inundar la safata de propostes pendents', async () => {
		for (let i = 0; i < MAX_PROPOSTES_PENDENTS; i++) await proposaOK(anna, T0 + i);
		expect((await creaProposta(db, anna, unaProposta(), T0)).estat).toBe('massa-propostes');

		// En resoldre'n una, ja en pots fer una altra
		const meves = await propostesDe(db, anna);
		expect(await resolProposta(db, meves[0].id, 'acceptada', null, T0 + 100)).toBe(true);
		expect((await creaProposta(db, anna, unaProposta(), T0 + 200)).estat).toBe('enviada');
	});

	it('el límit és per persona, no per a tothom', async () => {
		const marc = await usuariDeProva(db, 'marc@exemple.cat');
		for (let i = 0; i < MAX_PROPOSTES_PENDENTS; i++) await proposaOK(anna, T0 + i);
		expect((await creaProposta(db, marc, unaProposta(), T0)).estat).toBe('enviada');
	});
});

describe('propostes: resoldre-les', () => {
	it('acceptar-la la tanca i hi guarda la resposta', async () => {
		const id = await proposaOK();
		expect(await resolProposta(db, id, 'acceptada', 'Molt bé, gràcies!', T0 + 1000)).toBe(true);
		const p = await proposta(db, id);
		expect(p?.estat).toBe('acceptada');
		expect(p?.resposta).toBe('Molt bé, gràcies!');
		expect(p?.resolt).toBe(T0 + 1000);
	});

	it('dos clics alhora no la poden acceptar dues vegades', async () => {
		const id = await proposaOK();
		const [a, b] = await Promise.all([
			resolProposta(db, id, 'acceptada', null, T0 + 1000),
			resolProposta(db, id, 'rebutjada', 'No', T0 + 1000),
		]);
		// Només una de les dues l'ha trobat pendent: això és el que evita fer dos commits
		expect([a, b].filter(Boolean)).toHaveLength(1);
	});

	it('una proposta ja tancada no es torna a tocar', async () => {
		const id = await proposaOK();
		await resolProposta(db, id, 'rebutjada', 'Això ja ho diu el capítol següent.', T0 + 1000);
		expect(await resolProposta(db, id, 'acceptada', null, T0 + 2000)).toBe(false);
		expect((await proposta(db, id))?.estat).toBe('rebutjada');
	});

	it('la safata posa les pendents primer i les velles abans', async () => {
		const vella = await proposaOK(anna, T0);
		const nova = await proposaOK(anna, T0 + 5000);
		await resolProposta(db, vella, 'acceptada', null, T0 + 6000);
		const safata = await safataPropostes(db);
		expect(safata.map((p) => p.id)).toEqual([nova, vella]);
		expect(await safataPropostes(db, 'pendent')).toHaveLength(1);
	});

	it('una proposta que no existeix no peta', async () => {
		expect(await proposta(db, 999)).toBeNull();
		expect(await resolProposta(db, 999, 'acceptada', null, T0)).toBe(false);
	});
});

describe('contribucions: el formulari', () => {
	it('tots els tipus tenen nom i es reconeixen', () => {
		for (const t of TIPUS) {
			expect(esTipus(t)).toBe(true);
			expect(NOMS_TIPUS[t]).toBeTruthy();
		}
		expect(esTipus('qualsevol-cosa')).toBe(false);
		expect(esTipus(null)).toBe(false);
	});

	it('guarda el que li dones i neix pendent', async () => {
		const r = await creaContribucio(
			db,
			anna,
			{ tipus: 'material', assumpte: '  Apunts   de PAR  ', cos: 'x'.repeat(50), assignatura: 'par', capitol: 'par/a/b' },
			T0,
		);
		if (r.estat !== 'enviada') throw new Error('no enviada');
		const c = await contribucio(db, r.id);
		expect(c?.estat).toBe('pendent');
		expect(c?.assumpte).toBe('Apunts de PAR');
		expect(c?.assignatura).toBe('par');
		expect(c?.fil).toEqual([]);
		expect(c?.adjunts).toEqual([]);
		expect(c?.actualitzat).toBe(T0);
	});

	it('rebutja el que no porta assumpte o text, i diu per què', async () => {
		const curt = await creaContribucio(db, anna, { tipus: 'dubte', assumpte: '  ', cos: 'x'.repeat(50) }, T0);
		expect(curt.estat).toBe('incompleta');
		if (curt.estat === 'incompleta') expect(curt.motiu).toContain('assumpte');

		const cos = await creaContribucio(db, anna, { tipus: 'dubte', assumpte: 'Un dubte', cos: '' }, T0);
		expect(cos.estat).toBe('incompleta');

		const tipus = await creaContribucio(db, anna, { tipus: 'inventat', assumpte: 'Un dubte', cos: 'x'.repeat(50) }, T0);
		expect(tipus.estat).toBe('incompleta');
	});

	it('un avís només el poden obrir els editors: és públic i no queda obert', async () => {
		const dades = { tipus: 'avis', assumpte: 'Benvinguts', cos: 'x'.repeat(50) };
		expect((await creaContribucio(db, anna, dades, T0)).estat).toBe('incompleta');
		expect((await creaContribucio(db, anna, { ...dades, editor: false }, T0)).estat).toBe('incompleta');

		const r = await creaContribucio(db, anna, { ...dades, editor: true }, T0);
		if (r.estat !== 'enviada') throw new Error('no enviada');
		const c = await contribucio(db, r.id);
		expect(c?.tipus).toBe('avis');
		expect(c?.public).toBe(true);
		// Sense estat: es desa resolt, i respondre-hi no el torna a obrir
		expect(c?.estat).toBe('resolta');
		await responContribucio(db, r.id, { admin: false, usuari: anna }, 'Gràcies!', T0 + 1);
		expect((await contribucio(db, r.id))?.estat).toBe('resolta');
		// I la llegeix tothom, també sense compte
		const fils = await filsForum(db, { editor: false, usuari: null });
		expect(fils.map((f) => f.id)).toContain(r.id);
	});

	it('separaDetalls torna a separar els camps del text, i si no ho són, no toca res', () => {
		const linies = detallsDe('material', { tipusMaterial: 'Codi', enllac: 'https://github.com/x/y' });
		expect(separaDetalls(`${linies.join('\n')}\n\nEl text.\n\nSegon paràgraf.`)).toEqual({
			camps: [
				['Material', 'Codi'],
				['Enllaç', 'https://github.com/x/y'],
			],
			text: 'El text.\n\nSegon paràgraf.',
		});
		// Un text que comença amb «Nom: …» però no és un camp nostre queda sencer
		expect(separaDetalls('Hola: tinc un dubte\n\nés això')).toEqual({ camps: [], text: 'Hola: tinc un dubte\n\nés això' });
		expect(separaDetalls('Sense paràgrafs')).toEqual({ camps: [], text: 'Sense paràgrafs' });
	});

	it('els camps de cada tipus van al davant del text, només els del tipus i de la llista', () => {
		expect(detallsDe('collaborar', { comAjudar: ['Gravar vídeos', 'Escriure apunts', 'Hackejar'] })).toEqual([
			'Com vol ajudar: Escriure apunts, Gravar vídeos',
		]);
		expect(detallsDe('material', { tipusMaterial: 'Codi', enllac: 'https://github.com/x/y' })).toEqual([
			'Material: Codi',
			'Enllaç: https://github.com/x/y',
		]);
		// Res que no sigui de la llista, ni enllaços que no siguin http(s)
		expect(detallsDe('material', { tipusMaterial: 'Inventat', enllac: 'javascript:alert(1)' })).toEqual([]);
		// L'enllaç no es valida: es pot escriure com es vulgui
		expect(detallsDe('material', { tipusMaterial: 'Codi', enllac: 'el meu Drive' })).toEqual(['Material: Codi', 'Enllaç: el meu Drive']);
		expect(detallsDe('error', { onError: 'web', pagina: 'https://aularibit.cat/par' })).toEqual([
			'On és: a la web',
			'Pàgina: https://aularibit.cat/par',
		]);
		// Una assignatura que no és a la llista, per a qualsevol tipus
		expect(detallsDe('dubte', { assignatura: 'altra', altraAssignatura: '  Bases   de Dades ' })).toEqual(['Assignatura: Bases de Dades']);
		expect(detallsDe('dubte', { assignatura: 'par', altraAssignatura: 'Bases de Dades' })).toEqual([]);
		// Camps d'un altre tipus: s'ignoren
		expect(detallsDe('dubte', { comAjudar: ['Disseny'], tipusMaterial: 'Codi' })).toEqual([]);
	});

	it('els detalls es guarden al davant, però no fan de text', async () => {
		const curt = await creaContribucio(
			db,
			anna,
			{ tipus: 'collaborar', assumpte: 'Vull ajudar', cos: ' ', detalls: ['Com vol ajudar: '.padEnd(60, 'x')] },
			T0,
		);
		expect(curt.estat).toBe('incompleta');

		const r = await creaContribucio(
			db,
			anna,
			{ tipus: 'collaborar', assumpte: 'Vull ajudar', cos: 'x'.repeat(30), detalls: ['Com vol ajudar: Disseny'] },
			T0,
		);
		if (r.estat !== 'enviada') throw new Error('no enviada');
		expect((await contribucio(db, r.id))?.cos).toBe(`Com vol ajudar: Disseny\n\n${'x'.repeat(30)}`);
	});

	it('no deixa tenir-ne massa obertes alhora, però les tancades no compten', async () => {
		const ids: number[] = [];
		for (let i = 0; i < MAX_CONTRIBUCIONS_OBERTES; i++) ids.push(await contribueixOK(anna, T0 + i));
		expect((await creaContribucio(db, anna, { tipus: 'dubte', assumpte: 'Un més', cos: 'x'.repeat(50) }, T0)).estat).toBe('massa-obertes');

		await canviaEstatContribucio(db, ids[0], 'resolta', T0 + 100);
		expect((await creaContribucio(db, anna, { tipus: 'dubte', assumpte: 'Un més', cos: 'x'.repeat(50) }, T0 + 200)).estat).toBe('enviada');
	});
});

describe('contribucions: el fil', () => {
	it('quan respon l’editor passa a «en curs»; quan torna a escriure l’usuari, a «pendent»', async () => {
		const id = await contribueixOK();
		await responContribucio(db, id, { admin: true }, 'Quin capítol és?', T0 + 1000);
		let c = await contribucio(db, id);
		expect(c?.estat).toBe('en-curs');
		expect(c?.actualitzat).toBe(T0 + 1000);

		await responContribucio(db, id, { admin: false, usuari: anna }, 'El 1.3.', T0 + 2000);
		c = await contribucio(db, id);
		expect(c?.estat).toBe('pendent');
		expect(c?.fil.map((m) => m.deAdmin)).toEqual([true, false]);
		expect(c?.fil.map((m) => m.cos)).toEqual(['Quin capítol és?', 'El 1.3.']);
	});

	it('a /compte, cada contribució porta el seu fil, i només les teves', async () => {
		const id = await contribueixOK();
		const altra = await contribueixOK(anna, T0 + 10, 'Un altre dubte');
		await responContribucio(db, id, { admin: true }, 'Quin capítol és?', T0 + 1000);
		await responContribucio(db, id, { admin: false, usuari: anna }, 'El 1.3.', T0 + 2000);
		const bernat = await usuariDeProva(db, 'bernat@exemple.cat');
		await contribueixOK(bernat, T0 + 20, 'El de la Bernat');

		const meves = await contribucionsAmbFilDe(db, anna);
		expect(meves.map((c) => c.id).sort()).toEqual([id, altra].sort());
		const amb = meves.find((c) => c.id === id)!;
		expect(amb.fil.map((m) => [m.deAdmin, m.cos])).toEqual([
			[true, 'Quin capítol és?'],
			[false, 'El 1.3.'],
		]);
		expect(amb.cos.length).toBeGreaterThan(0);
		expect(meves.find((c) => c.id === altra)!.fil).toEqual([]);
	});

	it('escriure a una contribució ja tancada no la torna a obrir', async () => {
		const id = await contribueixOK();
		await canviaEstatContribucio(db, id, 'resolta', T0 + 1000);
		await responContribucio(db, id, { admin: false, usuari: anna }, 'Gràcies!', T0 + 2000);
		const c = await contribucio(db, id);
		expect(c?.estat).toBe('resolta');
		// Però el fil sí que es mou, perquè a la safata es vegi que hi ha novetat
		expect(c?.actualitzat).toBe(T0 + 2000);
		expect(c?.fil).toHaveLength(1);
	});

	it('no deixa enviar una resposta buida', async () => {
		const id = await contribueixOK();
		expect((await responContribucio(db, id, { admin: true }, '   ', T0)).ok).toBe(false);
		expect((await responContribucio(db, id, { admin: true }, null, T0)).ok).toBe(false);
		expect((await contribucio(db, id))?.fil).toHaveLength(0);
	});

	it('la safata posa les obertes primer i la que fa més temps que espera a dalt', async () => {
		const vella = await contribueixOK(anna, T0, 'Fa dies que espero');
		const nova = await contribueixOK(anna, T0 + 5000, 'Acabada d’arribar');
		await canviaEstatContribucio(db, vella, 'resolta', T0 + 6000);
		const safata = await safataContribucions(db);
		expect(safata.map((c) => c.id)).toEqual([nova, vella]);
		expect(safata[0].correu).toBe('anna@exemple.cat');
		expect(await safataContribucions(db, 'resolta')).toHaveLength(1);
	});

	it('les meves contribucions surten les mogudes primer', async () => {
		const a = await contribueixOK(anna, T0, 'La primera');
		const b = await contribueixOK(anna, T0 + 1000, 'La segona');
		await responContribucio(db, a, { admin: true }, 'Hola!', T0 + 5000);
		expect((await contribucionsDe(db, anna)).map((c) => c.id)).toEqual([a, b]);
	});
});

describe('Fòrum: els fils públics', () => {
	const comunitat = { editor: false, usuari: null };
	const editor = { editor: true, usuari: null };

	it('els dubtes i els errors són públics; col·laborar i material, no (els editors ho veuen tot)', async () => {
		const dubte = await contribueixOK();
		const r = await creaContribucio(db, anna, { tipus: 'collaborar', assumpte: 'Vull ajudar', cos: 'x'.repeat(50) }, T0 + 1);
		if (r.estat !== 'enviada') throw new Error(r.estat);
		expect((await contribucio(db, dubte))?.public).toBe(true);
		expect((await contribucio(db, r.id))?.public).toBe(false);
		expect((await filsForum(db, comunitat)).map((f) => f.id)).toEqual([dubte]);
		expect((await filsForum(db, editor)).map((f) => f.id).sort()).toEqual([dubte, r.id].sort());
	});

	it('a la Comunitat no surt mai el correu; als editors, sí', async () => {
		await db.prepare('UPDATE usuaris SET alies = ?1 WHERE id = ?2').bind('anna', anna).run();
		await contribueixOK();
		await senseCompteAntiga('pep@exemple.cat', T0 + 1, 'error', 'Una errada');
		const fils = await filsForum(db, comunitat);
		expect(fils.map((f) => f.alies)).toEqual([null, 'anna']);
		expect(fils.map((f) => f.senseCompte)).toEqual([true, false]);
		expect(JSON.stringify(fils)).not.toContain('@');
		expect((await filsForum(db, editor)).map((f) => f.correu).sort()).toEqual(['anna@exemple.cat', 'pep@exemple.cat']);
	});

	it('els adjunts segueixen el fil: dels públics, tothom', async () => {
		const bernat = await usuariDeProva(db, 'bernat@exemple.cat');
		const id = await contribueixOK();
		await afegeixAdjunt(db, id, { clau: `contribucions/${id}/a-x.pdf`, nom: 'x.pdf', tipus: 'application/pdf', mida: 10 }, T0);
		const de = async (qui: { editor: boolean; usuari: number | null }) => (await filsForum(db, qui))[0];
		expect((await de({ editor: false, usuari: bernat })).adjunts).toHaveLength(1);
		expect((await de({ editor: false, usuari: null })).adjunts).toHaveLength(1);
		expect((await de({ editor: false, usuari: anna })).adjunts).toHaveLength(1);
		expect((await de(editor)).adjunts).toHaveLength(1);
	});

	it('les respostes amagades no surten a la Comunitat, però sí als editors', async () => {
		const bernat = await usuariDeProva(db, 'bernat@exemple.cat');
		const id = await contribueixOK();
		await responContribucio(db, id, { admin: false, usuari: bernat }, 'Brossa', T0 + 1000);
		await db.prepare('UPDATE missatges SET amagat = ?1').bind(T0 + 2000).run();
		expect((await filsForum(db, comunitat))[0].fil).toEqual([]);
		expect((await filsForum(db, editor))[0].fil).toHaveLength(1);
	});

	it('hi respon tothom amb compte, sense tocar l’estat; als privats, no', async () => {
		const bernat = await usuariDeProva(db, 'bernat@exemple.cat');
		const id = await contribueixOK();
		expect((await responContribucio(db, id, { admin: false, usuari: bernat }, 'Mira el 2.3.', T0 + 1000)).ok).toBe(true);
		const c = await contribucio(db, id);
		expect(c?.estat).toBe('pendent');
		expect(c?.fil.map((m) => m.autor)).toEqual([bernat]);

		const r = await creaContribucio(db, anna, { tipus: 'material', assumpte: 'Uns apunts', cos: 'x'.repeat(50) }, T0);
		if (r.estat !== 'enviada') throw new Error(r.estat);
		expect((await responContribucio(db, r.id, { admin: false, usuari: bernat }, 'Hola!', T0 + 1000)).ok).toBe(false);
	});

	it('la resposta d’algú altre és nova per a qui ha preguntat, però la seva no', async () => {
		const bernat = await usuariDeProva(db, 'bernat@exemple.cat');
		const id = await contribueixOK();
		await responContribucio(db, id, { admin: false, usuari: anna }, 'Ho afegeixo.', T0 + 500);
		expect((await respostesNoves(db, anna)).contribucions).toEqual([]);
		await responContribucio(db, id, { admin: false, usuari: bernat }, 'Mira el 2.3.', T0 + 1000);
		expect((await respostesNoves(db, anna)).contribucions).toEqual([id]);
		expect((await respostesNoves(db, bernat)).contribucions).toEqual([]);
		const amb = (await contribucionsAmbFilDe(db, anna)).find((c) => c.id === id)!;
		expect(amb.fil.map((m) => m.deAltri)).toEqual([false, true]);
	});

	it('si algú esborra el compte, se’n van les seves respostes als fils dels altres', async () => {
		const bernat = await usuariDeProva(db, 'bernat@exemple.cat');
		const id = await contribueixOK();
		await responContribucio(db, id, { admin: false, usuari: bernat }, 'Mira el 2.3.', T0 + 1000);
		await esborraCompte(db, { id: bernat, correu: 'bernat@exemple.cat', creat: T0 });
		expect((await contribucio(db, id))?.fil).toEqual([]);
	});
});

describe('adjunts', () => {
	it('el tar s’admet i es comprova que ho sigui («ustar» a l’offset 257)', () => {
		expect(TIPUS_ADJUNT['application/x-tar']).toBe('tar');
		const capcalera = new Uint8Array(262);
		expect(comencaCom(capcalera, 'application/x-tar')).toBe(false);
		capcalera.set([...'ustar'].map((c) => c.charCodeAt(0)), 257);
		expect(comencaCom(capcalera, 'application/x-tar')).toBe(true);
		// Un zip fet passar per tar no hi passa
		expect(comencaCom(new Uint8Array([0x50, 0x4b, 3, 4, ...new Array(258).fill(0)]), 'application/x-tar')).toBe(false);
		// I els altres formats continuen igual
		expect(comencaCom(new Uint8Array([0x50, 0x4b, 3, 4]), 'application/zip')).toBe(true);
		expect(comencaCom(new Uint8Array([0x50, 0x4b, 3, 4]), 'image/png')).toBe(false);
	});

	it('es guarden lligats a la contribució i se’n poden treure les claus d’R2', async () => {
		const id = await contribueixOK();
		await afegeixAdjunt(db, id, { clau: `contribucions/${id}/abc-apunts.pdf`, nom: 'apunts.pdf', tipus: 'application/pdf', mida: 1234 }, T0);
		const c = await contribucio(db, id);
		expect(c?.adjunts).toHaveLength(1);
		expect(c?.adjunts[0].nom).toBe('apunts.pdf');
		expect(await clausAdjunts(db, anna)).toEqual([`contribucions/${id}/abc-apunts.pdf`]);
	});

	it('nomSegur deixa un nom que es pot posar a una URL', () => {
		expect(nomSegur('Apunts de Paral·lelisme.pdf')).toBe('Apunts-de-Paral-lelisme.pdf');
		expect(nomSegur('C:\\Users\\anna\\secret.pdf')).toBe('secret.pdf');
		expect(nomSegur('../../etc/passwd')).toBe('passwd');
		expect(nomSegur('résumé.txt')).toBe('resume.txt');
		expect(nomSegur('.....')).toBe('fitxer');
		expect(nomSegur('x'.repeat(200) + '.pdf')).toHaveLength(80);
	});
});

/** Una contribució d'abans d'exigir compte: de l'usuari intern, amb el correu per contestar */
async function senseCompteAntiga(correu: string, ara = T0, tipus = 'dubte', assumpte = 'Un dubte sense compte'): Promise<number> {
	await db
		.prepare('INSERT OR IGNORE INTO usuaris (correu, creat, darrer_acces) VALUES (?1, ?2, ?2)')
		.bind(CORREU_SENSE_COMPTE, ara)
		.run();
	const intern = await db.prepare('SELECT id FROM usuaris WHERE correu = ?1').bind(CORREU_SENSE_COMPTE).first<{ id: number }>();
	const fila = await db
		.prepare(
			'INSERT INTO contribucions (usuari, correu, tipus, assumpte, cos, estat, creat, actualitzat, public) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?7, ?8) RETURNING id',
		)
		.bind(intern!.id, correu, tipus, assumpte, 'x'.repeat(40), 'pendent', ara, 1)
		.first<{ id: number }>();
	return fila!.id;
}

describe('les contribucions d’abans, sense compte', () => {
	it('ja no se’n poden crear: creaContribucio només rep l’id d’un compte', async () => {
		// L'usuari intern continua sense poder entrar
		expect(netejaCorreu(CORREU_SENSE_COMPTE)).toBeNull();
		const r = await creaContribucio(db, anna, { tipus: 'dubte', assumpte: 'Un dubte', cos: 'x'.repeat(40) }, T0);
		if (r.estat !== 'enviada') throw new Error(r.estat);
		const c = await contribucio(db, r.id);
		expect(Number(c?.senseCompte)).toBe(0);
	});

	it('es continuen veient, amb el correu a l’administració', async () => {
		const id = await senseCompteAntiga('bru@exemple.cat');
		const c = await contribucio(db, id);
		expect(c?.correu).toBe('bru@exemple.cat');
		expect(Number(c?.senseCompte)).toBe(1);
		// No surt a cap compte de veritat
		expect(await contribucionsAmbFilDe(db, anna)).toEqual([]);
		expect((await safataContribucions(db)).map((f) => f.id)).toContain(id);
	});

	it('quan entres amb aquell correu, NO passa al teu compte (el correu no estava verificat)', async () => {
		const id = await senseCompteAntiga('bru@exemple.cat');
		const demanat = await demanaAcces(db, 'bru@exemple.cat', true, T0 + 1000);
		if (demanat.estat !== 'enviat') throw new Error(demanat.estat);
		const dins = await entraAmbCodi(db, 'bru@exemple.cat', demanat.codi, T0 + 2000);
		if (dins.estat !== 'dins') throw new Error(dins.estat);

		const c = await contribucio(db, id);
		expect(Number(c?.senseCompte)).toBe(1);
		expect(c?.correu).toBe('bru@exemple.cat');
		const usuari = await db.prepare('SELECT id FROM usuaris WHERE correu = ?1').bind('bru@exemple.cat').first<{ id: number }>();
		expect(await contribucionsAmbFilDe(db, usuari!.id)).toEqual([]);
	});
});

describe('esborrar un fil', () => {
	const fil = async () => {
		const r = await creaContribucio(db, anna, { tipus: 'dubte', assumpte: 'Una pregunta', cos: 'x'.repeat(50) }, T0);
		if (r.estat !== 'enviada') throw new Error(r.estat);
		return (await contribucio(db, r.id))!;
	};

	it('esborra el fil amb les respostes i els adjunts, i en torna les claus', async () => {
		const c = await fil();
		await responContribucio(db, c.id, { admin: true }, 'Hola!', T0 + 1000);
		await afegeixAdjunt(db, c.id, { clau: `contribucions/${c.id}/a-x.pdf`, nom: 'x.pdf', tipus: 'application/pdf', mida: 10 });
		expect(await esborraContribucio(db, c.id)).toEqual([`contribucions/${c.id}/a-x.pdf`]);
		expect(await contribucio(db, c.id)).toBeNull();
		const { results } = await db.prepare('SELECT count(*) AS n FROM missatges').all<{ n: number }>();
		expect(results[0].n).toBe(0);
		expect(await esborraContribucio(db, c.id)).toBeNull();
	});
});

describe('el Calaix de sastre i canviar la categoria', () => {
	const obre = async (tipus: string, extra: { assignatura?: string; capitol?: string } = {}) => {
		const r = await creaContribucio(db, anna, { tipus, assumpte: 'Hola', cos: 'Una broma.', ...extra }, T0);
		if (r.estat !== 'enviada') throw new Error(r.estat);
		return r.id;
	};

	it('el Calaix de sastre és públic, sense estat i no compta com a oberta', async () => {
		const id = await obre('general');
		const c = await contribucio(db, id);
		expect(c?.public).toBe(true);
		expect(c?.estat).toBe('resolta');
		for (let i = 0; i < MAX_CONTRIBUCIONS_OBERTES; i++) await obre('general');
		expect((await creaContribucio(db, anna, { tipus: 'dubte', assumpte: 'x', cos: 'y' }, T0)).estat).toBe('enviada');
	});

	it('l’etiqueta només la porta el Calaix de sastre, i es torna a separar del text', () => {
		const linies = detallsDe('general', { etiqueta: '  Bromes   de   PRO2 i més coses' });
		expect(linies).toEqual(['Etiqueta: Bromes de PRO2']);
		expect(detallsDe('general', { etiqueta: 'Bromes de PRO2' })).toEqual(['Etiqueta: Bromes de PRO2']);
		expect(detallsDe('dubte', { etiqueta: 'Bromes' })).toEqual([]);
		expect(separaDetalls('Etiqueta: Bromes de PRO2\n\nHola')).toEqual({ camps: [['Etiqueta', 'Bromes de PRO2']], text: 'Hola' });
	});

	it('canvia el tipus i l’assignatura; públic i estat segueixen el tipus', async () => {
		const id = await obre('dubte', { assignatura: 'par', capitol: 'par/introduccio/lleis' });
		expect(await recategoritzaContribucio(db, id, { tipus: 'general', assignatura: 'par' }, T0 + 1)).toEqual({ ok: true });
		let c = await contribucio(db, id);
		// Al calaix no hi ha assignatura ni capítol
		expect([c?.tipus, c?.estat, c?.assignatura, c?.capitol]).toEqual(['general', 'resolta', null, null]);
		// Una altra assignatura: el capítol ja no hi toca
		await recategoritzaContribucio(db, id, { tipus: 'material', assignatura: 'pro2' }, T0 + 2);
		c = await contribucio(db, id);
		expect([c?.tipus, c?.estat, c?.public, c?.assignatura, c?.capitol]).toEqual(['material', 'pendent', false, 'pro2', null]);
	});

	it('al Calaix de sastre, l’etiqueta substitueix l’assignatura; fora del calaix, se’n va', async () => {
		const id = await obre('dubte', { assignatura: 'par' });
		await recategoritzaContribucio(db, id, { tipus: 'general', assignatura: 'par', etiqueta: ' Bromes ' }, T0 + 1);
		let c = await contribucio(db, id);
		expect([c?.assignatura, c?.cos]).toEqual([null, 'Etiqueta: Bromes\n\nUna broma.']);
		// Una altra etiqueta substitueix la d'abans
		await recategoritzaContribucio(db, id, { tipus: 'general', assignatura: null, etiqueta: 'Avisos' }, T0 + 2);
		expect((await contribucio(db, id))?.cos).toBe('Etiqueta: Avisos\n\nUna broma.');
		await recategoritzaContribucio(db, id, { tipus: 'dubte', assignatura: 'pro2' }, T0 + 3);
		c = await contribucio(db, id);
		expect([c?.assignatura, c?.cos]).toEqual(['pro2', 'Una broma.']);
	});

	it('el fil d’una proposta no canvia, i cap fil no es fa proposta', async () => {
		const id = await obre('dubte');
		expect((await recategoritzaContribucio(db, id, { tipus: 'proposta', assignatura: null })).ok).toBe(false);
		expect((await recategoritzaContribucio(db, 9999, { tipus: 'dubte', assignatura: null })).ok).toBe(false);
	});
});

describe('propostes al Fòrum', () => {
	const fil = { assumpte: 'Canvi al 1.2 · Lleis', assignatura: 'par', capitol: 'par/introduccio/lleis' };
	const ambFil = (nota = 'Una coma.') => ({ ...unaProposta(nota), textBase: 'Text vell.\n', fil });

	it('cada proposta té el seu fil públic, amb el canvi i la nota', async () => {
		const r = await creaProposta(db, anna, ambFil(), T0);
		if (r.estat !== 'enviada') throw new Error(r.estat);
		const [f] = await filsForum(db, { editor: false, usuari: null });
		expect(f.tipus).toBe('proposta');
		expect(f.assumpte).toBe('Canvi al 1.2 · Lleis');
		expect(f.cos).toBe('Una coma.');
		expect(f.proposta?.id).toBe(r.id);
		expect(f.proposta?.textBase).toBe('Text vell.\n');
		expect(f.proposta?.text).toContain('Text nou.');
	});

	it('no es pot obrir un fil de proposta des del formulari', async () => {
		const r = await creaContribucio(db, anna, { tipus: 'proposta', assumpte: 'Hola', cos: 'x'.repeat(50) }, T0);
		expect(r.estat).toBe('incompleta');
	});

	it('el fil segueix la proposta, i la resposta de l’editor hi surt', async () => {
		const r = await creaProposta(db, anna, ambFil(), T0);
		if (r.estat !== 'enviada') throw new Error(r.estat);
		await resolProposta(db, r.id, 'canvis', 'Falta un accent.', T0 + 1000);
		let [f] = await filsForum(db, { editor: false, usuari: null });
		expect(f.estat).toBe('en-curs');
		expect(f.fil.map((m) => [m.deAdmin, m.cos])).toEqual([[true, 'Falta un accent.']]);
		// La resposta es veu pel fil: la proposta no avisa per una banda i el fil per l'altra
		expect(await respostesNoves(db, anna)).toEqual({ contribucions: [f.id], propostes: [] });

		await corregeixProposta(db, anna, r.id, { shaBase: SHA, text: 'Text corregit.\n', nota: 'Ja hi és.' }, T0 + 2000);
		[f] = await filsForum(db, { editor: false, usuari: null });
		expect(f.estat).toBe('pendent');
		expect(f.cos).toBe('Ja hi és.');

		await resolProposta(db, r.id, 'acceptada', null, T0 + 3000);
		[f] = await filsForum(db, { editor: false, usuari: null });
		expect(f.estat).toBe('resolta');
		expect(f.fil).toHaveLength(1);
	});

	it('«Ho he revisat»: un cop per persona, mai qui l’ha escrita i només si és pendent', async () => {
		const bernat = await usuariDeProva(db, 'bernat@exemple.cat');
		const carla = await usuariDeProva(db, 'carla@exemple.cat');
		const r = await creaProposta(db, anna, ambFil(), T0);
		if (r.estat !== 'enviada') throw new Error(r.estat);
		expect(await revisaProposta(db, r.id, anna, true)).toBeNull();
		expect(await revisaProposta(db, r.id, bernat, true)).toBe(1);
		expect(await revisaProposta(db, r.id, bernat, true)).toBe(1);
		expect(await revisaProposta(db, r.id, carla, true)).toBe(2);
		const [f] = await filsForum(db, { editor: false, usuari: bernat });
		expect(f.proposta?.revisions).toBe(2);
		expect(f.proposta?.revisada).toBe(true);
		expect((await filsForum(db, { editor: false, usuari: anna }))[0].proposta?.revisada).toBe(false);
		expect(await revisaProposta(db, r.id, carla, false)).toBe(1);
		await resolProposta(db, r.id, 'acceptada', null, T0 + 1000);
		expect(await revisaProposta(db, r.id, carla, true)).toBeNull();
	});
});

describe('moderació', () => {
	it('un editor amaga una resposta, la torna a mostrar o l’esborra', async () => {
		const bernat = await usuariDeProva(db, 'bernat@exemple.cat');
		const id = await contribueixOK();
		await responContribucio(db, id, { admin: false, usuari: bernat }, 'Brossa', T0 + 1000);
		const [m] = (await contribucio(db, id))!.fil;
		expect(await amagaMissatge(db, m.id, true, T0 + 2000)).toBe(true);
		expect((await filsForum(db, { editor: false, usuari: null }))[0].fil).toEqual([]);
		expect(await amagaMissatge(db, m.id, false)).toBe(true);
		expect((await filsForum(db, { editor: false, usuari: null }))[0].fil).toHaveLength(1);
		expect(await esborraMissatge(db, m.id)).toBe(true);
		expect((await contribucio(db, id))?.fil).toEqual([]);
		expect(await esborraMissatge(db, m.id)).toBe(false);
		expect(await amagaMissatge(db, m.id, true)).toBe(false);
	});
});

describe('editar i esborrar la teva resposta (versions)', () => {
	const nou = async () => {
		const r = await creaContribucio(db, anna, { tipus: 'dubte', assumpte: 'Una pregunta', cos: 'x'.repeat(50) }, T0);
		if (r.estat !== 'enviada') throw new Error(r.estat);
		await responContribucio(db, r.id, { admin: false, usuari: anna }, 'Primera versió', T0 + 1000);
		const [m] = (await filsForum(db, { editor: true, usuari: null }, r.id))[0].fil;
		return { id: r.id, m: m.id };
	};
	const fil = async (id: number, editor: boolean) => (await filsForum(db, { editor, usuari: editor ? null : anna }, id))[0].fil;

	it('en editar, la resposta queda marcada i la versió d’abans es desa', async () => {
		const { id, m } = await nou();
		expect(await editaResposta(db, m, { editor: false, usuari: anna }, 'Segona versió', T0 + 2000)).toEqual({ ok: true });
		const [r] = await fil(id, true);
		expect(r.cos).toBe('Segona versió');
		expect(r.editat).toBe(T0 + 2000);
		expect(r.versions.map((v) => v.cos)).toEqual(['Primera versió']);
	});

	it('qui no és editor no rep les versions, però sí la marca', async () => {
		const { id, m } = await nou();
		await editaResposta(db, m, { editor: false, usuari: anna }, 'Segona versió', T0 + 2000);
		const [r] = await fil(id, false);
		expect(r.editat).toBe(T0 + 2000);
		expect(r.versions).toEqual([]);
	});

	it('si el text no canvia, no es marca com a editada', async () => {
		const { id, m } = await nou();
		await editaResposta(db, m, { editor: false, usuari: anna }, 'Primera versió', T0 + 2000);
		const [r] = await fil(id, true);
		expect(r.editat).toBeNull();
		expect(r.versions).toEqual([]);
	});

	it('una resposta esborrada deixa el text a la taula de versions', async () => {
		const { id, m } = await nou();
		expect(await esborraResposta(db, m, { editor: false, usuari: anna }, T0 + 3000)).toEqual({ ok: true });
		expect(await fil(id, true)).toEqual([]);
		const v = await db.prepare('SELECT cos, motiu FROM missatges_versions WHERE missatge = ?1').bind(m).all();
		expect(v.results).toEqual([{ cos: 'Primera versió', motiu: 'esborrada' }]);
	});

	it('passats els 15 minuts, no es pot editar ni queda res', async () => {
		const { m } = await nou();
		const r = await editaResposta(db, m, { editor: false, usuari: anna }, 'Tard', T0 + 1000 + FINESTRA_EDICIO + 1);
		expect(r.ok).toBe(false);
		expect((await db.prepare('SELECT count(*) AS n FROM missatges_versions').first<{ n: number }>())!.n).toBe(0);
	});
});
