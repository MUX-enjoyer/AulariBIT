// La pàgina /editor, al navegador. Les peces són als altres fitxers d'aquesta carpeta:
//  - text.ts: l'editor del text (CodeMirror);
//  - esborranys.ts: el que escrius es guarda sol al navegador;
//  - validacio.ts: el que es comprova abans de publicar (el mateix que el build);
//  - frontmatter.ts: la capçalera del capítol i la fitxa del tema, com a formulari;
//  - previsualitza.ts i sincronia.ts: la vista prèvia i com segueix l'editor.
// Aquí només hi ha com encaixen: obrir un fitxer, pintar-lo, publicar-lo (o enviar-lo a revisió).
import { parseDocument } from 'yaml';
import { ICONES } from '../icones';
import { PER_NOM } from './cataleg';
import { camiEditable, esPractica, rutaWeb, slugDe, tipusDe, type TipusFitxer } from './camins';
import { ambParaules, diferencies, resumDiferencies, trossos, type LiniaAmbParaules } from './diferencies';
import { esborraEsborrany, guardaEsborrany, llegeixEsborrany, quanFa, totsElsEsborranys } from './esborranys';
import {
	capitolNou,
	escriuCapitol,
	escriuTema,
	llegeixCapitol,
	llegeixTema,
	type CampsCapitol,
	type CampsTema,
	type Capitol,
	type Tema,
} from './frontmatter';
import { avisCodiEditor, codiAfegit } from './codi';
import { escapa, previsualitza, textCurt } from './previsualitza';
import { liniesApartats, posicioSincronitzada } from './sincronia';
import { editorDeText } from './text';
import { NOMS_CAMPS, validaFitxer, type ErrorFitxer } from './validacio';
import { embedYoutube, idYoutube } from '../video';

/** La fletxa ↗ dels enllaços que s'obren a part, la mateixa icona que a la resta de la web */
const FLETXA_FORA = `<svg class="fletxa-fora" viewBox="0 0 24 24" aria-hidden="true" style="width:1em;height:1em;vertical-align:-0.12em;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="${ICONES.fletxaFora}"/></svg>`;

// ---- Dades de la pàgina ------------------------------------------------------------

interface Dades {
	editor: boolean;
	titols: Record<string, { titol: string; estat?: string }>;
	persones: { id: string; nom: string }[];
	interactius: { nom: string; titol: string }[];
	components: string[];
	assignatures: Record<string, string>;
	limits: { resumMinim: number };
}
const dades = JSON.parse(document.getElementById('dades-editor')!.textContent!) as Dades;
const context = { persones: dades.persones.map((p) => p.id), components: new Set(dades.components) };
const esEditor = dades.editor;

// (Els tipus del Worker també defineixen un Element: per això aquí no es fa servir ParentNode)
type Pare = Pick<Document, 'querySelector' | 'querySelectorAll'>;
const $ = <T = HTMLElement>(sel: string, pare: Pare = document) => pare.querySelector(sel) as unknown as T;
const $$ = <T = HTMLElement>(sel: string, pare: Pare = document) => [...pare.querySelectorAll(sel)] as unknown as T[];
const arrel = $('[data-editor]');

// ---- Estat ----------------------------------------------------------------------

interface Proposta {
	id: number;
	/** És meva (la corregeixo) o d'una altra persona (la reviso, com a editor) */
	meva: boolean;
	alies: string | null;
	nota: string;
	resposta: string | null;
	estat: string;
	shaBase: string;
	text: string;
}

interface Obert {
	cami: string;
	tipus: TipusFitxer;
	/** El sha de la versió de la web de la qual surt (null: un capítol nou, que encara no hi és) */
	sha: string | null;
	/** El fitxer com és a la web ('' si és nou) */
	original: string;
	/** Amb què es comparen els «canvis sense publicar»: l'original o, si és una proposta, el seu text */
	base: string;
	/** La capçalera de l'original, per tornar-la a escriure tocant només el que canvia */
	capitol: Capitol | null;
	tema: Tema | null;
	/** El fitxer no es deixa llegir com a formulari: s'edita sencer, com a text */
	cru: boolean;
	proposta: Proposta | null;
}

let fitxers: string[] = [];
let obert: Obert | null = null;
let brut = false;
let guardat = true;
let errors: ErrorFitxer[] = [];
let local = false;
let collaboradors: string[] = [];
/** Cada obertura té un número: si n'arriba una de més nova mentre carrega, l'antiga no pinta res */
let obertura = 0;

// ---- Avisos -----------------------------------------------------------------------

type TipusAvis = 'info' | 'ok' | 'compte' | 'error';
interface BotoAvis {
	text: string;
	accio?: () => void;
	href?: string;
}

/** Un avís a dalt (sempre a la vista). Amb una clau, en substitueix un altre de la mateixa clau. */
function avisa(text: string, tipus: TipusAvis = 'info', botons: BotoAvis[] = [], clau?: string) {
	const zona = $('[data-avisos]');
	if (clau) $(`[data-clau-avis="${clau}"]`, zona)?.remove();
	const p = document.createElement('p');
	p.className = 'avis';
	p.dataset.tipus = tipus;
	if (clau) p.dataset.clauAvis = clau;
	const span = document.createElement('span');
	span.className = 'text-avis';
	span.innerHTML = text;
	p.appendChild(span);
	for (const b of botons) {
		const el = b.href ? Object.assign(document.createElement('a'), { href: b.href }) : document.createElement('button');
		if (!b.href) (el as HTMLButtonElement).type = 'button';
		el.textContent = b.text;
		if (b.accio) el.addEventListener('click', b.accio);
		p.appendChild(el);
	}
	const tanca = document.createElement('button');
	tanca.type = 'button';
	tanca.className = 'tanca-avis';
	tanca.setAttribute('aria-label', 'Tanca l’avís');
	tanca.textContent = '✕';
	tanca.addEventListener('click', () => p.remove());
	p.appendChild(tanca);
	zona.appendChild(p);
}
const treuAvis = (clau: string) => $(`[data-clau-avis="${clau}"]`)?.remove();
/** Treu els avisos del fitxer d'abans; els de la pàgina (mode local, sessió, publicació) es queden */
const treuAvisos = () => {
	for (const a of $$('[data-avisos] .avis')) if (!['local', 'sessio', 'publicacio'].includes(a.dataset.clauAvis ?? '')) a.remove();
};

// ---- API --------------------------------------------------------------------------

class ErrorApi extends Error {
	constructor(
		missatge: string,
		readonly estat: number,
		readonly dades: any,
	) {
		super(missatge);
	}
}

async function api<T = any>(cami: string, opcions: { metode?: string; cos?: unknown } = {}): Promise<T> {
	let resposta: Response;
	try {
		resposta = await fetch(cami, {
			method: opcions.metode ?? 'GET',
			headers: opcions.cos ? { 'content-type': 'application/json' } : {},
			body: opcions.cos ? JSON.stringify(opcions.cos) : undefined,
		});
	} catch {
		throw new ErrorApi('No hi ha connexió. El que has escrit és guardat en aquest navegador: torna-ho a provar d’aquí a una estona.', 0, null);
	}
	const json = resposta.headers.get('content-type')?.includes('json');
	if (resposta.status === 401 || (resposta.status === 404 && !json)) {
		const torna = encodeURIComponent(location.pathname + location.search + location.hash);
		avisa('La sessió s’ha tancat. El que has escrit és guardat en aquest navegador: torna a entrar i continua.', 'error', [{ text: 'Torna a entrar', href: `/login?torna=${torna}` }], 'sessio');
		throw new ErrorApi('Cal tornar a entrar.', resposta.status, null);
	}
	const cos: any = await resposta.json().catch(() => ({}));
	if (!resposta.ok) throw new ErrorApi(cos.error ?? `Error ${resposta.status}`, resposta.status, cos);
	return cos;
}

// ---- L'editor del text ---------------------------------------------------------------

const text = editorDeText($('[data-text]'), {
	enCanviar: () => canvi(),
	enDesplacar: () => sincronitza(),
	enDesar: () => obreDialegPublica(),
});

// ---- Llista de fitxers ------------------------------------------------------------------

