// Arbres binaris: operacions recursives bàsiques amb BinTree.
#include <iostream>
#include "BinTree.hh"
using namespace std;

// Pre: cert. Post: retorna el nombre de nodes de a.
int mida(const BinTree<int>& a) {
    if (a.empty()) return 0;
    return 1 + mida(a.left()) + mida(a.right());
}

// Pre: cert. Post: retorna l'alçada de a (0 si és buit, 1 si és una fulla).
int alcada(const BinTree<int>& a) {
    if (a.empty()) return 0;
    return 1 + max(alcada(a.left()), alcada(a.right()));
}

// Pre: cert. Post: retorna la suma dels valors de a.
int suma(const BinTree<int>& a) {
    if (a.empty()) return 0;
    return a.value() + suma(a.left()) + suma(a.right());
}

// Pre: cert. Post: retorna si x és algun dels valors de a.
bool hi_es(const BinTree<int>& a, int x) {
    if (a.empty()) return false;
    return a.value() == x or hi_es(a.left(), x) or hi_es(a.right(), x);
}

// Pre: cert. Post: retorna un arbre amb la mateixa forma que a i cada valor augmentat en k.
BinTree<int> suma_k(const BinTree<int>& a, int k) {
    if (a.empty()) return BinTree<int>();
    return BinTree<int>(a.value() + k, suma_k(a.left(), k), suma_k(a.right(), k));
}

// Pre: a = A. Post: a té la mateixa forma que A i cada valor augmentat en k.
void suma_k_accio(BinTree<int>& a, int k) {
    if (not a.empty()) {
        BinTree<int> e = a.left();
        BinTree<int> d = a.right();
        suma_k_accio(e, k);
        suma_k_accio(d, k);
        a = BinTree<int>(a.value() + k, e, d);
    }
}

// Pre: a l'entrada hi ha un arbre en preordre, amb -1 per a cada arbre buit.
// Post: l'ha llegit i el retorna.
BinTree<int> llegeix() {
    int x;
    cin >> x;
    if (x == -1) return BinTree<int>();
    BinTree<int> e = llegeix();
    BinTree<int> d = llegeix();
    return BinTree<int>(x, e, d);
}

// Pre: cert. Post: escriu a en preordre, amb -1 per a cada arbre buit.
void escriu(const BinTree<int>& a) {
    if (a.empty()) cout << " -1";
    else {
        cout << ' ' << a.value();
        escriu(a.left());
        escriu(a.right());
    }
}

// --- Exercicis ---

// Pre: cert. Post: retorna el nombre de fulles de a.
int fulles(const BinTree<int>& a) {
    if (a.empty()) return 0;
    if (a.left().empty() and a.right().empty()) return 1;
    return fulles(a.left()) + fulles(a.right());
}

// Pre: a no és buit. Post: retorna el valor més gran de a.
int maxim(const BinTree<int>& a) {
    int m = a.value();
    if (not a.left().empty()) m = max(m, maxim(a.left()));
    if (not a.right().empty()) m = max(m, maxim(a.right()));
    return m;
}

// Pre: k >= 1. Post: retorna quants nodes hi ha al nivell k de a (l'arrel és al nivell 1).
int nodes_nivell(const BinTree<int>& a, int k) {
    if (a.empty()) return 0;
    if (k == 1) return 1;
    return nodes_nivell(a.left(), k - 1) + nodes_nivell(a.right(), k - 1);
}

// Pre: cert. Post: retorna l'arbre simètric de a (cada fill esquerre passa a dret i al revés).
BinTree<int> mirall(const BinTree<int>& a) {
    if (a.empty()) return a;
    return BinTree<int>(a.value(), mirall(a.right()), mirall(a.left()));
}

// Pre: cert. Post: retorna si a i b tenen la mateixa forma i els mateixos valors.
bool iguals(const BinTree<int>& a, const BinTree<int>& b) {
    if (a.empty() or b.empty()) return a.empty() and b.empty();
    return a.value() == b.value() and iguals(a.left(), b.left()) and iguals(a.right(), b.right());
}

// Exercici «Què retorna?»
int f(const BinTree<int>& a) {
    if (a.empty()) return 0;
    return a.value() + f(a.left()) - f(a.right());
}

int main() {
    // L'arbre (5 (3 1 4) (8 . 9)) construït a mà
    BinTree<int> fulla1(1), fulla4(4), fulla9(9);
    BinTree<int> a(5, BinTree<int>(3, fulla1, fulla4), BinTree<int>(8, BinTree<int>(), fulla9));
    cout << mida(a) << ' ' << alcada(a) << ' ' << suma(a) << endl;
    cout << hi_es(a, 4) << hi_es(a, 7) << endl;
    escriu(suma_k(a, 10));
    cout << endl;
    BinTree<int> b = a;
    suma_k_accio(b, 100);
    escriu(b);
    cout << endl;
    escriu(a);  // a no ha canviat
    cout << endl;

    BinTree<int> c = llegeix();  // el mateix arbre, des de l'entrada
    cout << iguals(a, c) << iguals(a, b) << endl;
    cout << fulles(a) << ' ' << maxim(a) << ' ' << nodes_nivell(a, 2) << ' ' << nodes_nivell(a, 3) << ' ' << nodes_nivell(a, 4) << endl;
    escriu(mirall(a));
    cout << endl;
    BinTree<int> buit;
    cout << mida(buit) << alcada(buit) << fulles(buit) << iguals(buit, BinTree<int>()) << endl;
    cout << f(a) << endl;
}
