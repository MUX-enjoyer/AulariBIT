// Contenidors i classes genèriques: funcions i classes amb template.
#include <iostream>
#include <string>
#include <vector>
using namespace std;

// Pre: v no és buit.
// Post: retorna el valor més gran de v (T ha de tenir l'operador <).
template <class T>
T maxim(const vector<T>& v) {
    T m = v[0];
    for (const T& x : v) {
        if (m < x) m = x;
    }
    return m;
}

// Pre: cert. Post: retorna quantes vegades surt x a v (T ha de tenir l'operador ==).
template <class T>
int compta(const vector<T>& v, const T& x) {
    int n = 0;
    for (const T& y : v) {
        if (y == x) ++n;
    }
    return n;
}

// Guarda el mínim i el màxim dels valors que va rebent.
template <class T>
class MinMax {
public:
    // Pre: cert. Post: un MinMax que només ha vist x.
    explicit MinMax(const T& x) : _min(x), _max(x) {}

    // Pre: cert. Post: el MinMax també ha vist x.
    void afegeix(const T& x) {
        if (x < _min) _min = x;
        if (_max < x) _max = x;
    }

    // Pre: cert. Post: retorna el valor més petit que ha vist.
    const T& minim() const { return _min; }

    // Pre: cert. Post: retorna el valor més gran que ha vist.
    const T& maxim() const { return _max; }

private:
    T _min, _max;
};

int main() {
    vector<int> v = {3, 8, 1, 8, 5};
    vector<string> w = {"pera", "poma", "kiwi", "poma"};
    cout << maxim(v) << ' ' << maxim(w) << endl;
    cout << compta(v, 8) << ' ' << compta(w, string("poma")) << ' ' << compta(w, string("figa")) << endl;

    MinMax<int> mm(5);
    for (int x : {9, -2, 7}) mm.afegeix(x);
    cout << mm.minim() << ' ' << mm.maxim() << endl;

    MinMax<string> ms("mar");
    ms.afegeix("cel");
    ms.afegeix("terra");
    cout << ms.minim() << ' ' << ms.maxim() << endl;
}
