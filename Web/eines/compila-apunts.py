"""Compila els apunts en LaTeX d'una assignatura i deixa cada PDF on el busca la web.

Cada .tex és al costat del seu PDF:
  extres/<sigla>-teoria.tex        tots els temes en un PDF → extres/<sigla>-teoria.pdf
  <NN-tema>/<sigla>-tema-N.tex     un sol tema → <NN-tema>/<sigla>-tema-N.pdf
El preàmbul i la plantilla dels temes (<sigla>-tema.tex) són a extres/; el text de cada tema
(TN.tex i les figures de TN/), a la carpeta del tema.
També posa el nombre de pàgines al YAML de l'assignatura i als tema.yaml, i escriu on comença
cada apartat al PDF sencer (per revisar el «paginaPdf» dels capítols).
Cal Tectonic (TECTONIC=… si no és al PATH ni a la carpeta d'instal·lació) i pypdf.

    python eines/compila-apunts.py par
"""

import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from pypdf import PdfReader

# La consola de Windows no sempre escriu en UTF-8
sys.stdout.reconfigure(encoding="utf-8")

if len(sys.argv) != 2:
    sys.exit("Ús: python eines/compila-apunts.py <sigla>   (p. ex. par)")

sigla = sys.argv[1].lower()
arrel = Path(__file__).resolve().parents[2]
apunts = arrel / "Material" / sigla
extres = apunts / "extres"
fitxa = arrel / "Web" / "src" / "content" / "assignatures" / f"{sigla}.yaml"


def tectonic() -> str:
    candidats = [os.environ.get("TECTONIC"), shutil.which("tectonic"),
                 Path(os.environ.get("LOCALAPPDATA", "")) / "Programs" / "tectonic" / "tectonic.exe"]
    for c in candidats:
        if c and Path(c).is_file():
            return str(c)
    sys.exit("No trobo Tectonic. Instal·la'l o posa'n la ruta a TECTONIC.")


def compila(font: Path, carpeta: Path) -> int:
    """Compila un .tex i deixa el PDF al seu costat. Torna el nombre de pàgines."""
    r = subprocess.run([tectonic(), "-X", "compile", font.name, "--outdir", str(carpeta), "--keep-intermediates"],
                       cwd=font.parent, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode != 0:
        sys.exit(f"✗ {font.name}\n{r.stderr[-3000:]}")
    pdf = carpeta / font.with_suffix(".pdf").name
    shutil.copyfile(pdf, font.with_suffix(".pdf"))
    return len(PdfReader(pdf).pages)


def posa_pagines(yaml: Path, n: int, despres_de: str | None = None) -> None:
    """Escriu «pagines: n» al YAML: a la línia de després de «despres_de», o al final."""
    text = yaml.read_text(encoding="utf-8")
    if despres_de is None:
        text = re.sub(r"^pagines:.*\n?", "", text, flags=re.M).rstrip("\n") + f"\npagines: {n}\n"
    else:
        text = re.sub(rf"({re.escape(despres_de)}\n(\s+)(?:descripcio:.*\n\2)?)pagines: \d+", rf"\g<1>pagines: {n}", text)
    yaml.write_text(text, encoding="utf-8")


with tempfile.TemporaryDirectory() as tmp:
    carpeta = Path(tmp)

    # Tota la teoria
    teoria = f"{sigla}-teoria.pdf"
    n = compila(extres / f"{sigla}-teoria.tex", carpeta)
    posa_pagines(fitxa, n, f"fitxer: {teoria}")
    print(f"✓ extres/{teoria}: {n} pàgines")

    # On comença cada apartat (per al «paginaPdf»)
    toc = (carpeta / f"{sigla}-teoria.toc").read_text(encoding="utf-8", errors="replace")
    for nivell, numero, pagina in re.findall(r"\\contentsline \{(section|subsection)\}\{\\numberline \{([\d.]+)\}.*?\}\{(\d+)\}", toc):
        print(f"   {'  ' if nivell == 'subsection' else ''}{numero:<6} p. {pagina}")

    # Un PDF per tema. Les etiquetes del PDF sencer serveixen per a les referències entre temes.
    etiquetes = extres / f"_{sigla}-teoria.aux"
    shutil.copyfile(carpeta / f"{sigla}-teoria.aux", etiquetes)
    for tema in sorted(p for p in apunts.iterdir() if (p / "tema.yaml").is_file()):
        num = int(re.search(r"^numero:\s*(\d+)", (tema / "tema.yaml").read_text(encoding="utf-8"), re.M).group(1))
        n = compila(tema / f"{sigla}-tema-{num}.tex", carpeta)
        posa_pagines(tema / "tema.yaml", n)
        print(f"✓ {tema.name}/{sigla}-tema-{num}.pdf: {n} pàgines")
    etiquetes.unlink()
