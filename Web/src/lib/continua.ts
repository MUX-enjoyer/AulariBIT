// «Continua on ho vas deixar»: el primer capítol sense llegir després de l'últim que has marcat.
// Viu a part perquè el fan servir /api/jo i /api/progres.

export interface OnContinuar {
	titol: string;
	ruta: string;
	/** On és: «PAR · 1.3 · Introducció» */
	on: string;
	/** Per a la franja de la portada: l'assignatura i el tema («PAR · Introducció») i el número («1.3») */
	tema?: string;
	num?: string;
}

export async function onContinuar(files: { capitol: string; llegitEl: number }[]): Promise<OnContinuar | null> {
	if (files.length === 0) return null;
	const darrer = files.reduce((a, b) => (b.llegitEl > a.llegitEl ? b : a));
	const llegits = new Set(files.map((f) => f.capitol));
	// Import dins de la funció: així continua.ts es pot provar sense arrossegar «astro:content»
	const { totesLesAssignatures } = await import('./contingut');
	const assig = (await totesLesAssignatures()).find((a) => darrer.capitol.startsWith(`${a.slug}/`));
	if (!assig) return null;
	const ordre = assig.temes.flatMap((t) => t.capitols.map((c) => ({ c, t })));
	const i = ordre.findIndex((x) => x.c.id === darrer.capitol);
	const seguent = [...ordre.slice(i + 1), ...ordre.slice(0, i)].find((x) => !llegits.has(x.c.id));
	if (!seguent) return null;
	return {
		titol: seguent.c.titol,
		ruta: seguent.c.ruta,
		on: `${assig.sigla} · ${seguent.t.numero}.${seguent.c.numero} · ${seguent.t.titol}`,
		tema: `${assig.sigla} · ${seguent.t.titol}`,
		num: `${seguent.t.numero}.${seguent.c.numero}`,
	};
}

/**
 * Quin botó toca per a una assignatura:
 * - `comenca`: no n'has llegit cap capítol («Comença-la»)
 * - `repren`: n'has llegit algun i en queden («Reprèn-ho»)
 * - `acabada`: els tens tots fets (cap botó, només una felicitació)
 * - `buida`: l'assignatura encara no té capítols (cap botó)
 */
export type QuinBoto = 'comenca' | 'repren' | 'acabada' | 'buida';

/** El mínim d'una assignatura que cal per trobar-hi el següent capítol (així es prova sense astro:content) */
export interface TemariMinim {
	sigla: string;
	temes: { numero: number; capitols: { id: string; titol: string; ruta: string; numero: number }[] }[];
}

export interface SeguentDeAssignatura {
	quin: QuinBoto;
	/** El primer capítol sense llegir del temari; `null` si no n'hi ha cap per llegir */
	capitol: OnContinuar | null;
	/** Quants capítols té l'assignatura i quants en tens llegits */
	total: number;
	fets: number;
}

/**
 * El primer capítol sense llegir d'una assignatura, en l'ordre del temari (no el següent de
 * l'últim que has marcat: si has saltat capítols, et torna al primer forat).
 *
 * Pura a propòsit: rep l'assignatura ja llegida i el conjunt de capítols llegits, i no va a
 * buscar res. Els capítols llegits es donen pel seu identificador («par/02-mesurar/03-amdahl»).
 */
export function seguentDe(assig: TemariMinim, llegits: ReadonlySet<string>): SeguentDeAssignatura {
	const ordre = assig.temes.flatMap((t) => t.capitols.map((c) => ({ c, t })));
	const fets = ordre.filter((x) => llegits.has(x.c.id)).length;
	const total = ordre.length;
	if (total === 0) return { quin: 'buida', capitol: null, total, fets };

	const seguent = ordre.find((x) => !llegits.has(x.c.id));
	if (!seguent) return { quin: 'acabada', capitol: null, total, fets };
	return {
		quin: fets === 0 ? 'comenca' : 'repren',
		capitol: {
			titol: seguent.c.titol,
			ruta: seguent.c.ruta,
			on: `${assig.sigla} · ${seguent.t.numero}.${seguent.c.numero}`,
		},
		total,
		fets,
	};
}
