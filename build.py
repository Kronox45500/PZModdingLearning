"""Assemble index.html (une seule page autonome) à partir des fichiers de src/."""
from pathlib import Path

ROOT = Path(__file__).parent
SRC = ROOT / "src"
CDN = "https://cdn.jsdelivr.net/npm/fengari-web@0.1.4/dist/fengari-web.js"
SIMU = ["sim_noyau.lua", "sim_monde.lua", "sim_ui.lua"]


def read(name):
    return (SRC / name).read_text(encoding="utf-8")


def simulateur():
    """Les trois parties du simulateur, chacune dans un bloc do ... end (limite de 200 variables locales)."""
    return "\n".join("do\n" + read(f) + "\nend" for f in SIMU)


EXPORTS = {
    "engine.js": "if(typeof module!=='undefined')module.exports={Engine,verifier51,preparerMod,lexer};",
    "bibliotheque.js": "if(typeof module!=='undefined')module.exports={BIBLIO,assemblerProjet,NIVEAUX_PROJET};",
}

if __name__ == "__main__":
    page = read("index.src.html")
    simu = simulateur()
    assert "</script" not in simu
    for key, name in [("{{ENGINE}}", "engine.js"), ("{{LESSONS}}", "lessons.js"), ("{{MORE}}", "more.js"),
                      ("{{MODDING}}", "modding.js"), ("{{PROJETS}}", "projets.js"), ("{{EXPL}}", "expl.js"),
                      ("{{BIBLIO}}", "bibliotheque.js"), ("{{VOC}}", "voc.js"), ("{{UI}}", "ui.js")]:
        txt = read(name).replace(EXPORTS.get(name, "\0"), "")
        assert "</script" not in txt, name
        page = page.replace(key, txt)
    page = page.replace("{{SIMU}}", simu)
    (ROOT / "index.html").write_text(page, encoding="utf-8")
    # version hors ligne pour les tests locaux (après npm install)
    (ROOT / "local.html").write_text(page.replace(CDN, "node_modules/fengari-web/dist/fengari-web.js"), encoding="utf-8")
    print("index.html :", len(page.splitlines()), "lignes,", len(page.encode()) // 1024, "Ko")
