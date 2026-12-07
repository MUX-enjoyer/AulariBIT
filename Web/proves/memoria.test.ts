import { describe, expect, it } from 'vitest';
import { analitza, comptaPassos, dibuixaApunts, executaFins } from '../src/lib/algorismes/memoria';

const executa = (codi: string) => executaFins(analitza(codi), 10000);

describe('Memòria i punters: intèrpret', () => {
	it('segueix un punter a una variable', () => {
		const e = executa('int x = 5;\nint* p = &x;\n*p = 7;\ncout << x << endl;');
		expect(e.error).toBeNull();
		expect(e.maquina.sortida).toBe('7\n');
	});

	it('fa l’exercici «Què escriu?» del capítol', () => {
		const e = executa("int a = 4, b = 9;\nint* p = &a;\nint* q = &b;\n*p = *q + 1;\np = q;\n*p = 0;\ncout << a << ' ' << b << ' ' << *p << ' ' << *q << endl;");
		expect(e.maquina.sortida).toBe('10 0 0 0\n');
	});

	it('detecta una fuita', () => {
		const e = executa('int* q = new int(3);\nq = new int(5);');
		expect(e.passos.at(-1)!.text).toContain('fuita');
		expect(e.maquina.fuites().size).toBe(1);
	});

	it('atura un punter penjant, nullptr i el doble delete', () => {
		expect(executa('int* q = new int(3);\nint* r = q;\ndelete q;\ncout << *r;').error?.message).toContain('penjant');
		expect(executa('int* p = nullptr;\n*p = 3;').error?.message).toContain('violació de segment');
		expect(executa('int* p = new int(1);\ndelete p;\ndelete p;').error?.message).toContain('doble delete');
		expect(executa('int x = 1;\nint* p = &x;\ndelete p;').error?.message).toContain('no ve d’un');
	});

	it('diu quan no compilaria', () => {
		const e = executa('int x = 5;\nint* p = x;');
		expect(e.error?.compila).toBe(true);
		expect(e.error?.message).toContain('&x');
		expect(() => analitza('int x = 5\nint y = 3;')).toThrow(/punt i coma/);
	});

	it('allibera una cadena sense fuites, i les variables del bloc desapareixen', () => {
		const e = executa(
			'Node* primer = new Node{3, nullptr};\nprimer->seg = new Node{7, nullptr};\nprimer->seg->seg = new Node{1, nullptr};\nNode* p = primer;\nwhile (p != nullptr) {\n    Node* aux = p;\n    p = p->seg;\n    delete aux;\n}\nprimer = nullptr;',
		);
		expect(e.error).toBeNull();
		expect(e.maquina.objs.filter((o) => o.viu && o.zona === 'heap')).toHaveLength(0);
		expect(e.maquina.objs.some((o) => o.nom === 'aux')).toBe(false);
	});

	it('crea 1..n amb un for i compta la llargada', () => {
		const e = executa(
			'Node* primer = nullptr;\nfor (int i = 4; i >= 1; --i) {\n    Node* nou = new Node;\n    nou->valor = i;\n    nou->seg = primer;\n    primer = nou;\n}\nNode* p = primer;\nwhile (p) {\n    cout << p->valor;\n    p = p->seg;\n}',
		);
		expect(e.maquina.sortida).toBe('1234');
	});

	it('punter a punter', () => {
		const e = executa('int x = 5;\nint* p = &x;\nint** pp = &p;\n**pp = 9;\ncout << x;');
		expect(e.maquina.sortida).toBe('9');
	});

	it('no es penja amb un bucle infinit i dibuixa sense petar', () => {
		const prog = analitza('int x = 0;\nwhile (true) {\n    ++x;\n}');
		expect(comptaPassos(prog).infinit).toBe(true);
		const e = executaFins(prog, 5);
		expect(dibuixaApunts(e.maquina, [], 'u', false).svg).toContain('<rect');
	});

	it('diu al terminal el que sortiria de debò', () => {
		const nul = executa('int* p = nullptr;\ncout << *p << endl;');
		expect(nul.error?.terminal).toBe('Segmentation fault (core dumped)');
		const doble = executa('int* p = new int(3);\nint* q = p;\ndelete p;\ndelete q;');
		expect(doble.error?.terminal).toContain('double free');
		const c = comptaPassos(analitza('int x = 5;\ny = 3;'));
		expect(c.error?.compila).toBe(true);
		expect(c.error?.terminal).toBe("'y' was not declared in this scope");
	});

	it('dibuixa com els apunts: punters a l’esquerra i dades a la dreta', () => {
		const e = executa('int x = 5;\nint* p = &x;');
		const d = dibuixaApunts(e.maquina, [], 'u', false).svg;
		expect(d).toContain('x = 5');
		expect(d).toContain('>punter<');
		const f = executa('int* p = new int(3);\np = new int(5);');
		expect(dibuixaApunts(f.maquina, [], 'u', true).svg).toContain('fuita');
	});
});
