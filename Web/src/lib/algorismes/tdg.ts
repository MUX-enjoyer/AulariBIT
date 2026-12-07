// Graf de dependències entre tasques (TDG): treball, camí crític i P_min amb una planificació.
// Ho fa servir components/interactius/GrafTasques.astro i ho proven proves/algorismes.test.ts.

export interface Tasca {
	id: string;
	cost: number;
}
export interface Exemple {
	tasques: Tasca[];
	arestes: [string, string][];
}

export const EXEMPLES: Exemple[] = [
	{
		tasques: [
			{ id: 'A', cost: 2 },
			{ id: 'B', cost: 3 },
			{ id: 'C', cost: 1 },
			{ id: 'D', cost: 4 },
			{ id: 'E', cost: 2 },
			{ id: 'F', cost: 1 },
			{ id: 'G', cost: 3 },
		],
		arestes: [
			['A', 'B'],
			['A', 'C'],
			['A', 'D'],
			['B', 'E'],
			['C', 'E'],
			['D', 'F'],
			['E', 'G'],
			['F', 'G'],
		],
	},
	{
		// Dividir i vèncer: es divideix en dos, després en quatre, i es combina
		tasques: [
			{ id: 'D0', cost: 1 },
			{ id: 'D1', cost: 1 },
			{ id: 'D2', cost: 1 },
			{ id: 'F1', cost: 3 },
			{ id: 'F2', cost: 3 },
			{ id: 'F3', cost: 3 },
			{ id: 'F4', cost: 3 },
			{ id: 'C1', cost: 2 },
			{ id: 'C2', cost: 2 },
			{ id: 'C0', cost: 2 },
		],
		arestes: [
			['D0', 'D1'],
			['D0', 'D2'],
			['D1', 'F1'],
			['D1', 'F2'],
			['D2', 'F3'],
			['D2', 'F4'],
			['F1', 'C1'],
			['F2', 'C1'],
			['F3', 'C2'],
			['F4', 'C2'],
			['C1', 'C0'],
			['C2', 'C0'],
		],
	},
	{
		// Reducció: sis tasques independents i una suma final
		tasques: [
			{ id: 'I', cost: 1 },
			...[1, 2, 3, 4, 5, 6].map((i) => ({ id: `T${i}`, cost: 2 })),
			{ id: 'R', cost: 3 },
		],
		arestes: [...[1, 2, 3, 4, 5, 6].flatMap((i) => [['I', `T${i}`], [`T${i}`, 'R']] as [string, string][])],
	},
	{
		// Cadena: cada tasca depèn de l'anterior; no hi ha paral·lelisme
		tasques: [1, 2, 3, 4, 5].map((i) => ({ id: `T${i}`, cost: 2 })),
		arestes: [
			['T1', 'T2'],
			['T2', 'T3'],
			['T3', 'T4'],
			['T4', 'T5'],
		],
	},
];

/**
 * T1, T∞, el camí crític (totes les tasques sense marge) i P_min: el mínim de processadors que acaben en T∞,
 * amb una planificació que ho aconsegueix (inici, fi i carril de cada tasca, per al diagrama).
 */
export function calcula(ex: Exemple) {
	const preds = new Map(ex.tasques.map((t) => [t.id, [] as string[]]));
	const succs = new Map(ex.tasques.map((t) => [t.id, [] as string[]]));
	for (const [de, a] of ex.arestes) (preds.get(a)!.push(de), succs.get(de)!.push(a));
	const cost = new Map(ex.tasques.map((t) => [t.id, t.cost]));
	// Les tasques ja estan en ordre topològic als exemples
	const aviat = new Map<string, number>();
	const nivell = new Map<string, number>();
	for (const t of ex.tasques) {
		aviat.set(t.id, Math.max(0, ...preds.get(t.id)!.map((p) => aviat.get(p)! + cost.get(p)!)));
		nivell.set(t.id, Math.max(0, ...preds.get(t.id)!.map((p) => nivell.get(p)! + 1)));
	}
	const t1 = ex.tasques.reduce((n, t) => n + t.cost, 0);
	const tinf = Math.max(...ex.tasques.map((t) => aviat.get(t.id)! + t.cost));
	// L'últim moment en què pot acabar cada tasca sense allargar T∞ (d'enrere cap endavant)
	const tard = new Map<string, number>();
	for (const t of [...ex.tasques].reverse()) tard.set(t.id, Math.min(tinf, ...succs.get(t.id)!.map((s) => tard.get(s)! - cost.get(s)!)));
	// Camí crític: les tasques sense cap marge (n'hi pot haver més d'un, si empaten)
	const critic = new Set(ex.tasques.filter((t) => aviat.get(t.id)! + t.cost === tard.get(t.id)!).map((t) => t.id));

	// P_min: provem P = 1, 2… i busquem (exhaustivament: els exemples són petits) una planificació que acabi en T∞.
	// Basta provar tots els ordres possibles començant cada tasca tan aviat com es pugui al processador triat.
	function planifica(P: number) {
		const inici = new Map<string, number>();
		const carril = new Map<string, number>();
		const lliure = Array<number>(P).fill(0);
		const prova = (): boolean => {
			if (inici.size === ex.tasques.length) return true;
			for (const t of ex.tasques) {
				if (inici.has(t.id) || !preds.get(t.id)!.every((p) => inici.has(p))) continue;
				const llesta = Math.max(0, ...preds.get(t.id)!.map((p) => inici.get(p)! + cost.get(p)!));
				const vistos = new Set<number>();
				for (let c = 0; c < P; c++) {
					if (vistos.has(lliure[c])) continue; // dos processadors lliures alhora són equivalents
					vistos.add(lliure[c]);
					const s = Math.max(llesta, lliure[c]);
					if (s + t.cost > tard.get(t.id)!) continue;
					const abans = lliure[c];
					(inici.set(t.id, s), carril.set(t.id, c), (lliure[c] = s + t.cost));
					if (prova()) return true;
					(inici.delete(t.id), carril.delete(t.id), (lliure[c] = abans));
				}
			}
			return false;
		};
		return prova() ? { inici, carril } : null;
	}
	let procs = 1;
	let pla = planifica(1);
	while (!pla) pla = planifica(++procs);
	const inici = pla.inici;
	const fi = new Map(ex.tasques.map((t) => [t.id, inici.get(t.id)! + t.cost]));
	return { inici, fi, nivell, critic, t1, tinf, procs, carril: pla.carril };
}
