// Totes les eines interactives, pel nom que es fa servir al frontmatter («interactius»)
// i pel nom de component que es fa servir dins dels MDX (<Amdahl />, <GrafTasques />…).
import type { NomInteractiu } from '../../lib/interactius';
import Amdahl from './Amdahl.astro';
import GrafTasques from './GrafTasques.astro';
import Descomposicio from './Descomposicio.astro';
import Coherencia from './Coherencia.astro';
import Carrera from './Carrera.astro';
import ArbreRecursiu from './ArbreRecursiu.astro';
import Sincronitzacio from './Sincronitzacio.astro';
import Granularitat from './Granularitat.astro';
import FirstTouch from './FirstTouch.astro';
import Bits from './Bits.astro';
import Ordenacio from './Ordenacio.astro';
import ArbreBinari from './ArbreBinari.astro';
import Grafs from './Grafs.astro';
import TeoremaMestre from './TeoremaMestre.astro';
import TaulaHash from './TaulaHash.astro';
import Heap from './Heap.astro';
import Boolea from './Boolea.astro';
import Reines from './Reines.astro';
import PilaCua from './PilaCua.astro';
import Creixement from './Creixement.astro';
import Escalabilitat from './Escalabilitat.astro';
import Depend from './Depend.astro';
import Moore from './Moore.astro';
import PilaCrides from './PilaCrides.astro';
import TracadorInvariant from './TracadorInvariant.astro';
import MemoriaPunters from './MemoriaPunters.astro';
import Diccionari from './Diccionari.astro';
import LlistaIterador from './LlistaIterador.astro';
import ProvaEstructura from './ProvaEstructura.astro';

export const PER_NOM = {
	amdahl: Amdahl,
	tdg: GrafTasques,
	descomposicio: Descomposicio,
	coherencia: Coherencia,
	carrera: Carrera,
	arbre: ArbreRecursiu,
	sincronitzacio: Sincronitzacio,
	granularitat: Granularitat,
	firsttouch: FirstTouch,
	bits: Bits,
	ordenacio: Ordenacio,
	'arbre-binari': ArbreBinari,
	grafs: Grafs,
	mestre: TeoremaMestre,
	hash: TaulaHash,
	heap: Heap,
	boolea: Boolea,
	reines: Reines,
	pilacua: PilaCua,
	creixement: Creixement,
	escalabilitat: Escalabilitat,
	depend: Depend,
	moore: Moore,
	crides: PilaCrides,
	'llista-iterador': LlistaIterador,
	'diccionari': Diccionari,
	'memoria': MemoriaPunters,
	'invariant': TracadorInvariant,
} satisfies Record<NomInteractiu, unknown>;

/** Per als MDX: <Amdahl />, <GrafTasques />… */
export const PER_COMPONENT = {
	Amdahl,
	GrafTasques,
	Descomposicio,
	Coherencia,
	Carrera,
	ArbreRecursiu,
	Sincronitzacio,
	Granularitat,
	FirstTouch,
	Bits,
	Ordenacio,
	ArbreBinari,
	Grafs,
	TeoremaMestre,
	TaulaHash,
	Heap,
	Boolea,
	Reines,
	PilaCua,
	Creixement,
	Escalabilitat,
	Depend,
	Moore,
	PilaCrides,
	TracadorInvariant,
	MemoriaPunters,
	Diccionari,
	LlistaIterador,
	ProvaEstructura,
};
