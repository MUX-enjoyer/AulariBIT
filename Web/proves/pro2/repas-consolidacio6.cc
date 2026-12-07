#include <iostream>
#include <string>
using namespace std;

int main() {
    int n;
    cin >> n;
    cin.ignore(1000, '\n');
    for (int i = 1; i <= n; ++i) {
        string nom;
        getline(cin, nom);
        cout << i << ". " << nom << endl;
    }
}
