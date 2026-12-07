# Post fixat: què és AulariBIT

Carrusel de 10 imatges (1080 × 1350), en mode clar, per tenir fixat al perfil. Ven què hi trobaràs ensenyant la web de debò, a mida d'ordinador. No diu quines assignatures hi ha, perquè no caduqui.

1. `01.png`: portada, el ganxo («I si no calgués anar a classe per tenir tot el temari?») amb la web al darrere. Sense logo: el logo es presenta a la 3.
2. `02.png`: per què existeix («Aprendre no hauria de dependre de… / Sinó que hauria de ser una experiència clara, ordenada i pensada per a tu»).
3. `03.png`: què és AulariBIT, amb el logo: una web per estudiar, amb tot el temari de les assignatures en un sol lloc.
4. `04.png`: teoria explicada a fons (l'arbre de tasques de PAR).
5. `05.png`: figures interactives (l'arbre binari de cerca de PRO2).
6. `06.png`: vídeos, conceptes explicats en pocs minuts (un fotograma de les diapositives, a `Material/pro2/diapositives/`).
7. `07.png`: exercicis interactius que t'expliquen l'error (el primer de punters, muntat aquí perquè encara no és a la web).
8. `08.png`: tot el temari en PDF.
9. `09.png`: el teu compte i el progrés (la pàgina de PRO2 amb les rodonetes de «fet»).
10. `10.png`: l'isotip, Per a tothom · Gratuït · En català, i l'adreça sola.

Altres portades per triar, a `propostes/`: B «Ningú t'ho havia explicat així» (collage de figures), C «Els apunts que t'hauria agradat tenir» (el PDF) i D «Deixa d'empollar. Comença a entendre» (la figura interactiva). Per canviar-la, intercanvia les `<section>` a `carrusel.html`.

Estil: sota el text, un plafó de color a sang (indi i corall, alternats) amb la captura a sobre, dins d'una finestra de navegador de la marca (cantonades tallades i barra indi amb l'isotip). Sobre crema, el corall no va mai en text (no té prou contrast): només en franges, blocs i ombres. Sobre indi, sí.

## Com es fa

- `carrusel.html`: cada `<section>` és una imatge; les que porten `data-fitxer` es desen amb aquell nom.
- `captures.mjs`: fa les captures d'aularibit.cat (1440 px, mode clar), el fotograma del vídeo i tres pàgines dels apunts de PAR, a `captures/`. Només cal tornar-lo a executar si la web canvia (cal `pdftoppm`).
- `genera.mjs`: fa els PNG.

Des de l'arrel del repositori:

```bash
node Xarxes/instagram/01-fixat-presentacio/captures.mjs   # només si la web ha canviat
node Xarxes/instagram/01-fixat-presentacio/genera.mjs
```

## Peu de foto (proposta)

> I si no calgués anar a classe per tenir tot el temari? 👀
>
> AulariBIT: coneixement de qualitat, en català i accessible a tothom. Teoria explicada a fons, figures interactives, vídeos curts, exercicis interactius, apunts en PDF i el teu progrés, tot en un sol lloc.
>
> 🔗 aularibit.cat (enllaç a la bio)
>
> Projecte independent de la FIB i la UPC.
