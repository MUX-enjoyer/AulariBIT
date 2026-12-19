// Els controls de qualsevol pas a pas (el marc és src/components/pas-a-pas/MarcPasAPas.astro).
// Fa anar els botons de moure's i «Reprodueix», els punts (o la barra, si hi ha molts passos), el comptador i el
// teclat. Botons, tecles, textos i límits surten de definicio.ts. Qui el fa servir només diu quants passos hi ha
// i com es pinta cadascun.
//
//   const control = controlaPasAPas(arrel, { total: 5, pinta: (i) => { … } });
//   control.canviaTotal(12);   // si els passos canvien (un interactiu que torna a calcular)

import { BOTONS, COMPORTAMENT, TEXTOS, type Accio } from './definicio';

export interface OpcionsPasAPas {
	/** Quants passos hi ha */
	total: number;
	/** Pinta el pas i (des de 0) */
	pinta: (i: number) => void;
	/** Pas on comença (per defecte, el primer) */
	inicial?: number;
}

export interface ControlPasAPas {
	ves(i: number): void;
	actual(): number;
	total(): number;
	/** Canvia el nombre de passos i va al pas i (per defecte, el primer) */
	canviaTotal(n: number, i?: number): void;
	atura(): void;
}

export function controlaPasAPas(arrel: HTMLElement, op: OpcionsPasAPas): ControlPasAPas {
	const controls = arrel.querySelector<HTMLElement>(':scope > [data-controls]')!;
	const punts = controls.querySelector<HTMLElement>('[data-punts]')!;
	const progres = controls.querySelector<HTMLElement>('[data-progres]')!;
	const omple = progres.querySelector<HTMLElement>('[data-omple]')!;
	const comptador = controls.querySelector<HTMLElement>('[data-comptador]')!;
	const boto = (a: string) => controls.querySelector<HTMLButtonElement>(`[data-accio=${a}]`)!;
	const reprodueix = boto('reprodueix');
	const interval = Number(arrel.dataset.interval || COMPORTAMENT.interval) * 1000;
	// La velocitat (si el marc porta el botó): cada clic, la següent de la definició
	const botoVelocitat = controls.querySelector<HTMLButtonElement>('[data-accio=velocitat]');
	let velocitat = 0;
	const ritme = () => interval / COMPORTAMENT.velocitats[velocitat];
	let total = Math.max(1, op.total);
	let actual = 0;
	let rellotge: number | undefined;

	arrel.classList.add('viu');
	controls.hidden = false;

	// Un punt per pas o, amb molts passos (o si els punts no hi caben), la barra
	const avanc = punts.parentElement!;
	// Al mòbil no hi ha ni punts ni barra (MarcPasAPas.astro els amaga): no cal mirar si hi caben
	const estret = matchMedia('(max-width: 48rem)');
	estret.addEventListener('change', () => triaForma());
	function triaForma() {
		let ambPunts = total <= COMPORTAMENT.maxPunts;
		if (ambPunts && !estret.matches) {
			punts.hidden = false;
			ambPunts = punts.scrollWidth <= avanc.clientWidth;
		}
		punts.hidden = !ambPunts;
		progres.hidden = ambPunts;
		controls.classList.toggle('amb-barra', !ambPunts);
	}
	function fesPunts() {
		// El comptador fa sempre l'amplada de «total / total»: no es mou quan canvia el número
		comptador.style.minWidth = `${TEXTOS.comptador(total, total).length}ch`;
		punts.replaceChildren();
		if (total <= COMPORTAMENT.maxPunts) {
			for (let i = 0; i < total; i++) {
				const b = document.createElement('button');
				b.type = 'button';
				b.className = 'punt';
				b.setAttribute('aria-label', TEXTOS.pas(i + 1));
				b.addEventListener('click', () => (atura(), ves(i)));
				punts.appendChild(b);
			}
		}
		triaForma();
	}
	new ResizeObserver(triaForma).observe(avanc);

	function ves(i: number) {
		actual = Math.max(0, Math.min(total - 1, i));
		[...punts.children].forEach((p, k) => {
			p.classList.toggle('fet', k <= actual);
			p.setAttribute('aria-current', String(k === actual));
		});
		omple.style.width = `${((actual + 1) / total) * 100}%`;
		comptador.textContent = TEXTOS.comptador(actual + 1, total);
		boto('inici').disabled = boto('enrere').disabled = actual === 0;
		boto('endavant').disabled = boto('final').disabled = actual === total - 1;
		op.pinta(actual);
	}

	function atura() {
		clearInterval(rellotge);
		rellotge = undefined;
		reprodueix.setAttribute('aria-pressed', 'false');
		arrel.classList.remove('reproduint');
	}
	function comenca() {
		if (actual === total - 1) ves(0);
		reprodueix.setAttribute('aria-pressed', 'true');
		arrel.classList.add('reproduint');
		rellotge = window.setInterval(() => {
			if (actual >= total - 1) return atura();
			ves(actual + 1);
		}, ritme());
	}
	function canviaVelocitat() {
		velocitat = (velocitat + 1) % COMPORTAMENT.velocitats.length;
		botoVelocitat!.textContent = TEXTOS.velocitat(COMPORTAMENT.velocitats[velocitat]);
		if (rellotge) {
			clearInterval(rellotge);
			comenca();
		}
	}

	const salts: Record<Accio, () => number> = {
		inici: () => 0,
		enrere: () => actual - 1,
		endavant: () => actual + 1,
		final: () => total - 1,
	};
	controls.querySelectorAll<HTMLButtonElement>('[data-accio]').forEach((b) =>
		b.addEventListener('click', () => {
			const a = b.dataset.accio!;
			if (a === 'reprodueix') return rellotge ? atura() : comenca();
			if (a === 'velocitat') return canviaVelocitat();
			if (!(a in salts)) return;
			atura();
			ves(salts[a as Accio]());
		}),
	);
	progres.addEventListener('click', (e) => {
		const r = progres.getBoundingClientRect();
		atura();
		ves(Math.floor(((e.clientX - r.left) / r.width) * total));
	});

	// El teclat, quan el focus és al marc (no quan escrius en un camp de dins)
	arrel.tabIndex = 0;
	arrel.addEventListener('keydown', (e) => {
		const t = e.target as HTMLElement;
		if (t.closest('input, textarea, select, [contenteditable], .cm-editor')) return;
		const boto = BOTONS.find((b) => b.tecla === e.key);
		if (!boto) return;
		e.preventDefault();
		atura();
		ves(salts[boto.accio]());
	});

	fesPunts();
	ves(op.inicial ?? 0);

	return {
		ves: (i) => (atura(), ves(i)),
		actual: () => actual,
		total: () => total,
		canviaTotal(n, i = 0) {
			atura();
			total = Math.max(1, n);
			fesPunts();
			ves(i);
		},
		atura,
	};
}
