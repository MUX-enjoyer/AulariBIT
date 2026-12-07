#include "Cistella.hh"

Cistella::Cistella() {}

void Cistella::afegeix(const Producte& p, int quantitat) {
    _productes.push_back(p);
    _quantitats.push_back(quantitat);
}

int Cistella::unitats() const {
    int n = 0;
    for (int q : _quantitats) n += q;
    return n;
}

int Cistella::total() const {
    int t = 0;
    for (int i = 0; i < int(_productes.size()); ++i) {
        t += _productes[i].preu() * _quantitats[i];
    }
    return t;
}
