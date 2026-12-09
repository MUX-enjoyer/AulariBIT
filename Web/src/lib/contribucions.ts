// Les dues vies per col·laborar:
//  - propostes: una edició del text d'un capítol, com una petició de canvi. Fins que un editor no
//    l'accepta, el repositori no es toca; acceptar-la és el que fa el commit.
//  - contribucions: el formulari del Fòrum (/forum: vull col·laborar, material, un error o un dubte),
//    amb un fil de respostes i, si cal, fitxers adjunts (que viuen a R2, no aquí). Els dubtes i els
//    errors són públics: surten a la pestanya Comunitat i hi pot respondre tothom amb compte.
// Com a acces.ts, tot rep la base de dades i l'hora, i aquí no arriba res sense netejar.
import { and, desc, eq, inArray, isNull, or, sql } from 'drizzle-orm';
import { bd } from './acces';
import { adjunts, contribucions, missatges, missatgesVersions, propostes, revisions, usuaris } from './bd/esquema';

// Propostes -------------------------------------------------------------

/**
 * pendent: espera que un editor la miri; canvis: l'editor hi ha demanat canvis i torna a ser de qui
 * l'ha feta, que la pot corregir i tornar a enviar (llavors torna a ser pendent).
 */
export const ESTATS_PROPOSTA = ['pendent', 'canvis', 'acceptada', 'rebutjada', 'desfasada'] as const;
export type EstatProposta = (typeof ESTATS_PROPOSTA)[number];

/** Propostes pendents que pot tenir una persona alhora: prou per anar fent, poc per inundar-ho. */
export const MAX_PROPOSTES_PENDENTS = 5;
/** La nota que explica el canvi (opcional: el diff ja diu què ha canviat; la nota, el perquè) */
export const MAX_NOTA = 2000;

export type ResultatProposta = { estat: 'enviada'; id: number } | { estat: 'massa-propostes' } | { estat: 'nota-llarga' };

/**
 * Guarda una proposta d'edició. `text` és el fitxer sencer i `shaBase` el SHA que tenia quan es va
 * obrir: així, en acceptar-la, es pot veure si main s'ha mogut pel mig.
 */
export async function creaProposta(
	d1: D1Database,
	usuari: number,
	dades: { cami: string; shaBase: string; text: string; textBase?: string | null; nota: unknown; fil?: FilProposta },
	ara = Date.now(),
): Promise<ResultatProposta> {
	const nota = typeof dades.nota === 'string' ? dades.nota.trim() : '';
	if (nota.length > MAX_NOTA) return { estat: 'nota-llarga' };
	const db = bd(d1);
	const [{ n }] = await db
		.select({ n: sql<number>`count(*)` })
		.from(propostes)
		.where(and(eq(propostes.usuari, usuari), eq(propostes.estat, 'pendent')));
	if (n >= MAX_PROPOSTES_PENDENTS) return { estat: 'massa-propostes' };
	const [fila] = await db
		.insert(propostes)
		.values({ usuari, cami: dades.cami, shaBase: dades.shaBase, text: dades.text, textBase: dades.textBase ?? null, nota, estat: 'pendent', creat: ara })
		.returning({ id: propostes.id });
	// El seu fil al Fòrum, públic: la Comunitat hi veu el canvi, el comenta i el revisa
	if (dades.fil) await db.insert(contribucions).values({
		usuari,
		tipus: 'proposta',
		assumpte: dades.fil.assumpte.slice(0, MAX_ASSUMPTE),
		cos: nota,
		assignatura: dades.fil.assignatura,
		capitol: dades.fil.capitol,
		estat: 'pendent',
		creat: ara,
		actualitzat: ara,
		public: true,
		proposta: fila.id,
	});
	return { estat: 'enviada', id: fila.id };
}

/** El que cal per obrir el fil d'una proposta al Fòrum (ho calcula l'API, que coneix els capítols) */
export interface FilProposta {
	assumpte: string;
	assignatura: string | null;
	capitol: string | null;
}

/** L'estat del fil del Fòrum segons el de la proposta */
const ESTAT_FIL_PROPOSTA: Record<EstatProposta, EstatContribucio> = {
	pendent: 'pendent',
	canvis: 'en-curs',
	acceptada: 'resolta',
	rebutjada: 'rebutjada',
	desfasada: 'rebutjada',
};

/**
 * Posa el fil del Fòrum d'una proposta al dia amb la proposta: l'estat i, si l'editor hi ha escrit
 * res, la seva resposta com un missatge d'AulariBIT (perquè la Comunitat també la vegi).
 */
async function sincronitzaFil(d1: D1Database, proposta: number, estat: EstatProposta, resposta: string | null, ara: number) {
	const db = bd(d1);
	const [fil] = await db.select({ id: contribucions.id }).from(contribucions).where(eq(contribucions.proposta, proposta)).limit(1);
	if (!fil) return;
	await db.update(contribucions).set({ estat: ESTAT_FIL_PROPOSTA[estat], actualitzat: ara }).where(eq(contribucions.id, fil.id));
	if (resposta) await db.insert(missatges).values({ contribucio: fil.id, deAdmin: true, autor: null, cos: resposta, creat: ara });
}

export type ResultatCorreccio = { estat: 'enviada' } | { estat: 'nota-llarga' } | { estat: 'no-es-teva' };

/**
 * Torna a enviar una proposta que l'editor ha retornat amb canvis: el text nou, la nota nova i el
 * sha de la versió de la qual surt ara. Només la pot tornar a enviar qui l'ha feta, i només si
 * està en «canvis». Torna a ser pendent; la resposta de l'editor es queda fins que la torni a mirar.
 */
export async function corregeixProposta(
	d1: D1Database,
	usuari: number,
	id: number,
	dades: { shaBase: string; text: string; textBase?: string | null; nota: unknown },
	ara = Date.now(),
): Promise<ResultatCorreccio> {
	const nota = typeof dades.nota === 'string' ? dades.nota.trim() : '';
	if (nota.length > MAX_NOTA) return { estat: 'nota-llarga' };
	const fetes = await bd(d1)
		.update(propostes)
		.set({ shaBase: dades.shaBase, text: dades.text, textBase: dades.textBase ?? null, nota, estat: 'pendent', creat: ara, resolt: null })
		.where(and(eq(propostes.id, id), eq(propostes.usuari, usuari), eq(propostes.estat, 'canvis')))
		.returning({ id: propostes.id });
	if (fetes.length !== 1) return { estat: 'no-es-teva' };
	// Al Fòrum torna a estar pendent, amb la nota nova. Les revisions d'abans eren d'un altre text
	await bd(d1).update(contribucions).set({ cos: nota }).where(eq(contribucions.proposta, id));
	await bd(d1).delete(revisions).where(eq(revisions.proposta, id));
	await sincronitzaFil(d1, id, 'pendent', null, ara);
	return { estat: 'enviada' };
}

