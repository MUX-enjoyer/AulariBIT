#include <iostream>
#include "Llista.hh"
using namespace std;

void escriu(Llista<int>& l) {
    for (Llista<int>::iterador it = l.begin(); it != l.end(); ++it) cout << *it << ' ';
    cout << '(' << l.size() << ')' << endl;
}

// Pre: cert. Post: s'han esborrat de l tots els elements parells.
void esborra_parells(Llista<int>& l) {
    Llista<int>::iterador it = l.begin();
    while (it != l.end()) {
        if (*it % 2 == 0) it = l.erase(it);
        else ++it;
    }
}

int main() {
    Llista<int> l;
    for (int x : {5, 8, 2}) l.push_back(x);
    Llista<int>::iterador it = l.begin();
    ++it;
    l.insert(it, 6);
    escriu(l);
    it = l.erase(it);
    cout << *it << endl;
    l.push_front(1);
    escriu(l);
    Llista<int> c = l;
    esborra_parells(c);
    escriu(c);
    escriu(l);
    Llista<int> m;
    m.push_back(10);
    m.push_back(20);
    it = l.begin();
    ++it;
    l.splice(it, m);
    escriu(l);
    escriu(m);
    cout << l.front() << ' ' << l.back() << endl;
    l.pop_back();
    l.pop_front();
    escriu(l);
    l = c;
    l = l;
    escriu(l);
    l.push_back(7);
    l.inverteix();
    escriu(l);
    Llista<int> w;
    for (int x : {5, 8, 2, 6}) w.push_back(x);
    it = w.begin();
    ++it;
    ++it;
    w.mou_al_davant(it);
    escriu(w);
    w.mou_al_davant(w.begin());
    w.mou_al_davant(--w.end());
    escriu(w);
    Llista<int> un;
    un.push_back(1);
    un.mou_al_davant(un.begin());
    escriu(un);
    Llista<int> buida;
    buida.inverteix();
    escriu(buida);
}
