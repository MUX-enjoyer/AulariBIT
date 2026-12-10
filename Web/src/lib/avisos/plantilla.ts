// L'aspecte dels avisos en pop-up: un quadre crema gran, amb el text a l'esquerra i les imatges a
// la dreta, damunt d'un vel fosc. El mateix HTML serveix per a les dues maneres de mostrar-los:
//   - htmlAvis: el pop-up sol, per posar-lo damunt d'una pàgina (Base.astro, amb creu).
//   - respostaAvis: una pàgina sencera amb el pop-up, que respon el Worker (sense creu).
import { textAvis, finsMitjanit, type Avis, type ContingutAvis } from '../avisos';
import { ICONES } from '../icones';
import chakra700 from '@fontsource/chakra-petch/files/chakra-petch-latin-700-normal.woff2?url';
import plex400 from '@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2?url';
import plex600 from '@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff2?url';

/** Els estils del pop-up. Tot porta el prefix «avis-» perquè no toqui res de la pàgina. */
export const CSS_AVIS = `
	.avis-vel {
		--avis-indi: #2e2a6b;
		--avis-corall: #ff6c4a;
		/* Segueixen el mode de la pàgina (Base.astro); els valors de reserva són els del mode clar */
		--avis-crema: var(--fons, #fbf7f2);
		--avis-targeta: var(--fons-targeta, #f3ede4);
		--avis-text: var(--tinta, #2e2a6b);
		--avis-nit: var(--sobre-corall, #1e1b4b);
		--avis-tall: 1.5rem;
		position: fixed;
		inset: 0;
		z-index: 1000;
		display: grid;
		place-items: center;
		padding: 4vh 4vw;
		background: var(--vel, rgb(30 27 75 / 0.5)); /* --vel és de Base.astro; la pàgina d'avís no la carrega */
		color: var(--avis-text);
		font-family: 'IBM Plex Sans', system-ui, sans-serif;
	}
	.avis-vel[hidden] { display: none; }
	.avis-quadre {
		position: relative;
		box-sizing: border-box;
		width: min(78rem, 100%);
		height: min(56rem, 100%);
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
		gap: 2.5rem;
		padding: clamp(1.5rem, 4vw, 3.5rem);
		background: var(--avis-crema);
		clip-path: polygon(var(--avis-tall) 0, 100% 0, 100% calc(100% - var(--avis-tall)), calc(100% - var(--avis-tall)) 100%, 0 100%, 0 var(--avis-tall));
		box-shadow: inset 0 0.6rem 0 var(--avis-corall);
		overflow: auto;
		scrollbar-width: none;
	}
	.avis-quadre::-webkit-scrollbar { display: none; }
	.avis-tanca {
		position: absolute;
		top: 2rem;
		right: 1.5rem;
		display: grid;
		place-items: center;
		width: 3.5rem;
		height: 3.5rem;
		padding: 0;
		border: 0;
		background: none;
		color: var(--avis-text);
		cursor: pointer;
		z-index: 1;
	}
	/* La creu sola, del color del text i sense corall. Per sobre, al darrere hi surt un quadrat
	   del fons de targeta; amb el teclat, un contorn indi */
	.avis-tanca:hover { background: var(--avis-targeta); }
	.avis-tanca:focus-visible { outline: 3px solid var(--avis-text); outline-offset: 3px; }
	.avis-tanca svg { width: 1.6rem; height: 1.6rem; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; }
	.avis-text { display: flex; flex-direction: column; justify-content: center; gap: 1.25rem; min-width: 0; }
	.avis-logo { width: 3.5rem; height: 3.5rem; }
	/* El logo té una versió per al mode fosc (el confort també és fosc) */
	.avis-logo-fosc { display: none; }
	:root[data-mode='fosc'] .avis-logo-clar { display: none; }
	:root[data-mode='fosc'] .avis-logo-fosc { display: block; }
	/* Peça petita: invertida (fons de tinta, text del fons), mai corall */
	.avis-etiqueta {
		align-self: flex-start;
		padding: 0.35rem 0.8rem;
		background: var(--avis-text);
		color: var(--avis-crema);
		font-family: 'Chakra Petch', sans-serif;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}
	.avis-titol {
		margin: 0;
		font-family: 'Chakra Petch', sans-serif;
		font-weight: 700;
		font-size: clamp(2.6rem, 6.5vw, 5.5rem);
		line-height: 0.95;
		color: var(--avis-text);
	}
	/* El tros destacat del títol, en corall (decidit el 7-12: en lletra tan gran, es llegeix bé) */
	.avis-titol em { font-style: normal; color: var(--avis-corall); }
	.avis-text p { margin: 0; font-size: clamp(1.05rem, 1.5vw, 1.3rem); line-height: 1.5; }
	.avis-text p.avis-lema { font-family: 'Chakra Petch', sans-serif; font-weight: 700; font-size: clamp(1.2rem, 2vw, 1.6rem); }
	/* La nota, invertida: fons de tinta i text del color del fons. Destaca amb el pes, no amb el color */
	.avis-text p.avis-nota { padding: 1rem 1.25rem; background: var(--avis-text); color: var(--avis-crema); font-weight: 600; }
	.avis-nota strong { color: inherit; font-weight: 700; }
	/* Els botons, a sota de tot el quadre: el principal (el primer) a baix a la dreta, i l'enllaç
	   discret a la seva esquerra */
	.avis-accions { grid-column: 1 / -1; display: flex; flex-direction: row-reverse; justify-content: flex-start; flex-wrap: wrap-reverse; align-items: center; gap: 0.75rem 1.5rem; }
	.avis-accions a.avis-enllac { color: var(--avis-text); font-weight: 600; text-underline-offset: 0.2em; }
	.avis-accions a.avis-enllac:hover, .avis-accions a.avis-enllac:focus-visible { color: var(--avis-corall); }
	/* Els punts: peces amb una icona i un text curt, en graella. El quadret de la icona, sense corall:
	   del color del fons, amb el dibuix en tinta */
	.avis-punts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.75rem; margin: 0; padding: 0; list-style: none; }
	.avis-punts li {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.75rem 0.9rem;
		background: color-mix(in srgb, var(--avis-text) 7%, transparent);
		font-weight: 600;
		line-height: 1.3;
		clip-path: polygon(0.5rem 0, 100% 0, 100% calc(100% - 0.5rem), calc(100% - 0.5rem) 100%, 0 100%, 0 0.5rem);
	}
	.avis-punts span.avis-punt-icona {
		flex: none;
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		background: var(--avis-crema);
	}
	.avis-punts svg { width: 1.4rem; height: 1.4rem; fill: none; stroke: var(--avis-text); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
	@media (max-width: 30rem) {
		.avis-punts { grid-template-columns: minmax(0, 1fr); gap: 0.5rem; }
		.avis-punts li { padding: 0.5rem 0.75rem; }
		.avis-punts span.avis-punt-icona { width: 2.1rem; height: 2.1rem; }
	}
	.avis-accio {
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		padding: 0.85rem 1.4rem;
		border: 2px solid var(--avis-corall);
		background: var(--avis-corall);
		color: var(--avis-nit);
		font-family: 'Chakra Petch', sans-serif;
		font-weight: 700;
		font-size: 1.15rem;
		text-decoration: none;
		clip-path: polygon(0.6rem 0, 100% 0, 100% calc(100% - 0.6rem), calc(100% - 0.6rem) 100%, 0 100%, 0 0.6rem);
	}
	.avis-accio svg { width: 1.3rem; height: 1.3rem; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
	/* La fletxa del final (→ una altra pàgina, ↗ fora d'AulariBIT) avança en passar-hi per sobre, com a la web */
	.avis-accio .avis-fletxa { transition: transform 0.15s; }
	.avis-accio:is(:hover, :focus-visible) .avis-fletxa-endavant { transform: translateX(3px); }
	.avis-accio:is(:hover, :focus-visible) .avis-fletxa-fora { transform: translate(2px, -2px); }
	/* El segon botó, si n'hi ha, és secundari: fons de targeta. Per sobre, el seu fons s'enfosqueix una mica */
	.avis-accio + .avis-accio { background: var(--avis-targeta); border-color: var(--avis-targeta); color: var(--avis-text); }
	.avis-accio + .avis-accio:hover { background: color-mix(in srgb, var(--avis-text) 9%, var(--avis-targeta)); border-color: transparent; }
	/* El principal no canvia de color en passar-hi per sobre; amb el teclat, el contorn de focus */
	.avis-accio:focus-visible { outline: 2px solid var(--avis-corall); outline-offset: 3px; }
	/* La icona gran: un quadre tallat del color de les targetes amb el dibuix en tinta (sense corall) */
	.avis-icona {
		display: grid;
		place-items: center;
		align-self: center;
		width: 100%;
		aspect-ratio: 1;
		background: var(--avis-targeta);
		clip-path: polygon(var(--avis-tall) 0, 100% 0, 100% calc(100% - var(--avis-tall)), calc(100% - var(--avis-tall)) 100%, 0 100%, 0 var(--avis-tall));
	}
	.avis-icona svg { width: 62%; height: 62%; fill: none; stroke: var(--avis-text); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
	.avis-icona .avis-ombra { stroke: var(--tinta-suau, var(--avis-text)); }
	/* Amb l'isotip gran, el logo petit de dalt sobra */
	.avis-icona img { width: 62%; height: 62%; }
	.avis-amb-marca .avis-logo { display: none !important; }
	/* Com una foto de perfil d'Instagram: rodona, amb l'anella de tinta i la insígnia a sota a la dreta,
	   invertida (fons de tinta, dibuix del color del fons) */
	.avis-perfil { position: relative; }
	.avis-anella { position: relative; box-sizing: border-box; display: grid; place-items: center; width: 74%; height: auto; aspect-ratio: 1 / 1; align-self: center; justify-self: center; border: 3px solid var(--avis-text); border-radius: 50%; }
	.avis-anella img { width: 58%; height: 58%; }
	.avis-perfil { grid-template-rows: auto auto; align-content: center; gap: 0.75rem; }
	.avis-insignia { position: absolute; right: -2%; bottom: -2%; box-sizing: border-box; display: grid; place-items: center; width: 30%; aspect-ratio: 1; border: 3px solid var(--avis-targeta); border-radius: 50%; background: var(--avis-text); }
	.avis-insignia svg { width: 62%; height: 62%; fill: none; stroke: var(--avis-targeta); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
	/* La frase destacada: una peça com els punts (fons suau tallat, sense línia a l'esquerra), amb la
	   icona com la dels punts i una nota a sota */
	.avis-text .avis-frase { display: flex; align-items: center; gap: 1rem; margin-top: 0.5rem; padding: 0.9rem 1.1rem; background: color-mix(in srgb, var(--avis-text) 7%, transparent); clip-path: polygon(0.6rem 0, 100% 0, 100% calc(100% - 0.6rem), calc(100% - 0.6rem) 100%, 0 100%, 0 0.6rem); }
	.avis-frase-icona { flex: none; display: grid; place-items: center; width: 3.75rem; height: 3.75rem; background: var(--avis-crema); }
	.avis-frase svg { width: 2.2rem; height: 2.2rem; fill: none; stroke: var(--avis-text); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
	.avis-text .avis-frase p { margin: 0; }
	.avis-text .avis-frase p.avis-frase-text { font-family: 'Chakra Petch', sans-serif; font-weight: 700; font-size: clamp(1.2rem, 2vw, 1.6rem); color: var(--avis-text); }
	.avis-text .avis-frase p.avis-frase-nota { margin-top: 0.2rem; color: var(--tinta-suau, var(--avis-text)); line-height: 1.4; }
	/* El QR del perfil, tal com el dona Instagram, sobre una targeta crema */
	.avis-imatges { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 1.25rem; align-items: center; min-height: 0; }
	.avis-imatges img {
		display: block;
		width: 100%;
		height: auto;
		max-height: 100%;
		object-fit: contain;
		box-shadow: 0 0.75rem 2rem rgb(30 27 75 / 0.25);
	}
	.avis-imatges img:nth-child(odd) { transform: rotate(-2deg); }
	.avis-imatges img:nth-child(even) { transform: rotate(2deg); }
	/* Pantalles poc altes (portàtils): tot més compacte perquè hi càpiga sense desplaçar */
	@media (min-width: 52.01rem) and (max-height: 800px) {
		.avis-vel { padding: 2.5vh 3vw; }
		.avis-quadre { padding: 2rem 2.5rem; gap: 2rem; }
		.avis-text { gap: 0.8rem; }
		.avis-logo { width: 2.5rem; height: 2.5rem; }
		.avis-titol { font-size: clamp(2.4rem, 8.5vh, 4.5rem); }
		.avis-text p { font-size: clamp(0.95rem, 2.3vh, 1.15rem); line-height: 1.4; }
		.avis-text p.avis-lema { font-size: clamp(1.1rem, 2.8vh, 1.4rem); }
		.avis-text p.avis-nota { padding: 0.8rem 1rem; }
	}
	/* Pantalles estretes: el text a dalt, les imatges a sota, i el quadre es desplaça per dins */
	@media (max-width: 52rem) {
		.avis-vel { padding: 0.75rem; }
		.avis-quadre { height: 100%; grid-template-columns: 1fr; gap: 1.75rem; --avis-tall: 1rem; }
		.avis-imatges { max-width: 34rem; }
		.avis-tanca { top: 1.5rem; right: 0.9rem; }
	}
	@media (max-width: 20rem) {
		.avis-imatges { grid-auto-flow: row; }
	}
	/* Sense imatges: només el text, en un quadre més estret i tan alt com calgui */
	.avis-quadre.avis-sol { width: min(44rem, 100%); height: auto; max-height: 100%; grid-template-columns: minmax(0, 1fr); }
	.avis-sol .avis-text { padding-right: 2.5rem; }
	/* Amb icona: el text a l'esquerra i la icona a la dreta */
	.avis-quadre.avis-amb-icona { width: min(62rem, 100%); grid-template-columns: minmax(0, 1fr) 15rem; align-items: center; }
	.avis-amb-icona .avis-text { padding-right: 0; }
	.avis-amb-icona .avis-titol { font-size: clamp(2.2rem, 5vw, 3.75rem); }
	/* La icona comença per sota de la creu (que acaba a 5,5rem del capdamunt), perquè no es toquin */
	.avis-amb-icona .avis-icona { align-self: start; margin-top: 4.5rem; }
	@media (max-width: 40rem) {
		.avis-quadre.avis-amb-icona { grid-template-columns: minmax(0, 1fr); gap: 1.25rem; }
		.avis-amb-icona .avis-icona { order: -1; width: 7rem; margin-top: 0; justify-self: start; }
		.avis-amb-icona .avis-logo { display: none; }
	}
`;

