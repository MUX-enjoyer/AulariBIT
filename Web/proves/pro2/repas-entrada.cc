#include <iostream>
#include <string>
#include <sstream>
#include <iomanip>
using namespace std;

int main() {
    int n;
    cin >> n;
    cin.ignore();  // salta el final de la línia del n
    for (int i = 0; i < n; ++i) {
        string linia;
        getline(cin, linia);
        stringstream ss(linia);
        string paraula;
        int nombre = 0;
        double suma = 0;
        while (ss >> paraula) {
            ++nombre;
            suma += paraula.size();
        }
        cout << "Linia " << i + 1 << ": " << nombre << " paraules";
        if (nombre > 0) cout << ", mida mitjana " << fixed << setprecision(2) << suma / nombre;
        cout << endl;
    }
}
