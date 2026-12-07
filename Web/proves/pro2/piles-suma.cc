// Piles, exercici: suma dels elements d'una pila sense perdre-la.
#include <iostream>
#include <stack>
using namespace std;

// Pre: cert.
// Post: retorna la suma dels elements de p.
int suma(stack<int> p) {  // per valor: treballem amb una còpia
    int s = 0;
    while (not p.empty()) {
        s += p.top();
        p.pop();
    }
    return s;
}

int main() {
    stack<int> p;
    for (int x : {3, 8, 1, 5}) p.push(x);
    cout << suma(p) << endl;
    cout << p.size() << ' ' << p.top() << endl;  // la pila original no ha canviat
}
