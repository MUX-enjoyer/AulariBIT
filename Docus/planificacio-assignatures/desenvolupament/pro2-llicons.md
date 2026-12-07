# PRO2 — Lliçons desenvolupades i activitats de precisió

Complement de [pro2.md](../pro2.md). Són exemples propis per convertir les especificacions en contingut docent. No substitueixen els contractes de les classes que proporciona el curs. Les activitats següents tenen identificadors d’ampliació `PRO2-Axx`, diferents del banc inicial; encara no tenen corrector implementat.

## 1. Derivar un bucle a partir d’un invariant

**Correspondència:** PRO2-T10, PRO2-T01. **Objectiu:** relacionar inicialització, conservació, finalització i cost, amb un mateix programa.

Volem sumar els elements d’un vector d’enters. Precondició: totes les sumes parcials caben en el tipus de `s`; el vector pot ser buit. Postcondició: el resultat és la suma de tots els elements.

```cpp
long long suma(const vector<int>& v) {
    long long s = 0;
    size_t i = 0;
    while (i < v.size()) {
        s += v[i];
        ++i;
    }
    return s;
}
```

Invariant a l’entrada del bucle: `0 ≤ i ≤ n` i `s = Σ v[j]` per `0 ≤ j < i`, amb `n = v.size()`. Inicialment el prefix és buit i la suma val zero. Si `i < n`, `v[i]` és accessible. La suma incorpora exactament el següent element i l’increment deixa el prefix amb longitud `i+1`. Quan la guarda és falsa, l’invariant força `i=n`; per tant, `s` ja és la suma total. La variant `n-i` és un enter no negatiu i disminueix una unitat: el bucle acaba.

Per a `[4,-2,7]`, les parelles `(i,s)` a les fronteres del bucle són `(0,0)`, `(1,4)`, `(2,2)`, `(3,9)`. El valor de `s` abans de la primera iteració no és `v[0]`. El cost és Θ(n), amb Θ(1) espai auxiliar. La precondició sobre sumes parcials és més forta que «la suma final cap»: una suma intermèdia podria desbordar encara que després hi hagués cancel·lació.

**PRO2-A01 — Reconstrucció de la prova.** Presentar quatre caselles: invariant, inicialització, conservació i variant. L’estudiant ordena fragments i escriu per què la guarda permet accedir a `v[i]`. Pistes: «Quina part del vector ja s’ha processat?» → «El prefix acaba just abans d’i» → «La suma del prefix buit és zero». Acceptar sumatori o formulació equivalent. Una prova que no vincula `i<n` amb l’accés rep feedback específic. Casos de traça: vector buit, un element, elements negatius. La justificació es corregeix amb rúbrica; ordenar fragments no acredita tota la prova.

## 2. Cerca binària sense errors als límits

**Correspondència:** PRO2-T10. Precondició: vector ordenat no decreixent. Representem candidats amb l’interval mig obert `[l,r)`, inicialment `[0,n)`. L’invariant és: si `x` apareix, almenys una aparició és dins l’interval candidat, llevat que ja s’hagi retornat un índex vàlid.

Calcular `m = l + (r-l)/2`. Si `v[m] < x`, fer `l=m+1`; si `v[m] > x`, fer `r=m`; si són iguals, retornar `m`. La guarda és `l<r`, i la variant és `r-l`. Mai no accedim a `v[n]`. Per `[2,4,4,9,12]` i `x=8`: intervals `[0,5)` amb `m=2`, després `[3,5)` amb `m=4`, després `[3,4)` amb `m=3`, finalment `[3,3)` i absència. No exigir el primer índex quan hi ha duplicats si el contracte només demana una aparició.

**PRO2-A02 — Repara les fronteres.** Donar l’actualització errònia `l=m` i el cas `[1,3]`, cercant `3`. L’estudiant identifica la iteració que no progressa i proposa `m+1`. Corrector de traces: comprovar límits, comparació i reducció estricta de la variant. Pistes: mida del candidat → cas de mida dos → excloure també l’element que ja sabem que és petit. Casos addicionals: buit, un element present/absent, tots iguals, objectiu menor/més gran que tots. Cost O(log n) comparacions i O(1) espai en aquesta versió iterativa.

