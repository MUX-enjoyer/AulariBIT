// Validació del camí on tornar després d'entrar (separat de servidor.ts perquè es pugui provar).

/**
 * On anar després d'entrar, si no s'ha demanat enlloc concret: el teu compte, que és on tens la
 * motxilla amb les assignatures. Qui vulgui tornar a una pàgina concreta ho diu amb «?torna=».
 */
export const DESTI_PER_DEFECTE = '/compte';

/**
 * On tornar després d'entrar: només camins interns de la mateixa web, i només amb els caràcters
 * que fan servir les rutes (lletres, xifres, «-», «_» i «/»). Res de «//», tabuladors ni salts de
 * línia, que el navegador podria convertir en una adreça d'una altra web. Darrere del camí hi pot
 * anar una consulta senzilla («?tipus=error&capitol=par/a/b»), perquè el formulari de
 * el Fòrum torni omplert: el camí ja ha fixat que es queda a la web.
 * El que no serveix no és un error: se'n va al compte, com si no s'hagués demanat res.
 */
export function camiDeTornada(valor: unknown): string {
	if (typeof valor !== 'string' || !/^\/(?!\/)[A-Za-z0-9_\-/]*(\?[A-Za-z0-9_\-=&%./]*)?$/.test(valor) || valor.length > 200) return DESTI_PER_DEFECTE;
	// Tornar a les pàgines d'entrar o a l'API no té sentit (i seria un bucle)
	if (valor.startsWith('/login') || valor.startsWith('/entra') || valor.startsWith('/api/')) return DESTI_PER_DEFECTE;
	return valor;
}
