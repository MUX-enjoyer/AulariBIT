// Text curt amb una mica de format (resums, currículum), convertit a HTML
// en compilar. Admet **negreta**, `codi` i fórmules $…$ (KaTeX).
import katex from 'katex';

const escapa = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Títols amb el nom «AulariBIT» i «BIT» destacat (vegeu .nom-marca a Base.astro).
    Només als títols: enmig del text queda estrany. */
export function textAmbMarca(text: string): string {
	return escapa(text).replace(/AulariBIT/g, '<span class="nom-marca">Aulari<span>BIT</span></span>');
}

/** Sigles que s'enllacen soles a la pàgina de l'assignatura (opció `sigles`). */
const SIGLES: Record<string, string> = { PAR: '/par', EDA: '/eda', PRO1: '/pro1', PRO2: '/pro2', IC: '/ic' };

export function textEnLinia(text: string, opcions: { sigles?: boolean } = {}): string {
	// Primer es treuen les fórmules i el codi, perquè no s'hi apliqui cap altre format
	const trossos: string[] = [];
	const guarda = (html: string) => `\u0000${trossos.push(html) - 1}\u0000`;

	let s = text
		.replace(/\$([^$]+)\$/g, (_, tex: string) =>
			guarda(katex.renderToString(tex, { throwOnError: false, errorColor: '#FF6C4A', output: 'htmlAndMathml' })),
		)
		.replace(/`([^`]+)`/g, (_, codi: string) => guarda(`<code>${escapa(codi)}</code>`));

	s = escapa(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

	if (opcions.sigles) {
		s = s.replace(/\b(PAR|EDA|PRO1|PRO2|IC)\b/g, (sigla) => `<a href="${SIGLES[sigla]}">${sigla}</a>`);
	}

	return s.replace(/\u0000(\d+)\u0000/g, (_, i: string) => trossos[Number(i)]);
}

/** Text pla, sense format (per a títols de pestanya i descripcions). */
export function textPla(text: string): string {
	return text
		.replace(/\$([^$]+)\$/g, '$1')
		.replace(/[`*]/g, '')
		.replace(/\\/g, '');
}
