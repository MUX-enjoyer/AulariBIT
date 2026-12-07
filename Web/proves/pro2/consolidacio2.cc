// Consolidació del tema 2: exercicis que barregen piles, cues, llistes i maps.
#include <iostream>
#include <list>
#include <map>
#include <queue>
#include <sstream>
#include <stack>
#include <string>
using namespace std;

// Pre: cert. Post: retorna si c es llegeix igual del davant al final que del final al davant.
bool cua_capicua(queue<int> c) {
    stack<int> p;
    queue<int> copia = c;
    while (not copia.empty()) {
        p.push(copia.front());
        copia.pop();
    }
    // p té els elements al revés: el cim és l'últim de la cua
    while (not c.empty()) {
        if (c.front() != p.top()) return false;
        c.pop();
        p.pop();
    }
    return true;
}

// Pre: cert. Post: retorna si a i b tenen els mateixos elements en el mateix ordre.
template <class T>
bool iguals(stack<T> a, stack<T> b) {
    if (a.size() != b.size()) return false;
    while (not a.empty()) {
        if (a.top() != b.top()) return false;
        a.pop();
        b.pop();
    }
    return true;
}

// Pre: cert.
// Post: retorna la llista dels trams d'elements iguals seguits de l, com a parells
//       (valor, quantes vegades seguides surt). [3,3,3,1,3,3] -> [(3,3),(1,1),(3,2)].
list<pair<int, int>> comprimeix(const list<int>& l) {
    list<pair<int, int>> r;
    for (int x : l) {
        if (not r.empty() and r.back().first == x) ++r.back().second;
        else r.push_back({x, 1});
    }
    return r;
}

// Pre: cert. Post: retorna la llista original a partir de la comprimida.
list<int> descomprimeix(const list<pair<int, int>>& c) {
    list<int> r;
    for (const pair<int, int>& p : c) {
        for (int i = 0; i < p.second; ++i) r.push_back(p.first);
    }
    return r;
}

// Pre: cert. Post: per a cada paraula del text, la llista de línies (des de 1) on surt,
//      en ordre i sense repetir.
map<string, list<int>> index(const list<string>& linies) {
    map<string, list<int>> r;
    int num = 0;
    for (const string& linia : linies) {
        ++num;
        istringstream ss(linia);
        string paraula;
        while (ss >> paraula) {
            list<int>& l = r[paraula];
            if (l.empty() or l.back() != num) l.push_back(num);
        }
    }
    return r;
}

// Pre: cert. Post: s'han esborrat de l els noms que surten a m amb valor 0; retorna quants.
int neteja(list<string>& l, const map<string, int>& m) {
    int n = 0;
    list<string>::iterator it = l.begin();
    while (it != l.end()) {
        map<string, int>::const_iterator f = m.find(*it);
        if (f != m.end() and f->second == 0) {
            it = l.erase(it);
            ++n;
        }
        else ++it;
    }
    return n;
}

int main() {
    queue<int> c1, c2;
    for (int x : {1, 2, 3, 2, 1}) c1.push(x);
    for (int x : {1, 2, 2, 3}) c2.push(x);
    cout << cua_capicua(c1) << cua_capicua(c2) << cua_capicua(queue<int>()) << endl;

    stack<string> a, b;
    a.push("x");
    a.push("y");
    b.push("x");
    cout << iguals(a, b);
    b.push("y");
    cout << iguals(a, b) << endl;

    list<int> l = {3, 3, 3, 1, 3, 3};
    list<pair<int, int>> comp = comprimeix(l);
    for (const auto& p : comp) cout << '(' << p.first << ',' << p.second << ") ";
    cout << endl;
    cout << (descomprimeix(comp) == l) << endl;

    map<string, list<int>> idx = index({"el gat i el gos", "un gat", "el gos el gos"});
    for (const auto& p : idx) {
        cout << p.first << ':';
        for (int n : p.second) cout << ' ' << n;
        cout << endl;
    }

    list<string> compra = {"pa", "sal", "oli", "sal", "vi"};
    map<string, int> m = {{"sal", 0}, {"oli", 3}, {"pa", 0}};
    cout << neteja(compra, m);
    for (const string& x : compra) cout << ' ' << x;
    cout << endl;
}
