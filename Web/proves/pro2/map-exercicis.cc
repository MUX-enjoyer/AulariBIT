// Diccionaris: exercicis del capítol.
#include <iostream>
#include <list>
#include <map>
#include <set>
#include <string>
using namespace std;

// Pre: cert.
// Post: retorna un map que associa a cada nota les persones que la tenen,
//       en ordre alfabètic.
map<int, list<string>> per_nota(const map<string, int>& notes) {
    map<int, list<string>> r;
    for (map<string, int>::const_iterator it = notes.begin(); it != notes.end(); ++it) {
        r[it->second].push_back(it->first);  // com que notes va en ordre de nom, cada llista també
    }
    return r;
}

// Pre: cert. Post: retorna els elements que surten a totes dues llistes, sense repetits i ordenats.
set<int> comuns(const list<int>& a, const list<int>& b) {
    set<int> sa(a.begin(), a.end());  // els elements d'a, sense repetits
    set<int> r;
    for (int x : b) {
        if (sa.count(x) == 1) r.insert(x);
    }
    return r;
}

// Pre: cert. Post: s'han esborrat de m totes les entrades amb valor 0.
void esborra_zeros(map<string, int>& m) {
    map<string, int>::iterator it = m.begin();
    while (it != m.end()) {
        if (it->second == 0) it = m.erase(it);
        else ++it;
    }
}

// Pre: cert. Post: retorna la nota de nom, o -1 si no hi és (sense modificar notes).
int nota_de(const map<string, int>& notes, const string& nom) {
    map<string, int>::const_iterator it = notes.find(nom);
    if (it == notes.end()) return -1;
    return it->second;
}

int main() {
    // Què escriu?
    map<string, int> m;
    m["gat"] = 3;
    m["ase"] = 5;
    m.insert({"gat", 10});
    m["bou"];
    cout << m.size() << ' ' << m["gat"] << ' ' << m.count("cabra") << ' ' << m.size() << endl;
    for (auto it = m.begin(); it != m.end(); ++it) cout << it->first << '=' << it->second << ' ';
    cout << endl;

    esborra_zeros(m);
    cout << m.size() << endl;

    map<string, int> notes = {{"Pol", 7}, {"Aina", 9}, {"Martí", 7}, {"Berta", 5}, {"Ona", 9}};
    map<int, list<string>> r = per_nota(notes);
    for (const auto& p : r) {
        cout << p.first << ':';
        for (const string& s : p.second) cout << ' ' << s;
        cout << endl;
    }
    cout << nota_de(notes, "Ona") << ' ' << nota_de(notes, "Xavi") << ' ' << notes.size() << endl;

    set<int> c = comuns({4, 1, 7, 4, 9}, {9, 2, 4, 4, 3});
    for (int x : c) cout << x << ' ';
    cout << endl;
}
