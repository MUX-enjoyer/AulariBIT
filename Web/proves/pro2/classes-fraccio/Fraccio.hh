// TAD Fraccio: un nombre racional num/den.
#ifndef FRACCIO_HH
#define FRACCIO_HH

class Fraccio {
public:
    // Constructores

    // Pre: cert. Post: la fracció 0/1.
    Fraccio();

    // Pre: den != 0. Post: la fracció num/den.
    Fraccio(int num, int den);

    // Modificadores

    // Pre: cert. Post: el paràmetre implícit val el que valia més f.
    void suma(const Fraccio& f);

    // Pre: cert. Post: el paràmetre implícit val el que valia per f.
    void multiplica(const Fraccio& f);

    // Pre: el paràmetre implícit no és zero.
    // Post: el paràmetre implícit val 1 dividit pel que valia.
    void inverteix();

    // Consultores

    // Pre: cert. Post: retorna el numerador de la fracció simplificada.
    int numerador() const;

    // Pre: cert. Post: retorna el denominador (positiu) de la fracció simplificada.
    int denominador() const;

    // Pre: cert. Post: retorna si el paràmetre implícit i f són el mateix nombre.
    bool es_igual(const Fraccio& f) const;

    // Pre: cert. Post: retorna el valor de la fracció com a double.
    double valor() const;

    // Mètodes de classe

    // Pre: a i b no són tots dos zero.
    // Post: retorna el màxim comú divisor de |a| i |b|.
    static int mcd(int a, int b);

private:
    int _num, _den;
    // Invariant de la representació: _den > 0 i mcd(_num, _den) = 1.

    // Pre: _den != 0. Post: _num/_den és la mateixa fracció i compleix l'invariant.
    void simplifica();
};

#endif
