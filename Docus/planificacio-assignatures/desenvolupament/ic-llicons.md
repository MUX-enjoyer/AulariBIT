# IC — Lliçons desenvolupades de bits a control

Complement de [ic.md](../ic.md) i [ic-von-neumann.md](../ic-von-neumann.md). Exemples propis, amb amplades i convencions explícites. Les activitats `IC-Axx` són especificacions addicionals; els seus correctors encara no estan implementats. No utilitzar aquestes convencions per inventar camps de la ISA oficial.

## 1. Un patró de bits necessita una interpretació

**Correspondència:** IC-T02/T05. `1110` representa 14 com a natural de quatre bits i −2 en complement a dos (Ca2). Els bits són els mateixos; canvia la funció d’interpretació. Amb n bits, el rang natural és `[0,2^n−1]` i el rang Ca2 és `[−2^(n−1),2^(n−1)−1]`.

Per codificar −5 amb vuit bits: escriure 5 com `00000101`, invertir (`11111010`) i sumar una unitat (`11111011`). Comprovació independent: 251−256=−5. El signe es determina pel bit de més pes, però el valor no s’obté canviant simplement el signe de la magnitud: això correspondria a una altra representació.

L’extensió de signe replica el bit més alt: `1011` (−5 en quatre bits) passa a `11111011`. L’extensió amb zeros produiria `00001011`, que és +11. Per truncar a menys bits cal comprovar si el valor és representable; retallar no conserva sempre el valor.

**IC-A01 — Canvia la interpretació.** Entrada: patró de quatre bits i dues caselles natural/Ca2. Per `1000`, esperar 8 i −8. Pistes: pes del bit de signe → resta 16 si el bit és 1 → comprova el rang. Variants: `0000`, `0111`, `1111`; el corrector accepta nombres enters, no exigeix format textual concret. Afegir una pregunta oberta: per què Ca2 té un negatiu més que positius?

## 2. Carry i overflow són preguntes diferents

**Correspondència:** IC-T04/T05. En quatre bits, `0111 + 0001 = 1000`. No hi ha carry de sortida, però +7+1 no cap en Ca2: overflow amb signe. En canvi, `1111 + 0001 = 0000` amb carry de sortida 1; interpretat en Ca2, −1+1=0 és correcte i no hi ha overflow amb signe.

Regla per suma en Ca2: hi ha overflow si els operands tenen el mateix signe i el resultat té el signe contrari. També equival a XOR entre carry d’entrada i de sortida del bit de signe. El carry de sortida respon si la suma natural necessita un bit addicional. Cap dels dos ha d’anomenar-se simplement «error» sense indicar la interpretació.

**IC-A02 — Classificador de sumes.** Omplir resultat truncat, carry i overflow. Casos de referència: `7+1→1000,C=0,V=1`; `15+1→0000,C=1,V=0` amb operands interpretats com −1 i +1 per a V; `8+8→0000,C=1,V=1` (−8+−8). Pistes: mantén cinc bits temporalment → interpreta els signes originals → compara signe del resultat. El corrector deriva flags amb una amplada fixa; no reutilitzar el carry de resta sense declarar si representa préstec o absència de préstec.

## 3. De la taula de veritat a una implementació

**Correspondència:** IC-T03. Definim `F(A,B,C)=1` exactament per a minterms 1,3,5,7, amb A com a bit de més pes. Taula: `000→0`, `001→1`, `010→0`, `011→1`, `100→0`, `101→1`, `110→0`, `111→1`. La forma canònica és `¬A¬BC + ¬ABC + A¬BC + ABC`. Factoritzant C i agrupant totes les combinacions d’A/B, obtenim F=C.

Al mapa de Karnaugh, columnes BC en ordre Gray `00,01,11,10` i files A=0/1. Les quatre cel·les amb C=1 formen un grup rectangular de quatre. La simplificació elimina A i B perquè varien dins el grup. No ordenar les columnes com `00,01,10,11`: trencaria l’adjacència d’un sol bit. Les vores del mapa també són adjacents.

**IC-A03 — Agrupa i comprova.** L’estudiant marca grups i escriu una expressió amb una gramàtica limitada: variables, NOT, AND, OR i parèntesis. Corrector proposat: enumerar les vuit assignacions i comparar la funció; la correcció no depèn d’usar exactament `C`. Si es demana cost mínim, separar equivalència funcional de minimització i indicar la biblioteca de portes. Pistes: on sempre val 1? → quines variables canvien? → conserva només C. No executar expressions amb `eval`.

## 4. Sumador complet i camí crític

**Correspondència:** IC-T03/T04. Per un bit amb entrades a,b,cin: `p=a XOR b`, `s=p XOR cin`, `cout=(a AND b) OR (p AND cin)`. La suma representa `a+b+cin = s + 2·cout`. En `a=b=cin=1`, el resultat és s=1, cout=1: 3 en dos bits.

Si totes les entrades arriben a t=0, XOR tarda 2 ns i AND/OR 1 ns: p arriba a 2; s a 4; `a AND b` a 1; `p AND cin` a 3; cout a 4. El retard és el màxim dels camins rellevants, no la suma de totes les portes del circuit. Aquest model ignora càrrega, cablejat i diferències de pujada/baixada; cal declarar-ho.

**IC-A04 — Propaga temps d’arribada.** Entrada: temps als cinc nodes interiors/sortides. Corrector: cada porta dona `max(temps_entrades)+retard`. Pistes: calcula p primer → la porta OR espera la seva entrada més tardana → no sumis portes paral·leles. Variant: cin arriba a 3 ns; aleshores s arriba a 5 i cout a 5. Mostrar una alternativa textual al dibuix.

