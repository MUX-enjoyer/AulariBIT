#include <iostream>
#include <string>
#include "Cua.hh"
#include "Pila.hh"
#include "PilaIter.hh"
using namespace std;

// Pre: cert. Post: escriu p del cim al fons (p és una còpia: l'original no canvia).
void escriu(Pila<int> p) {
    while (not p.empty()) {
        cout << p.top() << ' ';
        p.pop();
    }
    cout << endl;
}

int main() {
    Pila<int> p;
    for (int x : {3, 7, 1}) p.push(x);
    cout << p.top() << ' ' << p.size() << endl;
    Pila<int> q = p;   // còpia
    q.pop();
    q.push(9);
    escriu(p);
    escriu(q);
    p = q;             // assignació
    p = p;             // autoassignació: no ha de fer res
    escriu(p);
    p.pop();
    p.pop();
    p.pop();
    cout << p.empty() << ' ' << q.size() << endl;

    Cua<string> c;
    c.push("Anna");
    c.push("Biel");
    c.push("Carla");
    cout << c.front() << ' ' << c.back() << ' ' << c.size() << endl;
    Cua<string> d = c;
    c.pop();
    c.pop();
    c.pop();
    cout << c.empty() << ' ' << d.front() << ' ' << d.size() << endl;
    c.push("Dani");  // després de buidar-se, _ultim ha de tornar a funcionar
    cout << c.front() << ' ' << c.back() << endl;
    c = d;
    while (not c.empty()) {
        cout << c.front() << ' ';
        c.pop();
    }
    cout << endl;
    Cua<string> e, f;
    f.push("X");
    e.concatena(f);
    e.concatena(f);
    f.push("Y");
    f.push("Z");
    e.concatena(f);
    cout << e.size() << f.size() << ' ' << e.front() << e.back() << endl;

    // La còpia iterativa aguanta piles molt grans.
    PilaIter<int> gran;
    for (int i = 0; i < 1000000; ++i) gran.push(i);
    PilaIter<int> copia = gran;
    gran.push(-1);
    cout << copia.size() << ' ' << copia.top() << ' ' << gran.size() << endl;
}
