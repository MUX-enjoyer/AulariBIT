// Proves del correu d'accés: hi ha d'haver l'enllaç i el codi, i res s'ha de poder injectar.
import { describe, expect, it, vi } from 'vitest';
import { enviaCorreuAcces, html, text } from '../src/lib/correu';

const dades = { correu: 'anna@exemple.cat', enllac: 'https://aularibit.cat/entra/enllac?t=abc&torna=/par', codi: '482913' };

describe("correu d'accés", () => {
	it('porta l’enllaç i el codi, en HTML i en text', () => {
		expect(html(dades)).toContain('482913');
		expect(html(dades)).toContain('https://aularibit.cat/entra/enllac?t=abc&amp;torna=/par');
		expect(text(dades)).toContain(dades.enllac);
		expect(text(dades)).toContain('482913');
		expect(text(dades)).toContain('independent de la FIB i la UPC');
	});
	it('escapa l’enllaç perquè no es pugui injectar HTML', () => {
		const h = html({ ...dades, enllac: 'https://aularibit.cat/"><script>x</script>' });
		expect(h).not.toContain('<script>x');
	});
	it('sense clau no envia res: ho escriu a la consola', async () => {
		const consola = vi.spyOn(console, 'log').mockImplementation(() => {});
		const fetch = vi.spyOn(globalThis, 'fetch');
		expect(await enviaCorreuAcces(dades, undefined)).toBe(true);
		expect(fetch).not.toHaveBeenCalled();
		expect(consola.mock.calls.flat().join(' ')).toContain('482913');
		consola.mockRestore();
		fetch.mockRestore();
	});
	it('amb clau, crida l’API de Brevo amb la capçalera api-key', async () => {
		const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 201 }));
		expect(await enviaCorreuAcces(dades, 'clau-de-prova')).toBe(true);
		const [url, opcions] = fetch.mock.calls[0];
		expect(url).toBe('https://api.brevo.com/v3/smtp/email');
		expect((opcions!.headers as Record<string, string>)['api-key']).toBe('clau-de-prova');
		const cos = JSON.parse(opcions!.body as string);
		expect(cos.sender).toEqual({ name: 'AulariBIT', email: 'acces@aularibit.cat' });
		expect(cos.to).toEqual([{ email: 'anna@exemple.cat' }]);
		expect(cos.subject).toContain('482913');
		fetch.mockRestore();
	});
	it('si Brevo falla, diu que no s’ha enviat', async () => {
		const error = vi.spyOn(console, 'error').mockImplementation(() => {});
		const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('quota', { status: 429 }));
		expect(await enviaCorreuAcces(dades, 'clau')).toBe(false);
		fetch.mockRestore();
		error.mockRestore();
	});
});

describe('camí de tornada', async () => {
	// servidor.ts importa cloudflare:workers; la funció és pura, així que la provem a part
	const { camiDeTornada } = await import('../src/lib/tornada');
	it('accepta camins interns', () => {
		expect(camiDeTornada('/par/mesurar-el-paral-lelisme/escalabilitat')).toBe('/par/mesurar-el-paral-lelisme/escalabilitat');
		expect(camiDeTornada('/RogeR_Bitlloch')).toBe('/RogeR_Bitlloch');
		// Amb una consulta senzilla, perquè el formulari torni omplert
		expect(camiDeTornada('/escriu-nos?tipus=error&capitol=par/a/b')).toBe('/escriu-nos?tipus=error&capitol=par/a/b');
	});
	it('rebutja tot el que podria sortir de la web', () => {
		for (const dolent of ['//evil.com', '/\\evil.com', '/\t/evil.com', '/\n/evil.com', 'https://evil.com', 'evil.com', '/%2F%2Fevil.com', '/?x=1\n', '/escriu-nos?<script>', '/entra', '/login', '/login/enllac', '/api/surt', null, 42]) {
			// El que no serveix se'n va al compte, que és el destí per defecte en entrar
			expect(camiDeTornada(dolent), String(dolent)).toBe('/compte');
		}
	});
});