## 5. Registre amb càrrega i reset

**Correspondència:** IC-T06. Model de registre de quatre bits amb flanc de pujada, reset síncron prioritari i enable. A cada flanc: si reset=1, Q←0; si reset=0 i enable=1, Q←D; en altre cas Q es conserva. Entre flancs Q no canvia, encara que D canviï. No confondre aquest registre amb un latch sensible a nivell.

Estat inicial Q=6. Als quatre flancs, `(reset,enable,D)` és `(0,0,9)`, `(0,1,9)`, `(1,1,5)`, `(0,0,12)`: els valors després del flanc són 6,9,0,0. La prioritat del reset explica el tercer resultat. Si el reset fos asíncron, la traça seria una altra quan canviés entre flancs.

**IC-A05 — Cronograma discret.** Situar Q després de cada flanc i explicar per què el canvi de D al mig d’un període no canvia Q. Pistes: busca només flancs actius → mira reset abans d’enable → conserva l’estat si no hi ha càrrega. Corrector: transició del model declarat. No simular metastabilitat amb aquest model; setup/hold s’expliquen com a condicions temporals addicionals.

## 6. Màquina d’estats per detectar 101

**Correspondència:** IC-T06/T07/T10. Detector Mealy amb solapament: S0 no té prefix útil, S1 ha vist `1`, S2 ha vist `10`. Sortida z associada a la transició, no al nom de l’estat.

| Estat | x | Següent | z |
|---|---:|---|---:|
| S0 | 0 | S0 | 0 |
| S0 | 1 | S1 | 0 |
| S1 | 0 | S2 | 0 |
| S1 | 1 | S1 | 0 |
| S2 | 0 | S0 | 0 |
| S2 | 1 | S1 | 1 |

Amb entrada `10101`, z és `00101`. Després de detectar `101`, conservem el darrer `1` com a prefix d’una possible detecció següent. Una versió Moore necessitaria definir altres estats i una altra alineació temporal de la sortida; no barrejar les traces.

**IC-A06 — Completa transicions i solapaments.** Esborrar les dues files de S2 i demanar la traça. Pistes: quin sufix encara és prefix? → després de 101 queda un 1 útil → torna a S1. Corrector: taula i seqüència de sortides, amb estat inicial S0. Variants: `11101`, `1001`, cadena buida. Per codificació binària S0=00,S1=01,S2=10, declarar què fa l’estat no usat 11, per exemple retornar a S0 amb z=0.

## 7. Separar camí de dades i control

**Correspondència:** IC-T07/T08/T10. Exemple funcional: sumar una seqüència de naturals rebuts amb senyal `valid`; acabar amb un zero. Registres S (acumulador) i X (dada capturada). Estats: INIT posa S=0; WAIT espera valid; CAP carrega X; TEST decideix si X=0; ADD fa S←S+X i torna a WAIT; DONE indica acabament. Perquè una dada no es compti repetidament, cal un protocol que indiqui quan el productor pot canviar-la i quan ha de retirar valid. Aquest esquema requereix concretar handshake abans de convertir-lo en circuit.

El camí de dades conté registres, multiplexors, comparador i sumador. La unitat de control produeix ordres de càrrega, selecció i estat següent; rep condicions com `X_zero`. Una ROM de control és una implementació possible d’una funció de transició/sortides, no un registre que sumi dades.

**IC-A07 — Ordres compatibles.** Donar una taula amb estat, `loadS`, font de S, `loadX` i `done`. Solució: INIT carrega zero a S; CAP carrega entrada a X; ADD carrega S+X; DONE activa done; WAIT/TEST conserven registres. Pistes: quins registres canvien? → una càrrega necessita una font → provar no implica escriure. No codificar una paraula oficial de 46/50 bits: aquest exemple usa senyals simbòlics.

## 8. Adreces, memòria i instruccions

**Correspondència:** IC-T11/T12/T13/T14. Una memòria de 256 paraules de 16 bits necessita 8 bits d’adreça de paraula i conté 4096 bits = 512 bytes. Si l’adreçament fos per byte per al mateix total, caldrien 9 bits. Amplada d’adreça i amplada de dada són magnituds diferents.

En el prototip propi von Neumann, cada cel·la és una paraula simbòlica i PC avança una cel·la per instrucció. No deduir d’això l’increment del PC de SISA. Una lectura funcional passa per adreça i dada; un `load` acaba escrivint al banc de registres, un `store` escriu a memòria. En una memòria unificada d’un sol port, lectura d’instrucció i accés a dada competeixen pel mateix recurs si es volen simultanis. Harvard separa aquests camins; això no determina per si sol totes les propietats del processador.

**IC-A08 — Calcula capacitat i detecta conflicte.** Primera part: 1024 paraules de 32 bits → 10 bits d’adreça de paraula, 32768 bits, 4096 bytes. Segona: assenyalar el conflicte entre fetch i lectura de dada simultanis en un únic port. Pistes: compta posicions → multiplica pel nombre de bits de cada posició → divideix per vuit per bytes. Corrector: magnituds i unitats estructurades, sense confondre KiB amb kB. Per a models reals, indicar ports, latència i unitat d’adreçament.

## Guió de repàs integrador

Llegir una dada → interpretar-la en Ca2 → sumar amb amplada fixa → calcular flags → capturar el resultat al flanc → guardar-lo a memòria. Fer explicar quins passos són combinacionals i quins actualitzen estat. Avaluar per separat la representació, la funció lògica, la temporització i les ordres de control: un resultat numèric correcte no acredita totes quatre parts.
