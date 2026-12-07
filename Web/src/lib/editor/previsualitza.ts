// Previsualització al moment del text d'un capítol, dins del navegador de l'editor.
// El text surt com a la web: el Markdown, les fórmules i els salts de línia (una línia nova és una
// línia nova, com fa eines/salts-de-linia.mjs). Les caixes (Nota, Compte, Exercici…) s'hi
// assemblen, i els dibuixos (Dibuix…, PasAPas, eines) surten com un requadre amb el nom.
// L'HTML que surt es neteja (fora <script>, on…= i javascript:), perquè també s'hi pot veure el
// text d'una altra persona (en revisar una proposta).
import { Marked } from 'marked';
import katex from 'katex';
import { CAIXES_PREVI as CAIXES } from './cataleg';
import { MECANIQUES } from '../exercicis/mecaniques';

/** Les peces de dins dels exercicis interactius: com es diuen a la previsualització */
function nomPeca(nom: string, attrs: Record<string, string>): string | null {
	if (nom === 'Opcio') return attrs.bona ? 'Opció bona ✓' : 'Opció';
	if (nom === 'Peca') return attrs.va ? `Peça · va a ${attrs.va}` : 'Peça';
	if (nom === 'Grup') return `Grup «${attrs.nom ?? ''}»`;
	if (nom === 'Explicacio') {
		const cas = attrs.si ?? attrs.valor ?? attrs.linia;
		return cas ? `Explicació (${cas})` : 'Explicació';
	}
	if (nom === 'Justificacio') return 'Justificació';
	return null;
}

const marked = new Marked({ gfm: true, breaks: true });