const ESTATS: Record<string, string> = { 'en-preparacio': 'en preparació', esborrany: 'esborrany' };
const bonic = (nom: string) => nom.replace(/\.(mdx|yaml)$/, '').replace(/^\d+-/, '').replace(/-/g, ' ');
const sensAccents = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
/** El títol: el de la web o, d'un capítol nou que només és esborrany, el que porta a la capçalera */
function titolDe(cami: string): string {
	const deLaWeb = dades.titols[cami]?.titol;
	if (deLaWeb) return deLaWeb;
	const esborrany = llegeixEsborrany(cami);
	const titol = esborrany?.text.match(/^titol:\s*"?(.*?)"?\s*$/m)?.[1];
	return titol || bonic(cami.split('/').pop()!);
}

/** Els fitxers de la web i els capítols nous que encara només són esborranys d'aquest navegador */
function totsElsFitxers(): string[] {
	const nous = totsElsEsborranys()
		.filter((e) => e.sha === null && camiEditable(e.cami) && !fitxers.includes(e.cami))
		.map((e) => e.cami);
	return [...fitxers, ...nous];
}

async function carregaFitxers() {
	fitxers = (await api<{ fitxers: string[] }>('/api/editor/fitxers')).fitxers;
	pintaArbre();
}

function pintaArbre() {
	const filtre = sensAccents($<HTMLInputElement>('[data-cerca]').value.trim());
	const ambCanvis = new Set(totsElsEsborranys().map((e) => e.cami));
	const perAssig = new Map<string, { fitxa?: string; temes: Map<string, string[]> }>();
	for (const f of totsElsFitxers()) {
		if (filtre && !sensAccents(`${titolDe(f)} ${f}`).includes(filtre)) continue;
		const parts = f.split('/');
		const sigla = f.startsWith('Material/') ? parts[1] : parts[4].replace('.yaml', '');
		if (!perAssig.has(sigla)) perAssig.set(sigla, { temes: new Map() });
		const a = perAssig.get(sigla)!;
		if (!f.startsWith('Material/')) a.fitxa = f;
		else {
			if (!a.temes.has(parts[2])) a.temes.set(parts[2], []);
			a.temes.get(parts[2])!.push(f);
		}
	}
	const actiu = (f: string) => (obert?.cami === f ? ' aria-current="page"' : '');
	const punt = (f: string) => (ambCanvis.has(f) ? '<span class="pendent" title="Canvis sense publicar"></span>' : '');
	let html = '';
	for (const [sigla, a] of [...perAssig].sort()) {
		const conteObert = obert && (obert.cami.includes(`/${sigla}/`) || obert.cami.endsWith(`/${sigla}.yaml`));
		html += `<details class="assig" ${filtre || conteObert ? 'open' : ''}><summary>${escapa(dades.assignatures[sigla] ?? sigla.toUpperCase())}</summary>`;
		if (a.fitxa) html += `<a href="#${escapa(a.fitxa)}" class="fitxa"${actiu(a.fitxa)}><span class="nom">Fitxa de l’assignatura</span>${punt(a.fitxa)}</a>`;
		for (const [tema, llista] of [...a.temes].sort()) {
			const carpeta = `Material/${sigla}/${tema}`;
			const numTema = Number(tema.slice(0, 2));
			const titolTema = dades.titols[`${carpeta}/tema.yaml`]?.titol ?? bonic(tema);
			html += `<details class="tema" ${filtre || obert?.cami.startsWith(carpeta + '/') ? 'open' : ''}><summary>${numTema} · ${escapa(titolTema)}</summary><ul>`;
			// Per nom de fitxer, i cada pràctica just després del seu capítol
			const clau = (f: string) => `${f.split('/').pop()}${esPractica(f) ? '~pra' : ''}`;
			for (const f of llista.sort((x, y) => (x.endsWith('tema.yaml') ? -1 : y.endsWith('tema.yaml') ? 1 : clau(x).localeCompare(clau(y))))) {
				const nom = f.split('/').pop()!;
				if (nom === 'tema.yaml') {
					html += `<li><a href="#${escapa(f)}"${actiu(f)}><span class="nom">Fitxa del tema</span>${punt(f)}</a></li>`;
					continue;
				}
				const info = dades.titols[f];
				const estat = info?.estat ? ESTATS[info.estat] : fitxers.includes(f) ? '' : 'nou';
				// La pràctica d'un capítol: «1 Pra», just sota la seva teoria
				html += `<li><a href="#${escapa(f)}"${actiu(f)}><span class="num">${Number(nom.slice(0, 2))}${esPractica(f) ? ' Pra' : ''}</span><span class="nom">${escapa(titolDe(f))}</span>${estat ? `<span class="etiqueta-estat">${estat}</span>` : ''}${punt(f)}</a></li>`;
			}
			if (esEditor) html += `<li><button type="button" class="nou" data-nou="${escapa(carpeta)}">+ Capítol nou</button></li>`;
			html += '</ul></details>';
		}
		html += '</details>';
	}
	$('[data-arbre]').innerHTML = html || '<p class="suau petit">Cap capítol amb aquest nom.</p>';
}

$('[data-cerca]').addEventListener('input', pintaArbre);
$('[data-arbre]').addEventListener('click', (e) => {
	const boto = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-nou]');
	if (boto) obreDialegNou(boto.dataset.nou!);
});
window.addEventListener('hashchange', () => {
	const cami = decodeURIComponent(location.hash.slice(1));
	if (cami && cami !== obert?.cami) obre(cami);
});

// ---- Obrir un fitxer ------------------------------------------------------------------

const camp = <T extends HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement = HTMLInputElement>(nom: string) =>
	$<T>(`[data-camp="${nom}"]`);
const campTema = (nom: string) => $<HTMLInputElement | HTMLTextAreaElement>(`[data-tema="${nom}"]`);

/** El fitxer de la web; un capítol nou (encara no hi és) torna text buit i sense sha */
async function llegeixDeLaWeb(cami: string): Promise<{ text: string; sha: string | null }> {
	const esborrany = llegeixEsborrany(cami);
	if (!fitxers.includes(cami) && esborrany && esborrany.sha === null) return { text: '', sha: null };
	return api(`/api/editor/fitxer?cami=${encodeURIComponent(cami)}`);
}

async function obre(cami: string, opcions: { proposta?: Proposta } = {}) {
	if (!camiEditable(cami)) {
		avisa('Aquest fitxer no es pot editar des d’aquí.', 'error', [], 'obre');
		return;
	}
	const aquesta = ++obertura;
	treuAvisos();
	// Fora d'una proposta, l'adreça ja no en porta cap
	if (!opcions.proposta && location.search.includes('proposta=')) history.replaceState(null, '', `${location.pathname}#${cami}`);
	try {
		const web = await llegeixDeLaWeb(cami);
		if (aquesta !== obertura) return;
		const proposta = opcions.proposta ?? null;
		const tipus = tipusDe(cami);
		const esborrany = llegeixEsborrany(cami, proposta?.id);
		const nou = web.sha === null;
		// El que es veu: el que tenies a mitges, o la proposta, o el que hi ha a la web
		const contingut = esborrany?.text ?? proposta?.text ?? (nou ? (llegeixEsborrany(cami)?.text ?? '') : web.text);

		// L'original (per escriure la capçalera tocant només el que canvia). Si no es deixa llegir, s'edita sencer.
		let capitol: Capitol | null = null;
		let tema: Tema | null = null;
		let cru = tipus === 'assignatura';
		try {
			if (tipus === 'capitol') {
				capitol = llegeixCapitol(nou ? contingut : web.text);
				llegeixCapitol(contingut);
			}
			if (tipus === 'tema') {
				tema = llegeixTema(web.text);
				llegeixTema(contingut);
			}
		} catch (error) {
			cru = true;
			avisa(`${escapa((error as Error).message)} L’obro com a text, sencer: arregla-ho aquí mateix.`, 'compte', [], 'cru');
		}

		obert = { cami, tipus, sha: web.sha, original: web.text, base: proposta?.text ?? web.text, capitol, tema, cru, proposta };
		pintaFitxer(contingut);

		// Avisos sobre d'on surt el que es veu
		if (proposta) avisaProposta(proposta, web.sha);
		if (esborrany && !nou) {
			const desfasat = esborrany.sha !== web.sha && !proposta;
			avisa(
				desfasat
					? `<strong>Aquí hi ha canvis teus de ${quanFa(esborrany.hora)}, però el fitxer ha canviat a la web des d’aleshores.</strong> Si els publiques, substituiran el que hi ha ara.`
					: `Hi ha els canvis que tenies sense ${esEditor && !proposta?.meva ? 'publicar' : 'enviar'}, de ${quanFa(esborrany.hora)}.`,
				desfasat ? 'compte' : 'info',
				[
					...(desfasat ? [{ text: 'Mira què ha canviat', accio: () => mostraDiferencies('El que hi ha a la web i el teu', web.text, textSencer()) }] : []),
					{ text: 'Descarta’ls', accio: () => descarta() },
				],
				'esborrany',
			);
		}
		if (nou) $<HTMLDetailsElement>('[data-capcalera]').open = true;
	} catch (error) {
		if (aquesta !== obertura) return;
		if ((error as ErrorApi).estat !== 401) avisa(escapa((error as Error).message), 'error', [], 'obre');
		// L'adreça torna al fitxer que hi havia obert
		history.replaceState(null, '', obert ? `#${obert.cami}` : location.pathname + location.search);
	}
}