/** Les propostes d'una persona, les noves primer. Sense el text (que és llarg i aquí no cal). */
export async function propostesDe(d1: D1Database, usuari: number) {
	return bd(d1)
		.select({
			id: propostes.id,
			cami: propostes.cami,
			nota: propostes.nota,
			estat: propostes.estat,
			resposta: propostes.resposta,
			creat: propostes.creat,
			resolt: propostes.resolt,
		})
		.from(propostes)
		.where(eq(propostes.usuari, usuari))
		.orderBy(desc(propostes.creat));
}

/** La safata de l'editor: les pendents primer i, dins de cada estat, les més velles abans. */
export async function safataPropostes(d1: D1Database, estat?: EstatProposta) {
	const consulta = bd(d1)
		.select({
			id: propostes.id,
			cami: propostes.cami,
			nota: propostes.nota,
			estat: propostes.estat,
			creat: propostes.creat,
			resolt: propostes.resolt,
			correu: usuaris.correu,
			alies: usuaris.alies,
		})
		.from(propostes)
		.innerJoin(usuaris, eq(propostes.usuari, usuaris.id))
		.orderBy(sql`${propostes.estat} = 'pendent' desc`, propostes.creat);
	return estat ? consulta.where(eq(propostes.estat, estat)) : consulta;
}

/** Una proposta amb el text sencer, per poder-ne ensenyar el diff. */
export async function proposta(d1: D1Database, id: number) {
	const [fila] = await bd(d1)
		.select({
			id: propostes.id,
			usuari: propostes.usuari,
			cami: propostes.cami,
			shaBase: propostes.shaBase,
			text: propostes.text,
			nota: propostes.nota,
			estat: propostes.estat,
			resposta: propostes.resposta,
			creat: propostes.creat,
			resolt: propostes.resolt,
			correu: usuaris.correu,
			alies: usuaris.alies,
		})
		.from(propostes)
		.innerJoin(usuaris, eq(propostes.usuari, usuaris.id))
		.where(eq(propostes.id, id))
		.limit(1);
	return fila ?? null;
}

/**
 * Tanca una proposta. Només tanca les que encara són pendents i en una sola operació, perquè dos
 * clics alhora no la puguin acceptar dues vegades (i fer dos commits).
 */
export async function resolProposta(
	d1: D1Database,
	id: number,
	estat: Exclude<EstatProposta, 'pendent'>,
	resposta: string | null,
	ara = Date.now(),
): Promise<boolean> {
	const tancades = await bd(d1)
		.update(propostes)
		.set({ estat, resposta, resolt: ara })
		.where(and(eq(propostes.id, id), eq(propostes.estat, 'pendent')))
		.returning({ id: propostes.id });
	if (tancades.length !== 1) return false;
	await sincronitzaFil(d1, id, estat, resposta, ara);
	return true;
}

/**
 * «Ho he revisat» (o ja no): qui no l'ha escrita marca que ha mirat la proposta i li sembla bé.
 * Només mentre és pendent. Torna quantes revisions té ara, o null si no es pot.
 */
export async function revisaProposta(d1: D1Database, id: number, usuari: number, revisat: boolean, ara = Date.now()): Promise<number | null> {
	const db = bd(d1);
	const [p] = await db.select({ usuari: propostes.usuari, estat: propostes.estat }).from(propostes).where(eq(propostes.id, id)).limit(1);
	if (!p || p.usuari === usuari || p.estat !== 'pendent') return null;
	if (revisat) await db.insert(revisions).values({ proposta: id, usuari, creat: ara }).onConflictDoNothing();
	else await db.delete(revisions).where(and(eq(revisions.proposta, id), eq(revisions.usuari, usuari)));
	const [{ n }] = await db.select({ n: sql<number>`count(*)` }).from(revisions).where(eq(revisions.proposta, id));
	return Number(n);
}

// Contribucions ---------------------------------------------------------

// En l'ordre de les rajoles del Fòrum: el més habitual primer. «avis» (un avís d'AulariBIT) només
// l'obren els editors: surt fixat a dalt de la safata, és públic i no té estat
// «general» (Calaix de sastre) és per a tot el que no és de cap altre: bromes, xerrades, el que sigui.
// És públic i, com l'avís, no té estat. L'avís és un tipus a part, però als filtres va amb el calaix. En lloc
// d'assignatura, porta una etiqueta lliure (opcional), que surt allà on surt l'assignatura.
// «proposta» és el fil d'una proposta de canvi: no s'obre des del formulari, sinó en enviar-la des de l'editor
export const TIPUS = ['dubte', 'error', 'material', 'collaborar', 'general', 'avis', 'proposta'] as const;
export type Tipus = (typeof TIPUS)[number];
/** Els que pot obrir qualsevol (rajoles del formulari, filtres): tots menys l'avís */
export const TIPUS_TRIABLES = ['dubte', 'error', 'material', 'collaborar', 'general'] as const satisfies readonly Tipus[];
/** Els que només poden obrir els editors */
export const TIPUS_EDITORS = ['avis'] as const satisfies readonly Tipus[];
export const esTipusEditors = (t: unknown): boolean => (TIPUS_EDITORS as readonly unknown[]).includes(t);
/** Els que no tenen estat (no es resolen mai): es desen com a resolts perquè no comptin com a oberts */
export const TIPUS_SENSE_ESTAT = ['avis', 'general'] as const satisfies readonly Tipus[];
export const teEstat = (t: unknown): boolean => !(TIPUS_SENSE_ESTAT as readonly unknown[]).includes(t);

/** Com es diu cada tipus a les llistes (el compte, l'administració, el fil) */
export const NOMS_TIPUS: Record<Tipus, string> = {
	dubte: 'Un dubte',
	error: 'Un error',
	material: 'Material per compartir',
	collaborar: 'Vull col·laborar',
	general: 'Calaix de sastre',
	avis: 'Avís',
	proposta: 'Proposta de canvi',
};

