// Piles, exercici: avaluar una expressió en notació postfixa.
#include <iostream>
#include <sstream>
#include <stack>
#include <string>
using namespace std;

// Pre: s és una expressió postfixa ben formada amb enters i els operadors + - *,
//      separats per espais.
// Post: retorna el valor de l'expressió.
int avalua(const string& s) {
    stack<int> p;
    istringstream ss(s);
    string mot;
    while (ss >> mot) {
        if (mot == "+" or mot == "-" or mot == "*") {
            int b = p.top();  // el segon operand és el de dalt!
            p.pop();
            int a = p.top();
            p.pop();
            if (mot == "+") p.push(a + b);
            else if (mot == "-") p.push(a - b);
            else p.push(a * b);
        }
        else {
            p.push(stoi(mot));
        }
    }
    return p.top();
}

int main() {
    string linia;
    while (getline(cin, linia)) cout << avalua(linia) << endl;
}
