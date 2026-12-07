// L'editor del text (CodeMirror 6), només per a /editor. Hi ha números de línia, colors per al
// Markdown i les etiquetes, desfer i refer, cerca (Ctrl+F), Tab per sagnar, llistes que continuen
// en prémer Retorn, autocompletat dels components en escriure «<» i tancament de les etiquetes.
// El corrector ortogràfic és el del navegador (en català).
import { autocompletion, completionKeymap, type Completion, type CompletionContext } from '@codemirror/autocomplete';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { markdown } from '@codemirror/lang-markdown';
import { bracketMatching, HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { lintGutter, setDiagnostics, type Diagnostic } from '@codemirror/lint';
import { highlightSelectionMatches, search, searchKeymap } from '@codemirror/search';
import { EditorSelection, EditorState, type Extension } from '@codemirror/state';
import {
	drawSelection,
	EditorView,
	highlightActiveLine,
	highlightActiveLineGutter,
	keymap,
	lineNumbers,
	placeholder,
	type ViewUpdate,
} from '@codemirror/view';
import { tags as t } from '@lezer/highlight';
import { CATALEG, NOMS_GRUPS, plantillaNeta } from './cataleg';

const colors = HighlightStyle.define([
	{ tag: t.heading, color: 'var(--tinta)', fontWeight: '700' },
	{ tag: t.strong, fontWeight: '700' },
	{ tag: t.emphasis, fontStyle: 'italic' },
	{ tag: t.monospace, color: 'var(--accent-text)' },
	{ tag: [t.link, t.url], color: 'var(--accent-text)', textDecoration: 'underline' },
	{ tag: [t.processingInstruction, t.angleBracket, t.tagName], color: 'var(--accent-text)', fontWeight: '600' },
	{ tag: [t.list, t.quote, t.contentSeparator, t.meta], color: 'var(--tinta-suau)' },
	{ tag: t.comment, color: 'var(--tinta-suau)', fontStyle: 'italic' },
]);

const tema = EditorView.theme({
	'&': { height: '100%', backgroundColor: 'var(--fons)', color: 'var(--tinta)', fontSize: 'var(--mida-s)' },
	'&.cm-focused': { outline: 'none' },
	'.cm-scroller': { fontFamily: 'var(--font-codi)', lineHeight: '1.6' },
	'.cm-content': { padding: '0.75rem 0', caretColor: 'var(--corall)' },
	'.cm-line': { padding: '0 0.9rem 0 0.6rem' },
	'.cm-gutters': { backgroundColor: 'var(--fons-targeta)', color: 'var(--tinta-suau)', border: '0', borderRight: '1.5px solid var(--vora)' },
	'.cm-activeLine': { backgroundColor: 'color-mix(in srgb, var(--fons-targeta) 70%, transparent)' },
	'.cm-activeLineGutter': { backgroundColor: 'var(--fons-targeta)', color: 'var(--tinta)' },
	'.cm-cursor': { borderLeftColor: 'var(--corall)', borderLeftWidth: '2px' },
	'&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': {
		backgroundColor: 'color-mix(in srgb, var(--corall) 28%, transparent) !important',
	},
	'.cm-searchMatch': { backgroundColor: 'color-mix(in srgb, var(--corall) 30%, transparent)' },
	'.cm-selectionMatch': { backgroundColor: 'color-mix(in srgb, var(--corall) 15%, transparent)' },
	'.cm-matchingBracket': { outline: '1px solid var(--corall)', backgroundColor: 'transparent' },
	'.cm-panels': { backgroundColor: 'var(--fons-targeta)', color: 'var(--tinta)', borderColor: 'var(--vora)' },
	'.cm-panel input, .cm-panel button': { font: 'inherit', fontSize: 'var(--mida-xs)' },
	'.cm-tooltip': { backgroundColor: 'var(--fons)', border: '1.5px solid var(--vora)', color: 'var(--tinta)' },
	'.cm-tooltip-autocomplete > ul > li[aria-selected]': { backgroundColor: 'var(--tinta)', color: 'var(--fons)' },
	'.cm-completionDetail': { fontStyle: 'normal', fontFamily: 'var(--font-text)', marginLeft: '0.75rem', opacity: '0.8' },
	'.cm-placeholder': { color: 'var(--tinta-suau)' },
	'.cm-lintRange-error': { backgroundImage: 'none', textDecoration: 'underline wavy var(--corall)', textUnderlineOffset: '3px' },
	'.cm-diagnostic-error': { borderLeftColor: 'var(--corall)' },
	'.cm-tooltip-lint': { fontFamily: 'var(--font-text)', maxWidth: '28rem' },
});

/** Insereix una plantilla del catàleg (amb ⟨⟩) al lloc del cursor i en selecciona el tros marcat */
function aplicaPlantilla(view: EditorView, plantilla: string, desDe: number, finsA: number, bloc: boolean) {
	const { text, seleccio } = plantillaNeta(plantilla);
	let abans = '';
	let despres = '';
	if (bloc) {
		const linia = view.state.doc.lineAt(desDe);
		const textAbans = view.state.sliceDoc(linia.from, desDe);
		abans = textAbans.trim() ? '\n\n' : '';
		const seguent = view.state.sliceDoc(finsA, Math.min(view.state.doc.length, finsA + 2));
		despres = seguent.startsWith('\n\n') ? '' : seguent.startsWith('\n') ? '\n' : '\n\n';
	}
	const inici = desDe + abans.length;
	view.dispatch({
		changes: { from: desDe, to: finsA, insert: abans + text + despres },
		selection: EditorSelection.range(inici + seleccio[0], inici + seleccio[1]),
		scrollIntoView: true,
		userEvent: 'input.complete',
	});
	view.focus();
}

/** En escriure «<» i unes lletres: la llista dels components, amb la descripció */
function completaComponents(context: CompletionContext) {
	const paraula = context.matchBefore(/<[A-Z]?[A-Za-z]*$/);
	if (!paraula || (paraula.from === paraula.to && !context.explicit)) return null;
	const opcions: Completion[] = CATALEG.map((c) => ({
		label: `<${c.nom}`,
		detail: c.descripcio,
		section: NOMS_GRUPS[c.grup],
		apply: (view, _completion, from, to) => aplicaPlantilla(view, c.plantilla, from, to, false),
	}));
	return { from: paraula.from, options: opcions, validFor: /^<[A-Za-z]*$/ };
}

/** En escriure el «>» d'una etiqueta de component, posa també la de tancar */
const tancaEtiquetes = EditorView.inputHandler.of((view, from, to, text) => {
	if (text !== '>') return false;
	const linia = view.state.doc.lineAt(from);
	const abans = view.state.sliceDoc(linia.from, from);
	const m = /<([A-Z][A-Za-z0-9]*)(?:\s[^<>]*)?$/.exec(abans);
	if (!m || abans.endsWith('/')) return false;
	// Si a dins hi ha una «{» o unes cometes sense tancar, encara no és el final de l'etiqueta
	const dins = abans.slice(m.index);
	if ((dins.match(/"/g)?.length ?? 0) % 2 || (dins.match(/\{/g)?.length ?? 0) !== (dins.match(/\}/g)?.length ?? 0)) return false;
	const tanca = `</${m[1]}>`;
	// Si ja n'hi ha una de tancar just després, no en posa una altra
	if (view.state.sliceDoc(to, to + tanca.length) === tanca) return false;
	view.dispatch({
		changes: { from, to, insert: `>${tanca}` },
		selection: EditorSelection.cursor(from + 1),
		userEvent: 'input.type',
	});
	return true;
});

export interface OpcionsText {
	/** Cada vegada que canvia el text */
	enCanviar: () => void;
	/** Cada vegada que es mou la part que es veu (per sincronitzar la vista prèvia) */
	enDesplacar?: () => void;
	/** Ctrl+S: publicar o enviar */
	enDesar?: () => void;
}

export function editorDeText(pare: HTMLElement, opcions: OpcionsText) {
	const extensions: Extension[] = [
		lineNumbers(),
		lintGutter(),
		highlightActiveLineGutter(),
		highlightActiveLine(),
		history(),
		drawSelection(),
		bracketMatching(),
		highlightSelectionMatches(),
		search({ top: true }),
		markdown(),
		syntaxHighlighting(colors),
		autocompletion({ override: [completaComponents], icons: false }),
		tancaEtiquetes,
		EditorView.lineWrapping,
		EditorView.contentAttributes.of({ spellcheck: 'true', lang: 'ca', 'aria-label': 'Text del capítol' }),
		placeholder('Escriu aquí el text del capítol…'),
		keymap.of([
			{ key: 'Mod-s', preventDefault: true, run: () => (opcions.enDesar?.(), true) },
			{ key: 'Mod-b', run: (v) => (embolcalla(v, '**', '**', 'text'), true) },
			{ key: 'Mod-i', run: (v) => (embolcalla(v, '*', '*', 'text'), true) },
			...completionKeymap,
			...searchKeymap,
			...historyKeymap,
			indentWithTab,
			...defaultKeymap,
		]),
		EditorView.updateListener.of((u: ViewUpdate) => {
			if (u.docChanged) opcions.enCanviar();
		}),
		EditorView.domEventHandlers({ scroll: () => opcions.enDesplacar?.() }),
		tema,
	];
	const nouEstat = (doc: string) => EditorState.create({ doc, extensions });
	const view = new EditorView({ state: nouEstat(''), parent: pare });

	return {
		view,
		valor: () => view.state.doc.toString(),
		/** Canvia tot el text (en obrir un fitxer): també buida l'historial de desfer */
		posa(doc: string) {
			view.setState(nouEstat(doc));
		},
		focus: () => view.focus(),
		/** La primera línia que es veu a dalt (des de 1) */
		liniaDalt(): number {
			const bloc = view.lineBlockAtHeight(view.scrollDOM.scrollTop);
			return view.state.doc.lineAt(bloc.from).number;
		},
		/** Porta el cursor a una línia (des de 1) i la deixa al mig de la pantalla */
		vesALinia(n: number) {
			const linia = view.state.doc.line(Math.max(1, Math.min(n, view.state.doc.lines)));
			view.dispatch({ selection: EditorSelection.cursor(linia.from), effects: EditorView.scrollIntoView(linia.from, { y: 'center' }) });
			view.focus();
		},
		/** Marca les línies amb errors (subratllat i un senyal al marge, amb el missatge en passar-hi) */
		marcaErrors(errors: { linia?: number; missatge: string }[]) {
			const doc = view.state.doc;
			const diagnostics: Diagnostic[] = errors
				.filter((e) => e.linia && e.linia <= doc.lines)
				.map((e) => {
					const linia = doc.line(e.linia!);
					return { from: linia.from, to: Math.max(linia.from, linia.to), severity: 'error', message: e.missatge };
				});
			view.dispatch(setDiagnostics(view.state, diagnostics));
		},
		embolcalla: (abans: string, despres: string, perDefecte: string) => embolcalla(view, abans, despres, perDefecte),
		davantLinia: (prefix: string, perDefecte: string) => davantLinia(view, prefix, perDefecte),
		/** Una plantilla del catàleg (o qualsevol amb ⟨⟩), al lloc del cursor */
		insereix(plantilla: string, bloc = true) {
			const { from, to } = view.state.selection.main;
			aplicaPlantilla(view, plantilla, from, to, bloc);
		},
	};
}

export type EditorText = ReturnType<typeof editorDeText>;

/** **text**: si hi ha res seleccionat, ho embolcalla; si no, posa el text per defecte i el selecciona */
function embolcalla(view: EditorView, abans: string, despres: string, perDefecte: string) {
	const { from, to } = view.state.selection.main;
	const triat = view.state.sliceDoc(from, to) || perDefecte;
	view.dispatch({
		changes: { from, to, insert: abans + triat + despres },
		selection: EditorSelection.range(from + abans.length, from + abans.length + triat.length),
		userEvent: 'input',
	});
	view.focus();
}

/** Al principi de la línia (apartats, llistes): si ja hi és, el treu */
function davantLinia(view: EditorView, prefix: string, perDefecte: string) {
	const { from } = view.state.selection.main;
	const linia = view.state.doc.lineAt(from);
	if (linia.text.startsWith(prefix)) {
		view.dispatch({ changes: { from: linia.from, to: linia.from + prefix.length, insert: '' }, userEvent: 'input' });
	} else if (linia.text.trim() === '') {
		view.dispatch({
			changes: { from: linia.from, to: linia.to, insert: prefix + perDefecte },
			selection: EditorSelection.range(linia.from + prefix.length, linia.from + prefix.length + perDefecte.length),
			userEvent: 'input',
		});
	} else {
		// Treu el marcador que hi hagi (un altre nivell d'apartat, una llista) i posa el nou
		const actual = /^(#{1,6} |[-*] |\d+\. )/.exec(linia.text)?.[0] ?? '';
		view.dispatch({ changes: { from: linia.from, to: linia.from + actual.length, insert: prefix }, userEvent: 'input' });
	}
	view.focus();
}
