// Llista dels fitxers que es poden editar (capítols, temes i assignatures). La pot demanar
// qualsevol usuari amb sessió: és l'arbre de fitxers de /editor, també en mode «proposa».
import type { APIRoute } from 'astro';
import { ambSessio } from '../../../lib/editor/api';
import { json } from '../../../lib/servidor';

export const prerender = false;

export const GET: APIRoute = (context) => ambSessio(context, async (github) => json({ fitxers: await github.fitxers() }));
