// Textos per a les IA (llms.txt, https://llmstxt.org): l'índex de la web i cada capítol en Markdown.
// Només hi va el que ja diuen la web i els apunts.
import { totesLesAssignatures, enPreparacio, PUBLICADES, type AssignaturaAmbTemes, type Capitol, type Tema } from './contingut';
import { textPla } from './text';

const WEB = 'https://aularibit.cat';
export const LEMA = 'Coneixement de qualitat, en català i accessible a tothom.';

/** Les assignatures amb algun capítol escrit: primer les publicades. */
export async function assignaturesAmbText(): Promise<AssignaturaAmbTemes[]> {
	const totes = await totesLesAssignatures();
	const ambText = totes.filter((a) => a.nRedactats > 0);
	return [...ambText.filter((a) => PUBLICADES.includes(a.sigla)), ...ambText.filter((a) => !PUBLICADES.includes(a.sigla))];
}

export const capitolsAmbText = (a: AssignaturaAmbTemes) =>
	a.temes.flatMap((t) => t.capitols.filter((c) => !enPreparacio(c) && (c.entrada.body ?? '').trim()).map((c) => ({ t, c })));

/** El capítol en Markdown: el títol, el resum i el text dels apunts (sense els import de l'MDX). */
export function capitolEnMarkdown(a: AssignaturaAmbTemes, t: Tema, c: Capitol): string {
	const d = c.entrada.data;
	const cos = (c.entrada.body ?? '').replace(/^import .*$/gm, '').trim();
	return [
		`# ${t.numero}.${c.numero} ${d.titol}`,
		'',
		`> ${textPla(d.resum)}`,
		'',
		`${a.entrada.data.nom} (${a.sigla}) · Tema ${t.numero}: ${t.titol} · ${WEB}${c.ruta}`,
		'',
		cos,
		'',
	].join('\n');
}

export async function llmsTxt(): Promise<string> {
	const linies = ['# AulariBIT', '', `> ${LEMA}`, ''];
	for (const a of await assignaturesAmbText()) {
		const d = a.entrada.data;
		linies.push(`## ${d.nom} (${a.sigla})`, '', d.descripcio.trim(), '', `- [${d.nom}](${WEB}${a.ruta})`);
		for (const { t, c } of capitolsAmbText(a)) {
			linies.push(`- [${t.numero}.${c.numero} ${c.titol}](${WEB}${c.ruta}.md): ${textPla(c.entrada.data.resum)}`);
		}
		linies.push('');
	}
	return linies.join('\n');
}
