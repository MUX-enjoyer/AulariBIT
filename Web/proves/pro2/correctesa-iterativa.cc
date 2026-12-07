// Correctesa de programes iteratius: els exemples justificats del capítol.
#include <iostream>
#include <vector>
using namespace std;

// Pre: cert. Post: retorna quants elements de v són positius.
int positius(const vector<int>& v) {
    int n = 0;
    int i = 0;
    // Inv: 0 <= i <= v.size(), n = nombre de positius de v[0..i-1]
    // Fita: v.size() - i
    while (i < int(v.size())) {
        if (v[i] > 0) ++n;
        ++i;
    }
    return n;
}

// Pre: cert.
// Post: retorna la posició del primer element negatiu de v, o v.size() si no n'hi ha cap.
int primer_negatiu(const vector<int>& v) {
    int i = 0;
    bool trobat = false;
    // Inv: 0 <= i <= v.size(), v[0..i-1] no té cap negatiu,
    //      si trobat, llavors i < v.size() i v[i] < 0
    // Fita: v.size() - i, més 1 si no trobat
    while (i < int(v.size()) and not trobat) {
        if (v[i] < 0) trobat = true;
        else ++i;
    }
    return i;
}

// Pre: n >= 0. Post: retorna x elevat a n.
long long potencia_rapida(long long x, int n) {
    long long r = 1;
    long long b = x;
    int e = n;
    // Inv: e >= 0, r * b^e = x^n
    // Fita: e
    while (e > 0) {
        if (e % 2 == 1) r *= b;
        b *= b;
        e /= 2;
    }
    return r;
}

// Pre: a > 0, b > 0. Post: retorna el màxim comú divisor de a i b.
int mcd(int a, int b) {
    // Inv: a > 0, b >= 0, mcd(a, b) = mcd(A, B)  (A i B són els valors inicials)
    // Fita: b
    while (b != 0) {
        int r = a % b;
        a = b;
        b = r;
    }
    return a;
}

// --- Exercicis ---

// Pre: v no és buit.
// Post: retorna la posició del primer mínim de v.
int pos_minim(const vector<int>& v) {
    int p = 0;
    int i = 1;
    // Inv: 1 <= i <= v.size(), 0 <= p < i, v[p] és el primer mínim de v[0..i-1]
    // Fita: v.size() - i
    while (i < int(v.size())) {
        if (v[i] < v[p]) p = i;
        ++i;
    }
    return p;
}

// Pre: v està ordenat de petit a gran.
// Post: retorna quants elements diferents té v.
int diferents(const vector<int>& v) {
    int n = 0;
    if (not v.empty()) {
        n = 1;
        int i = 1;
        // Inv: 1 <= i <= v.size(), n = nombre d'elements diferents de v[0..i-1]
        while (i < int(v.size())) {
            if (v[i] != v[i - 1]) ++n;
            ++i;
        }
    }
    return n;
}

int main() {
    vector<int> v = {3, -1, 0, 5, -4, 2};
    cout << positius(v) << ' ' << primer_negatiu(v) << ' ' << primer_negatiu({1, 2, 3}) << endl;
    cout << potencia_rapida(3, 13) << ' ' << potencia_rapida(2, 0) << ' ' << potencia_rapida(2, 40) << endl;
    cout << mcd(84, 36) << ' ' << mcd(7, 13) << ' ' << mcd(5, 5) << endl;
    cout << pos_minim({4, 1, 7, 1, 8}) << ' ' << diferents({1, 1, 2, 5, 5, 5, 9}) << ' ' << diferents({}) << endl;
}
