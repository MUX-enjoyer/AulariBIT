// /llms.txt: l'índex de la web per a les IA (https://llmstxt.org)
import type { APIRoute } from 'astro';
import { llmsTxt } from '../lib/llms';

export const prerender = true;

export const GET: APIRoute = async () =>
	new Response(await llmsTxt(), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
