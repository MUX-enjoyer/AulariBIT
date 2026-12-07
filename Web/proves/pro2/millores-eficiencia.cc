// Millores d'eficiència: immersions per resultats i per dades, i millores en bucles.
#include <iostream>
#include <vector>
#include "BinTree.hh"
using namespace std;

// --- Fibonacci ---

// Immersió per resultats.
// Pre: n >= 1. Post: f = fib(n), g = fib(n-1).
void fib2(int n, long long& f, long long& g) {
    if (n == 1) {
        f = 1;
        g = 0;
    }
    else {
        long long f1, g1;
        fib2(n - 1, f1, g1);  // HI: f1 = fib(n-1), g1 = fib(n-2)
        f = f1 + g1;
        g = f1;
    }
}

long long fib(int n) {
    if (n == 0) return 0;
    long long f, g;
    fib2(n, f, g);
    return f;
}

// Immersió per dades.
// Pre: 1 <= i <= n, a = fib(i-1), b = fib(i). Post: retorna fib(n).
long long fib_dades(int n, int i, long long a, long long b) {
    if (i == n) return b;
    return fib_dades(n, i + 1, b, a + b);
}

// --- Arbre equilibrat en temps lineal ---

// Pre: cert. Post: retorna si a és equilibrat; h és l'alçada de a.
bool equilibrat(const BinTree<int>& a, int& h) {
    if (a.empty()) {
        h = 0;
        return true;
    }
    int he, hd;
    bool ee = equilibrat(a.left(), he);
    bool ed = equilibrat(a.right(), hd);
    h = 1 + max(he, hd);
    return ee and ed and he - hd >= -1 and he - hd <= 1;
}

// --- Millores en bucles ---

// Θ(n²). Pre: cert. Post: retorna quantes posicions i compleixen v[i] = suma de v[i+1..].
int iguals_suma_dreta_lent(const vector<int>& v) {
    int compte = 0;
    for (int i = 0; i < int(v.size()); ++i) {
        int s = 0;
        for (int j = i + 1; j < int(v.size()); ++j) s += v[j];
        if (v[i] == s) ++compte;
    }
    return compte;
}

// Θ(n): recorrem des del final portant la suma de la dreta.
int iguals_suma_dreta(const vector<int>& v) {
    int compte = 0;
    int s = 0;  // suma de v[i+1..]
    int i = int(v.size()) - 1;
    // Inv: -1 <= i < v.size(), s = suma de v[i+1..], compte = posicions de v[i+1..] que compleixen
    while (i >= 0) {
        if (v[i] == s) ++compte;
        s += v[i];
        --i;
    }
    return compte;
}

// Pre: cert. Post: retorna quantes posicions i tenen v[i] més gran que tots els de v[0..i-1].
int records(const vector<int>& v) {
    int n = int(v.size());
    if (n == 0) return 0;
    int compte = 1;     // v[0] sempre és un rècord
    int maxim = v[0];
    int i = 1;
    // Inv: 1 <= i <= n, maxim = màxim de v[0..i-1], compte = rècords de v[0..i-1]
    while (i < n) {
        if (v[i] > maxim) {
            ++compte;
            maxim = v[i];
        }
        ++i;
    }
    return compte;
}

// --- Exercicis ---

// Pre: cert. Post: retorna quants nodes de a tenen un valor igual a la mida del seu subarbre;
//      m és la mida de a.
int iguals_mida(const BinTree<int>& a, int& m) {
    if (a.empty()) {
        m = 0;
        return 0;
    }
    int me, md;
    int n = iguals_mida(a.left(), me) + iguals_mida(a.right(), md);
    m = 1 + me + md;
    if (a.value() == m) ++n;
    return n;
}

// Pre: cert. Post: retorna el nombre de nodes del camí més llarg entre dos nodes de a; h és l'alçada.
int diametre(const BinTree<int>& a, int& h) {
    if (a.empty()) {
        h = 0;
        return 0;
    }
    int he, hd;
    int de = diametre(a.left(), he);
    int dd = diametre(a.right(), hd);
    h = 1 + max(he, hd);
    return max(he + hd + 1, max(de, dd));
}

