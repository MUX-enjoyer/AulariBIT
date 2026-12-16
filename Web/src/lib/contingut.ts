// Funcions per llegir el contingut (assignatures, temes i capítols) ja ordenat
// i amb les rutes calculades. Les fan servir les pàgines estàtiques.
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { exercicisDe } from './exercicis/mecaniques';

export type Assignatura = CollectionEntry<'assignatures'>;
export type Persona = CollectionEntry<'persones'>;

export interface Capitol {
	entrada: CollectionEntry<'capitols'>;
	/** Identificador estable per desar el progrés: «par/introduccio/inici-del-paral-lelisme» */
	id: string;
	slug: string;
	ruta: string;
	numero: number;
	titol: string;
	/** Minuts de lectura del text (0 si encara no en té) */
	minuts: number;
	/** Miniatures de la pàgina en mode clar i fosc, si s'han generat (eines/miniatures.mjs) */
	miniatura: { clar: string; fosc: string } | null;
	/** El capítol de pràctica (els exercicis), si en té. Llavors aquest és el «Teo» i aquell el «Pra». */
	practica: Practica | null;
}

/** La pràctica d'un capítol: Material/<sigla>/<tema>/practica/<el mateix nom>.mdx */
export interface Practica {
	entrada: CollectionEntry<'practiques'>;
	/** «pro2/implementacio-d-estructures-amb-punters/punters/practica» */
	id: string;
	ruta: string;
	/** Els exercicis, en ordre (la mecànica i el títol) */
	exercicis: { mecanica: string; titol: string }[];
}

export interface Tema {
	entrada: CollectionEntry<'temes'>;
	slug: string;
	ruta: string;
	numero: number;
	titol: string;
	pdf: string | null;
	/** PDF només d'aquest tema (eines/compila-apunts.py) i quantes pàgines té */
	apunts: { ruta: string; pagines: number | undefined } | null;
	capitols: Capitol[];
}

export interface AssignaturaAmbTemes {
	entrada: Assignatura;
	sigla: string;
	slug: string;
	ruta: string;
	temes: Tema[];
	nCapitols: number;
	/** Capítols amb text (esborrany o revisat) */
	nRedactats: number;
}

/** Assignatures que ja es poden fer servir: surten en gran a la portada i al cercador. La resta, a «Properament». */
export const PUBLICADES = ['PRO2', 'PAR'];

/** «01-introduccio» → «introduccio» */
export const treuNumero = (nom: string) => nom.replace(/^\d+-/, '');

/** Ruta del PDF si el fitxer és a public/apunts; si no hi és, null (no s'enllaça). */
export function rutaPdf(slugAssignatura: string, fitxer: string | undefined): string | null {
	if (!fitxer) return null;
	const ruta = `/apunts/${slugAssignatura}/${fitxer}`;
	return __PDFS_DISPONIBLES__.includes(ruta) ? ruta : null;
}

/** Les dues miniatures d'un capítol, si hi són totes dues; si no, null. */
function rutaMiniatura(rutaCapitol: string): { clar: string; fosc: string } | null {
	const clar = `/miniatures${rutaCapitol}-clar.webp`;
	const fosc = `/miniatures${rutaCapitol}-fosc.webp`;
	return __MINIATURES__.includes(clar) && __MINIATURES__.includes(fosc) ? { clar, fosc } : null;
}

/** El PDF del tema sol (<sigla>-tema-N.pdf, a la carpeta del tema), si hi és. */
function apuntsDelTema(slug: string, t: Tema): Tema['apunts'] {
	const ruta = rutaPdf(slug, `temes/${slug}-tema-${t.numero}.pdf`);
	return ruta ? { ruta, pagines: t.entrada.data.pagines } : null;
}

let memoria: Promise<AssignaturaAmbTemes[]> | null = null;

/** Totes les assignatures, ordenades, amb els temes i capítols. */
export function totesLesAssignatures(): Promise<AssignaturaAmbTemes[]> {
	memoria ??= carrega();
	return memoria;
}

