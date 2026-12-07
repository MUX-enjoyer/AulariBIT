// Protocols de coherència de cache amb snooping i invalidació (MSI i MESI), per a una
// sola línia de memòria compartida per n processadors. Sense res de pantalla: el dibuix és
// a components/interactius/Coherencia.astro i les proves a proves/algorismes.test.ts.

export type Estat = 'M' | 'E' | 'S' | 'I';
export type Protocol = 'MSI' | 'MESI';
export type Transaccio = 'BusRd' | 'BusRdX' | 'BusUpgr';

export interface Esdeveniment {
	tipus: 'lectura' | 'escriptura';
	cpu: number;
	/** La línia ja era a la cache (en un estat vàlid) */
	encert: boolean;
	/** Transacció al bus, si n'hi ha */
	bus: Transaccio | null;
	/** Processador que ha fet Flush (escriure a memòria la línia modificada) */
	flush: number | null;
	/** Processadors que han invalidat la seva còpia, amb l'estat que tenien */
	invalidats: { cpu: number; abans: Estat }[];
	/** Processadors que han passat a S per culpa d'aquesta lectura, amb l'estat que tenien */
	degradats: { cpu: number; abans: Estat }[];
	abans: Estat;
	despres: Estat;
	/** Valor llegit o escrit */
	valor: number;
}

export class Coherencia {
	estats: Estat[];
	valors: (number | null)[];
	memoria = 0;
	comptes = { bus: 0, encerts: 0, fallades: 0, invalidacions: 0 };

	constructor(
		readonly protocol: Protocol,
		readonly n = 3,
	) {
		this.estats = Array(n).fill('I');
		this.valors = Array(n).fill(null);
	}

	private altres(i: number) {
		return [...Array(this.n).keys()].filter((j) => j !== i);
	}

	llegeix(i: number): Esdeveniment {
		const abans = this.estats[i];
		const e: Esdeveniment = { tipus: 'lectura', cpu: i, encert: abans !== 'I', bus: null, flush: null, invalidats: [], degradats: [], abans, despres: abans, valor: 0 };
		if (abans !== 'I') {
			this.comptes.encerts++;
			e.valor = this.valors[i]!;
			return e;
		}
		this.comptes.fallades++;
		this.comptes.bus++;
		e.bus = 'BusRd';
		for (const j of this.altres(i)) {
			if (this.estats[j] === 'M') {
				this.memoria = this.valors[j]!;
				e.flush = j;
			}
			if (this.estats[j] === 'M' || this.estats[j] === 'E') {
				e.degradats.push({ cpu: j, abans: this.estats[j] });
				this.estats[j] = 'S';
			}
		}
		const hiHaCopies = this.altres(i).some((j) => this.estats[j] !== 'I');
		this.estats[i] = this.protocol === 'MESI' && !hiHaCopies ? 'E' : 'S';
		this.valors[i] = this.memoria;
		e.despres = this.estats[i];
		e.valor = this.memoria;
		return e;
	}

	escriu(i: number): Esdeveniment {
		const abans = this.estats[i];
		// Valor que veu el processador abans d'escriure (el seu, el de qui el tingui modificat o el de memòria)
		const actual =
			abans !== 'I'
				? this.valors[i]!
				: (this.altres(i)
						.map((j) => (this.estats[j] === 'M' ? this.valors[j] : null))
						.find((v) => v !== null) ?? this.memoria);
		const nou = actual + 1;
		const e: Esdeveniment = { tipus: 'escriptura', cpu: i, encert: abans !== 'I', bus: null, flush: null, invalidats: [], degradats: [], abans, despres: 'M', valor: nou };
		if (abans === 'M' || abans === 'E') {
			// M: ja la té en exclusiva i modificada. E (MESI): passa a M sense dir res al bus.
			this.comptes.encerts++;
		} else {
			if (abans === 'S') this.comptes.encerts++;
			else this.comptes.fallades++;
			this.comptes.bus++;
			e.bus = abans === 'S' ? 'BusUpgr' : 'BusRdX';
			for (const j of this.altres(i)) {
				if (this.estats[j] === 'M') {
					this.memoria = this.valors[j]!;
					e.flush = j;
				}
				if (this.estats[j] !== 'I') {
					e.invalidats.push({ cpu: j, abans: this.estats[j] });
					this.comptes.invalidacions++;
				}
				this.estats[j] = 'I';
				this.valors[j] = null;
			}
		}
		this.estats[i] = 'M';
		this.valors[i] = nou;
		return e;
	}

	/** La memòria té el valor bo si ningú té la línia modificada */
	get memoriaAlDia() {
		return !this.estats.includes('M');
	}
}
