# STATE — atzar

Memory between sessions. English. Update it in the same delivery as any change. Where it disagrees with `docs/SPEC.md`, this file wins.

## Now (2026-12-26)

The five experiments are complete from start to end. **The user has not tried them yet; not published.**

| Part | State |
|---|---|
| Engines, with a statistical test of every simulator | done, 20 + 74 checks |
| `daus`, `trampa`, `intransitius`, `ruleta`, `test` | done |
| Common frame `js/ui/marc.js` (the same file as in the repository `dades`) | done |
| Student texts | draft, not reviewed |

Verified in Chrome at 360 px with the CSP of `_headers` (`tests/navegador/prova.py`): the five experiments with mistakes at each step, reload, every step
opened again, no console errors, no horizontal scroll. Screens looked at in light and dark mode. Not verified: a real phone, a screen reader, Safari, any
class.

## Decisions of the user (binding)

- 2026-12-25: the idea, the list of experiments and **the sum of two dice as the first one**. Probability is not wanted in `guia` or among the step-by-step
  boards of `operacions`: this is neither. Its own repository.
- 2026-12-26: build the other four without showing him the design first; he tries everything afterwards.

## Decisions of the agent (he can change any of them)

- `daus`: the prediction is a drawing; 20 real throws at least; 10.000 in total; two colours, so that (3, 4) and (4, 3) are clearly two cells.
- `trampa`: runs are explained only after the invention. The site says whether it was wrong, because it knows which series was written first.
- `intransitius`: at step 1 the site chooses afterwards and says nothing. The dice are the site's: with stickers on real dice the class could play in pairs, but
  the site does not count those games.
- `ruleta`: 200 € to start with, so that nobody goes below zero. Red and black, but no wheel.
- `test`: 9 % of false positives, so that the numbers come out as 9, 89 and 98.
- «Torna a començar» at the bottom of every step, as soon as one is done (`js/ui/marc.js`): two students may share a computer. It asks before erasing.

## What to do next, in order

1. **Ask the user**, once he has tried them, in one dialog: is each one right for one session?; does he want the class to enter its totals on one computer, with
   the projector?; is there one to remove? Done when he has tried the five.
2. **Review of the texts**, sentence by sentence (`js/ui/textos.js`; skill `artifact-revisio`, type `frases`).
3. **Publish.** Repository `step-quiz/atzar`, Cloudflare Pages without build command, `atzar.step-quiz.net`. With his permission: a card in
   `ins/index.html` and a row in the profile README of the organisation.
4. **Link it** from 3r 2.4 and 2.6 and from 4t A 9.3. The button in the viewer of `llibre` is another project (the map of 3r), postponed by the user.

## History

- **2026-12-25** — Prototype with `daus`.
- **2026-12-26** — `trampa`, `intransitius`, `ruleta` and `test`; common frame `js/ui/marc.js`; `daus` moved to its own file, without changes for the student.
