// Una proposta (el mode «proposa» de /editor) no pot afegir codi al capítol. Un MDX no és només
// text: les línies d'import/export i les expressions entre {…} s'executen en compilar la web, a
// GitHub Actions, on hi ha els secrets del desplegament. I l'HTML amb <script>, on…= o javascript:
// s'executaria al navegador de qui llegeix.
//
// Què es permet: tot el text, i també canviar les dades dels dibuixos ({4}, {[{ nom: 'Core A' }]}…),
// perquè són valors literals (números, cadenes, llistes i objectes) que no executen res. El que ja
// hi havia al fitxer de main es deixa estar: només es mira el que la proposta hi afegeix.

/** Treu els blocs de codi (```), que l'MDX no llegeix */
function senseBlocs(text: string): string {
	return text.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, ' ');
}

/**
 * Llegeix el text com l'MDX: el codi en línia (`…`) i les fórmules ($…$, $$…$$) no tenen expressions,
 * però una { que arriba abans obre una expressió de JavaScript fins a la } que la tanca (amb les
 * cadenes, també les de `, ben aparellades). Torna les expressions i el text que queda fora de tot.
 */
function llegeix(text: string): { expressions: string[]; fora: string } {
	const expressions: string[] = [];
	let fora = '';
	let i = 0;
	while (i < text.length) {
		const c = text[i];
		if (c === '`' || c === '$') {
			// Codi en línia o fórmula: fins al mateix signe (repetit igual) o, si no es tanca, és text
			let n = 1;
			while (text[i + n] === c) n++;
			const tanca = text.indexOf(c.repeat(n), i + n);
			const salt = text.indexOf('\n\n', i + n);
			if (tanca !== -1 && (salt === -1 || tanca < salt)) {
				i = tanca + n;
				fora += ' ';
				continue;
			}
		}
		if (c !== '{') {
			fora += c;
			i++;
			continue;
		}
		let fondaria = 0;
		let j = i;
		let cadena: string | null = null;
		for (; j < text.length; j++) {
			const d = text[j];
			if (cadena) {
				if (d === '\\') j++;
				else if (d === cadena) cadena = null;
				continue;
			}
			if (d === '"' || d === "'" || d === '`') cadena = d;
			else if (d === '{') fondaria++;
			else if (d === '}' && --fondaria === 0) break;
		}
		expressions.push(text.slice(i, j + 1));
		fora += ' ';
		i = j + 1;
	}
	return { expressions, fora };
}

/**
 * Si una expressió és només un valor literal: números, cadenes sense ${…}, llistes, objectes amb
 * claus, true, false i null. Res de noms de variables, crides ni operadors (llevat del signe menys).
 */
export function esLiteral(expressio: string): boolean {
	if (/\$\{/.test(expressio)) return false;
	const senseCadenes = expressio.replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g, '0');
	// Les claus dels objectes («nom:») i les paraules permeses, fora
	const senseClaus = senseCadenes.replace(/[A-Za-z_$][\w$]*\s*:/g, ':').replace(/\b(true|false|null)\b/g, '0');
	return /^[\s\d.,:[\]{}\-]*$/.test(senseClaus);
}

/** Les peces perilloses d'un text: línies d'import/export, HTML que executa coses i expressions que no són literals */
function pecesDeCodi(text: string): string[] {
	const mdx = senseBlocs(text);
	const { expressions, fora } = llegeix(mdx);
	const peces: string[] = [];
	for (const linia of mdx.split('\n')) {
		if (/^\s*(import|export)\b/.test(linia)) peces.push(linia.trim());
	}
	for (const m of fora.matchAll(/<\s*(script|iframe|object|embed|style)\b[^>]*>?/gi)) peces.push(m[0]);
	for (const m of fora.matchAll(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|\{[^}]*\}|\S+)/gi)) peces.push(m[0].trim());
	for (const m of fora.matchAll(/javascript\s*:/gi)) peces.push(m[0]);
	for (const e of expressions) if (!esLiteral(e)) peces.push(e);
	return peces;
}

/**
 * El codi que la proposta afegeix respecte del fitxer de main: les peces que hi són més vegades que
 * a l'original. Si la llista és buida, la proposta només toca text i dades.
 */
export function codiAfegit(original: string, proposta: string): string[] {
	const abans = new Map<string, number>();
	for (const p of pecesDeCodi(original)) abans.set(p, (abans.get(p) ?? 0) + 1);
	const noves: string[] = [];
	for (const p of pecesDeCodi(proposta)) {
		const n = abans.get(p) ?? 0;
		if (n > 0) abans.set(p, n - 1);
		else noves.push(p);
	}
	return noves;
}

/** El missatge per a qui proposa, amb el primer tros que no s'hi val (escurçat) */
export function missatgeCodi(noves: string[]): string {
	const tros = noves[0].replace(/\s+/g, ' ');
	const curt = tros.length > 60 ? `${tros.slice(0, 57)}…` : tros;
	return `Les propostes no poden afegir codi al capítol (import, export, <script>, on…=, o expressions {…} que no siguin dades). Hem trobat: «${curt}». Si cal un canvi així, escriu-nos.`;
}

/** L'avís per a qui publica (un editor, sense bloqueig): el primer tros de codi que afegeix, escurçat */
export function avisCodiEditor(noves: string[]): string {
	const tros = noves[0].replace(/\s+/g, ' ');
	const curt = tros.length > 60 ? `${tros.slice(0, 57)}…` : tros;
	return `Aquest canvi afegeix codi: «${curt}». S’executarà en compilar la web. Publica’l només si és teu i el vols.`;
}
