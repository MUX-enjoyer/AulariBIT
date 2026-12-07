// Cues, exercici: fusionar dues cues ordenades.
#include <iostream>
#include <queue>
using namespace std;

// Pre: a i b estan ordenades de petit a gran (el més petit al davant).
// Post: retorna una cua ordenada amb tots els elements de a i de b.
queue<int> fusiona(queue<int> a, queue<int> b) {
    queue<int> r;
    while (not a.empty() and not b.empty()) {
        if (a.front() <= b.front()) {
            r.push(a.front());
            a.pop();
        }
        else {
            r.push(b.front());
            b.pop();
        }
    }
    // Només una de les dues pot tenir elements: els afegim tal com estan.
    while (not a.empty()) {
        r.push(a.front());
        a.pop();
    }
    while (not b.empty()) {
        r.push(b.front());
        b.pop();
    }
    return r;
}

int main() {
    queue<int> a, b;
    for (int x : {1, 4, 4, 9}) a.push(x);
    for (int x : {2, 3, 4, 10, 12}) b.push(x);
    queue<int> r = fusiona(a, b);
    while (not r.empty()) {
        cout << r.front() << ' ';
        r.pop();
    }
    cout << endl;
}
