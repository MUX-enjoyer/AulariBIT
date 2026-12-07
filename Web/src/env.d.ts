declare global {
	interface Window {
		/**
		 * Posa la pàgina amb una aparença (definida a Base.astro, abans de pintar). Qualsevol valor
		 * que no sigui una aparença coneguda vol dir «automàtic». Per desar-la, lib/aparenca.ts.
		 */
		aplicaAparenca: (aparenca: string | null) => void;
	}
}

export {};

declare global {
	/** Rutes dels PDF que hi ha a public/apunts (les calcula astro.config.mjs en compilar). */
	const __PDFS_DISPONIBLES__: string[];
	/** Rutes de les miniatures dels capítols que hi ha a public/miniatures (les fa eines/miniatures.mjs). */
	const __MINIATURES__: string[];
	/** Moment de la compilació, en base 36 (el defineix astro.config.mjs) */
	const __VERSIO_BUILD__: string;
	/** Camí de la carpeta Material/ a l'ordinador, per al botó «Edita»; buit fora d'astro dev */
	const __ARREL_APUNTS__: string;
}

declare global {
	namespace Cloudflare {
		interface Env {
			/** Clau de l'API de Brevo (secret: npx wrangler secret put BREVO_API_KEY). Sense clau, no s'envien correus. */
			BREVO_API_KEY?: string;
			/**
			 * Token de GitHub de l'editor (secret: npx wrangler secret put GITHUB_EDITOR_TOKEN). Fine-grained,
			 * només per a aquest repositori, amb «Contents: Read and write» i «Actions: Read».
			 */
			GITHUB_EDITOR_TOKEN?: string;
		}
	}
}
