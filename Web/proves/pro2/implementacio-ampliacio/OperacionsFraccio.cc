#include "OperacionsFraccio.hh"

Fraccio potencia(const Fraccio& f, int n) {
    Fraccio r(1, 1);
    for (int i = 0; i < n; ++i) r.multiplica(f);
    return r;
}

bool mes_petita(const Fraccio& a, const Fraccio& b) {
    // Els denominadors són positius: a/b < c/d si i només si a*d < c*b.
    return a.numerador() * b.denominador() < b.numerador() * a.denominador();
}

ostream& operator<<(ostream& os, const Fraccio& f) {
    os << f.numerador();
    if (f.denominador() != 1) os << '/' << f.denominador();
    return os;
}
