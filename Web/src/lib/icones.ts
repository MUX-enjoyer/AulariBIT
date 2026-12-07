// Icones de traç (viewBox 24×24, traç de 2, sense farcit), com les de la capçalera. Són només el
// `d` d'un <path>: el component Icona.astro les pinta.
export const ICONES = {
	llibres: 'M3 15h18v5H3zM7 15v5M5 10h15v5H5zM16 10v5M6 5h12v5H6zM10 5v5',
	llapis: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
	// «Edita el capítol»: el llapis sobre un full (el de la barra del capítol)
	edita: 'M11 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5M17.6 3.4a2 2 0 0 1 2.9 2.9L12 14.8l-3.8 1 1-3.8z',
	/** Les insígnies dels pas a pas (src/lib/pas-a-pas/definicio.ts): esglaons, codi i «play» */
	passos: 'M3 20h5v-5h5v-5h5V5h3',
	codiEditable: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
	reprodueix: 'M7 4l13 8-13 8z',
	/** Moderació del Fòrum: mostra (l'ull) i amaga (l'ull ratllat) */
	ull: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
	ullTancat: 'M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.9M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2',
	/** El fil d'una proposta de canvi al Fòrum: el llapis */
	proposta: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
	estrella: 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z',
	persona: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4.4 3.6-7 8-7s8 2.6 8 7',
	// Entrar i crear un compte (pàgina de login)
	entra: 'M15 4h4v16h-4M10 8l4 4-4 4M14 12H3',
	personaMes: 'M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM3 21c0-4.4 3.1-7 7-7 1.6 0 3 .4 4.2 1.2M19 14v6M16 17h6',
	sobre: 'M3 6h18v12H3zM3 6l9 7 9-7',
	// El Fòrum: dues bombolles de conversa (la de darrere, a mig amagar)
	forum: 'M3 4h12v8H8l-3 3v-3H3zM18 9h3v8h-2v3l-3-3h-6v-2',
	enviat: 'M21 3L10 14M21 3l-7 18-4-7-7-4z',
	baixa: 'M12 4v11M7 10l5 5 5-5M5 20h14',
	creu: 'M6 6l12 12M18 6L6 18',
	// Un enllaç (dues baules) i obrir a part (una fletxa que surt d'una caixa)
	enllac: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
	obre: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
	clip: 'M20 11.5l-8.2 8.2a5 5 0 0 1-7.1-7.1L13 4.3a3.3 3.3 0 0 1 4.7 4.7l-8.3 8.3a1.7 1.7 0 0 1-2.4-2.4L14.5 7.4',
	paperera: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
	fletxaEsq: 'M19 12H5M11 6l-6 6 6 6',
	taulell: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
	grafic: 'M3 20h18M6 20v-6M11 20V8M16 20v-9M21 20V4',
	surt: 'M9 4H5v16h4M15 8l4 4-4 4M19 12H9',
	mes: 'M12 5v14M5 12h14',
	info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 11v6M12 7.5v.01',
	escut: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
	fletxaDreta: 'M5 12h14M13 6l6 6-6 6',
	// Surt d'AulariBIT (un enllaç a una altra web)
	fletxaFora: 'M7 17L17 7M8 7h9v9',
	/** Obre un pop-up a sobre de la pàgina: una fletxa que gira amunt (va al final del text) */
	/** Les caixes dels apunts (components/mdx/Caixa.astro): definició (un llibre obert), idea clau
	 *  (una bombeta), exemple (codi) i què n'has de treure (una ✓). Compte! porta l'«error» i la
	 *  nota, l'«info» (una «i» dins d'un cercle). */
	definicio: 'M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z',
	idea: 'M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z',
	exemple: 'M8 7l-5 5 5 5M16 7l5 5-5 5',
	conclusio: 'M4 12l5 5L20 6',
	avall: 'M6 9l6 6 6-6',
	// Nansa per arrossegar (sis punts)
	nansa: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
	// Els quatre tipus de contribució
	collaborar: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-3.9 3.1-6 7-6s7 2.1 7 6M17 8v6M14 11h6',
	material: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6',
	error: 'M12 3l10 18H2zM12 10v5M12 18v.01',
	dubte: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17v.01',
	// Calaix de sastre (tot el que no és de cap altre tipus): quatre coses que no tenen res a veure
	general: 'M7 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM17 3l4.5 8h-9zM3 14h7.5v7.5H3zM13.5 18c1.2-2 2.3-2 3.5 0s2.3 2 3.5 0',
	// L'avís d'AulariBIT (fixat a dalt del Fòrum): un megàfon
	avis: 'M3 10v4h3l9 5V5L6 10zM6 14l1.5 6h2.5l-1-5M18.5 9a4 4 0 0 1 0 6',
	// Els quatre estats d'una contribució (taulell)
	pendent: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 7v5l3 2',
	enCurs: 'M20.5 12a8.5 8.5 0 1 1-2.5-6M20.5 3.5V8H16',
	resolta: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM8 12.5l2.7 2.7L16 9.8',
	rebutjada: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM5 5l14 14',
	// Els filtres del Fòrum (al mòbil, plegats sota un botó): un embut
	filtre: 'M3 5h18l-7 8v6l-4 2v-8z',
	cerca: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
	// El cor de la pestanya «Col·labora» de la portada
	cor: 'M12 20s-8-4.6-8-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 8 2.4C20 15.4 12 20 12 20z',
	// El Llegat fiber: el pergamí de la capçalera («scroll» de Lucide, ISC), amb les dues línies
	pergami:
		'M19 17V5a2 2 0 0 0-2-2H4M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3M10 8h5M10 12h5',
	instagram: 'M8 3.5h8A4.5 4.5 0 0 1 20.5 8v8a4.5 4.5 0 0 1-4.5 4.5H8A4.5 4.5 0 0 1 3.5 16V8A4.5 4.5 0 0 1 8 3.5zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM17.2 6.8v.01',
	youtube: 'M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5 3z',
	// Gratuït i obert: el cadenat obert
	cadenatObert: 'M5 11h14v10H5zM8 11V7.5a4 4 0 0 1 7.7-1.5M12 15v2',
	// Una aportació: una mà que sosté una moneda
	aporta: 'M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17M7 21l1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9M2 16l6 6M15 2.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
	// Les que abans eren dibuixades a mà als components
	amunt: 'M12 19V5M5 12l7-7 7 7',
	menu: 'M4 7h16M4 12h16M4 17h16',
	temari: 'M4 6h16M4 12h16M4 18h10',
	play: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM10 9l5 3-5 3z',
	fet: 'M5 12.5l4.5 4.5L19 7.5',
	fetRodona: 'M6.5 12.5l3.8 3.8L17.5 9',
	desfes: 'M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11',
	plega: 'M18 6l-6 6 6 6M11 6l-6 6 6 6',
	desplega: 'M6 6l6 6-6 6M13 6l6 6-6 6',
	pantallaCompleta: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
	surtPantalla: 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5',
	anterior: 'M15 5l-7 7 7 7',
	seguent: 'M9 5l7 7-7 7',
	llista: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
	document: 'M6 3h8l4 4v14H6z M14 3v4h4 M9 12h6M9 16h6',
	targetaBanc: 'M3 6h18v12H3zM3 10h18M7 15h3',
	banc: 'M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18',
	copia: 'M10 8h10v12H10zM16 8V4H4v12h6',
	euro: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM15 9.2a3.5 3.5 0 1 0 0 5.6M8.5 11h4.5M8.5 13h4.5',
	espurna: 'M12 5l1.8 4.3L18 11l-4.2 1.7L12 17l-1.8-4.3L6 11l4.2-1.7z',
	guio: 'M5 12h14',
	reinicia: 'M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4',
	infoPunt: 'M12 8v.01M12 11v6',
} as const;

export type NomIcona = keyof typeof ICONES;
