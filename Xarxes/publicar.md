# Publicar a Instagram

Res no es publica ni es desa a Instagram sense el sí de qui porta el compte.

## Calendari

| Post | Quan | Estat |
|---|---|---|
| `01-fixat-presentacio` | 18-11-2026 | Publicat i fixat |
| `02-pro2-punters` | 9-12-2026 | Fet (el primer de temari) |
| `03-par-false-sharing` | dijous 10-12-2026, 12:00 | Programat |
| `04-pro2-fuites` | dimarts 15-12-2026, 12:00 | Programat |
| `05-par-padding-matrius` | dijous 17-12-2026, 12:00 | Programat |
| `06-pro2-boles-arbre` | dimarts 22-12-2026, 12:00 | Programat |
| `07-par-torrons-block` | dijous 24-12-2026, 12:00 | Programat |
| `08-pro2-treure-nodes` | dimarts 29-12-2026, 12:00 | Programat |
| `09-par-bon-any-directori` | dijous 31-12-2026, 12:00 | Programat |

Ritme: dimarts PRO2 i dijous PAR, a les 12:00. Fins als exàmens de gener, temes dels últims temes (PRO2 T7; PAR T4 i T5), i si es pot, lligats a l'actualitat (Nadal, Cap d'Any…); res de política.

## Com es programa

Des del navegador (Claude in Chrome), a instagram.com:

1. «Crea» → puja els PNG del post en ordre (`01.png`, `02.png`…).
2. Al pas «Crop», tria la proporció **4:5** (per defecte retalla en 1:1).
3. Al pas del peu de foto, enganxa `peu.txt` (el fa `genera.mjs` a partir del `README.md`).
4. «Schedule content» (a sota del peu de foto) → data al calendari i l'hora camp a camp: hores, minuts i AM/PM (les 12:00 del migdia són 12:00 PM; escriure-ho tot d'un cop no omple els minuts) → «Schedule». Deixa «Add AI label» apagat: els dibuixos són fets amb codi.
5. Comprova-ho al calendari d'instagram.com/scheduled_content/.

Els programats es veuen i s'editen a instagram.com/scheduled_content/ (per desar, «Save»; «Share» el publica ja). La web d'Instagram no desa esborranys: tancar és descartar. Les històries no es poden pujar des de la web: es deixen en 9:16 i es pugen des del mòbil.

## El peu de foto

- La primera frase no repeteix el ganxo de la portada: el complementa (una pregunta, un detall que la portada no diu).
- Tres o quatre línies del que s'hi aprèn, «… a aularibit.cat (enllaç a la bio).» i «Projecte independent de la FIB i la UPC.».
- Hashtags reals, en català o del nínxol UPC/FIB, comprovats al cercador d'Instagram. Res només en anglès.

## Hashtags comprovats

| Hashtag | Posts (9-12-2026) |
|---|---|
| #UPC | 349 k |
| #FIB | 197 k |
| #cplusplus | 173 k |
| #enginyeria | 19 k |
| #informàtica | 18 k |
| #programació | 15,6 k (sense accent, 3.000) |
| #estudiants | 13 k |
| #apunts | 5.000 |
| #openmp | 676 |
| #segmentationfault | 500 |

## El perfil

- Bio (150/150, el camp compta en UTF-16): «🔧 Creant l'educació del S.XXI / 💻 Teoria, vídeos, exercicis i apunts d'informàtica online / 🔓 Independent de la FIB i la UPC / 🚀 Impulsat per @regor.bit». A la bio, «FIB» només a «Independent de la FIB i la UPC».
- Foto de perfil: `Docus/marca/xarxes/aularibit-xarxes-clar.png`. Es desa sola en triar el fitxer: ensenya-la abans.
- L'enllaç del perfil només es pot editar des del mòbil.
- Ubicació: mai la FIB (som independents); millor llocs com «Molino Roa».
