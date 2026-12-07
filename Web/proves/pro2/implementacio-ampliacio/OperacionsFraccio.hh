// Ampliació del TAD Fraccio sense tocar-lo (solució 2): operacions de fora de la classe.
#ifndef OPERACIONS_FRACCIO_HH
#define OPERACIONS_FRACCIO_HH

#include <iostream>
#include "Fraccio.hh"
using namespace std;

// Pre: n >= 0. Post: retorna f elevada a n.
Fraccio potencia(const Fraccio& f, int n);

// Pre: cert. Post: retorna si a és més petita que b.
bool mes_petita(const Fraccio& a, const Fraccio& b);

// Pre: cert. Post: escriu f a os en format num/den (o només num si den = 1).
ostream& operator<<(ostream& os, const Fraccio& f);

#endif