/** Què diuen les rajoles per triar-lo: en primera persona, que és el que fas */
export const RAJOLES_TIPUS: Record<Tipus, string> = {
	dubte: 'Tinc un dubte',
	error: "Informar d'un error",
	material: 'Aportar material',
	collaborar: 'Vull col·laborar',
	general: 'Calaix de sastre',
	avis: 'Avís',
	proposta: 'Proposta de canvi',
};

/** Valor del desplegable d'assignatura quan no és cap de les que hi ha */
export const ALTRA_ASSIGNATURA = 'altra';
const MAX_ALTRA_ASSIGNATURA = 80;
export const MAX_ETIQUETA = 15;

export const ESTATS_CONTRIBUCIO = ['pendent', 'en-curs', 'resolta', 'rebutjada'] as const;
export type EstatContribucio = (typeof ESTATS_CONTRIBUCIO)[number];

export const MAX_ASSUMPTE = 140;
export const MIN_ASSUMPTE = 1;
export const MAX_COS = 10_000;
export const MIN_COS = 1;
/** Contribucions obertes alhora per persona */
export const MAX_CONTRIBUCIONS_OBERTES = 5;

/** Fitxers adjunts: pocs, petits i de tipus que es puguin mirar sense por. */
export const MAX_ADJUNTS = 3;
export const MIDA_ADJUNT = 25 * 1024 * 1024;
/** El correu lliure a contacte@ porta els fitxers a dins: entre tots, com a molt això */
export const MIDA_TOTAL_CORREU = 10 * 1024 * 1024;
/** Què fer amb un fitxer que no hi cap (massa gran, o l'espai ple) */
export const PENJA_ENLLAC = 'Penja’l al Drive (o on vulguis) i enganxa’n l’enllaç al missatge.';
export const TIPUS_ADJUNT: Record<string, string> = {
	'application/pdf': 'pdf',
	'image/png': 'png',
	'image/jpeg': 'jpg',
	'image/webp': 'webp',
	'image/gif': 'gif',
	'application/zip': 'zip',
	'application/x-zip-compressed': 'zip',
	'application/x-tar': 'tar',
	'text/plain': 'txt',
	'text/markdown': 'md',
};

/** Quants bytes del principi d'un fitxer calen per reconèixer-ne el format (comencaCom) */
export const BYTES_CAPCALERA = 262;

/** Si els primers bytes d'un fitxer són els del format que diu el seu tipus. Els tipus de text no tenen signatura. El tar ("ustar" a l'offset 257) és el que demana més bytes. */
export function comencaCom(b: Uint8Array, tipus: string): boolean {
	const ascii = (de: number, text: string) => [...text].every((c, i) => b[de + i] === c.charCodeAt(0));
	if (tipus === 'application/pdf') return ascii(0, '%PDF-');
	if (tipus === 'image/png') return b[0] === 0x89 && ascii(1, 'PNG');
	if (tipus === 'image/jpeg') return b[0] === 0xff && b[1] === 0xd8;
	if (tipus === 'image/gif') return ascii(0, 'GIF8');
	if (tipus === 'application/zip' || tipus === 'application/x-zip-compressed') return ascii(0, 'PK');
	if (tipus === 'application/x-tar') return ascii(257, 'ustar');
	if (tipus === 'image/webp') return ascii(0, 'RIFF') && ascii(8, 'WEBP');
	return true;
}

// Camps propis de cada tipus. Cadascun té la seva llista tancada: el que no hi és, s'ignora.
export const COM_AJUDAR = [
	'Escriure apunts',
	'Revisar apunts',
	'Fer exercicis',
	'Gravar vídeos',
	'Programar la web',
	'Disseny',
	'Altres',
] as const;
export const TIPUS_MATERIAL = ['Apunts', 'Exàmens resolts', 'Exercicis', 'Codi', 'Resum o chuletari', 'Altres'] as const;
export const ON_ERROR = { capitol: "Al contingut d'un capítol", web: 'A la web' } as const;
const MAX_ENLLAC = 500;

export interface DetallsFormulari {
	/** El que hi ha al desplegable d'assignatura; si és ALTRA_ASSIGNATURA, compta altraAssignatura */
	assignatura?: string;
	altraAssignatura?: string;
	/** Calaix de sastre: l'etiqueta que hi escriu (surt on surt l'assignatura) */
	etiqueta?: string;
	comAjudar?: string[];
	tipusMaterial?: string;
	enllac?: string;
	onError?: string;
	pagina?: string;
}

/**
 * Els camps propis del tipus, convertits en línies que van al davant del text («Com vol ajudar:
 * Escriure apunts, Gravar vídeos»). Així es veuen al fil sense cap columna nova. Només es fa cas
 * dels camps del tipus triat i dels valors que són a les llistes; els enllaços, qualsevol text menys els esquemes perillosos (javascript:, data:…).
 */
/** L'etiqueta del Calaix de sastre: una línia, sense espais de més i com a molt MAX_ETIQUETA caràcters */
const netejaEtiqueta = (v?: string | null) => (v ?? '').trim().replace(/\s+/g, ' ').slice(0, MAX_ETIQUETA).trim();

export function detallsDe(tipus: unknown, d: DetallsFormulari): string[] {
	const enllac = (v?: string) => {
		const net = (v ?? '').trim();
		if (!net || net.length > MAX_ENLLAC) return null;
		// L'enllaç es pot escriure com es vulgui; només es descarta el que seria perillós (javascript:, data:…)
		if (/^\s*(javascript|data|vbscript|file):/i.test(net)) return null;
		return net.replace(/\s+/g, ' ');
	};
	const linies: string[] = [];
	// Una assignatura que no és a la llista: es diu amb paraules
	const altra = (d.altraAssignatura ?? '').trim().replace(/\s+/g, ' ').slice(0, MAX_ALTRA_ASSIGNATURA);
	if (d.assignatura === ALTRA_ASSIGNATURA && altra) linies.push(`Assignatura: ${altra}`);
	const etiqueta = netejaEtiqueta(d.etiqueta);
	if (tipus === 'general' && etiqueta) linies.push(`Etiqueta: ${etiqueta}`);
	if (tipus === 'collaborar') {
		const tria = COM_AJUDAR.filter((c) => d.comAjudar?.includes(c));
		if (tria.length > 0) linies.push(`Com vol ajudar: ${tria.join(', ')}`);
	} else if (tipus === 'material') {
		if ((TIPUS_MATERIAL as readonly string[]).includes(d.tipusMaterial ?? '')) linies.push(`Material: ${d.tipusMaterial}`);
		const e = enllac(d.enllac);
		if (e) linies.push(`Enllaç: ${e}`);
	} else if (tipus === 'error') {
		if (d.onError === 'capitol' || d.onError === 'web') linies.push(`On és: ${ON_ERROR[d.onError].toLowerCase()}`);
		const e = d.onError === 'web' ? enllac(d.pagina) : null;
		if (e) linies.push(`Pàgina: ${e}`);
	}
	return linies;
}

