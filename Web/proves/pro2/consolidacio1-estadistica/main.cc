#include <iostream>
#include "Estadistica.hh"
using namespace std;

int main() {
    Estadistica e;
    double nota;
    while (cin >> nota) e.afegeix(nota);
    cout << e.quantitat() << ' ' << e.aprovats() << endl;
    if (e.quantitat() > 0) cout << e.mitjana() << ' ' << e.maxima() << endl;
}
