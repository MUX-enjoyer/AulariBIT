// Correctesa de programes recursius: els exemples i els exercicis del capítol.
#include <iostream>
#include <string>
#include <vector>
#include "BinTree.hh"
using namespace std;

// Pre: n >= 0. Post: retorna x elevat a n.
long long potencia(long long x, int n) {
    if (n == 0) return 1;
    long long p = potencia(x, n / 2);
    // HI: p = x^(n/2)
    if (n % 2 == 0) return p * p;
    return p * p * x;
}

// Pre: n >= 0. Post: ha escrit n en binari (sense zeros a l'esquerra; 0 s'escriu "0").
void binari(int n) {
    if (n < 2) cout << n;
    else {
        binari(n / 2);  // HI: ha escrit n/2 en binari
        cout << n % 2;
    }
}

// Pre: v està ordenat, 0 <= esq <= dre + 1 <= v.size().
// Post: retorna si x és a v[esq..dre].
bool dicotomica(const vector<int>& v, int x, int esq, int dre) {
    if (esq > dre) return false;
    int mig = (esq + dre) / 2;
    if (v[mig] == x) return true;
    if (v[mig] < x) return dicotomica(v, x, mig + 1, dre);
    return dicotomica(v, x, esq, mig - 1);
}

// Pre: cert. Post: retorna el nombre de nodes de a.
int mida(const BinTree<int>& a) {
    if (a.empty()) return 0;
    return 1 + mida(a.left()) + mida(a.right());
}

// --- Exercicis ---

// Pre: n >= 0. Post: retorna quantes xifres té n en base 10 (0 en té una).
int xifres(int n) {
    if (n < 10) return 1;
    return 1 + xifres(n / 10);
}

// Pre: 0 <= i <= j < s.size(), o bé i > j.
// Post: retorna si s[i..j] és capicua.
bool capicua(const string& s, int i, int j) {
    if (i >= j) return true;
    return s[i] == s[j] and capicua(s, i + 1, j - 1);
}

// Pre: a >= 0, b >= 0, no tots dos 0. Post: retorna mcd(a, b).
int mcd(int a, int b) {
    if (b == 0) return a;
    return mcd(b, a % b);
}

// Pre: n >= 1. Post: retorna de quantes maneres es pot pujar una escala de n graons
//      fent passes d'1 o de 2 graons.
long long escala(int n) {
    if (n <= 2) return n;
    return escala(n - 1) + escala(n - 2);
}

int main() {
    cout << potencia(3, 13) << ' ' << potencia(7, 0) << ' ' << potencia(2, 10) << endl;
    binari(6);
    cout << ' ';
    binari(0);
    cout << ' ';
    binari(37);
    cout << endl;
    vector<int> v = {1, 3, 4, 7, 9, 12};
    cout << dicotomica(v, 9, 0, 5) << dicotomica(v, 8, 0, 5) << dicotomica(v, 1, 0, 5) << endl;
    BinTree<int> a(5, BinTree<int>(3, BinTree<int>(1), BinTree<int>(4)), BinTree<int>(8, BinTree<int>(), BinTree<int>(9)));
    cout << mida(a) << ' ' << mida(BinTree<int>()) << endl;
    cout << xifres(0) << ' ' << xifres(9) << ' ' << xifres(10) << ' ' << xifres(90210) << endl;
    string s = "reconocer";
    string t = "abba";
    string u = "abca";
    cout << capicua(s, 0, s.size() - 1) << capicua(t, 0, 3) << capicua(u, 0, 3) << capicua("", 0, -1) << endl;
    cout << mcd(84, 36) << ' ' << mcd(0, 5) << endl;
    cout << escala(1) << ' ' << escala(2) << ' ' << escala(5) << ' ' << escala(30) << endl;
}
