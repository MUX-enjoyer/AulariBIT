// TAD Rellotge: una hora del dia, de 00:00 a 23:59.
#ifndef RELLOTGE_HH
#define RELLOTGE_HH

class Rellotge {
public:
    // Pre: cert. Post: un rellotge que marca les 00:00.
    Rellotge();

    // Pre: 0 <= h < 24 i 0 <= m < 60. Post: un rellotge que marca h:m.
    Rellotge(int h, int m);

    // Pre: cert. Post: el rellotge marca un minut més (després de 23:59 ve 00:00).
    void avanca_minut();

    // Pre: minuts >= 0. Post: el rellotge marca aquests minuts més.
    void avanca(int minuts);

    // Pre: cert. Post: retorna l'hora (0..23).
    int hora() const;

    // Pre: cert. Post: retorna el minut (0..59).
    int minut() const;

    // Pre: cert. Post: retorna si aquest rellotge marca una hora anterior a la de r.
    bool abans_que(const Rellotge& r) const;

private:
    int _minuts;  // la representació: minuts des de les 00:00 (0..1439)
};

#endif
