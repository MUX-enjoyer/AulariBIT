// Dades estructurades (schema.org, JSON-LD) per als cercadors i les IA: diuen què és cada pàgina
// (un curs, uns apunts, de qui són, que són gratuïts i en català) sense haver-ho d'endevinar del text.
// No afegeixen res que es vegi: només hi va el que la pàgina ja diu.
import type { AssignaturaAmbTemes, Capitol, Persona, Tema } from './contingut';

const WEB = 'https://aularibit.cat';
const url = (ruta: string) => new URL(ruta, WEB).href;

export type DadesEstructurades = Record<string, unknown>;

/** La web (la portada): el nom, l'idioma i qui la fa. */
export function dadesWeb(lema: string): DadesEstructurades[] {
	return [
		{
			'@context': 'https://schema.org',
			'@type': 'WebSite',
			'@id': `${WEB}/#web`,
			name: 'AulariBIT',
			alternateName: 'AulariBIT.cat',
			url: `${WEB}/`,
			description: lema,
			inLanguage: 'ca',
			publisher: { '@id': `${WEB}/#organitzacio` },
		},
		{
			'@context': 'https://schema.org',
			'@type': 'EducationalOrganization',
			'@id': `${WEB}/#organitzacio`,
			name: 'AulariBIT',
			url: `${WEB}/`,
			logo: url('/icones/icona-512.png'),
		},
	];
}

const persona = (p: Persona) => ({ '@type': 'Person', name: p.data.nom, url: url(`/${p.data.pagina}`) });

const molles = (elements: { nom: string; ruta: string }[]): DadesEstructurades => ({
	'@context': 'https://schema.org',
	'@type': 'BreadcrumbList',
	itemListElement: elements.map((e, i) => ({ '@type': 'ListItem', position: i + 1, name: e.nom, item: url(e.ruta) })),
});

const curs = (a: AssignaturaAmbTemes) => ({
	'@type': 'Course',
	'@id': `${url(a.ruta)}#curs`,
	name: `${a.entrada.data.nom} (${a.sigla})`,
	url: url(a.ruta),
});

/** La pàgina d'una assignatura: un curs gratuït en català, amb els temes. */
export function dadesAssignatura(a: AssignaturaAmbTemes, autors: Persona[]): DadesEstructurades[] {
	const d = a.entrada.data;
	return [
		{
			'@context': 'https://schema.org',
			...curs(a),
			description: d.descripcio,
			courseCode: a.sigla,
			inLanguage: 'ca',
			isAccessibleForFree: true,
			educationalLevel: 'Universitari',
			provider: { '@id': `${WEB}/#organitzacio`, '@type': 'EducationalOrganization', name: 'AulariBIT', url: `${WEB}/` },
			...(autors.length > 0 && { author: autors.map(persona) }),
			hasPart: a.temes.map((t) => ({ '@type': 'LearningResource', name: `${t.numero}. ${t.titol}`, url: url(t.ruta) })),
		},
		molles([{ nom: 'AulariBIT', ruta: '/' }, { nom: a.sigla, ruta: a.ruta }]),
	];
}

/** Un capítol (o la seva pràctica): apunts gratuïts, part del curs de l'assignatura. */
export function dadesCapitol(
	a: AssignaturaAmbTemes,
	t: Tema,
	c: Capitol,
	opcions: { titol: string; resum: string; autors: Persona[]; ruta: string; practica?: boolean },
): DadesEstructurades[] {
	return [
		{
			'@context': 'https://schema.org',
			'@type': ['LearningResource', 'Article'],
			headline: opcions.titol,
			name: opcions.titol,
			description: opcions.resum,
			url: url(opcions.ruta),
			inLanguage: 'ca',
			isAccessibleForFree: true,
			educationalLevel: 'Universitari',
			learningResourceType: opcions.practica ? 'Exercicis' : 'Apunts',
			...(c.minuts > 0 && !opcions.practica && { timeRequired: `PT${c.minuts}M` }),
			...(opcions.autors.length > 0 && { author: opcions.autors.map(persona) }),
			publisher: { '@id': `${WEB}/#organitzacio` },
			isPartOf: curs(a),
			...(c.miniatura && { image: url(c.miniatura.clar) }),
		},
		molles([
			{ nom: 'AulariBIT', ruta: '/' },
			{ nom: a.sigla, ruta: a.ruta },
			{ nom: `${t.numero}. ${t.titol}`, ruta: t.ruta },
			{ nom: `${t.numero}.${c.numero} ${c.titol}`, ruta: c.ruta },
			...(opcions.practica ? [{ nom: 'Pràctica', ruta: opcions.ruta }] : []),
		]),
	];
}
