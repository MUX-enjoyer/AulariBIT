// Grafs: BFS, DFS, Dijkstra, Prim i Kruskal pas a pas sobre un graf petit amb pesos.
// Ho fa servir components/interactius/Grafs.astro i ho proven proves/algorismes.test.ts.

export type Alg = 'bfs' | 'dfs' | 'dijkstra' | 'prim' | 'kruskal';
export const V = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
export const POS: [number, number][] = [
	[40, 60],
	[150, 30],
	[150, 140],
	[260, 50],
	[260, 170],
	[360, 90],
	[60, 200],
	[360, 210],
];
// Arestes no dirigides amb pes
export const ARESTES: [number, number, number][] = [
	[0, 1, 4],
	[0, 2, 2],
	[0, 6, 7],
	[1, 2, 1],
	[1, 3, 5],
	[2, 4, 8],
	[2, 6, 3],
	[3, 4, 2],
	[3, 5, 6],
	[4, 5, 1],
	[4, 7, 4],
	[5, 7, 3],
	[6, 4, 9],
];
export const ADJ: [number, number][][] = V.map(() => []);
for (const [a, b, w] of ARESTES) (ADJ[a].push([b, w]), ADJ[b].push([a, w]));
ADJ.forEach((l) => l.sort((x, y) => x[0] - y[0]));
// Pes de l'arbre d'expansió mínim (Kruskal), per comparar
export const PES_MINIM = (() => {
	const g = V.map((_, i) => i);
	const r = (x: number): number => (g[x] === x ? x : (g[x] = r(g[x])));
	return [...ARESTES]
		.sort((x, y) => x[2] - y[2])
		.reduce((t, [a, b, w]) => (r(a) === r(b) ? t : ((g[r(a)] = r(b)), t + w)), 0);
})();

export interface Pas {
	actual: number | null;
	visitats: number[];
	arbre: [number, number][];
	estructura: string;
	ordre: number[];
	dist: number[];
	text: string;
}

