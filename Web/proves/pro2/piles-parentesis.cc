// Piles: comprova si els parèntesis de cada línia estan ben aparellats.
#include <iostream>
#include <stack>
#include <string>
using namespace std;

// Pre: c és un parèntesi de tancar: ')', ']' o '}'.
// Post: retorna el parèntesi d'obrir que li fa parella.
char parella(char c) {
    if (c == ')') return '(';
    if (c == ']') return '[';
    return '{';
}

// Pre: cert.
// Post: retorna si els parèntesis de s estan ben aparellats
//       (la resta de caràcters no compten).
bool ben_aparellats(const string& s) {
    stack<char> oberts;  // els parèntesis oberts que encara no s'han tancat
    for (char c : s) {
        if (c == '(' or c == '[' or c == '{') {
            oberts.push(c);
        }
        else if (c == ')' or c == ']' or c == '}') {
            if (oberts.empty() or oberts.top() != parella(c)) return false;
            oberts.pop();
        }
    }
    return oberts.empty();  // si en queda algun, no s'ha tancat
}

int main() {
    string linia;
    while (getline(cin, linia)) {
        cout << (ben_aparellats(linia) ? "sí" : "no") << endl;
    }
}