/** La fletxa del final d'un botó (Docus/disseny-web.md, «Fletxes dels botons»): ↗ si surt d'AulariBIT, → si canvia de pàgina */
function fletxaAccio(href: string): string {
	const fora = /^https?:/.test(href);
	return `<svg class="avis-fletxa avis-fletxa-${fora ? 'fora' : 'endavant'}" viewBox="0 0 24 24" aria-hidden="true"><path d="${fora ? ICONES.fletxaFora : ICONES.fletxaDreta}"/></svg>`;
}

/** El pop-up. Amb «creu», hi posa el botó per tancar-lo (que fa anar Base.astro). */
export function htmlAvis(avis: ContingutAvis & { id: string; tancable?: boolean }, { creu = avis.tancable ?? true, amagat = false } = {}): string {
	const id = `avis-${avis.id}`;
	const sol = avis.imatges.length === 0;
	const classes = sol ? (avis.marca ? ' avis-sol avis-amb-icona avis-amb-marca' : avis.icona ? ' avis-sol avis-amb-icona' : ' avis-sol') : '';
	return `<div class="avis-vel" data-avis="${avis.id}"${amagat ? ' hidden' : ''}>
	<section class="avis-quadre${classes}" role="${creu ? 'dialog' : 'alertdialog'}" aria-modal="true" aria-labelledby="${id}-titol">
		${creu ? `<button type="button" class="avis-tanca" data-tanca-avis aria-label="Tanca l'avís" title="Tanca"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>` : ''}
		<div class="avis-text">
			<img class="avis-logo avis-logo-clar" src="/marca/aularibit-isotip-clar.svg" alt="AulariBIT" width="56" height="56"><img class="avis-logo avis-logo-fosc" src="/marca/aularibit-isotip-fosc.svg" alt="" width="56" height="56">
			${avis.etiqueta ? `<span class="avis-etiqueta">${textAvis(avis.etiqueta)}</span>` : ''}
			<h1 class="avis-titol" id="${id}-titol">${textAvis(avis.titol)}${avis.destacat ? `<br><em>${textAvis(avis.destacat)}</em>` : ''}</h1>
			${avis.paragrafs.map((p) => `<p>${textAvis(p)}</p>`).join('\n\t\t\t')}
			${avis.frase ? `<div class="avis-frase"><span class="avis-frase-icona" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${avis.frase.icona}"/></svg></span><div><p class="avis-frase-text">${textAvis(avis.frase.text)}</p>${avis.frase.nota ? `<p class="avis-frase-nota">${textAvis(avis.frase.nota)}</p>` : ''}</div></div>` : ''}
			${avis.lema ? `<p class="avis-lema">${textAvis(avis.lema)}</p>` : ''}
			${avis.nota ? `<p class="avis-nota">${textAvis(avis.nota)}</p>` : ''}
			${
				avis.punts?.length
					? `<ul class="avis-punts">${avis.punts
							.map(
								(p) =>
									`<li><span class="avis-punt-icona" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${p.icona}"/></svg></span>${textAvis(p.text)}</li>`,
							)
							.join('')}</ul>`
					: ''
			}
		</div>
		${
			avis.marca === 'perfil'
				? `<div class="avis-icona avis-perfil" aria-hidden="true"><span class="avis-anella"><img class="avis-logo-clar" src="/marca/aularibit-isotip-clar.svg" alt="" width="56" height="56"><img class="avis-logo-fosc" src="/marca/aularibit-isotip-fosc.svg" alt="" width="56" height="56"><span class="avis-insignia"><svg viewBox="0 0 24 24"><path d="M8 3.5h8A4.5 4.5 0 0 1 20.5 8v8a4.5 4.5 0 0 1-4.5 4.5H8A4.5 4.5 0 0 1 3.5 16V8A4.5 4.5 0 0 1 8 3.5zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM17.2 6.8v.01"/></svg></span></span></div>`
				: avis.marca
					? `<div class="avis-icona" aria-hidden="true"><img class="avis-logo-clar" src="/marca/aularibit-isotip-clar.svg" alt="" width="56" height="56"><img class="avis-logo-fosc" src="/marca/aularibit-isotip-fosc.svg" alt="" width="56" height="56"></div>`
					: ''
		}
		${
			avis.icona && !avis.marca
				? `<div class="avis-icona" aria-hidden="true"><svg viewBox="0 0 24 24">${avis.icona.ombra ? `<path class="avis-ombra" d="${avis.icona.ombra}"/>` : ''}<path d="${avis.icona.cami}"/></svg></div>`
				: ''
		}
		${
			avis.imatges.length > 0
				? `<div class="avis-imatges">${avis.imatges
						.map((im) => `<img src="${im.src}" alt="${textAvis(im.alt)}" width="${im.amplada}" height="${im.alcada}">`)
						.join('')}</div>`
				: ''
		}
		${
			avis.accions?.length
				? `<div class="avis-accions">${avis.accions
						.map(
							(a) =>
								`<a class="${a.enllac ? 'avis-enllac' : 'avis-accio'}" href="${textAvis(a.href)}">${a.icona ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${a.icona}"/></svg>` : ''}${textAvis(a.text)}${a.enllac ? '' : fletxaAccio(a.href)}</a>`,
						)
						.join('')}</div>`
				: ''
		}
	</section>
