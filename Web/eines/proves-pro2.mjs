// Compila i executa tots els programes de C++ dels capítols de PRO2 (proves/pro2/):
//   npm run proves:pro2            totes les proves
//   npm run proves:pro2 -- piles   només les que tenen «piles» al nom
//   npm run proves:pro2 -- --asan  amb AddressSanitizer: detecta fuites de memòria i accessos
//                                  fora de lloc (no funciona amb tots els compiladors de Windows)
//
// Cada prova és un fitxer «nom.cc» o una carpeta «nom/» amb diversos .cc i .hh (un programa amb classes).
// Si hi ha «nom.in», es passa per l'entrada; si hi ha «nom.out», la sortida ha de ser exactament aquesta
// (sense comptar els espais del final de cada línia). Dins d'una carpeta, l'entrada i la sortida es diuen
// «entrada.txt» i «sortida.txt».
// Es compila amb -std=c++17 -Wall -Wextra -Werror: un avís també és un error.
// La carpeta proves/pro2/comu/ té les classes que fan servir moltes proves (BinTree, Tree…).
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, statSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const ARREL = 'proves/pro2';
const COMU = join(ARREL, 'comu');

function compilador() {
	const candidats = [process.env.CXX, 'g++', '/c/msys64/ucrt64/bin/g++', 'C:\\msys64\\ucrt64\\bin\\g++.exe'].filter(Boolean);
	for (const c of candidats) {
		try {
			execFileSync(c, ['--version'], { stdio: 'ignore' });
			return c;
		} catch {
			/* el següent */
		}
	}
	console.error('No trobo cap g++. Instal·la’l (apt-get install g++) o posa’n el camí a la variable CXX.');
	process.exit(1);
}

const neteja = (s) =>
	s
		.replace(/\r\n/g, '\n')
		.split('\n')
		.map((l) => l.trimEnd())
		.join('\n')
		.trimEnd();

const args = process.argv.slice(2);
const asan = args.includes('--asan');
const filtre = args.find((a) => !a.startsWith('--'));
const cxx = compilador();
const temporal = mkdtempSync(join(tmpdir(), 'pro2-'));

const proves = readdirSync(ARREL)
	.filter((nom) => nom !== 'comu')
	.flatMap((nom) => {
		const cami = join(ARREL, nom);
		if (statSync(cami).isDirectory()) {
			const fonts = readdirSync(cami).filter((f) => f.endsWith('.cc')).map((f) => join(cami, f));
			return fonts.length ? [{ nom, fonts, entrada: join(cami, 'entrada.txt'), sortida: join(cami, 'sortida.txt'), inclou: cami }] : [];
		}
		if (!nom.endsWith('.cc')) return [];
		const base = cami.slice(0, -3);
		return [{ nom: nom.slice(0, -3), fonts: [cami], entrada: `${base}.in`, sortida: `${base}.out`, inclou: ARREL }];
	})
	.filter((p) => !filtre || p.nom.includes(filtre))
	.sort((a, b) => a.nom.localeCompare(b.nom));

let errors = 0;
for (const p of proves) {
	const exe = join(temporal, p.nom + (process.platform === 'win32' ? '.exe' : ''));
	const opcions = ['-std=c++17', '-Wall', '-Wextra', '-Werror', ...(asan ? ['-fsanitize=address,undefined', '-g'] : [])];
	const comp = spawnSync(cxx, [...opcions, '-I', p.inclou, '-I', COMU, '-o', exe, ...p.fonts], { encoding: 'utf8' });
	if (comp.status !== 0) {
		errors++;
		console.log(`✗ ${p.nom}: no compila\n${comp.stderr}`);
		continue;
	}
	const entrada = existsSync(p.entrada) ? readFileSync(p.entrada) : '';
	const exec = spawnSync(exe, [], { input: entrada, encoding: 'utf8', timeout: 10000 });
	if (exec.status !== 0) {
		errors++;
		console.log(`✗ ${p.nom}: ha acabat amb error (${exec.status ?? exec.signal})\n${exec.stderr}`);
		continue;
	}
	if (existsSync(p.sortida)) {
		const esperada = neteja(readFileSync(p.sortida, 'utf8'));
		const obtinguda = neteja(exec.stdout);
		if (esperada !== obtinguda) {
			errors++;
			console.log(`✗ ${p.nom}: la sortida no és l'esperada\n--- esperada\n${esperada}\n--- obtinguda\n${obtinguda}`);
			continue;
		}
	}
	console.log(`✓ ${p.nom}`);
}
rmSync(temporal, { recursive: true, force: true });

console.log(`\n${proves.length - errors} de ${proves.length} proves correctes.`);
if (errors) process.exit(1);
