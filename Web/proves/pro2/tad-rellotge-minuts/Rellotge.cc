#include "Rellotge.hh"

Rellotge::Rellotge() {
    _minuts = 0;
}

Rellotge::Rellotge(int h, int m) {
    _minuts = h * 60 + m;
}

void Rellotge::avanca_minut() {
    _minuts = (_minuts + 1) % 1440;
}

void Rellotge::avanca(int minuts) {
    _minuts = (_minuts + minuts) % 1440;
}

int Rellotge::hora() const {
    return _minuts / 60;
}

int Rellotge::minut() const {
    return _minuts % 60;
}

bool Rellotge::abans_que(const Rellotge& r) const {
    return _minuts < r._minuts;
}
