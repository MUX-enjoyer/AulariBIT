// Especificació pre/post: dues implementacions que compleixen la mateixa especificació.
#include <iostream>
#include <vector>
using namespace std;

// Pre: v no és buit.
// Post: retorna una posició i de v tal que v[i] és el valor més gran de v.
int posicio_maxim_1(const vector<int>& v) {
    int pos = 0;
    for (int i = 1; i < int(v.size()); ++i) {
        if (v[i] > v[pos]) pos = i;  // amb > ens quedem el primer màxim
    }
    return pos;
}

// Mateixa especificació.
int posicio_maxim_2(const vector<int>& v) {
    int pos = int(v.size()) - 1;
    for (int i = int(v.size()) - 2; i >= 0; --i) {
        if (v[i] > v[pos]) pos = i;  // recorrem de dreta a esquerra: ens quedem l'últim màxim
    }
    return pos;
}

// Pre: v no és buit.
// Post: mn és el valor més petit de v i mx el més gran.
void min_max(const vector<int>& v, int& mn, int& mx) {
    mn = mx = v[0];
    for (int x : v) {
        if (x < mn) mn = x;
        if (x > mx) mx = x;
    }
}

// Pre: a = A i b = B.
// Post: a = B i b = A.
void intercanvia(int& a, int& b) {
    int aux = a;
    a = b;
    b = aux;
}

int main() {
    vector<int> v = {4, 9, 2, 9, 1};
    cout << posicio_maxim_1(v) << ' ' << posicio_maxim_2(v) << endl;
    int mn, mx;
    min_max(v, mn, mx);
    cout << mn << ' ' << mx << endl;
    int a = 3, b = 8;
    intercanvia(a, b);
    cout << a << ' ' << b << endl;
}
