// Cues: el joc de la patata calenta.
#include <iostream>
#include <queue>
#include <string>
using namespace std;

// Pre: jugadors no és buida i k >= 1.
// Post: retorna el guanyador del joc: es passa la patata k vegades,
//       qui la té queda eliminat, i es torna a començar fins que en queda un.
//       jugadors queda buida (és una còpia).
string patata(queue<string> jugadors, int k) {
    while (jugadors.size() > 1) {
        for (int i = 0; i < k; ++i) {  // k passades: el del davant va al final
            jugadors.push(jugadors.front());
            jugadors.pop();
        }
        cout << "Eliminat: " << jugadors.front() << endl;
        jugadors.pop();
    }
    return jugadors.front();
}

int main() {
    queue<string> c;
    for (string nom : {"Anna", "Biel", "Carla", "Dani", "Eva"}) c.push(nom);
    string guanyador = patata(c, 2);
    cout << "Guanya: " << guanyador << endl;
}
