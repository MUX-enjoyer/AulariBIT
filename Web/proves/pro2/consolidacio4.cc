// Consolidació del tema 4: exercicis d'examen de disseny iteratiu.
#include <iostream>
#include <vector>
using namespace std;

// Pre: cert. Post: retorna quantes posicions i >= 2 compleixen v[i] = v[i-1] + v[i-2].
int fibonaccis(const vector<int>& v) {
    int n = 0;
    int i = 2;
    // Inv: 2 <= i <= max(2, v.size()), n = nombre de j amb 2 <= j < i i v[j] = v[j-1] + v[j-2]
    // Fita: max(2, v.size()) - i
    while (i < int(v.size())) {
        if (v[i] == v[i - 1] + v[i - 2]) ++n;
        ++i;
    }
    return n;
}

// Pre: cert. Post: retorna si v està ordenat de petit a gran.
bool es_ordenat(const vector<int>& v) {
    int i = 1;
    bool ordenat = true;
    // Inv: 1 <= i <= max(1, v.size()), per a tot j amb 1 <= j < i, v[j-1] <= v[j];
    //      si no ordenat, i < v.size() i v[i-1] > v[i]
    // Fita: v.size() - i, més 1 si ordenat
    while (i < int(v.size()) and ordenat) {
        if (v[i - 1] > v[i]) ordenat = false;
        else ++i;
    }
    return ordenat;
}

// Pre: n >= 0. Post: retorna la suma de les xifres de n.
int suma_xifres(int n) {
    int s = 0;
    int m = n;
    // Inv: m >= 0, s + (suma de xifres de m) = suma de xifres de n
    // Fita: m
    while (m > 0) {
        s += m % 10;
        m /= 10;
    }
    return s;
}

// Pre: cert. Post: retorna la posició de l'últim element parell de v, o -1 si no n'hi ha.
int ultim_parell(const vector<int>& v) {
    int i = int(v.size()) - 1;
    bool trobat = false;
    // Inv: -1 <= i < v.size(), cap element de v[i+1..] és parell;
    //      si trobat, i >= 0 i v[i] és parell
    // Fita: i + 1, més 1 si no trobat
    while (i >= 0 and not trobat) {
        if (v[i] % 2 == 0) trobat = true;
        else --i;
    }
    return i;  // si no l'ha trobat, i = -1
}

// Pre: v està ordenat de petit a gran.
// Post: retorna la primera posició i tal que v[i] >= x, o v.size().
int primer_no_menor(const vector<int>& v, int x) {
    int esq = 0, dre = v.size();
    // Inv: 0 <= esq <= dre <= v.size(), v[0..esq-1] < x, v[dre..] >= x
    while (esq < dre) {
        int mig = (esq + dre) / 2;
        if (v[mig] < x) esq = mig + 1;
        else dre = mig;
    }
    return esq;
}

// Pre: v està ordenat de petit a gran. Post: retorna quantes vegades surt x a v.
int aparicions(const vector<int>& v, int x) {
    return primer_no_menor(v, x + 1) - primer_no_menor(v, x);
}

// Exercici «Creixent fins al zero»: el programa del capítol, com a funció.
// Llegeix una seqüència sencera de l'entrada; si para abans, es descarta el que en queda.
void creixent_fins_zero() {
    int anterior = 0;
    int x;
    cin >> x;
    bool creixent = true;
    // Inv: els valors llegits abans de x són estrictament creixents i anterior és l'últim
    //      (0 si encara no n'hi ha cap); si no creixent, x != 0 i x <= anterior
    // Fita: valors que queden per llegir fins al 0, més 1 si creixent
    while (x != 0 and creixent) {
        if (x <= anterior) creixent = false;
        else {
            anterior = x;
            cin >> x;
        }
    }
    if (creixent) cout << "si" << endl;
    else cout << "no" << endl;
    while (x != 0) cin >> x;
}

int main() {
    for (int k = 0; k < 4; ++k) creixent_fins_zero();
    cout << fibonaccis({1, 1, 2, 3, 4, 7, 11}) << ' ' << fibonaccis({5}) << endl;
    cout << es_ordenat({1, 2, 2, 5}) << es_ordenat({1, 3, 2}) << es_ordenat({}) << endl;
    cout << suma_xifres(9075) << ' ' << suma_xifres(0) << endl;
    cout << ultim_parell({4, 1, 6, 3, 5}) << ' ' << ultim_parell({1, 3}) << ' ' << ultim_parell({}) << endl;
    vector<int> v = {1, 2, 2, 2, 5, 7, 7};
    cout << aparicions(v, 2) << ' ' << aparicions(v, 7) << ' ' << aparicions(v, 3) << ' ' << aparicions(v, 9) << endl;
}
