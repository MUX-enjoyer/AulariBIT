// Arbre general immutable, amb la interfície del chuletari de PRO2:
// Tree<T>(), Tree<T>(x), Tree<T>(x, fills), empty(), value(), num_children(), child(i).
// Implementació pròpia per a les proves dels capítols (els subarbres es comparteixen amb shared_ptr).
#ifndef TREE_HH
#define TREE_HH

#include <cassert>
#include <memory>
#include <vector>

template <typename T>
class Tree {
    struct Node {
        T x;
        std::vector<Tree> fills;
        Node(const T& x, const std::vector<Tree>& fills) : x(x), fills(fills) {}
    };
    std::shared_ptr<Node> p;

public:
    // Pre: cert. Post: l'arbre buit.
    Tree() {}

    // Pre: cert. Post: una fulla amb valor x.
    explicit Tree(const T& x) : p(std::make_shared<Node>(x, std::vector<Tree>())) {}

    // Pre: cap element de fills és buit.
    // Post: un arbre amb arrel x i aquests fills, en aquest ordre.
    Tree(const T& x, const std::vector<Tree>& fills) : p(std::make_shared<Node>(x, fills)) {
        for (const Tree& f : fills) assert(not f.empty());
    }

    // Pre: cert. Post: diu si l'arbre és buit.
    bool empty() const { return not p; }

    // Pre: l'arbre no és buit. Post: el valor de l'arrel.
    const T& value() const { assert(not empty()); return p->x; }

    // Pre: l'arbre no és buit. Post: el nombre de fills.
    int num_children() const { assert(not empty()); return int(p->fills.size()); }

    // Pre: l'arbre no és buit i 0 <= i < num_children(). Post: el fill i-èsim.
    Tree child(int i) const {
        assert(not empty() and 0 <= i and i < num_children());
        return p->fills[i];
    }
};

#endif
