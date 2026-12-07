// Pantalla completa de la pràctica: el botó posa el navegador a pantalla completa (com F11) i
// html[data-completa] amaga la capçalera de la web. En surts amb el mateix botó, amb Esc o amb F11.
// Si el navegador no deixa posar-se a pantalla completa (iPhone, una finestra encastada…), només
// s'amaga la capçalera, i el mateix botó la torna a mostrar.

const arrel = document.documentElement;

export function iniciaPantallaCompleta(boto: HTMLButtonElement | null) {
	if (!boto) return;

	const pinta = () => {
		const dins = arrel.hasAttribute('data-completa');
		boto.setAttribute('aria-pressed', String(dins));
		const text = dins ? 'Surt de la pantalla completa (Esc)' : 'Pantalla completa (F11)';
		boto.title = text;
		boto.setAttribute('aria-label', dins ? 'Surt de la pantalla completa' : 'Pantalla completa');
	};
	const posa = (dins: boolean) => {
		if (dins) arrel.setAttribute('data-completa', '');
		else arrel.removeAttribute('data-completa');
		pinta();
	};

	async function commuta() {
		const dins = arrel.hasAttribute('data-completa');
		if (!dins) {
			posa(true);
			try {
				if (!document.fullscreenElement) await arrel.requestFullscreen?.({ navigationUI: 'hide' });
			} catch {
				// Sense pantalla completa del navegador: es queda només sense capçalera
			}
		} else {
			posa(false);
			if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
		}
	}

	boto.addEventListener('click', () => {
		commuta();
		boto.blur();
	});
	// Esc (o el navegador que en surt pel seu compte): torna la capçalera
	document.addEventListener('fullscreenchange', () => {
		if (!document.fullscreenElement && arrel.hasAttribute('data-completa')) posa(false);
	});
	// F11, en aquesta pàgina, fa el mateix que el botó (si no, el navegador ho ocuparia tot però la
	// capçalera es quedaria)
	document.addEventListener('keydown', (e) => {
		if (e.key !== 'F11' || e.altKey || e.ctrlKey || e.metaKey) return;
		e.preventDefault();
		commuta();
	});
	pinta();
}
