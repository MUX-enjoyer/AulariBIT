// Fa anar els exercicis interactius d'una pàgina de pràctica (Docus/exercicis-interactius.md):
// un exercici per pantalla i, a baix, la franja amb el que diu la comprovació (l'explicació del teu
// error) i els botons: Reinicia, Mostra la solució i Comprova, que en encertar passa a Següent. Al
// final, el resum. El sumari de la dreta (el de la pàgina) diu on ets i com t'ha anat cada exercici.
// Cada exercici té una lletra: el 3r del 7.1 és el «7.1c», i la seva adreça, …/practica#c.
// Les mecàniques no saben res de cap assignatura: només de les opcions, les peces i els llocs que
// escriu l'autor (components/mdx/exercicis). Tot el que s'arrossega es pot fer també tocant la peça
// i després el lloc, i amb el teclat.
// Com es corregeix és a correccio.ts; el progrés (navegador i compte), a progres.ts.
import { barreja, corregeixEscriu, corregeixLlocs, corregeixOrdre, corregeixTria, llavorDe, llegeixLinies, llegeixNumero, type Peca } from './correccio';
import { lletraExercici, posicioLletra } from './mecaniques';
import { ICONES as ICONES_WEB } from '../icones';
import { fusiona, llegeixProgres, nouResultat, type EstatExercici, type Progres, type Resultat } from './progres';

// ---- Petites eines ------------------------------------------------------------------

type Atributs = Record<string, string | number | boolean | undefined>;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, atributs: Atributs = {}, ...fills: (Node | string)[]): HTMLElementTagNameMap[K] {
	const e = document.createElement(tag);
	for (const [k, v] of Object.entries(atributs)) {
		if (v === undefined || v === false) continue;
		if (k === 'class') e.className = String(v);
		else if (k === 'text') e.textContent = String(v);
		else e.setAttribute(k, v === true ? '' : String(v));
	}
	afegeix(e, ...fills);
	return e;
}

// (Els tipus del Worker també defineixen un Element, amb un altre append/after: per això aquí
// només es fan servir appendChild i insertBefore, que no es confonen)
function afegeix(pare: Node, ...fills: (Node | string)[]) {
	for (const f of fills) pare.appendChild(typeof f === 'string' ? document.createTextNode(f) : f);
}
function aLinici(pare: Node, fill: Node) {
	pare.insertBefore(fill, pare.firstChild);
}
function darrere(ref: Node, ...nodes: Node[]) {
	let on: Node = ref;
	for (const n of nodes) {
		on.parentNode!.insertBefore(n, on.nextSibling);
		on = n;
	}
}
function buida(e: Node) {
	while (e.firstChild) e.removeChild(e.firstChild);
}

// Totes, les de tota la web (lib/icones.ts), amb el nom que fa servir el jugador
const ICONES = {
	bona: ICONES_WEB.fet,
	errada: ICONES_WEB.creu,
	info: ICONES_WEB.infoPunt,
	ull: ICONES_WEB.ull,
	saltat: ICONES_WEB.guio,
	seguent: ICONES_WEB.fletxaDreta,
	enrere: ICONES_WEB.fletxaEsq,
	torna: ICONES_WEB.reinicia,
	llista: ICONES_WEB.llista,
} as const;

function icona(nom: keyof typeof ICONES, classe = 'icona-exint'): SVGSVGElement {
	const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
	svg.setAttribute('viewBox', '0 0 24 24');
	svg.setAttribute('aria-hidden', 'true');
	// Les fletxes avancen en passar-hi el ratolí (Base.astro)
	svg.setAttribute('class', nom === 'seguent' ? `${classe} fletxa-endavant` : nom === 'enrere' ? `${classe} fletxa-enrere` : classe);
	const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
	p.setAttribute('d', ICONES[nom]);
	svg.appendChild(p);
	return svg;
}

