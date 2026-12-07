// Mòdul de dades: un producte de la botiga.
#ifndef PRODUCTE_HH
#define PRODUCTE_HH

#include <string>
using namespace std;

class Producte {
public:
    // Pre: preu >= 0.
    // Post: crea un producte amb aquest nom i aquest preu (en cèntims).
    Producte(const string& nom, int preu);

    // Pre: cert. Post: retorna el nom del producte.
    string nom() const;

    // Pre: cert. Post: retorna el preu del producte, en cèntims.
    int preu() const;

    // Pre: 0 <= percentatge <= 100.
    // Post: el preu del producte ha baixat aquest percentatge (arrodonit avall).
    void rebaixa(int percentatge);

private:
    string _nom;
    int _preu;  // en cèntims, per no tenir problemes d'arrodoniment
};

#endif
