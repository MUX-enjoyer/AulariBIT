// Cues, exercici: simulació d'un caixer amb una cua de clients.
#include <iostream>
#include <queue>
using namespace std;

struct Client {
    int arribada;  // minut en què arriba
    int durada;    // minuts que triga a ser atès
};

// Pre: els clients de c estan en ordre d'arribada.
// Post: retorna la suma dels minuts que han esperat tots els clients
//       abans de començar a ser atesos, amb un sol caixer.
int espera_total(queue<Client> c) {
    int lliure = 0;  // minut en què el caixer acaba amb el client anterior
    int total = 0;
    while (not c.empty()) {
        Client cl = c.front();
        c.pop();
        int inici = cl.arribada > lliure ? cl.arribada : lliure;
        total += inici - cl.arribada;
        lliure = inici + cl.durada;
    }
    return total;
}

int main() {
    queue<Client> c;
    int a, d;
    while (cin >> a >> d) c.push({a, d});
    cout << espera_total(c) << endl;
}
