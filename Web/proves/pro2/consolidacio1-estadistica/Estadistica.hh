// TAD Estadistica: va rebent notes (de 0 a 10) i en dona la quantitat, la mitjana i la màxima.
#ifndef ESTADISTICA_HH
#define ESTADISTICA_HH

class Estadistica {
public:
    // Pre: cert. Post: una estadística sense cap nota.
    Estadistica();

    // Pre: 0 <= nota <= 10. Post: s'ha afegit la nota.
    void afegeix(double nota);

    // Pre: cert. Post: retorna quantes notes s'han afegit.
    int quantitat() const;

    // Pre: quantitat() > 0. Post: retorna la mitjana de les notes afegides.
    double mitjana() const;

    // Pre: quantitat() > 0. Post: retorna la nota més alta afegida.
    double maxima() const;

    // Pre: cert. Post: retorna quantes notes afegides són >= 5.
    int aprovats() const;

private:
    int _n;          // quantes notes
    double _suma;    // suma de les notes
    double _max;     // la nota més alta (no té sentit si _n = 0)
    int _aprovats;   // quantes notes >= 5
    // Invariant: _n >= 0; 0 <= _aprovats <= _n; si _n = 0, _suma = 0;
    //            si _n > 0, _max és el màxim i _suma la suma de les _n notes afegides.
};

#endif
