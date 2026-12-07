// Els canvis que encara no has publicat (ni enviat a revisió) es guarden sols al navegador
// (localStorage), un per fitxer. Si tanques la pestanya, se't penja l'ordinador o caduca la sessió,
// en tornar a obrir el fitxer hi són. Només viuen en aquest navegador: no van enlloc més.
//
// Es guarda el fitxer sencer tal com es publicaria i el sha de la versió de la qual surt: si el
// fitxer ha canviat a la web pel mig, l'editor ho avisa abans de recuperar-lo.

export interface Esborrany {
	cami: string;
	/** El sha del fitxer quan el vas obrir (null: un capítol nou, que encara no existeix) */
	sha: string | null;
	/** El fitxer sencer, amb la capçalera */
	text: string;
	/** Quan es va guardar (ms) */
	hora: number;
	/** Si surt d'una proposta (en revisar-la o en corregir-la), quina */
	proposta?: number;
}

const PREFIX = 'editor-esborrany:';

/** La clau d'un esborrany: el camí i, si n'hi ha, la proposta */
export const clau = (cami: string, proposta?: number) => `${PREFIX}${cami}${proposta ? `#${proposta}` : ''}`;

type Magatzem = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>;

function magatzem(): Magatzem | null {
	try {
		const m = globalThis.localStorage ?? null;
		if (m) mouEsborranysVells(m);
		return m;
	} catch {
		return null;
	}
}

/** Abans, els capítols eren a Apunts/ i ara són a Material/: els esborranys vells passen al camí nou */
export function mouEsborranysVells(m: Magatzem) {
	const vell = `${PREFIX}Apunts/`;
	const claus: string[] = [];
	for (let i = 0; i < m.length; i++) {
		const k = m.key(i);
		if (k?.startsWith(vell)) claus.push(k);
	}
	for (const k of claus) {
		try {
			const e = JSON.parse(m.getItem(k) ?? '') as Esborrany;
			e.cami = e.cami.replace(/^Apunts\//, 'Material/');
			m.setItem(`${PREFIX}Material/${k.slice(vell.length)}`, JSON.stringify(e));
		} catch {}
		m.removeItem(k);
	}
}

export function guardaEsborrany(e: Esborrany, m: Magatzem | null = magatzem()): boolean {
	try {
		m?.setItem(clau(e.cami, e.proposta), JSON.stringify(e));
		return Boolean(m);
	} catch {
		// Ple o bloquejat: l'editor continua, però avisa que no queda guardat
		return false;
	}
}

export function llegeixEsborrany(cami: string, proposta?: number, m: Magatzem | null = magatzem()): Esborrany | null {
	try {
		const cru = m?.getItem(clau(cami, proposta));
		if (!cru) return null;
		const e = JSON.parse(cru) as Esborrany;
		return typeof e?.text === 'string' && e.cami === cami ? e : null;
	} catch {
		return null;
	}
}

export function esborraEsborrany(cami: string, proposta?: number, m: Magatzem | null = magatzem()) {
	try {
		m?.removeItem(clau(cami, proposta));
	} catch {}
}

/** Tots els esborranys d'aquest navegador (els de les propostes, no: van amb la proposta) */
export function totsElsEsborranys(m: Magatzem | null = magatzem()): Esborrany[] {
	const llista: Esborrany[] = [];
	try {
		if (!m) return llista;
		for (let i = 0; i < m.length; i++) {
			const k = m.key(i);
			if (!k?.startsWith(PREFIX) || k.includes('#')) continue;
			const e = llegeixEsborrany(k.slice(PREFIX.length), undefined, m);
			if (e) llista.push(e);
		}
	} catch {}
	return llista;
}

const rellotge = new Intl.DateTimeFormat('ca-ES', { hour: '2-digit', minute: '2-digit' });
const diaIHora = new Intl.DateTimeFormat('ca-ES', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

/** «fa un moment», «fa 5 minuts», «avui a les 18:40», «el 3 de novembre a les 18:40» */
export function quanFa(hora: number, ara = Date.now()): string {
	const s = Math.round((ara - hora) / 1000);
	if (s < 45) return 'fa un moment';
	const min = Math.round(s / 60);
	if (min < 60) return min === 1 ? 'fa un minut' : `fa ${min} minuts`;
	const d = new Date(hora);
	if (d.toDateString() === new Date(ara).toDateString()) return `avui a les ${rellotge.format(d)}`;
	return `el ${diaIHora.format(d).replace(/,? a les|,/, ' a les')}`;
}
