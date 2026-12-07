// Salts de línia: al Markdown normal, un salt de línia dins d'un paràgraf no es veu (les dues
// línies s'ajunten). Aquí, en canvi, un salt de línia és una línia nova dins del mateix
// paràgraf (<br>), i una línia en blanc separa paràgrafs.
import { defineMdastPlugin } from 'satteri';

export const saltsDeLiniaPlugin = defineMdastPlugin({
	name: 'aularibit-salts-de-linia',
	text(node, ctx) {
		if (!node.value.includes('\n')) return;
		const trossos = node.value.split(/[ \t]*\r?\n[ \t]*/);
		ctx.replaceNode(
			node,
			trossos.flatMap((tros, i) => [
				...(i > 0 ? [{ type: 'break' }] : []),
				...(tros ? [{ type: 'text', value: tros }] : []),
			]),
		);
	},
});