async function carrega(): Promise<AssignaturaAmbTemes[]> {
	const [assignatures, temes, capitols, practiques] = await Promise.all([
		getCollection('assignatures'),
		getCollection('temes'),
		getCollection('capitols'),
		getCollection('practiques'),
	]);
	// Cada pràctica ha de tenir el seu capítol de teoria, amb el mateix nom i el mateix número
	const perTeoria = new Map(practiques.map((p) => [p.id.replace('/practica/', '/'), p]));
	for (const [id, p] of perTeoria) {
		const teoria = capitols.find((c) => c.id === id);
		if (!teoria) throw new Error(`La pràctica ${p.id} no té capítol de teoria: hi ha d'haver Material/${id}.mdx`);
		if (teoria.data.numero !== p.data.numero) {
			throw new Error(`La pràctica ${p.id} té el número ${p.data.numero}, però el capítol ${id} té el ${teoria.data.numero}`);
		}
	}

	return assignatures
		.map((a) => {
			const slug = a.id;
			const temesAssig = temes
				.filter((t) => t.id.split('/')[0] === slug)
				.map((t): Tema => {
					const carpeta = t.id.split('/')[1];
					const slugTema = treuNumero(carpeta);
					const ruta = `/${slug}/${slugTema}`;
					const caps = capitols
						.filter((c) => c.id.startsWith(`${slug}/${carpeta}/`))
						.map((c): Capitol => {
							const slugCap = treuNumero(c.id.split('/')[2]);
							const id = `${slug}/${slugTema}/${slugCap}`;
							const p = perTeoria.get(c.id);
							return {
								entrada: c,
								id,
								slug: slugCap,
								ruta: `${ruta}/${slugCap}`,
								numero: c.data.numero,
								titol: c.data.titol,
								minuts: minutsDeLectura(c.body),
								miniatura: rutaMiniatura(`${ruta}/${slugCap}`),
								practica: p ? { entrada: p, id: `${id}/practica`, ruta: `${ruta}/${slugCap}/practica`, exercicis: exercicisDe(p.body) } : null,
							};
						})
						.sort((x, y) => x.numero - y.numero);
					comprovaNumeros(caps.map((c) => c.numero), `capítols de ${t.id}`, true);
					return {
						entrada: t,
						slug: slugTema,
						ruta,
						numero: t.data.numero,
						titol: t.data.titol,
						pdf: rutaPdf(slug, t.data.pdf),
						apunts: null,
						capitols: caps,
					};
				})
				.sort((x, y) => x.numero - y.numero);
			for (const t of temesAssig) t.apunts = apuntsDelTema(slug, t);
			comprovaNumeros(temesAssig.map((t) => t.numero), `temes de ${slug}`, true);
			const tots = temesAssig.flatMap((t) => t.capitols);
			return {
				entrada: a,
				sigla: a.data.sigla,
				slug,
				ruta: `/${slug}`,
				temes: temesAssig,
				nCapitols: tots.length,
				nRedactats: tots.filter((c) => c.entrada.data.estat !== 'en-preparacio').length,
			};
		})
		.sort((x, y) => x.entrada.data.ordre - y.entrada.data.ordre);
}

/**
 * Segons de més per a cada cosa que no és text corrent: un dibuix s'ha de mirar, una eina interactiva
 * s'ha de provar i un exercici s'ha de pensar abans de mirar la solució.
 */
const SEGONS_PER_PECA: [RegExp, number][] = [
	[/<(Dibuix[A-Z]\w*|Figura|FiguraDossier)\b/g, 8],
	[/<(Eina|ProvaEstructura)\b/g, 90],
	[/<Exercici\b/g, 60],
	[/\$\$[\s\S]*?\$\$/g, 8],
];
/** Paraules per minut: text tècnic, que es llegeix una mica més a poc a poc que el corrent */
const PARAULES_PER_MINUT = 200;
/** Cada línia d'un bloc de codi (moltes són claus o es repeteixen) */
const SEGONS_PER_LINIA_DE_CODI = 1.5;
/** Cada pas d'un pas a pas, a més de llegir-ne l'explicació: prémer ▶ i veure què ha canviat al dibuix */
const SEGONS_PER_PAS = 2;

const comptaParaules = (text: string) => text.split(/\s+/).filter((p) => /[\p{L}\p{N}]/u.test(p)).length;

/**
 * Minuts de lectura d'un capítol MDX: el text a 200 paraules per minut, més el codi (per línies), els
 * passos dels pas a pas i les peces que s'han de mirar o provar (SEGONS_PER_PECA). S'arrodoneix.
 */
export function minutsDeLectura(mdx: string | undefined): number {
	let segons = 0;
	let paraules = 0;
	// Els pas a pas, a part: cada pas compta el seu text i prou. El dibuix és el mateix d'un pas a l'altre i
	// el codi sol ser el del bloc de sobre: comptar-los a cada pas inflava molt el temps.
	const sensePassos = (mdx ?? '').replace(/<PasAPas\b[\s\S]*?<\/PasAPas>/g, (bloc) => {
		for (const [, dobles, cometes] of bloc.matchAll(/<Pas\s[^"{]*?(?:linia=(?:"[^"]*"|\{[^}]*\})\s*)?text=(?:"([^"]*)"|\{`([^`]*(?:\\`[^`]*)*)`\})/g)) {
			segons += SEGONS_PER_PAS;
			paraules += comptaParaules(dobles ?? cometes ?? '');
		}
		return ' ';
	});
	// Els blocs de codi, per línies; i fora del text
	const senseCodi = sensePassos.replace(/^(```|~~~)[^\n]*\n([\s\S]*?)^\1[^\n]*$/gm, (_, _tanca, cos: string) => {
		segons += cos.split('\n').filter((l) => l.trim()).length * SEGONS_PER_LINIA_DE_CODI;
		return ' ';
	});
	for (const [patro, s] of SEGONS_PER_PECA) segons += (senseCodi.match(patro)?.length ?? 0) * s;
	const text = senseCodi
		.replace(/^(import|export) .*$/gm, '') // imports de components
		.replace(/<[A-Z](?:"[^"]*"|\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}|[^>"{])*>/g, ' ') // components, amb els seus atributs
		.replace(/<[^>]+>/g, ' ') // etiquetes HTML
		.replace(/\$\$[\s\S]*?\$\$|\$[^$\n]*\$/g, ' x ') // una fórmula compta com una paraula
		.replace(/[#*_`>|-]/g, ' ');
	paraules += comptaParaules(text);
	segons += (paraules / PARAULES_PER_MINUT) * 60;
	return segons === 0 ? 0 : Math.max(1, Math.round(segons / 60));
}

