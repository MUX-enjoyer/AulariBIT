// Piles, exercici «Què escriu?».
#include <iostream>
#include <stack>
using namespace std;

int main() {
    stack<int> p;
    p.push(4);
    p.push(9);
    p.push(2);
    cout << p.top() << endl;
    p.pop();
    p.push(p.top() + 1);
    cout << p.top() << ' ' << p.size() << endl;
    while (not p.empty()) {
        cout << p.top() << ' ';
        p.pop();
    }
    cout << endl;
}
