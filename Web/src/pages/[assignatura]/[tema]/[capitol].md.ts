// /pro2/arbres/arbres-binaris.md: el capítol en Markdown, per a les IA (enllaçat des de /llms.txt)
import type { APIRoute } from 'astro';
import { assignaturesAmbText, capitolsAmbText, capitolEnMarkdown } from '../../../lib/llms';
import type { AssignaturaAmbTemes, Capitol, Tema } from '../../../lib/contingut';

export const prerender = true;

export async function getStaticPaths() {
	return (await assignaturesAmbText()).flatMap((a) =>
		capitolsAmbText(a).map(({ t, c }) => ({ params: { assignatura: a.slug, tema: t.slug, capitol: c.slug }, props: { a, t, c } })),
	);
}

export const GET: APIRoute = ({ props }) => {
	const { a, t, c } = props as { a: AssignaturaAmbTemes; t: Tema; c: Capitol };
	return new Response(capitolEnMarkdown(a, t, c), { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
};
