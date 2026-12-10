#include <iostream>
struct node_llista { int info; node_llista* ant; node_llista* seg; };
node_llista* primer_node = nullptr; node_llista* ultim_node = nullptr;
void afegeix(int x) { node_llista* n = new node_llista{x, ultim_node, nullptr}; if (ultim_node) ultim_node->seg = n; else primer_node = n; ultim_node = n; }
void treu(int x) {
    node_llista* p = primer_node;
    while (p != nullptr) {
        if (p->info == x) {
            p->ant->seg = p->seg;
            p->seg->ant = p->ant;
            delete p;
        }
        p = p->seg;
    }
}
int main() { afegeix(5487); afegeix(72215); afegeix(31896); treu(72215); for (node_llista* p = primer_node; p; p = p->seg) std::cout << p->info << '\n'; }
