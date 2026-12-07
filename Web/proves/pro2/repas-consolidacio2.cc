#include <iostream>
#include <vector>
using namespace std;

// Pre: v no és buit.
// Post: mini és el mínim de v i maxi n'és el màxim.
void extrems(const vector<int>& v, int& mini, int& maxi) {
    mini = maxi = v[0];
    for (int x : v) {
        if (x < mini) mini = x;
        if (x > maxi) maxi = x;
    }
}

int main() {
    vector<int> v = {4, -2, 9, 0};
    int a, b;
    extrems(v, a, b);
    cout << a << ' ' << b << endl;
}
