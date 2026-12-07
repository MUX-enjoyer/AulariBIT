#include <iostream>
#include "Interval.hh"
using namespace std;

int main() {
    Interval x(7, 3);  // [3, 7]
    cout << x.inici() << ' ' << x.fi() << ' ' << x.longitud() << endl;
    Interval y(6, 10);
    Interval z(9, 12);
    cout << x.conte(5) << x.conte(8) << ' ' << x.es_solapa(y) << x.es_solapa(z) << endl;
    Interval w = x.interseccio(y);
    cout << w.inici() << ' ' << w.fi() << endl;
    x.uneix(z);
    cout << x.inici() << ' ' << x.fi() << ' ' << x.longitud() << endl;
}