/** Els números han d'anar seguits des de l'1 (o des del 0, si es permet): si no, el build peta. */
function comprovaNumeros(numeros: number[], on: string, desDeZero = false) {
	const inici = desDeZero && numeros[0] === 0 ? 0 : 1;
	numeros.forEach((n, i) => {
		if (n !== i + inici) throw new Error(`Numeració incorrecta als ${on}: s'esperava ${i + inici} i hi ha ${n}`);
	});
}

/** Un capítol en preparació no té pàgina: a les llistes surt amb l'etiqueta, sense enllaç */
export function enPreparacio(c: Capitol): boolean {
	return c.entrada.data.estat === 'en-preparacio';
}

/** Capítols en ordre de lectura, amb l'anterior i el següent (també d'un tema a l'altre). Se salta
 *  els que estan en preparació, que no tenen pàgina. */
export function veinsDe(assig: AssignaturaAmbTemes, cap: Capitol) {
	const tots = assig.temes.flatMap((t) => t.capitols.filter((c) => !enPreparacio(c)));
	const i = tots.findIndex((c) => c.id === cap.id);
	return { anterior: tots[i - 1] ?? null, seguent: tots[i + 1] ?? null };
}

/**
 * Número d'un capítol tal com es veu: «7.1». Si el capítol té pràctica, la teoria és «7.1 Teo» i la
 * pràctica «7.1 Pra»; els capítols sense pràctica es queden amb «7.1».
 */
export function numCapitol(t: Tema, c: Capitol, part: 'teo' | 'pra' = 'teo'): string {
	const n = `${t.numero}.${c.numero}`;
	if (part === 'pra') return `${n} Pra`;
	return c.practica ? `${n} Teo` : n;
}

/** Una pàgina en l'ordre de lectura: la teoria d'un capítol o la seva pràctica */
export interface PasLectura {
	/** L'id del capítol, o el de la pràctica (acabat en «/practica») */
	id: string;
	ruta: string;
	titol: string;
	/** «7.1», «7.1 Teo» o «7.1 Pra» */
	etiqueta: string;
}

/**
 * Anterior i següent en l'ordre de lectura: cada teoria seguida de la seva pràctica, si en té
 * (7.1 Teo → 7.1 Pra → 7.2 Teo…). Sense pràctiques, és el mateix que veinsDe (i també se salta
 * els capítols en preparació).
 */
export function veinsLectura(assig: AssignaturaAmbTemes, id: string): { anterior: PasLectura | null; seguent: PasLectura | null } {
	const tots: PasLectura[] = assig.temes.flatMap((t) =>
		t.capitols.flatMap((c) => [
			// La teoria en preparació no té pàgina: no és cap pas de la lectura
			...(enPreparacio(c) ? [] : [{ id: c.id, ruta: c.ruta, titol: c.titol, etiqueta: numCapitol(t, c) }]),
			...(c.practica ? [{ id: c.practica.id, ruta: c.practica.ruta, titol: c.titol, etiqueta: numCapitol(t, c, 'pra') }] : []),
		]),
	);
	const i = tots.findIndex((p) => p.id === id);
	return { anterior: tots[i - 1] ?? null, seguent: tots[i + 1] ?? null };
}

export async function persones(ids: { id: string }[]): Promise<Persona[]> {
	const resultat = await Promise.all(ids.map((r) => getEntry('persones', r.id)));
	return resultat.filter((p): p is Persona => p !== undefined);
}

export const nomQuadrimestre = (q: number) => `Q${q}`;

/** «1 tema», «5 temes» */
export const plural = (n: number, singular: string, pluralForma: string) => `${n} ${n === 1 ? singular : pluralForma}`;

export const ESTATS = {
	'en-preparacio': 'En preparació',
	esborrany: 'Esborrany',
	revisat: 'Revisat',
} as const;
