// Arbre binari immutable, amb la mateixa interfície que fa servir PRO2:
// BinTree<T>(), BinTree<T>(x), BinTree<T>(x, esq, dre), empty(), left(), right(), value().
// Implementació pròpia per a les proves dels capítols (els subarbres es comparteixen amb shared_ptr,
// així que copiar un arbre o agafar-ne un fill costa Θ(1)).
#ifndef BINTREE_HH
#define BINTREE_HH

#include <cassert>
#include <memory>

template <typename T>
class BinTree {
    struct Node {
        T x;
        BinTree esq, dre;
        Node(const T& x, const BinTree& esq, const BinTree& dre) : x(x), esq(esq), dre(dre) {}
    };
    std::shared_ptr<Node> p;

public:
    // Pre: cert. Post: l'arbre buit.
    BinTree() {}

    // Pre: cert. Post: una fulla amb valor x.
    explicit BinTree(const T& x) : p(std::make_shared<Node>(x, BinTree(), BinTree())) {}

    // Pre: cert. Post: un arbre amb arrel x, fill esquerre esq i fill dret dre.
    BinTree(const T& x, const BinTree& esq, const BinTree& dre) : p(std::make_shared<Node>(x, esq, dre)) {}

    // Pre: cert. Post: diu si l'arbre és buit.
    bool empty() const { return not p; }

    // Pre: l'arbre no és buit. Post: el fill esquerre.
    BinTree left() const { assert(not empty()); return p->esq; }

    // Pre: l'arbre no és buit. Post: el fill dret.
    BinTree right() const { assert(not empty()); return p->dre; }

    // Pre: l'arbre no és buit. Post: el valor de l'arrel.
    const T& value() const { assert(not empty()); return p->x; }
};

#endif