/** Els noms de les línies que fa detallsDe, per tornar-les a separar del text en mostrar-lo */
const NOMS_DETALL = ['Assignatura', 'Etiqueta', 'Com vol ajudar', 'Material', 'Enllaç', 'On és', 'Pàgina'];

/**
 * El contrari de detallsDe: separa les línies «Nom: valor» del davant del text. Si el primer
 * paràgraf no és tot de línies així (o no n'hi ha), no hi ha camps i el text queda sencer.
 */
export function separaDetalls(cos: string): { camps: [string, string][]; text: string } {
	const tall = cos.indexOf('\n\n');
	if (tall < 0) return { camps: [], text: cos };
	const linies = cos.slice(0, tall).split('\n');
	const camps = linies.map((l) => NOMS_DETALL.find((n) => l.startsWith(`${n}: `))).map((n, i) => (n ? ([n, linies[i].slice(n.length + 2)] as [string, string]) : null));
	if (camps.some((c) => c === null)) return { camps: [], text: cos };
	return { camps: camps as [string, string][], text: cos.slice(tall + 2) };
}

export const esTipus = (t: unknown): t is Tipus => typeof t === 'string' && (TIPUS as readonly string[]).includes(t);

/** Els que surten al Fòrum, a la vista de tothom. Col·laborar i material, no: hi ha dades i fitxers. */
export const TIPUS_PUBLICS = ['dubte', 'error', 'general', 'proposta', 'avis'] as const satisfies readonly Tipus[];
export const esTipusPublic = (t: unknown): boolean => (TIPUS_PUBLICS as readonly unknown[]).includes(t);
/** Com surt al Fòrum qui ho va enviar sense compte (missatges d'abans: ara cal compte; el correu no es veu mai) */
export const ANONIM = 'anònim';

export type ResultatContribucio =
	| { estat: 'enviada'; id: number }
	| { estat: 'massa-obertes' }
	| { estat: 'incompleta'; motiu: string };

/** Desa una contribució. «qui» és l'id de l'usuari amb sessió: sense compte no se'n poden obrir de noves. */
export async function creaContribucio(
	d1: D1Database,
	usuari: number,
	dades: {
		tipus: unknown;
		assumpte: unknown;
		cos: unknown;
		assignatura?: string | null;
		capitol?: string | null;
		/** Línies de detallsDe: van al davant del text, però no compten per al mínim */
		detalls?: string[];
		/** Si qui l'envia és editor (només ells poden obrir un avís) */
		editor?: boolean;
	},
	ara = Date.now(),
): Promise<ResultatContribucio> {
	// Una proposta no s'obre des del formulari: el seu fil el fa l'editor en enviar-la
	if (!esTipus(dades.tipus) || dades.tipus === 'proposta') return { estat: 'incompleta', motiu: 'Digues de què es tracta.' };
	if (esTipusEditors(dades.tipus) && !dades.editor) return { estat: 'incompleta', motiu: 'Digues de què es tracta.' };
	const assumpte = typeof dades.assumpte === 'string' ? dades.assumpte.trim().replace(/\s+/g, ' ') : '';
	const cos = typeof dades.cos === 'string' ? dades.cos.trim() : '';
	if (!assumpte || assumpte.length > MAX_ASSUMPTE) {
		return { estat: 'incompleta', motiu: assumpte ? `L’assumpte pot tenir fins a ${MAX_ASSUMPTE} caràcters.` : 'Posa-hi un assumpte.' };
	}
	if (!cos || cos.length > MAX_COS) {
		return { estat: 'incompleta', motiu: cos ? `El text pot tenir fins a ${MAX_COS} caràcters.` : 'Explica-ho una mica.' };
	}
	const detalls = dades.detalls ?? [];
	const cosFinal = detalls.length > 0 ? `${detalls.join('\n')}\n\n${cos}` : cos;

	const db = bd(d1);
	// Les obertes alhora es compten pel compte
	const [{ n }] = await db
		.select({ n: sql<number>`count(*)` })
		.from(contribucions)
		.where(and(eq(contribucions.usuari, usuari), inArray(contribucions.estat, ['pendent', 'en-curs'])));
	if (n >= MAX_CONTRIBUCIONS_OBERTES) return { estat: 'massa-obertes' };

	const [fila] = await db
		.insert(contribucions)
		.values({
			usuari,
			tipus: dades.tipus,
			assumpte,
			cos: cosFinal,
			assignatura: dades.assignatura ?? null,
			capitol: dades.capitol ?? null,
			// Un avís o el Calaix de sastre no tenen estat: es desen com a resolts perquè no comptin mai com a oberts
			estat: teEstat(dades.tipus) ? 'pendent' : 'resolta',
			creat: ara,
			actualitzat: ara,
			public: esTipusPublic(dades.tipus),
		})
		.returning({ id: contribucions.id });
	return { estat: 'enviada', id: fila.id };
}

export async function contribucionsDe(d1: D1Database, usuari: number) {
	return bd(d1)
		.select({
			id: contribucions.id,
			tipus: contribucions.tipus,
			assumpte: contribucions.assumpte,
			estat: contribucions.estat,
			creat: contribucions.creat,
			actualitzat: contribucions.actualitzat,
		})
		.from(contribucions)
		.where(eq(contribucions.usuari, usuari))
		.orderBy(desc(contribucions.actualitzat));
}

/**
 * Les contribucions d'una persona amb el text i el fil sencer, per a la pestanya «Missatges» de
 * /compte, on es despleguen. Dues consultes en total: les contribucions i tots els seus missatges.
 */
