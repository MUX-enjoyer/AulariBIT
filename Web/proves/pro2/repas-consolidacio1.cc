#include <iostream>
#include <string>
#include <sstream>
using namespace std;

int main() {
    string linia;
    getline(cin, linia);
    stringstream ss(linia);
    string paraula;
    int n = 0;
    while (ss >> paraula) ++n;
    cout << n << endl;
}