/** Omple la pantalla amb el fitxer obert i el contingut que s'hi ha de veure */
function pintaFitxer(contingut: string) {
	if (!obert) return;
	const { cami, tipus, cru } = obert;
	$('[data-buit]').hidden = true;
	$('[data-fitxer]').hidden = false;
	const esCapitol = tipus === 'capitol' && !cru;
	const esTema = tipus === 'tema' && !cru;
	arrel.classList.toggle('fitxa-tema', esTema);
	$('[data-capcalera]').hidden = !esCapitol;
	$('[data-camps-tema]').hidden = !esTema;
	$('[data-eines]').hidden = tipus !== 'capitol';
	$('.columna-text').hidden = esTema;
	$('[data-nota-previ]').hidden = tipus !== 'capitol';
	if (esCapitol) {
		const c = llegeixCapitol(contingut);
		ompleCamps(c.camps);
		text.posa(c.cos);
	} else if (esTema) {
		const t = llegeixTema(contingut);
		campTema('titol').value = t.camps.titol;
		campTema('numero').value = String(t.camps.numero);
		campTema('resum').value = t.camps.resum;
		text.posa('');
	} else {
		text.posa(contingut);
	}
	pintaRuta();
	// «Surt de l'editor» (icona d'usuari) porta a la pàgina del fitxer obert
	document.querySelector<HTMLAnchorElement>('[data-surt-editor]')?.setAttribute('href', rutaWeb(cami));
	videoActual = '';
	actualitza(true);
	pintaArbre();
	$('.columna-previ').scrollTop = 0;
}

function pintaRuta() {
	if (!obert) return;
	const { cami, tipus } = obert;
	const parts = cami.split('/');
	const sigla = cami.startsWith('Material/') ? parts[1] : parts[4].replace('.yaml', '');
	const nomAssig = dades.assignatures[sigla] ?? sigla.toUpperCase();
	const titolTema = tipus === 'assignatura' ? '' : (dades.titols[`Material/${sigla}/${parts[2]}/tema.yaml`]?.titol ?? bonic(parts[2]));
	const enWeb = fitxers.includes(cami) ? ` · <a href="${escapa(rutaWeb(cami))}" target="_blank" rel="noopener">mira-ho a la web ${FLETXA_FORA}</a>` : ' · encara no és a la web';
	$('[data-ruta]').innerHTML = `${escapa(nomAssig)}${titolTema ? ` › ${escapa(titolTema)}` : ''}${enWeb}`;
	const titol = tipus === 'capitol' ? camp('titol').value || titolDe(cami) : tipus === 'tema' ? 'Fitxa del tema' : 'Fitxa de l’assignatura';
	$('[data-titol-fitxer]').textContent = titol;
}

/** Els col·laboradors no es toquen des d'aquí: els posa /admin en acceptar una proposta. */
function ompleCamps(c: CampsCapitol) {
	collaboradors = c.collaboradors;
	camp('titol').value = c.titol;
	camp('numero').value = String(c.numero);
	camp<HTMLSelectElement>('estat').value = c.estat;
	camp<HTMLTextAreaElement>('resum').value = c.resum;
	camp('video').value = c.video;
	camp('paginaPdf').value = c.paginaPdf ? String(c.paginaPdf) : '';
	pintaCaselles('autors', dades.persones.map((p) => ({ valor: p.id, text: p.nom })), c.autors);
	pintaCaselles('interactius', dades.interactius.map((i) => ({ valor: i.nom, text: i.titol })), c.interactius);
}

/** Caselles per triar: les conegudes i, si el fitxer en porta alguna que no ho és, també (marcada) */
function pintaCaselles(nom: string, opcions: { valor: string; text: string }[], triades: string[]) {
	const totes = [...opcions, ...triades.filter((t) => !opcions.some((o) => o.valor === t)).map((t) => ({ valor: t, text: `${t} (no existeix)` }))];
	$(`[data-caselles="${nom}"]`).innerHTML = totes
		.map((o) => `<label><input type="checkbox" value="${escapa(o.valor)}"${triades.includes(o.valor) ? ' checked' : ''} /> ${escapa(o.text)}</label>`)
		.join('');
}

const triades = (nom: string) => $$<HTMLInputElement>(`[data-caselles="${nom}"] input:checked`).map((i) => i.value);

function campsDelFormulari(): CampsCapitol {
	const pagina = camp('paginaPdf').value.trim();
	return {
		titol: camp('titol').value.trim(),
		numero: Number(camp('numero').value),
		estat: camp<HTMLSelectElement>('estat').value as CampsCapitol['estat'],
		resum: camp<HTMLTextAreaElement>('resum').value.trim(),
		video: camp('video').value.trim(),
		paginaPdf: pagina ? Number(pagina) : null,
		interactius: triades('interactius'),
		autors: triades('autors'),
		collaboradors,
	};
}

function campsDelTema(): CampsTema {
	return { titol: campTema('titol').value.trim(), numero: Number(campTema('numero').value), resum: campTema('resum').value.trim() };
}

/** El fitxer sencer, tal com es publicaria */
function textSencer(): string {
	if (!obert) return '';
	const ambSalt = (t: string) => (t.endsWith('\n') ? t : t + '\n');
	if (obert.cru || obert.tipus === 'assignatura') return ambSalt(text.valor());
	if (obert.tipus === 'tema' && obert.tema) return escriuTema(obert.tema, campsDelTema());
	if (obert.capitol) return escriuCapitol(obert.capitol, campsDelFormulari(), text.valor());
	return ambSalt(text.valor());
}

// ---- Cada canvi: es guarda, es comprova i es pinta ------------------------------------------

let esperaPrevi: ReturnType<typeof setTimeout> | undefined;
let esperaGuarda: ReturnType<typeof setTimeout> | undefined;

function canvi() {
	if (!obert) return;
	clearTimeout(esperaPrevi);
	esperaPrevi = setTimeout(previ, 120);
	clearTimeout(esperaGuarda);
	esperaGuarda = setTimeout(() => actualitza(false), 350);
}
$('[data-fitxer]').addEventListener('input', canvi);
$('[data-fitxer]').addEventListener('change', canvi);

/** Guarda l'esborrany, torna a comprovar el fitxer i pinta l'estat. `obrint`: acabat d'obrir (no guarda res) */
function actualitza(obrint: boolean) {
	if (!obert) return;
	const sencer = textSencer();
	const eraBrut = brut;
	brut = sencer !== obert.base || obert.sha === null;
	if (!obrint) {
		if (brut) guardat = guardaEsborrany({ cami: obert.cami, sha: obert.sha, text: sencer, hora: Date.now(), proposta: obert.proposta?.id });
		else esborraEsborrany(obert.cami, obert.proposta?.id);
		if (brut !== eraBrut) pintaArbre();
	}
	errors = validaFitxer(obert.cami, sencer, context);
	pintaErrors();
	pintaDesat();
	pintaRuta();
	if (obrint) previ();
}

const desplacament = () => {
	// En mode text (cru), els errors del cos d'un capítol es compten des del principi del fitxer
	if (!obert?.cru || obert.tipus !== 'capitol') return 0;
	const m = text.valor().match(/^---\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/);
	if (!m) return 0;
	return m[0].split('\n').length - 1 + (text.valor().slice(m[0].length).startsWith('\n') ? 1 : 0);
};

