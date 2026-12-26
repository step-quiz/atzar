# SPEC — atzar

Audience: a Claude (or a developer) with no context. The user approved the idea and the list of experiments on 2026-12-25; the choices below are
the agent's, except where it says so. Where this file and `docs/STATE.md` disagree, STATE wins.

## 1. Why

Chance and counting are 33 hours of ESO in the school's syllabus (15 in 3r, 18 in 4t). There are exercises, but nowhere to experiment, and the
textbook of 3r asks for it twice: lesson 2.4 «Provar-ho moltes vegades» and lesson 2.6 «Laboratori d'atzar». 4t A has 9.3 «Probabilitat amb Laplace i
experimentació». In December 2026, 3r had already started the unit and 4t had not.

## 2. What an experiment is

The same moments every time: **predict → do it for real → do it many times → find the reason → check the reason against the data.** One thing per
screen. The numbers of the class are the student's own.

| Id | Name | For | Steps | State |
|---|---|---|---|---|
| `daus` | La suma de dos daus | 3r, 4t | 5 | built |
| `trampa` | Qui fa trampa? | 3r, 4t, Batxillerat | 5 | built |
| `intransitius` | Els daus en cercle | 3r, 4t | 4 | built |
| `ruleta` | La ruleta | 4t, Batxillerat PRO | 5 | built |
| `test` | El test mèdic | 4t, Batxillerat PRO | 5 | built |

## 3. `daus`: the sum of two dice (built)

| Step | Student | Site |
|---|---|---|
| 1 Predicció | draws the eleven bars with a finger (or with the arrow keys) | saves it; never judges it |
| 2 Tira els daus | taps each sum, or types the totals of the whole class; «No tinc daus: tira'ls tu» throws one pair at a time | asks for 20 throws at least |
| 3 Moltes tirades | + 10, + 100, + 1.000, up to 10.000 | percentages on a fixed scale, with the prediction as an outline; asks what has happened with the bars |
| 4 El perquè | taps in the 6 × 6 table every cell that adds up to 7, then 4; then counts the cells of each sum | «6 de les 36» |
| 5 Comprova-ho | compares bars and theory; «si tires 36 vegades, quants 7?», with a button to try | few throws cannot be predicted; the share in many throws can |

Changing the real throws restarts the simulation, because it goes on from them.

## 4. `trampa`: who is cheating?

| Step | Student | Site |
|---|---|---|
| 1 Inventa | writes 50 tosses from his head, with two big buttons | keeps them; says nothing yet about runs |
| 2 Tira la moneda | says how long the longest run will be; then throws a coin 50 times, or lets the site throw ten at a time | runs are explained here, **after** the invention, so that he does not take care of them |
| 3 Quina és la inventada? | finds the longest run in each of the two series, shown in random order | accuses the series with the shorter longest run; if they are equal, the one with more changes; if they are still equal, nobody. Then it says whether it was right |
| 4 Mil vegades | reads in the bars how many of every 100 people have a run of 5 or more | 1.000 series of 50; the answer is computed from these bars, with a margin of ± 6 |
| 5 El perquè | after four heads, what is easier now? | the coin remembers nothing |

Computed exactly (`probabilitat` in `js/motor/trampa.js`): a run of 5 or more in 82,1 % of the series, 6 or more in 54,4 %, 7 or more in 30,9 %. With invented
series that change side 62 times of every 100 (what people do, more or less), the site is right about 79 % of the time; the text says that it can be wrong.

## 5. `intransitius`: dice that beat each other in a circle

A = 2 4 9, B = 1 6 8, C = 3 5 7, each number on two faces. A beats B, B beats C and C beats A, each one in 5 of the 9 cells. The school has the Florence session
«Daus intransitius» (`m`, `F_3ESO_S11`).

| Step | Student | Site |
|---|---|---|
| 1 Juga | chooses a die and plays 20 games at least; he can change | **always chooses afterwards, and takes the one that wins**. It never says so |
| 2 Mil partides | says which one is the best; then sees 1.000 games of each duel | «No n'hi ha cap de millor» is one of the options from the beginning |
| 3 El perquè | paints in a 3 × 3 table, once per duel, the cells where the first die wins | 5 of 9, three times |
| 4 Juga-hi bé | first or second to choose?; then his friend takes one and he has to answer with the right one | here he finds out the trick of step 1 |

## 6. `ruleta`: why the house always wins

37 numbers, 18 red, 18 black and the zero. 1 € on red each time. He starts with 200 €: with 100 € one player out of 100 would go below zero.

| Step | Student | Site |
|---|---|---|
| 1 Predicció | writes how much money he will have after 1.000 bets | between 0 and 1.200 € |
| 2 Vint apostes | 20 bets, one at a time | with 20 bets anything can happen |
| 3 Mil apostes | looks at 30 people with 1.000 bets each, as dots | the prediction is marked on the axis. The 30 are thrown again if nobody wins or if 12 or more win (about once in 100), because the question would have no answer |
| 4 El perquè | counts the numbers that make him win and lose: 18 and 19 | 1 € lost every 37 bets |
| 5 Comprova-ho | computes the loss in 1.000 bets, 27 €, and compares it with the average of the 30; then, who would win without the zero? | every other bet of this wheel has the same expected loss |

No wheel, no chips, no sounds, no prizes: nothing may look like a casino.

## 7. `test`: the medical test

1.000 people, 10 ill; the test is positive in 9 of every 10 ill people and in 9 of every 100 healthy ones. No simulation: everything is counted (89,1 is shown as 89).

| Step | Student | Site |
|---|---|---|
| 1 Predicció | how likely is it that somebody with a positive is ill? | saves the percentage |
| 2 Mil persones | computes 10, 9 and 89 | paints the points: colour = ill or healthy, size = positive or negative |
| 3 Els positius | 98 positives, 9 ill: 9 % | compares it with the prediction, without a verdict |
| 4 Si n'hi ha més | changes 10 ill people into 100 and 500 | 9 %, 53 %, 91 % |
| 5 El segon test | a second test for the 98: 8 and 8, so 50 % | the tree, complete |

Neutral wording: no real illness, no advice.

## 8. How to add an experiment

An engine `js/motor/<id>.js`, pure, with its test (theory computed in another way, and a statistical test of the simulator); its texts in a block of
`js/ui/textos.js`, and its name under `experiments`; its screens in `js/ui/<id>.js`, which end with `window.Experiments.<id> = window.Marc.experiment({ … })`;
the two scripts in `index.html`. `js/ui/marc.js` gives the steps, the messages, the fields and the questions, and saves in `atzar:v1:<id>`. The saved
state always has `versio`, `pas` and `fets`, and `valida` must accept any rubbish.

## 9. Acceptance criteria

- `node tests/run-all.js` green; `tests/navegador/prova.py` without errors.
- The student has written or drawn his prediction before seeing any datum.
- Every percentage shown comes from the student's throws plus the simulation, or from a table, and it says which.
