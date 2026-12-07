// Recorreguts, cerques i modificació de llistes: els exemples i els exercicis del capítol.
#include <iostream>
#include <list>
#include <string>
using namespace std;

void escriu(const list<int>& l) {
    for (int x : l) cout << x << ' ';
    cout << endl;
}

// --- Recorreguts ---

// Pre: cert. Post: retorna la suma dels elements de l.
int suma(const list<int>& l) {
    int s = 0;
    for (list<int>::const_iterator it = l.begin(); it != l.end(); ++it) s += *it;
    return s;
}

// Pre: l = [a1, ..., an]. Post: l = [k*a1, ..., k*an].
void multiplica(list<int>& l, int k) {
    for (list<int>::iterator it = l.begin(); it != l.end(); ++it) *it *= k;
}

// --- Cerques ---

// Pre: cert. Post: retorna si hi ha algun element negatiu a l.
bool hi_ha_negatiu(const list<int>& l) {
    list<int>::const_iterator it = l.begin();
    while (it != l.end() and *it >= 0) ++it;
    return it != l.end();
}

// Pre: cert. Post: retorna la posició (començant per 0) de la primera aparició de x a l,
//      o -1 si no hi és.
int posicio(const list<int>& l, int x) {
    int pos = 0;
    list<int>::const_iterator it = l.begin();
    while (it != l.end() and *it != x) {
        ++it;
        ++pos;
    }
    if (it == l.end()) return -1;
    return pos;
}

// --- Modificar mentre es recorre ---

// Pre: l està ordenada de gran a petit.
// Post: s'hi ha afegit x i continua ordenada de gran a petit.
void insereix_ordenat(list<int>& l, int x) {
    list<int>::iterator it = l.begin();
    while (it != l.end() and *it > x) ++it;
    l.insert(it, x);
}

// --- Dos iteradors ---

// Pre: cert. Post: retorna si l es llegeix igual d'esquerra a dreta que de dreta a esquerra.
bool capicua(const list<int>& l) {
    list<int>::const_iterator ini = l.begin();
    list<int>::const_iterator fi = l.end();
    for (int i = 0; i < int(l.size()) / 2; ++i) {
        --fi;
        if (*ini != *fi) return false;
        ++ini;
    }
    return true;
}

// Mateixa especificació, sense fer servir size().
bool capicua2(const list<int>& l) {
    list<int>::const_iterator ini = l.begin();
    list<int>::const_iterator fi = l.end();
    while (ini != fi) {
        --fi;
        if (ini == fi) return true;      // senar: s'han trobat al mig
        if (*ini != *fi) return false;
        ++ini;
    }
    return true;                         // parell (o buida): s'han creuat
}

// --- Fusió ---

// Pre: a i b estan ordenades de petit a gran.
// Post: a conté tots els elements de a i de b, ordenats; b no canvia.
void fusiona(list<int>& a, const list<int>& b) {
    list<int>::iterator ia = a.begin();
    list<int>::const_iterator ib = b.begin();
    while (ia != a.end() and ib != b.end()) {
        if (*ib < *ia) {
            a.insert(ia, *ib);  // el de b va davant del de a
            ++ib;
        }
        else ++ia;
    }
    while (ib != b.end()) {     // si en queden a b, van al final (ia == a.end())
        a.insert(ia, *ib);
        ++ib;
    }
}

// --- Exercicis ---

// Pre: cert. Post: s'han esborrat els elements iguals a l'anterior: [1,1,2,1,1,1] -> [1,2,1].
void treu_repetits_seguits(list<int>& l) {
    if (l.empty()) return;
    list<int>::iterator ant = l.begin();
    list<int>::iterator it = ant;
    ++it;
    while (it != l.end()) {
        if (*it == *ant) it = l.erase(it);
        else {
            ant = it;
            ++it;
        }
    }
}

// Pre: l no és buida. Post: retorna quants elements de l són més grans que la mitjana.
int per_sobre_mitjana(const list<int>& l) {
    double mitjana = double(suma(l)) / l.size();
    int n = 0;
    for (int x : l) {
        if (x > mitjana) ++n;
    }
    return n;
}

// Pre: cert. Post: retorna una llista amb els elements positius de l, en el mateix ordre.
list<int> positius(const list<int>& l) {
    list<int> r;
    for (int x : l) {
        if (x > 0) r.push_back(x);
    }
    return r;
}

// Pre: l = [a1, ..., an]. Post: l = [an, ..., a1].
void inverteix(list<int>& l) {
    if (l.empty()) return;
    list<int>::iterator it = l.begin();
    ++it;  // el primer ja és a lloc: serà l'últim quan els altres passin davant
    while (it != l.end()) {
        l.push_front(*it);
        it = l.erase(it);
    }
}

int main() {
    escriu(positius({3, -1, 0, 5}));
    list<int> l = {3, 1, 4, 1, 5};
    cout << suma(l) << endl;
    multiplica(l, 2);
    escriu(l);
    cout << hi_ha_negatiu(l) << ' ' << hi_ha_negatiu({2, -1, 3}) << endl;
    cout << posicio(l, 8) << ' ' << posicio(l, 7) << endl;

    list<int> r = {90, 75, 75, 40};
    insereix_ordenat(r, 80);
    insereix_ordenat(r, 10);
    insereix_ordenat(r, 99);
    escriu(r);

    for (list<int> c : {list<int>{4, 8, 5, 8, 4}, list<int>{4, 8, 8, 4}, list<int>{7}, list<int>{}, list<int>{1, 2}, list<int>{1, 2, 3, 1}}) {
        cout << capicua(c) << capicua2(c) << ' ';
    }
    cout << endl;

    list<int> a = {1, 4, 4, 9};
    list<int> b = {2, 3, 4, 10, 12};
    fusiona(a, b);
    escriu(a);

    list<int> x = {1, 2, 3};
    list<int> y = {10, 20};
    list<int>::iterator it = x.begin();
    ++it;
    x.splice(it, y);  // [1, 10, 20, 2, 3], y buida, it continua al 2
    escriu(x);
    cout << y.size() << ' ' << *it << endl;

    list<int> rep = {1, 1, 2, 1, 1, 1, 3, 3};
    treu_repetits_seguits(rep);
    escriu(rep);
    cout << per_sobre_mitjana({1, 2, 3, 10}) << endl;
    list<int> inv = {1, 2, 3, 4};
    inverteix(inv);
    escriu(inv);
}
