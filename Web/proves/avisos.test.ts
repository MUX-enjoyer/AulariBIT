// Proves dels avisos en pop-up: quin dia és a Barcelona, quin avís tapa la web i què se'n salva.
import { describe, expect, it } from 'vitest';
import { avisDeVisita, avisQueTapa, avisosDelDia, diaABarcelona, finsMitjanit, quedaTapada, textAvis, type Avis } from '../src/lib/avisos';

const base = { paragrafs: ['Text'], imatges: [] };
const vaga: Avis = { ...base, id: 'vaga', dies: ['2026-11-11'], tancable: false, titol: 'Vaga' };
const nota: Avis = { ...base, id: 'nota', dies: ['2026-11-11', '2026-11-12'], tancable: true, titol: 'Nota' };

describe('avisos', () => {
	it('compta el dia en hora de Barcelona, no en UTC', () => {
		// 10 de novembre a les 23:30 UTC = 11 de novembre a les 00:30 a Barcelona
		expect(diaABarcelona(new Date('2026-11-10T23:30:00Z'))).toBe('2026-11-11');
		expect(avisQueTapa([vaga], new Date('2026-11-10T22:59:00Z'))).toBeNull();
		expect(avisQueTapa([vaga], new Date('2026-11-10T23:00:00Z'))?.id).toBe('vaga');
		expect(avisQueTapa([vaga], new Date('2026-11-11T22:59:00Z'))?.id).toBe('vaga');
		expect(avisQueTapa([vaga], new Date('2026-11-11T23:00:00Z'))).toBeNull();
		// A l'estiu, Barcelona és UTC+2
		expect(diaABarcelona(new Date('2026-07-01T22:30:00Z'))).toBe('2026-07-02');
	});

	it('només tapa la web un avís sense creu; els que tenen creu, no', () => {
		const dia = new Date('2026-11-11T12:00:00Z');
		expect(avisosDelDia([vaga, nota], dia).map((a) => a.id)).toEqual(['vaga', 'nota']);
		expect(avisQueTapa([nota, vaga], dia)?.id).toBe('vaga');
		expect(avisQueTapa([nota], dia)).toBeNull();
		// Forçat, surt qualsevol dia
		expect(avisQueTapa([vaga], new Date('2026-01-01T12:00:00Z'), 'vaga')?.id).toBe('vaga');
		expect(avisQueTapa([vaga], new Date('2026-01-01T12:00:00Z'), 'cap')).toBeNull();
	});

	it('tapa les pàgines i l’API, però no el que fa servir la pàgina de l’avís', () => {
		for (const cami of ['/', '/par', '/pro2/arbres/arbres-binaris', '/compte', '/login', '/api/jo', '/editor', '/admin', '/sw.js']) {
			expect(quedaTapada(cami), cami).toBe(true);
		}
		for (const cami of ['/_astro/cartell.abc.png', '/marca/aularibit-isotip-clar.svg', '/favicon.svg', '/robots.txt']) {
			expect(quedaTapada(cami), cami).toBe(false);
		}
	});

	it('Retry-After fins a la mitjanit de Barcelona', () => {
		// 17:00 a Barcelona (16:00 UTC a l'hivern): falten 7 hores
		expect(finsMitjanit(new Date('2026-11-11T16:00:00Z'))).toBe(7 * 3600);
	});

	it('escapa el text i només admet **negreta**', () => {
		expect(textAvis('A les **17:30** <script>')).toBe('A les <strong>17:30</strong> &lt;script&gt;');
	});

	it('els avisos per visites: a partir de la seva visita, un sol cop i, si cal, només sense compte', () => {
		const base = { titol: 'x', paragrafs: [], imatges: [] };
		const compte = {
			...base,
			id: 'compte',
			desDeLaVisita: 2,
			nomesSenseCompte: true,
		};
		const forum = { ...base, id: 'forum', desDeLaVisita: 5 };
		const tots = [compte, forum];
		expect(avisDeVisita(tots, 1, new Set(), false)).toBeNull();
		expect(avisDeVisita(tots, 2, new Set(), false)?.id).toBe('compte');
		expect(avisDeVisita(tots, 2, new Set(), true)).toBeNull();
		expect(avisDeVisita(tots, 4, new Set(['compte']), false)).toBeNull();
		expect(avisDeVisita(tots, 5, new Set(['compte']), false)?.id).toBe('forum');
		expect(avisDeVisita(tots, 7, new Set(), true)?.id).toBe('forum');
		expect(avisDeVisita(tots, 9, new Set(['compte', 'forum']), false)).toBeNull();
	});
});