export async function contribucionsAmbFilDe(d1: D1Database, usuari: number) {
	const db = bd(d1);
	const [files, fil] = await Promise.all([
		db
			.select({
				id: contribucions.id,
				tipus: contribucions.tipus,
				assumpte: contribucions.assumpte,
				cos: contribucions.cos,
				estat: contribucions.estat,
				creat: contribucions.creat,
				actualitzat: contribucions.actualitzat,
				proposta: contribucions.proposta,
			})
			.from(contribucions)
			.where(eq(contribucions.usuari, usuari))
			.orderBy(desc(contribucions.actualitzat)),
		db
			.select({
				contribucio: missatges.contribucio,
				deAdmin: missatges.deAdmin,
				autor: missatges.autor,
				alies: usuaris.alies,
				cos: missatges.cos,
				creat: missatges.creat,
			})
			.from(missatges)
			.innerJoin(contribucions, eq(missatges.contribucio, contribucions.id))
			.leftJoin(usuaris, eq(missatges.autor, usuaris.id))
			.where(and(eq(contribucions.usuari, usuari), isNull(missatges.amagat)))
			.orderBy(missatges.creat),
	]);
	return files.map((f) => ({
		...f,
		fil: fil
			.filter((m) => m.contribucio === f.id)
			// «deAltri»: una resposta d'algú de la comunitat (ni tu ni AulariBIT)
			.map(({ deAdmin, autor, alies, cos, creat }) => ({ deAdmin, deAltri: !deAdmin && autor !== null && autor !== usuari, alies, cos, creat })),
	}));
}

/** La safata de l'editor: les obertes primer i, dins de cada grup, la que fa més temps que espera. */
export async function safataContribucions(d1: D1Database, estat?: EstatContribucio) {
	const consulta = bd(d1)
		.select({
			id: contribucions.id,
			tipus: contribucions.tipus,
			assumpte: contribucions.assumpte,
			estat: contribucions.estat,
			creat: contribucions.creat,
			actualitzat: contribucions.actualitzat,
			correu: sql<string>`coalesce(${contribucions.correu}, ${usuaris.correu})`,
			alies: usuaris.alies,
			senseCompte: sql<number>`${contribucions.correu} is not null`,
		})
		.from(contribucions)
		.innerJoin(usuaris, eq(contribucions.usuari, usuaris.id))
		.orderBy(sql`${contribucions.estat} in ('pendent','en-curs') desc`, contribucions.actualitzat);
	return estat ? consulta.where(eq(contribucions.estat, estat)) : consulta;
}

/** Una contribució amb el fil sencer i els adjunts. */
export async function contribucio(d1: D1Database, id: number) {
	const db = bd(d1);
	const [fila] = await db
		.select({
			id: contribucions.id,
			usuari: contribucions.usuari,
			tipus: contribucions.tipus,
			assumpte: contribucions.assumpte,
			cos: contribucions.cos,
			assignatura: contribucions.assignatura,
			capitol: contribucions.capitol,
			estat: contribucions.estat,
			creat: contribucions.creat,
			actualitzat: contribucions.actualitzat,
			public: contribucions.public,
			correu: sql<string>`coalesce(${contribucions.correu}, ${usuaris.correu})`,
			alies: usuaris.alies,
			senseCompte: sql<number>`${contribucions.correu} is not null`,
		})
		.from(contribucions)
		.innerJoin(usuaris, eq(contribucions.usuari, usuaris.id))
		.where(eq(contribucions.id, id))
		.limit(1);
	if (!fila) return null;
	const [fil, fitxers] = await Promise.all([
		db
			.select({
				id: missatges.id,
				deAdmin: missatges.deAdmin,
				autor: missatges.autor,
				alies: usuaris.alies,
				cos: missatges.cos,
				creat: missatges.creat,
				amagat: missatges.amagat,
			})
			.from(missatges)
			.leftJoin(usuaris, eq(missatges.autor, usuaris.id))
			.where(eq(missatges.contribucio, id))
			.orderBy(missatges.creat),
		db
			.select({ id: adjunts.id, clau: adjunts.clau, nom: adjunts.nom, tipus: adjunts.tipus, mida: adjunts.mida })
			.from(adjunts)
			.where(eq(adjunts.contribucio, id)),
	]);
	return { ...fila, fil, adjunts: fitxers };
}

// Fòrum ----------------------------------------------------------------

/** Els estats, tal com els veu la Comunitat (un dubte no es «rebutja»: es tanca) */
export const NOMS_ESTAT_FORUM: Record<EstatContribucio, string> = {
	pendent: 'Pendent',
	'en-curs': 'En curs',
	resolta: 'Resolta',
	rebutjada: 'Tancada',
};

/**
 * Tots els fils del Fòrum amb el que cal per desplegar-los allà mateix (text, fil i adjunts), en
 * tres consultes. Qui mira decideix què hi ha:
 *  - un editor: tots, també els privats, amb el correu de qui l'ha obert i les respostes amagades
 *    (marcades); en l'ordre de la safata (els oberts primer i, dins de cada grup, el que fa més que
 *    espera a dalt);
 *  - la resta: només els públics, sense correus ni respostes amagades, els que s'han mogut fa menys
 *    primer. Els adjunts, només els dels fils propis (dels altres, només quants n'hi ha).
 */
