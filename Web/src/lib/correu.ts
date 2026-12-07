// Enviament de correus. Tot passa per aquest fitxer: canviar de proveïdor vol dir tocar només això.
// Ara: Brevo, per la seva API HTTP, amb el secret BREVO_API_KEY.
// Sense clau (en local) no s'envia res: l'enllaç i el codi surten a la consola del servidor.

const REMITENT = { name: 'AulariBIT', email: 'acces@aularibit.cat' };

export interface CorreuAcces {
	correu: string;
	enllac: string;
	codi: string;
}

/** Envia el correu d'accés. Retorna true si s'ha enviat (o mostrat a la consola, en local). */
export async function enviaCorreuAcces(dades: CorreuAcces, clau: string | undefined): Promise<boolean> {
	if (!clau) {
		console.log(`\n[correu d'accés] Per a ${dades.correu}\n  Enllaç: ${dades.enllac}\n  Codi: ${dades.codi}\n`);
		return true;
	}
	const resposta = await fetch('https://api.brevo.com/v3/smtp/email', {
		method: 'POST',
		headers: { 'api-key': clau, 'content-type': 'application/json', accept: 'application/json' },
		body: JSON.stringify({
			sender: REMITENT,
			to: [{ email: dades.correu }],
			subject: `${dades.codi} és el teu codi per entrar a AulariBIT`,
			htmlContent: html(dades),
			textContent: text(dades),
			tags: ['acces'],
		}),
	});
	if (!resposta.ok) {
		console.error(`[correu] Brevo ha respost ${resposta.status}: ${await resposta.text()}`);
		return false;
	}
	return true;
}

export function text({ enllac, codi }: CorreuAcces): string {
	return [
		'Hola!',
		'',
		'Per entrar a AulariBIT, obre aquest enllaç:',
		enllac,
		'',
		`O escriu aquest codi a la pàgina d'entrada: ${codi}`,
		'',
		"L'enllaç i el codi són el mateix accés: en gastar-ne un, l'altre ja no serveix. Caduquen d'aquí a 15 minuts.",
		'',
		'Si no has demanat entrar, no cal que facis res.',
		'',
		'AulariBIT · https://aularibit.cat',
		'AulariBIT és un projecte independent de la FIB i la UPC.',
	].join('\n');
}

