// Cues, exercici: invertir una cua amb l'ajuda d'una pila.
#include <iostream>
#include <queue>
#include <stack>
using namespace std;

// Pre: c = [a1, ..., an].
// Post: c = [an, ..., a1].
void inverteix(queue<int>& c) {
    stack<int> p;
    while (not c.empty()) {
        p.push(c.front());
        c.pop();
    }
    while (not p.empty()) {
        c.push(p.top());
        p.pop();
    }
}

// Pre: k >= 0 i c = [a1, ..., an].
// Post: c = [a(k+1), ..., an, a1, ..., ak] (si k > n, es dona la volta les vegades que calgui).
void rota(queue<int>& c, int k) {
    if (c.empty()) return;
    k = k % c.size();
    for (int i = 0; i < k; ++i) {
        c.push(c.front());
        c.pop();
    }
}

// Pre: cert. Post: escriu els elements de c, del primer a l'últim.
void escriu(queue<int> c) {
    while (not c.empty()) {
        cout << c.front() << ' ';
        c.pop();
    }
    cout << endl;
}

int main() {
    queue<int> c;
    for (int x : {1, 2, 3, 4, 5}) c.push(x);
    inverteix(c);
    escriu(c);
    rota(c, 2);
    escriu(c);
    rota(c, 7);
    escriu(c);
}
