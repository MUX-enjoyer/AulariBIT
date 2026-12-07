#include <iostream>
#include <string>
#include <vector>
using namespace std;

struct Alumne {
    string nom;
    double nota;
};

struct Punt {
    int x, y;
};

int factorial(int n);

// Pre: v no és buit.
// Post: retorna quants punts de v tenen la x més gran.
int quants_a_la_maxima(const vector<Punt>& v) {
    int mx = v[0].x;
    for (const Punt& p : v)
        if (p.x > mx) mx = p.x;
    int n = 0;
    for (const Punt& p : v)
        if (p.x == mx) ++n;
    return n;
}

void posa_zeros(vector<int>& v) {
    for (int& x : v) x = 0;
}

int main() {
    Alumne a = {"anna", 7.5};
    cout << a.nom << ' ' << a.nota << endl;
    vector<Alumne> classe = {{"anna", 7.5}, {"biel", 4}};
    cout << classe.size() << endl;

    vector<vector<int>> m(2, vector<int>(3, 0));
    m[1][2] = 5;
    cout << m[1][2] << ' ' << m[0][0] << endl;

    vector<Punt> v = {{1, 2}, {5, 0}, {5, 3}, {2, 2}};
    cout << quants_a_la_maxima(v) << endl;
    vector<vector<int>> id(3, vector<int>(3, 0));
    for (int i = 0; i < 3; ++i) id[i][i] = 1;
    cout << id[0][0] << id[0][1] << id[2][2] << endl;

    vector<int> w = {1, 2, 3};
    posa_zeros(w);
    cout << w[0] + w[1] + w[2] << endl;

    for (int i = 0; i < int(w.size()); ++i) cout << w[i];
    cout << endl;
    cout << factorial(5) << endl;
}

int factorial(int n) {
    int f = 1;
    for (int i = 2; i <= n; ++i) f *= i;
    return f;
}
