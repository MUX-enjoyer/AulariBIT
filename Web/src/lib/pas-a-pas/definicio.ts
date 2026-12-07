// La definició de TOTS els pas a pas: el <PasAPas> dels apunts, els «Prova-ho» i els interactius.
// Tot el que es veu igual a tot arreu surt d'aquí: textos, botons, tecles, mides, colors i temps.
// Canvia-ho aquí i canvia a tot arreu. Els components no hi posen cap número propi:
//   - el marc (src/components/pas-a-pas/MarcPasAPas.astro) escriu els botons des de BOTONS i posa
//     les mides com a variables CSS (--pap-…) amb variablesCss();
//   - els controls (control.ts) llegeixen d'aquí les tecles, els textos de «Reprodueix» i el màxim de punts;
//   - el <PasAPas> i el <Pas> només fan servir les variables --pap-….
// Marge per maniobrar: cada mena de pas a pas té els seus espais lliures (ESPAIS) i hi posa el que vulgui.
// Mostra de tot plegat: /pas-a-pas-previa (en local o amb compte d'editor).

import type { NomIcona } from '../icones';

/** Les mides de lletra de l'escala de Base.astro (mai un número) */
type Mida = 'xs' | 's' | 'm' | 'text' | 'h3' | 'h2' | 'h1';
const mida = (m: Mida) => `var(--mida-${m})`;

/** Textos */
export const TEXTOS = {
	reprodueix: '⏵ Reprodueix',
	atura: '⏸ Atura',
	/** «Pas 3» (els punts, per als lectors de pantalla) */
	pas: (n: number) => `Pas ${n}`,
	terminal: 'Terminal',
	/** El botó de velocitat: «2×» */
	velocitat: (x: number) => `${x}×`,
	velocitatNom: 'Velocitat',
	/** «3 / 5» */
	comptador: (actual: number, total: number) => `${actual} / ${total}`,
} as const;

/**
 * Les menes de pas a pas. Cadascuna té la seva insígnia a la capçalera (icona i nom), perquè d'un cop d'ull
 * se sàpiga què és. Estil: 'indi' (ple), 'corall' (ple: és on toques tu) o 'contorn' (només la vora).
 */
export const TIPUS = {
	'pas-a-pas': { nom: 'Pas a pas', icona: 'passos', estil: 'indi', que: 'Un exemple amb codi que avança línia a línia' },
	'prova-ho': { nom: 'Prova-ho', icona: 'codiEditable', estil: 'indi', que: 'Codi que pots canviar i executar pas a pas' },
	'mira-ho': { nom: 'Mira-ho', icona: 'reprodueix', estil: 'contorn', que: 'Un algorisme o una idea que es veu funcionar, sense codi' },
} as const satisfies Record<string, { nom: string; icona: NomIcona; estil: 'indi' | 'corall' | 'contorn'; que: string }>;
export type Tipus = keyof typeof TIPUS;

export type Accio = 'inici' | 'enrere' | 'endavant' | 'final';

/** Els botons de moure's, en l'ordre en què surten, amb la seva tecla */
export const BOTONS: readonly { accio: Accio; icona: string; nom: string; tecla: string; nomTecla: string }[] = [
	{ accio: 'inici', icona: '⏮', nom: 'Al principi', tecla: 'Home', nomTecla: 'Inici' },
	{ accio: 'enrere', icona: '◀', nom: 'Pas anterior', tecla: 'ArrowLeft', nomTecla: '←' },
	{ accio: 'endavant', icona: '▶', nom: 'Pas següent', tecla: 'ArrowRight', nomTecla: '→' },
	{ accio: 'final', icona: '⏭', nom: 'Al final', tecla: 'End', nomTecla: 'Fi' },
];

/** Comportament */
export const COMPORTAMENT = {
	/** Segons entre passos quan es reprodueix sol (cada pas a pas ho pot canviar) */
	interval: 2.4,
	/** L'avanç, sempre amb el comptador (3 / 5) al costat: un punt per pas fins a aquests passos; amb més,
	 *  una barra que ocupa l'espai que queda. */
	maxPunts: 30,
	/** La insígnia del tipus a la capçalera. Sense, la capçalera només surt si hi ha títol o capcal */
	ambInsignia: true,
	/** Amplada del marc (px) a partir de la qual hi ha dues columnes; per sota, una sota l'altra */
	duesColumnes: 600,
	/** Mida dels dibuixos dins dels passos (1 = la normal; cada pas a pas ho pot canviar) */
	escala: 1.2,
	/** El botó de velocitat (els que tenen molts passos): cada clic passa a la següent; multiplica la velocitat */
	velocitats: [1, 2, 4, 8, 16, 32],
	/** Als bucles: en començar una volta nova, la franja del codi baixa fins al final del bucle i torna a pujar */
	voltaBucle: true,
} as const;

