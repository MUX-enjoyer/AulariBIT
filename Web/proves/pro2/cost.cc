// Cost d'algorismes: exemples de costos diferents per al mateix problema.
#include <algorithm>
#include <iostream>
#include <set>
#include <vector>
using namespace std;

// Θ(n²): compara cada parella.
// Pre: cert. Post: retorna si tots els elements de v són diferents.
bool tots_diferents_quadratic(const vector<int>& v) {
    int n = v.size();
    bool dif = true;
    int i = 0;
    while (i < n and dif) {
        int j = i + 1;
        while (j < n and dif) {
            if (v[i] == v[j]) dif = false;
            ++j;
        }
        ++i;
    }
    return dif;
}

// Θ(n log n): amb un set.
bool tots_diferents_set(const vector<int>& v) {
    set<int> vistos;
    bool dif = true;
    int i = 0;
    while (i < int(v.size()) and dif) {
        if (vistos.count(v[i]) == 1) dif = false;
        else vistos.insert(v[i]);
        ++i;
    }
    return dif;
}

// Θ(n log n): ordenant una còpia.
bool tots_diferents_ordenant(const vector<int>& v) {
    vector<int> w = v;
    sort(w.begin(), w.end());
    bool dif = true;
    int i = 1;
    // Inv: 1 <= i, dif = (w[0..i-1] no té dos consecutius iguals)
    while (i < int(w.size()) and dif) {
        if (w[i - 1] == w[i]) dif = false;
        ++i;
    }
    return dif;
}

// Quantes vegades s'executa el cos? Per comprovar els comptes de l'exercici.
long long comptar(int n) {
    long long c = 0;
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < i; ++j) ++c;  // 0 + 1 + ... + (n-1) = n(n-1)/2
    return c;
}

long long comptar_log(int n) {
    long long c = 0;
    for (int i = 1; i < n; i *= 2) ++c;  // ceil(log2 n)
    return c;
}

long long comptar_niuat_log(int n) {
    long long c = 0;
    for (int i = 0; i < n; ++i)
        for (int j = 1; j < n; j *= 2) ++c;  // n * ceil(log2 n)
    return c;
}

int main() {
    cout << tots_diferents_quadratic({3, 1, 4, 1, 5}) << tots_diferents_quadratic({3, 1, 4}) << tots_diferents_quadratic({}) << endl;
    cout << tots_diferents_set({3, 1, 4, 1, 5}) << tots_diferents_set({3, 1, 4}) << tots_diferents_set({}) << endl;
    cout << tots_diferents_ordenant({3, 1, 4, 1, 5}) << tots_diferents_ordenant({3, 1, 4}) << tots_diferents_ordenant({}) << tots_diferents_ordenant({7}) << endl;
    cout << comptar(10) << ' ' << comptar(1000) << ' ' << comptar_log(1000) << ' ' << comptar_log(1024) << ' ' << comptar_niuat_log(8) << endl;
}
