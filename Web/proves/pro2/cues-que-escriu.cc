// Cues, exercici «Què escriu?».
#include <iostream>
#include <queue>
using namespace std;

int main() {
    queue<int> c;
    c.push(5);
    c.push(1);
    c.push(8);
    cout << c.front() << ' ' << c.back() << endl;
    c.pop();
    c.push(c.front() * 10);
    cout << c.front() << ' ' << c.back() << ' ' << c.size() << endl;
    while (not c.empty()) {
        cout << c.front() << ' ';
        c.pop();
    }
    cout << endl;
}
