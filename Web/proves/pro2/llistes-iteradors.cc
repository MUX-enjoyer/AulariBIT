// Llistes i iteradors: l'evolució de l'exemple del capítol.
#include <iostream>
#include <list>
using namespace std;

// Pre: cert. Post: escriu els elements de l separats per espais.
void escriu(const list<int>& l) {
    for (list<int>::const_iterator it = l.begin(); it != l.end(); ++it) {
        cout << *it << ' ';
    }
    cout << endl;
}

int main() {
    list<int> l = {5, 8, 2};
    list<int>::iterator it = l.begin();  // apunta al 5
    ++it;                                // apunta al 8
    l.insert(it, 6);                     // [5, 6, 8, 2]; it continua apuntant al 8
    escriu(l);
    cout << *it << endl;
    it = l.erase(it);                    // [5, 6, 2]; it apunta al 2
    escriu(l);
    cout << *it << endl;
    ++it;                                // it == l.end()
    cout << (it == l.end()) << endl;
    l.insert(it, 9);                     // insert a end(): va al final
    escriu(l);
    --it;                                // l'últim element
    cout << *it << endl;
    l.push_front(1);
    l.pop_back();
    escriu(l);
    cout << l.front() << ' ' << l.back() << ' ' << l.size() << endl;
}
