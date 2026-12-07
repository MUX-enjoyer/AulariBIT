#include <iostream>
#include <vector>
#include <cmath>
#include <algorithm>
using namespace std;

// Pre: cert.
// Post: retorna la suma dels elements de v.
int suma(const vector<int>& v) {
    int s = 0;
    for (int x : v) s += x;
    return s;
}

// Pre: v no és buit.
// Post: retorna la mitjana dels elements de v.
double mitjana(const vector<int>& v) {
    return double(suma(v)) / v.size();
}

// Pre: cert.
// Post: tots els elements de v s'han multiplicat per k.
void escala(vector<int>& v, int k) {
    for (int& x : v) x *= k;
}

int main() {
    int n;
    cin >> n;
    vector<int> v(n);
    for (int i = 0; i < n; ++i) cin >> v[i];

    sort(v.begin(), v.end());
    cout << "Ordenat:";
    for (int x : v) cout << ' ' << x;
    cout << endl;

    cout << "Suma: " << suma(v) << endl;
    cout << "Mitjana: " << mitjana(v) << endl;

    escala(v, 2);
    cout << "Doble del maxim: " << v[n - 1] << endl;
    cout << "Arrel de la suma: " << sqrt(suma(v)) << endl;
}
