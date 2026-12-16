// Catàleg dels components que es poden fer servir dins d'un capítol (src/components/mdx/index.ts),
// tal com els ensenya l'editor web: el menú «Insereix», el panell d'ajuda i l'autocompletat en
// escriure «<». Cada plantilla és un exemple mínim que funciona; el tros entre ⟨ ⟩ queda
// seleccionat després d'inserir-la, perquè el puguis sobreescriure directament.
//
// Si afegeixes un component a components/mdx/index.ts, afegeix-lo també aquí (una prova ho comprova).

export type GrupComponent = 'caixes' | 'exercicis' | 'figures' | 'pas-a-pas' | 'dibuixos' | 'altres';

export const NOMS_GRUPS: Record<GrupComponent, string> = {
	caixes: 'Caixes',
	exercicis: 'Exercicis',
	figures: 'Figures i codi',
	'pas-a-pas': 'Pas a pas',
	dibuixos: 'Dibuixos',
	altres: 'Altres',
};

export interface Component {
	nom: string;
	grup: GrupComponent;
	/** Què és, en una frase */
	descripcio: string;
	/** El que s'insereix. El tros entre ⟨ ⟩ queda seleccionat. */
	plantilla: string;
	/** Va sola en un bloc (amb línies en blanc al voltant) o dins d'una línia */
	bloc: boolean;
	/** No surt al menú «Insereix» (va dins d'un altre, com Solucio o Pas) */
	nomesDins?: string;
}

const caixa = (nom: string, descripcio: string, atribut = 'titol'): Component => ({
	nom,
	grup: 'caixes',
	descripcio,
	plantilla: `<${nom} ${atribut}="⟨Títol⟩">\nText de la caixa.\n</${nom}>`,
	bloc: true,
});