export function passos(alg: Alg, s: number): Pas[] {
	const r: Pas[] = [];
	const visitat = Array(V.length).fill(false);
	const pare: number[] = Array(V.length).fill(-1);
	const dist = Array(V.length).fill(Infinity);
	const ordre: number[] = [];
	const arestesKruskal: [number, number][] = [];
	const arbre = () =>
		alg === 'kruskal' ? [...arestesKruskal] : pare.map((p, v) => [p, v] as [number, number]).filter(([p, v]) => p >= 0 && visitat[v]);
	const apunta = (actual: number | null, estructura: string, text: string) =>
		r.push({ actual, visitats: visitat.map((x, i) => (x ? i : -1)).filter((i) => i >= 0), arbre: arbre(), estructura, ordre: [...ordre], dist: [...dist], text });

	if (alg === 'bfs') {
		const cua = [s];
		visitat[s] = true;
		dist[s] = 0;
		apunta(null, V[s], `Comencem per ${V[s]}: el posem a la cua i el marquem.`);
		while (cua.length) {
			const u = cua.shift()!;
			ordre.push(u);
			for (const [v] of ADJ[u]) {
				if (!visitat[v]) {
					visitat[v] = true;
					pare[v] = u;
					dist[v] = dist[u] + 1;
					cua.push(v);
				}
			}
			apunta(u, cua.map((x) => V[x]).join(' ') || '(buida)', `Traiem ${V[u]} de la cua i hi posem els veïns que encara no havíem vist.`);
		}
	} else if (alg === 'dfs') {
		const pila: [number, number][] = [[s, -1]];
		apunta(null, V[s], `Comencem per ${V[s]}: el posem a la pila.`);
		while (pila.length) {
			const [u, p] = pila.pop()!;
			if (visitat[u]) {
				apunta(null, pila.map(([x]) => V[x]).join(' ') || '(buida)', `${V[u]} ja estava visitat: el descartem.`);
				continue;
			}
			visitat[u] = true;
			pare[u] = p;
			ordre.push(u);
			for (const [v] of [...ADJ[u]].reverse()) if (!visitat[v]) pila.push([v, u]);
			apunta(u, pila.map(([x]) => V[x]).join(' ') || '(buida)', `Visitem ${V[u]} i apilem els seus veïns no visitats (el de dalt de tot és el següent).`);
		}
	} else if (alg === 'prim') {
		// Prim: fa créixer l'arbre des de l'origen afegint sempre l'aresta més barata que surt de l'arbre
		const cp: [number, number, number][] = [[0, s, -1]];
		const mostra = () => [...cp].sort((x, y) => x[0] - y[0]).map(([w, v, p]) => (p < 0 ? `(0, ${V[v]})` : `(${w}, ${V[p]}${V[v]})`)).join(' ') || '(buida)';
		let total = 0;
		apunta(null, mostra(), `Comencem l'arbre per ${V[s]}.`);
		while (cp.length) {
			cp.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
			const [w, u, p] = cp.shift()!;
			if (visitat[u]) {
				apunta(null, mostra(), `L'aresta ${V[p]}${V[u]} faria un cicle (${V[u]} ja és a l'arbre): la descartem.`);
				continue;
			}
			visitat[u] = true;
			pare[u] = p;
			ordre.push(u);
			total += w;
			dist[u] = total;
			for (const [v, wv] of ADJ[u]) if (!visitat[v]) cp.push([wv, v, u]);
			apunta(u, mostra(), p < 0 ? `${V[u]} és a l'arbre. Afegim a la cua les arestes que en surten.` : `Afegim l'aresta més barata que surt de l'arbre: ${V[p]}${V[u]} (pes ${w}). Pes total: ${total}.`);
		}
	} else if (alg === 'kruskal') {
		// Kruskal: arestes de menys a més pes; s'afegeix si no fa cicle (union-find)
		const grup = V.map((_, i) => i);
		const arrel = (x: number): number => (grup[x] === x ? x : (grup[x] = arrel(grup[x])));
		const ordenades = [...ARESTES].sort((x, y) => x[2] - y[2]);
		const mostra = (i: number) => ordenades.slice(i).map(([a, b, w]) => `${V[a]}${V[b]}:${w}`).join(' ') || '(cap)';
		let total = 0;
		apunta(null, mostra(0), 'Ordenem totes les arestes de menys a més pes. Cada vèrtex és un component a part.');
		ordenades.forEach(([a, b, w], i) => {
			if (arrel(a) === arrel(b)) {
				apunta(null, mostra(i + 1), `${V[a]}${V[b]} (pes ${w}) uniria dos vèrtexs del mateix component: faria un cicle. La descartem.`);
				return;
			}
			grup[arrel(a)] = arrel(b);
			for (const v of [a, b]) if (!visitat[v]) ((visitat[v] = true), ordre.push(v));
			arestesKruskal.push([a, b]);
			total += w;
			apunta(b, mostra(i + 1), `Afegim ${V[a]}${V[b]} (pes ${w}): uneix dos components. Pes total: ${total}.`);
		});
	} else {
		dist[s] = 0;
		const cp: [number, number][] = [[0, s]];
		const mostra = () => [...cp].sort((x, y) => x[0] - y[0]).map(([d, v]) => `(${d}, ${V[v]})`).join(' ') || '(buida)';
		apunta(null, mostra(), `Comencem per ${V[s]} amb distància 0.`);
		while (cp.length) {
			cp.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
			const [d, u] = cp.shift()!;
			if (visitat[u]) {
				apunta(null, mostra(), `(${d}, ${V[u]}) és una entrada antiga: ${V[u]} ja té la distància definitiva.`);
				continue;
			}
			visitat[u] = true;
			ordre.push(u);
			const millores: string[] = [];
			for (const [v, w] of ADJ[u]) {
				if (!visitat[v] && d + w < dist[v]) {
					dist[v] = d + w;
					pare[v] = u;
					cp.push([dist[v], v]);
					millores.push(`${V[v]} = ${dist[v]}`);
				}
			}
			apunta(u, mostra(), `Traiem el més proper, ${V[u]} (distància ${d}, ja definitiva).${millores.length ? ` Millorem: ${millores.join(', ')}.` : ' No millorem cap veí.'}`);
		}
	}
	apunta(null, '(buida)', 'Fet! Les arestes en corall formen l’arbre del recorregut.');
	return r;
}
