#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <cmath>
#include <algorithm>
#include <iomanip>
using namespace std;

// Pre: cert.
// Post: retorna el valor absolut de x.
int absolut(int x) {
    return x < 0 ? -x : x;
}

int main() {
    int n;
    cin >> n;
    vector<int> v(n);
    for (int i = 0; i < n; ++i) cin >> v[i];
    int pos = 0;
    for (int i = 1; i < n; ++i)
        if (absolut(v[i]) > absolut(v[pos])) pos = i;
    cout << "Mes gran en absolut: " << v[pos] << " (posicio " << pos << ")" << endl;
    cout << fixed << setprecision(1) << sqrt(absolut(v[pos])) << endl;
}