</div>`;
}

/** Una pàgina sencera amb l'avís, per al Worker: no depèn de res més de la web */
export function paginaAvis(avis: ContingutAvis & { id: string }, { creu = false } = {}): string {
	return `<!doctype html>
<html lang="ca">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${textAvis(avis.titol.replace(/\*/g, ''))}${avis.destacat ? ` ${textAvis(avis.destacat)}` : ''}</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
	@font-face { font-family: 'Chakra Petch'; font-weight: 700; font-display: swap; src: url('${chakra700}') format('woff2'); }
	@font-face { font-family: 'IBM Plex Sans'; font-weight: 400; font-display: swap; src: url('${plex400}') format('woff2'); }
	@font-face { font-family: 'IBM Plex Sans'; font-weight: 600; font-display: swap; src: url('${plex600}') format('woff2'); }
	html, body { height: 100%; margin: 0; }
	/* Els colors del mode fosc de la web (Base.astro): aquesta pàgina no en carrega els estils */
	body { --fons: #1e1b4b; --fons-targeta: #28245e; --vora: #45407e; --tinta: #f6f1ff; --sobre-corall: #1e1b4b; background: var(--fons); overflow: hidden; }
	/* Al fons, la web «apagada»: una silueta borrosa de la capçalera i les targetes */
	.fons { position: fixed; inset: 0; padding: 1.25rem 4vw; filter: blur(6px); opacity: 0.35; pointer-events: none; }
	.fons .barra { height: 3rem; border-bottom: 1px solid var(--vora); display: flex; gap: 0.75rem; align-items: center; }
	.fons .barra span { height: 2.4rem; border-radius: 1.2rem; border: 1.5px solid var(--vora); }
	.fons .graella { margin-top: 3rem; display: grid; grid-template-columns: repeat(auto-fill, minmax(20rem, 1fr)); gap: 1.5rem; }
	.fons .graella span { height: 22rem; background: var(--fons-targeta); }
	${CSS_AVIS}
	.avis-logo-clar { display: none; }
	.avis-logo-fosc { display: block; }
	/* Aquí el vel no enfosqueix res (el fons ja és la nit): el quadre se separa amb un fons un graó més clar */
	.avis-vel { --avis-crema: #28245e; --avis-targeta: #322e70; --vel: rgb(13 11 36 / 0.75); }
</style>
</head>
<body>
	<div class="fons" aria-hidden="true">
		<div class="barra"><span style="width:2.4rem"></span><span style="width:9rem"></span><span style="width:8rem"></span><span style="width:8rem;margin-left:auto"></span><span style="width:8rem"></span></div>
		<div class="graella"><span></span><span></span><span></span></div>
	</div>
	${htmlAvis(avis, { creu })}
</body>
</html>`;
}

/** La resposta del Worker mentre l'avís tapa la web: 503 (temporal) perquè no s'indexi */
export function respostaAvis(avis: Avis, ara: Date = new Date()): Response {
	return new Response(paginaAvis(avis), {
		status: 503,
		headers: {
			'content-type': 'text/html; charset=utf-8',
			'cache-control': 'no-store',
			'retry-after': String(finsMitjanit(ara)),
			'x-robots-tag': 'noindex',
		},
	});
}
