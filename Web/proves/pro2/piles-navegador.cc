// Piles, exercici: els botons «enrere» i «endavant» d'un navegador amb dues piles.
#include <iostream>
#include <stack>
#include <string>
using namespace std;

class Navegador {
    string actual;
    stack<string> enrere;    // pàgines anteriors; la més recent al cim
    stack<string> endavant;  // pàgines on pots tornar després d'anar enrere

public:
    // Pre: cert. Post: un navegador a la pàgina inici, sense historial.
    explicit Navegador(const string& inici) : actual(inici) {}

    // Pre: cert. Post: la pàgina actual és p; l'anterior queda a l'historial
    //      i ja no es pot anar endavant.
    void visita(const string& p) {
        enrere.push(actual);
        actual = p;
        endavant = stack<string>();  // buidem la pila
    }

    // Pre: cert. Post: si es podia, ha tornat a la pàgina anterior.
    void ves_enrere() {
        if (enrere.empty()) return;
        endavant.push(actual);
        actual = enrere.top();
        enrere.pop();
    }

    // Pre: cert. Post: si es podia, ha desfet l'últim «enrere».
    void ves_endavant() {
        if (endavant.empty()) return;
        enrere.push(actual);
        actual = endavant.top();
        endavant.pop();
    }

    // Pre: cert. Post: retorna la pàgina actual.
    string pagina() const { return actual; }
};

int main() {
    Navegador n("inici");
    string ordre;
    while (cin >> ordre) {
        if (ordre == "visita") {
            string p;
            cin >> p;
            n.visita(p);
        }
        else if (ordre == "enrere") n.ves_enrere();
        else n.ves_endavant();
        cout << n.pagina() << endl;
    }
}
