// Cua genèrica implementada amb nodes enllaçats. Mateixes operacions que queue de la STL.
#ifndef CUA_HH
#define CUA_HH

#include <cassert>

template <class T>
class Cua {
private:
    struct Node {
        T valor;
        Node* seg;  // el node de darrere (nullptr si és l'últim)
    };
    Node* _primer;  // el del davant (nullptr si és buida)
    Node* _ultim;   // el del final (nullptr si és buida)
    int _mida;
    // Invariant: _primer apunta a una cadena de _mida nodes acabada en nullptr, del davant
    //            al final; _ultim apunta a l'últim node d'aquesta cadena; si _mida = 0,
    //            _primer = _ultim = nullptr; cap node no és compartit amb cap altra cua.

    // Pre: cert. Post: s'han alliberat tots els nodes de la cadena que comença a p.
    static void allibera(Node* p) {
        while (p != nullptr) {
            Node* aux = p->seg;
            delete p;
            p = aux;
        }
    }

public:
    // Pre: cert. Post: una cua buida.
    Cua() : _primer(nullptr), _ultim(nullptr), _mida(0) {}

    // Pre: cert. Post: una còpia de q (amb nodes nous).
    Cua(const Cua& q) : _primer(nullptr), _ultim(nullptr), _mida(0) {
        for (Node* p = q._primer; p != nullptr; p = p->seg) push(p->valor);
    }

    // Pre: cert. Post: el p.i. passa a ser una còpia de q; el contingut anterior s'ha alliberat.
    Cua& operator=(const Cua& q) {
        if (this != &q) {
            allibera(_primer);
            _primer = _ultim = nullptr;   // tornem a l'estat de cua buida
            _mida = 0;
            for (Node* p = q._primer; p != nullptr; p = p->seg) push(p->valor);
        }
        return *this;
    }

    ~Cua() { allibera(_primer); }

    // Pre: cert. Post: x s'ha afegit al final.
    void push(const T& x) {
        Node* nou = new Node{x, nullptr};
        if (_ultim == nullptr) _primer = nou;  // era buida
        else _ultim->seg = nou;
        _ultim = nou;
        ++_mida;
    }

    // Pre: la cua no és buida. Post: s'ha tret el primer.
    void pop() {
        assert(_primer != nullptr);
        Node* aux = _primer;
        _primer = _primer->seg;
        if (_primer == nullptr) _ultim = nullptr;  // s'ha quedat buida
        delete aux;
        --_mida;
    }

    // Pre: la cua no és buida. Post: retorna el primer.
    const T& front() const {
        assert(_primer != nullptr);
        return _primer->valor;
    }

    // Pre: la cua no és buida. Post: retorna l'últim.
    const T& back() const {
        assert(_ultim != nullptr);
        return _ultim->valor;
    }

    // Pre: c és una cua diferent del p.i.
    // Post: els elements de c s'han afegit al final del p.i., en ordre; c és buida. Θ(1).
    void concatena(Cua& c) {
        if (c._primer == nullptr) return;
        if (_ultim == nullptr) _primer = c._primer;
        else _ultim->seg = c._primer;
        _ultim = c._ultim;
        _mida += c._mida;
        c._primer = c._ultim = nullptr;
        c._mida = 0;
    }

    bool empty() const { return _mida == 0; }
    int size() const { return _mida; }
};

#endif
