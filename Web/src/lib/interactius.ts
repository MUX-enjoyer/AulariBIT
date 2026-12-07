// Noms de les eines interactives que es poden posar al camp «interactius» d'un capítol.
// El component de cada una és a src/components/interactius/registre.ts.
export const INTERACTIUS = [
	'amdahl',
	'tdg',
	'descomposicio',
	'coherencia',
	'carrera',
	'arbre',
	'sincronitzacio',
	'granularitat',
	'firsttouch',
	'bits',
	'ordenacio',
	'arbre-binari',
	'grafs',
	'mestre',
	'hash',
	'heap',
	'boolea',
	'reines',
	'pilacua',
	'creixement',
	'escalabilitat',
	'depend',
	'moore',
	'crides',
	'llista-iterador',
	'diccionari',
	'memoria',
	'invariant',
] as const;

export type NomInteractiu = (typeof INTERACTIUS)[number];

export interface InfoInteractiu {
	titol: string;
	/** Secció del laboratori */
	ambit: 'par' | 'eda' | 'ic';
	/** Una proposta per començar a jugar-hi */
	proposta: string;
}

export const INFO: Record<NomInteractiu, InfoInteractiu> = {
	carrera: {
		titol: 'Condició de carrera',
		ambit: 'par',
		proposta: 'Fes que els dos fils llegeixin x abans que cap l’escrigui. Després prova-ho amb critical i atomic.',
	},
	tdg: {
		titol: 'Graf de dependències (TDG)',
		ambit: 'par',
		proposta: 'Canvia el cost de les tasques i mira com es mou el camí crític i quants processadors calen per acabar en T∞ (Pmin).',
	},
	amdahl: {
		titol: 'Llei d’Amdahl',
		ambit: 'par',
		proposta: 'Prova amb un 95% de codi paral·lel: amb 256 processadors, quant guanyes?',
	},
	escalabilitat: {
		titol: 'Escalabilitat forta i feble',
		ambit: 'par',
		proposta: 'Amb un 95% de codi paral·lel, compara el speedup fort i el feble amb 256 processadors. Després posa-hi overhead i mira l’eficiència.',
	},
	depend: {
		titol: 'Dependències amb depend',
		ambit: 'par',
		proposta: 'Canvia la T4 de inout a in: quines dependències desapareixen?',
	},
	granularitat: {
		titol: 'Granularitat',
		ambit: 'par',
		proposta: 'Puja el cost de crear una tasca i mira com es desplaça la millor mida de tasca.',
	},
	arbre: {
		titol: 'Descomposició recursiva',
		ambit: 'par',
		proposta: 'Compara quantes tasques creen leaf i tree, i mira què fa el cut-off.',
	},
	coherencia: {
		titol: 'Coherència de cache',
		ambit: 'par',
		proposta: 'Fes que P0 llegeixi i després escrigui, amb MSI i amb MESI, i compara quantes transaccions surten al bus.',
	},
	firsttouch: {
		titol: 'First touch en NUMA',
		ambit: 'par',
		proposta: 'Inicialitza en seqüencial i calcula en paral·lel. Després inicialitza en paral·lel: on van les pàgines?',
	},
	sincronitzacio: {
		titol: 'Test-and-set i test-and-test-and-set',
		ambit: 'par',
		proposta: 'Puja el nombre de processadors i mira com creix el trànsit al bus amb cada versió.',
	},
	descomposicio: {
		titol: 'Descomposició de dades',
		ambit: 'par',
		proposta: 'Posa un cost creixent i compara el desequilibri en temps de block i cyclic. Després compta les línies amb false sharing del cyclic i del block-cyclic alineat.',
	},
	'llista-iterador': {
		titol: 'Llista amb iterador',
		ambit: 'eda',
		proposta: 'Posa it al 8, fes insert i després erase: on queda it cada vegada? I què passa si fas ++it a end()?',
	},
	'diccionari': {
		titol: 'Diccionaris: map',
		ambit: 'eda',
		proposta: 'Consulta una clau que no hi és amb cout << m[k]: què ha passat amb el map? Prova-ho ara amb find.',
	},
	'memoria': {
		titol: 'Memòria i punters',
		ambit: 'eda',
		proposta: 'Fes que p apunti a x i canvia *p. Què li passa a x? I si després poses p = nullptr i escrius *p?',
	},
	'invariant': {
		titol: 'Traçador d’invariants',
		ambit: 'eda',
		proposta: 'Tria la cerca dicotòmica i avança volta a volta: com canvien esq i dre, i per què l’invariant continua sent cert?',
	},
	crides: {
		titol: 'La pila de crides',
		ambit: 'eda',
		proposta: 'Compara fib(6) amb factorial(6): quantes crides fa cadascuna, i fins on creix la pila?',
	},
	creixement: {
		titol: 'Com creix el cost',
		ambit: 'eda',
		proposta: 'Amb n = 50, quant trigaria un algorisme Θ(2ⁿ)? I un Θ(n³) amb n = 100.000?',
	},
	mestre: {
		titol: 'Teorema mestre',
		ambit: 'eda',
		proposta: 'Compara mergesort, Karatsuba i Strassen: quin és el cas de cadascun?',
	},
	ordenacio: {
		titol: 'Algorismes d’ordenació',
		ambit: 'eda',
		proposta: 'Prova el quicksort amb un vector que ja està ordenat: per què fa tantes comparacions?',
	},
	hash: {
		titol: 'Taules de hash',
		ambit: 'eda',
		proposta: 'Insereix 0, 7, 14 i 21 amb m = 7. Després canvia m a 8. Què ha passat?',
	},
	'arbre-binari': {
		titol: 'Arbres binaris de cerca i recorreguts',
		ambit: 'eda',
		proposta: 'Insereix 1, 2, 3… 7 en ordre amb i sense AVL, i mira el recorregut en inordre.',
	},
	heap: {
		titol: 'Heaps',
		ambit: 'eda',
		proposta: 'Insereix un 1 i mira com sura. Després treu el mínim unes quantes vegades: surten ordenats?',
	},
	reines: {
		titol: 'Backtracking: les n reines',
		ambit: 'eda',
		proposta: 'Amb n = 6, compta quantes posicions prova el backtracking i compara-ho amb la força bruta.',
	},
	pilacua: {
		titol: 'Piles i cues',
		ambit: 'eda',
		proposta: 'Fes tres push i un pop amb una pila i amb una cua: quin element surt en cada cas?',
	},
	grafs: {
		titol: 'Grafs: BFS, DFS, Dijkstra, Prim i Kruskal',
		ambit: 'eda',
		proposta: 'Compara l’arbre de BFS amb el de Dijkstra des del mateix origen. Després mira com Prim i Kruskal arriben al mateix arbre per camins diferents.',
	},
	boolea: {
		titol: 'Expressions booleanes i taules de veritat',
		ambit: 'ic',
		proposta: 'Escriu l’expressió d’un multiplexor 2 a 1 i mira’n la taula. Després prova «Per simplificar»: quant es redueix?',
	},
	moore: {
		titol: 'Autòmat de Moore: detector de seqüència',
		ambit: 'ic',
		proposta: 'Amb el detector de 101, entra 1, 0, 1, 0, 1. Quantes vegades surt un 1? Per què la segona vegada només calen dos bits més?',
	},
	bits: {
		titol: 'Bits, naturals i complement a 2',
		ambit: 'ic',
		proposta: 'Suma 100 i 100 amb 8 bits: què passa com a naturals i què passa en Ca2?',
	},
};

export const AMBITS = {
	par: 'Paral·lelisme',
	eda: 'EDA, PRO1 i PRO2',
	ic: 'Introducció als Computadors',
} as const;