/** Els espais lliures del marc (slots), on cada mena de pas a pas posa el seu */
export const ESPAIS = {
	opcions: 'A fora del marc, a dalt: el que es tria abans de començar (algorisme, mida, exemple…)',
	capcal: 'A la dreta de la capçalera, abans de la insígnia (un selector, un botó…)',
	esquerra: 'La columna de l’esquerra (codi, terminal…). Sense, l’escena ocupa tota l’amplada',
	escena: 'El dibuix i l’explicació del pas (l’espai per defecte)',
	botons: 'Botons propis al costat dels de sempre (p. ex. «Reinicia»)',
} as const;

/**
 * L'aspecte. Cada clau es converteix en una variable CSS: marc.farciment → --pap-marc-farciment.
 * Els colors són sempre les variables de marca de Base.astro (segueixen el mode clar o fosc).
 */
export const ASPECTE = {
	marc: {
		fons: 'var(--fons-targeta)',
		vora: '4px solid var(--tinta)',
		marge: '2rem 0',
		farciment: '1.1rem 1.1rem 0.9rem',
		separacio: '1rem', // entre les columnes, i entre les columnes i la franja de sota
		linia: '1.5px', // el gruix de les vores fines (codi, botons, punts, barra)
		peuMargeDalt: '0.6rem',
	},
	capcal: {
		mida: mida('text'),
		separacio: '0.75rem',
		margeSota: '0.9rem',
	},
	insignia: {
		mida: mida('xs'),
		farciment: '0.15rem 0.55rem',
		icona: '0.95rem',
		separacio: '0.35rem', // entre la icona i el nom
	},
	columnaEsquerra: {
		// Amplada fixa, la mateixa a tots els pas a pas: tants caràcters de codi (més els números de línia).
		// Una línia més llarga fa sortir una barra de desplaçament.
		caracters: '40',
		caractersNumeros: '8', // el que ocupen els números de línia i els marges
		separacio: '0.6rem', // entre el codi i el terminal
	},
	controls: {
		margeDalt: '0.9rem',
		separacio: '0.4rem', // entre els botons
		separacioGrups: '0.8rem', // entre botons, punts i comptador
		boto: '2.2rem', // alçada
		botoAmple: '2.4rem', // amplada mínima
		botoFarciment: '0 0.6rem',
		mida: mida('s'),
		barra: '0.5rem', // alçada de la barra d'avanç
		barraMin: '3rem', // amplada mínima de la barra
		punt: '0.8rem',
		puntSeparacio: '0.3rem',
		puntActual: '1.25', // el punt del pas actual, més gran
	},
	escena: {
		separacioDibuixos: '0.5rem 2rem', // quan un pas té més d'un dibuix
		margeDibuix: '0.25rem 0',
	},
	explicacio: {
		mida: mida('m'),
		interlineat: '1.45',
		linies: '2', // alçada fixa (classe «fixa») dels pas a pas que calculen els passos: així el marc no salta
		farciment: '0.55rem 0.8rem',
		margeDalt: '0.5rem',
		vora: '3px solid var(--indi)',
		voraFosc: '3px solid var(--tinta)',
	},
	codi: {
		mida: mida('s'),
		interlineat: '1.55',
		alcadaMax: '24rem', // més llarg, amb barra de desplaçament
		farciment: '0.6rem 0.75rem 0.6rem 0',
		voraMarca: '4px solid var(--corall)', // a l'esquerra de la línia que s'executa
		marca: 'color-mix(in srgb, var(--corall) 22%, transparent)', // la franja de la línia que s'executa
	},
	terminal: {
		mida: mida('s'),
		farciment: '0.5rem 0.8rem',
		farcimentBarra: '0.3rem 0.8rem', // la barra de dalt (>_ Terminal)
		fons: 'var(--indi)',
		fonsFosc: 'color-mix(in srgb, var(--fons) 70%, black)',
		barra: 'color-mix(in srgb, black 18%, transparent)', // la barra de dalt, una mica més fosca
		tinta: 'var(--fons)',
		tintaFosc: 'var(--tinta)',
		cursor: 'var(--corall)', // el cursor i el >_
		interlineat: '1.5',
		linies: '1', // alçada mínima, en línies. Al <PasAPas>, la de tot el que hi sortirà (ajustaTerminal, terminal.ts); si l'explicació del costat és més alta, creix amb ella
	},
	temps: {
		canviPas: '0.35s', // el fos d'un pas a l'altre i el moviment de la franja del codi
	},
} as const;

const guions = (s: string) => s.replace(/[A-Z]/g, (l) => '-' + l.toLowerCase());

/** Totes les variables CSS (--pap-…) en una sola cadena, per al style del marc */
export function variablesCss(): string {
	return Object.entries(ASPECTE)
		.flatMap(([grup, valors]) => Object.entries(valors).map(([clau, v]) => `--pap-${guions(grup)}-${guions(clau)}: ${v}`))
		.join('; ');
}

/** Format curt dels títols, peus i explicacions: `codi` i **negreta** */
export const formataCurt = (s: string) =>
	s
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/`([^`]+)`/g, '<code>$1</code>')
		.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
