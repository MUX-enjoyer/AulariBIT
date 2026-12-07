#include "Rellotge.hh"

Rellotge::Rellotge() {
    _h = 0;
    _m = 0;
}

Rellotge::Rellotge(int h, int m) {
    _h = h;
    _m = m;
}

void Rellotge::avanca_minut() {
    ++_m;
    if (_m == 60) {
        _m = 0;
        _h = (_h + 1) % 24;
    }
}

void Rellotge::avanca(int minuts) {
    int total = _h * 60 + _m + minuts;
    _h = (total / 60) % 24;
    _m = total % 60;
}

int Rellotge::hora() const {
    return _h;
}

int Rellotge::minut() const {
    return _m;
}

bool Rellotge::abans_que(const Rellotge& r) const {
    return _h < r._h or (_h == r._h and _m < r._m);
}
