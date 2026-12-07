// Consolidació del tema 5: exercicis d'examen de disseny recursiu.
#include <iostream>
#include <vector>
#include "BinTree.hh"
using namespace std;

// Pre: 0 <= i <= v.size(). Post: retorna quants zeros hi ha a v[i..v.size()-1].
int zeros(const vector<int>& v, int i) {
    if (i == int(v.size())) return 0;
    int z = zeros(v, i + 1);  // HI: zeros de v[i+1..]
    if (v[i] == 0) ++z;
    return z;
}

// Horner: c[0] + c[1]*x + c[2]*x^2 + ... + c[n-1]*x^(n-1).
// Pre: 0 <= i <= c.size(), r = c[i]*x^0 + c[i+1]*x^1 + ... + c[n-1]*x^(n-1-i).
// Post: retorna el valor del polinomi c en x.
long long horner(const vector<int>& c, long long x, int i, long long r) {
    if (i == 0) return r;
    return horner(c, x, i - 1, r * x + c[i - 1]);
}

long long polinomi(const vector<int>& c, long long x) {
    return horner(c, x, c.size(), 0);
}

// Pre: p >= 1 és la profunditat de l'arrel de a.
// Post: retorna la profunditat del primer node (en preordre) amb valor x, o -1 si no n'hi ha.
int profunditat(const BinTree<int>& a, int x, int p) {
    if (a.empty()) return -1;
    if (a.value() == x) return p;
    int e = profunditat(a.left(), x, p + 1);
    if (e != -1) return e;
    return profunditat(a.right(), x, p + 1);
}

// Pre: v ordenat, 0 <= esq <= dre <= v.size(), v[0..esq-1] < x, v[dre..] >= x.
// Post: retorna la primera posició i amb v[i] >= x, o v.size().
int primer_no_menor(const vector<int>& v, int x, int esq, int dre) {
    if (esq == dre) return esq;
    int mig = (esq + dre) / 2;
    if (v[mig] < x) return primer_no_menor(v, x, mig + 1, dre);
    return primer_no_menor(v, x, esq, mig);
}

// Pre: 1 <= i <= v.size(), v[0..i-1] està ordenat. Post: retorna si v està ordenat.
bool ordenat(const vector<int>& v, int i) {
    if (i == int(v.size())) return true;
    if (v[i - 1] > v[i]) return false;
    return ordenat(v, i + 1);
}

long long polinomi_iter(const vector<int>& c, long long x) {
    int i = c.size();
    long long r = 0;
    // Inv: 0 <= i <= c.size(), r = c[i]*x^0 + ... + c[n-1]*x^(n-1-i)
    while (i != 0) {
        r = r * x + c[i - 1];
        i = i - 1;
    }
    return r;
}

// Pre: 0 <= i <= v.size(). Post: retorna si v[i..] està ordenat.
bool ordenat2(const vector<int>& v, int i) {
    if (i >= int(v.size()) - 1) return true;
    return v[i] <= v[i + 1] and ordenat2(v, i + 1);
}

void misteri(int n) {
    if (n > 0) {
        cout << n % 10;
        misteri(n / 10);
        cout << n % 10;
    }
}

// Pre: 0 <= i <= v.size(), z = nombre de zeros de v[0..i-1].
// Post: retorna el nombre de zeros de v.
int zeros_acum(const vector<int>& v, int i, int z) {
    if (i == int(v.size())) return z;
    if (v[i] == 0) return zeros_acum(v, i + 1, z + 1);
    return zeros_acum(v, i + 1, z);
}

// Pre: cert. Post: retorna el nombre de zeros de v.
int zeros_iter(const vector<int>& v) {
    int i = 0, z = 0;
    // Inv: 0 <= i <= v.size(), z = nombre de zeros de v[0..i-1]
    while (i != int(v.size())) {
        if (v[i] == 0) ++z;
        ++i;
    }
    return z;
}

int main() {
    cout << zeros({0, 3, 0, 0, 5}, 0) << ' ' << zeros({}, 0) << endl;
    cout << polinomi({1, 2, 3}, 2) << ' ' << polinomi({5}, 10) << ' ' << polinomi({}, 3) << endl;
    BinTree<int> a(5, BinTree<int>(3, BinTree<int>(1), BinTree<int>(4)), BinTree<int>(8, BinTree<int>(), BinTree<int>(9)));
    cout << profunditat(a, 5, 1) << ' ' << profunditat(a, 4, 1) << ' ' << profunditat(a, 9, 1) << ' ' << profunditat(a, 7, 1) << endl;
    vector<int> v = {1, 2, 2, 2, 5, 7, 7};
    cout << primer_no_menor(v, 2, 0, v.size()) << ' ' << primer_no_menor(v, 6, 0, v.size()) << ' ' << primer_no_menor(v, 8, 0, v.size()) << endl;
    cout << polinomi_iter({1, 2, 3}, 2) << ' ' << ordenat2(v, 0) << ordenat2({}, 0) << ordenat2({2, 1}, 0) << endl;
    cout << ordenat(v, 1) << ordenat({3, 1}, 1) << ordenat({4}, 1) << endl;
    misteri(123);
    cout << endl;
    misteri(0);
    cout << endl;
    vector<int> w = {0, 3, 0, 0, 5};
    cout << zeros_acum(w, 0, 0) << ' ' << zeros_iter(w) << ' ' << zeros_iter({}) << endl;
}