export const CATALEG: Component[] = [
	caixa('Nota', 'Un aclariment o un detall que va bé saber.'),
	caixa('Compte', 'Un error habitual o una trampa: el que no has de fer.'),
	{
		nom: 'IdeaClau',
		grup: 'caixes',
		descripcio: 'La idea que t’has d’endur del capítol, en una o dues frases.',
		plantilla: '<IdeaClau>⟨La idea clau, en una o dues frases.⟩</IdeaClau>',
		bloc: true,
	},
	caixa('Definicio', 'La definició formal d’un concepte.', 'terme'),
	{
		nom: 'Plegat',
		grup: 'caixes',
		descripcio: 'Un tros llarg que surt plegat (p. ex. el codi sencer d’una classe) i s’obre amb un clic.',
		plantilla: '<Plegat titol="⟨Mostra la classe sencera⟩">\nEl contingut.\n</Plegat>',
		bloc: true,
	},
	caixa('Exemple', 'Un exemple resolt que acompanya l’explicació.'),
	{
		nom: 'Exercici',
		grup: 'exercicis',
		descripcio: 'Un exercici amb l’enunciat a la vista i la solució plegada.',
		plantilla: '<Exercici titol="⟨Títol⟩">\nEnunciat.\n\n<Solucio>\nSolució.\n</Solucio>\n</Exercici>',
		bloc: true,
	},
	{
		nom: 'Solucio',
		grup: 'exercicis',
		descripcio: 'La solució d’un exercici (plegada fins que la vols veure).',
		plantilla: '<Solucio>\n⟨Solució.⟩\n</Solucio>',
		bloc: true,
		nomesDins: 'Exercici',
	},
	// ---- Exercicis interactius (als capítols de pràctica): un per pantalla, amb explicació de cada error ----
	{
		nom: 'Tria',
		grup: 'exercicis',
		descripcio: 'Tria l’opció bona (o les bones, amb «diverses»). Cada opció errònia porta l’explicació del seu error. Amb «ordreFix», les opcions no es barregen (quan són «A», «B»… que remeten a dibuixos de l’enunciat).',
		plantilla:
			'<Tria titol="⟨Què escriu?⟩">\nL’enunciat.\n\n<Opcio bona>\nLa resposta bona.\n</Opcio>\n\n<Opcio>\nUna resposta errònia.\n\n<Explicacio>\nQuè ha pensat malament qui la tria, i per què no és així.\n</Explicacio>\n</Opcio>\n\n<Justificacio>\nPer què la bona és la bona.\n</Justificacio>\n</Tria>',
		bloc: true,
	},
	{
		nom: 'Escriu',
		grup: 'exercicis',
		descripcio: 'La resposta és un número. Cada error concret pot tenir la seva explicació (valor="…").',
		plantilla:
			'<Escriu titol="⟨Quants nodes queden?⟩" resposta="3">\nL’enunciat.\n\n<Explicacio valor="4">\nPer què 4 no és la resposta.\n</Explicacio>\n\n<Explicacio>\nPer a qualsevol altre número.\n</Explicacio>\n\n<Justificacio>\nPer què són 3.\n</Justificacio>\n</Escriu>',
		bloc: true,
	},
	{
		nom: 'Omple',
		grup: 'exercicis',
		descripcio: 'Omple els forats («___») del codi amb les peces. Les peces sense «va» són de trampa.',
		plantilla:
			'<Omple titol="⟨Completa el codi⟩" codi={`Node* aux = ___;\n_cim = ___;`}>\nL’enunciat.\n\n<Peca va="1">\n`_cim`\n</Peca>\n\n<Peca va="2">\n`_cim->seg`\n\n<Explicacio si="1">\nPer què no va al forat 1.\n</Explicacio>\n</Peca>\n\n<Peca>\n`aux->seg`\n\n<Explicacio>\nPer què és de trampa.\n</Explicacio>\n</Peca>\n\n<Justificacio>\nPer què queda així.\n</Justificacio>\n</Omple>',
		bloc: true,
	},
	{
		nom: 'Relaciona',
		grup: 'exercicis',
		descripcio: 'Cada caixa de l’esquerra (Grup) amb la seva parella (Peca va="…").',
		plantilla:
			'<Relaciona titol="⟨Cada codi amb el seu dibuix⟩">\nL’enunciat.\n\n<Grup nom="a">\nLa primera caixa.\n</Grup>\n\n<Grup nom="b">\nLa segona caixa.\n</Grup>\n\n<Peca va="a">\nLa parella de la primera.\n\n<Explicacio si="b">\nPer què no va amb la segona.\n</Explicacio>\n</Peca>\n\n<Peca va="b">\nLa parella de la segona.\n\n<Explicacio si="a">\nPer què no va amb la primera.\n</Explicacio>\n</Peca>\n\n<Justificacio>\nPer què van així.\n</Justificacio>\n</Relaciona>',
		bloc: true,
	},
	{
		nom: 'Classifica',
		grup: 'exercicis',
		descripcio: 'Posa cada peça al seu grup. Una Explicacio si="…" diu per què no va a aquell grup.',
		plantilla:
			'<Classifica titol="⟨Correcte o fuita?⟩">\nL’enunciat.\n\n<Grup nom="correcte">Correcte</Grup>\n<Grup nom="fuita">Fuita</Grup>\n\n<Peca va="fuita">\n`q = new int(5);`\n\n<Explicacio si="correcte">\nPer què no és correcte.\n</Explicacio>\n</Peca>\n\n<Justificacio>\nPer què van així.\n</Justificacio>\n</Classifica>',
		bloc: true,
	},
	{
		nom: 'Ordena',
		grup: 'exercicis',
		descripcio: 'Posa les peces en ordre. S’escriuen en l’ordre bo i surten barrejades.',
		plantilla:
			'<Ordena titol="⟨Les línies del pop⟩">\nL’enunciat.\n\n<Peca>\n`Node* aux = _cim;`\n</Peca>\n\n<Peca>\n`_cim = _cim->seg;`\n\n<Explicacio si="despres">\nQuè passa si va més avall.\n</Explicacio>\n</Peca>\n\n<Justificacio>\nPer què va en aquest ordre.\n</Justificacio>\n</Ordena>',
		bloc: true,
	},
	{
		nom: 'Assenyala',
		grup: 'exercicis',
		descripcio: 'Toca la línia que falla («linia») i després tria per què. Si el codi no falla sinó que, per exemple, va lent, «pregunta» canvia el «Ara, per què falla?» del segon pas.',
		plantilla:
			'<Assenyala titol="⟨Troba l’error⟩" linia="2" codi={`delete p;\np = p->seg;`}>\nL’enunciat.\n\n<Explicacio linia="1">\nPer què aquesta línia no és la que falla.\n</Explicacio>\n\n<Opcio bona>\nEl perquè bo.\n</Opcio>\n\n<Opcio>\nUn perquè erroni.\n\n<Explicacio>\nPer què no és així.\n</Explicacio>\n</Opcio>\n\n<Justificacio>\nL’error i com s’arregla.\n</Justificacio>\n</Assenyala>',
		bloc: true,
	},
	{
		nom: 'Obert',
		grup: 'exercicis',
		descripcio: 'Un exercici que fas pel teu compte: l’enunciat i la solució detallada (no es corregeix).',
		plantilla: '<Obert titol="⟨Títol⟩">\nL’enunciat.\n\n<Justificacio>\nLa solució detallada.\n</Justificacio>\n</Obert>',
		bloc: true,
	},
	{
		nom: 'Opcio',
		grup: 'exercicis',
		descripcio: 'Una opció d’un Tria o d’un Assenyala. La bona porta «bona»; les altres, la seva Explicacio. Una que no és la bona però no és del tot dolenta porta «acceptable»: amb la solució surt amb un asterisc, i la Justificacio ha de dir per què.',
		plantilla: '<Opcio>\n⟨Una resposta errònia.⟩\n\n<Explicacio>\nPer què no és així.\n</Explicacio>\n</Opcio>',
		bloc: true,
		nomesDins: 'Tria',
	},
	{
		nom: 'Peca',
		grup: 'exercicis',
		descripcio: 'Una caixa que es mou (Omple, Relaciona, Classifica, Ordena). «va»: on va.',
		plantilla: '<Peca va="1">\n⟨`codi`⟩\n</Peca>',
		bloc: true,
		nomesDins: 'Omple',
	},
	{
		nom: 'Grup',
		grup: 'exercicis',
		descripcio: 'Un grup d’un Classifica, o una caixa de l’esquerra d’un Relaciona.',
		plantilla: '<Grup nom="⟨fuita⟩">Fuita</Grup>',
		bloc: true,
		nomesDins: 'Classifica',
	},
	{
		nom: 'Explicacio',
		grup: 'exercicis',
		descripcio: 'L’explicació d’una resposta errònia: què has pensat malament i per què no és així.',
		plantilla: '<Explicacio>\n⟨Què ha pensat malament, i per què no és així.⟩\n</Explicacio>',
		bloc: true,
		nomesDins: 'Opcio',
	},
	{
		nom: 'Justificacio',
		grup: 'exercicis',
		descripcio: 'Per què la resposta bona és la bona (a Obert, la solució). Surt quan l’encertes o demanes la solució.',
		plantilla: '<Justificacio>\n⟨Per què la bona és la bona.⟩\n</Justificacio>',
		bloc: true,
		nomesDins: 'Tria',
	},
	{
		nom: 'Figura',
		grup: 'figures',
		descripcio: 'Una figura amb un peu: hi va un dibuix (o diversos amb «nu») o un SVG.',
		plantilla: '<Figura peu="⟨Què es veu a la figura.⟩">\n<DibuixArbre nu arbre="(5 (3 1 4) (8 . 9))" />\n</Figura>',
		bloc: true,
	},
	{
		nom: 'Costat',
		grup: 'figures',
		descripcio: 'Dos blocs de codi (o més) l’un al costat de l’altre.',
		plantilla: '<Costat>\n\n```cpp\n⟨// a l’esquerra⟩\n```\n\n```cpp\n// a la dreta\n```\n\n</Costat>',
		bloc: true,
	},
	{
		nom: 'FiguraDossier',
		grup: 'figures',
		descripcio: 'Enllaç a una figura del PDF que encara no s’ha passat a la web.',
		plantilla: '<FiguraDossier pdf="par-teoria.pdf" pagina={1}>⟨Què hi ha a la figura⟩</FiguraDossier>',
		bloc: true,
	},
	{
		nom: 'PasAPas',
		grup: 'pas-a-pas',
		descripcio: 'Una animació pas a pas: el codi a l’esquerra, el dibuix a la dreta i l’explicació a sota.',
		plantilla:
			'<PasAPas titol="⟨Títol⟩" codi={`stack<int> p;\np.push(3);`}>\n\t<Pas linia={1} text="Una pila nova és buida.">\n\t\t<DibuixPila elements={[]} />\n\t</Pas>\n\t<Pas linia={2} text="`push` hi posa el 3.">\n\t\t<DibuixPila elements={[3]} />\n\t</Pas>\n</PasAPas>',
		bloc: true,
	},
	{
		nom: 'Pas',
		grup: 'pas-a-pas',
		descripcio: 'Un moment d’un PasAPas: la línia del codi, el text i el dibuix. Amb surt="…", el que escriu la línia al terminal.',
		plantilla: '<Pas linia={1} text="⟨Què passa en aquesta línia.⟩">\n\t<DibuixPila elements={[]} />\n</Pas>',
		bloc: true,
		nomesDins: 'PasAPas',
	},
	{
		nom: 'Eina',
		grup: 'altres',
		descripcio: 'Una eina interactiva dins del text, seguida del que n’has de treure.',
		plantilla: '<Eina nom="⟨amdahl⟩">\n\n- Què n’has de treure.\n\n</Eina>',
		bloc: true,
	},
	{
		nom: 'Boto',
		grup: 'altres',
		descripcio: 'Un botó cap a un altre capítol (per al pas següent).',
		plantilla: '<Boto href="/⟨par/introduccio⟩">Vés al capítol següent</Boto>',
		bloc: true,
	},
	// ---- Dibuixos: un exemple real i curt de cada un (sortit dels apunts) ----
	...(
		[
			['DibuixPila', 'Una pila (stack).', '<DibuixPila elements={[⟨3, 7⟩]} nom="p" />'],
			['DibuixCua', 'Una cua (queue).', '<DibuixCua elements={[⟨3, 7⟩]} />'],
			['DibuixPilaNodes', 'Una pila feta amb nodes, amb el punter cim i nullptr al fons.', '<DibuixPilaNodes elements={[⟨1, 7, 3⟩]} />'],
			['DibuixCuaNodes', 'Una cua feta amb nodes, amb un punter a cada extrem.', '<DibuixCuaNodes elements={[⟨3, 7, 1⟩]} />'],
			['DibuixLlistaNodes', 'Una llista doblement encadenada i què en queda després de cada operació.', "<DibuixLlistaNodes inici={{ nom: 'la llista', elements: [⟨5, 8, 2⟩], act: 1 }} />"],
			['DibuixCridesNiades', 'Les crides d’una funció recursiva, una dins de l’altra, amb el seu codi.', "<DibuixCridesNiades codi={['if (n == 0) return 1;', 'return n * f(n - 1);']} marcs={[{ nom: 'n = 2', linia: 2 }, { nom: 'n = 1', linia: 1 }]} />"],
			['DibuixCrides', 'La pila de crides, funció a funció, i la memòria dinàmica.', "<DibuixCrides marcs={[{ nom: 'main', variables: [{ nom: 'q', a: 'n' }] }]} heap={[{ id: 'n', valor: ⟨7⟩ }]} />"],
			['DibuixLlista', 'Una llista amb iteradors.', '<DibuixLlista elements={[⟨5, 8, 2⟩]} />'],
			['DibuixArbre', 'Un arbre, escrit entre parèntesis: (arrel fill fill); «.» és un buit.', '<DibuixArbre arbre="⟨(5 (3 1 4) (8 . 9))⟩" />'],
			['DibuixEnllac', 'Una llista enllaçada amb punters.', "<DibuixEnllac elements={[⟨3, 7, 1⟩]} variables={[{ nom: 'p', a: 0 }]} />"],
			['DibuixMemoria', 'Variables i memòria dinàmica (heap).', "<DibuixMemoria variables={[{ nom: 'q', a: 'a' }]} heap={[{ id: 'a', valor: ⟨3⟩ }]} />"],
			['DibuixVector', 'Un vector amb índexs i marques.', '<DibuixVector elements={[⟨4, 1, 7, 3⟩]} nom="v" marques={{ i: 1 }} />'],
			['DibuixFilaMemoria', 'Una fila de caselles de memòria.', '<DibuixFilaMemoria caselles={[⟨1, 2, null, null⟩]} />'],
			['DibuixCompilacio', 'Els passos de compilar (preprocessador, compilador, linker).', '<DibuixCompilacio pas="⟨resultat⟩" />'],
			['DibuixMake', 'Què refà make quan canvia un fitxer.', '<DibuixMake programa="classe" canviat="⟨classe.hh⟩" />'],
			['DibuixNodes', 'Nodes i fletxes col·locats a mà.', "<DibuixNodes marc={[3, 2]} nodes={[{ id: 'n0', x: 0, y: 1, valor: ⟨3⟩ }]} variables={[{ nom: 'p', x: 0, y: 0 }]} fletxes={[{ de: 'p', a: 'n0' }]} />"],
			['DibuixMap', 'Un diccionari (map o set).', '<DibuixMap nom="m" claus={[⟨⟩]} capacitat={2} />'],
			['DibuixCronograma', 'Un cronograma: què fa cada CPU o thread al llarg del temps.', "<DibuixCronograma titol=\"⟨Sèrie⟩\" files={['CPU']} fins={8} trams={[{ f: 0, de: 0, a: 4, text: 'A', tipus: 't0' }]} />"],
			['DibuixTdg', 'Un graf de dependències de tasques (TDG).', "<DibuixTdg nodes={[['A', 4, 1, 0], ['B', 3, 1, 1]]} arestes={['A>B']} peu=\"⟨Peu⟩\" />"],
			['DibuixIteracions', 'Com es reparteixen les iteracions d’un bucle entre threads.', '<DibuixIteracions titol="⟨Block⟩" n={16} nt={4} estrategia="block" />'],
			['DibuixMatriu', 'Com es reparteix una matriu entre threads.', '<DibuixMatriu titol="⟨Block per files⟩" files={8} columnes={8} per="files" estrategia="block" nt={4} />'],
			['DibuixRecursio', 'L’arbre de crides d’una recursió amb tasques.', '<DibuixRecursio estrategia="⟨tree⟩" nivells={4} tall={2} />'],
			['DibuixCorba', 'Una gràfica amb una o més corbes.', "<DibuixCorba titol=\"⟨Speedup⟩\" x={[1, 8]} y={[0, 8]} series={[{ nom: 'Ideal', estil: 'ideal', punts: [[1, 1], [8, 8]] }]} />"],
			['DibuixCaches', 'Les memòries cau de diversos cores i els missatges del bus.', "<DibuixCaches cores={[{ nom: 'Core A', linia: 'x', estat: '⟨M⟩' }, { nom: 'Core B' }]} />"],
			['DibuixNuma', 'Nodes NUMA amb el directori i els missatges.', "<DibuixNuma nodes={[{ nom: 'N0', home: true }, { nom: 'N1', estat: '⟨S⟩' }]} />"],
			['DibuixModuls', 'Un diagrama de mòduls: una fletxa A → B vol dir «A fa servir B».', "<DibuixModuls moduls={['main', '⟨Cistella⟩']} usa={[['main', 'Cistella']]} />"],
			['DibuixClasse', 'Una classe amb la part pública i la privada.', "<DibuixClasse nom=\"⟨Fraccio⟩\" publics={['suma(f)']} privats={['_num', '_den']} />"],
			['DibuixObjectes', 'Objectes a la memòria, amb els seus atributs.', "<DibuixObjectes classe=\"Fraccio\" objectes={[{ nom: '⟨a⟩', atributs: [['_num', 3], ['_den', 4]] }]} />"],
			['DibuixCaixes', 'Objectes vistos des de fora, com caixes de cartró amb el que guarden.', "<DibuixCaixes caixes={[{ nom: '⟨a⟩', valor: 3 }]} />"],
		] as const
	).map(([nom, descripcio, plantilla]): Component => ({ nom, grup: 'dibuixos', descripcio, plantilla, bloc: true })),
];

