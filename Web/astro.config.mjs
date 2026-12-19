// @ts-check
import { defineConfig } from 'astro/config';
import { readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import cloudflare from '@astrojs/cloudflare';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { katexPlugin } from './eines/katex.mjs';
import { saltsDeLiniaPlugin } from './eines/salts-de-linia.mjs';
import { sincronitzaApunts } from './eines/sincronitza-apunts.mjs';
import { editorLocal } from './eines/editor-local.mjs';

sincronitzaApunts();

// Llista dels fitxers d'un tipus que hi ha de debò a public/. Les pàgines només enllacen
// els que hi són: així un PDF que encara no s'ha penjat no deixa cap enllaç trencat.
/** @returns {string[]} */
function llistaFitxers(dir = 'public/apunts', extensio = '.pdf') {
	if (!existsSync(dir)) return [];
	return readdirSync(dir).flatMap((nom) => {
		const cami = join(dir, nom);
		if (statSync(cami).isDirectory()) return llistaFitxers(cami, extensio);
		return nom.toLowerCase().endsWith(extensio) ? ['/' + relative('public', cami).replaceAll('\\', '/')] : [];
	});
}

// https://astro.build/config
export default defineConfig({
	site: 'https://aularibit.cat',
	adapter: cloudflare(),
	integrations: [
		mdx(),
		// Mapa del web per als cercadors (només les pàgines estàtiques que tenen sentit)
		sitemap({ filter: (pagina) => !/\/(404|compte|compte-esborrat|sense-connexio|estat|entra|login|editor|ajuda|admin|benvinguda|pas-a-pas-previa|roger_bitlloch|roger-bitlloch)(\/.*)?$/.test(pagina) }),
	],
	trailingSlash: 'never',
	// par.html en lloc de par/index.html: així Cloudflare serveix /par directament,
	// sense redirigir a /par/ (els enllaços de la web no porten barra al final)
	build: { format: 'file' },
	devToolbar: { enabled: false },
	redirects: {
		'/roger_bitlloch': '/RogeR_Bitlloch',
		'/roger-bitlloch': '/RogeR_Bitlloch',
		// «Ajuda» va ser una pàgina; ara és la pestanya Col·labora de la portada
		'/ajuda': '/#col-labora',
		// Col·labora i Contacte van ser una sola pàgina, Escriu-nos, que ara és el Fòrum
		'/escriu-nos': '/forum',
		'/escriu-nos/[id]': '/forum/[id]',
		'/col-labora': '/forum',
		'/col-labora/[id]': '/forum/[id]',
		'/contacte': '/forum',
		// El tema 0 de PRO2 es deia «Repàs de PRO1»
		'/pro2/repas-de-pro1': '/pro2/introduccio',
		'/pro2/repas-de-pro1/compilar-i-executar': '/pro2/introduccio/compilar-i-executar',
		'/pro2/repas-de-pro1/estructura-d-un-programa': '/pro2/introduccio/estructura-d-un-programa',
		'/pro2/repas-de-pro1/entrada-i-sortida': '/pro2/introduccio/estructura-d-un-programa',
		// L'entrada i sortida es va fusionar amb l'estructura d'un programa
		'/pro2/introduccio/entrada-i-sortida': '/pro2/introduccio/estructura-d-un-programa',
		// El tema 7 de PRO2 es va partir en capítols més curts
		'/pro2/implementacio-d-estructures-amb-punters/memoria-dinamica-i-punters': '/pro2/implementacio-d-estructures-amb-punters/punters',
		'/pro2/implementacio-d-estructures-amb-punters/piles-i-cues-enllacades': '/pro2/implementacio-d-estructures-amb-punters/piles-enllacades',
		'/pro2/repas-de-pro1/consolidacio': '/pro2/introduccio/consolidacio',
		// PRO2 tema 7: els iteradors de llista van passar a la llista amb punt d'interès (afegir i eliminar)
		'/pro2/implementacio-d-estructures-amb-punters/iteradors-de-llista': '/pro2/implementacio-d-estructures-amb-punters/llistes-doblement-enllacades',
		'/pro2/implementacio-d-estructures-amb-punters/iteradors-de-llista/practica': '/pro2/implementacio-d-estructures-amb-punters/llistes-doblement-enllacades/practica',
		// PRO2 tema 7: «Afegir i eliminar» es va ajuntar amb les llistes, i les operacions que accedeixen a la representació són ara les operacions avançades
		'/pro2/implementacio-d-estructures-amb-punters/afegir-i-eliminar': '/pro2/implementacio-d-estructures-amb-punters/llistes-doblement-enllacades',
		'/pro2/implementacio-d-estructures-amb-punters/afegir-i-eliminar/practica': '/pro2/implementacio-d-estructures-amb-punters/llistes-doblement-enllacades/practica',
		'/pro2/implementacio-d-estructures-amb-punters/operacions-que-accedeixen-a-la-representacio': '/pro2/implementacio-d-estructures-amb-punters/operacions-avancades',
		'/pro2/implementacio-d-estructures-amb-punters/operacions-que-accedeixen-a-la-representacio/practica': '/pro2/implementacio-d-estructures-amb-punters/operacions-avancades/practica',
		// Dos capítols del tema 3 de PAR es van partir en dos
		'/par/descomposicio-de-tasques/directives-i-barreres': '/par/descomposicio-de-tasques/directives-per-crear-tasques',
		'/par/descomposicio-de-tasques/descomposicio-iterativa-de-bucles': '/par/descomposicio-de-tasques/bucles-amb-tasques-implicites',
	},
	markdown: {
		processor: satteri({ features: { math: true }, mdastPlugins: [katexPlugin, saltsDeLiniaPlugin] }),
		shikiConfig: {
			// C, C++ i la resta de llenguatges es carreguen sols. Dos temes: el CSS de Base.astro tria el del mode actiu (data-mode)
			themes: { clar: 'github-light', fosc: 'github-dark' },
			defaultColor: false,
		},
	},
	vite: {
		// En local, l'editor web (/editor) desa als fitxers de l'ordinador si no hi ha token de GitHub
		plugins: [editorLocal()],
		// En local, el botó «Edita» llegeix els capítols de Material/ (fora de Web/) per trobar-ne els apartats
		server: { fs: { allow: ['.', '../Material'] } },
		build: {
			rollupOptions: {
				// Avís intern d'Astro + MDX amb Rolldown («use astro:head-inject»): no afecta el resultat
				onwarn(avis, avisa) {
					if (avis.code === 'MODULE_LEVEL_DIRECTIVE' && avis.message.includes('astro:head-inject')) return;
					avisa(avis);
				},
			},
		},
		define: {
			__PDFS_DISPONIBLES__: JSON.stringify(llistaFitxers('public/apunts', '.pdf')),
			// Miniatures dels capítols (eines/miniatures.mjs)
			__MINIATURES__: JSON.stringify(llistaFitxers('public/miniatures', '.webp')),
			// Versió de la publicació (per al service worker): el moment de compilar
			__VERSIO_BUILD__: JSON.stringify(Date.now().toString(36)),
			// Carpeta Material/ de l'ordinador, per al botó «Edita» (només amb astro dev)
			__ARREL_APUNTS__: JSON.stringify(process.argv.includes('dev') ? resolve('../Material').replaceAll(sep, '/') : ''),
		},
	},
});