function pintaErrors() {
	for (const el of $$('[data-error-camp]')) el.textContent = '';
	for (const el of $$('[data-camp]')) el.removeAttribute('aria-invalid');
	const deCamps = errors.filter((e) => e.camp);
	for (const e of deCamps) {
		const el = $(`[data-error-camp="${e.camp}"]`);
		// Sota el camp, sense el nom del camp al davant («Resum: …»)
		const net = e.missatge.replace(`${NOMS_CAMPS[e.camp!] ?? ''}: `, '');
		const frase = net.charAt(0).toUpperCase() + net.slice(1);
		if (el) el.textContent = el.textContent ? `${el.textContent} ${frase}` : frase;
		camp(e.camp!)?.setAttribute('aria-invalid', 'true');
	}
	const offset = desplacament();
	text.marcaErrors(errors.filter((e) => e.linia).map((e) => ({ ...e, linia: e.linia! + offset })));
	if (obert?.tipus === 'capitol' && !obert.cru) pintaResumCapcalera(deCamps.length);
	pintaComptes();
}

function pintaResumCapcalera(nErrors: number) {
	const c = campsDelFormulari();
	const estat = { 'en-preparacio': 'En preparació', esborrany: 'Esborrany', revisat: 'Revisat' }[c.estat];
	const autors = c.autors.map((a) => dades.persones.find((p) => p.id === a)?.nom ?? a).join(', ');
	const parts = [
		`<strong>Capçalera</strong>`,
		`${escapa(estat)}`,
		autors ? escapa(autors) : 'sense autor',
		c.video ? 'amb vídeo' : '',
	].filter(Boolean);
	const avis = nErrors ? ` <span class="error-resum">· ${nErrors === 1 ? '1 cosa' : `${nErrors} coses`} per arreglar</span>` : '';
	$('[data-resum-capcalera]').innerHTML = parts.join(' · ') + avis;
}

function pintaComptes() {
	const { resumMinim } = dades.limits;
	const resum = camp<HTMLTextAreaElement>('resum').value.trim().length;
	const r = $('[data-compte="resum"]');
	r.textContent = `${resum} caràcters${resum < resumMinim ? ` (mínim ${resumMinim})` : ''}`;
	r.toggleAttribute('data-mal', resum < resumMinim);
}

function pintaDesat() {
	const el = $('[data-desat]');
	const publica = $<HTMLButtonElement>('[data-publica]');
	const descarta = $<HTMLButtonElement>('[data-descarta]');
	if (!obert) {
		el.innerHTML = pintaPublicacio();
		publica.disabled = true;
		descarta.hidden = true;
		return;
	}
	const proposta = obert.proposta;
	const verb = esEditor && !proposta?.meva ? 'publicar' : 'enviar';
	let estat: string;
	if (brut) {
		const on = guardat ? 'guardats en aquest navegador' : '<strong>no s’han pogut guardar</strong> en aquest navegador';
		estat = `<span class="punt"></span><strong>${obert.sha === null ? 'Capítol nou' : `Canvis sense ${verb}`}</strong> · ${on}`;
	} else {
		estat = `<span class="punt buit"></span>${proposta ? 'La proposta, tal com és' : 'Sense canvis'}`;
	}
	if (errors.length) estat += ` · <button type="button" class="enllac-errors" data-ves-error>${errors.length === 1 ? '1 error' : `${errors.length} errors`}</button>`;
	el.innerHTML = estat + pintaPublicacio();
	// Amb una proposta d'una altra persona, s'accepta encara que no l'hagis tocada
	const potEnviar = brut || (proposta !== null && !proposta.meva && proposta.estat === 'pendent');
	const corregible = !proposta || !proposta.meva || proposta.estat === 'canvis';
	publica.disabled = !potEnviar || !corregible;
	// Només el text: la icona d'enviar es queda
	publica.querySelector('[data-text-publica]')!.textContent = proposta ? (proposta.meva ? 'Torna-la a enviar…' : 'Accepta i publica…') : esEditor ? 'Publica…' : 'Envia a revisió…';
	descarta.hidden = !brut || (proposta !== null && !llegeixEsborrany(obert.cami, proposta.id));
	descarta.textContent = obert.sha === null ? 'Esborra el capítol nou' : proposta ? 'Desfés els teus retocs' : 'Descarta els canvis';
}

$('[data-desat]').addEventListener('click', (e) => {
	if ((e.target as HTMLElement).closest('[data-ves-error]') && errors[0]) vesAError(errors[0]);
});

/** Porta on és l'error: al camp de la capçalera o a la línia del text */
function vesAError(e: ErrorFitxer) {
	if (e.camp) {
		const capcalera = $<HTMLDetailsElement>('[data-capcalera]');
		capcalera.open = true;
		if (e.camp === 'interactius' || e.camp === 'paginaPdf') $<HTMLDetailsElement>('.mes-camps').open = true;
		const el = camp(e.camp) ?? $(`[data-caselles="${e.camp}"] input`);
		el?.focus();
		el?.scrollIntoView({ block: 'center' });
	} else if (e.linia) {
		if (vista === 'previ') posaVista('dues');
		text.vesALinia(e.linia + desplacament());
	} else {
		$<HTMLDetailsElement>('[data-capcalera]').open = true;
	}
}

// ---- Vista prèvia -------------------------------------------------------------------

let videoActual = '';

function previ() {
	if (!obert) return;
	const cap = $('[data-previ-cap]');
	const cos = $('[data-previ-text]');
	const video = $('[data-previ-video]');
	if (obert.tipus === 'capitol') {
		let cosText = text.valor();
		if (obert.cru) {
			cosText = cosText.replace(/^---\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/, '');
			cap.innerHTML = '';
		} else {
			const c = campsDelFormulari();
			const interactius = c.interactius.map((nom) => dades.interactius.find((i) => i.nom === nom)?.titol ?? nom);
			cap.innerHTML = `
				<h1>${escapa(c.titol || 'Sense títol')}</h1>
				<p class="pv-resum">${textCurt(c.resum) || '<span class="suau">Aquí hi anirà el resum.</span>'}</p>
				${c.estat === 'en-preparacio' ? '<p class="pv-avis"><strong>En preparació.</strong> A la web no té pàgina: a les llistes surt amb l’etiqueta «En preparació», sense enllaç.</p>' : ''}
				${interactius.map((t) => `<div class="pv-dibuix"><span>Eina interactiva: ${escapa(t)}</span></div>`).join('')}`;
			// El vídeo només es torna a carregar si canvia l'enllaç (no a cada tecla)
			const id = c.video ? idYoutube(c.video) : null;
			const nouVideo = id ? embedYoutube(id) : '';
			if (nouVideo !== videoActual) {
				videoActual = nouVideo;
				video.innerHTML = id
					? `<div class="pv-video"><iframe src="${escapa(nouVideo)}" title="Vídeo" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`
					: '';
			}
		}
		cos.innerHTML = previsualitza(cosText);
		apartatsText = liniesApartats(cosText);
		sincronitza();
		return;
	}
	video.innerHTML = '';
	videoActual = '';
	cos.innerHTML = '';
	if (obert.tipus === 'tema' && !obert.cru) {
		const t = campsDelTema();
		cap.innerHTML = `<p class="suau petit">Tema ${t.numero}</p><h1>${escapa(t.titol)}</h1><p class="pv-resum">${textCurt(t.resum)}</p>`;
		return;
	}
	let yaml: Record<string, unknown> = {};
	try {
		yaml = (parseDocument(text.valor()).toJS() ?? {}) as Record<string, unknown>;
	} catch {}
	cap.innerHTML = `<h1>${escapa(String(yaml.titol ?? yaml.nom ?? ''))}</h1><p class="pv-resum">${textCurt(String(yaml.resum ?? yaml.descripcio ?? ''))}</p>`;
}

// La vista prèvia segueix l'editor: el mateix apartat a dalt
let apartatsText: number[] = [];
let marcSincronia = 0;
function sincronitza() {
	if (vista !== 'dues' || !obert || obert.tipus !== 'capitol') return;
	cancelAnimationFrame(marcSincronia);
	marcSincronia = requestAnimationFrame(() => {
		const contenidor = $('.columna-previ');
		const cos = $('[data-previ-text]');
		const dalt = contenidor.getBoundingClientRect().top - contenidor.scrollTop;
		const on = (el: Element) => el.getBoundingClientRect().top - dalt;
		const titols = $$('h1, h2, h3, h4, h5, h6', cos);
		const linia = text.liniaDalt() - (obert?.cru ? desplacament() : 0);
		const total = text.view.state.doc.lines;
		// A dalt de tot, la vista prèvia també a dalt de tot (amb el títol i el resum)
		if (linia <= 1) {
			contenidor.scrollTop = 0;
			return;
		}
		const y = posicioSincronitzada(linia, apartatsText, titols.map(on), on(cos), on(cos) + cos.offsetHeight, total);
		contenidor.scrollTop = Math.max(0, y - 24);
	});
}

