#include <iostream>
#include <vector>
#include "Fraccio.hh"
using namespace std;

// Pre: cert. Post: escriu f en format num/den.
void escriu(const Fraccio& f) {
    cout << f.numerador() << '/' << f.denominador() << endl;
}

// Pre: cert. Post: retorna la suma de tots els elements de v.
Fraccio suma_vector(const vector<Fraccio>& v) {
    Fraccio s;  // 0/1
    for (const Fraccio& f : v) s.suma(f);
    return s;
}

// Pre: cert. Post: retorna el producte de tots els elements de v (1/1 si és buit).
Fraccio producte(const vector<Fraccio>& v) {
    Fraccio p(1, 1);
    for (const Fraccio& f : v) p.multiplica(f);
    return p;
}

int main() {
    Fraccio a(6, 8);       // es guarda com 3/4
    Fraccio b(1, -2);      // es guarda com -1/2
    escriu(a);
    escriu(b);
    a.suma(b);             // 3/4 - 1/2 = 1/4
    escriu(a);
    Fraccio c = a;         // còpia
    c.inverteix();         // 4/1
    escriu(c);
    escriu(a);             // a no ha canviat
    cout << a.es_igual(Fraccio(2, 8)) << endl;
    cout << Fraccio::mcd(12, 18) << endl;
    vector<Fraccio> v = {Fraccio(1, 2), Fraccio(1, 3), Fraccio(1, 6)};
    escriu(suma_vector(v));
    Fraccio d(3, 5);
    d.multiplica(Fraccio(-10, 9));
    escriu(d);
    cout << d.valor() << endl;
    escriu(producte({Fraccio(1, 2), Fraccio(2, 3), Fraccio(3, 4)}));
    escriu(producte({}));
}
