// Capçalera (YAML) dels capítols per a l'editor: la llegeix en camps de formulari i la torna a
// escriure tocant només els camps que han canviat. Els comentaris, l'ordre i les cometes dels
// camps que no toques es queden igual, perquè el diff del commit sigui només el canvi.
import { parseDocument, Pair, Scalar, YAMLMap, YAMLSeq, type Document } from 'yaml';

export const ESTATS = ['en-preparacio', 'esborrany', 'revisat'] as const;

export interface CampsCapitol {
	titol: string;
	numero: number;
	resum: string;
	estat: (typeof ESTATS)[number];
	video: string;
	paginaPdf: number | null;
	interactius: string[];
	autors: string[];
	/** Àlies de qui hi ha col·laborat amb una proposta acceptada (els posa /admin, no l'editor) */
	collaboradors: string[];
}

export interface Capitol {
	doc: Document;
	camps: CampsCapitol;
	cos: string;
}

const SEPARA = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;

export function llegeixCapitol(text: string): Capitol {
	const m = text.match(SEPARA);
	if (!m) throw new Error('El capítol no comença amb la capçalera entre «---».');
	const doc = parseDocument(m[1]);
	if (doc.errors.length) throw new Error(`La capçalera té un error: ${doc.errors[0].message}`);
	const js = (doc.toJS() ?? {}) as Record<string, unknown>;
	const llista = (v: unknown) => (Array.isArray(v) ? v.map(String) : []);
	return {
		doc,
		cos: text.slice(m[0].length).replace(/^\r?\n/, ''),
		camps: {
			titol: String(js.titol ?? ''),
			numero: Number(js.numero ?? 0),
			resum: String(js.resum ?? ''),
			estat: (ESTATS as readonly string[]).includes(String(js.estat)) ? (js.estat as CampsCapitol['estat']) : 'en-preparacio',
			video: typeof js.video === 'string' ? js.video : '',
			paginaPdf: typeof js.paginaPdf === 'number' ? js.paginaPdf : null,
			interactius: llista(js.interactius),
			autors: llista(js.autors),
			collaboradors: llista(js.collaboradors),
		},
	};
}

const cometes = (valor: string) => Object.assign(new Scalar(valor), { type: Scalar.QUOTE_DOUBLE });

/** Llista de cadenes; amb cometes o sense (els noms, com els autors, van sense). */
function seq(valors: string[], ambCometes: boolean) {
	const s = new YAMLSeq();
	for (const v of valors) s.items.push(ambCometes ? cometes(v) : new Scalar(v));
	return s;
}

/** Posa un valor; si el camp no hi era, el posa just després de «despres» (o al final). */
function posa(mapa: YAMLMap, clau: string, node: unknown, despres?: string) {
	const actual = mapa.items.find((p) => (p.key as Scalar)?.value === clau);
	if (actual) {
		actual.value = node;
		return;
	}
	const i = despres ? mapa.items.findIndex((p) => (p.key as Scalar)?.value === despres) : -1;
	const parell = new Pair(new Scalar(clau), node);
	if (i >= 0) mapa.items.splice(i + 1, 0, parell);
	else mapa.items.push(parell);
}

function treu(mapa: YAMLMap, clau: string) {
	const i = mapa.items.findIndex((p) => (p.key as Scalar)?.value === clau);
	if (i >= 0) mapa.items.splice(i, 1);
}

const iguals = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Torna a escriure el fitxer sencer amb els camps nous. Només toca els camps que han canviat. */
export function escriuCapitol(original: Capitol, camps: CampsCapitol, cos: string): string {
	const doc = original.doc.clone();
	const mapa = doc.contents as YAMLMap;
	const abans = original.camps;
	const strings = ['titol', 'resum'] as const;
	for (const clau of strings) if (camps[clau] !== abans[clau]) posa(mapa, clau, cometes(camps[clau]));
	if (camps.numero !== abans.numero) posa(mapa, 'numero', new Scalar(camps.numero), 'titol');
	// Els conceptes clau ja no existeixen: si un fitxer antic encara els porta, es treuen
	treu(mapa, 'conceptes');
	if (camps.estat !== abans.estat) posa(mapa, 'estat', new Scalar(camps.estat), 'resum');
	if (camps.video !== abans.video) {
		if (camps.video) posa(mapa, 'video', cometes(camps.video), 'estat');
		else treu(mapa, 'video');
	}
	if (camps.paginaPdf !== abans.paginaPdf) {
		if (camps.paginaPdf) posa(mapa, 'paginaPdf', new Scalar(camps.paginaPdf));
		else treu(mapa, 'paginaPdf');
	}
	if (!iguals(camps.interactius, abans.interactius)) {
		if (camps.interactius.length) posa(mapa, 'interactius', seq(camps.interactius, false), 'estat');
		else treu(mapa, 'interactius');
	}
	if (!iguals(camps.autors, abans.autors)) posa(mapa, 'autors', seq(camps.autors, false));
	if (!iguals(camps.collaboradors, abans.collaboradors)) {
		if (camps.collaboradors.length) posa(mapa, 'collaboradors', seq(camps.collaboradors, false), 'autors');
		else treu(mapa, 'collaboradors');
	}
	const yaml = doc.toString({ lineWidth: 0 }).replace(/\n+$/, '');
	const text = cos.replace(/^\n+/, '');
	return text.trim() ? `---\n${yaml}\n---\n\n${text}` : `---\n${yaml}\n---\n`;
}

/**
 * Capítol nou: la capçalera amb el títol, el número i els autors, i la resta per omplir. No es pot
 * publicar així (el resum és buit): l'editor ho diu i no deixa publicar-lo fins
 * que estiguin bé. Mentrestant, és un esborrany del navegador.
 */
export function capitolNou(titol: string, numero: number, autors: string[]): string {
	const q = JSON.stringify;
	return [
		'---',
		`titol: ${q(titol)}`,
		`numero: ${numero}`,
		'resum: ""',
		'estat: en-preparacio',
		'autors:',
		...autors.map((a) => `  - ${a}`),
		'---',
		'',
		'## Primer apartat',
		'',
		'',
	].join('\n');
}

// ---- Fitxa del tema (tema.yaml) ----------------------------------------------------
// El formulari només toca títol, número i resum. El PDF i les pàgines els escriu
// eines/compila-apunts.py i es queden com estan.

export interface CampsTema {
	titol: string;
	numero: number;
	resum: string;
}

export interface Tema {
	doc: Document;
	camps: CampsTema;
}

export function llegeixTema(text: string): Tema {
	const doc = parseDocument(text);
	if (doc.errors.length) throw new Error(`La fitxa del tema té un error: ${doc.errors[0].message}`);
	const js = (doc.toJS() ?? {}) as Record<string, unknown>;
	return { doc, camps: { titol: String(js.titol ?? ''), numero: Number(js.numero ?? 0), resum: String(js.resum ?? '') } };
}

export function escriuTema(original: Tema, camps: CampsTema): string {
	const doc = original.doc.clone();
	const mapa = doc.contents as YAMLMap;
	const abans = original.camps;
	if (camps.numero !== abans.numero) posa(mapa, 'numero', new Scalar(camps.numero));
	if (camps.titol !== abans.titol) posa(mapa, 'titol', cometes(camps.titol), 'numero');
	if (camps.resum !== abans.resum) posa(mapa, 'resum', cometes(camps.resum), 'titol');
	return doc.toString({ lineWidth: 0 });
}
