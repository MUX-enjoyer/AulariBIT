// El correu de benvinguda, el primer cop que algú es fa el compte.
// Viu aquí perquè els dos camins d'entrada (l'enllaç del correu i el codi de 6 xifres) hi arribin
// igual, i perquè la condició de «primera vegada» sigui en un sol lloc.
import type { AstroCookies } from 'astro';
import { reclamaBenvinguda } from './acces';
import { enviaCorreuBenvinguda } from './correu';
import { perfil } from './compte';
import { clauBrevo, db, enSegonPla, origenWeb, usuariActual } from './servidor';

/**
 * Si a aquest usuari li toca la benvinguda, l'hi envia (després de respondre, perquè entrar no
 * s'hagi d'esperar). Torna si és el primer cop (llavors qui crida el porta a /benvinguda, a triar
 * l'àlies, els avisos i les assignatures). No pot fallar cap a fora: un correu que no surt no ha
 * d'impedir que algú entri.
 */
export async function benvingudaSiCal(cookies: AstroCookies, locals: object, url: URL): Promise<boolean> {
	try {
		const usuari = await usuariActual(cookies);
		if (!usuari) return false;
		// No és el primer cop: només hi torna si encara no té àlies (els comptes d'abans que fos obligatori)
		if (!(await reclamaBenvinguda(db(), usuari.id))) return !(await perfil(db(), usuari.id))?.alies;
		await enSegonPla(locals, enviaCorreuBenvinguda({ correu: usuari.correu, origen: origenWeb(url) }, clauBrevo()));
		return true;
	} catch (e) {
		console.error('[benvinguda]', e);
		return false;
	}
}

/** On s'ha d'anar després d'entrar: el primer cop, a /benvinguda (que després et torna on anaves) */
export function desti(primerCop: boolean, torna: string): string {
	return primerCop ? `/benvinguda${torna !== '/' ? `?torna=${encodeURIComponent(torna)}` : ''}` : torna;
}
