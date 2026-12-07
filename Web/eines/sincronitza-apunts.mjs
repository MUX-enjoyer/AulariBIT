// Els originals viuen a Material/; public/apunts és una còpia per servir-los a la web.
import { cpSync, mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs';

const origen = new URL('../../Material/', import.meta.url);
const desti = new URL('../public/apunts/', import.meta.url);

export function sincronitzaApunts() {
	// Només es neteja la carpeta generada, mai els originals.
	rmSync(desti, { recursive: true, force: true });
	mkdirSync(desti, { recursive: true });
	for (const assignatura of readdirSync(origen, { withFileTypes: true })) {
		if (!assignatura.isDirectory()) continue;
		const carpeta = new URL(`${assignatura.name}/`, origen);
		const publicats = new URL(`${assignatura.name}/`, desti);
		const extres = new URL('extres/', carpeta);
		// Les fonts LaTeX van al costat dels PDF, però no es publiquen
		if (existsSync(extres)) cpSync(extres, publicats, { recursive: true, filter: (f) => !f.endsWith('.tex') });
		for (const tema of readdirSync(carpeta, { withFileTypes: true })) {
			if (!tema.isDirectory() || !existsSync(new URL(`${tema.name}/tema.yaml`, carpeta))) continue;
			for (const fitxer of readdirSync(new URL(`${tema.name}/`, carpeta))) {
				if (!fitxer.endsWith('.pdf')) continue;
				mkdirSync(new URL('temes/', publicats), { recursive: true });
				cpSync(new URL(`${tema.name}/${fitxer}`, carpeta), new URL(`temes/${fitxer}`, publicats));
			}
		}
	}
}
