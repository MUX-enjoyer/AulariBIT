# PRO2 · Treure un node mentre recorres la llista

Carrusel de la sèrie de temari, per al dia de la Loteria de Nadal. Surt de PRO2 7.9 «Eliminar mentre es recorre» (i `treu_node`). Un sol exemple a tot el post: una llista doblement enllaçada amb tres números de loteria (05487, 72215, 31896), de la qual traiem el 72215.

**A programar** per al dimarts 22-12-2026 a les 12:00.

1. Portada: «El programa funciona… i està MALAMENT», amb el codi (`delete p;` i després `p = p->seg;`) i l'error d'AddressSanitizer.
2. La llista doblement enllaçada: cada node, un número i `ant` i `seg`. Ha sortit el 72215 i el volem treure.
3. Primer, els veïns se'l salten (les dues línies que el desenganxen; les fletxes noves en corall, fent un arc).
4. Després, `delete`: el node esborrat, i `p` (en corall) encara hi apunta.
5. I el bucle continua: `p = p->seg` llegeix el node esborrat. Sovint funciona, però la memòria ja no és teva.
6. Amb una opció del compilador, l'error SURT: el terminal de debò (`-fsanitize=address`).
7. La solució: guardar el següent abans del `delete` i avançar amb la còpia.
8. La regla: els veïns se'l salten i després `delete`; si estàs recorrent, guarda el següent abans del `delete`.
9. Sense número: «Treu nodes sense ensurts amb el T7 de PRO2 a».

L'error és el de debò: `treu.cc` (en aquesta carpeta), compilat amb `g++ -g -fsanitize=address`. Sense l'opció, el programa acaba bé i escriu 5487 i 31896. Als apunts, el mateix ho fa `treu_node`, que retorna el següent.

Els nodes són `data-nodes` de `../../plantilles/dibuixos.js`.

```bash
node Xarxes/plantilles/genera.mjs Xarxes/posts/06-pro2-treure-nodes (ara 08-pro2-treure-nodes) --fletxa --mira
```

## Peu de foto

> Treus un node, el programa acaba bé i la llista surt correcta… però ha llegit memòria que ja no era seva. 🎄
>
> En una llista doblement enllaçada, per treure un node, els veïns se'l salten i després fas delete. Però si estàs recorrent la llista, el p = p->seg de després llegeix un node que ja no existeix.
> Llisca i mira com evitar-ho 👉
>
> Tota la implementació d'estructures amb punters, explicada pas a pas, a aularibit.cat (enllaç a la bio).
>
> Projecte independent de la FIB i la UPC.
>
> #programació #cplusplus #cpp #informàtica #enginyeria #FIB #UPC #estudiants #apunts
