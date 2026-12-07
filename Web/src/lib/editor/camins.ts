// Quins fitxers del repositori es poden tocar des de l'editor web, i on es veuen a la web.
// És la mateixa llista per a l'API (GitHub) i per al mode local (eines/editor-local.mjs).

/**
 * Capítols i temes de Material/, les pràctiques (practica/ dins del tema, amb el mateix nom que el seu
 * capítol) i les fitxes de les assignatures. Res més: ni codi, ni workflows, ni PDF.
 */
const EDITABLES = [
	/^Material\/[a-z0-9]+\/\d{2}-[a-z0-9-]+\/(tema\.yaml|(practica\/)?\d{2}-[a-z0-9-]+\.mdx)$/,
	/^Web\/src\/content\/assignatures\/[a-z0-9]+\.yaml$/,
];

export function camiEditable(cami: unknown): cami is string {
	return typeof cami === 'string' && cami.length <= 200 && EDITABLES.some((re) => re.test(cami));
}

export type TipusFitxer = 'capitol' | 'tema' | 'assignatura';

/** Les pràctiques són capítols (la mateixa capçalera i el mateix formulari), però a practica/ */
export const esPractica = (cami: string) => /^Material\/[^/]+\/[^/]+\/practica\//.test(cami);

export function tipusDe(cami: string): TipusFitxer {
	if (cami.endsWith('.mdx')) return 'capitol';
	return cami.startsWith('Material/') ? 'tema' : 'assignatura';
}

const treuNumero = (nom: string) => nom.replace(/^\d+-/, '');

/** On es veu el fitxer a la web: «Material/par/02-mesurar/03-amdahl.mdx» → «/par/mesurar/amdahl» */
export function rutaWeb(cami: string): string {
	const assig = cami.match(/^Web\/src\/content\/assignatures\/([a-z0-9]+)\.yaml$/);
	if (assig) return `/${assig[1]}`;
	const parts = cami.split('/');
	const [, sigla, tema, fitxer] = parts;
	if (fitxer === 'tema.yaml') return `/${sigla}/${treuNumero(tema)}`;
	const capitol = treuNumero(parts[parts.length - 1].replace(/\.mdx$/, ''));
	return `/${sigla}/${treuNumero(tema)}/${capitol}${esPractica(cami) ? '/practica' : ''}`;
}

/** Nom de fitxer a partir del títol: «Llei d'Amdahl i paral·lelisme» → «llei-d-amdahl-i-paral-lelisme» */
export function slugDe(titol: string): string {
	return titol
		.toLowerCase()
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 60)
		.replace(/-+$/, '');
}
