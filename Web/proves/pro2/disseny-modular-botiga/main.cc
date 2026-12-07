// Programa principal: fa servir Producte i Cistella, però no sap com estan fets per dins.
#include <iostream>
#include "Producte.hh"
#include "Cistella.hh"
using namespace std;

int main() {
    Producte pa("pa", 120);
    Producte llet("llet", 95);
    llet.rebaixa(20);  // 95 * 80 / 100 = 76

    Cistella c;
    c.afegeix(pa, 2);
    c.afegeix(llet, 3);
    cout << c.unitats() << " unitats" << endl;
    cout << "Total: " << c.total() << " cèntims" << endl;
}
