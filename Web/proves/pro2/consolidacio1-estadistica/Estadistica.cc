#include "Estadistica.hh"

Estadistica::Estadistica() {
    _n = 0;
    _suma = 0;
    _max = 0;
    _aprovats = 0;
}

void Estadistica::afegeix(double nota) {
    if (_n == 0 or nota > _max) _max = nota;
    ++_n;
    _suma += nota;
    if (nota >= 5) ++_aprovats;
}

int Estadistica::quantitat() const {
    return _n;
}

double Estadistica::mitjana() const {
    return _suma / _n;
}

double Estadistica::maxima() const {
    return _max;
}

int Estadistica::aprovats() const {
    return _aprovats;
}
