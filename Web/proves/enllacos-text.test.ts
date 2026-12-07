// Proves dels enllaços als missatges del Fòrum: les adreces es poden clicar i la resta del text
// surt escapat, sense HTML de l'usuari ni cap altre esquema que http/https.
import { describe, expect, it } from 'vitest';
import { textAmbEnllacos } from '../src/lib/enllacos-text';

const enllac = (href: string, text = href) =>
	`<a href="${href}" target="_blank" rel="noopener noreferrer nofollow ugc">${text}</a>`;

describe('textAmbEnllacos', () => {
	it('deixa el text sense adreces tal com és, escapat', () => {
		expect(textAmbEnllacos('Hola, com va?')).toBe('Hola, com va?');
		expect(textAmbEnllacos('<b>html</b>')).toBe('&lt;b&gt;html&lt;/b&gt;');
		expect(textAmbEnllacos(`a & b "c" 'd'`)).toBe('a &amp; b &quot;c&quot; &#39;d&#39;');
		expect(textAmbEnllacos('<script>alert(1)</script>')).toBe('&lt;script&gt;alert(1)&lt;/script&gt;');
	});

	it('fa enllaços les adreces http i https', () => {
		expect(textAmbEnllacos('Mira https://aularibit.cat/par ara')).toBe(`Mira ${enllac('https://aularibit.cat/par')} ara`);
		expect(textAmbEnllacos('http://exemple.cat')).toBe(enllac('http://exemple.cat'));
		expect(textAmbEnllacos('HTTPS://EXEMPLE.CAT/X')).toBe(enllac('HTTPS://EXEMPLE.CAT/X'));
	});

	it('deixa fora la puntuació del final', () => {
		expect(textAmbEnllacos('Mira https://exemple.cat.')).toBe(`Mira ${enllac('https://exemple.cat')}.`);
		expect(textAmbEnllacos('https://exemple.cat/a, i prou')).toBe(`${enllac('https://exemple.cat/a')}, i prou`);
		expect(textAmbEnllacos('(és a https://exemple.cat/a)')).toBe(`(és a ${enllac('https://exemple.cat/a')})`);
		expect(textAmbEnllacos('https://exemple.cat/a).')).toBe(`${enllac('https://exemple.cat/a')}).`);
		expect(textAmbEnllacos('«https://exemple.cat/a»')).toBe(`«${enllac('https://exemple.cat/a')}»`);
		// Un parèntesi de dins de l'adreça sí que hi és
		expect(textAmbEnllacos('https://ca.wikipedia.org/wiki/Fil_(informàtica).')).toBe(
			`${enllac('https://ca.wikipedia.org/wiki/Fil_(informàtica)')}.`,
		);
	});

	it('escapa el que hi ha dins de l’adreça', () => {
		expect(textAmbEnllacos('https://exemple.cat/?a=1&b=2')).toBe(enllac('https://exemple.cat/?a=1&amp;b=2'));
		// Les cometes i els angles acaben l'adreça: no poden sortir de l'atribut
		expect(textAmbEnllacos('https://exemple.cat/"onmouseover="alert(1)')).toBe(
			`${enllac('https://exemple.cat/')}&quot;onmouseover=&quot;alert(1)`,
		);
		expect(textAmbEnllacos('https://exemple.cat/<b>x</b>')).toBe(`${enllac('https://exemple.cat/')}&lt;b&gt;x&lt;/b&gt;`);
		expect(textAmbEnllacos("https://exemple.cat/'x")).toBe(`${enllac('https://exemple.cat/')}&#39;x`);
	});

	it('no fa enllaços d’altres esquemes ni d’adreces buides', () => {
		expect(textAmbEnllacos('javascript:alert(1)')).toBe('javascript:alert(1)');
		expect(textAmbEnllacos('javascript:https://exemple.cat')).toBe(`javascript:${enllac('https://exemple.cat')}`);
		expect(textAmbEnllacos('data:text/html,<b>x</b>')).toBe('data:text/html,&lt;b&gt;x&lt;/b&gt;');
		expect(textAmbEnllacos('ftp://exemple.cat')).toBe('ftp://exemple.cat');
		expect(textAmbEnllacos('https://')).toBe('https://');
		expect(textAmbEnllacos('https://.')).toBe('https://.');
	});

	it('manté els salts de línia i diverses adreces', () => {
		expect(textAmbEnllacos('Una:\nhttps://a.cat\n\ni https://b.cat/x\n')).toBe(
			`Una:\n${enllac('https://a.cat')}\n\ni ${enllac('https://b.cat/x')}\n`,
		);
	});
});
