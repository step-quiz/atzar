/**
 * ============================================================================
 * PROJECTE: atzar (Step Quiz, vanilla JS)
 * FITXER: js/ui/ruleta.js
 * ROL: L'experiment de la ruleta, pas a pas. Desa atzar:v1:ruleta.
 * ARQUITECTURA: Res no ha de semblar un casino: ni roda, ni fitxes, ni premis. Els
 *      números són caselles i els diners, una xifra.
 * DEPENDÈNCIES: js/ui/marc.js, js/ui/atzar-web.js, js/motor/ruleta.js
 * ============================================================================
 */
(function () {
    'use strict';
    const { el, svg } = window.Comu;
    const { nombre, p, titol, boto, taulell, missatges, camp, pregunta } = window.Marc;
    const { Ruleta: D, Textos, atzar } = window;
    const T = Textos.ruleta;
    const casella = n => el('span', { class: 'num-r ' + D.color(n) }, String(n));

    /** Els 37 números, per colors: 18, 18 i el zero. */
    function numeros() {
        const de = c => Array.from({ length: D.NUMEROS }, (_, n) => n).filter(n => D.color(n) === c);
        return el(
            'div',
            { 'class': 'numeros', 'role': 'img', 'aria-label': T.numeros },
            ['vermell', 'negre', 'zero'].map(c => el('div', { class: 'grup' }, de(c).map(casella)))
        );
    }

    /** 1 · Predicció. */
    function pas1(X) {
        const M = missatges();
        return [
            titol(T.pas1.titol),
            p(T.pas1.enunciat),
            numeros(),
            camp(
                T.pas1.pregunta,
                '€',
                v => {
                    const r = D.comprovaPrediccio(v);
                    if (!r.ok) {
                        M.di('info', T.pas1.fora);
                        return false;
                    }
                    X.E.predit = r.valor;
                    X.fet(1);
                    X.pas(2);
                    return true;
                },
                Textos.jaesta
            ),
            M.caixa,
        ];
    }

    /** 2 · Vint apostes, una per una. */
    function pas2(X) {
        const E = X.E,
            M = missatges(),
            fetes = el('div', { class: 'fetes' }),
            surt = el('p', { 'class': 'surt', 'aria-live': 'polite' }),
            tens = el('p', { class: 'total gros' }),
            compte = el('p', { class: 'petit' }),
            accions = el('div', {});
        const aposta = boto(T.pas2.boto, () => {
            const n = D.tira(atzar);
            E.vint.push(n);
            X.guarda();
            surt.textContent = T.pas2.surt[D.color(n)](n);
            pinta();
        });
        function pinta(sense) {
            fetes.replaceChildren(...E.vint.map(casella));
            tens.textContent = T.pas2.tens(nombre(D.diners(E.vint)));
            compte.textContent = T.pas2.fetes(E.vint.length);
            if (E.vint.length < D.POQUES) return;
            aposta.remove();
            M.di('info', T.pas2.final(D.diners(E.vint)));
            X.fet(2);
            X.continua(2, accions, sense);
        }
        const nodes = [titol(T.pas2.titol), p(T.pas2.enunciat), tens, aposta, surt, fetes, compte, M.caixa, accions];
        pinta(true);
        return nodes;
    }

    /** Un punt per persona, apilats de 10 en 10 €. marques: [{ x, text, classe, baix }] */
    function punts(v, marques) {
        const W = 330,
            PAS = 10,
            BASE = 118,
            R = 5,
            tots = [...v, ...marques.map(m => m.x)],
            min = Math.floor(Math.min(...tots) / 50) * 50 - 10,
            max = Math.ceil(Math.max(...tots) / 50) * 50 + 10,
            px = x => ((x - min) / (max - min)) * W,
            piles = {};
        const ticks = [];
        for (let t = Math.ceil(min / 50) * 50; t <= max; t += (max - min > 420 ? 100 : 50)) ticks.push(t);
        return svg(
            'svg',
            { 'class': 'grafic', 'viewBox': `0 0 ${W} 168`, 'role': 'img', 'aria-label': T.pas3.grafic(Math.min(...v), Math.max(...v)) },
            marques.map(m => [
                svg('line', { class: 'marca ' + m.classe, x1: px(m.x), x2: px(m.x), y1: 14, y2: BASE }),
                svg('text', { 'class': 'text-marca ' + m.classe, 'x': Math.min(W - 26, Math.max(26, px(m.x))), 'y': m.baix ? 160 : 10, 'text-anchor': 'middle' }, m.text),
            ]),
            svg('line', { class: 'eix', x1: 0, x2: W, y1: BASE, y2: BASE }),
            ticks.map(t => svg('text', { 'class': 'num petita', 'x': Math.min(W - 14, Math.max(14, px(t))), 'y': BASE + 18, 'text-anchor': 'middle' }, String(t))),
            v
                .slice()
                .sort((a, b) => a - b)
                .map(d => {
                    const k = Math.floor(d / PAS),
                        i = (piles[k] = (piles[k] || 0) + 1);
                    return svg('circle', { class: 'punt ' + (d > D.INICI ? 'guanya' : d < D.INICI ? 'perd' : ''), cx: px(k * PAS + PAS / 2), cy: BASE - 2 - R - (i - 1) * (2 * R + 1), r: R });
                })
        );
    }

    /** 3 · Trenta persones, mil apostes cada una. */
    function pas3(X) {
        const E = X.E,
            M = missatges(),
            cos = el('div', {}),
            accions = el('div', {});
        const be = () => {
            const g = D.guanyen(E.mil),
                q = E.mil.filter(d => d < D.INICI).length;
            M.di('be', T.pas3.be(g, q));
        };
        function mostra() {
            const g = punts(E.mil, [
                { x: D.INICI, text: T.pas3.inici, classe: 'inici' },
                { x: E.predit, text: T.pas3.tu, classe: 'tu', baix: true },
            ]);
            const q = E.fets[2]
                ? []
                : pregunta(T.pas3.pregunta, T.pas3.opcions, T.pas3.errors, 1, M, () => {
                      be();
                      X.fet(3);
                      X.continua(3, accions);
                  });
            cos.replaceChildren(taulell(g), ...q);
        }
        if (E.mil) mostra();
        else
            cos.append(
                boto(T.pas3.boto, () => {
                    E.mil = D.colla(atzar);
                    X.guarda();
                    mostra();
                })
            );
        if (E.fets[2]) {
            be();
            X.continua(3, accions, true);
        }
        return [titol(T.pas3.titol), p(T.pas3.enunciat), cos, M.caixa, accions];
    }

    /** 4 · 18 a favor i 19 en contra. */
    function pas4(X) {
        const M = missatges(),
            sota = el('div', {}),
            compte = el('div', {}),
            accions = el('div', {});
        const compta = (clau, bo, quan) =>
            camp(T.pas4[clau], '', v => {
                const x = D.nombre(v);
                if (x !== bo) {
                    M.di('mal', T.pas4.errors[Number.isNaN(x) ? 'buit' : clau]);
                    return false;
                }
                M.di();
                quan();
                return true;
            });
        const acaba = sense => {
            M.di('be', T.pas4.be);
            sota.replaceChildren();
            compte.replaceChildren(p(T.pas4.compte));
            X.fet(4);
            X.continua(4, accions, sense);
        };
        const N = D.VERMELLS.length;
        if (X.E.fets[3]) acaba(true);
        else sota.append(compta('guanya', N, () => sota.append(compta('perd', D.NUMEROS - N, acaba))));
        return [titol(T.pas4.titol), p(T.pas4.enunciat), numeros(), sota, M.caixa, compte, accions];
    }

    /** 5 · La mitjana de les trenta, i la ruleta sense el zero. */
    function pas5(X) {
        const E = X.E,
            M = missatges(),
            sota = el('div', {}),
            accions = el('div', {}),
            han = D.INICI - D.mitjana(E.mil);
        const zero = () =>
            sota.append(
                ...pregunta(T.pas5.zero, T.pas5.opcions, T.pas5.errors, 2, M, () => {
                    M.di('be', T.pas5.final);
                    X.fet(5);
                    accions.replaceChildren(boto(Textos.acaba, () => window.navega('')));
                })
            );
        return [
            titol(T.pas5.titol),
            p(T.pas5.enunciat),
            taulell(punts(E.mil, [{ x: D.INICI, text: T.pas3.inici, classe: 'inici' }])),
            camp(T.pas5.pregunta, '€', v => {
                if (!D.comprovaMil(v).ok) {
                    M.di('mal', Number.isNaN(D.nombre(v)) ? Textos.buit : T.pas5.mal);
                    return false;
                }
                M.di();
                sota.append(p(han > 0 ? T.pas5.be(nombre(han)) : T.pas5.beguany));
                zero();
                return true;
            }),
            sota,
            M.caixa,
            accions,
        ];
    }

    window.Experiments.ruleta = window.Marc.experiment({ clau: 'atzar:v1:ruleta', nom: Textos.experiments.ruleta[0], passos: T.passos, valida: D.valida, nou: D.nou, pantalles: [pas1, pas2, pas3, pas4, pas5] });
})();
