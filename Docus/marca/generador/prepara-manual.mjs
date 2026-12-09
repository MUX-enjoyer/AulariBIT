// Insereix al LaTeX els traçats dels SVG originals, sense modificar-los.
// Ús (des de l'arrel): node Docus/marca/generador/prepara-manual.mjs. Actualitza el manual de marca
// (Docus/marca/manual-de-marca.tex), la guia de la web (Docus/esborranys/guia-de-la-web.tex), l'estil dels
// dossiers dels apunts (Material/comu/aularibit-dossier.tex) i el dels documents de normes
// (Docus/normes-comu.tex).
// Només s'insereix la versió clara de cada peça: el manual fa les altres canviant els colors
// (\versiofosca, \versiomono, \versioblanca), perquè cada traçat surt amb el nom del color.
import { readFileSync, writeFileSync } from 'node:fs';
// Docus/marca/, una carpeta per sobre del generador.
const carpeta = new URL('../', import.meta.url);
const color = { '#2E2A6B': 'indi', '#FF6C4A': 'corall', '#F6F1FF': 'tintaclara', '#FFFFFF': 'white', '#FBF7F2': 'crema', '#1E1B4B': 'nit', '#1D9E75': 'guia', '#1D7A5C': 'guiatext' };
const nom = c => {
	if (!color[c]) throw new Error(`Color fora de la paleta: ${c}`);
	return color[c];
};
const n = v => String(+v.toFixed(3));
const atributs = s => Object.fromEntries([...s.matchAll(/([\w-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]));

// Camí SVG (M L H V Q Z, coordenades absolutes) → camí TikZ. Les corbes quadràtiques de la
// lletra passen a cúbiques, que és el que entén TikZ.
function tracat(d) {
	const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g);
	let i = 0, ordre, x = 0, y = 0, resultat = '';
	const punt = (a, b) => `(${n(a)},${n(b)})`;
	while (i < tokens.length) {
		if (/^[A-Za-z]$/.test(tokens[i])) ordre = tokens[i++];
		if (ordre === 'Z' || ordre === 'z') { resultat += ' -- cycle '; ordre = null; continue; }
		if (ordre === 'H') { x = +tokens[i++]; resultat += ` -- ${punt(x, y)}`; }
		else if (ordre === 'V') { y = +tokens[i++]; resultat += ` -- ${punt(x, y)}`; }
		else if (ordre === 'M') { x = +tokens[i++]; y = +tokens[i++]; resultat += punt(x, y); ordre = 'L'; }
		else if (ordre === 'L') { x = +tokens[i++]; y = +tokens[i++]; resultat += ` -- ${punt(x, y)}`; }
		else if (ordre === 'Q') {
			const [qx, qy, px, py] = tokens.slice(i, i + 4).map(Number);
			i += 4;
			resultat += ` .. controls ${punt(x + 2 / 3 * (qx - x), y + 2 / 3 * (qy - y))} and ${punt(px + 2 / 3 * (qx - px), py + 2 / 3 * (qy - py))} .. ${punt(px, py)}`;
			x = px; y = py;
		} else throw new Error(`Traçat no admès: ${ordre}`);
	}
	return resultat;
}

const escapa = s => s.replace(/[\\%&#_{}$^~]/g, c => `\\${c}`);

// Recorre l'SVG amb una pila de grups: hereta colors i gruixos, obre un scope per a cada
// transformació o opacitat i escala els gruixos de traç (TikZ no ho fa en escalar).
function macro(fitxer, nomMacro) {
	const svg = readFileSync(new URL(fitxer, carpeta), 'utf8');
	const caixa = atributs(svg.match(/<svg\b[^>]*>/)[0]).viewBox.split(' ').map(Number);
	const cos = svg.replace(/<title>[\s\S]*?<\/title>/, '').replace(/<style>[\s\S]*?<\/style>/, '').replace(/^<svg[^>]*>/, '');
	const pila = [{ a: {}, escala: 1, scope: false }];
	let sortida = '';
	for (const m of cos.matchAll(/<(g|path|circle|rect|text)\b([^>]*?)(\/?)>(?:([^<]*)<\/text>)?|<\/g>/g)) {
		if (m[0] === '</g>') {
			if (pila.pop().scope) sortida += '\\end{scope}\n';
			continue;
		}
		const propi = atributs(m[2]);
		const dalt = pila.at(-1);
		const a = { ...dalt.a, ...propi };
		delete a.transform; delete a.opacity;
		let escala = dalt.escala, opcions = [];
		if (propi.transform) {
			const t = propi.transform.match(/translate\(([^ ]+) ([^)]+)\)(?: scale\(([^)]+)\))?/);
			opcions.push(`shift={(${t[1]},${t[2]})}`);
			if (t[3]) { opcions.push(`scale=${t[3]}`); escala *= +t[3]; }
		}
		if (propi.opacity) opcions.push(`transparency group,opacity=${propi.opacity}`);
		const obre = opcions.length ? `\\begin{scope}[${opcions.join(',')}]\n` : '';
		if (m[1] === 'g') {
			sortida += obre;
			pila.push({ a, escala, scope: !!obre });
			continue;
		}
		let element;
		if (m[1] === 'text') {
			const ancora = { middle: 'base', end: 'base east' }[a['text-anchor']] ?? 'base west';
			const mida = +a['font-size'] * escala;
			element = `\\node[anchor=${ancora},inner sep=0pt,text=${nom(a.fill)},font=\\ttfamily\\fontsize{${n(mida)}}{${n(mida * 1.2)}}\\selectfont] at (${a.x},${a.y}) {${escapa(m[4])}};`;
		} else {
			// Els traçats oberts hereten el farciment del grup, però en SVG no omplen res.
			const omple = a.fill && a.fill !== 'none' && (m[1] !== 'path' || /[Zz]/.test(a.d));
			const o = [omple ? `fill=${nom(a.fill)}` : 'fill=none'];
			if (a.stroke && a.stroke !== 'none') {
				o.push(`draw=${nom(a.stroke)}`, `line width=${n(+(a['stroke-width'] ?? 1) * escala)}pt`);
				if (a['stroke-dasharray']) {
					const [on, off] = a['stroke-dasharray'].split(' ').map(v => n(+v * escala));
					o.push(`dash pattern=on ${on}pt off ${off}pt`);
				}
			} else o.push('draw=none');
			if (a['fill-rule'] === 'evenodd') o.push('even odd rule');
			const cami = m[1] === 'circle' ? `(${a.cx},${a.cy}) circle[radius=${a.r}]`
				: m[1] === 'rect' ? `(${a.x ?? 0},${a.y ?? 0}) rectangle ++(${a.width},${a.height})`
				: tracat(a.d);
			element = `\\path[${o.join(',')}] ${cami};`;
		}
		sortida += obre + element + '\n' + (obre ? '\\end{scope}\n' : '');
	}
	return `\\newcommand{\\${nomMacro}}[1]{\\resizebox{#1}{!}{\\begin{tikzpicture}[x=1pt,y=-1pt]\n\\path[use as bounding box] (${caixa[0]},${caixa[1]}) rectangle (${n(caixa[0] + caixa[2])},${n(caixa[1] + caixa[3])});\n${sortida}\\end{tikzpicture}}}\n`;
}

const peces = [
	['isotip/aularibit-isotip-clar.svg', 'Isotip'],
	['imagotip/aularibit-imagotip-clar.svg', 'Imagotip'],
	['xarxes/aularibit-xarxes-clar.svg', 'Xarxes'],
	['construccio/aularibit-construccio-caixa.svg', 'ConstruccioCaixa'],
	['construccio/aularibit-construccio-imagotip.svg', 'ConstruccioImagotip'],
].map(([fitxer, nomMacro]) => macro(fitxer, nomMacro));
const totes = peces.join('\n');
// El manual de marca i la guia de la web comparteixen tots els logos. L'estil dels dossiers
// dels apunts i el dels documents de normes només fan servir l'isotip i l'imagotip.
for (const [nom, macros] of [
	['manual-de-marca.tex', totes],
	['../esborranys/guia-de-la-web.tex', totes],
	['../../Material/comu/aularibit-dossier.tex', peces.slice(0, 2).join('\n')],
	['../normes-comu.tex', peces.slice(0, 2).join('\n')],
]) {
	const fitxer = new URL(nom, carpeta);
	const tex = readFileSync(fitxer, 'utf8').replace(/% INICI LOGOS[\s\S]*?% FI LOGOS/, `% INICI LOGOS\n${macros}% FI LOGOS`);
	writeFileSync(fitxer, tex);
}
