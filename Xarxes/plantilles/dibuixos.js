// Dibuixos per als carrusels, amb el mateix llenguatge que els de la web però a mida d'Instagram.
// Cada <svg data-memoria='{…}'> es converteix en un dibuix de memòria:
//   variables: [{ nom: 'q', a: 'n' }]          punter (a: null → nullptr, amb la ratlla)
//              [{ valor: 'x = 5' }]             variable normal, amb el valor a dins
//              [{ nom: 'p', valor: '?' }]       punter sense inicialitzar
//              nota: 'nullptr'                  un text al costat de la caixa
//              antiga: 'n'                      la fletxa que hi havia (discontínua i apagada, amb una creu corall), p. ex. després de p = nullptr
//              corall: true                     la fletxa, en corall: apunta a una dada que ja no hi és (després de delete p)
//              discontinua: true                la fletxa, discontínua i apagada (p. ex. després de delete p)
//   heap:      [{ id: 'n', valor: 3, estat }]   estat: 'nova' (corall ple), 'alliberada' o 'fuita'
//                                               (corall discontinu, amb l'etiqueta al costat); 'esborrada' (apagada i ratllada amb una creu corall)
//   titols:    true per posar «pila de crides» i «memòria dinàmica» a dalt
//   escala:    per fer-lo més gran o més petit (1 per defecte: el text, a la mida del text de les imatges)
(() => {
	const NS = 'http://www.w3.org/2000/svg';
	const TINTA = '#2E2A6B', SUAU = '#5C5891', CORALL = '#FF6C4A', CARTA = '#FBF7F2';
	const H = 84, FILA = 120, WV = 84, WH = 110, GRUIX = 5;
	const XNOM = 40, XVAR = 66, XHEAP = 400, DALT = 76;
	const TEXT = 38; // la --mida-text de estil.css
	const ampleText = (t) => String(t).length * TEXT * 0.52;
	const ETIQUETES = { alliberada: 'alliberada', fuita: 'fuita', esborrada: 'esborrada' };

	const el = (nom, atr = {}, fill) => {
		const e = document.createElementNS(NS, nom);
		for (const [k, v] of Object.entries(atr)) e.setAttribute(k, v);
		if (fill != null) e.textContent = fill;
		return e;
	};

	for (const svg of document.querySelectorAll('svg[data-memoria]')) {
		const d = JSON.parse(svg.dataset.memoria);
		const vars = d.variables ?? [], heap = d.heap ?? [];
		const dalt = d.titols === false ? 10 : DALT;
		// Les variables, una per fila; la memòria dinàmica, en columna, amb un desplaçament per fila si cal
		const files = Math.max(vars.length, ...heap.map((c, i) => (c.fila ?? i) + 1), 1);
		const yFila = (i) => dalt + i * FILA;
		const amplades = heap.map((c) => Math.max(WH, ampleText(c.valor) + 40));
		const ampleNotes = Math.max(0, ...vars.map((v) => (v.nota ? ampleText(v.nota) + 30 : 0)));
		const ampleEtiq = Math.max(0, ...heap.map((c) => { const e = c.etiqueta ?? ETIQUETES[c.estat]; return e ? ampleText(e) + 30 : 0; }));
		const ample = heap.length || d.titols !== false ? Math.max(XHEAP + Math.max(WH, ...amplades) + ampleEtiq, d.titols === false ? 0 : XHEAP + ampleText('memòria dinàmica')) : XVAR + WV + ampleNotes;
		const alt = yFila(files - 1) + H + 10;
		const id = 'f' + Math.random().toString(36).slice(2, 8);
		svg.setAttribute('viewBox', `0 0 ${ample} ${alt}`);
		svg.setAttribute('width', ample * (d.escala ?? 1));
		svg.setAttribute('class', 'memoria');
		const defs = el('defs');
		const m = el('marker', { id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse', markerUnits: 'strokeWidth' });
		m.append(el('path', { d: 'M0,0 L10,5 L0,10 z', fill: TINTA }));
		const ms = el('marker', { id: id + 's', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto', markerUnits: 'strokeWidth' });
		ms.append(el('path', { d: 'M0,0 L10,5 L0,10 z', fill: SUAU }));
		const mc = el('marker', { id: id + 'c', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto', markerUnits: 'strokeWidth' });
		mc.append(el('path', { d: 'M0,0 L10,5 L0,10 z', fill: CORALL }));
		defs.append(m, ms, mc);
		svg.append(defs);
		const text = { 'font-family': 'IBM Plex Sans', fill: TINTA };

		if (d.titols !== false) {
			svg.append(el('text', { ...text, x: 0, y: 34, 'font-size': TEXT, fill: SUAU }, 'pila de crides'));
			svg.append(el('text', { ...text, x: XHEAP, y: 34, 'font-size': TEXT, fill: SUAU }, 'memòria dinàmica'));
		}

		// Memòria dinàmica
		const caixa = {};
		heap.forEach((c, i) => {
			const y = yFila(c.fila ?? i), w = amplades[i];
			caixa[c.id] = { x: XHEAP, y, w };
			const discontinu = c.estat === 'alliberada' || c.estat === 'fuita' || c.estat === 'esborrada';
			svg.append(el('rect', {
				x: XHEAP, y, width: w, height: H,
				fill: c.estat === 'nova' ? CORALL : CARTA,
				stroke: c.estat === 'esborrada' ? SUAU : discontinu ? CORALL : TINTA,
				'stroke-width': GRUIX + 1,
				...(discontinu ? { 'stroke-dasharray': '16 11' } : {}),
			}));
			svg.append(el('text', { ...text, x: XHEAP + w / 2, y: y + H / 2 + 13, 'font-size': TEXT, 'font-weight': c.estat === 'nova' ? 700 : 400, 'text-anchor': 'middle', ...(c.estat === 'esborrada' ? { fill: SUAU } : {}) }, c.valor));
			// La caixa esborrada: una creu corall sencera per sobre
			if (c.estat === 'esborrada') for (const [a, b] of [[y, y + H], [y + H, y]]) svg.append(el('line', { x1: XHEAP - 8, y1: a + (a < b ? -8 : 8), x2: XHEAP + w + 8, y2: b + (a < b ? 8 : -8), stroke: CORALL, 'stroke-width': 7 }));
			const etiq = c.etiqueta ?? ETIQUETES[c.estat];
			if (etiq) svg.append(el('text', { ...text, x: XHEAP + w + 30, y: y + H / 2 + 13, 'font-size': TEXT, fill: SUAU }, etiq));
		});

		// Pila de crides
		vars.forEach((v, i) => {
			const y = yFila(i);
			if (v.nota) svg.append(el('text', { ...text, x: XVAR + WV + 30, y: y + H / 2 + 13, 'font-size': TEXT, fill: SUAU }, v.nota));
			if (v.nom && v.valor != null) {
				svg.append(el('text', { ...text, x: XNOM, y: y + H / 2 + 13, 'font-size': TEXT, 'font-weight': 700, 'text-anchor': 'end' }, v.nom));
				svg.append(el('rect', { x: XVAR, y, width: WV, height: H, fill: CARTA, stroke: TINTA, 'stroke-width': GRUIX }));
				svg.append(el('text', { ...text, x: XVAR + WV / 2, y: y + H / 2 + 13, 'font-size': TEXT, 'text-anchor': 'middle' }, v.valor));
				return;
			}
			if (v.valor != null) {
				const w = 60 + String(v.valor).length * 26;
				svg.append(el('rect', { x: XVAR + WV / 2 - w / 2, y, width: w, height: H, fill: CARTA, stroke: TINTA, 'stroke-width': GRUIX }));
				svg.append(el('text', { ...text, x: XVAR + WV / 2, y: y + H / 2 + 13, 'font-size': TEXT, 'text-anchor': 'middle' }, v.valor));
				return;
			}
			svg.append(el('text', { ...text, x: XNOM, y: y + H / 2 + 13, 'font-size': TEXT, 'font-weight': 700, 'text-anchor': 'end' }, v.nom));
			svg.append(el('rect', { x: XVAR, y, width: WV, height: H, fill: CARTA, stroke: TINTA, 'stroke-width': GRUIX }));
			const apagada = { stroke: SUAU, 'stroke-dasharray': '14 10', 'marker-end': `url(#${id}s)` };
			if (v.a == null) {
				svg.append(el('line', { x1: XVAR, y1: y + H, x2: XVAR + WV, y2: y, stroke: TINTA, 'stroke-width': GRUIX }));
				// La fletxa que hi havia abans, apagada i discontínua, amb una creu corall al mig: l'hem treta
				if (v.antiga) {
					const c = caixa[v.antiga], xa = XVAR + WV + 10, xb = c.x - 6, ya = y + H / 2, yb = c.y + H / 2, mx = (xa + xb) / 2, my = (ya + yb) / 2, r = 22;
					svg.append(el('line', { x1: xa, y1: ya, x2: xb, y2: yb, 'stroke-width': GRUIX, ...apagada }));
					for (const k of [1, -1]) svg.append(el('line', { x1: mx - r, y1: my - k * r, x2: mx + r, y2: my + k * r, stroke: CORALL, 'stroke-width': 8 }));
				}
				return;
			}
			const x0 = XVAR + WV / 2, y0 = y + H / 2, c = caixa[v.a];
			// corall: la fletxa encara hi és, però apunta a una dada que ja no existeix (p. ex. després de delete p)
			const color = v.corall ? CORALL : v.discontinua ? SUAU : TINTA;
			svg.append(el('circle', { cx: x0, cy: y0, r: 9, fill: color }));
			svg.append(el('line', { x1: x0, y1: y0, x2: c.x - 4, y2: c.y + H / 2, stroke: color, 'stroke-width': GRUIX, 'marker-end': `url(#${id}${v.corall ? 'c' : ''})`, ...(v.discontinua ? apagada : {}) }));
		});
	}

	// Iteracions d'un bucle repartides entre threads (PAR), com el DibuixIteracions de la web.
	// Cada <svg data-iteracions='{…}'>:
	//   n, nt, estrategia ('block', 'cyclic', 'block-cyclic' amb bs) o propietaris (el thread de cada iteració)
	//   linia: elements per línia de cache (claudàtors a sota; amb falsSharing, les compartides en corall i el text en negreta)
	//   cost: el cost de cada iteració (barres a dalt i, a sota, la feina de cada thread; la més gran, en corall)
	//   titol: el nom de la fila, a dalt; esquerra: un nom a l'esquerra (p. ex. «A»); senseNumero: «línia», sense número; primeraLinia: el número de la primera línia de cache (0 per defecte)
	//   textos: el text de cada casella (en lloc del número del thread); sobre: un text a sobre de cada casella (p. ex. qui l'escriu)
	//   ressalta: el número d'un thread que es pinta en corall (el que en fa més, com a la web)
	//   colors: "distints" → indi clar, corall clar, indi mitjà i sorra, que es distingeixen més que els tons d'indi
	//   Un null a propietaris és una casella que no és de ningú (espai buit, padding): discontínua; amb guio, hi posa un «-».
	// Els threads, en quatre intensitats d'indi (les de la web: el 10, 32, 60 i 88 % de tinta sobre el fons), amb el número a dins.
	const FONS_T = ['#E7E3E5', '#B9B5C7', '#807CA1', '#47437B'], TEXT_T = [TINTA, TINTA, CARTA, CARTA];
	// Amb "colors": "distints", quatre colors que es distingeixen més que els tons d'indi però lliguen amb la marca:
	// indi clar, corall clar, indi mitjà i sorra (alternen fred i càlid, perquè dues files seguides no s'assemblin)
	const DISTINTS = ['#D3D0EE', '#FFD3C8', '#9C98C9', '#EADBC0'];
	const paleta = (d) => (d.colors === 'distints' ? { fons: DISTINTS, text: [TINTA, TINTA, TINTA, TINTA] } : { fons: FONS_T, text: TEXT_T });
	const CODI = 32; // la --mida-codi de estil.css
	for (const svg of document.querySelectorAll('svg[data-iteracions]')) {
		const d = JSON.parse(svg.dataset.iteracions);
		const nt = d.nt ?? 4, bs = d.bs ?? 1, n = d.propietaris?.length ?? d.n;
		const qui = d.propietaris ?? Array.from({ length: n }, (_, i) =>
			d.estrategia === 'cyclic' ? i % nt
			: d.estrategia === 'block-cyclic' ? Math.floor(i / bs) % nt
			: Math.min(Math.floor(i / Math.floor(n / nt)), nt - 1));
		const W = d.ample ?? 46, HC = 62, HB = 170, G = 3, { fons: FT, text: TT } = paleta(d);
		const mono = { 'font-family': 'JetBrains Mono', 'font-size': CODI, 'text-anchor': 'middle' };
		const parts = [];
		let y = 4;
		if (d.titol) { parts.push(el('text', { 'font-family': 'IBM Plex Sans', 'font-weight': 700, 'font-size': TEXT, fill: TINTA, x: 0, y: y + 34 }, d.titol)); y += 62; }
		const totals = Array.from({ length: nt }, (_, t) => (d.cost ?? []).reduce((s, c, i) => s + (qui[i] === t ? c : 0), 0));
		const maxTotal = Math.max(...totals);
		if (d.cost) {
			const max = Math.max(...d.cost);
			d.cost.forEach((c, i) => {
				const h = (c / max) * HB;
				parts.push(el('rect', { x: i * W + 6, y: y + HB - h, width: W - 12, height: h, fill: FONS_T[qui[i] % 4], stroke: TINTA, 'stroke-width': G }));
			});
			y += HB + 12;
		}
		if (d.sobre) {
			d.sobre.forEach((s, i) => s && parts.push(el('text', { 'font-family': 'IBM Plex Sans', 'font-weight': 700, 'font-size': TEXT, 'text-anchor': 'middle', fill: TINTA, x: i * W + W / 2, y: y + 38 }, s)));
			y += 60;
		}
		const yCel = y;
		qui.forEach((t, i) => {
			const buit = t === null;
			parts.push(el('rect', { x: i * W, y, width: W, height: HC, fill: buit ? CARTA : t === d.ressalta ? CORALL : FT[t % 4], stroke: buit ? SUAU : TINTA, 'stroke-width': G, ...(buit ? { 'stroke-dasharray': '10 7' } : {}) }));
			const txt = d.textos && d.textos[i] !== '' ? d.textos[i] : buit ? (d.guio ? '-' : '') : t;
			parts.push(el('text', { ...mono, 'font-weight': 700, fill: buit ? SUAU : t === d.ressalta ? TINTA : TT[t % 4], x: i * W + W / 2, y: y + HC / 2 + 11 }, txt));
		});
		y += HC;
		if (d.linia) {
			for (let k = 0; k * d.linia < n; k++) {
				const de = k * d.linia, fins = Math.min(n, de + d.linia);
				const compartida = d.falsSharing && new Set(qui.slice(de, fins).filter((t) => t !== null)).size > 1;
				const a = de * W + 4, b = fins * W - 4, yl = y + 12;
				parts.push(el('path', { d: `M${a},${yl} V${yl + 12} H${b} V${yl}`, fill: 'none', stroke: compartida ? CORALL : TINTA, 'stroke-width': compartida ? 6 : G }));
				parts.push(el('text', { ...mono, 'font-weight': compartida ? 700 : 400, fill: compartida ? TINTA : SUAU, x: (a + b) / 2, y: yl + 50 }, d.senseNumero ? 'línia' : `línia ${k + (d.primeraLinia ?? 0)}`));
			}
			y += 74;
		}
		if (d.cost) {
			// La feina de cada thread, en una fila: el que en fa més (el que marca el temps), en corall
			const ample = n * W, cada = ample / nt;
			totals.forEach((s, t) => {
				const x0 = t * cada + 4;
				parts.push(el('rect', { x: x0, y: y + 22, width: 34, height: 34, fill: s === maxTotal ? CORALL : FONS_T[t % 4], stroke: TINTA, 'stroke-width': G }));
				parts.push(el('text', { ...mono, 'text-anchor': 'start', 'font-weight': s === maxTotal ? 700 : 400, fill: TINTA, x: x0 + 48, y: y + 50 }, `P${t}: ${s}`));
			});
			y += 64;
		}
		// esquerra: un nom a l'esquerra de la fila (p. ex. el thread), en lloc de títol a dalt
		const XE = d.esquerra ? 70 : 0;
		const ample = n * W + G + XE;
		svg.setAttribute('viewBox', `${-G / 2 - XE} 0 ${ample} ${y + 4}`);
		svg.setAttribute('width', ample);
		svg.setAttribute('class', 'memoria');
		if (d.esquerra) parts.push(el('text', { 'font-family': 'IBM Plex Sans', 'font-weight': 700, 'font-size': TEXT, fill: TINTA, x: -XE + 4, y: yCel + HC / 2 + 13 }, d.esquerra));
		svg.append(...parts);
	}

	// Caches de dos cores, el bus i la memòria a sota (PAR, coherència). Cada <svg data-caches='{…}'>:
	//   cores: [{ nom: 'Core A', linia: ['1', '0', '0', '0'], estat: 'M', escrita: 0 }]   la línia que té a la cache i el seu estat
	//          (M, S o I, al costat dels valors; la I, en corall, amb els valors apagats i ratllats); escrita: la casella que acaba
	//          d'escriure (en corall); nota: un text a sota de la cache (p. ex. «escriu v[0]»); cache: el nom de la cache
	//          («cache A»); invalida: true → ratllada sense dir l'estat
	//   flush: [de, a] → el bus i una fletxa corall de la cache «de» a la «a» (textFlush: el text, «flush» per defecte; bus: false, sense el bus)
	//   memoria: ['0', '0', '0', '0'] o res (sense memòria, tampoc hi ha bus); nomMemoria: el títol del quadre (per defecte, «memòria»)
	const CLAR = '#F6F1FF';
	const linia = (parts, x, y, vals, { cel = 64, h = 60, escrita, invalida } = {}) => {
		vals.forEach((v, i) => {
			parts.push(el('rect', { x: x + i * cel, y, width: cel, height: h, fill: i === escrita ? CORALL : CARTA, stroke: invalida ? SUAU : TINTA, 'stroke-width': 3 }));
			parts.push(el('text', { 'font-family': 'JetBrains Mono', 'font-size': CODI, 'font-weight': i === escrita ? 700 : 400, 'text-anchor': 'middle', fill: invalida ? SUAU : TINTA, x: x + i * cel + cel / 2, y: y + h / 2 + 11 }, v));
		});
		if (invalida) parts.push(el('line', { x1: x - 8, y1: y + h + 8, x2: x + vals.length * cel + 8, y2: y - 8, stroke: CORALL, 'stroke-width': 7 }));
	};
	// L'estat d'una línia (M, S, I): un quadre amb la lletra, de color diferent per a cada estat
	const estat = (parts, x, y, e, mida = 60) => {
		// S: buida amb vora indi; M: indi plena; I: corall
		const fons = { S: CARTA, M: TINTA, I: CORALL }[e] ?? TINTA, lletra = e === 'M' ? CLAR : TINTA;
		parts.push(el('rect', { x, y, width: mida, height: mida, fill: fons, stroke: TINTA, 'stroke-width': e === 'S' ? 5 : 3 }));
		parts.push(el('text', { 'font-family': 'JetBrains Mono', 'font-size': TEXT, 'font-weight': 700, 'text-anchor': 'middle', fill: lletra, x: x + mida / 2, y: y + mida / 2 + 13 }, e));
	};
	for (const svg of document.querySelectorAll('svg[data-caches]')) {
		const d = JSON.parse(svg.dataset.caches);
		const cores = d.cores, COL = 340, GAP = 40, CEL = 56, E = 56;
		const ample = cores.length * COL + (cores.length - 1) * GAP;
		const parts = [];
		const text = (x, y, t, atr = {}) => parts.push(el('text', { 'font-family': 'IBM Plex Sans', 'font-size': TEXT, fill: TINTA, 'text-anchor': 'middle', x, y, ...atr }, t));
		const ambNota = cores.some((c) => c.nota);
		cores.forEach((c, k) => {
			const x0 = k * (COL + GAP), cx = x0 + COL / 2;
			const inv = c.estat === 'I' || c.invalida;
			parts.push(el('rect', { x: cx - 120, y: 0, width: 240, height: 70, fill: TINTA }));
			text(cx, 48, c.nom, { 'font-weight': 700, fill: CLAR });
			parts.push(el('line', { x1: cx, y1: 70, x2: cx, y2: 96, stroke: TINTA, 'stroke-width': 5 }));
			// La cache: el nom a dalt; a sota, la línia i, al costat, el seu estat
			parts.push(el('rect', { x: x0, y: 96, width: COL, height: 150, fill: CARTA, stroke: TINTA, 'stroke-width': 4 }));
			text(x0 + 24, 140, c.cache ?? 'cache', { 'text-anchor': 'start', fill: SUAU });
			if (c.linia) {
				const w = c.linia.length * CEL + (c.estat ? 14 + E : 0), xl = cx - w / 2;
				linia(parts, xl, 164, c.linia, { cel: CEL, escrita: c.escrita, invalida: inv });
				if (c.estat) estat(parts, xl + c.linia.length * CEL + 14, 166, c.estat, E);
			} else text(cx, 206, '(buida)', { fill: SUAU });
			if (c.nota) text(cx, 296, c.nota, { 'font-weight': 700 });
		});
		let alt = ambNota ? 310 : 246;
		if (d.flush) {
			// Flush: la línia surt d'una cache, passa pel bus i entra a l'altra (fletxa corall)
			const yb = 300, [de, a] = d.flush;
			const xa = de * (COL + GAP) + COL / 2, xb = a * (COL + GAP) + COL / 2;
			if (d.bus !== false) {
				cores.forEach((_, k) => { const cx = k * (COL + GAP) + COL / 2; parts.push(el('line', { x1: cx, y1: 246, x2: cx, y2: yb, stroke: TINTA, 'stroke-width': 5 })); });
				parts.push(el('line', { x1: 0, y1: yb, x2: ample, y2: yb, stroke: TINTA, 'stroke-width': 12 }));
			}
			const id = 'fl' + Math.random().toString(36).slice(2, 8);
			const m = el('marker', { id, viewBox: '0 0 10 10', refX: 5, refY: 5, markerWidth: 3, markerHeight: 3, orient: 'auto' });
			m.append(el('path', { d: 'M0,0 L10,5 L0,10 z', fill: CORALL }));
			parts.push(m);
			const s1 = xa < xb ? 1 : -1;
			parts.push(el('path', { d: `M${xa + s1 * 60},250 V${yb + 40} H${xb - s1 * 60} V262`, fill: 'none', stroke: CORALL, 'stroke-width': 10, 'marker-end': `url(#${id})` }));
			text((xa + xb) / 2, yb + 94, d.textFlush ?? 'flush', { 'font-weight': 700 });
			alt = yb + 104;
		}
		if (d.memoria) {
			// El bus: una línia gruixuda que connecta les caches i la memòria
			const yb = 290;
			cores.forEach((_, k) => { const cx = k * (COL + GAP) + COL / 2; parts.push(el('line', { x1: cx, y1: 246, x2: cx, y2: yb, stroke: TINTA, 'stroke-width': 5 })); });
			parts.push(el('line', { x1: 0, y1: yb, x2: ample, y2: yb, stroke: TINTA, 'stroke-width': 12 }));
			parts.push(el('line', { x1: ample / 2, y1: yb, x2: ample / 2, y2: yb + 36, stroke: TINTA, 'stroke-width': 5 }));
			const wm = 420, xm = ample / 2 - wm / 2, ym = yb + 36;
			parts.push(el('rect', { x: xm, y: ym, width: wm, height: 136, fill: CARTA, stroke: TINTA, 'stroke-width': 4 }));
			text(ample / 2, ym + 44, d.nomMemoria ?? 'memòria', { fill: SUAU });
			linia(parts, ample / 2 - (d.memoria.length * CEL) / 2, ym + 62, d.memoria, { cel: CEL });
			alt = ym + 136;
		}
		svg.setAttribute('viewBox', `-4 -4 ${ample + 8} ${alt + 8}`);
		svg.setAttribute('width', ample + 8);
		svg.setAttribute('class', 'memoria');
		svg.append(...parts);
	}

	// La línia passant d'una cache a l'altra, pas a pas: una fila per pas, amb què fa cada core, la línia a cada cache i el seu estat.
	// <svg data-pingpong='{"passos":[{"accio":"A: v[0]++","a":["1","0","0","0"],"sa":"M","ea":0,"b":null}, …]}'>
	//   a, b: la línia a la cache de A i de B (null: no en té); sa, sb: el seu estat (I: apagada, ratllada i en corall); ea, eb: la casella escrita
	for (const svg of document.querySelectorAll('svg[data-pingpong]')) {
		const d = JSON.parse(svg.dataset.pingpong);
		const CEL = 42, NV = 4, E = 52, XA = 206, AC = NV * CEL + 10 + E, XB = XA + AC + 64, FILA = 86, H = 58, DALT = 58;
		const parts = [];
		const ample = XB + AC;
		const t = (x, y, s, atr = {}) => parts.push(el('text', { 'font-family': 'IBM Plex Sans', 'font-size': TEXT, fill: TINTA, 'text-anchor': 'middle', x, y, ...atr }, s));
		t(XA + AC / 2, 38, 'cache A', { 'font-weight': 700 });
		t(XB + AC / 2, 38, 'cache B', { 'font-weight': 700 });
		// Una ratlla entre les dues caches, perquè es vegi què és de cadascuna
		const yFi = DALT + d.passos.length * FILA - (FILA - H);
		parts.push(el('line', { x1: XA + AC + 32, y1: 4, x2: XA + AC + 32, y2: yFi, stroke: SUAU, 'stroke-width': 3, 'stroke-dasharray': '10 8' }));
		d.passos.forEach((p, i) => {
			const y = DALT + i * FILA;
			// La instrucció, en una pastilla del color del thread que la fa (A, indi clar; B, indi fosc)
			const deB = p.accio.startsWith('B');
			parts.push(el('rect', { x: -6, y: y + 4, width: 186, height: H - 8, fill: deB ? FONS_T[3] : FONS_T[1], stroke: TINTA, 'stroke-width': 3 }));
			parts.push(el('text', { 'font-family': 'JetBrains Mono', 'font-size': CODI, 'font-weight': 700, fill: deB ? CARTA : TINTA, x: 87, y: y + H / 2 + 11, 'text-anchor': 'middle' }, p.accio));
			for (const [x, v, e, st] of [[XA, p.a, p.ea, p.sa], [XB, p.b, p.eb, p.sb]]) {
				if (Array.isArray(v)) {
					linia(parts, x, y, v, { cel: CEL, h: H, escrita: st === 'I' ? undefined : e, invalida: st === 'I' });
					if (st) estat(parts, x + NV * CEL + 12, y + (H - E) / 2, st, E);
				} else {
					parts.push(el('rect', { x, y, width: NV * CEL, height: H, fill: CARTA, stroke: SUAU, 'stroke-width': 3, 'stroke-dasharray': '10 7' }));
					t(x + (NV * CEL) / 2, y + H / 2 + 13, '—', { fill: SUAU });
				}
			}
		});
		const alt = DALT + d.passos.length * FILA - (FILA - H);
		svg.setAttribute('viewBox', `-12 -4 ${ample + 24} ${alt + 16}`);
		svg.setAttribute('width', ample + 24);
		svg.setAttribute('class', 'memoria');
		svg.append(...parts);
	}

	// Una matriu repartida per files, una per thread (PAR), com el DibuixMatriu de la web. Cada <svg data-matriu='{…}'>:
	//   files, columnes; pad: columnes de padding a la dreta (discontínues, amb «-»); cel: la mida de cada casella (80 per defecte)
	//   linia: elements per línia de cache. Recorre la matriu en ordre de memòria (fila a fila) i marca amb una ratlla gruixuda
	//          on comença cada línia dins d'una fila; amb falsSharing, envolta en corall les línies que toquen dos threads
	//   Cada fila porta el seu thread a l'esquerra (P0, P1…) i, a sota del padding, «padding» (amb padDreta: true, a la dreta). colors: "distints", com a data-iteracions.
	for (const svg of document.querySelectorAll('svg[data-matriu]')) {
		const d = JSON.parse(svg.dataset.matriu);
		const F = d.files, CU = d.columnes, P = d.pad ?? 0, C = CU + P, S = d.cel ?? 80, G = 3, XE = 80, { fons: FT } = paleta(d);
		const parts = [];
		const x = (j) => XE + j * S, y = (i) => 4 + i * S;
		for (let i = 0; i < F; i++) {
			parts.push(el('text', { 'font-family': 'JetBrains Mono', 'font-size': CODI, 'font-weight': 700, fill: TINTA, x: 0, y: y(i) + S / 2 + 11 }, `P${i}`));
			for (let j = 0; j < C; j++) {
				const buit = j >= CU;
				parts.push(el('rect', { x: x(j), y: y(i), width: S, height: S, fill: buit ? CARTA : FT[i % 4], stroke: buit ? SUAU : TINTA, 'stroke-width': G, ...(buit ? { 'stroke-dasharray': '10 7' } : {}) }));
				if (buit) parts.push(el('text', { 'font-family': 'JetBrains Mono', 'font-size': CODI, fill: SUAU, 'text-anchor': 'middle', x: x(j) + S / 2, y: y(i) + S / 2 + 11 }, '-'));
			}
		}
		if (d.linia) {
			const L = d.linia;
			// On comença cada línia dins d'una fila (les vores de fila ja hi són)
			for (let k = 0; k < F * C; k += L) if (k % C) {
				const i = Math.floor(k / C), j = k % C;
				parts.push(el('line', { x1: x(j), y1: y(i) - 6, x2: x(j), y2: y(i) + S + 6, stroke: TINTA, 'stroke-width': 9 }));
			}
			// Les línies compartides: un contorn corall a cada tros de fila que hi cau
			if (d.falsSharing) for (let ini = 0; ini < F * C; ini += L) {
				const fi = Math.min(F * C, ini + L), ts = new Set();
				for (let p = ini; p < fi; p++) if (p % C < CU) ts.add(Math.floor(p / C));
				if (ts.size < 2) continue;
				for (let p = ini; p < fi;) {
					const i = Math.floor(p / C), fiFila = Math.min(fi, (i + 1) * C), j0 = p % C, j1 = (fiFila - 1) % C + 1;
					parts.push(el('rect', { x: x(j0) + 7, y: y(i) + 7, width: (j1 - j0) * S - 14, height: S - 14, fill: 'none', stroke: CORALL, 'stroke-width': 8 }));
					p = fiFila;
				}
			}
		}
		let alt = y(F) + 6;
		let ample = x(C) + 6;
		// «padding»: a sota de les columnes de padding o, amb padDreta, a la dreta (ocupa menys alçada)
		if (P && d.padDreta) { parts.push(el('text', { 'font-family': 'IBM Plex Sans', 'font-size': TEXT, fill: SUAU, x: x(C) + 22, y: y(F / 2) + 13 }, 'padding')); ample += 22 + ampleText('padding'); }
		else if (P) { parts.push(el('text', { 'font-family': 'IBM Plex Sans', 'font-size': TEXT, fill: SUAU, 'text-anchor': 'middle', x: x(CU) + (P * S) / 2, y: alt + 44 }, 'padding')); alt += 60; }
		svg.setAttribute('viewBox', `-2 -4 ${ample + 4} ${alt + 8}`);
		svg.setAttribute('width', ample + 4);
		svg.setAttribute('class', 'memoria');
		svg.append(...parts);
	}

	// Una llista doblement enllaçada (PRO2), com el DibuixNodes de la web. Cada <svg data-nodes='{…}'>:
	//   nodes:     [{ id: 'a', valor: 5, pos: 0, nuls: ['ant'], estat }]   cada node, [ant | valor | seg]; pos: la columna (per ordre, si no hi és)
	//              camps: ['seg', 'ant'] per girar-los (revessar); nuls: els camps que valen nullptr (amb la ratlla)
	//              estat: 'esborrada' (apagat i amb una creu corall sencera) o 'ressalta' (el valor, sobre corall clar)
	//   fletxes:   [{ de: 'a.seg', a: 'b', tipus }]   si no són veïns, la fletxa fa un arc per sobre (cap a la dreta) o per sota (cap a l'esquerra)
	//              tipus: 'nova' (corall), 'vella' (apagada i discontínua, amb una creu corall: l'hem treta), 'corall' (apunta a una dada que ja no hi és)
	//   variables: [{ nom: 'p', a: 'b', costat: 'baix', tipus }]   un punter de fora, amb el nom a dalt (o a baix) i la fletxa fins al node; a: null → nullptr
	//              etiqueta: un text al costat de la fletxa (p. ex. «p->ant->seg»), a dalt de l'arc o al mig de la recta
	//   etiquetes: true per escriure «ant» i «seg» a sota de cada camp (per veure'ls girar); també per a un sol node, amb etiquetes al node
	//   perpendicular: els arcs surten del camp i arriben al node de dalt a baix, sense barrejar-se amb les altres fletxes
	//   compacte: true per a valors curts (camps i caselles més estrets)
	//   separacio: l'espai entre nodes (118 per defecte); escala: per fer-lo més gran o més petit
	for (const svg of document.querySelectorAll('svg[data-nodes]')) {
		const d = JSON.parse(svg.dataset.nodes);
		const nodes = d.nodes ?? [], fletxes = d.fletxes ?? [], vars = d.variables ?? [];
		// compacte: camps i caselles més estrets, per a valors curts (p. ex. quatre nodes d'una xifra)
		const CW = d.compacte ? 38 : 46, G = d.separacio ?? 118, ARC = 112;
		const ampleV = Math.max(...nodes.map((n) => ampleText(n.valor) + 40), d.compacte ? 64 : 90);
		const NW = 2 * CW + ampleV;
		const pos = (n, i) => n.pos ?? i;
		const col = (id) => { const i = nodes.findIndex((n) => n.id === id); return pos(nodes[i], i); };
		const veinsF = (f) => Math.abs(col(f.a) - col(f.de.split('.')[0])) <= 1, dretaF = (f) => col(f.a) > col(f.de.split('.')[0]);
		const ambEtiq = fletxes.some((f) => f.etiqueta), arcDalt = d.perpendicular && fletxes.some((f) => !veinsF(f) && dretaF(f));
		const dalt = Math.max(vars.some((v) => (v.costat ?? 'dalt') === 'dalt') ? 150 : fletxes.some((f) => f.salta) ? 80 : 20, arcDalt ? ARC + 30 + (ambEtiq ? 50 : 0) : ambEtiq ? 60 : 0);
		const teBaix = vars.some((v) => v.costat === 'baix');
		const y0 = dalt + 10;
		const ncols = Math.max(...nodes.map((n, i) => pos(n, i) + 1));
		const ample = ncols * NW + (ncols - 1) * G + 8;
		const arcBaix = d.perpendicular && fletxes.some((f) => !veinsF(f) && !dretaF(f));
		const etiq = d.etiquetes || nodes.some((n) => n.etiquetes);
		const extraBaix = arcBaix ? ARC + (ambEtiq ? 70 : 20) : 0;
		const alt = y0 + H + extraBaix + (teBaix ? (etiq ? 210 : 170) : etiq ? 56 : arcBaix ? 10 : 90);
		const id = 'n' + Math.random().toString(36).slice(2, 8);
		// talla: 'dreta' o 'esquerra' per fer zoom a dos nodes: el de l'altra punta no es veu, només les fletxes que hi van
		// 'ambdues': només el node del mig, amb les fletxes que hi arriben i en surten tallades
		// 'dreta'/'esquerra': dos nodes, i l'inici del tercer (per veure on arriba la fletxa)
		const tallaX = d.talla === 'ambdues' ? NW * 0.22 : d.talla === 'esquerra' ? NW * 0.6 : -4;
		const tallaW = d.talla === 'ambdues' ? ample - NW * 0.44 - 10 : d.talla ? ample - NW * 0.6 - 4 : ample;
		svg.setAttribute('viewBox', `${tallaX} 0 ${tallaW} ${alt}`);
		svg.setAttribute('width', tallaW * (d.escala ?? 1));
		if (d.talla) svg.style.overflow = 'hidden';
		svg.setAttribute('class', 'memoria');
		const defs = el('defs');
		for (const [suf, color] of [['', TINTA], ['s', SUAU], ['c', CORALL]]) {
			const m = el('marker', { id: id + suf, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto', markerUnits: 'strokeWidth' });
			m.append(el('path', { d: 'M0,0 L10,5 L0,10 z', fill: color }));
			defs.append(m);
		}
		svg.append(defs);
		const text = { 'font-family': 'IBM Plex Sans', fill: TINTA, 'font-size': TEXT };
		const caixa = {};
		nodes.forEach((n, i) => {
			const x = pos(n, i) * (NW + G);
			const camps = n.camps ?? ['ant', 'seg'];
			caixa[n.id] = { x, camps };
			const esb = n.estat === 'esborrada', vora = esb ? SUAU : TINTA;
			const g = el('g');
			g.append(el('rect', { x, y: y0, width: NW, height: H, fill: CARTA, stroke: vora, 'stroke-width': GRUIX + 1, ...(esb ? { 'stroke-dasharray': '16 11' } : {}) }));
			if (n.estat === 'ressalta') g.append(el('rect', { x: x + CW + 3, y: y0 + 3, width: ampleV - 6, height: H - 6, fill: '#FFD3C8' }));
			for (const xs of [x + CW, x + CW + ampleV]) g.append(el('line', { x1: xs, y1: y0, x2: xs, y2: y0 + H, stroke: vora, 'stroke-width': GRUIX - 1 }));
			g.append(el('text', { ...text, x: x + CW + ampleV / 2, y: y0 + H / 2 + 13, 'text-anchor': 'middle', ...(esb ? { fill: SUAU } : {}) }, n.valor));
			for (const camp of n.nuls ?? []) {
				const xc = x + (camps.indexOf(camp) === 0 ? 0 : CW + ampleV);
				g.append(el('line', { x1: xc + 6, y1: y0 + H - 6, x2: xc + CW - 6, y2: y0 + 6, stroke: vora, 'stroke-width': GRUIX - 1 }));
			}
			if (d.etiquetes || n.etiquetes) camps.forEach((camp, k) => g.append(el('text', { 'font-family': 'JetBrains Mono', 'font-size': 32, fill: SUAU, x: x + (k === 0 ? CW / 2 : CW + ampleV + CW / 2), y: y0 + H + 38, 'text-anchor': 'middle' }, camp)));
			svg.append(g);
			if (esb) for (const [a, b] of [[y0, y0 + H], [y0 + H, y0]]) svg.append(el('line', { x1: x - 8, y1: a + (a < b ? -8 : 8), x2: x + NW + 8, y2: b + (a < b ? 8 : -8), stroke: CORALL, 'stroke-width': 7 }));
		});
		const estil = (tipus) => tipus === 'nova' || tipus === 'corall'
			? { stroke: CORALL, 'marker-end': `url(#${id}c)` }
			: tipus === 'vella' ? { stroke: SUAU, 'stroke-dasharray': '14 10', 'marker-end': `url(#${id}s)` }
			: tipus === 'ressalta' ? { stroke: TINTA, 'marker-end': `url(#${id})`, gruix: GRUIX + 3 }
			: { stroke: TINTA, 'marker-end': `url(#${id})` };
		const creus = [];
		const creu = (mx, my) => creus.push([mx, my]);
		for (const f of fletxes) {
			const [orig, camp] = f.de.split('.'), A = caixa[orig], B = caixa[f.a];
			const xc = A.x + (A.camps.indexOf(camp) === 0 ? CW / 2 : CW + ampleV + CW / 2);
			const dreta = B.x > A.x;
			const y = y0 + H * (dreta ? 0.34 : 0.66);
			const xe = dreta ? B.x - 3 : B.x + NW + 3;
			const veins = Math.abs(B.x - A.x) <= NW + G + 1;
			const e = estil(f.tipus);
			svg.append(el('circle', { cx: xc, cy: y, r: 8, fill: e.stroke }));
			let mx, my;
			if (veins) {
				svg.append(el('line', { x1: xc, y1: y, x2: xe, y2: y, 'stroke-width': e.gruix ?? GRUIX, ...e }));
				mx = (xc + xe) / 2; my = y;
				if (f.tipus === 'vella') creu(mx, my);
				if (d.talla) mx = xc + (xe - xc) * 0.38;
			} else {
				// Arc per sobre (cap a la dreta) o per sota (cap a l'esquerra), per saltar els nodes del mig
				const yc = dreta ? y0 - ARC : y0 + H + ARC, s = dreta ? 1 : -1;
				if (d.perpendicular) {
					// surt del camp cap amunt (o avall) i arriba al node de dalt a baix (o de baix a dalt)
					const xt = B.x + (dreta ? NW * 0.3 : NW * 0.7), yv = dreta ? y0 : y0 + H, ye = dreta ? y0 - 4 : y0 + H + 4;
					// el tram final és recte i vertical, perquè la punta quedi alineada amb la línia
					const yr = dreta ? ye - 34 : ye + 34;
					svg.append(el('path', { d: `M${xc},${y} L${xc},${yv} C${xc},${yc} ${xt},${yc} ${xt},${yr} L${xt},${ye}`, fill: 'none', 'stroke-width': GRUIX, ...e }));
					mx = (xc + xt) / 2; my = yv + 0.75 * (yc - yv);
				} else {
					svg.append(el('path', { d: `M${xc},${y} C${xc + s * 40},${yc} ${xe - s * 120},${yc} ${xe},${y}`, fill: 'none', 'stroke-width': GRUIX, ...e }));
					mx = (xc + xe) / 2; my = y + 0.75 * (yc - y);
				}
			}
			if (f.tipus === 'vella' && !veins) creu(mx, my);
			// l'etiqueta: a dalt de l'arc (o a sota, si va per sota); entre veïns, a dalt (cap a la dreta) o a sota dels nodes (cap a l'esquerra)
			if (f.etiqueta) svg.append(el('text', { 'font-family': 'JetBrains Mono', style: 'font-variant-ligatures: none; font-feature-settings: "calt" 0, "liga" 0', 'font-size': veins ? 34 : 40, 'font-weight': 700, fill: f.tipus === 'nova' || f.tipus === 'corall' ? CORALL : TINTA, x: mx, y: veins ? (dreta ? y0 - 16 : y0 + H + 40) : dreta ? my - 22 : my + 54, 'text-anchor': 'middle' }, f.etiqueta));
		}
		for (const v of vars) {
			const B = caixa[v.a], baix = v.costat === 'baix';
			const xc = v.a == null ? (v.pos ?? 0) * (NW + G) + NW / 2 : B.x + NW / 2 + (v.desplaca ?? 0);
			const yt = baix ? y0 + H + extraBaix + (d.etiquetes ? 190 : 150) : 46;
			svg.append(el('text', { ...text, x: xc, y: yt, 'font-weight': 700, 'text-anchor': 'middle' }, v.a == null ? `${v.nom} = nullptr` : v.nom));
			if (v.a == null) continue;
			const e = estil(v.tipus);
			const ya = baix ? yt - 44 : yt + 16, yb = baix ? y0 + H + 4 : y0 - 4;
			svg.append(el('line', { x1: xc, y1: ya, x2: xc, y2: yb, 'stroke-width': GRUIX, ...e }));
			if (v.tipus === 'vella') creu(xc, (ya + yb) / 2);
		}
		// les creus de les fletxes velles, al final perquè quedin per sobre de tot
		for (const [mx, my] of creus) for (const k of [1, -1]) svg.append(el('line', { x1: mx - 20, y1: my - k * 20, x2: mx + 20, y2: my + k * 20, stroke: CORALL, 'stroke-width': 8, 'stroke-linecap': 'round' }));
	}

	// El plafó entra per darrere de la targeta (o del parell de targetes) fins a la meitat: la línia li passa pel mig
	for (const escena of document.querySelectorAll('.escena')) {
		const plafo = escena.querySelector(':scope > .plafo'), targeta = escena.querySelector(':scope > .targeta, :scope > .parell');
		if (!plafo || !targeta || escena.closest('.final')) continue; // la final té la franja a baix
		// Amb data-des="<selector>", el plafó comença a la meitat d'aquell element (p. ex. l'etiqueta de dalt)
		const des = plafo.dataset.des && escena.closest('.diapo').querySelector(plafo.dataset.des);
		if (des) plafo.style.top = `${des.offsetTop + des.offsetHeight / 2 - escena.offsetTop}px`;
		else plafo.style.top = `${targeta.offsetTop + targeta.offsetHeight / 2}px`;
	}
})();
