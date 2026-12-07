#include "Interval.hh"

Interval::Interval(int x, int y) {
    if (x <= y) {
        _a = x;
        _b = y;
    }
    else {
        _a = y;
        _b = x;
    }
}

int Interval::inici() const {
    return _a;
}

int Interval::fi() const {
    return _b;
}

int Interval::longitud() const {
    return _b - _a + 1;  // gràcies a l'invariant, mai no és negativa
}

bool Interval::conte(int x) const {
    return _a <= x and x <= _b;
}

bool Interval::es_solapa(const Interval& i) const {
    return _a <= i._b and i._a <= _b;
}

void Interval::uneix(const Interval& i) {
    if (i._a < _a) _a = i._a;
    if (i._b > _b) _b = i._b;
}

Interval Interval::interseccio(const Interval& i) const {
    int a = _a > i._a ? _a : i._a;  // el més gran dels inicis
    int b = _b < i._b ? _b : i._b;  // el més petit dels finals
    return Interval(a, b);
}
