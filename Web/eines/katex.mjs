// Fórmules: el processador de Markdown d'Astro (Sätteri) ja reconeix $…$ i $$…$$;
// aquest connector converteix cada fórmula en HTML de KaTeX en compilar.
// Així no cal JavaScript al navegador, només el CSS de KaTeX.
// «raw» amb mdxExpressions: false fa que l'HTML funcioni també en MDX (les claus no són expressions).
import { defineMdastPlugin } from 'satteri';
import katex from 'katex';

const opcions = { throwOnError: false, errorColor: '#FF6C4A', strict: 'ignore', output: 'htmlAndMathml' };

export const katexPlugin = defineMdastPlugin({
	name: 'aularibit-katex',
	inlineMath(node, ctx) {
		ctx.replaceNode(node, { raw: katex.renderToString(node.value, opcions), mdxExpressions: false });
	},
	math(node, ctx) {
		ctx.replaceNode(node, {
			raw: katex.renderToString(node.value, { ...opcions, displayMode: true }),
			mdxExpressions: false,
		});
	},
});
