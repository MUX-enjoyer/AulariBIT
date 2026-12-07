// Arbres generals amb Tree<T>.
#include <iostream>
#include <list>
#include <queue>
#include <vector>
#include "BinTree.hh"
#include "Tree.hh"
using namespace std;

// Pre: cert. Post: retorna el nombre de nodes de a.
int mida(const Tree<int>& a) {
    if (a.empty()) return 0;
    int n = 1;
    for (int i = 0; i < a.num_children(); ++i) n += mida(a.child(i));
    return n;
}

// Pre: cert. Post: retorna l'alçada de a (0 si és buit, 1 si és una fulla).
int alcada(const Tree<int>& a) {
    if (a.empty()) return 0;
    int h = 0;  // l'alçada més gran dels fills
    for (int i = 0; i < a.num_children(); ++i) h = max(h, alcada(a.child(i)));
    return 1 + h;
}

// Pre: cert. Post: s'han afegit al final de l els valors de a en preordre.
void preordre(const Tree<int>& a, list<int>& l) {
    if (a.empty()) return;
    l.push_back(a.value());
    for (int i = 0; i < a.num_children(); ++i) preordre(a.child(i), l);
}

// Pre: cert. Post: s'han afegit al final de l els valors de a en postordre.
void postordre(const Tree<int>& a, list<int>& l) {
    if (a.empty()) return;
    for (int i = 0; i < a.num_children(); ++i) postordre(a.child(i), l);
    l.push_back(a.value());
}

// Pre: cert. Post: retorna els valors de a per nivells.
list<int> per_nivells(const Tree<int>& a) {
    list<int> l;
    queue<Tree<int>> c;
    if (not a.empty()) c.push(a);
    while (not c.empty()) {
        Tree<int> t = c.front();
        c.pop();
        l.push_back(t.value());
        for (int i = 0; i < t.num_children(); ++i) c.push(t.child(i));
    }
    return l;
}

// Pre: a l'entrada hi ha un arbre no buit: el valor de l'arrel, el nombre de fills
//      i, després, cada fill en el mateix format.
// Post: l'ha llegit i el retorna.
Tree<int> llegeix() {
    int x, n;
    cin >> x >> n;
    vector<Tree<int>> fills(n);
    for (int i = 0; i < n; ++i) fills[i] = llegeix();
    return Tree<int>(x, fills);
}

// --- Exercicis ---

// Pre: a no és buit. Post: retorna el nombre més gran de fills que té algun node de a.
int grau(const Tree<int>& a) {
    int g = a.num_children();
    for (int i = 0; i < a.num_children(); ++i) g = max(g, grau(a.child(i)));
    return g;
}

// Pre: cert. Post: retorna el nombre de fulles de a.
int fulles(const Tree<int>& a) {
    if (a.empty()) return 0;
    if (a.num_children() == 0) return 1;
    int f = 0;
    for (int i = 0; i < a.num_children(); ++i) f += fulles(a.child(i));
    return f;
}

// Pre: cert. Post: retorna si x és a a.
bool hi_es(const Tree<int>& a, int x) {
    if (a.empty()) return false;
    if (a.value() == x) return true;
    int i = 0;
    while (i < a.num_children() and not hi_es(a.child(i), x)) ++i;
    return i < a.num_children();
}

// Representació «primer fill, germà següent»: el fill esquerre de cada node és el seu
// primer fill i el dret, el seu germà següent.

// Pre: 0 <= i <= pare.num_children().
// Post: retorna la representació binària dels fills i, i+1, ... de pare.
BinTree<int> binari(const Tree<int>& pare, int i) {
    if (i == pare.num_children()) return BinTree<int>();
    Tree<int> f = pare.child(i);
    return BinTree<int>(f.value(), binari(f, 0), binari(pare, i + 1));
}

// Pre: a no és buit. Post: la representació binària de a.
BinTree<int> binari(const Tree<int>& a) {
    return BinTree<int>(a.value(), binari(a, 0), BinTree<int>());
}

// Pre: niv >= 0 i s té com a mínim niv posicions.
// Post: s'ha sumat a s[niv + k] el valor de cada node de a que és al nivell k + 1 de a.
void suma_nivells(const Tree<int>& a, int niv, vector<int>& s) {
    if (a.empty()) return;
    if (niv == int(s.size())) s.push_back(0);
    s[niv] += a.value();
    for (int i = 0; i < a.num_children(); ++i) suma_nivells(a.child(i), niv + 1, s);
}

// Pre: cert. Post: la suma de cada nivell de a, començant per l'arrel.
vector<int> suma_nivells(const Tree<int>& a) {
    vector<int> s;
    suma_nivells(a, 0, s);
    return s;
}

void preordre_bin(const BinTree<int>& a) {
    if (a.empty()) cout << ". ";
    else {
        cout << a.value() << ' ';
        preordre_bin(a.left());
        preordre_bin(a.right());
    }
}

void escriu(const list<int>& l) {
    for (int x : l) cout << x << ' ';
    cout << endl;
}

// Versió amb error (exercici «Troba l'error»): el return dins del bucle.
bool hi_es_malament(const Tree<int>& a, int x) {
    if (a.empty()) return false;
    if (a.value() == x) return true;
    for (int i = 0; i < a.num_children(); ++i)
        return hi_es_malament(a.child(i), x);
    return false;
}

// Versió arreglada.
bool hi_es_be(const Tree<int>& a, int x) {
    if (a.empty()) return false;
    if (a.value() == x) return true;
    for (int i = 0; i < a.num_children(); ++i)
        if (hi_es_be(a.child(i), x)) return true;
    return false;
}

int main() {
    // L'arbre (1 2 (3 5 6 7) 4)
    Tree<int> t3(3, {Tree<int>(5), Tree<int>(6), Tree<int>(7)});
    Tree<int> a(1, {Tree<int>(2), t3, Tree<int>(4)});
    cout << mida(a) << ' ' << alcada(a) << ' ' << grau(a) << ' ' << fulles(a) << endl;
    list<int> l;
    preordre(a, l);
    escriu(l);
    l.clear();
    postordre(a, l);
    escriu(l);
    escriu(per_nivells(a));
    cout << hi_es(a, 6) << hi_es(a, 8) << endl;

    Tree<int> b = llegeix();  // el mateix arbre des de l'entrada
    l.clear();
    preordre(b, l);
    escriu(l);

    preordre_bin(binari(a));
    cout << endl;
    for (int x : suma_nivells(a)) cout << x << ' ';
    cout << endl;
    Tree<int> buit;
    cout << mida(buit) << alcada(buit) << fulles(buit) << endl;
    cout << hi_es_malament(a, 4) << hi_es_be(a, 4) << hi_es_be(a, 8) << endl;
}