export async function filsForum(
	d1: D1Database,
	qui: {
		editor: boolean;
		usuari: number | null;
		/** Per saber quins autors són administradors (porten l'isotip al costat del nom). El correu no surt d'aquí */
		esAdmin?: (correu: string) => boolean;
	},
	nomesId?: number,
) {
	const esAdmin = qui.esAdmin ?? (() => false);
	const db = bd(d1);
	// Qui pot veure què: els editors, tot; la resta, els públics. Amb nomesId (la pàgina /forum/<id>),
	// només aquell fil, i també si és privat però l'ha obert qui mira
	const visibles = qui.editor ? undefined : eq(contribucions.public, true);
	const filtre =
		nomesId === undefined
			? visibles
			: and(
					eq(contribucions.id, nomesId),
					qui.editor ? undefined : qui.usuari !== null ? or(visibles, eq(contribucions.usuari, qui.usuari)) : visibles,
				);
	const [files, fil, fitxers, versions] = await Promise.all([
		db
			.select({
				id: contribucions.id,
				usuari: contribucions.usuari,
				tipus: contribucions.tipus,
				assumpte: contribucions.assumpte,
				cos: contribucions.cos,
				assignatura: contribucions.assignatura,
				capitol: contribucions.capitol,
				estat: contribucions.estat,
				creat: contribucions.creat,
				actualitzat: contribucions.actualitzat,
				public: contribucions.public,
				senseCompte: sql<number>`${contribucions.correu} is not null`,
				correu: sql<string>`coalesce(${contribucions.correu}, ${usuaris.correu})`,
				correuCompte: usuaris.correu,
				alies: usuaris.alies,
				proposta: contribucions.proposta,
			})
			.from(contribucions)
			.innerJoin(usuaris, eq(contribucions.usuari, usuaris.id))
			.where(filtre)
			.orderBy(
				...(qui.editor
					? [sql`${contribucions.estat} in ('pendent','en-curs') desc`, contribucions.actualitzat]
					: [desc(contribucions.actualitzat), desc(contribucions.id)]),
			),
		db
			.select({
				id: missatges.id,
				contribucio: missatges.contribucio,
				deAdmin: missatges.deAdmin,
				autor: missatges.autor,
				alies: usuaris.alies,
				correuAutor: usuaris.correu,
				cos: missatges.cos,
				creat: missatges.creat,
				amagat: missatges.amagat,
				editat: missatges.editat,
			})
			.from(missatges)
			.leftJoin(usuaris, eq(missatges.autor, usuaris.id))
			.where(and(qui.editor ? undefined : isNull(missatges.amagat), nomesId === undefined ? undefined : eq(missatges.contribucio, nomesId)))
			.orderBy(missatges.creat),
		db
			.select({ id: adjunts.id, contribucio: adjunts.contribucio, nom: adjunts.nom, tipus: adjunts.tipus, mida: adjunts.mida })
			.from(adjunts)
			.where(nomesId === undefined ? undefined : eq(adjunts.contribucio, nomesId)),
		// Les versions d'abans de cada edició: només per als editors (les esborrades, només a la BD)
		qui.editor
			? db
					.select({ missatge: missatgesVersions.missatge, cos: missatgesVersions.cos, escrit: missatgesVersions.escrit })
					.from(missatgesVersions)
					.where(and(eq(missatgesVersions.motiu, 'edicio'), nomesId === undefined ? undefined : eq(missatgesVersions.contribucio, nomesId)))
					.orderBy(missatgesVersions.moment)
			: Promise.resolve([] as { missatge: number; cos: string; escrit: number }[]),
	]);
	const perProposta = await dadesPropostes(d1, files.flatMap((f) => (f.proposta === null ? [] : [f.proposta])), qui.usuari);
	return files.map((f) => {
		const meu = qui.usuari !== null && f.usuari === qui.usuari;
		const seus = fitxers.filter((a) => a.contribucio === f.id);
		return {
			id: f.id,
			usuari: f.usuari,
			meu,
			tipus: f.tipus,
			assumpte: f.assumpte,
			cos: f.cos,
			assignatura: f.assignatura,
			capitol: f.capitol,
			estat: f.estat,
			creat: f.creat,
			actualitzat: f.actualitzat,
			public: f.public,
			senseCompte: Boolean(f.senseCompte),
			alies: f.senseCompte ? null : f.alies,
			// Si qui l'ha obert és administrador (amb el seu àlies, no com a AulariBIT)
			autorAdmin: !f.senseCompte && esAdmin(f.correuCompte),
			// El correu, només per als editors
			correu: qui.editor ? f.correu : null,
			// Els adjunts segueixen el fil: dels públics, tothom
			adjunts: qui.editor || meu || f.public ? seus.map(({ contribucio: _c, ...a }) => a) : [],
			quantsAdjunts: seus.length,
			/** Si és el fil d'una proposta de canvi: el text d'abans i el de després, l'estat i les revisions */
			proposta: f.proposta === null ? null : (perProposta.get(f.proposta) ?? null),
			fil: fil
				.filter((m) => m.contribucio === f.id)
				// Els d'abans no porten autor: eren de qui va obrir el fil
				.map(({ contribucio: _c, correuAutor, ...m }) => ({
					...m,
					versions: versions.filter((v) => v.missatge === m.id).map(({ cos, escrit }) => ({ cos, escrit })),
					autorAdmin: m.deAdmin || (m.autor === null ? !f.senseCompte && esAdmin(f.correuCompte) : correuAutor !== null && esAdmin(correuAutor)),
				})),
		};
	});
}
export type FilForum = Awaited<ReturnType<typeof filsForum>>[number];

/**
 * Per a cada proposta amb fil al Fòrum: el que cal per ensenyar-ne el canvi i el botó «Ho he
 * revisat» (quantes revisions té i si qui mira ja l'ha revisada).
 */
async function dadesPropostes(d1: D1Database, ids: number[], usuari: number | null) {
	const sortida = new Map<number, { id: number; cami: string; text: string; textBase: string | null; estat: string; revisions: number; revisada: boolean }>();
	if (ids.length === 0) return sortida;
	const db = bd(d1);
	const [files, compte] = await Promise.all([
		db
			.select({ id: propostes.id, cami: propostes.cami, text: propostes.text, textBase: propostes.textBase, estat: propostes.estat })
			.from(propostes)
			.where(inArray(propostes.id, ids)),
		db
			.select({
				proposta: revisions.proposta,
				n: sql<number>`count(*)`,
				meva: sql<number>`sum(${revisions.usuari} = ${usuari ?? -1})`,
			})
			.from(revisions)
			.where(inArray(revisions.proposta, ids))
			.groupBy(revisions.proposta),
	]);
	for (const p of files) {
		const c = compte.find((x) => x.proposta === p.id);
		sortida.set(p.id, { ...p, revisions: Number(c?.n ?? 0), revisada: Number(c?.meva ?? 0) > 0 });
	}
	return sortida;
}

/** Qui contesta un fil: un editor (surt com a «AulariBIT») o una persona amb compte */
export type QuiRespon = { admin: true } | { admin: false; usuari: number };

/**
 * Afegeix una resposta al fil. Qui escriu també mou l'estat: si contesta l'editor, passa a «en curs»
 * (si encara era pendent); si contesta qui l'ha obert, hi torna, perquè no quedi enterrada. Si
 * contesta algú altre (només als fils públics, al Fòrum), l'estat no es toca.
 */
