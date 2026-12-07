// Cost de programes recursius: comptem crides per veure les recurrències.
#include <iostream>
#include <vector>
#include "BinTree.hh"
using namespace std;

long long crides;

// T(n) = T(n/2) + Θ(1): Θ(log n)
long long pot1(long long x, int n) {
    ++crides;
    if (n == 0) return 1;
    long long p = pot1(x, n / 2);
    return n % 2 == 0 ? p * p : p * p * x;
}

// T(n) = 2T(n/2) + Θ(1): Θ(n)
long long pot2(long long x, int n) {
    ++crides;
    if (n == 0) return 1;
    if (n % 2 == 0) return pot2(x, n / 2) * pot2(x, n / 2);
    return pot2(x, n / 2) * pot2(x, n / 2) * x;
}

// T(n) = T(n-1) + T(n-2) + Θ(1): exponencial
long long fib(int n) {
    ++crides;
    if (n < 2) return n;
    return fib(n - 1) + fib(n - 2);
}

// Mergesort: T(n) = 2T(n/2) + Θ(n): Θ(n log n)
// Pre: 0 <= e <= d <= v.size(). Post: v[e..d-1] està ordenat (amb els mateixos elements).
void ordena(vector<int>& v, int e, int d) {
    if (d - e <= 1) return;
    int m = (e + d) / 2;
    ordena(v, e, m);
    ordena(v, m, d);
    vector<int> aux;
    int i = e, j = m;
    while (i < m and j < d) {
        if (v[i] <= v[j]) aux.push_back(v[i++]);
        else aux.push_back(v[j++]);
    }
    while (i < m) aux.push_back(v[i++]);
    while (j < d) aux.push_back(v[j++]);
    for (int k = 0; k < int(aux.size()); ++k) v[e + k] = aux[k];
}

long long visites;  // nodes recorreguts per alcada

int alcada(const BinTree<int>& a) {
    if (a.empty()) return 0;
    ++visites;
    return 1 + max(alcada(a.left()), alcada(a.right()));
}

// Θ(n²) en el cas pitjor: crida alcada a cada node.
bool equilibrat_lent(const BinTree<int>& a) {
    if (a.empty()) return true;
    bool ee = equilibrat_lent(a.left());
    bool ed = equilibrat_lent(a.right());
    int dif = alcada(a.left()) - alcada(a.right());
    return ee and ed and dif >= -1 and dif <= 1;
}

int main() {
    crides = 0;
    cout << pot1(1, 1000000) << ' ';
    cout << crides << ' ';
    crides = 0;
    pot2(1, 1024);
    cout << crides << endl;
    for (int n : {10, 20, 30}) {
        crides = 0;
        long long f = fib(n);
        cout << f << ':' << crides << ' ';
    }
    cout << endl;
    vector<int> v = {5, 2, 9, 1, 5, 6, 0};
    ordena(v, 0, v.size());
    for (int x : v) cout << x << ' ';
    cout << endl;
    BinTree<int> a(1, BinTree<int>(2, BinTree<int>(4), BinTree<int>()), BinTree<int>(3));
    BinTree<int> b(1, BinTree<int>(2, BinTree<int>(4), BinTree<int>()), BinTree<int>());
    cout << equilibrat_lent(a) << equilibrat_lent(b) << endl;
    // Una línia de 100 nodes: 0 + 1 + ... + 99 = 4950 nodes recorreguts per alcada.
    BinTree<int> linia;
    for (int i = 0; i < 100; ++i) linia = BinTree<int>(i, linia, BinTree<int>());
    visites = 0;
    cout << equilibrat_lent(linia) << ' ' << visites << endl;
}