## 3. Immersió recursiva: contracte públic i ajudant

**Correspondència:** PRO2-T04. Volem comprovar si una cadena és palíndroma sense crear substrings. La funció pública rep qualsevol cadena; l’ajudant rep un interval mig obert amb `0 ≤ l ≤ r ≤ s.size()`.

```cpp
bool pal(const string& s, size_t l, size_t r) {
    if (r-l <= 1) return true;
    return s[l] == s[r-1] && pal(s, l+1, r-1);
}
bool palindrom(const string& s) { return pal(s, 0, s.size()); }
```

Postcondició de l’ajudant: retorna cert exactament quan el segment `[l,r)` és palíndrom. La immersió introdueix paràmetres per expressar un subproblema; no exigeix al client calcular-los. Per `radar`, es comparen `r/r`, després `a/a`, i queda un segment d’un caràcter. Per `abca`, es compara `a/a` i després `b/c`: el curtcircuit evita una crida innecessària. La variant és `r-l`, que disminueix dos. Temps O(n) i pila O(n) en el pitjor cas; no prometre optimització de recursivitat de cua en C++.

**PRO2-A03 — Tria el contracte de l’ajudant.** Entrada: tres contractes candidats i una traça per cadena buida. Resposta correcta: interval mig obert, retorn exactament equivalent al palíndrom del segment. Error: calcular `s.size()-1` en una cadena buida amb un tipus sense signe. Pistes: representa el segment buit → evita restar abans del cas base → usa longitud `r-l`. Variant: longitud parella i desacord als extrems.

## 4. Iteradors: validesa, ordre i eliminació

**Correspondència:** PRO2-T03. Un iterador designa una posició segons el contracte del contenidor; `end()` és el límit i no es desreferencia. En una `std::list`, eliminar un node invalida els iteradors d’aquell node, però conserva els dels altres nodes. El retorn d’`erase` dona la posició següent.

```cpp
for (auto it = xs.begin(); it != xs.end(); ) {
    if (*it < 0) it = xs.erase(it);
    else ++it;
}
```

Amb `[3,-1,-2,4]`, el node `-1` s’elimina i l’iterador passa a `-2`; no s’incrementa una segona vegada. El resultat és `[3,4]`. La visita i les eliminacions costen Θ(n) per a aquesta llista. No traslladar aquesta regla a `vector`: les invalidacions i el cost són diferents.

**PRO2-A04 — Detecta el salt d’un node.** Mostrar `erase(it++)` seguit d’un altre `++it` al cos, i una parella de negatius consecutius. L’estudiant marca el node omès i reescriu les transicions. Corrector: seqüència d’identificadors de nodes visitats i llista final; cap desreferència de `end`. Pistes: què retorna `erase` → quants avanços fas → un sol avanç per branca. No deduir la correcció únicament del resultat d’un cas sense negatius consecutius.

## 5. Propietat de memòria i còpia d’una llista

**Correspondència:** PRO2-T06/T07. Suposem una llista simplement encadenada amb nodes propietat exclusiva del contenidor. Invariant: cadena finita sense cicles, cada node propietat d’una sola llista; el punter inicial és nul si està buida. Una còpia superficial del punter inicial crea dos propietaris dels mateixos nodes: destruir-los tots dos provocaria alliberament duplicat.

La còpia profunda crea un node nou per cada node original, conserva els valors i l’ordre i acaba la nova cadena amb nul. Amb A: `a1(5)→a2(8)→nul`, la còpia B és `b1(5)→b2(8)→nul`; `a1≠b1` i `a2≠b2`. Canviar B no altera A. Les adreces del dibuix són identificadors simbòlics, no adreces reals.

