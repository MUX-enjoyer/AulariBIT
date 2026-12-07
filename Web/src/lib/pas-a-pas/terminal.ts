// Escriu al terminal d'un pas a pas (src/components/pas-a-pas/Terminal.astro) el que ha sortit fins al pas actual.
// trossos: el que escriu cada pas ('' si no escriu res). Només salta de línia on el tros porta un \n.
// El del pas actual surt marcat i el d'abans, més suau. El cursor va al final de l'últim que ha sortit
// (cap línia buida a baix).
export function escriuTerminal(terminal: HTMLElement, trossos: string[], actual: number) {
	const sortida = terminal.querySelector<HTMLElement>('[data-sortida]')!;
	const pantalla = terminal.querySelector<HTMLElement>('[data-pantalla]')!;
	const linia = () => Object.assign(document.createElement('span'), { className: 'linia-terminal' });
	const files: HTMLElement[] = [linia()];
	trossos.slice(0, actual + 1).forEach((t, k) => {
		t.split('\n').forEach((tros, m) => {
			if (m > 0) files.push(linia());
			if (!tros) return;
			const el = document.createElement('span');
			el.className = k === actual ? 'nova' : 'vella';
			el.textContent = tros;
			files[files.length - 1].appendChild(el);
		});
	});
	// Cap línia buida al final (si l'última sortida acaba amb \n): el cursor es queda darrere del text
	while (files.length > 1 && !files[files.length - 1].childNodes.length) files.pop();
	files[files.length - 1].appendChild(Object.assign(document.createElement('span'), { className: 'cursor' }));
	sortida.replaceChildren(...files);
	baixaAlFinal(pantalla);
}

/**
 * Escriu un text sencer (el que ha sortit fins ara) i, a sota, un error opcional: en corall si és un missatge
 * de debò (de g++ o del programa quan peta), o més suau si va entre parèntesis (una nota). Per als «Prova-ho».
 */
export function escriuText(terminal: HTMLElement, text: string, error = '') {
	const sortida = terminal.querySelector<HTMLElement>('[data-sortida]')!;
	const pantalla = terminal.querySelector<HTMLElement>('[data-pantalla]')!;
	const linia = () => Object.assign(document.createElement('span'), { className: 'linia-terminal' });
	const files = text
		.replace(/\n$/, '')
		.split('\n')
		.map((t) => {
			const l = linia();
			if (t) l.appendChild(document.createTextNode(t));
			return l;
		});
	if (error) {
		const l = files.length === 1 && !text ? files[0] : files[files.push(linia()) - 1];
		l.appendChild(Object.assign(document.createElement('span'), { className: error.startsWith('(') ? 'nota' : 'error', textContent: error }));
	}
	files[files.length - 1].appendChild(Object.assign(document.createElement('span'), { className: 'cursor' }));
	sortida.replaceChildren(...files);
	baixaAlFinal(pantalla);
}

// Baixa sol fins a l'última línia
function baixaAlFinal(pantalla: HTMLElement) {
	pantalla.scrollTop = pantalla.scrollHeight;
}

/**
 * Perquè no calgui barra: l'alçada del terminal d'un <PasAPas> és la de tot el que acabarà sortint (amb les línies
 * que es parteixen per l'amplada), i com a mínim dues si escriu més d'un pas. Si l'explicació del costat és més alta,
 * el terminal creix amb ella. Després cal tornar a escriure el pas actual.
 */
export function ajustaTerminal(terminal: HTMLElement, trossos: string[]) {
	escriuTerminal(terminal, trossos, trossos.length - 1);
	const files = [...terminal.querySelectorAll<HTMLElement>('.linia-terminal')];
	const alt = parseFloat(getComputedStyle(files[0]).minHeight) || 1;
	const total = files.reduce((suma, f) => suma + Math.round(f.offsetHeight / alt), 0);
	const minim = trossos.filter((t) => t).length > 1 ? 2 : 1;
	terminal.style.setProperty('--pap-terminal-linies', String(Math.max(total, minim)));
}
