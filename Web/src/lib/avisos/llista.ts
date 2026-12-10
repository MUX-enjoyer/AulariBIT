// Els avisos en pop-up. Per afegir-ne un: els dies, el text, les imatges (a src/assets/avisos/) i
// si es pot tancar. Com funcionen, a src/lib/avisos.ts.
import type { Avis, AvisVisita } from '../avisos';
import { ICONES } from '../icones';
import cartellVagaGeneral from '../../assets/avisos/cartell-vaga-general.png?url';
import cartell11n from '../../assets/avisos/cartell-11n.jpg?url';

// Els dos cartells de la vaga de l'11N, per a l'avís previ i per al del dia
const CARTELLS_11N = [
	{
		src: cartellVagaGeneral,
		alt: 'Cartell: Viure ens costa la vida. Vaga general, onze de novembre de 2026.',
		amplada: 1080,
		alcada: 1350,
	},
	{
		src: cartell11n,
		alt: 'Cartell: 11N, vaga general. Manifestació unitària a les 17:30 als Jardinets de Gràcia, Barcelona.',
		amplada: 960,
		alcada: 1280,
	},
];

// El contingut del pop-up de la vaga: el mateix els dies d'abans i el dia 11 (que no té creu)
const VAGA_11N = {
	etiqueta: 'Vaga general · 11N',
	titol: 'Aulari*BIT*',
	destacat: 'farà vaga',
	paragrafs: ['Dimecres 11 de novembre ens sumem a la vaga general.'],
	lema: 'Viure ens costa la vida.',
	nota: '**Aturem-ho tot.** Ni feina, ni classes, ni consum: l’11N parem l’activitat econòmica perquè un sou ha de donar per viure i un sostre no pot ser un luxe.',
	imatges: CARTELLS_11N,
};

export const AVISOS: Avis[] = [
	{
		// Els dies d'abans: es pot tancar, però torna a cada visita
		id: 'vaga-11n-2026-previ',
		dies: ['2026-11-06', '2026-11-07', '2026-11-08', '2026-11-09', '2026-11-10'],
		tancable: true,
		cadaVisita: true,
		...VAGA_11N,
	},
	{
		id: 'vaga-11n-2026',
		dies: ['2026-11-11'],
		// Vaga: el mateix pop-up sense creu. El Worker el respon en lloc de qualsevol pàgina o API,
		// així que no es pot treure ni amb «Inspecciona» ni anant directament a una URL.
		tancable: false,
		...VAGA_11N,
	},
];

// Els avisos per visites: cada un surt un sol cop a cada navegador, a partir de la visita que diu
// (una visita és cada cop que s'obre la web de nou). Mai dos a la mateixa visita, i mai el dia que
// surt un dels de dalt. Vista prèvia en local: /avis-previa?id=<id>.
export const AVISOS_VISITA: AvisVisita[] = [
	{
		// A la segona visita: ja tornes, doncs et convidem a fer-te un compte
		id: 'convida-compte',
		desDeLaVisita: 2,
		nomesSenseCompte: true,
		titol: 'Crea’t *un compte*',
		paragrafs: [],
		punts: [
			{ icona: ICONES.estrella, text: 'Desa els capítols que t’interessen' },
			{ icona: ICONES.resolta, text: 'Segueix per on vas' },
			{ icona: ICONES.forum, text: 'Pregunta i respon al Fòrum' },
			{ icona: ICONES.llapis, text: 'Proposa millores als apunts' },
		],
		accions: [
			{ text: 'Crea un compte', href: '/login?compte=nou', icona: ICONES.personaMes },
			{ text: 'Ja en tens? Inicia sessió', href: '/login' },
		],
		icona: { cami: ICONES.personaMes },
		imatges: [],
	},
	{
		// A la tercera visita: et convidem a seguir-nos a Instagram
		id: 'convida-instagram',
		desDeLaVisita: 3,
		etiqueta: 'Instagram',
		titol: 'Segueix-nos a *Instagram*',
		paragrafs: [],
		frase: { icona: 'M3 11l15-6v14L3 13zM3 11v2M18 9a3 3 0 0 1 0 6M7.5 14l1.5 5h3l-1.3-4.3', text: 'Assabenta’t de totes les novetats', nota: 'Apunts nous, millores de la web i un concepte d’examen cada setmana' },
		accions: [{ text: 'Segueix @aularibit', href: 'https://www.instagram.com/aularibit/', icona: ICONES.instagram }],
		marca: 'perfil',
		imatges: [],
	},
	{
		// Més endavant: et convidem a participar al Fòrum
		id: 'convida-forum',
		desDeLaVisita: 5,
		etiqueta: 'Fòrum',
		titol: 'Pregunta, ajuda, *comparteix*',
		paragrafs: [],
		punts: [
			{ icona: ICONES.dubte, text: 'Pregunta el que no entens' },
			{ icona: ICONES.cor, text: 'Ajuda els altres amb els seus dubtes' },
			{ icona: ICONES.material, text: 'Comparteix apunts, material i informació' },
			{ icona: ICONES.llapis, text: 'Fem millor la web entre tots' },
		],
		accions: [
			{ text: 'Escriu al Fòrum', href: '/forum?envia', icona: ICONES.enviat },
			{ text: 'Mira què s’hi pregunta', href: '/forum' },
		],
		icona: { cami: ICONES.forum },
		imatges: [],
	},
];
