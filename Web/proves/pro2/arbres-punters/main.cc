#include <iostream>
#include "Arbre.hh"
using namespace std;

// Pre: a = A. Post: escriu A en preordre, amb . per als buits; a queda igual que A.
void escriu(Arbre<int>& a) {
    if (a.empty()) cout << ". ";
    else {
        int x = a.value();
        cout << x << ' ';
        Arbre<int> e, d;
        a.fills(e, d);
        escriu(e);
        escriu(d);
        a.planta(x, e, d);  // el tornem a deixar com era
    }
}

// Pre: cert. Post: retorna una fulla amb valor x.
Arbre<int> fulla(int x) {
    Arbre<int> f, e, d;
    f.planta(x, e, d);
    return f;
}

int main() {
    // (5 (3 1 4) (8 . 9))
    Arbre<int> u = fulla(1), q = fulla(4), n = fulla(9), buit;
    Arbre<int> t3, t8, a;
    t3.planta(3, u, q);
    t8.planta(8, buit, n);
    a.planta(5, t3, t8);
    cout << t3.empty() << t8.empty() << ' ' << a.mida() << ' ' << a.alcada() << ' ' << a.fulles() << endl;
    escriu(a);
    cout << endl;
    Arbre<int> b = a;
    b.suma(10);
    b.mirall();
    escriu(b);
    cout << endl;
    escriu(a);
    cout << endl;
    Arbre<int> f1, f2, e, d, c;
    f1.planta(1, e, d);
    f2.planta(2, e, d);
    c.planta(3, f1, f2);
    Arbre<int> g = c;
    Arbre<int> x, y;
    g.fills(x, y);
    cout << c.mida() << g.empty() << x.mida() << y.mida() << f1.empty() << endl;
    b = a;
    b.poda(2);
    escriu(b);
    cout << endl;
    b = a;
    b = b;
    escriu(b);
    cout << endl;
    b = a;
    b.esborra_fulles();
    escriu(b);
    cout << endl;
    b.esborra_fulles();
    b.esborra_fulles();
    b.esborra_fulles();
    escriu(b);
    cout << b.empty() << endl;
}