// ---- Què es veu ------------------------------------------------------------------------
// Text, les dues (per defecte) o la vista prèvia; i la llista de fitxers, plegada o no.
// Es recorda en aquest navegador.

type Vista = 'text' | 'dues' | 'previ';
const llegeix = (clau: string) => {
	try {
		return localStorage.getItem(clau);
	} catch {
		return null;
	}
};
const desa = (clau: string, valor: string) => {
	try {
		localStorage.setItem(clau, valor);
	} catch {}
};
let vista: Vista = (['text', 'dues', 'previ'] as const).find((v) => v === llegeix('editor-vista')) ?? 'dues';

function posaVista(v: Vista) {
	vista = v;
	arrel.classList.remove('vista-text', 'vista-dues', 'vista-previ');
	arrel.classList.add(`vista-${v}`);
	for (const b of $$('[data-vista]')) b.setAttribute('aria-pressed', String(b.dataset.vista === v));
	desa('editor-vista', v);
	text.view.requestMeasure();
	sincronitza();
}
$('.vista').addEventListener('click', (e) => {
	const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-vista]');
	if (b) posaVista(b.dataset.vista as Vista);
});
posaVista(vista);

function plegaArbre(plegat: boolean) {
	arrel.classList.toggle('sense-arbre', plegat);
	$('[data-plega-arbre]').setAttribute('aria-pressed', String(!plegat));
	desa('editor-arbre', plegat ? 'plegat' : 'obert');
}
$('[data-plega-arbre]').addEventListener('click', () => plegaArbre(!arrel.classList.contains('sense-arbre')));
plegaArbre(llegeix('editor-arbre') === 'plegat');

// ---- Eines del text -------------------------------------------------------------------

const INSEREIX: Record<string, () => void> = {
	negreta: () => text.embolcalla('**', '**', 'text'),
	cursiva: () => text.embolcalla('*', '*', 'text'),
	codi: () => text.embolcalla('`', '`', 'codi'),
	formula: () => text.embolcalla('$', '$', 'x^2'),
	apartat: () => text.davantLinia('## ', 'Apartat'),
	subapartat: () => text.davantLinia('### ', 'Subapartat'),
	llista: () => text.davantLinia('- ', 'element'),
	numerada: () => text.davantLinia('1. ', 'element'),
	enllac: () => text.insereix('[text](https://⟨…⟩)', false),
	blocCodi: () => text.insereix('```cpp\n⟨// el codi⟩\n```'),
	blocFormula: () => text.insereix('$$\n⟨x^2⟩\n$$'),
	taula: () => text.insereix('| ⟨Columna⟩ | Columna |\n| --- | --- |\n| a | b |'),
};
$('[data-eines]').addEventListener('click', (e) => {
	const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-insereix]');
	if (b) INSEREIX[b.dataset.insereix!]?.();
});

// Els components: el menú «Insereix» i els botons de l'ajuda
document.addEventListener('click', (e) => {
	const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-component]');
	if (!b || !obert || obert.tipus !== 'capitol') return;
	const c = PER_NOM.get(b.dataset.component!);
	if (!c) return;
	tancaMenu();
	if (vista === 'previ') posaVista('dues');
	text.insereix(c.plantilla, c.bloc);
});

const menu = $('[data-menu-insereix]');
const obreMenu = $<HTMLButtonElement>('[data-obre-insereix]');
function tancaMenu() {
	menu.hidden = true;
	obreMenu.setAttribute('aria-expanded', 'false');
}
obreMenu.addEventListener('click', () => {
	const obrir = menu.hidden;
	menu.hidden = !obrir;
	obreMenu.setAttribute('aria-expanded', String(obrir));
	if (obrir) {
		const cerca = $<HTMLInputElement>('[data-cerca-component]');
		cerca.value = '';
		filtraComponents('');
		cerca.focus();
	}
});
function filtraComponents(filtre: string) {
	const f = sensAccents(filtre);
	for (const li of $$('[data-nom-component]', menu)) {
		li.hidden = Boolean(f) && !sensAccents(`${li.dataset.nomComponent} ${li.dataset.descComponent}`).includes(f);
	}
	for (const s of $$('section', menu)) s.hidden = $$('li:not([hidden])', s).length === 0;
}
$('[data-cerca-component]').addEventListener('input', (e) => filtraComponents((e.target as HTMLInputElement).value));
$('[data-cerca-component]').addEventListener('keydown', (e) => {
	if (e.key === 'Enter') {
		e.preventDefault();
		$<HTMLButtonElement>('li:not([hidden]) [data-component]', menu)?.click();
	}
	if (e.key === 'ArrowDown') {
		e.preventDefault();
		$<HTMLButtonElement>('li:not([hidden]) [data-component]', menu)?.focus();
	}
});
document.addEventListener('click', (e) => {
	if (!menu.hidden && !(e.target as HTMLElement).closest('.menu-insereix')) tancaMenu();
});
document.addEventListener('keydown', (e) => {
	if (e.key === 'Escape' && !menu.hidden) {
		tancaMenu();
		obreMenu.focus();
	}
});

// ---- Ajuda ----------------------------------------------------------------------------

const ajuda = $('[data-ajuda]');
const botoAjuda = $('[data-obre-ajuda]');
function mostraAjuda(obrir: boolean) {
	ajuda.hidden = !obrir;
	botoAjuda.setAttribute('aria-expanded', String(obrir));
	if (obrir) $<HTMLButtonElement>('[data-tanca-ajuda]').focus();
}
botoAjuda.addEventListener('click', () => mostraAjuda(Boolean(ajuda.hidden)));
$('[data-tanca-ajuda]').addEventListener('click', () => {
	mostraAjuda(false);
	botoAjuda.focus();
});
document.addEventListener('keydown', (e) => {
	if (e.key === 'Escape' && !ajuda.hidden && !document.querySelector('dialog[open]')) mostraAjuda(false);
});

// ---- Diàlegs ---------------------------------------------------------------------------

for (const b of $$('[data-tanca-dialeg]')) b.addEventListener('click', () => b.closest('dialog')!.close());

/** Una pregunta amb botons (en lloc de confirm()). Torna el valor del botó triat, o null si es tanca. */
function pregunta(titol: string, html: string, botons: { text: string; valor: string; principal?: boolean }[], diff?: string): Promise<string | null> {
	const d = $<HTMLDialogElement>('[data-dialeg-pregunta]');
	$('[data-pregunta-titol]', d).textContent = titol;
	$('[data-pregunta-text]', d).innerHTML = html;
	const zonaDiff = $('[data-pregunta-diff]', d);
	zonaDiff.hidden = !diff;
	zonaDiff.innerHTML = diff ?? '';
	const zona = $('[data-pregunta-botons]', d);
	zona.innerHTML = '';
	return new Promise((resol) => {
		let triat: string | null = null;
		for (const b of botons) {
			const el = document.createElement('button');
			el.type = 'button';
			el.className = b.principal ? 'boto' : 'boto boto-secundari';
			el.textContent = b.text;
			el.addEventListener('click', () => {
				triat = b.valor;
				d.close();
			});
			zona.appendChild(el);
		}
		d.addEventListener('close', () => resol(triat), { once: true });
		d.showModal();
	});
}

const linies = (n: number, una: string, moltes: string) => (n === 1 ? `1 línia ${una}` : `${n} línies ${moltes}`);

/** Un diff curt (els trossos que canvien, amb unes línies al voltant), en HTML */
function htmlDiff(abans: string, despres: string): { html: string; posades: number; tretes: number } {
	const linies = ambParaules(diferencies(abans, despres));
	const { posades, tretes } = resumDiferencies(linies);
	const signe = (l: LiniaAmbParaules) => (l.tipus === 'treta' ? '−' : l.tipus === 'posada' ? '+' : ' ');
	const text = (l: LiniaAmbParaules) => (l.trossos ? l.trossos.map((t) => (t.canviat ? `<mark>${escapa(t.text)}</mark>` : escapa(t.text))).join('') : escapa(l.text));
	const html = trossos(linies)
		.map((grup) => grup.map((l) => `<div class="linia ${l.tipus}"><span class="signe">${signe(l)}</span><span>${text(l) || ' '}</span></div>`).join(''))
		.join('<p class="salt">⋯</p>');
	return { html: html || '<p class="salt">Cap diferència.</p>', posades, tretes };
}

