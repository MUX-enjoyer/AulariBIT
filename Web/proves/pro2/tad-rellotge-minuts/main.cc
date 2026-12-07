// Fa servir el TAD Rellotge només a través de la seva interfície.
// Funciona igual amb les dues implementacions.
#include <iostream>
#include "Rellotge.hh"
using namespace std;

// Pre: cert. Post: escriu r en format hh:mm.
void escriu(const Rellotge& r) {
    if (r.hora() < 10) cout << '0';
    cout << r.hora() << ':';
    if (r.minut() < 10) cout << '0';
    cout << r.minut() << endl;
}

// Pre: cert.
// Post: retorna quants minuts han de passar perquè a marqui el mateix que b.
int minuts_fins(const Rellotge& a, const Rellotge& b) {
    int ma = a.hora() * 60 + a.minut();
    int mb = b.hora() * 60 + b.minut();
    return (mb - ma + 1440) % 1440;
}

int main() {
    Rellotge r(23, 58);
    escriu(r);
    r.avanca_minut();
    r.avanca_minut();
    escriu(r);
    r.avanca(135);
    escriu(r);
    Rellotge classe(8, 0);
    cout << r.abans_que(classe) << ' ' << classe.abans_que(r) << endl;
    cout << minuts_fins(r, classe) << ' ' << minuts_fins(classe, r) << endl;
}
