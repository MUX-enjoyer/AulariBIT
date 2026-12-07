// Llistes, exercicis: esborrar dins d'un recorregut i inserir després de cada element.
#include <iostream>
#include <list>
using namespace std;

void escriu(const list<int>& l) {
    for (int x : l) cout << x << ' ';
    cout << endl;
}

// Pre: cert. Post: s'han esborrat de l tots els elements parells.
void esborra_parells(list<int>& l) {
    list<int>::iterator it = l.begin();
    while (it != l.end()) {
        if (*it % 2 == 0) it = l.erase(it);  // erase ja ens deixa al següent
        else ++it;
    }
}

// Pre: l = [a1, ..., an]. Post: l = [a1, a1, a2, a2, ..., an, an].
void duplica(list<int>& l) {
    for (list<int>::iterator it = l.begin(); it != l.end(); ++it) {
        l.insert(it, *it);  // insereix una còpia davant; it continua al mateix element
    }
}

// Pre: 0 <= k <= l.size().
// Post: retorna un iterador a l'element de la posició k (end() si k = l.size()).
list<int>::iterator posicio(list<int>& l, int k) {
    list<int>::iterator it = l.begin();
    for (int i = 0; i < k; ++i) ++it;
    return it;
}

int main() {
    list<int> l = {4, 7, 2, 2, 9, 6, 1};
    esborra_parells(l);
    escriu(l);
    duplica(l);
    escriu(l);
    l.insert(posicio(l, 2), 0);
    escriu(l);
    list<int> buida;
    esborra_parells(buida);
    duplica(buida);
    escriu(buida);
}