export async function responContribucio(
	d1: D1Database,
	id: number,
	qui: QuiRespon,
	entrada: unknown,
	ara = Date.now(),
): Promise<{ ok: true } | { ok: false; motiu: string }> {
	const cos = typeof entrada === 'string' ? entrada.trim() : '';
	if (cos.length < 2 || cos.length > MAX_COS) return { ok: false, motiu: 'Escriu la resposta.' };
	const db = bd(d1);
	const [fil] = await db
		.select({ usuari: contribucions.usuari, public: contribucions.public })
		.from(contribucions)
		.where(eq(contribucions.id, id))
		.limit(1);
	if (!fil) return { ok: false, motiu: 'Aquest fil no existeix.' };
	const delQueLObre = !qui.admin && qui.usuari === fil.usuari;
	// Als fils privats només hi escriuen qui l'ha obert i els editors
	if (!qui.admin && !delQueLObre && !fil.public) return { ok: false, motiu: 'Aquest fil no és públic.' };

	await db.insert(missatges).values({ contribucio: id, deAdmin: qui.admin, autor: qui.admin ? null : qui.usuari, cos, creat: ara });
	if (qui.admin || delQueLObre) {
		await db
			.update(contribucions)
			// Si contesta qui la va enviar, és que ja ha vist el fil
			.set({ actualitzat: ara, estat: qui.admin ? 'en-curs' : 'pendent', ...(qui.admin ? {} : { vist: ara }) })
			.where(and(eq(contribucions.id, id), inArray(contribucions.estat, ['pendent', 'en-curs'])));
	}
	// Si ja estava tancada (o contesta la comunitat), només s'actualitza la data del fil
	await db.update(contribucions).set({ actualitzat: ara }).where(eq(contribucions.id, id));
	return { ok: true };
}

/**
 * Canvia de què va un fil (el tipus) i de quina assignatura és (només editors, des del Fòrum).
 * El fil d'una proposta no es toca, i cap fil no es converteix en proposta. Si canvia l'assignatura,
 * el capítol només es queda si és d'aquella assignatura. Públic o privat segueix el tipus, i l'estat
 * també: als que no en tenen, resolt; si en torna a tenir, pendent. El Calaix de sastre no té
 * assignatura sinó etiqueta (la línia «Etiqueta:» del davant del text); els altres no en tenen.
 */
export async function recategoritzaContribucio(
	d1: D1Database,
	id: number,
	canvis: { tipus: Tipus; assignatura: string | null; etiqueta?: string | null },
	ara = Date.now(),
): Promise<{ ok: true } | { ok: false; motiu: string; noTrobat?: true }> {
	const db = bd(d1);
	const [fil] = await db
		.select({ tipus: contribucions.tipus, capitol: contribucions.capitol, estat: contribucions.estat, cos: contribucions.cos })
		.from(contribucions)
		.where(eq(contribucions.id, id))
		.limit(1);
	if (!fil) return { ok: false, motiu: 'Aquest fil ja no existeix.', noTrobat: true };
	if (fil.tipus === 'proposta' || canvis.tipus === 'proposta') return { ok: false, motiu: 'El fil d’una proposta no canvia de tipus.' };
	const calaix = canvis.tipus === 'general';
	const assignatura = calaix ? null : canvis.assignatura;
	const capitol = fil.capitol && assignatura && fil.capitol.startsWith(`${assignatura}/`) ? fil.capitol : null;
	// L'etiqueta: fora la que hi havia i, al calaix, la nova al davant de tot
	const { camps, text } = separaDetalls(fil.cos);
	const etiqueta = calaix ? netejaEtiqueta(canvis.etiqueta) : '';
	const linies = [...(etiqueta ? [`Etiqueta: ${etiqueta}`] : []), ...camps.filter(([nom]) => nom !== 'Etiqueta').map(([nom, valor]) => `${nom}: ${valor}`)];
	const cos = linies.length > 0 ? `${linies.join('\n')}\n\n${text}` : text;
	let estat = fil.estat as EstatContribucio;
	if (!teEstat(canvis.tipus)) estat = 'resolta';
	else if (!teEstat(fil.tipus)) estat = 'pendent';
	await db
		.update(contribucions)
		.set({ tipus: canvis.tipus, assignatura, capitol, cos, public: esTipusPublic(canvis.tipus), estat, actualitzat: ara })
		.where(eq(contribucions.id, id));
	return { ok: true };
}

export async function canviaEstatContribucio(d1: D1Database, id: number, estat: EstatContribucio, ara = Date.now()): Promise<void> {
	await bd(d1).update(contribucions).set({ estat, actualitzat: ara }).where(eq(contribucions.id, id));
}

export async function afegeixAdjunt(
	d1: D1Database,
	contribucioId: number,
	fitxer: { clau: string; nom: string; tipus: string; mida: number },
	ara = Date.now(),
): Promise<void> {
	await bd(d1).insert(adjunts).values({ contribucio: contribucioId, ...fitxer, creat: ara });
}

/**
 * Esborra un fil sencer (els missatges i els adjunts se'n van en cascada). Retorna les claus R2
 * dels adjunts, perquè qui crida esborri els fitxers, o null si el fil no existeix.
 */
export async function esborraContribucio(d1: D1Database, id: number): Promise<string[] | null> {
	const db = bd(d1);
	const claus = (await db.select({ clau: adjunts.clau }).from(adjunts).where(eq(adjunts.contribucio, id))).map((f) => f.clau);
	const esborrades = await db.delete(contribucions).where(eq(contribucions.id, id)).returning({ id: contribucions.id });
	return esborrades.length > 0 ? claus : null;
}

/** Les claus R2 d'una contribució, per esborrar els fitxers quan s'esborra el compte. */
export async function clausAdjunts(d1: D1Database, usuari: number): Promise<string[]> {
	const files = await bd(d1)
		.select({ clau: adjunts.clau })
		.from(adjunts)
		.innerJoin(contribucions, eq(adjunts.contribucio, contribucions.id))
		.where(eq(contribucions.usuari, usuari));
	return files.map((f) => f.clau);
}

// Moderació ------------------------------------------------------------

/**
 * Amaga una resposta del Fòrum (o la torna a mostrar). Amagada, la Comunitat no la veu; els editors
 * sí, marcada. Torna false si la resposta no existeix.
 */
export async function amagaMissatge(d1: D1Database, id: number, amaga: boolean, ara = Date.now()): Promise<boolean> {
	const fetes = await bd(d1)
		.update(missatges)
		.set({ amagat: amaga ? ara : null })
		.where(eq(missatges.id, id))
		.returning({ id: missatges.id });
	return fetes.length === 1;
}

/** Esborra una resposta del Fòrum per sempre. Torna false si no existeix. */
export async function esborraMissatge(d1: D1Database, id: number, ara = Date.now()): Promise<boolean> {
	const db = bd(d1);
	const [m] = await db.select().from(missatges).where(eq(missatges.id, id)).limit(1);
	if (!m) return false;
	// El text es guarda abans d'esborrar-lo (SEG-15)
	await db.batch([desaVersio(db, m, 'esborrada', ara), db.delete(missatges).where(eq(missatges.id, id))]);
	return true;
}

