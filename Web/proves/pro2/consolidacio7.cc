// Consolidació del tema 7: exercicis d'examen amb nodes i punters.
#include <iostream>
using namespace std;

struct Node {
    int valor;
    Node* seg;
};

// Pre: p és una cadena acabada en nullptr. Post: s'han alliberat tots els nodes.
void allibera(Node* p) {
    while (p != nullptr) {
        Node* aux = p->seg;
        delete p;
        p = aux;
    }
}

// Pre: p és una cadena acabada en nullptr.
// Post: s'han esborrat (i alliberat) tots els nodes amb valor x; retorna el nou primer node.
Node* esborra(Node* p, int x) {
    Node sent{0, p};  // un sentinella local: el primer node ja no és un cas especial
    Node* ant = &sent;
    while (ant->seg != nullptr) {
        if (ant->seg->valor == x) {
            Node* aux = ant->seg;
            ant->seg = aux->seg;
            delete aux;
        }
        else ant = ant->seg;
    }
    return sent.seg;
}

// Pre: a i b són cadenes ordenades de petit a gran.
// Post: retorna una sola cadena ordenada amb tots els nodes de a i de b (sense crear-ne cap).
Node* fusiona(Node* a, Node* b) {
    Node sent{0, nullptr};
    Node* ult = &sent;
    while (a != nullptr and b != nullptr) {
        if (a->valor <= b->valor) {
            ult->seg = a;
            a = a->seg;
        }
        else {
            ult->seg = b;
            b = b->seg;
        }
        ult = ult->seg;
    }
    ult->seg = (a != nullptr) ? a : b;
    return sent.seg;
}

// Pre: p és una cadena acabada en nullptr. Post: retorna el node del mig (el primer dels dos
//      del mig si n'hi ha un nombre parell), o nullptr si és buida. Una sola passada.
Node* mig(Node* p) {
    if (p == nullptr) return nullptr;
    Node* lent = p;
    Node* rapid = p->seg;
    while (rapid != nullptr and rapid->seg != nullptr) {
        lent = lent->seg;
        rapid = rapid->seg->seg;
    }
    return lent;
}

Node* crea(std::initializer_list<int> v) {
    Node sent{0, nullptr};
    Node* ult = &sent;
    for (int x : v) {
        ult->seg = new Node{x, nullptr};
        ult = ult->seg;
    }
    return sent.seg;
}

void escriu(Node* p) {
    for (; p != nullptr; p = p->seg) cout << p->valor << ' ';
    cout << endl;
}

int main() {
    Node* c = crea({2, 5, 2, 2, 7, 2});
    c = esborra(c, 2);
    escriu(c);
    Node* a = crea({1, 4, 9});
    Node* b = crea({2, 3, 10});
    Node* f = fusiona(a, b);
    escriu(f);
    cout << mig(f)->valor << ' ' << mig(c)->valor << ' ' << (mig(nullptr) == nullptr) << endl;
    allibera(c);
    allibera(f);
}
