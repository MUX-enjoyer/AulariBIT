#!/usr/bin/env bash
# Passa al repo públic (MUX-enjoyer/AulariBIT) l'últim commit del privat, en un sol commit nou.
# Se salta el que és a EXCLOU. Explicat a Docus/repo-public.md.
#
#   npm run public          (des de Web/)
#
# Abans de publicar, ensenya què canvia i demana que diguis «s».
set -euo pipefail

PUBLIC=${AULARIBIT_PUBLIC:-'https://github.com/MUX-enjoyer/AulariBIT.git'}
# Mai al públic: les bases, el material de la FIB (també la guia de laboratoris de PAR), la configuració local (agents, VS Code) i els
# workflows (el desplegament només té sentit al privat)
EXCLOU=('Docus/privat' 'Material/pro2/fib' 'Material/par/extres/par-guia-laboratoris.pdf' '.claude' '.vscode' '.github')

# Els commits del públic surten amb els dos comptes, perquè tots dos hi apareguin
AUTOR_NOM='RogeR Bitlloch'
AUTOR_CORREU='roger.bitlloch@estudiantat.upc.edu'
COAUTOR='Mux-Enjoyer <roger.bitgal@gmail.com>'

ARREL=$(git rev-parse --show-toplevel)
cd "$ARREL"

if [ -n "$(git status --porcelain)" ]; then
	echo "Hi ha canvis sense commit. Fes-ne commit (o desa'ls) abans d'actualitzar el públic." >&2
	exit 1
fi
SHA=$(git rev-parse --short HEAD)

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
DESTI="$TMP/public"
git clone -q "$PUBLIC" "$DESTI" 2>/dev/null
cd "$DESTI"
git checkout -q -B main
BUIT=0
git rev-parse -q --verify HEAD >/dev/null || BUIT=1

# Es buida i s'omple amb el que hi ha a HEAD del privat, menys EXCLOU
git rm -rq --ignore-unmatch . >/dev/null
EXCLUSIONS=()
for e in "${EXCLOU[@]}"; do EXCLUSIONS+=(":(exclude)$e"); done
git -C "$ARREL" archive HEAD -- . "${EXCLUSIONS[@]}" | tar -x -C "$DESTI"

# Comprovació: res del que s'exclou no hi pot ser
for e in "${EXCLOU[@]}"; do
	if [ -e "$DESTI/$e" ]; then
		echo "Error: $e hi és igualment. No es publica res." >&2
		exit 1
	fi
done

git add -A
if git diff --cached --quiet; then
	echo "El públic ja està al dia amb $SHA."
	exit 0
fi

echo "Canvis que passen al públic (fins a $SHA del privat):"
git diff --cached --stat | tail -n 25
read -r -p "Ho publico? [s/N] " resposta
[ "$resposta" = 's' ] || { echo 'No s’ha publicat res.'; exit 0; }

commit() {
	git -c user.name="$1" -c user.email="$2" commit -q -m "$3" -m "Co-authored-by: $4"
}
DATA=$(date +%-d-%-m-%Y)
if [ "$BUIT" = 1 ]; then
	# El primer cop, el README en un commit a part, de l'altre compte
	git reset -q
	git add README.md
	commit 'Mux-Enjoyer' 'roger.bitgal@gmail.com' 'AulariBIT: README' "$AUTOR_NOM <$AUTOR_CORREU>"
	git add -A
	commit "$AUTOR_NOM" "$AUTOR_CORREU" "AulariBIT, la web sencera ($DATA)" "$COAUTOR"
else
	commit "$AUTOR_NOM" "$AUTOR_CORREU" "Al dia amb la web ($DATA)" "$COAUTOR"
fi
git push -q origin main
echo "Fet: el públic ja té els canvis fins a $SHA."
