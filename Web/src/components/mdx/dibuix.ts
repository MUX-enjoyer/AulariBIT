// Utilitats compartides pels dibuixos SVG dels capítols (DibuixPila, DibuixLlista…).
// Els colors no es posen aquí: cada element porta una classe (f-caixa, f-text…) i
// Figura.astro els pinta amb les variables del mode clar o fosc.

/** Amplada aproximada d'un text en JetBrains Mono (0,6 em per caràcter). */
export const ampladaText = (text: string, mida = 15) => [...text].length * mida * 0.6;

/** Amplada d'una caixa que ha de contenir tots aquests textos. */
export const ampladaCaixa = (textos: string[], minim = 40, marge = 18) =>
	Math.max(minim, ...textos.map((t) => ampladaText(t) + marge));

let comptador = 0;
/** Identificador únic per als marcadors (puntes de fletxa) de cada dibuix. */
export const nouId = (prefix: string) => `${prefix}-${++comptador}`;

export type Valor = string | number;
export const text = (v: Valor) => String(v);

/** «a, b i c» */
export const enumera = (items: string[]) =>
	items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} i ${items[items.length - 1]}`;

// ——— Arbres en notació de parèntesis ———
// «(5 (3 1 4) (8 . 9))»: cada parèntesi és un node; el primer element és el valor i la resta, els fills.
// Un «.» és un arbre buit (per dir quin fill falta en un arbre binari). Un àtom sol és una fulla.

export interface NodeArbre {
	valor: string;
	fills: (NodeArbre | null)[];
}

export function llegeixArbre(font: string): NodeArbre | null {
	const fitxes = font.match(/[()]|[^\s()]+/g) ?? [];
	let i = 0;
	const llegeix = (): NodeArbre | null => {
		const f = fitxes[i++];
		if (f === undefined) throw new Error(`Arbre mal format: «${font}»`);
		if (f === '.') return null;
		if (f === ')') throw new Error(`Parèntesi de tancar de més a «${font}»`);
		if (f !== '(') return { valor: f, fills: [] };
		const valor = fitxes[i++];
		if (valor === undefined || valor === '(' || valor === ')') throw new Error(`Cal un valor després de «(» a «${font}»`);
		const fills: (NodeArbre | null)[] = [];
		while (fitxes[i] !== ')') {
			if (i >= fitxes.length) throw new Error(`Falta un «)» a «${font}»`);
			fills.push(llegeix());
		}
		i++;
		return { valor, fills };
	};
	const arrel = llegeix();
	if (i !== fitxes.length) throw new Error(`Sobra text després de l'arbre a «${font}»`);
	return arrel;
}

/** El quadrat amb la ratlla (CaixaNul.astro): on apunta un punter que val nullptr */
export const NUL = { w: 18, h: 18 };
