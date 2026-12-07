// Comprova un fitxer de l'editor abans de publicar-lo o d'enviar-lo a revisió: la capçalera (o la
// fitxa YAML) contra el mateix esquema que el build (src/lib/esquemes.ts) i, als capítols, que
// l'MDX es pugui compilar (etiquetes tancades, components que existeixen, cap «<» ni «{» solt).
// Ho fa servir el navegador (per avisar mentre escrius) i el servidor (perquè no se'n pugui saltar).
// Res d'aquí no compila de debò l'MDX: és una comprovació ràpida dels errors habituals.
import { z } from 'astro/zod';
import { parseDocument } from 'yaml';
import { esquemaAssignatura, esquemaCapitol, esquemaTema } from '../esquemes';
import { tipusDe } from './camins';

export interface ErrorFitxer {
	/** Camp de la capçalera on és l'error («titol», «resum»…), si n'és un */
	camp?: string;
	/** Línia del text (des de 1) on és l'error: del cos del capítol, o de la fitxa YAML */
	linia?: number;
	missatge: string;
}

/** Com es diuen els camps a la pantalla */
export const NOMS_CAMPS: Record<string, string> = {
	titol: 'Títol',
	numero: 'Número',
	resum: 'Resum',
	estat: 'Estat',
	video: 'Vídeo',
	autors: 'Autors',
	collaboradors: 'Col·laboradors',
	paginaPdf: 'Pàgina del PDF',
	interactius: 'Eines interactives',
};

const TIPUS: Record<string, string> = {
	string: 'un text',
	number: 'un número',
	int: 'un número enter',
	boolean: 'sí o no (true o false)',
	array: 'una llista',
	object: 'un grup de camps',
};

/** Els missatges de zod, en català. Els que porta l'esquema (els que hi ha escrits) manen. */
function traduccio(issue: z.core.$ZodRawIssue): string {
	const i = issue as Record<string, any>;
	switch (i.code) {
		case 'invalid_type':
			return i.input === undefined ? 'Falta aquest camp' : `Ha de ser ${TIPUS[i.expected] ?? i.expected}`;
		case 'too_small':
			if (i.origin === 'string') return i.minimum === 1 ? 'No pot ser buit' : `Ha de tenir com a mínim ${i.minimum} caràcters`;
			if (i.origin === 'array') return `Cal posar-ne com a mínim ${i.minimum}`;
			return `Ha de ser ${i.minimum} o més`;
		case 'too_big':
			if (i.origin === 'string') return `Pot tenir com a màxim ${i.maximum} caràcters`;
			if (i.origin === 'array') return `Se’n poden posar com a màxim ${i.maximum}`;
			return `Ha de ser ${i.maximum} o menys`;
		case 'unrecognized_keys':
			return `${i.keys.length === 1 ? 'Aquest camp no existeix' : 'Aquests camps no existeixen'}: ${i.keys.map((k: string) => `«${k}»`).join(', ')}`;
		case 'invalid_value':
			return `Ha de ser un d’aquests: ${(i.values as unknown[]).map(String).join(', ')}`;
		case 'invalid_format':
			return i.format === 'url' ? 'Ha de ser un enllaç (https://…)' : 'El format no és vàlid';
		default:
			return 'Aquest valor no és vàlid';
	}
}

function errorsZod(resultat: z.ZodSafeParseResult<unknown>, enCapitol: boolean): ErrorFitxer[] {
	if (resultat.success) return [];
	return resultat.error.issues.map((issue) => {
		const [primer, ...resta] = issue.path.map(String);
		if (issue.code === 'unrecognized_keys') return { missatge: issue.message };
		const on = primer ? (enCapitol ? (NOMS_CAMPS[primer] ?? primer) : [primer, ...resta].join(' › ')) : '';
		return { camp: enCapitol ? primer : undefined, missatge: on ? `${on}: ${issue.message}.` : `${issue.message}.` };
	});
}

const SEPARA = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;

export interface Context {
	/** Els identificadors de la col·lecció «persones» (els autors possibles) */
	persones: readonly string[];
	/** Els components que es poden fer servir als capítols (components/mdx/index.ts) */
	components: ReadonlySet<string>;
}

