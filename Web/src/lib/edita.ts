// Enllaços per editar un capítol amb el VS Code. Només en local (npm run dev): a la web
// publicada no surten, i el camí de l'ordinador no arriba mai al build.

/** Fonts dels capítols, per saber a quina línia és cada apartat (cal `server.fs.allow`) */
const fonts = import.meta.env.DEV
	? import.meta.glob<string>('../../../Material/*/*/*.mdx', { query: '?raw', import: 'default' })
	: {};

export interface EnllacosEdita {
	/** Obre el fitxer del capítol */
	fitxer: string;
	/** Obre el fitxer a la línia de cada apartat (##), per ordre */
	apartats: string[];
}

/** «pro2/00-introduccio/01-compilar-i-executar» → enllaços vscode://, o null fora de local */
export async function enllacosEdita(id: string): Promise<EnllacosEdita | null> {
	if (!import.meta.env.DEV || typeof __ARREL_APUNTS__ === 'undefined' || !__ARREL_APUNTS__) return null;
	const fitxer = `vscode://file/${__ARREL_APUNTS__}/${id}.mdx`;
	const carrega = fonts[`../../../Material/${id}.mdx`];
	if (!carrega) return { fitxer, apartats: [] };
	// Línies que comencen per «## », sense comptar les que són dins d'un bloc de codi
	const apartats: string[] = [];
	let dinsCodi = false;
	(await carrega()).split(/\r?\n/).forEach((linia, i) => {
		if (/^\s*(```|~~~)/.test(linia)) dinsCodi = !dinsCodi;
		else if (!dinsCodi && linia.startsWith('## ')) apartats.push(`${fitxer}:${i + 1}`);
	});
	return { fitxer, apartats };
}