export const escapa = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Treu de l'HTML el que podria executar codi: etiquetes perilloses, on…= i enllaços javascript: */
export function netejaHtml(html: string): string {
	return html
		.replace(/<(script|iframe|object|embed|style|link|meta|base|form)\b[\s\S]*?(<\/\1\s*>|\/?>)/gi, '')
		.replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
		.replace(/\b(href|src|xlink:href|action|formaction)(\s*=\s*["']?\s*)javascript:/gi, '$1$2#');
}

/** Atributs de text d'una etiqueta JSX (els {…} no s'avaluen) */
function atributs(etiqueta: string): Record<string, string> {
	const r: Record<string, string> = {};
	for (const m of etiqueta.matchAll(/([A-Za-z]+)=(?:"([^"]*)"|'([^']*)')/g)) r[m[1]] = m[2] ?? m[3];
	return r;
}

/** Fórmules: $…$ i $$…$$ amb KaTeX, igual que en compilar */
function formula(tex: string, bloc: boolean): string {
	try {
		return katex.renderToString(tex, { displayMode: bloc, throwOnError: false, output: 'html' });
	} catch {
		return `<code>${escapa(tex)}</code>`;
	}
}

/** Text curt (resum): **negreta**, `codi` i $fórmula$ */
export function textCurt(text: string): string {
	const formules: string[] = [];
	const amb = text.replace(/\$([^$\n]+)\$/g, (_, tex) => `${formules.push(formula(tex, false)) - 1}`);
	return netejaHtml((marked.parseInline(amb) as string).replace(/(\d+)/g, (_, i) => formules[Number(i)]));
}

/** Troba el final d'una etiqueta JSX que comença a «inici» (tenint en compte {…} i cometes). */
function finalEtiqueta(text: string, inici: number): number {
	let claus = 0;
	let cometa = '';
	for (let i = inici + 1; i < text.length; i++) {
		const c = text[i];
		if (cometa) {
			if (c === cometa) cometa = '';
		} else if (c === '"' || c === "'" || (c === '`' && claus > 0)) cometa = c;
		else if (c === '{') claus++;
		else if (c === '}') claus--;
		else if (c === '>' && claus === 0) return i;
	}
	return text.length - 1;
}

function obertura(nom: string, attrs: Record<string, string>): string {
	const caixa = CAIXES[nom];
	const valorTitol = caixa ? attrs[caixa.atribut] : attrs.titol;
	const titol = valorTitol ? ` <strong>${textCurt(valorTitol)}</strong>` : '';
	if (caixa) return `<aside class="pv-caixa ${caixa.classe}"><p class="pv-cap"><span>${caixa.etiqueta}</span>${titol}</p>`;
	if (nom === 'Exercici') return `<section class="pv-exercici"><p class="pv-cap"><span>Exercici</span>${titol}</p>`;
	if (nom in MECANIQUES) {
		const codi = attrs.codi ? `<pre><code>${escapa(attrs.codi)}</code></pre>` : '';
		return `<section class="pv-exercici"><p class="pv-cap"><span>${MECANIQUES[nom as keyof typeof MECANIQUES]}</span>${titol}</p>${codi}`;
	}
	const peca = nomPeca(nom, attrs);
	if (peca) return `<div class="pv-component"><p class="pv-nom">${escapa(peca)}</p>`;
	if (nom === 'Solucio') return `<details class="pv-solucio" open><summary>Solució</summary>`;
	if (nom === 'Figura' || nom === 'FiguraDossier') return `<figure class="pv-figura">`;
	if (nom === 'Costat') return `<div class="pv-costat">`;
	return `<div class="pv-component"><p class="pv-nom">${escapa(nom)}${titol}</p>`;
}

function tancament(nom: string, attrs: Record<string, string>): string {
	const peu = attrs.peu ? `<figcaption>${textCurt(attrs.peu)}</figcaption>` : '';
	if (CAIXES[nom]) return '</aside>';
	if (nom === 'Exercici' || nom in MECANIQUES) return '</section>';
	if (nom === 'Solucio') return '</details>';
	if (nom === 'Figura' || nom === 'FiguraDossier') return `${peu}</figure>`;
	return '</div>';
}

/** Component sense fills (<DibuixArbre … />): un requadre amb el nom i el peu */
function solitari(nom: string, attrs: Record<string, string>): string {
	if (nom === 'Eina') return `<div class="pv-dibuix"><span>Eina interactiva: ${escapa(attrs.nom ?? '')}</span></div>`;
	const titol = attrs.titol ? ` · ${textCurt(attrs.titol)}` : '';
	const peu = attrs.peu ? `<p class="pv-peu">${textCurt(attrs.peu)}</p>` : '';
	return `<div class="pv-dibuix"><span>${escapa(nom)}${titol}</span><small>El dibuix es veu un cop publicat</small>${peu}</div>`;
}

/** Converteix el cos MDX en HTML per a la previsualització. */
export function previsualitza(mdx: string): string {
	// 1. Fora els import/export, i fora els tabuladors del principi de línia (fora dels blocs de
	//    codi): a dins dels components s'hi sagna amb tabuladors, i el Markdown els llegiria com a codi
	const linies: string[] = [];
	let dinsCodi = false;
	for (const linia of mdx.replace(/\r\n/g, '\n').split('\n')) {
		if (/^\s*(```|~~~)/.test(linia)) {
			dinsCodi = !dinsCodi;
			linies.push(linia.replace(/^\t+/, ''));
		} else if (dinsCodi) linies.push(linia);
		else if (!/^(import|export)\s/.test(linia)) linies.push(linia.replace(/^\t+/, ''));
	}

	// 2. Separa els blocs de codi (no s'hi toca res) de la resta
	const trossos = linies.join('\n').split(/(^(?:```|~~~)[^\n]*\n[\s\S]*?\n(?:```|~~~)[ \t]*$)/m);
	const guardats: string[] = [];
	const guarda = (html: string) => `${guardats.push(html) - 1}`;

	const resultat = trossos.map((tros, i) => {
		if (i % 2 === 1) return tros;
		// Fórmules de bloc i en línia
		let t = tros.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => `\n\n${guarda(formula(tex.trim(), true))}\n\n`);
		t = t.replace(/(^|[^\\$])\$([^$\n]+?)\$/g, (_, abans, tex) => abans + guarda(formula(tex, false)));
		// Components (majúscula inicial): les caixes es pinten; la resta, com un requadre
		let sortida = '';
		let pos = 0;
		const pila: { nom: string; attrs: Record<string, string> }[] = [];
		const re = /<(\/?)([A-Z][A-Za-z0-9]*)/g;
		let m: RegExpExecArray | null;
		while ((m = re.exec(t))) {
			const fi = finalEtiqueta(t, m.index);
			const etiqueta = t.slice(m.index, fi + 1);
			const nom = m[2];
			let html: string;
			if (m[1]) {
				const obert = pila.pop();
				html = tancament(nom, obert?.attrs ?? {});
			} else if (etiqueta.endsWith('/>')) {
				html = solitari(nom, atributs(etiqueta));
			} else {
				const attrs = atributs(etiqueta);
				if (/\sbona[\s/>]/.test(etiqueta)) attrs.bona = 'si';
				// El codi dels exercicis va entre `…`: es mostra tal qual
				const codi = /\bcodi=\{`([\s\S]*?)`\}/.exec(etiqueta);
				if (codi && nom in MECANIQUES) attrs.codi = codi[1];
				pila.push({ nom, attrs });
				html = obertura(nom, attrs);
			}
			// Si l'etiqueta va sola a la línia, és un bloc: línies en blanc perquè el Markdown de dins es llegeixi
			const iniciLinia = t.lastIndexOf('\n', m.index - 1) + 1;
			const sola = /^\s*$/.test(t.slice(iniciLinia, m.index));
			sortida += t.slice(pos, m.index) + (sola ? `\n\n${guarda(html)}\n\n` : guarda(html));
			pos = fi + 1;
			re.lastIndex = pos;
		}
		return sortida + t.slice(pos);
	});

	const html = marked.parse(resultat.join('')) as string;
	// Els guardats poden contenir-ne d'altres (un peu amb fórmules): es restauren fins que no en queden
	let final = html.replace(/<p>\s*(\d+)\s*<\/p>/g, '$1');
	for (let volta = 0; volta < 3 && final.includes(''); volta++) {
		final = final.replace(/(\d+)/g, (_, n) => guardats[Number(n)]);
	}
	return netejaHtml(final);
}
