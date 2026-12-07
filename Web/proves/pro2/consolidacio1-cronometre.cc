// Consolidació del tema 1: la posició del temps més ràpid, des de fora de la classe.
#include <iostream>
#include <vector>
using namespace std;

class Cronometre {
public:
    // Pre: 0 <= m, 0 <= s < 60, 0 <= c < 100. Post: el temps m:s.c.
    Cronometre(int m, int s, int c) : _cent((m * 60 + s) * 100 + c) {}
    // Pre: cert. Post: retorna el temps total en centèsimes.
    int centesimes() const { return _cent; }
    // Pre: cert. Post: retorna si el p.i. és un temps més curt que t.
    bool mes_rapid_que(const Cronometre& t) const { return _cent < t._cent; }

private:
    int _cent;
};

// Pre: v no és buit.
// Post: retorna la posició i més petita tal que cap element de v és més ràpid que v[i].
int millor(const vector<Cronometre>& v) {
    int pos = 0;
    for (int i = 1; i < int(v.size()); ++i) {
        if (v[i].mes_rapid_que(v[pos])) pos = i;
    }
    return pos;
}

int main() {
    vector<Cronometre> v = {Cronometre(1, 2, 50), Cronometre(0, 59, 99), Cronometre(1, 0, 0), Cronometre(0, 59, 99)};
    cout << millor(v) << ' ' << v[millor(v)].centesimes() << endl;
}
