#!/usr/bin/env bash
# Porta al privat un pull request del repo públic, amb els commits i l'autor de qui l'ha fet.
# Explicat a Docus/repo-public.md.
#
#   npm run porta-pr -- 12          (des de Web/; 12 és el número del PR)
set -euo pipefail

PUBLIC_GH='MUX-enjoyer/AulariBIT'
PR=${1:?Falta el número del PR: npm run porta-pr -- 12}

cd "$(git rev-parse --show-toplevel)"
if [ -n "$(git status --porcelain)" ]; then
	echo "Hi ha canvis sense commit. Fes-ne commit abans de portar el PR." >&2
	exit 1
fi

gh pr diff "$PR" --repo "$PUBLIC_GH" --patch | git am --3way
echo "Fet: el PR $PR és al privat. Revisa'l, fes push i, quan vulguis, npm run public."
echo "Al públic, tanca el PR amb un comentari: entrarà amb la propera actualització."
