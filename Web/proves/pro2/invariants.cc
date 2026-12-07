// Invariants: els bucles del capítol, amb el seu invariant.
#include <iostream>
#include <vector>
using namespace std;

// Pre: cert. Post: retorna la suma dels elements de v.
int suma(const vector<int>& v) {
    int s = 0;
    int i = 0;
    // Inv: 0 <= i <= v.size(), s = suma de v[0..i-1]
    while (i < int(v.size())) {
        s += v[i];
        ++i;
    }
    return s;
}

// Pre: v no és buit. Post: retorna el valor més gran de v.
int maxim(const vector<int>& v) {
    int m = v[0];
    int i = 1;
    // Inv: 1 <= i <= v.size(), m = màxim de v[0..i-1]
    while (i < int(v.size())) {
        if (v[i] > m) m = v[i];
        ++i;
    }
    return m;
}

// Pre: n >= 0. Post: retorna x elevat a n.
int potencia(int x, int n) {
    int r = 1;
    int i = 0;
    // Inv: 0 <= i <= n, r = x^i
    while (i < n) {
        r *= x;
        ++i;
    }
    return r;
}

// Pre: a >= 0, b > 0.
// Post: q i r són el quocient i el residu de la divisió entera de a entre b.
void divisio(int a, int b, int& q, int& r) {
    q = 0;
    r = a;
    // Inv: a = q*b + r, r >= 0
    while (r >= b) {
        r -= b;
        ++q;
    }
}

// --- Exercicis ---

// Pre: cert. Post: retorna quants elements de v són parells.
int parells(const vector<int>& v) {
    int c = 0;
    int i = v.size();
    // Inv: 0 <= i <= v.size(), c = nombre de parells de v[i..v.size()-1]
    while (i > 0) {
        --i;
        if (v[i] % 2 == 0) ++c;
    }
    return c;
}

// Pre: n >= 1. Post: retorna 1 + 2 + ... + n.
int triangular(int n) {
    int s = 0;
    int k = n;
    // Inv: 0 <= k <= n, s = (k+1) + (k+2) + ... + n
    while (k > 0) {
        s += k;
        --k;
    }
    return s;
}

// Pre: v.size() >= 2.
// Post: retorna quantes posicions i compleixen v[i] < v[i+1].
int pujades(const vector<int>& v) {
    int n = 0;
    int i = 1;
    // Inv: 1 <= i <= v.size(), n = nombre de j amb 1 <= j < i i v[j-1] < v[j]
    while (i < int(v.size())) {
        if (v[i - 1] < v[i]) ++n;
        ++i;
    }
    return n;
}

// Pre: a >= 0, b >= 0. Post: retorna a * b.
int producte(int a, int b) {
    int p = 0;
    int k = b;
    // Inv: 0 <= k <= b, p + k*a = a*b
    while (k > 0) {
        p += a;
        --k;
    }
    return p;
}

int main() {
    vector<int> v = {4, 1, 7, 3, 8};
    cout << suma(v) << ' ' << maxim(v) << ' ' << potencia(3, 4) << ' ' << potencia(5, 0) << endl;
    int q, r;
    divisio(17, 5, q, r);
    cout << q << ' ' << r << endl;
    divisio(3, 5, q, r);
    cout << q << ' ' << r << endl;
    cout << producte(6, 7) << ' ' << producte(6, 0) << endl;
    cout << parells(v) << ' ' << triangular(10) << ' ' << pujades(v) << endl;
}
