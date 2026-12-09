// Proves de quan surt el captcha del login (src/lib/captcha.ts). No es crida mai a Cloudflare:
// la verificació es prova amb un fetch fals.
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { getPlatformProxy } from 'wrangler';
import { T0, reinicia } from './bd';
import { MINUT } from '../src/lib/acces';
import {
	apuntaIntentLogin,
	calCaptcha,
	calCaptchaAra,
	CAPTCHA_GLOBAL,
	CAPTCHA_PER_IP,
	FINESTRA_CAPTCHA_GLOBAL,
	FINESTRA_CAPTCHA_IP,
	URL_VERIFICACIO,
	verificaTurnstile,
} from '../src/lib/captcha';

let proxy: Awaited<ReturnType<typeof getPlatformProxy<{ DB: D1Database }>>>;
let db: D1Database;

beforeAll(async () => {
	proxy = await getPlatformProxy<{ DB: D1Database }>({ persist: false });
	db = proxy.env.DB;
});
afterAll(() => proxy?.dispose());
beforeEach(() => reinicia(db));

describe('calCaptcha (llindars)', () => {
	it('amb pocs intents no surt', () => {
		expect(calCaptcha(0, 0)).toBe(false);
		expect(calCaptcha(CAPTCHA_PER_IP - 1, CAPTCHA_GLOBAL - 1)).toBe(false);
	});
	it('surt si una IP passa el seu llindar o si tothom junt passa el global', () => {
		expect(calCaptcha(CAPTCHA_PER_IP, 0)).toBe(true);
		expect(calCaptcha(0, CAPTCHA_GLOBAL)).toBe(true);
	});
});

describe('calCaptchaAra (amb la base de dades)', () => {
	it('una IP que insisteix en veu el captcha; una altra, no', async () => {
		for (let i = 0; i < CAPTCHA_PER_IP - 1; i++) await apuntaIntentLogin(db, ['ip-a', 'ahir-a'], T0 + i * 1000);
		expect(await calCaptchaAra(db, ['ip-a', 'ahir-a'], T0 + MINUT)).toBe(false);
		await apuntaIntentLogin(db, ['ip-a', 'ahir-a'], T0 + 5000);
		expect(await calCaptchaAra(db, ['ip-a', 'ahir-a'], T0 + MINUT)).toBe(true);
		expect(await calCaptchaAra(db, ['ip-b', 'ahir-b'], T0 + MINUT)).toBe(false);
	});

	it('els intents vells ja no compten', async () => {
		for (let i = 0; i < CAPTCHA_PER_IP; i++) await apuntaIntentLogin(db, ['ip-a', 'ahir-a'], T0);
		expect(await calCaptchaAra(db, ['ip-a', 'ahir-a'], T0 + FINESTRA_CAPTCHA_IP - 1)).toBe(true);
		expect(await calCaptchaAra(db, ['ip-a', 'ahir-a'], T0 + FINESTRA_CAPTCHA_IP + 1)).toBe(false);
	});

	it('molts intents d’IP diferents en pocs minuts activen el captcha per a tothom', async () => {
		for (let i = 0; i < CAPTCHA_GLOBAL; i++) await apuntaIntentLogin(db, [`ip-${i}`], T0 + i * 1000);
		expect(await calCaptchaAra(db, ['una-altra'], T0 + MINUT)).toBe(true);
		expect(await calCaptchaAra(db, ['una-altra'], T0 + FINESTRA_CAPTCHA_GLOBAL + MINUT)).toBe(false);
	});

	it('sense intents, res', async () => {
		expect(await calCaptchaAra(db, ['x'], T0)).toBe(false);
	});
});

describe('verificaTurnstile (amb un fetch fals)', () => {
	const fals = (resposta: unknown, ok = true) =>
		(async (url: string | URL | Request, init?: RequestInit) => {
			expect(String(url)).toBe(URL_VERIFICACIO);
			expect(String(init?.body)).toContain('secret=s');
			return { ok, json: async () => resposta } as Response;
		}) as typeof fetch;

	it('accepta el success:true i res més', async () => {
		expect(await verificaTurnstile('s', 'bona', '1.2.3.4', fals({ success: true }))).toBe(true);
		expect(await verificaTurnstile('s', 'dolenta', undefined, fals({ success: false }))).toBe(false);
		expect(await verificaTurnstile('s', 'x', undefined, fals({ success: true }, false))).toBe(false);
	});
	it('sense resposta del widget no crida Cloudflare', async () => {
		const peticio = (async () => {
			throw new Error('no s’hauria de cridar');
		}) as typeof fetch;
		expect(await verificaTurnstile('s', '', undefined, peticio)).toBe(false);
		expect(await verificaTurnstile('s', null, undefined, peticio)).toBe(false);
	});
	it('si Cloudflare no respon, no passa', async () => {
		expect(await verificaTurnstile('s', 'x', undefined, (async () => { throw new Error('xarxa'); }) as typeof fetch)).toBe(false);
	});
});