describe('correu de benvinguda', async () => {
	const { enviaCorreuBenvinguda, htmlBenvinguda, textBenvinguda } = await import('../src/lib/correu');
	const benvinguda = { correu: 'bru@exemple.cat', origen: 'https://aularibit.cat' };

	it('porta els enllaços al compte i a col·laborar', () => {
		expect(htmlBenvinguda(benvinguda)).toContain('https://aularibit.cat/compte');
		expect(htmlBenvinguda(benvinguda)).toContain('https://aularibit.cat/forum');
		expect(textBenvinguda(benvinguda)).toContain('https://aularibit.cat/compte');
		expect(textBenvinguda(benvinguda)).toContain('https://aularibit.cat/forum');
		expect(textBenvinguda(benvinguda)).toContain('independent de la FIB i la UPC');
	});
	it('escapa l’origen perquè no es pugui injectar HTML', () => {
		const h = htmlBenvinguda({ ...benvinguda, origen: 'https://x.cat/"><script>x</script>' });
		expect(h).not.toContain('<script>x');
	});
	it('sense clau no envia res: ho escriu a la consola', async () => {
		const consola = vi.spyOn(console, 'log').mockImplementation(() => {});
		const fetch = vi.spyOn(globalThis, 'fetch');
		expect(await enviaCorreuBenvinguda(benvinguda, undefined)).toBe(true);
		expect(fetch).not.toHaveBeenCalled();
		expect(consola.mock.calls.flat().join(' ')).toContain('bru@exemple.cat');
		consola.mockRestore();
		fetch.mockRestore();
	});
	it('amb clau, crida l’API de Brevo amb la capçalera api-key i l’etiqueta', async () => {
		const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 201 }));
		expect(await enviaCorreuBenvinguda(benvinguda, 'clau-de-prova')).toBe(true);
		const [url, opcions] = fetch.mock.calls[0];
		expect(url).toBe('https://api.brevo.com/v3/smtp/email');
		expect((opcions!.headers as Record<string, string>)['api-key']).toBe('clau-de-prova');
		const cos = JSON.parse(opcions!.body as string);
		expect(cos.sender).toEqual({ name: 'AulariBIT', email: 'acces@aularibit.cat' });
		expect(cos.to).toEqual([{ email: 'bru@exemple.cat' }]);
		expect(cos.tags).toEqual(['benvinguda']);
		fetch.mockRestore();
	});
	it('si Brevo falla, diu que no s’ha enviat', async () => {
		const error = vi.spyOn(console, 'error').mockImplementation(() => {});
		const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('quota', { status: 429 }));
		expect(await enviaCorreuBenvinguda(benvinguda, 'clau')).toBe(false);
		fetch.mockRestore();
		error.mockRestore();
	});
});

describe('avís de la safata', async () => {
	const { enviaCorreuSafata, htmlSafata, textSafata } = await import('../src/lib/correu');
	const avis = {
		mena: 'contribucio' as const,
		de: 'carla@exemple.cat',
		assumpte: 'Tinc els apunts de PAR passats a net',
		detall: 'Material per compartir · par',
		origen: 'https://aularibit.cat',
	};

	it('porta qui ho envia, l’assumpte, el context i l’enllaç (contribucions al Fòrum, propostes al taulell)', () => {
		const h = htmlSafata(avis);
		expect(h).toContain('carla@exemple.cat');
		expect(h).toContain('Tinc els apunts de PAR passats a net');
		expect(h).toContain('Material per compartir');
		expect(h).toContain('https://aularibit.cat/forum?e=pendent#comunitat');
		expect(textSafata(avis)).toContain('contribució');
		expect(textSafata({ ...avis, mena: 'proposta' as const })).toContain('proposta');
		expect(textSafata(avis)).toContain('https://aularibit.cat/forum?e=pendent#comunitat');
		expect(textSafata({ ...avis, mena: 'proposta' as const })).toContain('https://aularibit.cat/admin');
	});
	it('escapa l’assumpte perquè no es pugui injectar HTML', () => {
		expect(htmlSafata({ ...avis, assumpte: '<script>x</script>' })).not.toContain('<script>x');
	});
	it('sense editors no envia res i ho diu', async () => {
		const fetch = vi.spyOn(globalThis, 'fetch');
		expect(await enviaCorreuSafata(avis, 'clau', '')).toBe(false);
		expect(await enviaCorreuSafata(avis, 'clau', undefined)).toBe(false);
		expect(await enviaCorreuSafata(avis, 'clau', ' , ')).toBe(false);
		expect(fetch).not.toHaveBeenCalled();
		fetch.mockRestore();
	});
	it('sense clau no envia res: ho escriu a la consola', async () => {
		const consola = vi.spyOn(console, 'log').mockImplementation(() => {});
		const fetch = vi.spyOn(globalThis, 'fetch');
		expect(await enviaCorreuSafata(avis, undefined, 'roger@exemple.cat')).toBe(true);
		expect(fetch).not.toHaveBeenCalled();
		expect(consola.mock.calls.flat().join(' ')).toContain('roger@exemple.cat');
		consola.mockRestore();
		fetch.mockRestore();
	});
	it('amb clau, va al primer correu de la llista d’editors', async () => {
		const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 201 }));
		expect(await enviaCorreuSafata(avis, 'clau-de-prova', ' roger@exemple.cat , altre@exemple.cat ')).toBe(true);
		const [, opcions] = fetch.mock.calls[0];
		expect((opcions!.headers as Record<string, string>)['api-key']).toBe('clau-de-prova');
		const cos = JSON.parse(opcions!.body as string);
		expect(cos.to).toEqual([{ email: 'roger@exemple.cat' }]);
		expect(cos.subject).toContain('carla@exemple.cat');
		expect(cos.tags).toEqual(['safata']);
		fetch.mockRestore();
	});
	it('si Brevo falla, diu que no s’ha enviat', async () => {
		const error = vi.spyOn(console, 'error').mockImplementation(() => {});
		const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('quota', { status: 429 }));
		expect(await enviaCorreuSafata(avis, 'clau', 'roger@exemple.cat')).toBe(false);
		fetch.mockRestore();
		error.mockRestore();
	});
});
