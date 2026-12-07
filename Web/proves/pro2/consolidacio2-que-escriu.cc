// Consolidació del tema 2: «Què escriu?» amb pila, cua i llista.
#include <iostream>
#include <list>
#include <queue>
#include <stack>
using namespace std;

int main() {
    stack<int> p;
    queue<int> c;
    list<int> l;
    for (int i = 1; i <= 4; ++i) {
        p.push(i);
        c.push(i * 10);
    }
    while (not p.empty()) {
        if (p.top() % 2 == 0) l.push_front(p.top());
        else l.push_back(c.front());
        p.pop();
        c.push(c.front());
        c.pop();
    }
    for (int x : l) cout << x << ' ';
    cout << endl;
    cout << c.front() << ' ' << c.back() << endl;
}
