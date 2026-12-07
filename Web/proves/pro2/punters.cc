// Memòria dinàmica i punters: els exemples del capítol.
#include <iostream>
using namespace std;

struct Node {
    int valor;
    Node* seg;
};

// Pre: cert. Post: a i b s'han intercanviat (a través dels punters).
void intercanvia(int* a, int* b) {
    int aux = *a;
    *a = *b;
    *b = aux;
}

// Pre: p apunta al primer node d'una cadena acabada en nullptr (o és nullptr).
// Post: retorna quants nodes té la cadena.
int llargada(Node* p) {
    int n = 0;
    while (p != nullptr) {
        ++n;
        p = p->seg;
    }
    return n;
}

// Pre: p apunta al primer node d'una cadena acabada en nullptr (o és nullptr).
// Post: s'han alliberat tots els nodes de la cadena.
void allibera(Node* p) {
    while (p != nullptr) {
        Node* aux = p;
        p = p->seg;
        delete aux;
    }
}

// Pre: cert. Post: retorna una cadena nova amb els valors 1, 2, ..., n (nullptr si n = 0).
Node* crea(int n) {
    Node* primer = nullptr;
    for (int i = n; i >= 1; --i) {
        Node* nou = new Node;
        nou->valor = i;
        nou->seg = primer;  // el nou va davant de tot
        primer = nou;
    }
    return primer;
}

// Pre: p apunta al primer node d'una cadena acabada en nullptr (o és nullptr).
// Post: retorna la suma dels valors de la cadena.
int suma(Node* p) {
    if (p == nullptr) return 0;
    return p->valor + suma(p->seg);
}

int main() {
    int x = 5;
    int* p = &x;      // p apunta a x
    *p = 7;           // canvia x
    cout << x << ' ' << *p << endl;

    int* q = new int(3);  // un enter nou a la memòria dinàmica
    int* r = q;           // r i q apunten al mateix enter
    *r = 10;
    cout << *q << endl;
    delete q;             // l'alliberem una sola vegada
    q = r = nullptr;

    int a = 1, b = 2;
    intercanvia(&a, &b);
    cout << a << ' ' << b << endl;

    // Una cadena de tres nodes: 3 -> 7 -> 1
    Node* primer = new Node{3, nullptr};
    primer->seg = new Node{7, nullptr};
    primer->seg->seg = new Node{1, nullptr};
    cout << llargada(primer) << ' ' << suma(primer) << endl;
    allibera(primer);
    primer = nullptr;

    Node* c = crea(5);
    for (Node* it = c; it != nullptr; it = it->seg) cout << it->valor << ' ';
    cout << endl;
    cout << llargada(c) << ' ' << suma(c) << ' ' << llargada(nullptr) << endl;
    allibera(c);
}