function mostraDiferencies(titol: string, abans: string, despres: string) {
	const { html, posades, tretes } = htmlDiff(abans, despres);
	pregunta(titol, `<p>${linies(posades, 'posada', 'posades')} i ${linies(tretes, 'treta', 'tretes')}. En corall, el que hi ha a la web i no al teu; en indi, el que és només al teu.</p>`, [{ text: 'D’acord', valor: 'ok', principal: true }], html);
}

// ---- Descartar ---------------------------------------------------------------------------

$('[data-descarta]').addEventListener('click', () => descarta());

async function descarta() {
	if (!obert) return;
	const nou = obert.sha === null;
	const resposta = await pregunta(
		nou ? 'Vols esborrar el capítol nou?' : obert.proposta ? 'Vols desfer els teus retocs?' : 'Vols descartar els canvis?',
		nou
			? '<p>Encara no s’ha publicat: només és en aquest navegador. Si l’esborres, es perd.</p>'
			: obert.proposta
				? '<p>Tornarà a ser la proposta tal com la va enviar.</p>'
				: '<p>Tornarà a ser com és a la web. El que has escrit des de l’última publicació es perd.</p>',
		[
			{ text: 'Cancel·la', valor: 'no' },
			{ text: nou ? 'Esborra’l' : 'Descarta', valor: 'si', principal: true },
		],
	);
	if (resposta !== 'si' || !obert) return;
	esborraEsborrany(obert.cami, obert.proposta?.id);
	if (nou) {
		obert = null;
		brut = false;
		$('[data-fitxer]').hidden = true;
		$('[data-buit]').hidden = false;
		$('[data-titol-fitxer]').textContent = esEditor ? 'Editor' : 'Proposa un canvi';
		$('[data-ruta]').textContent = '';
		history.replaceState(null, '', location.pathname);
		treuAvisos();
		pintaDesat();
		pintaArbre();
		return;
	}
	const proposta = obert.proposta;
	await obre(obert.cami, { proposta: proposta ?? undefined });
	avisa('Fet: s’han descartat els canvis.', 'ok', [], 'descartat');
}

window.addEventListener('beforeunload', (e) => {
	// Ja és guardat al navegador, però avisem igual: no s'ha publicat
	if (brut) e.preventDefault();
});

// ---- Publicar o enviar ---------------------------------------------------------------------

const dialeg = $<HTMLDialogElement>('[data-dialeg-publica]');
const missatge = $<HTMLTextAreaElement>('[data-missatge]', dialeg);
const avisDialeg = $('[data-avis-dialeg]', dialeg);
const confirma = $<HTMLButtonElement>('[data-confirma-publica]', dialeg);

type Accio = 'publica' | 'proposa' | 'corregeix' | 'accepta';
const accio = (): Accio => (obert?.proposta ? (obert.proposta.meva ? 'corregeix' : 'accepta') : esEditor ? 'publica' : 'proposa');

$('[data-publica]').addEventListener('click', () => obreDialegPublica());

function obreDialegPublica() {
	if (!obert || $<HTMLButtonElement>('[data-publica]').disabled || dialeg.open) return;
	actualitza(false);
	const a = accio();
	const p = obert.proposta;
	const TITOLS: Record<Accio, string> = {
		publica: obert.sha === null ? 'Publica el capítol nou' : 'Publica els canvis',
		proposa: 'Envia a revisió',
		corregeix: 'Torna a enviar la proposta',
		accepta: `Accepta i publica la proposta${p?.alies ? ` de ${p.alies}` : ''}`,
	};
	$('[data-titol-publica]', dialeg).textContent = TITOLS[a];
	$('[data-explica-publica]', dialeg).textContent =
		a === 'publica' || a === 'accepta'
			? local && a === 'publica'
				? 'Mode local: es desa a la carpeta Material/ de l’ordinador. Per publicar-ho, fes commit i push.'
				: 'Es publicarà a aularibit.cat d’aquí a uns minuts.'
			: 'No es publica res ara: ho llegirà una persona i, si està bé, ho publicarà. Ho podràs seguir des de «El meu compte».';
	$('[data-condicions]', dialeg).hidden = a === 'publica' || a === 'accepta';
	// El missatge: per als editors, opcional; per a les propostes, obligatori; en acceptar, la resposta
	const ETIQUETES: Record<Accio, [string, string]> = {
		publica: ['Què has canviat?', 'Opcional: surt a l’historial.'],
		proposa: ['Què has canviat i per què?', 'Opcional: si vols, explica per què.'],
		corregeix: ['Què has canviat i per què?', 'Opcional: si vols, explica què has corregit.'],
		accepta: [`Resposta${p?.alies ? ` per a ${p.alies}` : ''}`, 'Opcional: la veurà a «El meu compte».'],
	};
	$('[data-etiqueta-missatge]', dialeg).textContent = ETIQUETES[a][0];
	$('[data-pista-missatge]', dialeg).textContent = ETIQUETES[a][1];
	if (a === 'corregeix' && !missatge.value) missatge.value = p?.nota ?? '';
	confirma.textContent = { publica: 'Publica', proposa: 'Envia a revisió', corregeix: 'Torna-la a enviar', accepta: 'Accepta i publica' }[a];

	// Els errors: si n'hi ha, no es pot
	const llista = $('[data-llista-errors]', dialeg);
	llista.innerHTML = errors
		.map((e, i) => {
			const on = e.camp ? NOMS_CAMPS[e.camp] ?? e.camp : e.linia ? `Línia ${e.linia + desplacament()}` : '';
			return `<li><button type="button" data-error="${i}">${on && !e.missatge.startsWith(on) ? `${escapa(on)}: ` : ''}${escapa(e.missatge)}</button></li>`;
		})
		.join('');
	$('[data-errors-publica]', dialeg).hidden = errors.length === 0;
	confirma.disabled = errors.length > 0;

	// Què canvia respecte de la web
	const { html, posades, tretes } = htmlDiff(obert.original, textSencer());
	$('[data-resum-canvis]', dialeg).textContent =
		obert.sha === null ? `Capítol nou: ${obert.cami.split('/').slice(1).join('/')}` : `Què canvia respecte de la web: ${linies(posades, 'posada', 'posades')} i ${linies(tretes, 'treta', 'tretes')}`;
	$('[data-diff]', dialeg).innerHTML = html;
	avisDialeg.hidden = true;
	// Publicar directament (sense revisió) un MDX amb codi nou: s'avisa, però es deixa publicar
	const codi = a === 'publica' || a === 'accepta' ? codiAfegit(obert.original, textSencer()) : [];
	if (codi.length) digues(avisCodiEditor(codi));
	dialeg.showModal();
	(errors.length ? $<HTMLButtonElement>('[data-error]', llista) : missatge).focus();
}

$('[data-llista-errors]', dialeg).addEventListener('click', (e) => {
	const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-error]');
	if (!b) return;
	dialeg.close();
	vesAError(errors[Number(b.dataset.error)]);
});

function digues(textAvis: string) {
	avisDialeg.textContent = textAvis;
	avisDialeg.hidden = false;
}

confirma.addEventListener('click', async () => {
	if (!obert) return;
	const a = accio();
	const nota = missatge.value.trim();
	const sencer = textSencer();
	const etiqueta = confirma.textContent;
	confirma.disabled = true;
	confirma.textContent = a === 'publica' || a === 'accepta' ? 'Publicant…' : 'Enviant…';
	try {
		if (a === 'publica') await publica(sencer, nota);
		else if (a === 'proposa') await enviaProposta(sencer, nota);
		else if (a === 'corregeix') await corregeixProposta(sencer, nota);
		else await acceptaProposta(sencer, nota);
	} catch (error) {
		const e = error as ErrorApi;
		if (e.dades?.errors) {
			errors = e.dades.errors;
			pintaErrors();
		}
		if (e.estat !== 401) digues(e.message);
	} finally {
		confirma.disabled = errors.length > 0;
		confirma.textContent = etiqueta;
	}
});

/**
 * Després de publicar o enviar: el que hi ha ara és la base, i l'esborrany ja no cal. Si s'ha
 * publicat (`sha`, el de la versió nova), també és el que hi ha a la web.
 */
