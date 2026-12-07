// Llista genèrica doblement enllaçada, circular i amb un node sentinella.
// Té iteradors com list de la STL: begin, end, insert, erase, ++ i --.
#ifndef LLISTA_HH
#define LLISTA_HH

#include <cassert>

template <class T>
class Llista {
private:
    struct Node {
        T valor;
        Node* ant;
        Node* seg;
    };
    Node* _sent;  // el sentinella: no guarda cap element; és la posició end()
    int _mida;
    // Invariant: els nodes formen un cercle _sent -> a1 -> ... -> an -> _sent pels seg,
    //            i el mateix cercle al revés pels ant; hi ha _mida nodes a més del sentinella;
    //            cap node no és compartit amb cap altra llista.

public:
    class iterador {
        friend class Llista;
        Node* _p;
        explicit iterador(Node* p) : _p(p) {}

    public:
        iterador() : _p(nullptr) {}
        T& operator*() const { return _p->valor; }
        iterador& operator++() { _p = _p->seg; return *this; }
        iterador& operator--() { _p = _p->ant; return *this; }
        bool operator==(const iterador& it) const { return _p == it._p; }
        bool operator!=(const iterador& it) const { return _p != it._p; }
    };

    // Pre: cert. Post: una llista buida.
    Llista() : _sent(new Node), _mida(0) {
        _sent->ant = _sent->seg = _sent;
    }

    // Pre: cert. Post: una còpia de l.
    Llista(const Llista& l) : Llista() {
        for (Node* p = l._sent->seg; p != l._sent; p = p->seg) push_back(p->valor);
    }

    // Pre: cert. Post: el p.i. passa a ser una còpia de l.
    Llista& operator=(const Llista& l) {
        if (this != &l) {
            clear();
            for (Node* p = l._sent->seg; p != l._sent; p = p->seg) push_back(p->valor);
        }
        return *this;
    }

    ~Llista() {
        clear();
        delete _sent;
    }

    iterador begin() { return iterador(_sent->seg); }
    iterador end() { return iterador(_sent); }

    // Pre: it és un iterador d'aquesta llista. Post: x s'ha inserit davant de it.
    void insert(iterador it, const T& x) {
        Node* q = it._p;
        Node* nou = new Node{x, q->ant, q};
        q->ant->seg = nou;
        q->ant = nou;
        ++_mida;
    }

    // Pre: it apunta a un element d'aquesta llista (no és end()).
    // Post: l'element s'ha esborrat; retorna un iterador al següent.
    iterador erase(iterador it) {
        Node* q = it._p;
        assert(q != _sent);
        Node* seg = q->seg;
        q->ant->seg = seg;
        seg->ant = q->ant;
        delete q;
        --_mida;
        return iterador(seg);
    }

    // Pre: l és una llista diferent del p.i. i it és un iterador del p.i.
    // Post: tots els elements de l s'han mogut davant de it; l és buida. Θ(1).
    void splice(iterador it, Llista& l) {
        if (l._mida == 0) return;
        Node* q = it._p;
        Node* pri = l._sent->seg;
        Node* ult = l._sent->ant;
        pri->ant = q->ant;
        q->ant->seg = pri;
        ult->seg = q;
        q->ant = ult;
        _mida += l._mida;
        l._sent->seg = l._sent->ant = l._sent;
        l._mida = 0;
    }

    // Pre: it apunta a un element del p.i. (no és end()).
    // Post: aquell element és el primer; els altres mantenen l'ordre. Θ(1).
    void mou_al_davant(iterador it) {
        Node* q = it._p;
        q->ant->seg = q->seg;     // el traiem del seu lloc
        q->seg->ant = q->ant;
        q->seg = _sent->seg;      // i el posem entre el sentinella i el primer
        q->ant = _sent;
        _sent->seg->ant = q;
        _sent->seg = q;
    }

    void push_front(const T& x) { insert(begin(), x); }
    void push_back(const T& x) { insert(end(), x); }
    void pop_front() { erase(begin()); }
    void pop_back() { erase(iterador(_sent->ant)); }
    const T& front() const { return _sent->seg->valor; }
    const T& back() const { return _sent->ant->valor; }
    bool empty() const { return _mida == 0; }
    int size() const { return _mida; }

    // Pre: la llista és [a1, ..., an]. Post: la llista és [an, ..., a1].
    void inverteix() {
        Node* p = _sent;
        do {
            Node* aux = p->seg;
            p->seg = p->ant;
            p->ant = aux;
            p = aux;
        } while (p != _sent);
    }

    // Pre: cert. Post: la llista és buida (els nodes s'han alliberat).
    void clear() {
        while (_mida > 0) pop_front();
    }
};

#endif
