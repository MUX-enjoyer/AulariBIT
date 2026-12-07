#include <iostream>
#include <string>
#include <iomanip>
using namespace std;

int main() {
    int n;
    cin >> n;
    string millor;
    double maxima = -1, suma = 0;
    for (int i = 0; i < n; ++i) {
        string nom;
        double nota;
        cin >> nom >> nota;
        suma += nota;
        if (nota > maxima) {
            maxima = nota;
            millor = nom;
        }
    }
    cout << fixed << setprecision(1);
    cout << "Mitjana: " << suma / n << endl;
    cout << "Millor: " << millor << " (" << maxima << ")" << endl;
}