export const PER_NOM = new Map(CATALEG.map((c) => [c.nom, c]));

/** Les caixes que la previsualització pinta com a caixa (i amb quin atribut porten el títol) */
export const CAIXES_PREVI: Record<string, { classe: string; etiqueta: string; atribut: string }> = {
	Nota: { classe: 'nota', etiqueta: 'Nota', atribut: 'titol' },
	Compte: { classe: 'compte', etiqueta: 'Compte!', atribut: 'titol' },
	Definicio: { classe: 'definicio', etiqueta: 'Definició', atribut: 'terme' },
	Exemple: { classe: 'exemple', etiqueta: 'Exemple', atribut: 'titol' },
	IdeaClau: { classe: 'idea', etiqueta: 'Idea clau', atribut: 'titol' },
};

/** Treu les marques ⟨ ⟩ i diu quin tros ha de quedar seleccionat (posicions dins del text net) */
export function plantillaNeta(plantilla: string): { text: string; seleccio: [number, number] } {
	const inici = plantilla.indexOf('⟨');
	const fi = plantilla.indexOf('⟩');
	if (inici < 0 || fi < inici) return { text: plantilla, seleccio: [plantilla.length, plantilla.length] };
	const text = plantilla.slice(0, inici) + plantilla.slice(inici + 1, fi) + plantilla.slice(fi + 1);
	return { text, seleccio: [inici, fi - 1] };
}
