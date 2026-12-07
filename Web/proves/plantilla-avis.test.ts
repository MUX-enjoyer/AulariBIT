// Proves de la plantilla dels avisos: la creu només hi és si es demana, i la resposta del Worker.
import { describe, expect, it } from 'vitest';
import { AVISOS } from '../src/lib/avisos/llista';
import { htmlAvis, paginaAvis, respostaAvis } from '../src/lib/avisos/plantilla';

describe('plantilla dels avisos', () => {
	const vaga = AVISOS.find((a) => a.id === 'vaga-11n-2026')!;

	it('la vaga de l’11N no es pot tancar', () => {
		expect(vaga.tancable).toBe(false);
		expect(vaga.dies).toEqual(['2026-11-11']);
		expect(htmlAvis(vaga)).not.toContain('data-tanca-avis');
		expect(paginaAvis(vaga)).not.toContain('data-tanca-avis');
		expect(paginaAvis(vaga)).not.toContain('<script');
	});

	it('del 6 al 10 de novembre, l’avís previ es pot tancar però torna a cada visita; l’11, no es pot tancar', () => {
		const previ = AVISOS.find((a) => a.id === 'vaga-11n-2026-previ')!;
		expect(previ.tancable).toBe(true);
		expect(previ.cadaVisita).toBe(true);
		expect(previ.dies).toEqual(['2026-11-06', '2026-11-07', '2026-11-08', '2026-11-09', '2026-11-10']);
		expect(previ.dies).not.toContain('2026-11-11');
	});

	it('amb creu, hi ha el botó de tancar', () => {
		expect(htmlAvis(vaga, { creu: true })).toContain('data-tanca-avis');
	});

	it('el Worker respon 503, sense memòria cau, amb el cartell', async () => {
		const r = respostaAvis(vaga, new Date('2026-11-11T16:00:00Z'));
		expect(r.status).toBe(503);
		expect(r.headers.get('cache-control')).toBe('no-store');
		expect(r.headers.get('retry-after')).toBe(String(7 * 3600));
		const html = await r.text();
		expect(html).toContain('farà vaga');
		expect(html).toContain('cartell-vaga-general');
	});
});
