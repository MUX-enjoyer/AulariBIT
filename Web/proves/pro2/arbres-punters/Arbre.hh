// Arbre binari genèric amb nodes i punters, modificable.
#ifndef ARBRE_HH
#define ARBRE_HH

#include <cassert>

template <class T>
class Arbre {
private:
    struct Node {
        T valor;
        Node* esq;
        Node* dre;
    };
    Node* _arrel;  // nullptr si l'arbre és buit
    // Invariant: _arrel és nullptr o apunta a l'arrel d'un arbre de nodes: cada node, tret
    //            de l'arrel, és fill d'un sol pare, i l'arrel no és fill de ningú; cap node
    //            no és compartit amb cap altre Arbre.

    // Pre: cert. Post: retorna una còpia nova de l'arbre de nodes que penja de p.
    static Node* copia(Node* p) {
        if (p == nullptr) return nullptr;
        return new Node{p->valor, copia(p->esq), copia(p->dre)};
    }

    // Pre: cert. Post: s'han alliberat tots els nodes de l'arbre que penja de p.
    static void allibera(Node* p) {
        if (p != nullptr) {
            allibera(p->esq);  // primer els fills (postordre)…
            allibera(p->dre);
            delete p;          // …després el node
        }
    }

    static int mida(Node* p) {
        if (p == nullptr) return 0;
        return 1 + mida(p->esq) + mida(p->dre);
    }

    static int alcada(Node* p) {
        if (p == nullptr) return 0;
        int he = alcada(p->esq), hd = alcada(p->dre);
        return 1 + (he > hd ? he : hd);
    }

    static void suma(Node* p, const T& k) {
        if (p != nullptr) {
            p->valor += k;
            suma(p->esq, k);
            suma(p->dre, k);
        }
    }

    static void mirall(Node* p) {
        if (p != nullptr) {
            Node* aux = p->esq;
            p->esq = p->dre;
            p->dre = aux;
            mirall(p->esq);
            mirall(p->dre);
        }
    }

    static int fulles(Node* p) {
        if (p == nullptr) return 0;
        if (p->esq == nullptr and p->dre == nullptr) return 1;
        return fulles(p->esq) + fulles(p->dre);
    }

    // Pre: k >= 1. Post: s'han alliberat els nodes que penjaven de p a més de k nivells.
    static void poda(Node* p, int k) {
        if (p == nullptr) return;
        if (k == 1) {
            allibera(p->esq);
            allibera(p->dre);
            p->esq = p->dre = nullptr;
        }
        else {
            poda(p->esq, k - 1);
            poda(p->dre, k - 1);
        }
    }

public:
    // Pre: cert. Post: s'han alliberat les fulles de l'arbre que penja de p;
    //      si p era una fulla, ara és nullptr.
    static void esborra_fulles(Node*& p) {
        if (p == nullptr) return;
        if (p->esq == nullptr and p->dre == nullptr) {
            delete p;
            p = nullptr;          // el pare ja no hi apunta
        }
        else {
            esborra_fulles(p->esq);
            esborra_fulles(p->dre);
        }
    }

public:
    // Pre: cert. Post: s'han esborrat totes les fulles del p.i.
    void esborra_fulles() { esborra_fulles(_arrel); }

    // Pre: k >= 1. Post: el p.i. ja no té nodes de profunditat més gran que k.
    void poda(int k) { poda(_arrel, k); }

    // Pre: cert. Post: l'arbre buit.
    Arbre() : _arrel(nullptr) {}

    Arbre(const Arbre& a) : _arrel(copia(a._arrel)) {}

    Arbre& operator=(const Arbre& a) {
        if (this != &a) {
            allibera(_arrel);
            _arrel = copia(a._arrel);
        }
        return *this;
    }

    ~Arbre() { allibera(_arrel); }

    // Pre: el p.i. és buit; e i d són objectes diferents entre ells i del p.i.
    // Post: el p.i. té arrel x, fill esquerre l'antic e i fill dret l'antic d;
    //       e i d queden buits. Θ(1): no es copia cap node.
    void planta(const T& x, Arbre& e, Arbre& d) {
        assert(_arrel == nullptr and &e != &d and &e != this and &d != this);
        _arrel = new Node{x, e._arrel, d._arrel};
        e._arrel = d._arrel = nullptr;
    }

    // Pre: el p.i. no és buit; e i d són buits i diferents entre ells i del p.i.
    // Post: e i d són els fills esquerre i dret del p.i. original; el p.i. queda buit. Θ(1).
    void fills(Arbre& e, Arbre& d) {
        assert(_arrel != nullptr and e._arrel == nullptr and d._arrel == nullptr);
        Node* aux = _arrel;
        e._arrel = aux->esq;
        d._arrel = aux->dre;
        _arrel = nullptr;
        delete aux;
    }

    bool empty() const { return _arrel == nullptr; }

    // Pre: el p.i. no és buit. Post: retorna el valor de l'arrel.
    const T& value() const {
        assert(_arrel != nullptr);
        return _arrel->valor;
    }

    int mida() const { return mida(_arrel); }
    int alcada() const { return alcada(_arrel); }
    int fulles() const { return fulles(_arrel); }

    // Pre: cert. Post: s'ha sumat k a tots els valors del p.i.
    void suma(const T& k) { suma(_arrel, k); }

    // Pre: cert. Post: el p.i. s'ha convertit en el seu simètric.
    void mirall() { mirall(_arrel); }
};

#endif
