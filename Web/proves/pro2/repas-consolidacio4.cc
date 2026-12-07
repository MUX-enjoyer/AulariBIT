#include <iostream>
#include <string>
#include <sstream>
using namespace std;

int main() {
    string linia;
    int k = 1;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        int x, parells = 0;
        while (ss >> x)
            if (x % 2 == 0) ++parells;
        cout << "Linia " << k << ": " << parells << endl;
        ++k;
    }
}
