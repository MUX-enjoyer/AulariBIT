// Esquemes dels fitxers que es poden editar des de la web: capítols, temes i fitxes
// d'assignatura. Els fa servir el build (src/content.config.ts) i també l'editor web, que
// comprova el fitxer abans de publicar-lo (src/lib/editor/validacio.ts). Així no pot passar
// que l'editor accepti una cosa que després fa petar el build.
//
// Els autors són una referència a la col·lecció «persones»: el build hi passa reference('persones')
// i l'editor, la llista de persones que hi ha (z.enum).
import { z } from 'astro/zod';
import { INTERACTIUS } from './interactius';
import { idYoutube } from './video';

type Autor = z.ZodType<unknown>;

const pdf = z.strictObject({
	titol: z.string(),
	/** Nom del fitxer dins de public/apunts/<sigla>/ */
	fitxer: z.string().regex(/^[a-z0-9-]+\.pdf$/, 'Nom de fitxer en minúscules, sense espais, acabat en .pdf'),
	descripcio: z.string().optional(),
	pagines: z.number().int().positive().optional(),
});

/** Enllaç d'interès d'una assignatura: repositoris, apunts o webs d'altres bandes */
const enllacInteres = z.strictObject({
	titol: z.string(),
	href: z.url({ protocol: /^https$/ }),
	descripcio: z.string().optional(),
	/** Qui l'ha fet; cada enllaç pot tenir el seu */
	autor: z.string().optional(),
});

export function esquemaAssignatura<A extends Autor>(autor: A) {
	return z.strictObject({
		sigla: z.string().regex(/^[A-Z0-9]+$/),
		nom: z.string(),
		quadrimestre: z.number().int().min(1).max(8),
		ordre: z.number().int(),
		descripcio: z.string(),
		destacada: z.boolean().default(false),
		/** Nota sobre les fonts del material (p. ex. «Basat en les diapositives de la FIB») */
		nota: z.string().optional(),
		guiaDocent: z.url().optional(),
		pdfs: z.array(pdf).default([]),
		enllacos: z.array(enllacInteres).default([]),
		autors: z.array(autor).min(1),
	});
}

export const esquemaTema = z.strictObject({
	/** Comença per 1, o per 0 si l'assignatura té un tema 0 de repàs */
	numero: z.number().int().nonnegative(),
	titol: z.string(),
	resum: z.string(),
	/** PDF amb tota la teoria (dins de public/apunts/<sigla>/), on apunta el «paginaPdf» dels capítols */
	pdf: z
		.string()
		.regex(/^[a-z0-9-]+\.pdf$/)
		.optional(),
	/** Pàgines del PDF d'aquest tema sol (<sigla>-tema-N.pdf). Les escriu eines/compila-apunts.py */
	pagines: z.number().int().positive().optional(),
});

/** Límits dels camps del capítol: els fa servir l'esquema i l'editor (comptadors i avisos) */
export const LIMITS_CAPITOL = { resumMinim: 40 } as const;

export function esquemaCapitol<A extends Autor>(autor: A) {
	return z.strictObject({
		titol: z.string().min(1, 'Falta el títol'),
		/** Comença per 1, o per 0 si el tema té un capítol 0 de presentació */
		numero: z.number().int().nonnegative(),
		resum: z.string().min(LIMITS_CAPITOL.resumMinim, 'El resum ha de tenir 1 o 2 frases'),
		estat: z.enum(['en-preparacio', 'esborrany', 'revisat']),
		/** Vídeo de YouTube del capítol (l'enllaç de compartir o el de la barra d'adreces). Surt sota el resum. */
		video: z
			.string()
			.refine((v) => idYoutube(v) !== null, 'Ha de ser un enllaç https de YouTube')
			.optional(),
		autors: z.array(autor).min(1),
		/**
		 * Àlies de qui hi ha contribuït des del web amb una proposta acceptada. No són els autors:
		 * aquí hi va qui ha corregit o millorat alguna cosa. Els afegeix /admin en acceptar la proposta.
		 */
		collaboradors: z.array(z.string()).default([]),
		/** Pàgina del PDF de tota la teoria on hi ha aquest capítol (opcional) */
		paginaPdf: z.number().int().positive().optional(),
		/** Eines interactives que surten al capítol (components/interactius) */
		interactius: z.array(z.enum(INTERACTIUS)).default([]),
	});
}
