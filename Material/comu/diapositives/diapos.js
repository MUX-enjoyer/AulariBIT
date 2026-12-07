// Motor de les diapositives d'AulariBIT: escala el llenç, posa el peu, ressalta el codi
// i deixa passar d'una diapositiva a l'altra amb el teclat. Sense dependències.
//
//   → ↓ espai Re Pàg   endavant (si la diapositiva té elements .pas, primer els mostra d'un en un)
//   ← ↑ Av Pàg         enrere
//   Inici / Fi         primera / última
//   M                  mode clar o fosc
//   F                  pantalla completa
//   ?                  ajuda
//
// L'adreça porta el número de la diapositiva (#5), i ?mode=fosc obre en mode fosc.

(() => {
	const arrel = document.documentElement;
	const parametres = new URLSearchParams(location.search);

	// Mode clar o fosc: el de l'adreça, el desat o el del sistema
	let mode = parametres.get('mode');
	if (mode !== 'clar' && mode !== 'fosc') {
		try {
			mode = localStorage.getItem('mode-diapos');
		} catch {}
	}
	if (mode !== 'clar' && mode !== 'fosc') {
		mode = matchMedia('(prefers-color-scheme: dark)').matches ? 'fosc' : 'clar';
	}
	arrel.dataset.mode = mode;

	const canviaMode = () => {
		mode = mode === 'fosc' ? 'clar' : 'fosc';
		arrel.dataset.mode = mode;
		try {
			localStorage.setItem('mode-diapos', mode);
		} catch {}
	};

	// Ressaltat de codi, petit i dins de la paleta
	const CLAUS_CPP = new Set(
		('int double bool char void string vector const static class struct public private return if else while for ' +
			'using namespace true false and or not auto unsigned long short float size_t this new delete operator ' +
			'ostream istream stringstream template typename').split(' '),
	);
	const escapa = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
	const tok = (classe, s) => `<span class="${classe}">${escapa(s)}</span>`;

	const regles = {
		cpp: [
			[/^\/\/.*/, 'tk-com'],
			[/^\/\*[\s\S]*?\*\//, 'tk-com'],
			[/^"(?:\\.|[^"\\])*"/, 'tk-cad'],
			[/^'(?:\\.|[^'\\])*'/, 'tk-cad'],
			[/^#\s*\w+(?:\s*<[^>\n]*>)?/, 'tk-pre'],
			[/^[A-Za-z_]\w*/, (p) => (CLAUS_CPP.has(p) ? 'tk-clau' : null)],
		],
		bash: [
			[/^#.*/, 'tk-com'],
			[/^"(?:\\.|[^"\\])*"/, 'tk-cad'],
			[/^\$ /, 'tk-com'],
		],
		make: [
			[/^#.*/, 'tk-com'],
			[/^\$\([A-Za-z_]+\)|^\$[@<^]/, 'tk-clau'],
			[/^\.PHONY\b/, 'tk-clau'],
		],
	};

	const ressalta = (text, llenguatge) => {
		const llista = regles[llenguatge];
		if (!llista) return escapa(text);
		let sortida = '';
		let i = 0;
		let iniciLinia = true;
		while (i < text.length) {
			const resta = text.slice(i);
			let fet = false;
			// Makefile: «objectiu:» a principi de línia
			if (llenguatge === 'make' && iniciLinia) {
				const m = resta.match(/^[A-Za-z_.][\w.]*(?=\s*:(?!=))/);
				if (m) {
					sortida += tok('tk-clau', m[0]);
					i += m[0].length;
					iniciLinia = false;
					continue;
				}
			}
			for (const [re, classe] of llista) {
				const m = resta.match(re);
				if (m && m[0].length) {
					const c = typeof classe === 'function' ? classe(m[0]) : classe;
					sortida += c ? tok(c, m[0]) : escapa(m[0]);
					i += m[0].length;
					fet = true;
					break;
				}
			}
			if (!fet) {
				const ch = text[i];
				// Identificadors sencers: que «int» no s'encengui dins de «print»
				const paraula = resta.match(/^\w+/);
				const tros = paraula ? paraula[0] : ch;
				sortida += escapa(tros);
				i += tros.length;
			}
			iniciLinia = text[i - 1] === '\n';
		}
		return sortida;
	};

	const rangs = (txt) => {
		const s = new Set();
		for (const tros of (txt || '').split(',')) {
			const [a, b] = tros.split('-').map(Number);
			if (!a) continue;
			for (let k = a; k <= (b || a); k++) s.add(k);
		}
		return s;
	};

	for (const pre of document.querySelectorAll('pre')) {
		const codi = pre.querySelector('code') || pre;
		const llenguatge = (codi.className.match(/\b(cpp|bash|make)\b/) || [])[1];
		// Treu el primer salt de línia i la sagnia comuna, perquè el codi es pugui sagnar dins de l'HTML
		let text = codi.textContent.replace(/^\n/, '').replace(/\s+$/, '');
		const linies = text.split('\n');
		const sagnia = Math.min(...linies.filter((l) => l.trim()).map((l) => l.match(/^[\t]*/)[0].length));
		text = linies.map((l) => l.slice(sagnia)).join('\n');
		const destacades = rangs(pre.dataset.destaca);
		const html = ressalta(text, llenguatge)
			.split('\n')
			.map((l, k) => (destacades.has(k + 1) ? `<span class="linia-destacada">${l || ' '}</span>` : l))
			.join('\n');
		codi.innerHTML = html;
	}

	// Codi en línia amb `cometes` dins de text: res a fer, ja és <code>.

	// Peu i barra de progrés
	const diapos = [...document.querySelectorAll('.diapo')];
	const textPeu = document.body.dataset.peu || '';
	const marca = document.body.dataset.marca || '';
	diapos.forEach((d, k) => {
		if (d.classList.contains('portada')) return;
		const peu = document.createElement('div');
		peu.className = 'peu';
		peu.innerHTML =
			`<span class="marca"><img class="nomes-clar" src="${marca}aularibit-isotip-clar.svg" alt="">` +
			`<img class="nomes-fosc" src="${marca}aularibit-isotip-fosc.svg" alt=""><span>${escapa(textPeu)}</span></span>` +
			`<span>${String(k + 1).padStart(2, '0')} / ${String(diapos.length).padStart(2, '0')}</span>`;
		d.append(peu);
		const barra = document.createElement('div');
		barra.className = 'barra';
		barra.style.width = `${((k + 1) / diapos.length) * 100}%`;
		d.append(barra);
	});

	// Pas a pas: .pas, o tots els fills d'un element amb data-passos
	for (const contenidor of document.querySelectorAll('[data-passos]')) {
		for (const fill of contenidor.children) fill.classList.add('pas');
	}
	const passos = (d) => [...d.querySelectorAll('.pas')];

	let actual = 0;
	const mostra = (n, totsVisibles = false) => {
		actual = Math.max(0, Math.min(diapos.length - 1, n));
		diapos.forEach((d, k) => d.classList.toggle('activa', k === actual));
		for (const p of passos(diapos[actual])) p.classList.toggle('amagat', !totsVisibles);
		history.replaceState(null, '', `${location.pathname}${location.search}#${actual + 1}`);
	};
	const endavant = () => {
		const amagat = diapos[actual].querySelector('.pas.amagat');
		if (amagat) amagat.classList.remove('amagat');
		else if (actual < diapos.length - 1) mostra(actual + 1);
	};
	const enrere = () => {
		const vists = passos(diapos[actual]).filter((p) => !p.classList.contains('amagat'));
		if (vists.length) vists[vists.length - 1].classList.add('amagat');
		else if (actual > 0) mostra(actual - 1, true);
	};

	// Escala
	const escenari = document.querySelector('.escenari');
	const escala = () => {
		const e = Math.min(innerWidth / 1920, innerHeight / 1080);
		escenari.style.setProperty('--escala', e);
	};
	addEventListener('resize', escala);
	escala();

	// Ajuda
	const ajuda = document.createElement('div');
	ajuda.className = 'ajuda';
	ajuda.hidden = true;
	ajuda.innerHTML =
		'<kbd>→</kbd> <kbd>espai</kbd> endavant · <kbd>←</kbd> enrere<br><kbd>Inici</kbd> <kbd>Fi</kbd> primera i última<br>' +
		'<kbd>M</kbd> mode clar o fosc · <kbd>F</kbd> pantalla completa<br><kbd>Ctrl+P</kbd> desa-ho en PDF';
	document.body.append(ajuda);

	addEventListener('keydown', (e) => {
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		const k = e.key;
		if (['ArrowRight', 'ArrowDown', ' ', 'PageDown', 'Enter'].includes(k)) endavant();
		else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) enrere();
		else if (k === 'Home') mostra(0);
		else if (k === 'End') mostra(diapos.length - 1, true);
		else if (k === 'm' || k === 'M') canviaMode();
		else if (k === 'f' || k === 'F') {
			if (document.fullscreenElement) document.exitFullscreen();
			else arrel.requestFullscreen();
		} else if (k === '?') ajuda.hidden = !ajuda.hidden;
		else return;
		e.preventDefault();
	});
	addEventListener('click', (e) => {
		if (e.target.closest('a, .ajuda')) return;
		if (e.clientX < innerWidth / 3) enrere();
		else endavant();
	});

	// El cursor s'amaga si no es mou (per gravar)
	let temps;
	addEventListener('mousemove', () => {
		document.body.classList.remove('sense-cursor');
		clearTimeout(temps);
		temps = setTimeout(() => document.body.classList.add('sense-cursor'), 1500);
	});

	const deLAdreca = () => {
		const n = parseInt(location.hash.slice(1), 10);
		if (Number.isFinite(n) && n - 1 !== actual) mostra(n - 1, true);
	};
	addEventListener('hashchange', deLAdreca);
	mostra(0);
	deLAdreca();
})();
