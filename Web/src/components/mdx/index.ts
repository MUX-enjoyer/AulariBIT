// Components que es poden fer servir a qualsevol capítol MDX sense importar-los.
// La pàgina del capítol els passa a <Content components={...} />.
import Nota from './Nota.astro';
import Compte from './Compte.astro';
import IdeaClau from './IdeaClau.astro';
import Eina from './Eina.astro';
import Definicio from './Definicio.astro';
import Exemple from './Exemple.astro';
import Exercici from './Exercici.astro';
import Solucio from './Solucio.astro';
import Plegat from './Plegat.astro';
import FiguraDossier from './FiguraDossier.astro';
import Costat from './Costat.astro';
import Figura from './Figura.astro';
import Boto from './Boto.astro';
import DibuixPila from './DibuixPila.astro';
import DibuixCua from './DibuixCua.astro';
import DibuixCrides from './DibuixCrides.astro';
import DibuixCridesNiades from './DibuixCridesNiades.astro';
import DibuixPilaNodes from './DibuixPilaNodes.astro';
import DibuixCuaNodes from './DibuixCuaNodes.astro';
import DibuixLlistaNodes from './DibuixLlistaNodes.astro';
import DibuixLlista from './DibuixLlista.astro';
import DibuixArbre from './DibuixArbre.astro';
import DibuixEnllac from './DibuixEnllac.astro';
import DibuixMemoria from './DibuixMemoria.astro';
import DibuixVector from './DibuixVector.astro';
import DibuixFilaMemoria from './DibuixFilaMemoria.astro';
import DibuixCompilacio from './DibuixCompilacio.astro';
import DibuixMake from './DibuixMake.astro';
import DibuixNodes from './DibuixNodes.astro';
import DibuixMap from './DibuixMap.astro';
import PasAPas from './PasAPas.astro';
import Pas from './Pas.astro';
import DibuixCronograma from './DibuixCronograma.astro';
import DibuixTdg from './DibuixTdg.astro';
import DibuixIteracions from './DibuixIteracions.astro';
import DibuixMatriu from './DibuixMatriu.astro';
import DibuixRecursio from './DibuixRecursio.astro';
import DibuixCorba from './DibuixCorba.astro';
import DibuixCaches from './DibuixCaches.astro';
import DibuixNuma from './DibuixNuma.astro';
import DibuixModuls from './DibuixModuls.astro';
import DibuixClasse from './DibuixClasse.astro';
import DibuixObjectes from './DibuixObjectes.astro';
import DibuixCaixes from './DibuixCaixes.astro';
import Tria from './exercicis/Tria.astro';
import Escriu from './exercicis/Escriu.astro';
import Omple from './exercicis/Omple.astro';
import Relaciona from './exercicis/Relaciona.astro';
import Classifica from './exercicis/Classifica.astro';
import Ordena from './exercicis/Ordena.astro';
import Assenyala from './exercicis/Assenyala.astro';
import Obert from './exercicis/Obert.astro';
import Opcio from './exercicis/Opcio.astro';
import Peca from './exercicis/Peca.astro';
import Grup from './exercicis/Grup.astro';
import Explicacio from './exercicis/Explicacio.astro';
import Justificacio from './exercicis/Justificacio.astro';
import { PER_COMPONENT } from '../interactius/registre';

export const componentsMdx = {
	Nota,
	Compte,
	IdeaClau,
	Eina,
	Definicio,
	Exemple,
	Exercici,
	Solucio,
	Plegat,
	FiguraDossier,
	Costat,
	Figura,
	Boto,
	DibuixPila,
	DibuixCua,
	DibuixCrides,
	DibuixCridesNiades,
	DibuixPilaNodes,
	DibuixCuaNodes,
	DibuixLlistaNodes,
	DibuixLlista,
	DibuixArbre,
	DibuixEnllac,
	DibuixMemoria,
	DibuixVector,
	DibuixFilaMemoria,
	DibuixCompilacio,
	DibuixMake,
	DibuixNodes,
	DibuixMap,
	PasAPas,
	Pas,
	DibuixCronograma,
	DibuixTdg,
	DibuixIteracions,
	DibuixMatriu,
	DibuixRecursio,
	DibuixCorba,
	DibuixCaches,
	DibuixNuma,
	DibuixModuls,
	DibuixClasse,
	DibuixObjectes,
	DibuixCaixes,
	// Exercicis interactius (capítols de pràctica)
	Tria,
	Escriu,
	Omple,
	Relaciona,
	Classifica,
	Ordena,
	Assenyala,
	Obert,
	Opcio,
	Peca,
	Grup,
	Explicacio,
	Justificacio,
	...PER_COMPONENT,
};
