#include <iostream>
#include <sstream>
#include <string>
using namespace std;

int main() {
    string linia;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        string nom;
        if (ss >> nom) {               // fals si la línia és buida
            int x, suma = 0;
            while (ss >> x) suma += x;
            cout << nom << ' ' << suma << endl;
        }
    }
}
