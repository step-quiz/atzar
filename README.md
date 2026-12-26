# atzar

Static site (`atzar.step-quiz.net`), «Laboratori d'atzar»: chance experiments. The student predicts, does it for real, sees what happens thousands of times
and looks for the reason. For 3r and 4t d'ESO, and Batxillerat. Catalan UI.

**Status: prototype. Five experiments complete**: the sum of two dice, who is cheating (invented tosses of a coin), dice that beat each other in a circle,
the roulette and the medical test. The user has approved the ideas, not yet the screens. What is left: `docs/STATE.md`.

| Read | For |
|---|---|
| `CLAUDE.md` | rules of every Step Quiz repository, commands, constraints |
| `docs/SPEC.md` | what an experiment is, the five of them step by step, how to add another |
| `docs/STATE.md` | what works, decisions, work left with its «done when» |

## Files

| File | Role |
|---|---|
| `js/motor/atzar.js` | seeded random numbers |
| `js/motor/daus.js`, `js/motor/trampa.js`, `js/motor/intransitius.js`, `js/motor/ruleta.js`, `js/motor/test.js` | one engine per experiment: theory, simulator, verdicts, saved state |
| `js/ui/textos.js` | every string a student sees |
| `js/ui/comu.js` | DOM helpers, shared by the sites started in December 2026 |
| `js/ui/marc.js` | steps, messages, fields and questions, shared by all the experiments |
| `js/ui/daus.js`, `js/ui/trampa.js`, `js/ui/intransitius.js`, `js/ui/ruleta.js`, `js/ui/test.js` | the screens of each experiment |
| `js/ui/grafic.js`, `js/ui/atzar-web.js` | bar chart and dice of `daus`; the generator that all of them use, with a new seed each time |
| `js/ui/app.js` | home and hash routes |
| `css/tokens.css`, `css/base.css`, `css/web.css` | colours, common layout, what is only of this site |
| `tools/versio.py`, `tools/un_fitxer.py` | `?v=` of CSS and JS; everything in one HTML, to show it as an artifact |

`/#daus`, `/#trampa`, `/#intransitius`, `/#ruleta` and `/#test` open an experiment at the step where it was left.

## Run and test

Open `index.html` with a double click. No server, no build, no dependencies, no network requests.

```
node tests/run-all.js                  # engines (with statistical tests), repository rules, ?v=
python3 tests/navegador/prova.py       # the five experiments in Chrome (needs Playwright)
```

Storage: `atzar:v1:<id>` in `localStorage`, validated on load. Nothing leaves the computer.

<!-- atribucio-centre:inici -->

---

Material desenvolupat per **David Arso Civil** per al Departament de Matemàtiques de l'INS Miquel Tarradell.
Contingut sota CC BY-NC-SA 4.0, codi sota llicència MIT. Vegeu [`LLICENCIA.md`](LLICENCIA.md).

<!-- atribucio-centre:final -->
