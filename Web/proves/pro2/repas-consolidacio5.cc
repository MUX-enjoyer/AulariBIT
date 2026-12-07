#include <iostream>
using namespace std;

int main() {
    int a = 7, b = 2;
    cout << a / b << ' ' << a % b << ' ' << double(a) / b << endl;
    cout << (a > 5 and b > 5) << ' ' << (a > 5 or b > 5) << endl;
}