function fet(sencer: string, sha: string | null) {
	if (!obert) return;
	esborraEsborrany(obert.cami, obert.proposta?.id);
	obert.base = sencer;
	if (sha) {
		obert.sha = sha;
		obert.original = sencer;
		if (obert.tipus === 'capitol' && !obert.cru) obert.capitol = llegeixCapitol(sencer);
		if (obert.tipus === 'tema' && !obert.cru) obert.tema = llegeixTema(sencer);
	}
	missatge.value = '';
	dialeg.close();
	treuAvis('esborrany');
	actualitza(true);
	pintaArbre();
}

async function publica(sencer: string, nota: string, forca = false): Promise<void> {
	if (!obert) return;
	const nou = obert.sha === null;
	try {
		const r = await api<{ sha: string; commit?: string }>('/api/editor/fitxer', {
			metode: 'PUT',
			cos: { cami: obert.cami, text: sencer, sha: obert.sha, missatge: nota },
		});
		if (nou && !fitxers.includes(obert.cami)) fitxers.push(obert.cami);
		fet(sencer, r.sha);
		if (local) avisa('Desat a l’ordinador. Per publicar-ho, fes commit i push.', 'ok', [], 'publicat');
		else {
			avisa('Fet: s’està publicant. D’aquí a uns minuts es veurà a aularibit.cat; el progrés és a dalt a la dreta.', 'ok', [], 'publicat');
			if (r.commit) seguixPublicacio({ commit: r.commit, titol: $('[data-titol-fitxer]').textContent ?? '', ruta: rutaWeb(obert.cami), hora: Date.now() });
		}
	} catch (error) {
		const e = error as ErrorApi;
		if (e.estat !== 409 || forca) throw error;
		await conflicte(sencer, nota);
	}
}

/** El fitxer ha canviat a la web des que el vas obrir: què vols fer? */
async function conflicte(sencer: string, nota: string) {
	if (!obert) return;
	const ara = await api<{ text: string; sha: string }>(`/api/editor/fitxer?cami=${encodeURIComponent(obert.cami)}`);
	dialeg.close();
	const { html } = htmlDiff(ara.text, sencer);
	const triat = await pregunta(
		'Aquest fitxer ha canviat a la web',
		'<p>Algú (o tu, des d’un altre lloc) l’ha publicat des que el vas obrir. Aquí sota tens les diferències entre el que hi ha ara a la web (en corall) i el teu (en indi).</p>',
		[
			{ text: 'Cancel·la', valor: 'no' },
			{ text: 'Queda’t el de la web', valor: 'web' },
			{ text: 'Publica el meu igualment', valor: 'meu', principal: true },
		],
		html,
	);
	if (triat === 'meu') {
		obert.sha = ara.sha;
		await publica(sencer, nota, true);
	} else if (triat === 'web') {
		esborraEsborrany(obert.cami);
		await obre(obert.cami);
	}
}

async function enviaProposta(sencer: string, nota: string) {
	if (!obert?.sha) return;
	await api('/api/propostes', { metode: 'POST', cos: { cami: obert.cami, sha: obert.sha, text: sencer, nota } });
	// La web no canvia (només s'ha enviat): el que has enviat passa a ser la base
	fet(sencer, null);
	avisa('Fet: proposta enviada. La llegirà una persona i te’n direm alguna cosa.', 'ok', [{ text: 'Segueix-la a «El meu compte»', href: '/compte' }], 'publicat');
}

async function corregeixProposta(sencer: string, nota: string) {
	const p = obert?.proposta;
	if (!obert || !p) return;
	await api('/api/propostes', { metode: 'PUT', cos: { id: p.id, sha: obert.sha, text: sencer, nota } });
	p.estat = 'pendent';
	p.text = sencer;
	fet(sencer, null);
	treuAvis('proposta');
	avisa('Fet: l’has tornat a enviar. La tornarem a llegir.', 'ok', [{ text: 'Segueix-la a «El meu compte»', href: '/compte' }], 'publicat');
}

async function acceptaProposta(sencer: string, resposta: string, confirmada = false): Promise<void> {
	const p = obert?.proposta;
	if (!obert || !p) return;
	try {
		const r = await api<{ sha?: string; commit?: string; ok: boolean; error?: string }>('/api/admin/propostes', {
			metode: 'POST',
			cos: { id: p.id, accio: 'accepta', text: sencer, resposta, confirma: confirmada },
		});
		esborraEsborrany(obert.cami, p.id);
		dialeg.close();
		brut = false;
		avisa('Fet: proposta acceptada. S’està publicant.', 'ok', [{ text: 'Torna a les propostes', href: '/admin?vista=propostes' }], 'publicat');
		if (r.commit) seguixPublicacio({ commit: r.commit, titol: $('[data-titol-fitxer]').textContent ?? '', ruta: rutaWeb(obert.cami), hora: Date.now() });
		// La proposta ja és tancada: s'obre el fitxer de la web, com qualsevol altre
		history.replaceState(null, '', `${location.pathname}#${obert.cami}`);
		const cami = obert.cami;
		obert = null;
		await obre(cami);
	} catch (error) {
		const e = error as ErrorApi;
		if (e.dades?.desfasada && !confirmada) {
			dialeg.close();
			const triat = await pregunta(
				'El fitxer ha canviat a la web',
				'<p>Des que es va fer la proposta, algú ha publicat canvis en aquest fitxer. Si l’acceptes, el text de la proposta substituirà el que hi ha ara i es perdran els canvis del mig.</p>',
				[
					{ text: 'Cancel·la', valor: 'no' },
					{ text: 'Mira les diferències', valor: 'diff' },
					{ text: 'Accepta-la igualment', valor: 'si', principal: true },
				],
			);
			if (triat === 'diff') mostraDiferencies('El que hi ha a la web i el de la proposta', obert?.original ?? '', sencer);
			if (triat === 'si') await acceptaProposta(sencer, resposta, true);
			return;
		}
		throw error;
	}
}

// ---- Propostes: corregir-ne una, o retocar-ne una abans d'acceptar-la ---------------------

function avisaProposta(p: Proposta, shaWeb: string | null) {
	if (p.meva) {
		if (p.estat === 'canvis') {
			avisa(
				`<strong>T’hi han demanat canvis:</strong> «${escapa(p.resposta ?? '')}». Corregeix-la aquí i torna-la a enviar.`,
				'compte',
				[],
				'proposta',
			);
		} else {
			avisa(`Aquesta proposta és ${p.estat === 'pendent' ? 'en revisió' : 'tancada'}: ja no es pot corregir.`, 'info', [{ text: 'Vés a «El meu compte»', href: '/compte' }], 'proposta');
		}
		return;
	}
	const desfasada = shaWeb !== p.shaBase;
	avisa(
		`<strong>Estàs revisant la proposta${p.alies ? ` de ${escapa(p.alies)}` : ''}:</strong> «${escapa(p.nota)}». Pots retocar-la abans d’acceptar-la.${desfasada ? ' <strong>Compte:</strong> el fitxer ha canviat a la web des que es va fer.' : ''}`,
		desfasada ? 'compte' : 'info',
		[{ text: 'Torna a la proposta', href: `/admin?vista=propostes&id=${p.id}` }],
		'proposta',
	);
	if (p.estat !== 'pendent') avisa(`Aquesta proposta ja no és pendent (${escapa(p.estat)}): no es pot acceptar.`, 'compte', [], 'proposta-tancada');
}

async function obreProposta(id: number) {
	try {
		const p = await api<Proposta & { cami: string }>(`/api/propostes?id=${id}`);
		if (!p.meva && !esEditor) throw new Error('Aquesta proposta no existeix.');
		history.replaceState(null, '', `${location.pathname}?proposta=${id}#${p.cami}`);
		await obre(p.cami, { proposta: p });
	} catch (error) {
		if ((error as ErrorApi).estat !== 401) avisa(escapa((error as Error).message), 'error', [], 'obre');
	}
}

// ---- Capítol nou (només editors) ------------------------------------------------------------
// No fa cap commit: crea un esborrany al navegador i l'obre. Es publica quan prems «Publica».

const dialegNou = $<HTMLDialogElement>('[data-dialeg-nou]');

function temesDisponibles(): { carpeta: string; titol: string }[] {
	return totsElsFitxers()
		.filter((f) => f.endsWith('/tema.yaml'))
		.map((f) => {
			const carpeta = f.replace(/\/tema\.yaml$/, '');
			const [, sigla, tema] = carpeta.split('/');
			return { carpeta, titol: `${dades.assignatures[sigla] ?? sigla.toUpperCase()} · ${Number(tema.slice(0, 2))}. ${titolDe(f)}` };
		})
		.sort((a, b) => a.carpeta.localeCompare(b.carpeta));
}

