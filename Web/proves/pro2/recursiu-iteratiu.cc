// De recursiu a iteratiu: transformacions mecàniques i amb pila.
#include <iostream>
#include <list>
#include <string>
#include <stack>
#include <vector>
#include "BinTree.hh"
using namespace std;

// Recursiva final.
// Pre: 0 <= i <= v.size(), s = suma de v[0..i-1]. Post: retorna la suma de v.
int suma_acum(const vector<int>& v, int i, int s) {
    if (i == int(v.size())) return s;
    return suma_acum(v, i + 1, s + v[i]);
}

// La mateixa, iterativa: els paràmetres passen a ser variables.
int suma_iter(const vector<int>& v) {
    int i = 0, s = 0;                 // la crida inicial: suma_acum(v, 0, 0)
    // Inv: 0 <= i <= v.size(), s = suma de v[0..i-1]   (la Pre de la immersió)
    while (i != int(v.size())) {      // mentre no siguem al cas directe
        s = s + v[i];                 // els paràmetres de la crida recursiva
        i = i + 1;
    }
    return s;                         // el resultat del cas directe
}

// Dicotòmica recursiva i la seva versió iterativa.
// Pre: v ordenat, 0 <= esq <= dre + 1 <= v.size().
// Post: retorna si x és a v[esq..dre].
bool dico_rec(const vector<int>& v, int x, int esq, int dre) {
    if (esq > dre) return false;
    int mig = (esq + dre) / 2;
    if (v[mig] == x) return true;
    if (v[mig] < x) return dico_rec(v, x, mig + 1, dre);
    return dico_rec(v, x, esq, mig - 1);
}

// Pre: v ordenat. Post: retorna si x és a v.
bool dico_iter(const vector<int>& v, int x) {
    int esq = 0, dre = int(v.size()) - 1;
    bool trobat = false;
    while (esq <= dre and not trobat) {
        int mig = (esq + dre) / 2;
        if (v[mig] == x) trobat = true;
        else if (v[mig] < x) esq = mig + 1;
        else dre = mig - 1;
    }
    return trobat;
}

// Potència: no és final. Amb un acumulador, sí; i després, iterativa.
// Pre: e >= 0. Post: retorna r * b^e.
long long pot_acum(long long r, long long b, int e) {
    if (e == 0) return r;
    if (e % 2 == 1) return pot_acum(r * b, b * b, e / 2);
    return pot_acum(r, b * b, e / 2);
}

// Pre: cert. Post: retorna el nombre de nodes de a (iteratiu, amb una pila de subarbres pendents).
int mida_iter(const BinTree<int>& a) {
    int n = 0;
    stack<BinTree<int>> p;
    p.push(a);
    while (not p.empty()) {
        BinTree<int> t = p.top();
        p.pop();
        if (not t.empty()) {
            ++n;
            p.push(t.left());
            p.push(t.right());
        }
    }
    return n;
}

// Inordre iteratiu. Pre: cert. Post: retorna els valors de a en inordre.
list<int> inordre_iter(BinTree<int> a) {
    list<int> l;
    stack<BinTree<int>> p;  // nodes per on hem passat que encara no hem visitat
    while (not a.empty() or not p.empty()) {
        if (not a.empty()) {  // baixem per l'esquerra apilant els nodes
            p.push(a);
            a = a.left();
        }
        else {                // ja no hi ha esquerre: visitem el de dalt de la pila i anem a la dreta
            BinTree<int> t = p.top();
            p.pop();
            l.push_back(t.value());
            a = t.right();
        }
    }
    return l;
}

// --- Exercicis ---

// Iteratiu → recursiu final.
// Pre: 0 <= i <= v.size(), n = nombre de positius de v[0..i-1].
// Post: retorna el nombre de positius de v.
int positius_rec(const vector<int>& v, int i, int n) {
    if (i == int(v.size())) return n;
    if (v[i] > 0) return positius_rec(v, i + 1, n + 1);
    return positius_rec(v, i + 1, n);
}

// Xifres: de recursiva no final a final i a iterativa.
// Pre: n >= 0, c >= 0. Post: retorna c + (nombre de xifres de n).
int xifres_acum(int n, int c) {
    if (n < 10) return c + 1;
    return xifres_acum(n / 10, c + 1);
}

int xifres_iter(int n) {
    int c = 0;
    // Inv: n >= 0, c + xifres(n) = xifres(N), on N és el valor inicial de n
    while (n >= 10) {
        n = n / 10;
        c = c + 1;
    }
    return c + 1;
}

// Pre: cert. Post: retorna si p és un prefix de s.
bool es_prefix(const string& p, const string& s) {
    int i = 0;
    // Inv: 0 <= i <= p.size(), i <= s.size(), p[0..i-1] = s[0..i-1]
    while (i < int(p.size()) and i < int(s.size()) and p[i] == s[i]) ++i;
    return i == int(p.size());
}

int main() {
    vector<int> v = {4, -1, 7, 0, 8};
    cout << suma_acum(v, 0, 0) << ' ' << suma_iter(v) << endl;
    vector<int> w = {1, 3, 4, 7, 9, 12};
    for (int x : {9, 8, 1, 12, 0}) cout << dico_rec(w, x, 0, w.size() - 1) << dico_iter(w, x) << ' ';
    cout << endl;
    cout << pot_acum(1, 3, 13) << ' ' << pot_acum(1, 2, 0) << endl;
    BinTree<int> a(5, BinTree<int>(3, BinTree<int>(1), BinTree<int>(4)), BinTree<int>(8, BinTree<int>(), BinTree<int>(9)));
    cout << mida_iter(a) << ' ' << mida_iter(BinTree<int>()) << endl;
    for (int x : inordre_iter(a)) cout << x << ' ';
    cout << endl;
    cout << es_prefix("pro", "programa") << es_prefix("programes", "programa") << es_prefix("", "") << endl;
    cout << positius_rec(v, 0, 0) << ' ' << xifres_acum(90210, 0) << ' ' << xifres_iter(90210) << ' ' << xifres_iter(0) << endl;
}
