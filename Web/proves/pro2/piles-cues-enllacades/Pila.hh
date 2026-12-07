// Pila genèrica implementada amb nodes enllaçats. Mateixes operacions que stack de la STL.
#ifndef PILA_HH
#define PILA_HH

#include <cassert>

template <class T>
class Pila {
private:
    struct Node {
        T valor;
        Node* seg;  // el node de sota (nullptr si és el del fons)
    };
    Node* _cim;     // el node de dalt de tot, o nullptr si la pila és buida
    int _mida;
    // Invariant: _cim apunta a una cadena de _mida nodes acabada en nullptr,
    //            del cim al fons; cap node no és compartit amb cap altra pila.

    // Pre: cert. Post: retorna una còpia nova de la cadena que comença a p.
    static Node* copia(Node* p) {
        if (p == nullptr) return nullptr;
        return new Node{p->valor, copia(p->seg)};
    }

    // Pre: cert. Post: s'han alliberat tots els nodes de la cadena que comença a p.
    static void allibera(Node* p) {
        while (p != nullptr) {
            Node* aux = p->seg;
            delete p;
            p = aux;
        }
    }

public:
    // Pre: cert. Post: una pila buida.
    Pila() : _cim(nullptr), _mida(0) {}

    // Pre: cert. Post: una còpia de q (amb nodes nous).
    Pila(const Pila& q) : _cim(copia(q._cim)), _mida(q._mida) {}

    // Pre: cert. Post: el p.i. passa a ser una còpia de q; el contingut anterior s'ha alliberat.
    Pila& operator=(const Pila& q) {
        if (this != &q) {
            allibera(_cim);
            _cim = copia(q._cim);
            _mida = q._mida;
        }
        return *this;
    }

    // Destructora: s'executa sola quan la pila deixa d'existir.
    ~Pila() {
        allibera(_cim);
    }

    // Pre: cert. Post: x és el nou cim.
    void push(const T& x) {
        _cim = new Node{x, _cim};
        ++_mida;
    }

    // Pre: la pila no és buida. Post: s'ha tret el cim.
    void pop() {
        assert(_cim != nullptr);
        Node* aux = _cim;
        _cim = _cim->seg;
        delete aux;
        --_mida;
    }

    // Pre: la pila no és buida. Post: retorna el cim.
    const T& top() const {
        assert(_cim != nullptr);
        return _cim->valor;
    }

    // Pre: cert. Post: retorna si la pila és buida.
    bool empty() const { return _cim == nullptr; }

    // Pre: cert. Post: retorna el nombre d'elements.
    int size() const { return _mida; }
};

#endif
