// TAD Interval: un interval tancat [a, b] d'enters.
#ifndef INTERVAL_HH
#define INTERVAL_HH

class Interval {
public:
    // Pre: cert. Post: l'interval que va del més petit de x i y al més gran.
    Interval(int x, int y);

    // Pre: cert. Post: retorna l'extrem esquerre.
    int inici() const;

    // Pre: cert. Post: retorna l'extrem dret.
    int fi() const;

    // Pre: cert. Post: retorna quants enters conté l'interval.
    int longitud() const;

    // Pre: cert. Post: retorna si x és dins de l'interval.
    bool conte(int x) const;

    // Pre: cert. Post: retorna si el paràmetre implícit i i tenen algun enter en comú.
    bool es_solapa(const Interval& i) const;

    // Pre: cert. Post: el paràmetre implícit és el menor interval que conté
    //      el paràmetre implícit original i i.
    void uneix(const Interval& i);

    // Pre: el paràmetre implícit i i es solapen.
    // Post: retorna l'interval format pels enters que són alhora al p.i. i a i.
    Interval interseccio(const Interval& i) const;

private:
    int _a, _b;
    // Invariant de la representació: _a <= _b.
};

#endif
