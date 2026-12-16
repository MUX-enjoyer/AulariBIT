# Exercicis d'examen del tema 7 (guardats)

Trets de la consolidació (7.12) el 14-12-2026. Per convertir-los en pràctica més endavant.

## Exercicis d'examen

<Exercici titol="Esborrar d'una cadena">
Escriu una funció que esborri d'una cadena de nodes (acabada en `nullptr`) tots els nodes amb valor $x$, alliberant-los, i retorni el nou primer node. Amb $[2, 5, 2, 2, 7, 2]$ i $x = 2$, la cadena queda $[5, 7]$.

<Solucio>
El problema és el primer node: si s'ha d'esborrar, cal canviar el punter al primer, que no és el `seg` de cap node. Un truc: un **sentinella local** al davant, perquè tots els nodes tinguin un anterior.

```cpp
// Pre: p és una cadena acabada en nullptr.
// Post: s'han esborrat (i alliberat) tots els nodes amb valor x; retorna el nou primer node.
node* esborra(node* p, int x) {
    node sent{0, p};  // un sentinella local: el primer node ja no és un cas especial
    node* ant = &sent;
    while (ant->seg != nullptr) {
        if (ant->seg->info == x) {
            node* aux = ant->seg;
            ant->seg = aux->seg;
            delete aux;
        }
        else ant = ant->seg;
    }
    return sent.seg;
}
```

- `ant` sempre apunta a l'últim node que **es queda**; mirem el seu següent.
- Si cal esborrar-lo, el saltem i l'alliberem, **sense avançar** `ant` (el nou següent també s'ha de mirar).
- `sent` és una variable local (no fa falta `new`): només fem servir el seu camp `seg`.

Cost $\Theta(n)$.
</Solucio>
</Exercici>

<Exercici titol="Fusionar cadenes sense crear nodes">
Tens dues cadenes ordenades de petit a gran. Escriu una funció que les fusioni en una sola cadena ordenada **reaprofitant els nodes** (sense cap `new` ni cap `delete`). Cost $\Theta(n + m)$.

<Solucio>
La mateixa [fusió](/pro2/estructures-de-dades-lineals/recorreguts-cerques-i-modificacio-de-llistes) de sempre, però en lloc de copiar valors, **enganxem nodes** al final del resultat. Un sentinella local evita el cas del primer node.

```cpp
// Pre: a i b són cadenes ordenades de petit a gran.
// Post: retorna una sola cadena ordenada amb tots els nodes de a i de b (sense crear-ne cap).
node* fusiona(node* a, node* b) {
    node sent{0, nullptr};
    node* ult = &sent;
    while (a != nullptr and b != nullptr) {
        if (a->info <= b->info) {
            ult->seg = a;
            a = a->seg;
        }
        else {
            ult->seg = b;
            b = b->seg;
        }
        ult = ult->seg;
    }
    ult->seg = (a != nullptr) ? a : b;
    return sent.seg;
}
```

Quan una de les dues s'acaba, la resta de l'altra s'enganxa sencera d'una sola vegada: ja està ordenada i ja acaba en `nullptr`. Cada volta avança una de les dues cadenes: $\Theta(n + m)$, i zero memòria extra.
</Solucio>
</Exercici>

<Exercici titol="El node del mig, en una passada">
Escriu una funció que retorni el node del mig d'una cadena (el primer dels dos del mig si en té un nombre parell) **recorrent-la una sola vegada** i sense comptar-ne els nodes abans.

<Solucio>
Dos punters: un de **lent**, que avança d'un en un, i un de **ràpid**, que avança de dos en dos. Quan el ràpid arriba al final, el lent és a la meitat.

```cpp
// Pre: p és una cadena acabada en nullptr.
// Post: retorna el node del mig, o nullptr si és buida.
node* mig(node* p) {
    if (p == nullptr) return nullptr;
    node* lent = p;
    node* rapid = p->seg;
    while (rapid != nullptr and rapid->seg != nullptr) {
        lent = lent->seg;
        rapid = rapid->seg->seg;
    }
    return lent;
}
```

Amb $[1, 2, 3, 4, 9, 10]$ retorna el 3; amb $[5, 7]$, el 5. La condició del bucle comprova `rapid->seg` abans de fer `rapid->seg->seg`, perquè cap salt no passi d'un `nullptr`.
</Solucio>
</Exercici>

<Exercici titol="Una operació nova a la cua">
A la [cua enllaçada](/pro2/implementacio-d-estructures-amb-punters/cues-enllacades), afegeix una operació `concatena(queue& c)` que mogui tots els elements de `c` al final del paràmetre implícit en $\Theta(1)$, deixant `c` buida. Pensa en tots els casos de cua buida.

<Solucio>
Si `c` és buida, no cal fer res. Si el p.i. és buit, passa a tenir la cadena de `c` sencera. Si no, l'últim node del p.i. apunta al primer de `c`. En tots els casos, `c` es queda buida.

```cpp
// Pre: c és una cua diferent del p.i.
// Post: els elements de c s'han afegit al final del p.i., en ordre; c és buida. Θ(1).
void concatena(queue& c) {
    if (c.primer == nullptr) return;
    if (ultim == nullptr) primer = c.primer;
    else ultim->seg = c.primer;
    ultim = c.ultim;
    mida += c.mida;
    c.primer = c.ultim = nullptr;
    c.mida = 0;
}
```

Deixar `c` buida és imprescindible per l'invariant: si no, les dues cues compartirien nodes.
</Solucio>
</Exercici>

