// Validació pròpia dels formularis (en lloc de les bombolles del navegador, que surten en la llengua
// del navegador): el mateix avís que fa servir /login?compte=nou, el camp amb la vora corall i, a
// sota, el missatge (.error-camp, de Base.astro). Els formularis porten `novalidate` i, en enviar-se,
// criden `validaFormulari(form)`; amb `activaValidacio(form)` ja s'encarrega de tot ell mateix.
// El text d'un camp o d'un grup de ràdios es pot posar amb `data-error`.

const SENSE_VALIDAR = new Set(['hidden', 'file', 'button', 'submit', 'reset', 'image']);

// Els tipus del DOM no es resolen bé en aquest projecte (hi ha els de Cloudflare): ens quedem amb el que fem servir
interface Control extends HTMLElement {
	name: string;
	type: string;
	disabled: boolean;
	readOnly: boolean;
	validity: { valueMissing: boolean; typeMismatch: boolean };
	form: HTMLFormElement | null;
	checkValidity(): boolean;
}

function text(c: Control): string {
	const v = c.validity;
	const mig = c.dataset.error ?? c.closest<HTMLElement>('[data-error]')?.dataset.error;
	if (mig && v.valueMissing) return mig;
	const tipus = c.tagName === 'INPUT' ? c.type : '';
	if (v.valueMissing) {
		if (tipus === 'email') return 'Ens falta el teu correu.';
		if (tipus === 'checkbox') return 'Marca-ho per continuar.';
		if (tipus === 'radio' || c.tagName === 'SELECT') return 'Tria una opció.';
		return 'Això no pot quedar buit.';
	}
	// Els enllaços no es validen (es poden escriure com es vulgui); només el correu té format
	if (v.typeMismatch && tipus === 'email') return 'Aquest correu no és correcte: mira que hi hagi l’@ i el domini.';
	return 'Hi ha hagut un error. Revisa-ho i torna-ho a provar.';
}

function treuError(c: Control) {
	c.removeAttribute('aria-invalid');
	c.removeAttribute('aria-describedby');
	const id = c.dataset.valida;
	if (id) document.getElementById(id)?.remove();
	delete c.dataset.valida;
}

let comptador = 0;
const ambNeteja = new WeakSet<HTMLFormElement>();

/** Ensenya l'error de cada camp que no val i porta el cursor al primer. Torna si tot és correcte. */
export function validaFormulari(form: HTMLFormElement): boolean {
	if (!ambNeteja.has(form)) {
		ambNeteja.add(form);
		ajudaAEsborrar(form);
	}
	const camps = ([...form.elements] as unknown as Control[]).filter(
		(e) => ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.tagName) && !(e.tagName === 'INPUT' && SENSE_VALIDAR.has(e.type)),
	);
	camps.forEach(treuError);
	const dolents: Control[] = [];
	const vistos = new Set<string>();
	for (const c of camps) {
		if (c.disabled || c.readOnly || !c.checkVisibility() || c.checkValidity()) continue;
		// Un grup de ràdios (o una casella) s'avisa una sola vegada
		if (c.type === 'radio') {
			if (vistos.has(c.name)) continue;
			vistos.add(c.name);
		}
		dolents.push(c);
	}
	for (const c of dolents) {
		const p = document.createElement('p') as HTMLElement;
		p.className = 'error-camp';
		p.setAttribute('role', 'alert');
		p.id = `error-valida-${++comptador}`;
		p.textContent = text(c);
		const radio = c.type === 'radio';
		const grup = radio ? (c.closest<HTMLElement>('[role="radiogroup"]') ?? c.closest<HTMLElement>('ul') ?? c.closest<HTMLElement>('fieldset')) : null;
		const ancora = grup ?? c.closest<HTMLElement>('label.linia') ?? (radio ? (c.closest('label') ?? c) : c);
		// Una pregunta feta d'un <li>: l'avís hi va a dins (a fora d'una llista no hi pot haver un <p>)
		if (ancora.tagName === 'LI') ancora.appendChild(p);
		else ancora.parentNode?.insertBefore(p, ancora.nextSibling);
		if (!radio) c.setAttribute('aria-invalid', 'true');
		c.setAttribute('aria-describedby', p.id);
		c.dataset.valida = p.id;
	}
	if (dolents.length === 0) return true;
	dolents[0].focus({ preventScroll: true });
	dolents[0].scrollIntoView({ block: 'center' });
	return false;
}

/** Posa la validació pròpia a un formulari que s'envia sol (sense JavaScript propi en enviar-lo) */
export function activaValidacio(form: HTMLFormElement) {
	form.noValidate = true;
	form.addEventListener('submit', (e) => {
		if (!validaFormulari(form)) e.preventDefault();
	});
}

/** Quan corregeixes un camp, el seu avís marxa (en un grup de ràdios, en triar-ne una) */
function ajudaAEsborrar(form: HTMLFormElement) {
	const neteja = (e: Event) => {
		const c = e.target as Control;
		if (!c?.form) return;
		const mateixNom = c.type === 'radio' ? ([...form.querySelectorAll(`[name="${CSS.escape(c.name)}"]`)] as unknown as Control[]) : [c];
		if (c.checkValidity()) mateixNom.forEach(treuError);
	};
	form.addEventListener('input', neteja);
	form.addEventListener('change', neteja);
}