/** Comprova un fitxer sencer (el que es desaria). Sense errors, una llista buida. */
export function validaFitxer(cami: string, text: string, context: Context): ErrorFitxer[] {
	const tipus = tipusDe(cami);
	const autor = context.persones.length ? z.enum(context.persones as [string, ...string[]]) : z.string();
	if (tipus === 'capitol') {
		const m = text.match(SEPARA);
		if (!m) return [{ missatge: 'El capítol ha de començar amb la capçalera entre «---».' }];
		const doc = parseDocument(m[1]);
		if (doc.errors.length) return [{ missatge: `La capçalera té un error de format: ${doc.errors[0].message.split('\n')[0]}` }];
		const dades = (doc.toJS() ?? {}) as Record<string, unknown>;
		const errors = errorsZod(esquemaCapitol(autor).safeParse(dades, { error: traduccio }), true);
		const numero = errorNumero(cami, dades.numero, 'capítol');
		if (numero) errors.push({ camp: 'numero', missatge: numero });
		const liniesCapcalera = m[0].split('\n').length - 1;
		const cos = text.slice(m[0].length);
		// El cos comença després de la capçalera i d'una línia en blanc (la que treu llegeixCapitol)
		const salt = cos.startsWith('\n') ? 1 : 0;
		const deCos = comprovaMdx(cos.slice(salt), context.components);
		return [...errors, ...deCos];
	}
	const doc = parseDocument(text);
	if (doc.errors.length) {
		const e = doc.errors[0];
		return [{ linia: e.linePos?.[0]?.line, missatge: `Error de format del YAML: ${e.message.split('\n')[0]}` }];
	}
	const dades = (doc.toJS() ?? {}) as Record<string, unknown>;
	const esquema = tipus === 'tema' ? esquemaTema : esquemaAssignatura(autor);
	const errors = errorsZod(esquema.safeParse(dades, { error: traduccio }), false);
	const numero = tipus === 'tema' ? errorNumero(cami, dades.numero, 'tema') : null;
	return numero ? [...errors, { missatge: numero }] : errors;
}

/**
 * El número ha de ser el del nom del fitxer (o de la carpeta, al tema): els capítols i els temes
 * van seguits, i el build peta si no ho estan (src/lib/contingut.ts). Canviar l'ordre vol dir
 * canviar el nom dels fitxers, i això es fa des de l'ordinador.
 */
function errorNumero(cami: string, numero: unknown, que: 'capítol' | 'tema'): string | null {
	const parts = cami.split('/');
	// (a les pràctiques, el nom del fitxer és el de després de practica/)
	const prefix = que === 'capítol' ? parts[parts.length - 1] : parts[2];
	const esperat = Number(prefix?.slice(0, 2));
	if (typeof numero !== 'number' || !Number.isFinite(esperat) || numero === esperat) return null;
	return `El número ha de ser ${esperat}, el del nom del fitxer. Per canviar l’ordre dels ${que === 'capítol' ? 'capítols' : 'temes'}, fes-ho des de l’ordinador.`;
}

// ---- MDX ----------------------------------------------------------------------

/** Línia (des de 1) de la posició `pos` */
function liniaDe(text: string, pos: number): number {
	let n = 1;
	for (let i = 0; i < pos && i < text.length; i++) if (text[i] === '\n') n++;
	return n;
}

/** Final d'una etiqueta JSX que comença a «inici» (amb {…} i cometes), o -1 si no es tanca */
function finalEtiqueta(text: string, inici: number): number {
	let claus = 0;
	let cometa = '';
	for (let i = inici + 1; i < text.length; i++) {
		const c = text[i];
		if (cometa) {
			if (c === '\\' && claus > 0) i++;
			else if (c === cometa) cometa = '';
		} else if (c === '"' || c === "'" || (c === '`' && claus > 0)) cometa = c;
		else if (c === '{') claus++;
		else if (c === '}') claus--;
		else if (c === '>' && claus === 0) return i;
	}
	return -1;
}

/** Final d'una expressió {…} que comença a «inici», o -1 */
function finalClaus(text: string, inici: number): number {
	let claus = 0;
	let cometa = '';
	for (let i = inici; i < text.length; i++) {
		const c = text[i];
		if (cometa) {
			if (c === '\\') i++;
			else if (c === cometa) cometa = '';
		} else if (c === '"' || c === "'" || c === '`') cometa = c;
		else if (c === '{') claus++;
		else if (c === '}' && --claus === 0) return i;
	}
	return -1;
}

/** Elements HTML que l'MDX accepta sense tancar si porten «/>» (i que tanquem igual que la resta) */
const ETIQUETA = /^<(\/?)([A-Za-z][A-Za-z0-9.:-]*)/;

/**
 * Busca els errors que fan petar la compilació de l'MDX. Torna una llista d'errors amb la línia.
 * No es fica dins dels blocs de codi, del codi en línia ni de les fórmules.
 */
