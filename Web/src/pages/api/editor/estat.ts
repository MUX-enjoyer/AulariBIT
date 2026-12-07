// Com va la publicació: la del commit que s'acaba de fer (?commit=<sha>) o, si no, l'última
// (el workflow desplega.yml de main).
import type { APIRoute } from 'astro';
import { ambEditor } from '../../../lib/editor/api';
import { json } from '../../../lib/servidor';

export const prerender = false;

export const GET: APIRoute = (context) =>
	ambEditor(context, async (github) => json({ publicacio: await github.publicacio(context.url.searchParams.get('commit') ?? undefined) }));
