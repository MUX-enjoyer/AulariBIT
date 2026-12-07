// Model de contingut: Assignatura → Tema → Capítol, amb autors.
// Els esquemes són estrictes: si a un fitxer li falta un camp o en porta un de més,
// el build peta i diu quin fitxer és. Els dels fitxers que es poden editar des de la web són a
// src/lib/esquemes.ts, perquè l'editor els comprovi igual abans de publicar.
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { esquemaAssignatura, esquemaCapitol, esquemaTema } from './lib/esquemes';

/** Treu l'extensió: «par/01-introduccio/tema.yaml» → «par/01-introduccio/tema» */
const senseExtensio = ({ entry }: { entry: string }) => entry.replace(/\.[^.]+$/, '');

const enllac = z.strictObject({
	text: z.string(),
	href: z.string(),
});

const assignatures = defineCollection({
	loader: glob({ pattern: '*.yaml', base: './src/content/assignatures' }),
	schema: esquemaAssignatura(reference('persones')),
});

const seccioPersona = z.strictObject({
	titol: z.string(),
	/** Foto de la secció, dins de public/ (p. ex. /persones/roger-bitlloch/estudis.jpg) */
	foto: z.string().optional(),
	textAlternatiu: z.string().optional(),
	/** Il·lustració que es veu mentre no hi ha foto */
	illustracio: z.enum(['estudis', 'feina', 'lleure', 'projectes']),
	blocs: z.array(
		z.strictObject({
			titol: z.string().optional(),
			/** Text amb **negreta**; les sigles d'assignatura (PAR, EDA…) s'enllacen soles */
			elements: z.array(z.string()).min(1),
		}),
	),
});

const persones = defineCollection({
	loader: glob({ pattern: '*.yaml', base: './src/content/persones' }),
	schema: z.strictObject({
		nom: z.string(),
		/** Nom sense el segon cognom, per als llocs on el sencer fa nosa («RogeR Bitlloch») */
		nomCurt: z.string().optional(),
		/** Ruta de la pàgina, sense la barra: «RogeR_Bitlloch» */
		pagina: z.string(),
		inicials: z.string().max(3),
		foto: z.string().optional(),
		textAlternatiu: z.string().optional(),
		resum: z.string(),
		presentacio: z.array(z.string()).min(1),
		enllacos: z.array(enllac).default([]),
		seccions: z.array(seccioPersona).default([]),
	}),
});

const temes = defineCollection({
	loader: glob({ pattern: '*/*/tema.yaml', base: '../Material', generateId: senseExtensio }),
	schema: esquemaTema,
});

const capitols = defineCollection({
	loader: glob({ pattern: '*/*/*.mdx', base: '../Material', generateId: senseExtensio }),
	schema: esquemaCapitol(reference('persones')),
});

// La pràctica d'un capítol: un fitxer amb el mateix nom dins de la carpeta practica/ del tema
// («pro2/07-…/practica/01-punters.mdx» és la del capítol 01). Té la mateixa
// capçalera que un capítol (així l'editor web la tracta igual) i al text hi ha els exercicis.
const practiques = defineCollection({
	loader: glob({ pattern: '*/*/practica/*.mdx', base: '../Material', generateId: senseExtensio }),
	schema: esquemaCapitol(reference('persones')),
});

export const collections = { assignatures, persones, temes, capitols, practiques };
