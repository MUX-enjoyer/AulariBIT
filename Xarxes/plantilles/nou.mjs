// Crea un post nou a partir de la plantilla de temari, amb el número següent.
//
// Ús (des de l'arrel del repositori):
//   node Xarxes/plantilles/nou.mjs <sigla> <tema>
//   p. ex.: node Xarxes/plantilles/nou.mjs pro2 llista-revessada   →  Xarxes/posts/06-pro2-llista-revessada/
//
// Copia carrusel.html de plantilles/temari/ i hi deixa un README.md amb l'esquelet (fil, data i peu de foto).
// Després: node Xarxes/plantilles/genera.mjs Xarxes/posts/<carpeta> --fletxa --mira
import { fileURLToPath } from 'node:url';
import { readdirSync, mkdirSync, copyFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const posts = path.join(aqui, '../posts');
const [sigla, ...resta] = process.argv.slice(2);
const tema = resta.join('-').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
if (!sigla || !tema) {
	console.log('Ús: node Xarxes/plantilles/nou.mjs <sigla> <tema>   (p. ex. pro2 llista-revessada)');
	process.exit(1);
}

const nums = readdirSync(posts).map((d) => parseInt(d, 10)).filter((n) => !Number.isNaN(n));
const nn = String(Math.max(0, ...nums) + 1).padStart(2, '0');
const carpeta = path.join(posts, `${nn}-${sigla.toLowerCase()}-${tema}`);
if (existsSync(carpeta)) { console.log('Ja existeix:', carpeta); process.exit(1); }

mkdirSync(carpeta);
copyFileSync(path.join(aqui, 'temari/carrusel.html'), path.join(carpeta, 'carrusel.html'));
writeFileSync(path.join(carpeta, 'README.md'), `# ${sigla.toUpperCase()} · ⟨tema⟩

Carrusel de la sèrie de temari. Surt de ⟨assignatura i capítol⟩. Un sol exemple a tot el post: ⟨l'exemple⟩.

**A programar** per al ⟨dia⟩ a les 12:00.

1. Portada: «⟨ganxo⟩», amb ⟨el dibuix que crida⟩.
2. ⟨…⟩
N. Sense número: «⟨la frase que incita⟩», l'imagotip i ⟨la peça⟩.

\`\`\`bash
node Xarxes/plantilles/genera.mjs Xarxes/posts/${path.basename(carpeta)} --fletxa --mira
\`\`\`

## Peu de foto

Les línies que comencen amb «> » van a \`peu.txt\` cada cop que es genera.

> ⟨Primera frase: complementa el ganxo, no el repeteix.⟩
>
> ⟨Tres o quatre línies del que s'hi aprèn.⟩
> Llisca 👉
>
> ⟨Tot el tema…⟩, explicat pas a pas, a aularibit.cat (enllaç a la bio).
>
> Projecte independent de la FIB i la UPC.
>
> ⟨hashtags de ../../publicar.md⟩
`);
console.log('·', path.relative(process.cwd(), carpeta));
console.log(`  node Xarxes/plantilles/genera.mjs ${path.relative(process.cwd(), carpeta)} --fletxa --mira`);
