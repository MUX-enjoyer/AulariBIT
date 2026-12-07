// Esquemes de recorregut i de cerca sobre vectors, llistes i l'entrada.
#include <iostream>
#include <list>
#include <vector>
using namespace std;

// Recorregut d'un vector. Pre: v no és buit. Post: retorna la mitjana de v.
double mitjana(const vector<double>& v) {
    double s = 0;
    int i = 0;
    // Inv: 0 <= i <= v.size(), s = suma de v[0..i-1]
    while (i < int(v.size())) {
        s += v[i];
        ++i;
    }
    return s / v.size();
}

// Cerca en una llista. Pre: cert. Post: retorna si algun element de l és múltiple de k (k != 0).
bool hi_ha_multiple(const list<int>& l, int k) {
    list<int>::const_iterator it = l.begin();
    bool trobat = false;
    // Inv: cap element anterior a it és múltiple de k;
    //      si trobat, it != end() i *it és múltiple de k
    while (it != l.end() and not trobat) {
        if (*it % k == 0) trobat = true;
        else ++it;
    }
    return trobat;
}

// Cerca dicotòmica. Pre: v està ordenat de petit a gran.
// Post: retorna una posició de v on hi ha x, o -1 si x no hi és.
int dicotomica(const vector<int>& v, int x) {
    int esq = 0;
    int dre = int(v.size()) - 1;
    int pos = -1;
    // Inv: 0 <= esq <= dre + 1 <= v.size(), si x és a v, és a v[esq..dre];
    //      si pos != -1, v[pos] = x
    // Fita: dre - esq + 1, o 0 si pos != -1
    while (esq <= dre and pos == -1) {
        int mig = (esq + dre) / 2;
        if (v[mig] < x) esq = mig + 1;
        else if (v[mig] > x) dre = mig - 1;
        else pos = mig;
    }
    return pos;
}

// --- Exercicis ---

// Pre: cert. Post: retorna si v té dos elements consecutius iguals.
bool consecutius_iguals(const vector<int>& v) {
    int i = 1;
    bool trobat = false;
    // Inv: 1 <= i <= max(1, v.size()), cap j amb 1 <= j < i té v[j-1] = v[j];
    //      si trobat, v[i-1] = v[i]
    while (i < int(v.size()) and not trobat) {
        if (v[i - 1] == v[i]) trobat = true;
        else ++i;
    }
    return trobat;
}

// Pre: v està ordenat de petit a gran.
// Post: retorna la primera posició i tal que v[i] >= x, o v.size() si no n'hi ha cap.
int primer_no_menor(const vector<int>& v, int x) {
    int esq = 0;
    int dre = v.size();
    // Inv: 0 <= esq <= dre <= v.size(), v[0..esq-1] < x, v[dre..] >= x
    // Fita: dre - esq
    while (esq < dre) {
        int mig = (esq + dre) / 2;
        if (v[mig] < x) esq = mig + 1;
        else dre = mig;
    }
    return esq;
}

// Pre: v no és buit.
// Post: retorna la posició del primer element més gran que la suma de tots els anteriors,
//       o -1 si no n'hi ha cap. (El primer element es compara amb una suma de 0.)
int mes_gran_que_anteriors(const vector<int>& v) {
    int s = 0;
    int i = 0;
    bool trobat = false;
    // Inv: 0 <= i <= v.size(), s = suma de v[0..i-1],
    //      cap j < i té v[j] > suma de v[0..j-1]; si trobat, v[i] > s
    while (i < int(v.size()) and not trobat) {
        if (v[i] > s) trobat = true;
        else {
            s += v[i];
            ++i;
        }
    }
    int r = -1;
    if (trobat) r = i;
    return r;
}

int main() {
    cout << mitjana({2.5, 3.5, 6}) << endl;
    cout << hi_ha_multiple({5, 7, 9, 11}, 3) << hi_ha_multiple({5, 7, 11}, 3) << hi_ha_multiple({}, 3) << endl;
    vector<int> v = {1, 3, 4, 7, 9, 12, 15};
    cout << dicotomica(v, 9) << ' ' << dicotomica(v, 1) << ' ' << dicotomica(v, 15) << ' ' << dicotomica(v, 8) << ' ' << dicotomica({}, 3) << endl;
    cout << consecutius_iguals({1, 2, 2, 3}) << consecutius_iguals({1, 2, 3}) << consecutius_iguals({}) << endl;
    cout << primer_no_menor(v, 8) << ' ' << primer_no_menor(v, 0) << ' ' << primer_no_menor(v, 16) << ' ' << primer_no_menor({2, 2, 2}, 2) << endl;
    cout << mes_gran_que_anteriors({0, 0, 1, 1, 5}) << ' ' << mes_gran_que_anteriors({3, 1}) << ' ' << mes_gran_que_anteriors({0, -1}) << endl;

    // Recorregut de l'entrada: nombres fins a un 0. Escriu la mitjana i el tram creixent més llarg.
    int x;
    cin >> x;
    int n = 0, s = 0;
    int llarg = 0, actual = 0, anterior = 0;
    // Inv: n i s són la quantitat i la suma dels nombres llegits abans de x;
    //      actual és la llargada del tram creixent que acaba a l'anterior, i llarg la del més llarg
    while (x != 0) {
        ++n;
        s += x;
        if (actual > 0 and x > anterior) ++actual;
        else actual = 1;
        if (actual > llarg) llarg = actual;
        anterior = x;
        cin >> x;
    }
    if (n > 0) cout << double(s) / n << ' ' << llarg << endl;
}
