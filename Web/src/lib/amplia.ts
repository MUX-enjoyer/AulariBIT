// «Amplia»: obre una figura o un pas a pas a tota la pantalla, per veure'l gran.
// El botó (data-amplia) va dins de l'element que s'amplia ([data-ampliable]), fora del dibuix: a la
// figura, a dalt a la dreta; al pas a pas, a la capçalera. L'element es mou sencer a un <dialog>, amb
// els seus controls i el seu estat (el pas a pas continua funcionant), i en tancar torna al seu lloc.

let dialeg: HTMLDialogElement | null = null;
let lloc: Comment | null = null;
let ampliat: HTMLElement | null = null;
let boto: HTMLButtonElement | null = null;

const CREU = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

function creaDialeg(): HTMLDialogElement {
	const d = document.createElement('dialog');
	d.className = 'dialeg-amplia';
	d.setAttribute('aria-label', 'Ampliat');
	d.innerHTML = `<button type="button" class="tanca-amplia" aria-label="Tanca">${CREU}</button><div class="lloc-amplia"></div>`;
	d.querySelector('.tanca-amplia')!.addEventListener('click', () => d.close());
	d.addEventListener('close', torna);
	document.body.appendChild(d);
	return d;
}

function torna() {
	if (ampliat && lloc) {
		lloc.replaceWith(ampliat);
		delete ampliat.dataset.ampliat;
	}
	if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
	boto?.focus();
	ampliat = lloc = boto = null;
}

async function amplia(el: HTMLElement, b: HTMLButtonElement) {
	dialeg ??= creaDialeg();
	lloc = document.createComment('ampliat');
	el.replaceWith(lloc);
	el.dataset.ampliat = '';
	dialeg.querySelector('.lloc-amplia')!.appendChild(el);
	ampliat = el;
	boto = b;
	dialeg.showModal();
	// Al mòbil, pantalla completa de debò (sense les barres del navegador) si ho deixa (no a l'iPhone).
	// No es gira sola: si la vols en horitzontal, gires el mòbil.
	if (matchMedia('(pointer: coarse)').matches && document.fullscreenEnabled) {
		try {
			await dialeg.requestFullscreen({ navigationUI: 'hide' });
		} catch {}
	}
}

export function iniciaAmplia() {
	document.querySelectorAll<HTMLButtonElement>('[data-amplia]').forEach((b) => {
		if ('ampliaLlest' in b.dataset) return;
		b.dataset.ampliaLlest = '';
		b.addEventListener('click', () => {
			const el = b.closest<HTMLElement>('[data-ampliable]');
			if (!el) return;
			if (el.dataset.ampliat !== undefined) dialeg?.close();
			else amplia(el, b);
		});
	});
}
