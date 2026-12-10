// Avisos en pop-up (vaga, manteniment, notícies…): quins toquen avui i què queda tapat.
// La llista és a avisos/llista.ts i l'aspecte, a avisos/plantilla.ts. Cada avís diu si es pot
// tancar (amb una creu) o no:
//   - Amb creu: surt per sobre de qualsevol pàgina (Base.astro) i, tancat, no torna en aquell navegador.
//   - Sense creu: aquells dies el Worker (src/worker.ts) respon l'avís en lloc de qualsevol pàgina o
//     API. El contingut no arriba al navegador, així que no es pot treure ni amb «Inspecciona».
// Aquest fitxer no importa res de Cloudflare ni d'Astro: es prova amb Vitest.

export interface ImatgeAvis {
	src: string;
	alt: string;
	amplada: number;
	alcada: number;
}

export interface AccioAvis {
	text: string;
	href: string;
	/** Camí SVG d'una icona petita (lib/icones.ts) */
	icona?: string;
	/** Un enllaç discret en lloc d'un botó («Ja en tens? Inicia sessió») */
	enllac?: boolean;
}

/** El que es veu en un pop-up: el comparteixen els avisos de dies i els de visita */
export interface ContingutAvis {
	/** Etiqueta petita de damunt del títol («Vaga general · 11N») */
	etiqueta?: string;
	/** Admet *això* per posar-ne un tros en corall («Aulari*BIT*») */
	titol: string;
	/** Segona línia del títol, en corall */
	destacat?: string;
	/** Paràgrafs. Admeten **negreta**. */
	paragrafs: string[];
	/** Frase destacada, més gran */
	lema?: string;
	/** Requadre fosc al final (una cita, una hora…). Admet **negreta**. */
	nota?: string;
	/** Peces petites amb una icona i quatre paraules, en graella (què hi guanyes, què hi pots fer…) */
	punts?: { icona: string; text: string }[];
	/** Botons per fer l'acció directament («Crea un compte»). El primer, el principal (corall); el segon, secundari (fons de targeta); amb «enllac», un enllaç discret. */
	accions?: AccioAvis[];
	/**
	 * Una icona gran al costat del text, en lloc d'imatges: camins SVG (viewBox 24×24) com els de
	 * lib/icones.ts. «ombra» és la part de darrere, més suau.
	 */
	icona?: { cami: string; ombra?: string };
	/**
	 * En lloc d'«icona», l'isotip d'AulariBIT gran (i llavors no surt el logo petit de dalt). Amb
	 * «perfil», rodó amb l'anella corall i la insígnia d'Instagram, com els comptes de /llegat.
	 */
	marca?: boolean | 'perfil';
	/** Una frase destacada sota el títol, en una targeta amb la icona al davant i una nota opcional a sota */
	frase?: { icona: string; text: string; nota?: string };
	/** Sense imatges, el quadre és més estret */
	imatges: ImatgeAvis[];
}

export interface Avis extends ContingutAvis {
	/** Identificador estable: serveix per recordar que l'has tancat */
	id: string;
	/** Dies en què surt, «AAAA-MM-DD» en hora de Barcelona (de 00:00 a 23:59) */
	dies: string[];
	/** Amb creu per tancar-lo. Sense, tapa tota la web aquells dies. */
	tancable: boolean;
	/**
	 * Només per als que tenen creu: si torna a sortir cada cop que s'obre la web (tancat, no torna
	 * mentre navegues, però sí en una visita nova). Si no, tancat un cop, no torna mai més.
	 */
	cadaVisita?: boolean;
}

/**
 * Un avís que no va per dies sinó per visites: surt un sol cop a cada navegador, a partir de la
 * visita número «desDeLaVisita» (una visita és cada cop que s'obre la web en una pestanya nova).
 * Sempre té creu. Ho fa anar Base.astro, amb el comptador al localStorage del navegador.
 */
export interface AvisVisita extends ContingutAvis {
	id: string;
	desDeLaVisita: number;
	/** No surt a qui ha entrat al seu compte */
	nomesSenseCompte?: boolean;
}

/**
 * L'avís de visita que toca ara: el primer de la llista que ja ha arribat a la seva visita, que
 * no has vist mai i que és per a tu. Només un per visita (això ho controla qui la crida).
 */
export function avisDeVisita(avisos: readonly AvisVisita[], visites: number, vistos: ReadonlySet<string>, ambCompte: boolean): AvisVisita | null {
	return avisos.find((a) => visites >= a.desDeLaVisita && !vistos.has(a.id) && !(a.nomesSenseCompte && ambCompte)) ?? null;
}

/** La data d'un moment a Barcelona, «AAAA-MM-DD» */
export function diaABarcelona(ara: Date = new Date()): string {
	// en-CA escriu les dates com «2026-11-11»
	return new Intl.DateTimeFormat('en-CA', {
		timeZone: 'Europe/Madrid',
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
	}).format(ara);
}

/** Els avisos que toquen avui */
export function avisosDelDia(avisos: readonly Avis[], ara: Date = new Date()): Avis[] {
	const avui = diaABarcelona(ara);
	return avisos.filter((a) => a.dies.includes(avui));
}

/**
 * L'avís que tapa la web ara, si n'hi ha: el primer sense creu dels d'avui. Amb «forcat» (un id)
 * es fa sortir aquell avís qualsevol dia, per provar-lo.
 */
export function avisQueTapa(avisos: readonly Avis[], ara: Date = new Date(), forcat?: string): Avis | null {
	if (forcat) return avisos.find((a) => a.id === forcat) ?? null;
	return avisosDelDia(avisos, ara).find((a) => !a.tancable) ?? null;
}

/**
 * El que es continua servint quan un avís tapa la web: el que fa servir la pàgina de l'avís (les
 * imatges i les lletres, que són a /_astro/, el logo i el favicon) i el robots.txt. Tota la
 * resta, pàgines i API, queda tapada.
 */
const LLIURES = [/^\/_astro\//, /^\/marca\//, /^\/favicon\.(svg|ico)$/, /^\/robots\.txt$/];
export function quedaTapada(cami: string): boolean {
	return !LLIURES.some((r) => r.test(cami));
}

/** Segons fins a la mitjanit de Barcelona (per a la capçalera Retry-After) */
export function finsMitjanit(ara: Date = new Date()): number {
	const dia = diaABarcelona(ara);
	// L'hora de Barcelona respecte d'UTC aquell dia (+1 a l'hivern, +2 a l'estiu)
	const desfasament = Number(
		new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', timeZoneName: 'shortOffset' })
			.formatToParts(ara)
			.find((p) => p.type === 'timeZoneName')
			?.value.replace('GMT', '') || '0',
	);
	const mitjanit = Date.parse(`${dia}T00:00:00Z`) + 24 * 3600 * 1000 - desfasament * 3600 * 1000;
	return Math.max(60, Math.round((mitjanit - ara.getTime()) / 1000));
}

/** Escapa el text i converteix **negreta** en <strong> i *això* en <em> (al títol, en corall) */
export function textAvis(text: string): string {
	return text
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
		.replace(/\*(.+?)\*/g, '<em>$1</em>');
}
