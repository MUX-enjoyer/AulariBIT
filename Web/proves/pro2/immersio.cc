// Immersió i generalització: afebliment de la postcondició i reforçament de la precondició.
#include <iostream>
#include <vector>
#include "BinTree.hh"
using namespace std;

// --- Afebliment de la postcondició ---

// Pre: 0 <= i <= v.size(). Post: retorna la suma de v[0..i-1].
int suma_fins(const vector<int>& v, int i) {
    if (i == 0) return 0;
    return suma_fins(v, i - 1) + v[i - 1];  // HI: suma de v[0..i-2]
}

// Pre: cert. Post: retorna la suma dels elements de v.
int suma(const vector<int>& v) {
    return suma_fins(v, v.size());
}

// --- Reforçament de la precondició ---

// Pre: 0 <= i <= v.size(), s = suma de v[0..i-1].
// Post: retorna la suma de tots els elements de v.
int suma_acum(const vector<int>& v, int i, int s) {
    if (i == int(v.size())) return s;
    return suma_acum(v, i + 1, s + v[i]);
}

// Pre: cert. Post: retorna la suma dels elements de v.
int suma2(const vector<int>& v) {
    return suma_acum(v, 0, 0);
}

// --- Una acció ---

// Pre: v = V, 0 <= i <= j < v.size(), o bé i > j.
// Post: v[i..j] és V[i..j] al revés; la resta de v no canvia.
void inverteix(vector<int>& v, int i, int j) {
    if (i < j) {
        swap(v[i], v[j]);
        inverteix(v, i + 1, j - 1);
    }
}

// --- Exercicis ---

// Pre: 1 <= i <= v.size(). Post: retorna la posició del primer màxim de v[0..i-1].
int pos_maxim(const vector<int>& v, int i) {
    if (i == 1) return 0;
    int p = pos_maxim(v, i - 1);  // HI: primer màxim de v[0..i-2]
    if (v[i - 1] > v[p]) return i - 1;
    return p;
}

// Pre: u.size() = v.size(), 0 <= i <= u.size(), s = suma de u[k]*v[k] per a 0 <= k < i.
// Post: retorna el producte escalar de u i v.
int escalar(const vector<int>& u, const vector<int>& v, int i, int s) {
    if (i == int(u.size())) return s;
    return escalar(u, v, i + 1, s + u[i] * v[i]);
}

// Pre: p >= 1 és la profunditat de l'arrel de a dins de l'arbre original.
// Post: retorna la suma dels valors de a que són a una profunditat parella.
int suma_parells(const BinTree<int>& a, int p) {
    if (a.empty()) return 0;
    int s = suma_parells(a.left(), p + 1) + suma_parells(a.right(), p + 1);
    if (p % 2 == 0) s += a.value();
    return s;
}

// Pre: 0 <= i <= p.size(), i <= s.size(), p[0..i-1] = s[0..i-1].
// Post: retorna si p és un prefix de s.
bool es_prefix(const string& p, const string& s, int i) {
    if (i == int(p.size())) return true;
    if (i == int(s.size()) or p[i] != s[i]) return false;
    return es_prefix(p, s, i + 1);
}

int main() {
    vector<int> v = {4, 1, 7, 3, 8};
    cout << suma(v) << ' ' << suma2(v) << ' ' << suma(vector<int>()) << endl;
    inverteix(v, 0, v.size() - 1);
    for (int x : v) cout << x << ' ';
    cout << endl;
    cout << pos_maxim({3, 9, 2, 9}, 4) << ' ' << escalar({1, 2, 3}, {4, 5, 6}, 0, 0) << endl;
    // (5 (3 1 4) (8 . 9)): profunditat 2: 3 i 8
    BinTree<int> a(5, BinTree<int>(3, BinTree<int>(1), BinTree<int>(4)), BinTree<int>(8, BinTree<int>(), BinTree<int>(9)));
    cout << suma_parells(a, 1) << endl;
    cout << es_prefix("pro", "programa", 0) << es_prefix("pra", "programa", 0) << es_prefix("programes", "programa", 0) << es_prefix("", "x", 0) << endl;
}
