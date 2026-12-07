// Pila mínima amb la còpia iterativa de la nota «Recursió i piles molt grans» del capítol 2.
#ifndef PILA_ITER_HH
#define PILA_ITER_HH

template <class T>
class PilaIter {
private:
    struct Node {
        T valor;
        Node* seg;
    };
    Node* _cim;
    int _mida;

    static Node* copia(Node* p) {
        if (p == nullptr) return nullptr;
        Node* primer = new Node{p->valor, nullptr};
        Node* ult = primer;
        for (p = p->seg; p != nullptr; p = p->seg) {
            ult->seg = new Node{p->valor, nullptr};
            ult = ult->seg;
        }
        return primer;
    }

    static void allibera(Node* p) {
        while (p != nullptr) {
            Node* aux = p->seg;
            delete p;
            p = aux;
        }
    }

public:
    PilaIter() : _cim(nullptr), _mida(0) {}
    PilaIter(const PilaIter& q) : _cim(copia(q._cim)), _mida(q._mida) {}
    PilaIter& operator=(const PilaIter& q) {
        if (this != &q) {
            allibera(_cim);
            _cim = copia(q._cim);
            _mida = q._mida;
        }
        return *this;
    }
    ~PilaIter() { allibera(_cim); }

    void push(const T& x) { _cim = new Node{x, _cim}; ++_mida; }
    const T& top() const { return _cim->valor; }
    int size() const { return _mida; }
};

#endif
