/**
 * ============================================================================
 * PROJECTE: atzar (Step Quiz, vanilla JS)
 * FITXER: js/ui/test.js
 * ROL: L'experiment del test mèdic, pas a pas. Desa atzar:v1:test.
 * ARQUITECTURA: Cada punt és una persona. Es distingeixen pel color (malalt o sa) i per
 *      la mida (positiu, gros; negatiu, petit): no cal veure els colors. No hi ha atzar.
 * DEPENDÈNCIES: js/ui/marc.js, js/motor/test.js
 * ============================================================================
 */
(function () {
    'use strict';
    const { el, svg } = window.Comu;
    const { nombre, p, titol, boto, taulell, missatges, camp, pregunta } = window.Marc;
    const { Test: D, Textos } = window;
    const T = Textos.test,
        G = D.grups(D.CASOS[0]);

    /** Punts en files de n. L: [[classe, quants], …] per ordre. */
    function graella(L, n, mida, text) {
        const tots = L.flatMap(([c, k]) => Array(k).fill(c)),
            files = Math.ceil(tots.length / n),
            r = { vp: 0.42, fp: 0.42, fn: 0.25, vn: 0.2, malalt: 0.42, tots: 0.25 };
        return svg(
            'svg',
            { 'class': 'gent', 'viewBox': `0 0 ${n * mida} ${files * mida}`, 'role': 'img', 'aria-label': text },
            tots.map((c, i) => svg('circle', { class: 'pers ' + c, cx: ((i % n) + 0.5) * mida, cy: (Math.floor(i / n) + 0.5) * mida, r: r[c] * mida }))
        );
    }
    const mil = g => graella([['vp', g.vp], ['fn', g.fn], ['fp', g.fp], ['vn', g.vn]], 40, 8, T.pas2.grafic);
    const llegenda = claus => el('p', { class: 'llegenda' }, claus.map(c => el('span', { class: 'clau' }, el('span', { class: 'mostra-p ' + c }), T.llegenda[c])));

    /** 1 · Predicció. */
    function pas1(X) {
        const M = missatges();
        return [
            titol(T.pas1.titol),
            p(T.pas1.enunciat),
            camp(
                T.pas1.pregunta,
                '%',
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

    /** 2 · Mil punts: es pinten a mesura que es compten. */
    function pas2(X) {
        const E = X.E,
            M = missatges(),
            dibuix = el('div', {}),
            sota = el('div', {}),
            accions = el('div', {}),
            ordre = ['malalts', 'vp', 'fp'];
        const FASES = [
            () => [graella([['tots', D.MIL]], 40, 8, T.pas2.grafic)],
            () => [graella([['malalt', G.malalts], ['tots', G.sans]], 40, 8, T.pas2.grafic)],
            () => [graella([['vp', G.vp], ['fn', G.fn], ['tots', G.sans]], 40, 8, T.pas2.grafic), llegenda(['vp', 'fn'])],
            () => [mil(G), llegenda(['vp', 'fn', 'fp', 'vn'])],
        ];
        function fase(k) {
            const [g, l] = FASES[k]();
            dibuix.replaceChildren(...[taulell(g), l].filter(Boolean));
            if (k === ordre.length) {
                M.di('be', T.pas2.be);
                sota.replaceChildren();
                return;
            }
            const clau = ordre[k];
            sota.replaceChildren(
                camp(T.pas2[clau], '', v => {
                    const r = D.comprova(clau, v);
                    if (!r.ok) {
                        M.di('mal', T.pas2.errors[r.tipus === 'buit' ? 'buit' : clau]);
                        return false;
                    }
                    M.di();
                    if (k + 1 < ordre.length) E.compte = k + 1;
                    X.guarda();
                    fase(k + 1);
                    if (k + 1 === ordre.length) {
                        X.fet(2);
                        X.continua(2, accions);
                    }
                    return true;
                })
            );
        }
        if (E.fets[1]) {
            fase(3);
            X.continua(2, accions, true);
        } else fase(E.compte);
        return [titol(T.pas2.titol), p(T.pas2.enunciat), dibuix, p(T.dades, 'petit'), sota, M.caixa, accions];
    }

    /** 3 · Només els 98 positius. */
    function pas3(X) {
        const E = X.E,
            M = missatges(),
            sota = el('div', {}),
            perque = el('div', {}),
            accions = el('div', {});
        const pregunta3 = (clau, quan) =>
            camp(T.pas3[clau], clau === 'percentatge' ? '%' : '', v => {
                const r = D.comprova(clau, v);
                if (!r.ok) {
                    M.di('mal', T.pas3.errors[r.tipus === 'buit' ? 'buit' : clau]);
                    return false;
                }
                M.di();
                quan();
                return true;
            });
        const acaba = sense => {
            M.di('be', T.pas3.be(nombre(E.predit)));
            sota.replaceChildren();
            perque.replaceChildren(p(T.pas3.perque));
            X.fet(3);
            X.continua(3, accions, sense);
        };
        if (E.fets[2]) acaba(true);
        else sota.append(pregunta3('positius', () => sota.append(pregunta3('percentatge', () => acaba()))));
        return [titol(T.pas3.titol), p(T.pas3.enunciat), taulell(graella([['vp', G.vp], ['fp', G.fp]], 14, 22, T.pas3.grafic)), llegenda(['vp', 'fp']), sota, M.caixa, perque, accions];
    }

    /** 4 · El mateix test, amb la malaltia més corrent. */
    function pas4(X) {
        const M = missatges(),
            dibuix = el('div', {}),
            sota = el('div', {}),
            accions = el('div', {}),
            vistos = new Set();
        const files = D.CASOS.map(() => el('tr', {}));
        const botons = el(
            'div',
            { class: 'tres' },
            D.CASOS.map((n, i) => el('button', { 'type': 'button', 'class': 'boto segon', 'aria-pressed': 'false', 'onclick': () => mira(i) }, T.pas4.boto(n)))
        );
        function mira(i) {
            const g = D.grups(D.CASOS[i]);
            vistos.add(i);
            dibuix.replaceChildren(taulell(mil(g)));
            [...botons.children].forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
            files.forEach((f, k) => {
                f.className = k === i ? 'ara' : '';
                if (k !== i) return;
                f.replaceChildren(el('td', {}, String(g.malalts)), el('td', {}, String(g.vp + g.fp)), el('td', {}, `${g.vp} (${nombre(D.valor(g.malalts), 0)}\u00a0%)`));
            });
            if (vistos.size === D.CASOS.length && !sota.childNodes.length && !X.E.fets[3])
                sota.append(
                    ...pregunta(T.pas4.pregunta, T.pas4.opcions, T.pas4.errors, 1, M, () => {
                        M.di('be', T.pas4.be);
                        X.fet(4);
                        X.continua(4, accions);
                    })
                );
        }
        mira(0);
        if (X.E.fets[3]) {
            D.CASOS.forEach((n, i) => mira(i));
            mira(0);
            M.di('be', T.pas4.be);
            X.continua(4, accions, true);
        }
        return [titol(T.pas4.titol), p(T.pas4.enunciat), botons, dibuix, llegenda(['vp', 'fp']), el('table', { class: 'provats' }, el('tr', {}, T.pas4.taula.map(t => el('th', {}, t))), files), sota, M.caixa, accions];
    }

    /** L'arbre dels dos tests. a i b: els segons positius, o null si encara s'han de trobar. */
    function arbre(a, b) {
        const A = T.pas5.arbre;
        const caixa = (x, y, n, sota, classe) => [
            svg('rect', { class: 'node ' + (classe || ''), x: x - 34, y, width: 68, height: 40, rx: 8 }),
            svg('text', { 'class': 'num', 'x': x, 'y': y + 18, 'text-anchor': 'middle' }, n === null ? '?' : nombre(n)),
            svg('text', { 'class': 'guia-num', 'x': x, 'y': y + 33, 'text-anchor': 'middle' }, sota),
        ];
        const branca = (x1, y1, x2, y2) => svg('line', { class: 'branca', x1, y1, x2, y2 });
        const n = v => (v === null ? '?' : v);
        return svg(
            'svg',
            { 'class': 'grafic arbre', 'viewBox': '0 0 330 262', 'role': 'img', 'aria-label': `${T.pas5.grafic}: ${A.malalts} ${G.malalts}, ${A.pos} ${G.vp}, ${A.segon} ${n(a)}; ${A.sans} ${G.sans}, ${A.pos} ${G.fp}, ${A.segon} ${n(b)}` },
            [
                [165, 40, 82, 74],
                [165, 40, 248, 74],
                [82, 114, 42, 148],
                [82, 114, 122, 148],
                [248, 114, 208, 148],
                [248, 114, 288, 148],
                [42, 188, 42, 220],
                [208, 188, 208, 220],
            ].map(L => branca(...L)),
            caixa(165, 2, D.MIL, T.passos[1].split(' ')[1]),
            caixa(82, 74, G.malalts, A.malalts, 'malalt'),
            caixa(248, 74, G.sans, A.sans, 'sa'),
            caixa(42, 148, G.vp, A.pos, 'malalt ple'),
            caixa(122, 148, G.fn, A.neg, 'malalt'),
            caixa(208, 148, G.fp, A.pos, 'sa ple'),
            caixa(288, 148, G.vn, A.neg, 'sa'),
            caixa(42, 220, a, A.segon, 'malalt ple'),
            caixa(208, 220, b, A.segon, 'sa ple')
        );
    }

    /** 5 · Un segon test als positius. */
    function pas5(X) {
        const M = missatges(),
            dibuix = el('div', { class: 'taulell' }),
            sota = el('div', {}),
            accions = el('div', {}),
            S = D.segon();
        const pinta = (a, b) => dibuix.replaceChildren(arbre(a, b));
        const demana = (text, clau, unitat, quan) =>
            sota.replaceChildren(
                camp(text, unitat, v => {
                    const r = D.comprova(clau, v);
                    if (!r.ok) {
                        M.di('mal', T.pas5.errors[r.tipus === 'buit' ? 'buit' : clau]);
                        return false;
                    }
                    M.di();
                    quan();
                    return true;
                })
            );
        const acaba = () => {
            sota.replaceChildren();
            M.di('be', T.pas5.be);
            X.fet(5);
            accions.replaceChildren(boto(Textos.acaba, () => window.navega('')));
        };
        if (X.E.fets[4]) {
            pinta(S.malalts, S.sans);
            acaba();
        } else {
            pinta(null, null);
            demana(T.pas5.malalts, 'segonMalalts', '', () => {
                pinta(S.malalts, null);
                demana(T.pas5.sans, 'segonSans', '', () => {
                    pinta(S.malalts, S.sans);
                    demana(T.pas5.percentatge, 'segonPercentatge', '%', acaba);
                });
            });
        }
        return [titol(T.pas5.titol), p(T.pas5.enunciat), dibuix, sota, M.caixa, accions];
    }

    window.Experiments.test = window.Marc.experiment({ clau: 'atzar:v1:test', nom: Textos.experiments.test[0], passos: T.passos, valida: D.valida, nou: D.nou, pantalles: [pas1, pas2, pas3, pas4, pas5] });
})();
