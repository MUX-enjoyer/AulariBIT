// Text pla de l'usuari (missatges del Fòrum) amb les adreces http/https convertides en enllaços.
// Tot el text s'escapa: l'HTML que escrigui l'usuari surt tal qual, com a lletres. Només es fan
// enllaços les adreces que comencen per http:// o https:// (res de javascript: ni cap altre
// esquema), i la puntuació del final («.», «,», «)»…) es queda fora de l'enllaç. Els salts de
// línia no es toquen (els mostra el CSS amb white-space: pre-wrap).
// No porta cap dependència: es pot fer servir igual al servidor i al navegador.

const escapa = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// Una adreça s'acaba al primer espai, a les cometes o als angles
const ADRECA = /\bhttps?:\/\/[^\s<>"'`]+/gi;
// Puntuació que, al final, és de la frase i no de l'adreça
const PUNTUACIO_FINAL = '.,;:!?»”’)]}*';

/** Treu la puntuació del final; un «)» es queda si tanca un «(» de dins de l'adreça (Viquipèdia) */
function retalla(adreca: string): string {
	let a = adreca;
	while (a && PUNTUACIO_FINAL.includes(a[a.length - 1])) {
		if (a.endsWith(')') && a.split('(').length >= a.split(')').length) break;
		a = a.slice(0, -1);
	}
	return a;
}

/** És una adreça web de debò (amb servidor), i no només «https://»? */
function valida(adreca: string): boolean {
	try {
		const u = new URL(adreca);
		return (u.protocol === 'http:' || u.protocol === 'https:') && u.hostname.length > 0;
	} catch {
		return false;
	}
}

/** El text escapat, amb les adreces http/https dins de <a>. Per posar-lo amb set:html. */
export function textAmbEnllacos(text: string): string {
	let html = '';
	let fins = 0;
	for (const m of text.matchAll(ADRECA)) {
		const inici = m.index;
		const adreca = retalla(m[0]);
		if (!valida(adreca)) continue;
		html += escapa(text.slice(fins, inici));
		html += `<a href="${escapa(adreca)}" target="_blank" rel="noopener noreferrer nofollow ugc">${escapa(adreca)}</a>`;
		fins = inici + adreca.length;
	}
	return html + escapa(text.slice(fins));
}