// Pre: s és la suma dels valors del camí des de l'arrel original fins al pare de a.
// Post: retorna quants nodes de a tenen un valor igual a la suma dels seus avantpassats.
int iguals_avantpassats(const BinTree<int>& a, int s) {
    if (a.empty()) return 0;
    int n = iguals_avantpassats(a.left(), s + a.value()) + iguals_avantpassats(a.right(), s + a.value());
    if (a.value() == s) ++n;
    return n;
}

// Pre: cert. Post: retorna la primera posició i tal que suma de v[0..i] = suma de v[i+1..], o -1.
int punt_equilibri(const vector<int>& v) {
    int total = 0;
    for (int x : v) total += x;
    int esq = 0;
    int i = 0;
    int r = -1;
    // Inv: 0 <= i <= v.size(), esq = suma de v[0..i-1], cap j < i és un punt d'equilibri;
    //      si r != -1, r = i i i és un punt d'equilibri
    while (i < int(v.size()) and r == -1) {
        if (esq + v[i] == total - esq - v[i]) r = i;
        else {
            esq += v[i];
            ++i;
        }
    }
    return r;
}

// Pre: n >= 0. Post: retorna fib(n).
long long fib_iter(int n) {
    if (n == 0) return 0;
    long long a = 0, b = 1;
    int i = 1;
    // Inv: 1 <= i <= n, a = fib(i-1), b = fib(i)
    while (i != n) {
        long long c = a + b;
        a = b;
        b = c;
        ++i;
    }
    return b;
}

int main() {
    cout << fib(0) << ' ' << fib(1) << ' ' << fib(10) << ' ' << fib(90) << ' ' << fib_dades(90, 1, 0, 1) << ' ' << fib_iter(90) << ' ' << fib_iter(0) << endl;
    BinTree<int> eq(1, BinTree<int>(2, BinTree<int>(4), BinTree<int>()), BinTree<int>(3));
    BinTree<int> no(1, BinTree<int>(2, BinTree<int>(4), BinTree<int>()), BinTree<int>());
    int h;
    cout << equilibrat(eq, h) << h << ' ';
    cout << equilibrat(no, h) << h << endl;
    vector<int> v = {7, 4, 2, 1, 1, 0};
    cout << iguals_suma_dreta_lent(v) << ' ' << iguals_suma_dreta(v) << endl;
    cout << records({3, 1, 4, 1, 5, 9, 2, 6}) << ' ' << records({}) << ' ' << records({5, 5, 5}) << ' ' << records({1, 2, 3}) << endl;
    // (3 (1 . 1) (1 . .)) -> nodes iguals a la mida: el 3? mida 4; fulles amb 1: sí
    BinTree<int> t(4, BinTree<int>(2, BinTree<int>(), BinTree<int>(1)), BinTree<int>(1));
    int m;
    cout << iguals_mida(t, m) << ' ' << m << endl;
    // (1 (2 (3 4 .) (5 . (6 . 7))) .): diàmetre 4-3-2-5-6-7 = 6 nodes, sense passar per l'arrel (per l'arrel, 5)
    BinTree<int> d(1, BinTree<int>(2, BinTree<int>(3, BinTree<int>(4), BinTree<int>()), BinTree<int>(5, BinTree<int>(), BinTree<int>(6, BinTree<int>(), BinTree<int>(7)))), BinTree<int>());
    cout << diametre(d, h) << ' ' << h << endl;
    // (0 (0 0 1) (3 . 3)): l'arrel 0 = 0; el 0 esquerre = 0; el 0 net = 0; l'1 no (0); el 3 = 0? no; el 3 net: 0+3 = 3 sí
    BinTree<int> s(0, BinTree<int>(0, BinTree<int>(0), BinTree<int>(1)), BinTree<int>(3, BinTree<int>(), BinTree<int>(3)));
    cout << iguals_avantpassats(s, 0) << endl;
    cout << punt_equilibri({1, 2, 3, 3, 2, 1}) << ' ' << punt_equilibri({1, 2}) << ' ' << punt_equilibri({0}) << endl;
}
