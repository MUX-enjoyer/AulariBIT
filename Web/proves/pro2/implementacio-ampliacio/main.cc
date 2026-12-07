#include <iostream>
#include "Fraccio.hh"
#include "OperacionsFraccio.hh"
using namespace std;

int main() {
    Fraccio f(2, 3);
    cout << potencia(f, 3) << endl;
    cout << potencia(f, 0) << endl;
    cout << mes_petita(Fraccio(1, 3), Fraccio(1, 2)) << ' ' << mes_petita(Fraccio(-1, 2), Fraccio(-2, 3)) << endl;
    cout << Fraccio(10, 5) << ' ' << Fraccio(-3, 9) << endl;
}
