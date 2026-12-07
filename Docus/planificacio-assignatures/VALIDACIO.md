# Validació de la planificació i del prototip

Comprovacions del 4 d’octubre de 2026. Distingim lectura de fonts, coherència documental i execució del prototip. Aquestes comprovacions no acrediten que el banc de problemes estigui implementat ni que el simulador reprodueixi SISC/SISA.

## Fonts consultades

- Les fitxes públiques FIB de PRO2, IC i EDA han retornat HTTP 200; s’han llegit objectius i continguts. En PRO2 s’ha contrastat la matriu de 21 objectius i els set blocs de temari.
- El repositori històric PRO2 s’ha recuperat i llegit al commit indicat a FONTS.md. No s’han executat les seves solucions ni els scripts dels adjunts.
- El portal `pro2.cs.upc.edu` continua refusat pel proxy amb 403. El domini s’ha desat a l’esborrany de xarxa; la seva lectura continua pendent. Això no impedeix la lectura ja completada de la fitxa pública FIB.

## Nucli del simulador

Executat amb Node 24 sobre `visuals/von-neumann.js`. Resultats esperats i observats:

| Programa | Resultat | Instruccions completades | Fases executades | Estat |
|---|---|---:|---:|---|
| Suma | M[24]=6, R0=0, R1=6 | 16 | 58 | Passa |
| Memòria | M[26]=12 | 5 | 21 | Passa |
| Desbordament unsigned | M[24]=0, carry=1, overflow signed=0 | 5 | 19 | Passa |

També s’han comprovat captura d’IR i avanç de PC, RegWrite inactiu fins a WB de LD, reinici que buida la traça, estat estable després de HALT, error quan PC apunta a dades i rebuig de substituir codi amb `setData`.

El nucli és un script clàssic per al navegador que publica `AularibitVonNeumann`. El projecte és ESM; per a una comprovació amb Node cal importar el fitxer i accedir a aquest objecte global. No pressuposis un export ESM anomenat `Machine`.

## Navegador i ús

Verificat amb Chromium i Playwright, servint els dos fitxers només per a la comprovació HTTP interna. El navegador de l’entorn bloqueja la navegació directa `file://`; per això no s’ha acreditat aquest mode d’obertura en aquesta instància. El prototip no requereix cap servei extern ni paquets de l’aplicació per funcionar; un navegador que permeti fitxers locals pot carregar els dos fitxers del mateix directori.

Comprovacions completades:

- Avanç d’una fase i finalització d’una instrucció mitjançant botons.
- Execució dels tres programes amb resultats correctes i longitud de traça.
- Botons d’avanç desactivats després de HALT; reinici i canvi de programa.
- Reproducció, pausa i retorn a avanç manual.
- Descàrrega JSON amb estat i traça.
- Canvi de mode clar/fosc i execució d’un pas amb tecla Enter.
- Vista d’escriptori a 1440×1000 i vista mòbil a 390×844, sense desbordament horitzontal del document; la traça ampla té desplaçament intern.
- Cap error JavaScript capturat durant aquestes interaccions.
- Revisió visual de les captures d’escriptori i mòbil: s’ha corregit un recorregut dibuixat que travessava el bloc ALU i s’ha ampliat la taula de traça per evitar columnes il·legibles al mòbil. Els valors de les cel·les de dades també es mostren fora de la zona desplaçable.

Això és una comprovació funcional de les interaccions indicades. No és una auditoria completa d’accessibilitat, ni una prova sobre tots els navegadors, ni una validació de totes les possibles entrades al model.

## Esquemes i coherència documental

Els **11 esquemes Mermaid** s’han comprovat correctament amb el parser Mermaid 11.12.0: un d’itinerari, un de PRO2, tres de base IC i sis de von Neumann. S’han renderitzat nou SVG d’IC. S’ha corregit un punt i coma que el parser de seqüència interpretava com un separador d’instruccions. La versió s’ha instal·lat fora del checkout únicament com a eina de verificació; no s’ha afegit al package.json d’AulariBIT. El parser detecta sintaxi, no garanteix correctesa del circuit. La revisió conceptual distingeix els esquemes funcionals propis de les taules docents encara no disponibles.

S’ha revisat visualment el SVG del camí de dades dins d’un document HTML. La captura directa d’un document SVG a Chromium havia excedit el temps màxim; la inserció HTML ha permès revisar-lo. S’ha fet explícit el camp immediat que va d’IR a LDI i s’ha regenerat el SVG corresponent. El servidor temporal de comprovació s’ha aturat en acabar.

Comprovar identificadors únics d’activitats/conceptes i tots els enllaços locals de la carpeta. Els problemes són especificacions amb solució proposada, no resultats d’un corrector executat. Els 99 exercicis dels Markdown principals i els 12 de l’annex sumen 111; els 32 integradors es compten separadament.

## Integració pendent

No s’ha modificat cap fitxer de l’aplicació, dependència ni lockfile. Els fitxers nous són documentació i el prototip independent. No s’ha desplegat ni publicat res. No s’ha tornat a compilar Astro perquè els fitxers nous no s’han integrat a cap ruta o import de l’aplicació.

Per integrar el prototip, cal una tasca específica: component, metadades d’activitat, permisos d’accés, progrés si correspon, i comprovacions de la ruta resultant. Per implementar SISC exactament, primer obtenir taules i esquemes versionats i comparar traces amb solucions docents.
# Ampliació de lliçons i catàleg

S’han afegit set lliçons desenvolupades de PRO2 i vuit d’IC amb activitats `PRO2-A01..A07` i `IC-A01..A08`. S’ha verificat la unicitat d’aquests quinze identificadors i l’existència dels enllaços locals dels Markdown.

El generador del catàleg s’ha executat i ha verificat 32 temes, 96 grups conceptuals i 99 exercicis principals. Comprova referències conceptuals, duplicats i presència d’enunciat/solució. Dues generacions consecutives han produït el mateix SHA-256. Això acredita l’extracció reproduïble, no una revisió docent completa ni la correcció dels correctors futurs. Les ampliacions són contingut redactat; no s’hi han executat programes C++ ni circuits físics.
