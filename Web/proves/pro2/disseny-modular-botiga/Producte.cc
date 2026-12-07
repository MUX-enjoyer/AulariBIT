#include "Producte.hh"

Producte::Producte(const string& nom, int preu) {
    _nom = nom;
    _preu = preu;
}

string Producte::nom() const {
    return _nom;
}

int Producte::preu() const {
    return _preu;
}

void Producte::rebaixa(int percentatge) {
    _preu = _preu * (100 - percentatge) / 100;
}