const escapa = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function html({ enllac, codi }: CorreuAcces): string {
	const e = escapa(enllac);
	return `<!doctype html>
<html lang="ca">
<body style="margin:0;padding:0;background:#FBF7F2;font-family:'IBM Plex Sans',Arial,sans-serif;color:#2E2A6B">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FBF7F2">
<tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px">
<tr><td style="font-size:26px;font-weight:700;padding-bottom:24px">Aulari<span style="color:#FF6C4A">BIT</span></td></tr>
<tr><td style="font-size:16px;line-height:1.6;padding-bottom:24px">Hola! Per entrar a AulariBIT, prem el botó:</td></tr>
<tr><td style="padding-bottom:28px"><a href="${e}" style="display:inline-block;background:#FF6C4A;color:#2E2A6B;font-weight:700;font-size:16px;text-decoration:none;padding:12px 28px">Entra a AulariBIT</a></td></tr>
<tr><td style="font-size:16px;line-height:1.6;padding-bottom:8px">O escriu aquest codi a la pàgina d'entrada:</td></tr>
<tr><td style="font-family:'JetBrains Mono',Consolas,monospace;font-size:32px;font-weight:700;letter-spacing:6px;padding-bottom:28px">${codi}</td></tr>
<tr><td style="font-size:14px;line-height:1.6;color:#5C5891;padding-bottom:8px">L'enllaç i el codi són el mateix accés: en gastar-ne un, l'altre ja no serveix. Caduquen d'aquí a 15 minuts.</td></tr>
<tr><td style="font-size:14px;line-height:1.6;color:#5C5891;padding-bottom:32px">Si no has demanat entrar, no cal que facis res.</td></tr>
<tr><td style="font-size:12px;color:#5C5891;border-top:1px solid #D9D4EA;padding-top:16px">AulariBIT és un projecte independent de la FIB i la UPC.</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

// Correu de benvinguda ---------------------------------------------------
// S'envia una sola vegada: la primera que algú entra i se li crea el compte.

export interface CorreuBenvinguda {
	correu: string;
	/** Origen dels enllaços: origenWeb(url) */
	origen: string;
}

/** Envia el correu de benvinguda. Retorna true si s'ha enviat (o mostrat a la consola, en local). */
export async function enviaCorreuBenvinguda(dades: CorreuBenvinguda, clau: string | undefined): Promise<boolean> {
	if (!clau) {
		console.log(`\n[correu de benvinguda] Per a ${dades.correu}\n  Compte: ${dades.origen}/compte\n`);
		return true;
	}
	const resposta = await fetch('https://api.brevo.com/v3/smtp/email', {
		method: 'POST',
		headers: { 'api-key': clau, 'content-type': 'application/json', accept: 'application/json' },
		body: JSON.stringify({
			sender: REMITENT,
			to: [{ email: dades.correu }],
			subject: 'Ja tens compte a AulariBIT',
			htmlContent: htmlBenvinguda(dades),
			textContent: textBenvinguda(dades),
			tags: ['benvinguda'],
		}),
	});
	if (!resposta.ok) {
		console.error(`[correu] Brevo ha respost ${resposta.status}: ${await resposta.text()}`);
		return false;
	}
	return true;
}

export function textBenvinguda({ origen }: CorreuBenvinguda): string {
	return [
		'Hola!',
		'',
		'Ja tens compte a AulariBIT. Amb el compte pots:',
		'',
		'- Marcar els capítols que ja has fet i veure per on anaves.',
		'- Triar les assignatures que curses, per tenir-les a mà.',
		'- Proposar millores al text d’un capítol quan hi vegis res a arreglar.',
		'- Col·laborar: escriure capítols, compartir material o preguntar un dubte.',
		'',
		`El teu compte: ${origen}/compte`,
		`Fòrum: ${origen}/forum`,
		'',
		'El contingut continua sent gratuït i obert, amb compte o sense.',
		'',
		'AulariBIT · https://aularibit.cat',
		'AulariBIT és un projecte independent de la FIB i la UPC.',
	].join('\n');
}

export function htmlBenvinguda({ origen }: CorreuBenvinguda): string {
	const o = escapa(origen);
	return pagina(`
<tr><td style="font-size:16px;line-height:1.6;padding-bottom:16px">Hola! Ja tens compte a AulariBIT. Amb el compte pots:</td></tr>
<tr><td style="font-size:16px;line-height:1.6;padding-bottom:24px">
<table role="presentation" cellpadding="0" cellspacing="0">
<tr><td style="padding-bottom:8px">Marcar els capítols que ja has fet i veure per on anaves.</td></tr>
<tr><td style="padding-bottom:8px">Triar les assignatures que curses, per tenir-les a mà.</td></tr>
<tr><td style="padding-bottom:8px">Proposar millores al text d'un capítol quan hi vegis res a arreglar.</td></tr>
<tr><td>Col·laborar: escriure capítols, compartir material o preguntar un dubte.</td></tr>
</table>
</td></tr>
<tr><td style="padding-bottom:16px"><a href="${o}/compte" style="display:inline-block;background:#FF6C4A;color:#2E2A6B;font-weight:700;font-size:16px;text-decoration:none;padding:12px 28px">Vés al teu compte</a></td></tr>
<tr><td style="font-size:16px;line-height:1.6;padding-bottom:28px">I si vols donar-hi un cop de mà: <a href="${o}/forum" style="color:#2E2A6B">col·labora amb AulariBIT</a>.</td></tr>
<tr><td style="font-size:14px;line-height:1.6;color:#5C5891;padding-bottom:32px">El contingut continua sent gratuït i obert, amb compte o sense.</td></tr>`);
}

// Avís a la safata de l'editor ------------------------------------------
// Hi arriben les contribucions del Fòrum i les propostes d'edició dels capítols.

export type MenaSafata = 'contribucio' | 'proposta';

export interface CorreuSafata {
	/** Què ha arribat: una contribució del formulari o una proposta d'edició */
	mena: MenaSafata;
	/** Correu de qui l'ha enviada */
	de: string;
	assumpte: string;
	/** Context: el tipus de contribució («Un dubte») o el camí del fitxer de la proposta */
	detall?: string;
	/** Origen dels enllaços: origenWeb(url) */
	origen: string;
}

const NOM_MENA: Record<MenaSafata, string> = { contribucio: 'contribució', proposta: 'proposta' };
/** On es gestiona cada cosa: les contribucions, al Fòrum; les propostes, al taulell */
const DESTI_MENA: Record<MenaSafata, string> = { contribucio: '/forum?e=pendent#comunitat', proposta: '/admin' };

/**
 * Avisa el primer correu d'EDITORS que hi ha una cosa nova a la safata. `editors` és el valor
 * d'env.EDITORS tal qual (separat per comes); si no hi ha ningú, no s'envia res i retorna false.
 */
export async function enviaCorreuSafata(dades: CorreuSafata, clau: string | undefined, editors: string | undefined): Promise<boolean> {
	const destinatari = (editors ?? '')
		.split(',')
		.map((c) => c.trim())
		.filter(Boolean)[0];
	if (!destinatari) return false;
	const assumpte = `Safata: ${NOM_MENA[dades.mena]} nova de ${dades.de}`;
	if (!clau) {
		console.log(`\n[correu de safata] Per a ${destinatari}\n  ${assumpte}\n  ${dades.assumpte}\n`);
		return true;
	}
	const resposta = await fetch('https://api.brevo.com/v3/smtp/email', {
		method: 'POST',
		headers: { 'api-key': clau, 'content-type': 'application/json', accept: 'application/json' },
		body: JSON.stringify({
			sender: REMITENT,
			to: [{ email: destinatari }],
			subject: assumpte,
			htmlContent: htmlSafata(dades),
			textContent: textSafata(dades),
			tags: ['safata'],
		}),
	});
	if (!resposta.ok) {
		console.error(`[correu] Brevo ha respost ${resposta.status}: ${await resposta.text()}`);
		return false;
	}
	return true;
}

export function textSafata({ mena, de, assumpte, detall, origen }: CorreuSafata): string {
	return [
		`Hi ha una ${NOM_MENA[mena]} nova a la safata.`,
		'',
		`De: ${de}`,
		`Assumpte: ${assumpte}`,
		...(detall ? [`Context: ${detall}`] : []),
		'',
		`${origen}${DESTI_MENA[mena]}`,
		'',
		'AulariBIT · https://aularibit.cat',
	].join('\n');
}

export function htmlSafata({ mena, de, assumpte, detall, origen }: CorreuSafata): string {
	const o = escapa(origen);
	const fila = (etiqueta: string, valor: string) =>
		`<tr><td style="font-size:15px;line-height:1.6;padding-bottom:6px"><span style="color:#5C5891">${etiqueta}:</span> ${escapa(valor)}</td></tr>`;
	return pagina(`
<tr><td style="font-size:16px;line-height:1.6;padding-bottom:20px">Hi ha una ${NOM_MENA[mena]} nova a la safata.</td></tr>
<tr><td style="padding-bottom:28px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${fila('De', de)}
${fila('Assumpte', assumpte)}
${detall ? fila('Context', detall) : ''}
</table>
</td></tr>
<tr><td style="padding-bottom:32px"><a href="${o}${DESTI_MENA[mena]}" style="display:inline-block;background:#FF6C4A;color:#2E2A6B;font-weight:700;font-size:16px;text-decoration:none;padding:12px 28px">Obre la safata</a></td></tr>`);
}

/** L'embolcall dels correus nous: el mateix aspecte que el d'accés, amb el cos a dins. */
function pagina(cos: string): string {
	return `<!doctype html>
<html lang="ca">
<body style="margin:0;padding:0;background:#FBF7F2;font-family:'IBM Plex Sans',Arial,sans-serif;color:#2E2A6B">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FBF7F2">
<tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px">
<tr><td style="font-size:26px;font-weight:700;padding-bottom:24px">Aulari<span style="color:#FF6C4A">BIT</span></td></tr>${cos}
<tr><td style="font-size:12px;color:#5C5891;border-top:1px solid #D9D4EA;padding-top:16px">AulariBIT és un projecte independent de la FIB i la UPC.</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

// Correu lliure a contacte@ ------------------------------------------------
// El pop-up «Per a qualsevol altra cosa» del Fòrum. Sempre va a la mateixa bústia: el
// destinatari no el tria qui escriu. El remitent és el de la web, i qui escriu va a «Respon a».

export const BUSTIA_CONTACTE = 'contacte@aularibit.cat';

export interface CorreuContacte {
	/** Correu de qui escriu (ja validat) */
	de: string;
	assumpte: string;
	missatge: string;
	adjunts: { nom: string; contingut: ArrayBuffer }[];
}

/** Base64 d'un fitxer, a trossos perquè no peti amb els grans */
function base64(dades: ArrayBuffer): string {
	const bytes = new Uint8Array(dades);
	let binari = '';
	for (let i = 0; i < bytes.length; i += 0x8000) binari += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
	return btoa(binari);
}

export async function enviaCorreuContacte(dades: CorreuContacte, clau: string | undefined): Promise<boolean> {
	const assumpte = `[Web] ${dades.assumpte}`;
	const text = `${dades.missatge}\n\n—\nEnviat des d'aularibit.cat/forum per ${dades.de}`;
	if (!clau) {
		console.log(`\n[correu de contacte] De ${dades.de} per a ${BUSTIA_CONTACTE}\n  ${assumpte}\n  ${dades.adjunts.length} adjunts\n${text}\n`);
		return true;
	}
	const resposta = await fetch('https://api.brevo.com/v3/smtp/email', {
		method: 'POST',
		headers: { 'api-key': clau, 'content-type': 'application/json', accept: 'application/json' },
		body: JSON.stringify({
			sender: REMITENT,
			to: [{ email: BUSTIA_CONTACTE }],
			replyTo: { email: dades.de },
			subject: assumpte,
			textContent: text,
			...(dades.adjunts.length ? { attachment: dades.adjunts.map((a) => ({ name: a.nom, content: base64(a.contingut) })) } : {}),
			tags: ['contacte'],
		}),
	});
	if (!resposta.ok) {
		console.error(`[correu] Brevo ha respost ${resposta.status}: ${await resposta.text()}`);
		return false;
	}
	return true;
}
