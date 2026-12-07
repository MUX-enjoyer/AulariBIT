"""Extreu metadades dels Markdown; no inventa correctors ni relacions."""
import json
import re
from pathlib import Path

ARREL = Path(__file__).resolve().parents[1]
PATRÓ = re.compile(r"^#{2,4} ((?:EDA|PRO2|IC)-T\d{2}(?:-[CE]\d{2})?) — (.+)$", re.M)
CAMPS = {
    "Nivell": "nivell",
    "Conceptes": "conceptes_declarats",
    "Enunciat": "enunciat",
    "Interacció": "interaccio",
    "Solució de referència": "solucio",
    "Error i feedback específic": "feedback",
    "Pistes a redactar": "pistes_pendents",
    "Variants i proves": "variants_proposades",
    "Resposta": "solucio",
    "Error": "feedback",
    "Variants": "variants_proposades",
    "P1": "pista_1",
    "P2": "pista_2",
}


def genera():
    resultat = {
        "versio": 1,
        "idioma": "ca",
        "estat": "especificacio_pedagogica",
        "nota": "Catàleg derivat. Els Markdown són la font editable. No inclou correctors executables.",
        "assignatures": [],
        "complements": [
            {"fitxer": "ic-von-neumann.md", "tipus": "esquemes_i_activitats"},
            {"fitxer": "desenvolupament/pro2-llicons.md", "activitats": [f"PRO2-A{i:02}" for i in range(1, 8)]},
            {"fitxer": "desenvolupament/ic-llicons.md", "activitats": [f"IC-A{i:02}" for i in range(1, 9)]},
        ],
    }
    identificadors = set()
    for codi in ("EDA", "PRO2", "IC"):
        fitxer = codi.lower() + ".md"
        text = (ARREL / fitxer).read_text()
        coincidencies = list(PATRÓ.finditer(text))
        elements = []
        for i, coincidencia in enumerate(coincidencies):
            ident, titol = coincidencia.groups()
            if ident in identificadors:
                raise ValueError(f"Identificador duplicat: {ident}")
            identificadors.add(ident)
            final = coincidencies[i + 1].start() if i + 1 < len(coincidencies) else len(text)
            bloc = text[coincidencia.end():final]
            tipus = "tema" if len(ident.split("-")) == 2 else ("concepte" if "-C" in ident else "exercici")
            element = {"id": ident, "titol": titol, "tipus": tipus, "fitxer": fitxer,
                       "linia": text.count("\n", 0, coincidencia.start()) + 1}
            if tipus != "tema":
                element["tema"] = "-".join(ident.split("-")[:2])
            if tipus == "exercici":
                # Camp = paràgraf després de l'etiqueta; evita incorporar capçaleres següents.
                for etiqueta, clau in CAMPS.items():
                    camp = re.search(r"\*\*" + re.escape(etiqueta) + r":\*\* (.*?)(?=\s+\*\*[^*\n]+:\*\*|\n\s*\n|\n#{2,4} |\Z)", bloc, re.S)
                    if camp:
                        element[clau] = camp.group(1).strip()
                if "enunciat" not in element or "solucio" not in element:
                    raise ValueError(f"Exercici sense enunciat/solució: {ident}")
                refs = re.findall(r"(?:EDA|PRO2|IC)-T\d{2}-C\d{2}", element.get("conceptes_declarats", ""))
                element["conceptes"] = list(dict.fromkeys(refs))
                element["corrector_implementat"] = False
            elements.append(element)
        resultat["assignatures"].append({"id": codi, "fitxer": fitxer, "elements": elements})
    for assignatura in resultat["assignatures"]:
        for element in assignatura["elements"]:
            for ref in element.get("conceptes", []):
                if ref not in identificadors:
                    raise ValueError(f"Concepte desconegut: {ref}")
    return resultat


if __name__ == "__main__":
    cataleg = genera()
    desti = Path(__file__).with_name("cataleg.json")
    desti.write_text(json.dumps(cataleg, ensure_ascii=False, indent=2) + "\n")
    for assignatura in cataleg["assignatures"]:
        elements = assignatura["elements"]
        print(assignatura["id"], {t: sum(e["tipus"] == t for e in elements) for t in ("tema", "concepte", "exercici")})
