// Un fitxer adjunt d'una contribució. Segueix el fil: si és públic, el veu tothom (també sense
// compte); si és privat, només qui la va enviar i els editors, i a qualsevol altre li responem 404,
// perquè saber que el fitxer existeix tampoc no és cosa seva.
// La clau d'R2 surt de la base de dades, mai de l'adreça.
import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { bd } from '../../../lib/acces';
import { adjunts } from '../../../lib/bd/esquema';
import { contribucio, nomSegur } from '../../../lib/contribucions';
import { db, esEditor, noTrobat, usuariActual } from '../../../lib/servidor';

export const prerender = false;

export const GET: APIRoute = async ({ cookies, params, url }) => {
	const id = Number(params.id);
	if (!Number.isInteger(id) || id <= 0) return noTrobat(url);

	const [fila] = await bd(db())
		.select({ contribucio: adjunts.contribucio, clau: adjunts.clau, nom: adjunts.nom, tipus: adjunts.tipus })
		.from(adjunts)
		.where(eq(adjunts.id, id))
		.limit(1);
	if (!fila) return noTrobat(url);

	const pare = await contribucio(db(), fila.contribucio);
	if (!pare) return noTrobat(url);
	if (!pare.public) {
		const usuari = await usuariActual(cookies);
		if (!usuari || (pare.usuari !== usuari.id && !esEditor(usuari.correu))) return noTrobat(url);
	}

	const bucket: R2Bucket | undefined = env.ADJUNTS;
	const objecte = bucket ? await bucket.get(fila.clau) : null;
	if (!objecte) return noTrobat(url);

	// Tot s'obre al navegador (en una pestanya nova): PDF i imatges tal com són, i el text (també
	// el Markdown) com a text pla, perquè no s'interpreti res. El que no coneixem, es baixa.
	const esText = fila.tipus === 'text/plain' || fila.tipus === 'text/markdown';
	const dins = esText || fila.tipus === 'application/pdf' || fila.tipus.startsWith('image/');
	const nom = nomSegur(fila.nom);
	return new Response(objecte.body, {
		headers: {
			'content-type': esText ? 'text/plain; charset=utf-8' : fila.tipus,
			'content-disposition': `${dins ? 'inline' : 'attachment'}; filename="${nom}"`,
			// El navegador el pot guardar una estona: la imatge en gran és la mateixa que la miniatura
			'cache-control': 'private, max-age=3600',
			'x-content-type-options': 'nosniff',
		},
	});
};
