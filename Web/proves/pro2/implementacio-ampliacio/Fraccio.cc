#include "Fraccio.hh"

Fraccio::Fraccio() {
    _num = 0;
    _den = 1;
}

Fraccio::Fraccio(int num, int den) {
    _num = num;
    _den = den;
    simplifica();
}

void Fraccio::suma(const Fraccio& f) {
    _num = _num * f._den + f._num * _den;
    _den = _den * f._den;
    simplifica();
}

void Fraccio::multiplica(const Fraccio& f) {
    _num *= f._num;
    _den *= f._den;
    simplifica();
}

void Fraccio::inverteix() {
    int aux = _num;
    _num = _den;
    _den = aux;
    simplifica();  // si el numerador era negatiu, ara ho és el denominador
}

int Fraccio::numerador() const {
    return _num;
}

int Fraccio::denominador() const {
    return _den;
}

bool Fraccio::es_igual(const Fraccio& f) const {
    // Com que totes dues compleixen l'invariant, n'hi ha prou de comparar els atributs.
    return _num == f._num and _den == f._den;
}

double Fraccio::valor() const {
    return double(_num) / _den;
}

int Fraccio::mcd(int a, int b) {
    if (a < 0) a = -a;
    if (b < 0) b = -b;
    while (b != 0) {
        int r = a % b;
        a = b;
        b = r;
    }
    return a;
}

void Fraccio::simplifica() {
    if (_den < 0) {
        _num = -_num;
        _den = -_den;
    }
    int d = mcd(_num, _den);
    _num /= d;
    _den /= d;
}
