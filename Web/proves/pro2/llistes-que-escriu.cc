// Llistes, exercici «Què escriu?».
#include <iostream>
#include <list>
using namespace std;

int main() {
    list<char> l = {'a', 'b', 'c', 'd'};
    list<char>::iterator it = l.end();
    --it;
    --it;                 // c
    l.insert(it, 'x');    // a b x c d
    it = l.erase(it);     // a b x d, it a d
    l.insert(l.begin(), *it);
    for (char c : l) cout << c;
    cout << endl;
    cout << *(--it) << endl;
}