/** Desa el text d'una resposta tal com és ara, abans d'editar-la o esborrar-la (SEG-15) */
function desaVersio(db: ReturnType<typeof bd>, m: typeof missatges.$inferSelect, motiu: 'edicio' | 'esborrada', ara: number) {
	return db.insert(missatgesVersions).values({
		missatge: m.id,
		contribucio: m.contribucio,
		autor: m.autor,
		cos: m.cos,
		escrit: m.editat ?? m.creat,
		moment: ara,
		motiu,
	});
}

/**
 * Quant temps tens per editar o esborrar la teva resposta. Després queda fixa: qui t'ha contestat
 * mentrestant no veu com li canvia per sota. Si cal tocar-la, ho fa un editor.
 */
export const FINESTRA_EDICIO = 15 * 60_000;

/** Qui toca una resposta: un usuari, la seva; un editor, les d'AulariBIT */
type QuiEdita = { editor: true } | { editor: false; usuari: number };

/**
 * La resposta, si aquesta persona la pot editar o esborrar ara: és seva (o d'AulariBIT, si és editor),
 * no és amagada, és dins de FINESTRA_EDICIO i el fil encara li és obert (públic, o l'ha obert ell).
 */
async function respostaEditable(d1: D1Database, id: number, qui: QuiEdita, ara: number) {
	const [m] = await bd(d1)
		.select({ missatge: missatges, public: contribucions.public, obreFil: contribucions.usuari })
		.from(missatges)
		.innerJoin(contribucions, eq(missatges.contribucio, contribucions.id))
		.where(eq(missatges.id, id))
		.limit(1);
	if (!m) return { ok: false as const, motiu: 'Aquesta resposta ja no existeix.' };
	const r = m.missatge;
	const seva = qui.editor ? r.deAdmin : !r.deAdmin && r.autor === qui.usuari && (m.public || m.obreFil === qui.usuari);
	if (!seva || r.amagat !== null) return { ok: false as const, motiu: 'Aquesta resposta no la pots tocar.' };
	if (ara - r.creat > FINESTRA_EDICIO) return { ok: false as const, motiu: 'Ja han passat 15 minuts: ara ja no es pot canviar.' };
	return { ok: true as const, missatge: r };
}

/** Canvia el text de la teva resposta (dins dels 15 minuts) */
export async function editaResposta(d1: D1Database, id: number, qui: QuiEdita, entrada: unknown, ara = Date.now()): Promise<{ ok: true } | { ok: false; motiu: string }> {
	const cos = typeof entrada === 'string' ? entrada.trim() : '';
	if (cos.length < 2 || cos.length > MAX_COS) return { ok: false, motiu: 'Escriu la resposta.' };
	const pot = await respostaEditable(d1, id, qui, ara);
	if (!pot.ok) return pot;
	// Si el text no canvia, no hi ha res a desar ni a marcar
	if (cos === pot.missatge.cos) return { ok: true };
	// La versió d'abans es guarda i la resposta queda marcada com a editada (SEG-15)
	const db = bd(d1);
	await db.batch([desaVersio(db, pot.missatge, 'edicio', ara), db.update(missatges).set({ cos, editat: ara }).where(eq(missatges.id, id))]);
	return { ok: true };
}

/** Esborra la teva resposta (dins dels 15 minuts) */
export async function esborraResposta(d1: D1Database, id: number, qui: QuiEdita, ara = Date.now()): Promise<{ ok: true } | { ok: false; motiu: string }> {
	const pot = await respostaEditable(d1, id, qui, ara);
	if (!pot.ok) return pot;
	// El text es guarda abans d'esborrar-lo (SEG-15)
	const db = bd(d1);
	await db.batch([desaVersio(db, pot.missatge, 'esborrada', ara), db.delete(missatges).where(eq(missatges.id, id))]);
	return { ok: true };
}

/** Nom de fitxer segur per a R2: sense camins, sense espais i sense res que no sigui ASCII senzill. */
export function nomSegur(nom: string): string {
	const net = nom
		.split(/[\\/]/)
		.pop()!
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[^a-zA-Z0-9._-]/g, '-')
		.replace(/-+/g, '-')
		.replace(/^[-.]+/, '');
	return net.slice(0, 80) || 'fitxer';
}

// Respostes noves ------------------------------------------------------

/**
 * El que t'han contestat i encara no has mirat: les contribucions amb algun missatge d'un editor
 * (o, als fils públics, de qualsevol altre) posterior a l'últim cop que vas mirar el fil, i les propostes resoltes després de l'últim cop que
 * les vas mirar. Surt amb un punt a la icona d'usuari i a la pestanya Missatges de /compte.
 */
export async function respostesNoves(d1: D1Database, usuari: number): Promise<{ contribucions: number[]; propostes: number[] }> {
	const db = bd(d1);
	const [c, p] = await Promise.all([
		db
			.selectDistinct({ id: contribucions.id })
			.from(contribucions)
			.innerJoin(missatges, eq(missatges.contribucio, contribucions.id))
			.where(
				and(
					eq(contribucions.usuari, usuari),
					// D'un editor o d'algú de la comunitat (no teves), i que no s'hagin amagat
					sql`(${missatges.deAdmin} = 1 or (${missatges.autor} is not null and ${missatges.autor} <> ${usuari}))`,
					isNull(missatges.amagat),
					sql`${missatges.creat} > coalesce(${contribucions.vist}, 0)`,
				),
			),
		db
			.select({ id: propostes.id })
			.from(propostes)
			.where(
				and(
					eq(propostes.usuari, usuari),
					sql`${propostes.estat} <> 'pendent'`,
					// Les que tenen fil al Fòrum s'avisen pel fil (la resposta de l'editor hi és)
					sql`${propostes.id} not in (select ${contribucions.proposta} from ${contribucions} where ${contribucions.proposta} is not null)`,
					sql`coalesce(${propostes.resolt}, 0) > coalesce(${propostes.vist}, 0)`,
				),
			),
	]);
	return { contribucions: c.map((f) => f.id), propostes: p.map((f) => f.id) };
}

/** Marca com a vista una contribució o una proposta teva. Si no és teva, no fa res. */
export async function marcaVista(d1: D1Database, usuari: number, que: 'contribucio' | 'proposta', id: number, ara = Date.now()) {
	const db = bd(d1);
	if (que === 'contribucio') {
		await db.update(contribucions).set({ vist: ara }).where(and(eq(contribucions.id, id), eq(contribucions.usuari, usuari)));
	} else {
		await db.update(propostes).set({ vist: ara }).where(and(eq(propostes.id, id), eq(propostes.usuari, usuari)));
	}
}
