// Mòdul de dades: la cistella de la compra. Fa servir Producte.
#ifndef CISTELLA_HH
#define CISTELLA_HH

#include <vector>
#include "Producte.hh"
using namespace std;

class Cistella {
public:
    // Pre: cert. Post: crea una cistella buida.
    Cistella();

    // Pre: quantitat > 0.
    // Post: s'han afegit a la cistella aquestes unitats del producte p.
    void afegeix(const Producte& p, int quantitat);

    // Pre: cert. Post: retorna el nombre total d'unitats de la cistella.
    int unitats() const;

    // Pre: cert. Post: retorna el preu total de la cistella, en cèntims.
    int total() const;

private:
    vector<Producte> _productes;
    vector<int> _quantitats;  // _quantitats[i] són les unitats de _productes[i]
};

#endif
