// Recorreguts d'arbres binaris: preordre, inordre, postordre i per nivells.
#include <iostream>
#include <list>
#include <queue>
#include <stack>
#include <string>
#include <vector>
#include "BinTree.hh"
using namespace std;

// Pre: cert. Post: s'han afegit al final de l els valors de a en preordre.
void preordre(const BinTree<int>& a, list<int>& l) {
    if (not a.empty()) {
        l.push_back(a.value());
        preordre(a.left(), l);
        preordre(a.right(), l);
    }
}

// Pre: cert. Post: s'han afegit al final de l els valors de a en inordre.
void inordre(const BinTree<int>& a, list<int>& l) {
    if (not a.empty()) {
        inordre(a.left(), l);
        l.push_back(a.value());
        inordre(a.right(), l);
    }
}

// Pre: cert. Post: s'han afegit al final de l els valors de a en postordre.
void postordre(const BinTree<int>& a, list<int>& l) {
    if (not a.empty()) {
        postordre(a.left(), l);
        postordre(a.right(), l);
        l.push_back(a.value());
    }
}

// Pre: cert. Post: retorna els valors de a per nivells, i cada nivell d'esquerra a dreta.
list<int> per_nivells(const BinTree<int>& a) {
    list<int> l;
    queue<BinTree<int>> c;
    if (not a.empty()) c.push(a);
    while (not c.empty()) {
        BinTree<int> t = c.front();
        c.pop();
        l.push_back(t.value());
        if (not t.left().empty()) c.push(t.left());
        if (not t.right().empty()) c.push(t.right());
    }
    return l;
}

// Pre: cert. Post: retorna els valors de a en preordre (versió iterativa, amb una pila).
list<int> preordre_iteratiu(const BinTree<int>& a) {
    list<int> l;
    stack<BinTree<int>> p;
    p.push(a);
    while (not p.empty()) {
        BinTree<int> t = p.top();
        p.pop();
        if (not t.empty()) {
            l.push_back(t.value());
            p.push(t.right());  // el dret primer: així surt després de l'esquerre
            p.push(t.left());
        }
    }
    return l;
}

// --- Arbres d'expressions ---

// Pre: a és un arbre d'expressió no buit: les fulles són enters i els altres nodes, + - *.
// Post: retorna el valor de l'expressió.
int avalua(const BinTree<string>& a) {
    const string& v = a.value();
    if (v != "+" and v != "-" and v != "*") return stoi(v);  // fulla: un número
    int e = avalua(a.left());
    int d = avalua(a.right());
    if (v == "+") return e + d;
    if (v == "-") return e - d;
    return e * d;
}

// Pre: com avalua. Post: escriu l'expressió amb parèntesis a cada operació.
void escriu_infix(const BinTree<string>& a) {
    if (a.left().empty()) cout << a.value();  // fulla
    else {
        cout << '(';
        escriu_infix(a.left());
        cout << ' ' << a.value() << ' ';
        escriu_infix(a.right());
        cout << ')';
    }
}

// --- Exercicis ---

// Pre: pre i in són el preordre i l'inordre d'un arbre sense valors repetits;
//      considerem pre[ip..ip+n) i in[ii..ii+n).
// Post: retorna l'arbre que té aquests recorreguts.
BinTree<int> reconstrueix(const vector<int>& pre, int ip, const vector<int>& in, int ii, int n) {
    if (n == 0) return BinTree<int>();
    int arrel = pre[ip];
    int k = 0;  // posició de l'arrel dins de in[ii..ii+n)
    while (in[ii + k] != arrel) ++k;
    // a l'esquerra de l'arrel, a l'inordre, hi ha els k nodes del fill esquerre
    BinTree<int> e = reconstrueix(pre, ip + 1, in, ii, k);
    BinTree<int> d = reconstrueix(pre, ip + 1 + k, in, ii + k + 1, n - k - 1);
    return BinTree<int>(arrel, e, d);
}

// Pre: cert. Post: retorna un vector amb una llista per nivell; la llista i té els valors
//      del nivell i+1 d'esquerra a dreta.
vector<list<int>> nivells(const BinTree<int>& a) {
    vector<list<int>> r;
    queue<pair<BinTree<int>, int>> c;  // cada arbre amb el seu nivell (0 = arrel)
    if (not a.empty()) c.push({a, 0});
    while (not c.empty()) {
        BinTree<int> t = c.front().first;
        int niv = c.front().second;
        c.pop();
        if (niv == int(r.size())) r.push_back(list<int>());
        r[niv].push_back(t.value());
        if (not t.left().empty()) c.push({t.left(), niv + 1});
        if (not t.right().empty()) c.push({t.right(), niv + 1});
    }
    return r;
}

// Pre: cert. Post: retorna els valors del camí més llarg de l'arrel a una fulla
//      (si n'hi ha diversos, el de més a l'esquerra).
list<int> cami_mes_llarg(const BinTree<int>& a) {
    if (a.empty()) return list<int>();
    list<int> e = cami_mes_llarg(a.left());
    list<int> d = cami_mes_llarg(a.right());
    list<int>& millor = e.size() >= d.size() ? e : d;
    millor.push_front(a.value());
    return millor;
}

void escriu(const list<int>& l) {
    for (int x : l) cout << x << ' ';
    cout << endl;
}

int main() {
    // (5 (3 1 4) (8 . 9))
    BinTree<int> a(5, BinTree<int>(3, BinTree<int>(1), BinTree<int>(4)), BinTree<int>(8, BinTree<int>(), BinTree<int>(9)));
    list<int> l;
    preordre(a, l);
    escriu(l);
    l.clear();
    inordre(a, l);
    escriu(l);
    l.clear();
    postordre(a, l);
    escriu(l);
    escriu(per_nivells(a));
    escriu(preordre_iteratiu(a));

    // (3 + 4) * (10 - 8)
    BinTree<string> r("-", BinTree<string>("10"), BinTree<string>("8"));
    BinTree<string> expr("*", BinTree<string>("+", BinTree<string>("3"), BinTree<string>("4")), r);
    escriu_infix(expr);
    cout << " = " << avalua(expr) << endl;

    vector<int> pre = {5, 3, 1, 4, 8, 9};
    vector<int> in = {1, 3, 4, 5, 8, 9};
    BinTree<int> b = reconstrueix(pre, 0, in, 0, 6);
    l.clear();
    postordre(b, l);
    escriu(l);

    for (const list<int>& niv : nivells(a)) escriu(niv);
    escriu(cami_mes_llarg(a));
    escriu(cami_mes_llarg(BinTree<int>(1, BinTree<int>(2), BinTree<int>(3, BinTree<int>(4), BinTree<int>()))));
}
