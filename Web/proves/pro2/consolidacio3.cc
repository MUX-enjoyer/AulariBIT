// Consolidació del tema 3: exercicis d'examen sobre arbres.
#include <iostream>
#include <climits>
#include <queue>
#include "BinTree.hh"
#include "Tree.hh"
using namespace std;

// Pre: cert. Post: retorna si tots els valors de a són > mn i < mx.
//      (i a és un arbre de cerca amb aquesta condició a cada node)
bool es_cerca(const BinTree<int>& a, long long mn, long long mx) {
    if (a.empty()) return true;
    int x = a.value();
    return mn < x and x < mx and es_cerca(a.left(), mn, x) and es_cerca(a.right(), x, mx);
}

// Pre: cert. Post: retorna si a és un arbre binari de cerca (sense repetits).
bool es_cerca(const BinTree<int>& a) {
    return es_cerca(a, LLONG_MIN, LLONG_MAX);
}

// Pre: cert.
// Post: s és la suma de tots els valors de a, i r és un arbre amb la forma de a on
//       cada node val la suma del seu subarbre.
void sumes(const BinTree<int>& a, BinTree<int>& r, int& s) {
    if (a.empty()) {
        r = BinTree<int>();
        s = 0;
    }
    else {
        BinTree<int> re, rd;
        int se, sd;
        sumes(a.left(), re, se);
        sumes(a.right(), rd, sd);
        s = a.value() + se + sd;
        r = BinTree<int>(s, re, rd);
    }
}

// Pre: cert. Post: retorna si hi ha algun camí de l'arrel a una fulla de a amb suma k.
bool cami_suma(const BinTree<int>& a, int k) {
    if (a.empty()) return false;
    int resta = k - a.value();
    if (a.left().empty() and a.right().empty()) return resta == 0;
    return cami_suma(a.left(), resta) or cami_suma(a.right(), resta);
}

// Pre: a no és buit.
// Post: retorna quants nodes de a són més grans que tots els seus descendents;
//       m és el valor més gran de a.
int dominants(const Tree<int>& a, int& m) {
    int n = 0;
    int mdesc = 0;       // el valor més gran dels descendents
    bool algun = false;  // si ja hem vist algun descendent
    for (int i = 0; i < a.num_children(); ++i) {
        int mf;
        n += dominants(a.child(i), mf);
        if (not algun or mf > mdesc) mdesc = mf;
        algun = true;
    }
    if (not algun or a.value() > mdesc) ++n;  // una fulla sempre ho és
    m = (algun and mdesc > a.value()) ? mdesc : a.value();
    return n;
}

// Pre: cert. Post: retorna el nombre més gran de nodes que hi ha en un mateix nivell de a.
int amplada(const BinTree<int>& a) {
    if (a.empty()) return 0;
    int millor = 0;
    queue<BinTree<int>> c;
    c.push(a);
    while (not c.empty()) {
        int n = c.size();  // tots els de la cua són del mateix nivell
        millor = max(millor, n);
        for (int i = 0; i < n; ++i) {
            BinTree<int> t = c.front();
            c.pop();
            if (not t.left().empty()) c.push(t.left());
            if (not t.right().empty()) c.push(t.right());
        }
    }
    return millor;
}

void escriu(const BinTree<int>& a) {
    if (a.empty()) cout << ". ";
    else {
        cout << a.value() << ' ';
        escriu(a.left());
        escriu(a.right());
    }
}

// Pre: a no és buit.
void misteri(const Tree<int>& a) {
    cout << a.value();
    if (a.num_children() > 0) {
        cout << '(';
        for (int i = 0; i < a.num_children(); ++i) {
            if (i > 0) cout << ' ';
            misteri(a.child(i));
        }
        cout << ')';
    }
}

int main() {
    // (5 (3 1 4) (8 . 9)) és de cerca; (5 (3 1 6) (8 . 9)) no (el 6 és a l'esquerra del 5)
    BinTree<int> a(5, BinTree<int>(3, BinTree<int>(1), BinTree<int>(4)), BinTree<int>(8, BinTree<int>(), BinTree<int>(9)));
    BinTree<int> b(5, BinTree<int>(3, BinTree<int>(1), BinTree<int>(6)), BinTree<int>(8, BinTree<int>(), BinTree<int>(9)));
    cout << es_cerca(a) << es_cerca(b) << es_cerca(BinTree<int>()) << endl;

    BinTree<int> r;
    int s;
    sumes(a, r, s);
    cout << s << endl;
    escriu(r);
    cout << endl;

    cout << cami_suma(a, 9) << cami_suma(a, 12) << cami_suma(a, 22) << cami_suma(a, 13) << endl;

    // (7 (2 9) 5 (6 1 3))
    Tree<int> g(7, {Tree<int>(2, {Tree<int>(9)}), Tree<int>(5), Tree<int>(6, {Tree<int>(1), Tree<int>(3)})});
    int m;
    cout << dominants(g, m) << ' ' << m << endl;

    cout << amplada(a) << ' ' << amplada(BinTree<int>(1)) << endl;

    Tree<int> t3(3, {Tree<int>(5), Tree<int>(6), Tree<int>(7)});
    misteri(Tree<int>(1, {Tree<int>(2), t3, Tree<int>(4)}));
    cout << endl;
}