<Exercici titol="Mou al davant">
A la [`Llista<T>`](/pro2/implementacio-d-estructures-amb-punters/llistes-doblement-enllacades) amb punt d'interès, afegeix una operació `mou_al_davant()` que posi l'element actual al principi de la llista, **sense crear ni destruir cap node**, en $\Theta(1)$. El punt d'interès ha de continuar sobre el mateix element. Amb $[5, 8, 2, 6]$ i el punt d'interès sobre el 2, queda $[2, 5, 8, 6]$.

<Solucio>
Dues passes: treure el node del seu lloc (com a `eliminar`, però sense `delete`) i tornar-lo a enganxar davant del primer (com a `afegir` amb el punt d'interès sobre el primer, però sense `new`). Si ja és el primer, no cal fer res.

```cpp
// Pre: la llista no és buida i el punt d'interès no és a la dreta de tot.
// Post: l'element actual és el primer; els altres mantenen l'ordre; el punt
//       d'interès continua sobre el mateix element. Θ(1).
void mou_al_davant() {
    if (act == primer_node) return;
    // el traiem del seu lloc: com que no és el primer, té anterior
    act->ant->seg = act->seg;
    if (act == ultim_node) ultim_node = act->ant;
    else act->seg->ant = act->ant;
    // i el posem davant del primer
    act->ant = nullptr;
    act->seg = primer_node;
    primer_node->ant = act;
    primer_node = act;
}
```

Els casos especials són els dels extrems: si l'actual ja és el primer, no es fa res; si és l'últim, `ultim_node` passa a ser el seu anterior. `longitud` no canvia, i `act` continua apuntant al mateix node.
</Solucio>
</Exercici>

<Exercici titol="Esborra les fulles">
A la classe [`Arbre<T>`](/pro2/implementacio-d-estructures-amb-punters/arbres-amb-punters), afegeix un mètode `esborra_fulles()` que esborri totes les fulles de l'arbre i n'alliberi la memòria. Amb l'arbre $(5\ (3\ 1\ 4)\ (8\ .\ 9))$, queda $(5\ 3\ 8)$. Pista: el pare d'una fulla ha de posar el seu punter a `nullptr`.

<Solucio>
La funció privada rep el punter **per referència** (`node_arbre*&`). Així, quan troba una fulla, pot alliberar-la i posar a `nullptr` el mateix punter del pare (o `primer_node`).

```cpp
// Pre: cert. Post: s'han alliberat les fulles de l'arbre que penja de p;
//      si p era una fulla, ara és nullptr.
static void esborra_fulles(node_arbre*& p) {
    if (p == nullptr) return;
    if (p->segE == nullptr and p->segD == nullptr) {
        delete p;
        p = nullptr;          // el pare ja no hi apunta
    }
    else {
        esborra_fulles(p->segE);
        esborra_fulles(p->segD);
    }
}

// Pre: cert. Post: s'han esborrat totes les fulles del p.i.
void esborra_fulles() {
    esborra_fulles(primer_node);
}
```

Si el paràmetre fos `node_arbre* p` (per valor), `p = nullptr` canviaria només la còpia local. El pare continuaria apuntant al node alliberat i la destructora l'alliberaria una altra vegada. Si l'arbre és una sola fulla, queda buit. Cost $\Theta(n)$.
</Solucio>
</Exercici>

<Exercici titol="Troba els errors">
Aquesta classe té tres errors greus de memòria. Troba'ls.

```cpp
class stack {
    struct node_pila { int info; node_pila* seg; };
    node_pila* cim = nullptr;
public:
    void push(int x) { cim = new node_pila{x, cim}; }
    void pop() {
        delete cim; cim = cim->seg;
    }
    int top() const {
        return cim->info;
    }
};
```

<Solucio>
1. **`pop` fa servir el node després del `delete`**: `cim->seg` es llegeix d'un node alliberat. Cal guardar-lo abans: `node_pila* aux = cim; cim = cim->seg; delete aux;`.
2. **No té destructora**: quan una pila deixa d'existir, tots els seus nodes es queden a la memòria. Fuita.
3. **No té constructora de còpia ni assignació**: `stack q = p;` copia el punter `cim`, i les dues piles comparteixen la cadena. Un `pop` en una deixa l'altra amb un punter penjant, i (amb una destructora) els nodes s'alliberarien dues vegades.

Els dos últims es resolen amb la regla dels tres, com a la [pila enllaçada](/pro2/implementacio-d-estructures-amb-punters/piles-enllacades).
</Solucio>
</Exercici>

<Exercici titol="Un arbre general amb punters">
Com faries els nodes d'un **arbre general**, on cada node pot tenir qualsevol nombre de fills? Proposa dues representacions i digues-ne un avantatge de cadascuna.

<Solucio>
1. **Un vector de punters als fills**:

```cpp
struct node {
    T info;
    vector<node*> fills;
};
```

Avantatge: accedir al fill $i$ és $\Theta(1)$, com amb `child(i)` de [`Tree`](/pro2/arbres/arbres-generals).

2. **Primer fill i germà següent** (la representació de l'[exercici d'arbres generals](/pro2/arbres/arbres-generals)):

```cpp
struct node {
    T info;
    node* primer_fill;
    node* germa;
};
```

Avantatge: tots els nodes tenen exactament dos punters, i afegir o treure un fill és com a una llista enllaçada. A canvi, arribar al fill $i$ costa $\Theta(i)$.

En totes dues, l'alliberament és un postordre: primer els fills (i, a la segona, també els germans), després el node.
</Solucio>
</Exercici>