export function comprovaMdx(cos: string, components: ReadonlySet<string>): ErrorFitxer[] {
	const text = cos.replace(/\r\n/g, '\n');
	const errors: ErrorFitxer[] = [];
	const pila: { nom: string; pos: number }[] = [];
	const n = text.length;
	let i = 0;
	let iniciLinia = true;
	while (i < n && errors.length < 20) {
		const c = text[i];
		// Blocs de codi: ``` o ~~~ a principi de línia (amb sagnat)
		if (iniciLinia) {
			const m = /^[ \t]*(`{3,}|~{3,})/.exec(text.slice(i, i + 40));
			if (m) {
				const tanca = new RegExp(`\\n[ \\t]*${m[1][0] === '`' ? '`' : '~'}{${m[1].length},}[ \\t]*(?=\\n|$)`, 'g');
				tanca.lastIndex = i + m[0].length;
				const fi = tanca.exec(text);
				if (!fi) {
					errors.push({ linia: liniaDe(text, i), missatge: `Aquest bloc de codi no es tanca: falta una línia amb ${m[1]} al final.` });
					break;
				}
				i = fi.index + fi[0].length;
				continue;
			}
		}
		iniciLinia = c === '\n';
		if (c === '\\') {
			i += 2;
			continue;
		}
		// Codi en línia: `…`, ``…``
		if (c === '`') {
			let marca = 1;
			while (text[i + marca] === '`') marca++;
			const fi = text.indexOf('`'.repeat(marca), i + marca);
			i = fi < 0 ? i + marca : fi + marca;
			continue;
		}
		// Fórmules: $$…$$ i $…$
		if (c === '$') {
			const doble = text[i + 1] === '$';
			const fi = doble ? text.indexOf('$$', i + 2) : text.indexOf('$', i + 1);
			const salt = text.indexOf('\n', i);
			if (fi > 0 && (doble || salt < 0 || fi < salt)) {
				i = fi + (doble ? 2 : 1);
				continue;
			}
			i++;
			continue;
		}
		if (c === '{') {
			const fi = finalClaus(text, i);
			if (fi < 0) {
				errors.push({ linia: liniaDe(text, i), missatge: 'Aquesta «{» no es tanca. Si la vols escriure tal qual, posa-la dins de `codi` o escriu \\{.' });
				break;
			}
			i = fi + 1;
			continue;
		}
		if (c === '}') {
			errors.push({ linia: liniaDe(text, i), missatge: 'Aquesta «}» no té la «{» que l’obre. Si la vols escriure tal qual, posa-la dins de `codi` o escriu \\}.' });
			i++;
			continue;
		}
		if (c === '<') {
			if (text.startsWith('<!--', i)) {
				errors.push({ linia: liniaDe(text, i), missatge: 'Els comentaris <!-- … --> no funcionen en un capítol. Fes servir {/* … */}.' });
				const fi = text.indexOf('-->', i);
				i = fi < 0 ? n : fi + 3;
				continue;
			}
			const m = ETIQUETA.exec(text.slice(i, i + 80));
			if (!m) {
				errors.push({
					linia: liniaDe(text, i),
					missatge: 'Un «<» solt trenca el capítol. Si és una comparació, posa-la dins de `codi` o d’una $fórmula$, o escriu &lt;.',
				});
				i++;
				continue;
			}
			const fi = finalEtiqueta(text, i);
			if (fi < 0) {
				errors.push({ linia: liniaDe(text, i), missatge: `L’etiqueta <${m[2]} no es tanca amb «>».` });
				break;
			}
			const nom = m[2];
			const esComponent = /^[A-Z]/.test(nom);
			if (esComponent && !components.has(nom)) {
				errors.push({ linia: liniaDe(text, i), missatge: `No hi ha cap component que es digui «${nom}». Mira la llista a «Insereix».` });
			}
			if (m[1]) {
				const obert = pila.pop();
				if (!obert) errors.push({ linia: liniaDe(text, i), missatge: `Tanques </${nom}>, però no hi ha cap <${nom}> obert.` });
				else if (obert.nom !== nom) {
					errors.push({
						linia: liniaDe(text, i),
						missatge: `Tanques </${nom}>, però l’últim que has obert és <${obert.nom}> (línia ${liniaDe(text, obert.pos)}).`,
					});
					// Si més amunt n'hi ha un amb aquest nom, se suposa que el del mig no es tancava
					const k = pila.findLastIndex((p) => p.nom === nom);
					if (k >= 0) pila.splice(k);
					else pila.push(obert);
				}
			} else if (text[fi - 1] !== '/') pila.push({ nom, pos: i });
			i = fi + 1;
			continue;
		}
		i++;
	}
	for (const obert of pila.reverse()) {
		errors.push({ linia: liniaDe(text, obert.pos), missatge: `<${obert.nom}> no es tanca: falta </${obert.nom}>.` });
	}
	return errors;
}
