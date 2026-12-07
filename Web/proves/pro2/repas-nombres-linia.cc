#include <iostream>
#include <string>
#include <sstream>
using namespace std;

int main() {
    string linia;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        int x, suma = 0;
        while (ss >> x) suma += x;
        cout << suma << endl;
    }
}
