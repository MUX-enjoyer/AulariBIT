// Diccionaris: recompte de vots amb un map.
#include <iostream>
#include <map>
#include <string>
using namespace std;

int main() {
    map<string, int> vots;  // candidat -> nombre de vots
    string nom;
    while (cin >> nom) ++vots[nom];  // si nom no hi és, es crea amb 0 i passa a 1

    // Recorregut en ordre alfabètic de clau
    for (map<string, int>::const_iterator it = vots.begin(); it != vots.end(); ++it) {
        cout << it->first << ": " << it->second << endl;
    }

    // El guanyador: el primer en ordre alfabètic dels que tenen més vots
    map<string, int>::const_iterator millor = vots.begin();
    for (map<string, int>::const_iterator it = vots.begin(); it != vots.end(); ++it) {
        if (it->second > millor->second) millor = it;
    }
    if (millor != vots.end()) cout << "Guanya " << millor->first << endl;
}