Destructor: guardar el següent abans de destruir el node actual. Assignació: tractar autoassignació i excepcions; una estratègia coherent és construir una còpia temporal i intercanviar representacions, si `swap` no llança. Un constructor de còpia que falla a mig camí ha de netejar els nodes ja creats: el destructor de l’objecte incomplet no resol per si sol una cadena gestionada amb punters crus. Aquesta lliçó requereix explicar la política d’excepcions, no amagar-la darrere del dibuix.

**PRO2-A05 — Classifica els punters.** Donar objectes A/B i nodes compartits. L’estudiant assigna propietari, observador o nul, i assenyala els nodes que B ha de copiar. Corrector: comparació del graf per identitat i valors, no per coordenades del dibuix. Pistes: qui destrueix cada node → què passa si A es destrueix primer → crea identitats noves. Casos: buida, un node, autoassignació i fallada simulada durant la còpia. L’últim cas és una simulació pedagògica, no una prova d’execució de C++.

## 6. Arbres: resultat d’un subarbre i cost

**Correspondència:** PRO2-T05/T08. Per calcular l’altura amb la convenció altura de l’arbre buit = 0 i altura d’una fulla = 1: `altura(t)=1+max(altura(esq),altura(dret))` si no és buit. Explicitar sempre la convenció: altres textos compten arestes i donen -1 a l’arbre buit.

Un arbre amb arrel A, fill esquerre B amb fulla D, i fill dret C té altures D=1, B=2, C=1, A=3. La funció retorna després de completar els fills: ordre de retorn postordre. Visita n nodes i n+1 subarbres buits: Θ(n). Espai de pila O(h), que pot ser Θ(n) en una cadena; no és sempre O(log n).

**PRO2-A06 — Completa les crides i retorns.** Mostrar un arbre de cinc nodes asimètric. Entrada: pila de crides, valor de retorn i node actiu. Corrector: simular el programa concret; si l’ordre dels operands no està fixat, no exigir un ordre d’avaluació de C++ que el llenguatge no garanteix. Per al traçador, separar explícitament `he=altura(esq)` i `hd=altura(dret)`. Pistes: cas buit → espera els dos fills → suma una sola unitat. Variant: arbre cadena per detectar la falsa hipòtesi d’equilibri.

## 7. Finder: índex espacial i identitat estable

**Correspondència:** PRO2-T09. El contracte històric consultat rep `const T*` a `add/update/remove` i retorna `set<const T*>` a `query(Rect)`. Finder observa objectes d’un altre propietari. Cal distingir la posició geomètrica de la identitat de l’objecte.

Si un objecte es mou, `update` ha de treure’l de les cel·les antigues i afegir-lo a les noves. Si una consulta toca tres cel·les i un mateix objecte és present a totes, el resultat l’inclou una vegada. Una graella uniforme redueix candidats en escenaris favorables, però no garanteix universalment O(log n): un objecte molt gran o molts objectes a la mateixa cel·la poden empitjorar el cost. Una consulta amb k resultats necessita almenys Ω(k) per enumerar-los.

**PRO2-A07 — Mou sense deixar residus.** Objecte X ocupa inicialment cel·les `{a,b}`, després `{b,c}`; la consulta d’a retorna X abans del moviment i res després. Entrada: contingut final de les tres cel·les i resultat de dues consultes. Corrector: conjunts d’identitats, sense ordre obligatori. Pistes: guarda la cobertura anterior → elimina a → deduplica els resultats. Casos: objecte que conté la consulta, contacte a frontera segons convenció explícita, objecte eliminat i objecte sense moviment. Si el propietari usa un `vector<T>`, una reassignació pot invalidar els punters: l’activitat ha d’incloure la política d’estabilitat d’adreces.

## Producció i avaluació

Cada lliçó es divideix en motivació, contracte, exemple resolt, contraexemple, activitat i repàs. Preparar una versió textual completa abans de gravar vídeo. Les traces són deterministes; les proves de correcció i decisions de disseny requereixen rúbrica amb evidències, no coincidència literal. Cap dels set exemples s’ha de presentar com un exercici oficial de Jutge.