function camiNou(carpeta: string, titol: string): { cami: string; numero: number } {
	const germans = totsElsFitxers().filter((f) => f.startsWith(carpeta + '/') && f.endsWith('.mdx'));
	const numero = germans.reduce((max, f) => Math.max(max, Number(f.split('/').pop()!.slice(0, 2)) + 1), 1);
	return { cami: `${carpeta}/${String(numero).padStart(2, '0')}-${slugDe(titol) || 'capitol'}.mdx`, numero };
}

function obreDialegNou(carpeta: string) {
	if (!dialegNou) return;
	const select = $<HTMLSelectElement>('[data-nou-tema]', dialegNou);
	select.innerHTML = temesDisponibles()
		.map((t) => `<option value="${escapa(t.carpeta)}"${t.carpeta === carpeta ? ' selected' : ''}>${escapa(t.titol)}</option>`)
		.join('');
	$<HTMLInputElement>('[data-nou-titol]', dialegNou).value = '';
	$('[data-avis-nou]', dialegNou).hidden = true;
	pintaNomNou();
	dialegNou.showModal();
}

function pintaNomNou() {
	const titol = $<HTMLInputElement>('[data-nou-titol]', dialegNou).value.trim();
	const carpeta = $<HTMLSelectElement>('[data-nou-tema]', dialegNou).value;
	const { cami, numero } = camiNou(carpeta, titol || 'capitol');
	$('[data-nou-fitxer]', dialegNou).textContent = `Serà el capítol ${numero} del tema (fitxer ${cami.split('/').pop()}).`;
}

if (dialegNou) {
	$('[data-nou-titol]', dialegNou).addEventListener('input', pintaNomNou);
	$('[data-nou-tema]', dialegNou).addEventListener('change', pintaNomNou);
	$('[data-nou-titol]', dialegNou).addEventListener('keydown', (e) => {
		if ((e as KeyboardEvent).key === 'Enter') $<HTMLButtonElement>('[data-crea-nou]', dialegNou).click();
	});
	$('[data-crea-nou]', dialegNou).addEventListener('click', () => {
		const titol = $<HTMLInputElement>('[data-nou-titol]', dialegNou).value.trim();
		const carpeta = $<HTMLSelectElement>('[data-nou-tema]', dialegNou).value;
		const avis = $('[data-avis-nou]', dialegNou);
		if (!titol) {
			avis.textContent = 'Posa-hi un títol.';
			avis.hidden = false;
			return;
		}
		const { cami, numero } = camiNou(carpeta, titol);
		if (!camiEditable(cami) || totsElsFitxers().includes(cami)) {
			avis.textContent = 'Amb aquest títol no es pot fer un nom de fitxer nou. Prova’n un altre.';
			avis.hidden = false;
			return;
		}
		const autors = obert?.capitol?.camps.autors.length ? obert.capitol.camps.autors : dades.persones.slice(0, 1).map((p) => p.id);
		guardaEsborrany({ cami, sha: null, text: capitolNou(titol, numero, autors), hora: Date.now() });
		dialegNou.close();
		location.hash = cami;
	});
}

// ---- Publicació: seguir el teu commit fins que és a la web ------------------------------------

interface Seguiment {
	commit: string;
	titol: string;
	ruta: string;
	hora: number;
}
let seguiment: Seguiment | null = null;
let estatPublicacio: { estat: string; pas?: string; url?: string } | null = null;
let rellotge: ReturnType<typeof setTimeout> | undefined;

function seguixPublicacio(s: Seguiment) {
	seguiment = s;
	estatPublicacio = { estat: 'en-cua' };
	desa('editor-publicacio', JSON.stringify(s));
	pintaDesat();
	clearTimeout(rellotge);
	rellotge = setTimeout(miraPublicacio, 6000);
}

async function miraPublicacio() {
	if (!seguiment) return;
	try {
		const { publicacio } = await api<{ publicacio: { estat: string; pas?: string; url: string } | null }>(`/api/editor/estat?commit=${seguiment.commit}`);
		estatPublicacio = publicacio ?? { estat: 'en-cua' };
	} catch {
		// Sense connexió: es torna a provar
	}
	pintaDesat();
	const acabat = estatPublicacio?.estat === 'publicat' || estatPublicacio?.estat === 'error';
	if (estatPublicacio?.estat === 'error') {
		avisa(
			`<strong>«${escapa(seguiment.titol)}» no s’ha pogut publicar</strong>${estatPublicacio.pas ? `: ha fallat el pas «${escapa(estatPublicacio.pas)}»` : ''}. La web continua com estava; el teu canvi és desat al repositori.`,
			'error',
			estatPublicacio.url ? [{ text: 'Mira què ha passat', href: estatPublicacio.url }] : [],
			'publicacio',
		);
	}
	if (acabat || Date.now() - seguiment.hora > 30 * 60_000) {
		try {
			localStorage.removeItem('editor-publicacio');
		} catch {}
		if (estatPublicacio?.estat === 'publicat') setTimeout(() => ((seguiment = null), (estatPublicacio = null), pintaDesat()), 5 * 60_000);
		return;
	}
	rellotge = setTimeout(miraPublicacio, 10_000);
}

function pintaPublicacio(): string {
	if (!seguiment || !estatPublicacio) return '';
	const { estat, pas } = estatPublicacio;
	const que =
		estat === 'publicat'
			? `<strong>Publicat.</strong> <a href="${escapa(seguiment.ruta)}" target="_blank" rel="noopener">Mira-ho ${FLETXA_FORA}</a>`
			: estat === 'error'
				? '<strong>No s’ha pogut publicar.</strong>'
				: estat === 'publicant'
					? `Publicant…${pas ? ` (${escapa(pas.toLowerCase())})` : ''}`
					: 'Publicació a la cua…';
	return `<br /><span class="publicacio-estat ${estat}">${que}</span>`;
}

// ---- Si el fitxer canvia a la web mentre l'edites -------------------------------------------

let darreraMirada = Date.now();
window.addEventListener('focus', async () => {
	if (!obert || !obert.sha || local || Date.now() - darreraMirada < 60_000) return;
	darreraMirada = Date.now();
	try {
		const ara = await api<{ text: string; sha: string }>(`/api/editor/fitxer?cami=${encodeURIComponent(obert.cami)}`);
		if (!obert || ara.sha === obert.sha || ara.text === obert.original) return;
		if (!brut && !obert.proposta) {
			await obre(obert.cami);
			avisa('Aquest fitxer havia canviat a la web: ja tens la versió nova.', 'info', [], 'canviat');
			return;
		}
		avisa(
			'<strong>Aquest fitxer ha canviat a la web mentre l’editaves.</strong> Si publiques el teu, se’t preguntarà què fer.',
			'compte',
			[{ text: 'Mira què ha canviat', accio: () => mostraDiferencies('El que hi ha a la web i el teu', ara.text, textSencer()) }],
			'canviat',
		);
	} catch {}
});

// ---- Inici --------------------------------------------------------------------------

(async () => {
	pintaDesat();
	if (esEditor) {
		try {
			const e = await api<{ local?: boolean }>('/api/editor/estat');
			local = Boolean(e.local);
			if (local) avisa('<strong>Mode local.</strong> «Publica» desa a la carpeta Material/ de l’ordinador; per publicar-ho de debò, fes commit i push.', 'info', [], 'local');
		} catch {}
		// Una publicació que encara seguíem (s'havia tancat la pestanya)
		try {
			const s = JSON.parse(localStorage.getItem('editor-publicacio') ?? 'null') as Seguiment | null;
			if (s && Date.now() - s.hora < 30 * 60_000 && !local) {
				seguiment = s;
				estatPublicacio = { estat: 'en-cua' };
				miraPublicacio();
			}
		} catch {}
	}
	try {
		await carregaFitxers();
	} catch (error) {
		$('[data-arbre]').innerHTML = `<p class="avis-error">${escapa((error as Error).message)}</p>`;
		return;
	}
	const params = new URLSearchParams(location.search);
	const proposta = Number(params.get('proposta'));
	if (proposta > 0) return obreProposta(proposta);
	// El fitxer: el de l'adreça (#camí) o el de ?cami=…, amb què hi enllacen les pàgines dels capítols
	const cami = decodeURIComponent(location.hash.slice(1)) || (params.get('cami') ?? '');
	if (cami) {
		if (!location.hash) history.replaceState(null, '', `${location.pathname}#${cami}`);
		await obre(cami);
	}
})();
