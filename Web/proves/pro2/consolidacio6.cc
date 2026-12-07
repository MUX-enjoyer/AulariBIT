// Consolidació del tema 6: exercicis d'eficiència.
#include <climits>
#include <iostream>
#include <vector>
#include "BinTree.hh"
using namespace std;

// Θ(n²). Pre: v ordenat. Post: retorna quantes parelles i < j tenen v[i] + v[j] = k.
int parelles_lent(const vector<int>& v, int k) {
    int compte = 0;
    for (int i = 0; i < int(v.size()); ++i)
        for (int j = i + 1; j < int(v.size()); ++j)
            if (v[i] + v[j] == k) ++compte;
    return compte;
}

// Θ(n), amb elements diferents. Pre: v ordenat estrictament creixent.
// Post: retorna quantes parelles i < j tenen v[i] + v[j] = k.
int parelles(const vector<int>& v, int k) {
    int compte = 0;
    int i = 0, j = int(v.size()) - 1;
    // Inv: 0 <= i, j < v.size(), compte = parelles que fan k amb algun element fora de v[i..j];
    //      les parelles que queden són dins de v[i..j]
    while (i < j) {
        int s = v[i] + v[j];
        if (s == k) {
            ++compte;
            ++i;
            --j;
        }
        else if (s < k) ++i;  // v[i] amb qualsevol de v[i+1..j] fa com a molt s < k
        else --j;             // v[j] amb qualsevol de v[i..j-1] fa com a mínim s > k
    }
    return compte;
}

// Pre: cert. Post: retorna quants nodes de a tenen el fill esquerre més alt que el dret;
//      h és l'alçada de a.
int mes_alts_esquerra(const BinTree<int>& a, int& h) {
    if (a.empty()) {
        h = 0;
        return 0;
    }
    int he, hd;
    int n = mes_alts_esquerra(a.left(), he) + mes_alts_esquerra(a.right(), hd);
    h = 1 + max(he, hd);
    if (he > hd) ++n;
    return n;
}

// Θ(n·h): porta el camí dels avantpassats.
int records_arbre_lent(const BinTree<int>& a, vector<int>& cami) {
    if (a.empty()) return 0;
    bool record = true;
    for (int x : cami) if (x >= a.value()) record = false;
    cami.push_back(a.value());
    int compte = records_arbre_lent(a.left(), cami) + records_arbre_lent(a.right(), cami);
    cami.pop_back();
    if (record) ++compte;
    return compte;
}

// Θ(n): immersió per dades amb el màxim del camí.
int records_arbre(const BinTree<int>& a, int m) {
    if (a.empty()) return 0;
    int nou = max(m, a.value());
    int compte = records_arbre(a.left(), nou) + records_arbre(a.right(), nou);
    if (a.value() > m) ++compte;
    return compte;
}

int main() {
    vector<int> v = {1, 2, 4, 5, 7, 8, 11};
    cout << parelles_lent(v, 9) << ' ' << parelles(v, 9) << ' ' << parelles(v, 100) << ' ' << parelles(vector<int>(), 3) << endl;
    BinTree<int> a(1, BinTree<int>(2, BinTree<int>(4), BinTree<int>()), BinTree<int>(3));
    int h;
    cout << mes_alts_esquerra(a, h) << ' ' << h << endl;
    // (5 (3 7 .) (8 (2 . .) 9)): rècords 5, 7, 8, 9
    BinTree<int> r(5, BinTree<int>(3, BinTree<int>(7), BinTree<int>()), BinTree<int>(8, BinTree<int>(2), BinTree<int>(9)));
    vector<int> cami;
    cout << records_arbre_lent(r, cami) << ' ' << records_arbre(r, INT_MIN) << ' ' << records_arbre(BinTree<int>(), INT_MIN) << endl;
}