/** El text d'una opció o peça (sense les explicacions de dins), per comparar-les */
function textDe(node: HTMLElement): string {
	const copia = node.cloneNode(true) as HTMLElement;
	copia.querySelectorAll('[data-explicacio]').forEach((e) => e.remove());
	return (copia.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/** Una explicació escrita aquí, per si l'autor no n'ha posat cap per a aquest cas */
const explicacioDeRecanvi = (text: string) => el('div', { class: 'exint-explicacio de-recanvi' }, el('p', { text }));

/** Treu els paràgrafs que s'han quedat buits en treure'n les opcions o les peces */
function netejaBuits(cos: HTMLElement) {
	cos.querySelectorAll('p').forEach((p) => {
		if (!p.textContent?.trim() && !p.querySelector(':not(br)')) p.remove();
	});
}

/** Fa que un element faci de botó (Enter i espai), sense ser un <button> (hi pot haver codi i dibuixos a dins) */
function comBoto(e: HTMLElement, accio: (ev: Event) => void) {
	e.setAttribute('role', e.getAttribute('role') ?? 'button');
	e.tabIndex = 0;
	e.addEventListener('click', (ev) => {
		if (e.getAttribute('aria-disabled') === 'true') return;
		accio(ev);
	});
	e.addEventListener('keydown', (ev) => {
		if (ev.target !== e || e.getAttribute('aria-disabled') === 'true') return;
		if (ev.key === 'Enter' || ev.key === ' ') {
			ev.preventDefault();
			accio(ev);
		}
	});
}

// ---- Arrossegar (amb el ratolí o el dit) --------------------------------------------------

let acabaDarrossegar = 0;

/**
 * Deixa arrossegar un element. En deixar-lo, crida enDeixar amb el punt on s'ha deixat anar. Un
 * toc sense moure's no és un arrossegament: és un clic normal (tocar i després el lloc).
 */
function arrossegable(e: HTMLElement, opcions: { enDeixar: (x: number, y: number) => void; enMoure?: (x: number, y: number) => void; actiu: () => boolean }) {
	e.addEventListener('pointerdown', (inici) => {
		if (inici.button !== 0 || !opcions.actiu()) return;
		const x0 = inici.clientX;
		const y0 = inici.clientY;
		let fantasma: HTMLElement | null = null;
		let dx = 0;
		let dy = 0;
		const mou = (ev: PointerEvent) => {
			if (!fantasma) {
				if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
				const r = e.getBoundingClientRect();
				dx = x0 - r.left;
				dy = y0 - r.top;
				fantasma = e.cloneNode(true) as HTMLElement;
				fantasma.classList.add('fantasma-exint');
				fantasma.style.width = `${r.width}px`;
				fantasma.removeAttribute('id');
				document.body.appendChild(fantasma);
				e.classList.add('arrossegant');
			}
			ev.preventDefault();
			fantasma.style.transform = `translate(${ev.clientX - dx}px, ${ev.clientY - dy}px)`;
			opcions.enMoure?.(ev.clientX, ev.clientY);
		};
		const acaba = (ev: PointerEvent) => {
			removeEventListener('pointermove', mou);
			removeEventListener('pointerup', acaba);
			removeEventListener('pointercancel', acaba);
			if (!fantasma) return;
			fantasma.remove();
			e.classList.remove('arrossegant');
			acabaDarrossegar = Date.now();
			if (ev.type === 'pointerup') opcions.enDeixar(ev.clientX, ev.clientY);
		};
		addEventListener('pointermove', mou, { passive: false });
		addEventListener('pointerup', acaba);
		addEventListener('pointercancel', acaba);
	});
}

/** El clic que ve just després d'arrossegar no compta com a toc */
const veDarrossegar = () => Date.now() - acabaDarrossegar < 250;

// ---- Mecàniques -------------------------------------------------------------------

type Comprovacio =
	| { tipus: 'incomplet'; text: string }
	| { tipus: 'bona' }
	| { tipus: 'errada'; explicacions: HTMLElement[] }
	/** Assenyala: la línia és la bona, i ara toca dir per què */
	| { tipus: 'pas'; text: string };

interface Controls {
	comprova(): Comprovacio;
	solucio(): void;
	reinicia(): void;
	bloqueja(si: boolean): void;
}

interface Context {
	seccio: HTMLElement;
	cos: HTMLElement;
	zona: HTMLElement;
	/** On es guarden les explicacions mentre no es veuen (es mouen, no es copien: així els dibuixos pas a pas funcionen) */
	magatzem: HTMLElement;
	/** S'ha canviat la resposta: s'esborra el que deia l'última comprovació */
	enCanviar: () => void;
}

const guarda = (ctx: Context, e: Element | null) => {
	if (e) ctx.magatzem.appendChild(e);
	return e as HTMLElement | null;
};

/** Marca d'encert o d'error sobre una opció o una peça (amb icona: no només el color).
 *  Només a les opcions de Tria, després de Comprova: «faltava» (la bona que no has triat: «Faltava» i la ✓)
 *  i «apagada» (ni triada ni bona: sense senyal, el text apagat). */
function marca(e: HTMLElement, quina: 'bona' | 'errada' | 'faltava' | 'apagada' | null) {
	if (quina) e.dataset.marca = quina;
	else delete e.dataset.marca;
	e.querySelector(':scope > .marca-exint')?.remove();
	if (quina === 'bona' || quina === 'errada') {
		const m = el('span', { class: 'marca-exint' }, icona(quina), el('span', { class: 'ocult', text: quina === 'bona' ? 'Bona' : 'No és bona' }));
		e.appendChild(m);
	} else if (quina === 'faltava') {
		const m = el('span', { class: 'marca-exint' }, el('span', { class: 'faltava-exint', text: 'Faltava' }), icona('bona'), el('span', { class: 'ocult', text: ': era bona' }));
		e.appendChild(m);
	}
}

/** Tria (i el segon pas d'Assenyala): opcions per marcar */
function controlsTria(ctx: Context, opcions: HTMLElement[], diverses: boolean, on: HTMLElement): Controls {
	const bones = opcions.map((o) => o.dataset.bona === 'si');
	const explicacions = opcions.map((o) => guarda(ctx, o.querySelector('[data-explicacio]')));
	const llista = el('div', { class: 'opcions-exint', role: diverses ? 'group' : 'radiogroup', 'aria-label': 'Opcions' });
	if (diverses) on.appendChild(el('p', { class: 'pista-exint', text: 'Pots triar-ne més d’una.' }));
	const marcades = () => opcions.flatMap((o, i) => (o.getAttribute('aria-checked') === 'true' ? [i] : []));
	const neteja = () => opcions.forEach((o) => marca(o, null));
	opcions.forEach((o) => {
		o.setAttribute('role', diverses ? 'checkbox' : 'radio');
		o.setAttribute('aria-checked', 'false');
		aLinici(o, el('span', { class: 'casella-exint', 'aria-hidden': 'true' }));
		comBoto(o, () => {
			const ara = o.getAttribute('aria-checked') === 'true';
			if (!diverses) opcions.forEach((x) => x.setAttribute('aria-checked', 'false'));
			o.setAttribute('aria-checked', String(diverses ? !ara : true));
			neteja();
			ctx.enCanviar();
		});
		o.addEventListener('keydown', (ev) => {
			if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return;
			ev.preventDefault();
			const germans = [...llista.children] as HTMLElement[];
			const j = germans.indexOf(o);
			germans[(j + (ev.key === 'ArrowDown' ? 1 : germans.length - 1)) % germans.length].focus();
		});
	});
	// Les opcions surten barrejades (sempre igual): si no, la bona sortiria on l'ha escrit l'autor.
	// Amb ordreFix (opcions «A», «B»… que remeten a l'enunciat), en l'ordre escrit.
	const ordre = ctx.seccio.dataset.ordre === 'fix' ? opcions.map((_, i) => i) : barreja(opcions.length, llavorDe(ctx.seccio.dataset.titol + opcions.map(textDe).join('|')));
	// Les opcions «acceptables» (no són la bona, però no són del tot dolentes) porten un asterisc quan
	// ja tens la solució; la justificació diu per què
	const acceptables = (si: boolean) => opcions.forEach((o) => o.dataset.acceptable === 'si' && o.classList.toggle('acceptable-exint', si));
	for (const i of ordre) llista.appendChild(opcions[i]);
	on.appendChild(llista);
	return {
		comprova() {
			const triades = marcades();
			if (!triades.length) return { tipus: 'incomplet', text: diverses ? 'Tria les opcions bones.' : 'Tria una opció.' };
			const r = corregeixTria(bones, triades, diverses);
			neteja();
			// Després de Comprova: la bona triada, la dolenta triada, la bona que faltava i la resta, apagada
			opcions.forEach((o, i) => {
				const triada = triades.includes(i);
				marca(o, triada ? (bones[i] ? 'bona' : 'errada') : bones[i] ? 'faltava' : 'apagada');
			});
			if (r.correcte) {
				acceptables(true);
				return { tipus: 'bona' };
			}
			// De les triades que no són bones, la seva explicació. Si en falta alguna de bona, només
			// es diu que en falta: dir quina seria regalar la resposta.
			const explicades = r.errades.filter((i) => !bones[i]).map((i) => explicacions[i] ?? explicacioDeRecanvi('Aquesta opció no és bona.'));
			if (r.errades.some((i) => bones[i])) explicades.push(explicacioDeRecanvi('Encara en falta alguna de bona.'));
			return { tipus: 'errada', explicacions: explicades };
		},
		solucio() {
			opcions.forEach((o, i) => {
				o.setAttribute('aria-checked', String(bones[i]));
				marca(o, bones[i] ? 'bona' : null);
			});
			acceptables(true);
		},
		reinicia() {
			opcions.forEach((o) => o.setAttribute('aria-checked', 'false'));
			neteja();
			acceptables(false);
		},
		bloqueja(si) {
			opcions.forEach((o) => {
				o.setAttribute('aria-disabled', String(si));
				o.tabIndex = si ? -1 : 0;
			});
		},
	};
}

function tria(ctx: Context): Controls {
	const opcions = [...ctx.cos.querySelectorAll<HTMLElement>('[data-opcio]')];
	return controlsTria(ctx, opcions, ctx.seccio.dataset.diverses === 'si', ctx.zona);
}

function escriu(ctx: Context): Controls {
	const resposta = Number(ctx.seccio.dataset.resposta);
	const marge = Number(ctx.seccio.dataset.marge ?? 0) || 0;
	const explicacions = [...ctx.cos.querySelectorAll<HTMLElement>('[data-explicacio]')].map((e) => {
		guarda(ctx, e);
		return { e, valor: e.dataset.valor !== undefined ? llegeixNumero(e.dataset.valor) : null };
	});
	const id = `${ctx.seccio.id}-resposta`;
	const camp = el('input', { id, class: 'camp-exint', type: 'text', inputmode: 'decimal', autocomplete: 'off', spellcheck: 'false' });
	ctx.zona.appendChild(el('div', { class: 'escriu-exint' }, el('label', { for: id, text: 'La teva resposta' }), camp));
	camp.addEventListener('input', () => {
		delete camp.dataset.marca;
		ctx.enCanviar();
	});
	camp.addEventListener('keydown', (ev) => {
		if (ev.key === 'Enter') {
			ev.preventDefault();
			ctx.seccio.querySelector<HTMLButtonElement>('[data-accio="comprova"]')?.click();
		}
	});
	return {
		comprova() {
			const r = corregeixEscriu(
				camp.value,
				resposta,
				marge,
				explicacions.map((x) => x.valor),
			);
			if (r.tipus === 'buit') return { tipus: 'incomplet', text: 'Escriu un número.' };
			if (r.tipus === 'no-numero') return { tipus: 'incomplet', text: 'Ha de ser un número (per exemple, 3 o 2,5).' };
			camp.dataset.marca = r.tipus;
			if (r.tipus === 'bona') return { tipus: 'bona' };
			return { tipus: 'errada', explicacions: [explicacions[r.explicacio]?.e ?? explicacioDeRecanvi('Aquest no és el número.')] };
		},
		solucio() {
			camp.value = String(resposta).replace('.', ',');
			camp.dataset.marca = 'bona';
		},
		reinicia() {
			camp.value = '';
			delete camp.dataset.marca;
		},
		bloqueja(si) {
			camp.readOnly = si;
		},
	};
}

/** Omple els forats, Relaciona i Classifica: peces que van a llocs */
function llocs(ctx: Context, mode: 'omple' | 'relaciona' | 'classifica'): Controls {
	const elements = [...ctx.cos.querySelectorAll<HTMLElement>('[data-peca]')];
	const peces: Peca[] = elements.map((p) => ({ text: textDe(p), va: p.dataset.va ?? null }));
	const explicacions = elements.map((p) =>
		[...p.querySelectorAll<HTMLElement>('[data-explicacio]')].map((e) => ({ si: e.dataset.si ?? null, e: guarda(ctx, e)! })),
	);
	const posicio: (string | null)[] = peces.map(() => null);
	const destins = new Map<string, HTMLElement>();
	const noms = new Map<string, string>();
	let triada: number | null = null;
	let bloquejat = false;

	// Els llocs
	if (mode === 'omple') {
		const codi = ctx.seccio.querySelector<HTMLElement>('[data-codi-forats]');
		if (codi) {
			ctx.zona.appendChild(codi);
			let n = 0;
			const passeig = document.createTreeWalker(codi, NodeFilter.SHOW_TEXT);
			const textos: Text[] = [];
			while (passeig.nextNode()) textos.push(passeig.currentNode as Text);
			for (const t of textos) {
				const trossos = (t.data ?? '').split(/(_{3,})/);
				if (trossos.length === 1) continue;
				const nous = trossos.map((tros) => {
					if (!/^_{3,}$/.test(tros)) return document.createTextNode(tros);
					n++;
					const forat = el('span', { class: 'forat-exint', 'data-lloc': String(n), 'aria-label': `Forat ${n}` }, el('span', { class: 'num-forat', 'aria-hidden': 'true', text: String(n) }));
					destins.set(String(n), forat);
					noms.set(String(n), `al forat ${n}`);
					return forat;
				});
				for (const nou of nous) t.parentNode!.insertBefore(nou, t);
				t.remove();
			}
		}
	} else {
		const grups = [...ctx.cos.querySelectorAll<HTMLElement>('[data-grup]')];
		const caixa = el('div', { class: mode === 'classifica' ? 'grups-exint' : 'parelles-exint' });
		for (const g of grups) {
			const nom = g.dataset.grup!;
			const etiqueta = textDe(g);
			noms.set(nom, `a «${etiqueta}»`);
			const cabuda = el('div', {
				class: mode === 'classifica' ? 'cabuda-exint' : 'parella-exint',
				'data-lloc': nom,
				'aria-label': mode === 'classifica' ? `Grup: ${etiqueta}` : `Parella de: ${etiqueta}`,
			});
			if (mode === 'relaciona') cabuda.appendChild(el('span', { class: 'buit-exint', 'aria-hidden': 'true', text: 'Posa-hi la parella' }));
			destins.set(nom, cabuda);
			g.classList.add(mode === 'classifica' ? 'grup-exint' : 'esquerra-exint');
			caixa.appendChild(mode === 'classifica' ? el('div', { class: 'columna-exint' }, g, cabuda) : el('div', { class: 'fila-exint' }, g, cabuda));
		}
		ctx.zona.appendChild(caixa);
	}

	// La safata, amb les peces barrejades
	const safata = el('div', { class: 'safata-exint', 'data-safata': '', role: 'group', 'aria-label': 'Peces' });
	const ordreSafata = barreja(elements.length, llavorDe(ctx.seccio.dataset.titol + peces.map((p) => p.text).join('|')));
	ctx.zona.appendChild(el('p', { class: 'pista-exint', text: 'Arrossega les peces, o toca’n una i després el seu lloc.' }));
	ctx.zona.appendChild(safata);

	const capacitatU = mode !== 'classifica';
	const pinta = () => {
		const focus = document.activeElement as HTMLElement | null;
		for (const k of ordreSafata) {
			const p = elements[k];
			const desti = posicio[k] !== null ? destins.get(posicio[k]!)! : safata;
			if (p.parentElement !== desti) desti.appendChild(p);
			p.setAttribute('aria-pressed', String(triada === k));
			p.classList.toggle('triada', triada === k);
		}
		for (const d of destins.values()) d.classList.toggle('ple', !!d.querySelector('[data-peca]'));
		ctx.seccio.classList.toggle('amb-triada', triada !== null);
		// Una peça que s'ha mogut amb el teclat no perd el focus
		if (focus && ctx.seccio.contains(focus) && document.activeElement !== focus) focus.focus();
	};
	const neteja = () => elements.forEach((p) => marca(p, null));
	const posa = (k: number, lloc: string | null) => {
		if (lloc !== null && capacitatU) {
			// Un forat només porta una peça: la que hi havia torna on era la nova
			const ocupant = posicio.findIndex((p, i) => p === lloc && i !== k);
			if (ocupant >= 0) posicio[ocupant] = posicio[k];
		}
		posicio[k] = lloc;
		triada = null;
		neteja();
		pinta();
		ctx.enCanviar();
	};

	elements.forEach((p, k) => {
		p.classList.add('fitxa-exint');
		comBoto(p, (ev) => {
			ev.stopPropagation();
			if (veDarrossegar() || bloquejat) return;
			if (triada === null) triada = k;
			else if (triada === k) {
				// Tocar la peça triada: si és en un lloc, torna a la safata; si no, es deixa de triar
				if (posicio[k] !== null) return posa(k, null);
				triada = null;
			} else if (posicio[k] !== null) return posa(triada, posicio[k]);
			else triada = k;
			pinta();
		});
		arrossegable(p, {
			actiu: () => !bloquejat,
			enDeixar: (x, y) => {
				const sota = document.elementFromPoint(x, y) as HTMLElement | null;
				const desti = sota?.closest<HTMLElement>('[data-lloc], [data-safata]');
				if (!desti || !ctx.seccio.contains(desti)) return;
				posa(k, desti.dataset.lloc ?? null);
			},
		});
	});
	for (const [nom, d] of destins) {
		comBoto(d, () => {
			if (veDarrossegar() || bloquejat || triada === null) return;
			posa(triada, nom);
		});
	}
	safata.addEventListener('click', (ev) => {
		if (ev.target === safata && triada !== null && !bloquejat) posa(triada, null);
	});
	ctx.seccio.addEventListener('keydown', (ev) => {
		if (ev.key === 'Escape' && triada !== null) {
			triada = null;
			pinta();
		}
	});
	pinta();

	const explicacioDe = (k: number, lloc: string | null): HTMLElement => {
		// La de la peça (o d'una d'igual) per a aquest lloc; si no n'hi ha, la general
		const iguals = peces.flatMap((p, i) => (p.text === peces[k].text ? [i] : []));
		const totes = [k, ...iguals.filter((i) => i !== k)].flatMap((i) => explicacions[i]);
		const trobada = totes.find((x) => x.si === lloc) ?? totes.find((x) => x.si === null);
		if (trobada) return trobada.e;
		if (peces[k].va === null) return explicacioDeRecanvi('Aquesta peça no va enlloc.');
		return explicacioDeRecanvi(lloc === null ? 'Aquesta peça també s’ha de col·locar.' : `Aquesta peça no va ${noms.get(lloc) ?? `a ${lloc}`}.`);
	};

	return {
		comprova() {
			const r = corregeixLlocs(peces, posicio, [...destins.keys()], mode === 'classifica' ? 'grups' : 'forats');
			neteja();
			if (r.incomplet) return { tipus: 'incomplet', text: mode === 'omple' ? 'Omple tots els forats.' : mode === 'relaciona' ? 'Posa una parella a cada caixa.' : 'Posa cada peça en un grup.' };
			if (r.correcte) {
				elements.forEach((p, k) => posicio[k] !== null && marca(p, 'bona'));
				return { tipus: 'bona' };
			}
			r.errades.forEach((x) => marca(elements[x.peca], 'errada'));
			return { tipus: 'errada', explicacions: [...new Set(r.errades.map((x) => explicacioDe(x.peca, x.lloc)))] };
		},
		solucio() {
			const usats = new Set<string>();
			peces.forEach((p, k) => {
				posicio[k] = p.va !== null && !(capacitatU && usats.has(p.va)) ? p.va : null;
				if (posicio[k] !== null) usats.add(posicio[k]!);
			});
			triada = null;
			pinta();
			elements.forEach((p, k) => marca(p, posicio[k] !== null ? 'bona' : null));
		},
		reinicia() {
			posicio.fill(null);
			triada = null;
			neteja();
			pinta();
		},
		bloqueja(si) {
			bloquejat = si;
			triada = null;
			pinta();
			[...elements, ...destins.values()].forEach((e) => {
				e.setAttribute('aria-disabled', String(si));
				e.tabIndex = si ? -1 : 0;
			});
		},
	};
}

function ordena(ctx: Context): Controls {
	const elements = [...ctx.cos.querySelectorAll<HTMLElement>('[data-peca]')];
	const textos = elements.map(textDe);
	const explicacions = elements.map((p) =>
		[...p.querySelectorAll<HTMLElement>('[data-explicacio]')].map((e) => ({ si: e.dataset.si ?? null, e: guarda(ctx, e)! })),
	);
	const inicial = barreja(elements.length, llavorDe(ctx.seccio.dataset.titol + textos.join('|')));
	let ordre = [...inicial];
	let triada: number | null = null;
	let bloquejat = false;
	const llista = el('ol', { class: 'ordre-exint', 'aria-label': 'Peces per ordenar' });
	ctx.zona.appendChild(el('p', { class: 'pista-exint', text: 'Arrossega les peces, o toca’n una i després on va (també amb les fletxes).' }));
	ctx.zona.appendChild(llista);
	const files = elements.map((p) => {
		const li = el('li');
		li.appendChild(p);
		return li;
	});
	const neteja = () => elements.forEach((p) => marca(p, null));
	const pinta = () => {
		// Només es mou el que ha canviat de lloc, i qui tenia el focus el conserva
		const focus = document.activeElement as HTMLElement | null;
		ordre.forEach((k, i) => {
			if (llista.children[i] !== files[k]) llista.insertBefore(files[k], llista.children[i] ?? null);
		});
		if (focus && llista.contains(focus) && document.activeElement !== focus) focus.focus();
		elements.forEach((p, k) => {
			p.setAttribute('aria-pressed', String(triada === k));
			p.classList.toggle('triada', triada === k);
		});
		ctx.seccio.classList.toggle('amb-triada', triada !== null);
	};
	const mou = (k: number, a: number) => {
		const de = ordre.indexOf(k);
		ordre.splice(de, 1);
		ordre.splice(Math.max(0, Math.min(a, ordre.length)), 0, k);
		neteja();
		pinta();
		ctx.enCanviar();
	};
	elements.forEach((p, k) => {
		p.classList.add('fitxa-exint');
		comBoto(p, () => {
			if (veDarrossegar() || bloquejat) return;
			if (triada === null) triada = k;
			else if (triada === k) triada = null;
			else {
				const a = ordre.indexOf(k);
				const t = triada;
				triada = null;
				mou(t, a);
				elements[t].focus();
				return;
			}
			pinta();
		});
		p.addEventListener('keydown', (ev) => {
			if (bloquejat || (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown')) return;
			ev.preventDefault();
			if (triada !== k) {
				// Sense triar, les fletxes van d'una peça a l'altra
				const i = ordre.indexOf(k) + (ev.key === 'ArrowDown' ? 1 : -1);
				if (i >= 0 && i < ordre.length) elements[ordre[i]].focus();
				return;
			}
			mou(k, ordre.indexOf(k) + (ev.key === 'ArrowDown' ? 1 : -1));
			triada = k;
			pinta();
			p.focus();
		});
		arrossegable(p, {
			actiu: () => !bloquejat,
			enDeixar: (_x, y) => {
				// Va just davant de la primera peça que té el mig per sota del punt on l'has deixat
				const altres = ordre.filter((q) => q !== k);
				let a = altres.findIndex((q) => {
					const r = files[q].getBoundingClientRect();
					return y < r.top + r.height / 2;
				});
				if (a < 0) a = altres.length;
				triada = null;
				mou(k, a);
			},
		});
	});
	ctx.seccio.addEventListener('keydown', (ev) => {
		if (ev.key === 'Escape' && triada !== null) {
			triada = null;
			pinta();
		}
	});
	pinta();

	const explicacioDe = (k: number, sentit: 'abans' | 'despres'): HTMLElement => {
		const trobada = explicacions[k].find((x) => x.si === sentit) ?? explicacions[k].find((x) => x.si === null);
		return trobada?.e ?? explicacioDeRecanvi(sentit === 'abans' ? 'Aquesta peça va més avall.' : 'Aquesta peça va més amunt.');
	};

	return {
		comprova() {
			const r = corregeixOrdre(textos, ordre);
			neteja();
			if (r.correcte) {
				elements.forEach((p) => marca(p, 'bona'));
				return { tipus: 'bona' };
			}
			r.desplacades.forEach((x) => marca(elements[x.peca], 'errada'));
			return { tipus: 'errada', explicacions: [...new Set(r.desplacades.map((x) => explicacioDe(x.peca, x.sentit)))] };
		},
		solucio() {
			ordre = elements.map((_, k) => k);
			triada = null;
			pinta();
			elements.forEach((p) => marca(p, 'bona'));
		},
		reinicia() {
			ordre = [...inicial];
			triada = null;
			neteja();
			pinta();
		},
		bloqueja(si) {
			bloquejat = si;
			triada = null;
			pinta();
			elements.forEach((p) => {
				p.setAttribute('aria-disabled', String(si));
				p.tabIndex = si ? -1 : 0;
			});
		},
	};
}

function assenyala(ctx: Context): Controls {
	const bones = llegeixLinies(ctx.seccio.dataset.linia);
	// Les explicacions de les línies són les que no són dins de cap opció
	const deLinia = [...ctx.cos.querySelectorAll<HTMLElement>('[data-explicacio]')].filter((e) => !e.closest('[data-opcio]'));
	const perLinia = new Map<number, HTMLElement>();
	let general: HTMLElement | null = null;
	for (const e of deLinia) {
		guarda(ctx, e);
		if (e.dataset.linia === undefined) general ??= e;
		else for (const n of llegeixLinies(e.dataset.linia)) perLinia.set(n, e);
	}
	const codi = ctx.seccio.querySelector<HTMLElement>('[data-codi-linies]');
	const linies = codi ? [...codi.querySelectorAll<HTMLElement>('.line')] : [];
	if (codi) {
		ctx.zona.appendChild(codi);
		// Cada línia, en un bloc (els salts de línia de dins del <pre> ja no calen)
		codi.querySelectorAll('code').forEach((c) => [...c.childNodes].forEach((n) => n.nodeType === Node.TEXT_NODE && !n.textContent?.trim() && n.remove()));
		codi.classList.add('amb-linies');
	}
	let triada: number | null = null;
	let pas: 1 | 2 = 1;
	let bloquejat = false;
	const pinta = () =>
		linies.forEach((l, i) => {
			l.setAttribute('aria-pressed', String(triada === i + 1));
			l.classList.toggle('triada', triada === i + 1);
		});
	linies.forEach((l, i) => {
		l.dataset.num = String(i + 1);
		comBoto(l, () => {
			if (bloquejat || pas !== 1) return;
			triada = triada === i + 1 ? null : i + 1;
			linies.forEach((x) => marca(x, null));
			pinta();
			ctx.enCanviar();
		});
	});
	// El segon pas: per què falla (com un Tria)
	const segon = el('div', { class: 'segon-pas-exint', hidden: true });
	const pregunta = ctx.seccio.dataset.pregunta;
	segon.appendChild(el('p', { class: 'pregunta-exint', text: pregunta || 'Ara, per què falla?' }));
	ctx.zona.appendChild(segon);
	const opcions = controlsTria(ctx, [...ctx.cos.querySelectorAll<HTMLElement>('[data-opcio]')], false, segon);
	const bloquejaLinies = (si: boolean) =>
		linies.forEach((l) => {
			l.setAttribute('aria-disabled', String(si));
			l.tabIndex = si ? -1 : 0;
		});

	return {
		comprova() {
			if (pas === 2) return opcions.comprova();
			if (triada === null) return { tipus: 'incomplet', text: pregunta ? 'Toca una línia.' : 'Toca la línia que falla.' };
			const l = linies[triada - 1];
			if (!bones.includes(triada)) {
				marca(l, 'errada');
				return { tipus: 'errada', explicacions: [perLinia.get(triada) ?? general ?? explicacioDeRecanvi('Aquesta línia és correcta.')] };
			}
			marca(l, 'bona');
			pas = 2;
			bloquejaLinies(true);
			segon.hidden = false;
			segon.querySelector<HTMLElement>('[data-opcio]')?.focus();
			return { tipus: 'pas', text: 'Sí, és aquesta línia.' };
		},
		solucio() {
			triada = bones[0] ?? null;
			pinta();
			linies.forEach((l, i) => marca(l, bones.includes(i + 1) ? 'bona' : null));
			pas = 2;
			segon.hidden = false;
			opcions.solucio();
		},
		reinicia() {
			triada = null;
			pas = 1;
			linies.forEach((l) => marca(l, null));
			pinta();
			segon.hidden = true;
			opcions.reinicia();
			bloquejaLinies(false);
		},
		bloqueja(si) {
			bloquejat = si;
			bloquejaLinies(si || pas === 2);
			opcions.bloqueja(si);
		},
	};
}

const obert = (): Controls => ({
	comprova: () => ({ tipus: 'bona' }),
	solucio: () => {},
	reinicia: () => {},
	bloqueja: () => {},
});

// ---- La pràctica sencera ---------------------------------------------------------------

const ESTATS: Record<EstatExercici | 'res', { text: string; icona: keyof typeof ICONES; cercle: 'fet' | '' }> = {
	primera: { text: 'A la primera', icona: 'bona', cercle: 'fet' },
	despres: { text: 'Encertat després de fallar', icona: 'bona', cercle: 'fet' },
	// Mirar la solució també el fa fet: només hi ha fet o pendent
	solucio: { text: 'Has mirat la solució', icona: 'ull', cercle: 'fet' },
	// Un obert no es corregeix: fer-lo és mirar-ne la solució
	vist: { text: 'Fet', icona: 'bona', cercle: 'fet' },
	saltat: { text: 'Saltat', icona: 'saltat', cercle: '' },
	res: { text: 'Sense fer', icona: 'saltat', cercle: '' },
};

interface Exercici {
	seccio: HTMLElement;
	titol: string;
	obert: boolean;
	controls: Controls;
	/** Resolt en aquesta visita (encertat o amb la solució): es queda tal com està */
	resolt: boolean;
	/** Has fallat en aquest intent */
	fallat: boolean;
	pintaAccions: () => void;
}

export function iniciaPractica(arrel: HTMLElement) {
	const id = arrel.dataset.practica!;
	const seccions = [...arrel.querySelectorAll<HTMLElement>('[data-exint]')];
	if (!seccions.length) return;
	arrel.classList.add('viu');
	/** «7.1»: amb la lletra, el nom de l'exercici («7.1c») */
	const numero = arrel.dataset.numero ?? '';
	const codi = (n: number) => `${numero}${lletraExercici(n)}`;

	// ---- Progrés: al navegador i, si has entrat, al compte ----
	const clau = `exercicis:${id}`;
	let progres: Progres = {};
	try {
		progres = llegeixProgres(JSON.parse(localStorage.getItem(clau) ?? '{}'), seccions.length);
	} catch {}
	let ambCompte = false;
	const desaLocal = () => {
		try {
			localStorage.setItem(clau, JSON.stringify(progres));
		} catch {}
	};
	const envia = (n: number, r: Resultat) =>
		fetch('/api/exercicis', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ practica: id, exercici: n, estat: r.e, moment: r.t }),
		}).catch(() => {});
	const apunta = (n: number, estat: EstatExercici) => {
		const r = nouResultat(progres[n], estat, Date.now());
		if (!r) return;
		progres[n] = r;
		desaLocal();
		if (ambCompte) envia(n, r);
		pintaSumari();
	};

	// ---- El sumari d'exercicis de la dreta (el de la pàgina): on ets i com t'ha anat cada un ----
	const sumari = document.querySelector<HTMLElement>('[data-sumari-exercicis]');
	const enllacos = [...document.querySelectorAll<HTMLAnchorElement>('[data-va-exercici]')];
	const compte = document.querySelector<HTMLElement>('[data-compte-exercicis]');
	for (const a of enllacos) {
		a.addEventListener('click', (ev) => {
			if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button !== 0) return;
			ev.preventDefault();
			const on = a.dataset.vaExercici!;
			ves(on === 'resum' ? 'resum' : Number(on));
		});
	}

	// El resum: el de la pàgina (…#resum) o, si no n'hi ha, un de nou al final
	const idResum = 'titol-resum';
	const resum: HTMLElement =
		arrel.querySelector<HTMLElement>('[data-resum]') ?? arrel.appendChild(el('section', { class: 'resum-exint', id: 'resum', 'aria-labelledby': idResum }));
	resum.hidden = true;

	let actual: number | 'resum' = 0;
	const exercicis: Exercici[] = seccions.map((seccio, n) => prepara(seccio, n));

	function pintaSumari() {
		let fets = 0;
		for (const a of enllacos) {
			const on = a.dataset.vaExercici!;
			const esAquest = on === 'resum' ? actual === 'resum' : Number(on) === actual;
			if (esAquest) a.setAttribute('aria-current', 'step');
			else a.removeAttribute('aria-current');
			if (on === 'resum') continue;
			const n = Number(on);
			const e = ESTATS[progres[n]?.e ?? 'res'];
			a.dataset.estat = e.cercle;
			if (e.cercle === 'fet') fets++;
			a.title = `${codi(n)} · ${exercicis[n]?.titol || 'Exercici'} · ${e.text}`;
			const text = a.querySelector('[data-estat-text]');
			if (text) text.textContent = ` (${e.text})`;
		}
		if (compte) compte.textContent = `${fets}/${exercicis.length}`;
		// L'ajuda (error i dubte) parla de l'exercici que tens davant
		const n = actual === 'resum' ? null : actual;
		document.querySelectorAll<HTMLElement>('[data-codi-exercici]').forEach((e) => {
			e.textContent = n === null ? numero : codi(n);
		});
		document.querySelectorAll<HTMLElement>('.ajuda-exercici').forEach((e) => {
			const prefix = e.querySelector<HTMLElement>('.sobre-exercici');
			if (prefix) prefix.hidden = n === null;
		});
		document.querySelectorAll<HTMLAnchorElement>('.ajuda-exercici a[href^="/forum?"]').forEach((a) => {
			const url = new URL(a.href, location.href);
			if (n === null) url.searchParams.delete('exercici');
			else url.searchParams.set('exercici', lletraExercici(n));
			a.href = url.pathname + url.search;
		});
	}

	function prepara(seccio: HTMLElement, n: number): Exercici {
		seccio.id ||= `${id.replace(/[^a-z0-9]+/g, '-')}-${n + 1}`;
		const cos = seccio.querySelector<HTMLElement>('[data-cos]')!;
		const mecanica = seccio.dataset.exint!;
		const esObert = mecanica === 'Obert';
		const cap = seccio.querySelector<HTMLElement>('.cap-exint')!;
		cap.tabIndex = -1;
		// El nom de l'exercici, per dir-lo al Fòrum («7.1c»)
		cap.appendChild(el('span', { class: 'codi-exint', title: 'El nom d’aquest exercici', text: codi(n) }));
		const zona = el('div', { class: 'zona-exint' });
		const retorn = el('div', { class: 'retorn-exint', hidden: true });
		const avis = el('div', { class: 'avis-exint', 'aria-live': 'polite' }, retorn);
		const magatzem = el('div', { class: 'magatzem-exint', hidden: true });
		const justificacio = [...cos.querySelectorAll<HTMLDetailsElement>('[data-justificacio]')].find((j) => !j.closest('[data-opcio], [data-peca]')) ?? null;
		const accions = el('div', { class: 'accions-exint' });
		// A baix, la franja: el que diu la comprovació i els botons, sempre al mateix lloc
		const franja = el('div', { class: 'franja-exint' }, el('div', { class: 'dins-franja' }, avis, accions));
		darrere(cos, zona);
		if (justificacio) {
			justificacio.hidden = true;
			const titol = justificacio.querySelector('summary');
			if (esObert) {
				// A l'Obert, la justificació és la solució: surt oberta i no es plega
				justificacio.open = true;
				if (titol) {
					titol.textContent = 'Solució';
					titol.tabIndex = -1;
					titol.addEventListener('click', (ev) => ev.preventDefault());
				}
			} else {
				// Si l'encertes, ja saps la resposta: el perquè queda plegat, per si el vols
				justificacio.open = false;
				if (titol) titol.textContent = 'Vols veure per què?';
			}
			darrere(zona, justificacio);
		}
		afegeix(seccio, franja, magatzem);

		let mostrades: HTMLElement[] = [];
		const amagaRetorn = () => {
			retorn.hidden = true;
			for (const e of mostrades) magatzem.appendChild(e);
			mostrades = [];
			buida(retorn);
			delete retorn.dataset.tipus;
			delete franja.dataset.tipus;
		};
		const ctx: Context = {
			seccio,
			cos,
			zona,
			magatzem,
			enCanviar: () => {
				if (retorn.dataset.tipus !== 'bona') amagaRetorn();
			},
		};
		const controls =
			mecanica === 'Tria'
				? tria(ctx)
				: mecanica === 'Escriu'
					? escriu(ctx)
					: mecanica === 'Omple'
						? llocs(ctx, 'omple')
						: mecanica === 'Relaciona'
							? llocs(ctx, 'relaciona')
							: mecanica === 'Classifica'
								? llocs(ctx, 'classifica')
								: mecanica === 'Ordena'
									? ordena(ctx)
									: mecanica === 'Assenyala'
										? assenyala(ctx)
										: obert();
		netejaBuits(cos);
		// El codi de dins de les opcions i les peces no ha de rebre el focus pel seu compte: ja el rep la peça
		seccio.querySelectorAll<HTMLElement>('[data-opcio] pre, [data-peca] pre, .codi-exint pre').forEach((pre) => pre.removeAttribute('tabindex'));
		if (!zona.childNodes.length) zona.remove();

		const ex: Exercici = { seccio, titol: seccio.dataset.titol ?? '', obert: esObert, controls, resolt: false, fallat: false, pintaAccions: () => {} };

		const mostraRetorn = (tipus: 'bona' | 'errada' | 'incomplet' | 'pas' | 'solucio', titol: string, explicacions: HTMLElement[] = []) => {
			amagaRetorn();
			retorn.dataset.tipus = tipus;
			franja.dataset.tipus = tipus;
			const ic = tipus === 'bona' || tipus === 'pas' ? 'bona' : tipus === 'errada' ? 'errada' : tipus === 'solucio' ? 'ull' : 'info';
			retorn.appendChild(el('p', { class: 'titol-retorn' }, icona(ic), el('strong', { text: titol })));
			for (const e of explicacions) {
				retorn.appendChild(e);
				mostrades.push(e);
			}
			retorn.hidden = false;
		};

		const resol = (estat: EstatExercici) => {
			ex.resolt = true;
			controls.bloqueja(true);
			if (justificacio) justificacio.hidden = false;
			apunta(n, estat);
			ex.pintaAccions();
		};

		const boto = (text: string, accio: string, principal: boolean, ic?: keyof typeof ICONES, icDavant = false) => {
			const b = el('button', { type: 'button', class: principal ? 'boto' : 'boto boto-secundari', 'data-accio': accio });
			if (ic && icDavant) b.appendChild(icona(ic, 'icona-boto'));
			b.appendChild(document.createTextNode(text));
			if (ic && !icDavant) b.appendChild(icona(ic, 'icona-boto'));
			return b;
		};
		const bReinicia = boto('Reinicia', 'reinicia', false, 'torna', true);
		const bSolucio = boto('Mostra la solució', 'solucio', esObert, 'ull', true);
		const bComprova = boto('Comprova', 'comprova', true, 'bona', true);
		const esUltim = n === seccions.length - 1;
		const bSeguent = boto(esUltim ? 'Resum' : 'Següent', 'seguent', true, 'seguent');
		const esquerra = el('div', { class: 'accions-esquerra' }, ...(esObert ? [] : [bReinicia]), ...(esObert ? [] : [bSolucio]));
		const dreta = el('div', { class: 'accions-dreta' }, ...(esObert ? [bSolucio] : [bComprova]), bSeguent);
		afegeix(accions, esquerra, dreta);

		ex.pintaAccions = () => {
			bSolucio.hidden = ex.resolt;
			bComprova.hidden = ex.resolt;
			bSeguent.hidden = !ex.resolt;
		};
		ex.pintaAccions();

		bComprova.addEventListener('click', () => {
			const r = controls.comprova();
			if (r.tipus === 'incomplet') return mostraRetorn('incomplet', r.text);
			if (r.tipus === 'pas') return mostraRetorn('pas', r.text);
			if (r.tipus === 'errada') {
				ex.fallat = true;
				return mostraRetorn('errada', 'Encara no.', r.explicacions);
			}
			mostraRetorn('bona', 'Correcte.');
			resol(ex.fallat ? 'despres' : 'primera');
			bSeguent.focus({ preventScroll: true });
		});
		bSolucio.addEventListener('click', () => {
			if (esObert) {
				resol('vist');
				justificacio?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
				bSeguent.focus({ preventScroll: true });
				return;
			}
			controls.solucio();
			mostraRetorn('solucio', 'Aquesta és la solució.');
			resol('solucio');
			bSeguent.focus({ preventScroll: true });
		});
		// Reinicia: tot com al principi (el que ja tenies apuntat al progrés no s'esborra)
		bReinicia.addEventListener('click', () => {
			ex.resolt = false;
			ex.fallat = false;
			amagaRetorn();
			if (justificacio) {
				justificacio.hidden = true;
				justificacio.open = false;
			}
			controls.reinicia();
			controls.bloqueja(false);
			ex.pintaAccions();
			(seccio.querySelector<HTMLElement>('[tabindex="0"]') ?? cap).focus();
		});
		bSeguent.addEventListener('click', () => ves(esUltim ? 'resum' : n + 1));
		return ex;
	}

	function pintaResum() {
		const files = exercicis.map((ex, n) => {
			const r = progres[n];
			const e = ESTATS[r?.e ?? 'res'];
			const b = el(
				'button',
				{ type: 'button', class: 'fila-resum', 'data-estat': e.cercle },
				el('span', { class: 'icona-resum' }, icona('bona')),
				el('span', { class: 'num-resum', text: codi(n) }),
				el('span', { class: 'titol-resum', text: ex.titol || 'Exercici' }),
				el('span', { class: 'estat-resum', text: e.text }),
			);
			b.addEventListener('click', () => ves(n));
			return el('li', {}, b);
		});
		const accions = el('div', { class: 'accions-exint' });
		accions.appendChild(el('div', { class: 'accions-esquerra' }, el('a', { class: 'boto boto-secundari', href: arrel.dataset.teoria ?? '#' }, icona('enrere', 'icona-boto'), el('span', { text: 'Torna a la teoria' }))));
		if (arrel.dataset.seguent) {
			const seg = el('a', { class: 'boto', href: arrel.dataset.seguent }, el('span', { text: `Següent: ${arrel.dataset.seguentText ?? ''}` }), icona('seguent', 'icona-boto'));
			accions.appendChild(el('div', { class: 'accions-dreta' }, seg));
		}
		buida(resum);
		afegeix(
			resum,
			el('h2', { id: idResum, tabindex: '-1', text: 'Resum' }),
			el('p', { class: 'pista-exint', text: 'Toca un exercici per tornar-hi.' }),
			el('ol', { class: 'llista-resum' }, ...files),
			accions,
		);
	}

	function ves(on: number | 'resum', desplaca = true) {
		actual = on;
		exercicis.forEach((ex, n) => (ex.seccio.hidden = n !== on));
		resum.hidden = on !== 'resum';
		if (on === 'resum') pintaResum();
		pintaSumari();
		if (desplaca || location.hash) history.replaceState(null, '', on === 'resum' ? '#resum' : `#${lletraExercici(on)}`);
		if (desplaca) {
			// La pàgina torna al principi de l'exercici (sota la barra enganxada)
			if (arrel.scrollHeight > arrel.clientHeight + 1) arrel.scrollTop = 0;
			else arrel.scrollIntoView({ block: 'start' });
			(on === 'resum' ? resum.querySelector<HTMLElement>('h2') : exercicis[on].seccio.querySelector<HTMLElement>('.cap-exint'))?.focus({ preventScroll: true });
		}
		// L'exercici on ets, a la vista dins del sumari
		const marcat = sumari?.querySelector<HTMLElement>('[aria-current="step"]');
		marcat?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
	}

	// On comences: el de l'adreça (#c, #resum, o les antigues #exercici-3) o el primer
	const hash = location.hash.slice(1);
	const antic = /^exercici-(\d+)$/.exec(hash);
	const perLletra = posicioLletra(hash);
	const inici =
		hash === 'resum'
			? 'resum'
			: perLletra >= 0 && perLletra < exercicis.length
				? perLletra
				: antic && Number(antic[1]) >= 1 && Number(antic[1]) <= exercicis.length
					? Number(antic[1]) - 1
					: 0;
	ves(inici, false);
	// Si l'adreça porta un exercici (#c), el navegador hi saltaria i baixaria la pàgina (amagant el
	// títol de l'exercici sota la barra). A l'ordinador, es torna a dalt.
	if (location.hash && matchMedia('(min-width: 72rem)').matches) {
		const aDalt = () => {
			scrollTo(0, 0);
			arrel.scrollTop = 0;
		};
		requestAnimationFrame(aDalt);
		addEventListener('load', aDalt, { once: true });
	}

	// Amb sessió, el progrés del compte (i el que només era al navegador hi puja)
	fetch(`/api/exercicis?practica=${encodeURIComponent(id)}`)
		.then((r) => (r.ok ? r.json() : null))
		.then((dades: unknown) => {
			const d = dades as { usuari?: boolean; progres?: unknown } | null;
			if (!d?.usuari) return;
			ambCompte = true;
			const delCompte = llegeixProgres(d.progres, seccions.length);
			const tot = fusiona(progres, delCompte);
			for (const [k, r] of Object.entries(tot)) {
				const c = delCompte[Number(k)];
				if (!c || r.t > c.t) envia(Number(k), r);
			}
			progres = tot;
			desaLocal();
			pintaSumari();
			if (actual === 'resum') pintaResum();
		})
		.catch(() => {});
}
