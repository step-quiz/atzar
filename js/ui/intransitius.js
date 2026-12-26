/**
 * ============================================================================
 * PROJECTE: atzar (Step Quiz, vanilla JS)
 * FITXER: js/ui/intransitius.js
 * ROL: L'experiment dels daus que es guanyen en cercle, pas a pas. Desa
 *      atzar:v1:intransitius.
 * ARQUITECTURA: Al pas 1 el web tria sempre després i agafa el dau que guanya: és el
 *      truc que l'alumne descobreix al pas 4.
 * DEPENDÈNCIES: js/ui/marc.js, js/ui/atzar-web.js, js/motor/intransitius.js
 * ============================================================================
 */
(function () {
    'use strict';
    const { el } = window.Comu;
    const { nombre, p, titol, boto, focus, missatges, pregunta } = window.Marc;
    const { Intransitius: D, Textos, atzar } = window;
    const T = Textos.intransitius,
        NOMS = Object.keys(D.DAUS);

    /** Un dau: la lletra i els tres nombres. quan: es pot tocar. */
    function dau(d, quan) {
        const v = D.DAUS[d],
            dins = [el('b', {}, d), el('span', { class: 'cares' }, v.map(x => el('i', { 'data-x': x }, String(x))))];
        return quan
            ? el('button', { 'type': 'button', 'class': `un-dau d${d}`, 'data-d': d, 'aria-pressed': 'false', 'aria-label': T.dau(d, v.join(', ')), 'onclick': () => quan(d) }, dins)
            : el('div', { 'class': `un-dau d${d}`, 'role': 'img', 'aria-label': T.dau(d, v.join(', ')) }, dins);
    }
    const marca = (graella, d) => graella.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.d === d)));

    /** 1 · Juga: l'alumne tria, i el web tria després. */
    function pas1(X) {
        const E = X.E,
            M = missatges(),
            jo = el('p', { class: 'total' }),
            marcador = el('p', { class: 'total' }),
            joc = el('div', {}),
            surt = el('p', { 'class': 'surt', 'aria-live': 'polite' }),
            accions = el('div', {});
        const graella = el('div', { class: 'tres-daus' }, NOMS.map(d => dau(d, tria)));
        function tria(d) {
            E.tria = d;
            X.guarda();
            surt.replaceChildren();
            pinta();
        }
        function pinta() {
            marca(graella, E.tria);
            joc.hidden = !E.tria;
            if (!E.tria) return;
            jo.replaceChildren(...p(T.pas1.jo(D.QUI_GUANYA[E.tria])).childNodes);
            marcador.textContent = T.pas1.marcador(...E.marcador);
            const falten = D.MINIM - E.marcador[0] - E.marcador[1];
            if (falten > 0) M.di('info', T.pas1.falten(falten));
            else {
                M.di('info', T.pas1.canvia);
                X.fet(1);
                if (!accions.childNodes.length) X.continua(1, accions, true);
            }
        }
        function juga(n) {
            const meu = D.QUI_GUANYA[E.tria],
                ara = [0, 0];
            let ultima = null;
            for (let i = 0; i < n; i++) {
                ultima = D.partida(E.tria, meu, atzar);
                ara[ultima[0] > ultima[1] ? 0 : 1]++;
            }
            E.marcador = [E.marcador[0] + ara[0], E.marcador[1] + ara[1]];
            X.guarda();
            surt.textContent = n === 1 ? T.pas1.surt(...ultima) : T.pas1.han(...ara);
            pinta();
        }
        joc.append(jo, el('div', { class: 'dos' }, boto(T.pas1.tira, () => juga(1)), boto(T.pas1.tira10, () => juga(10), 'segon')), surt, marcador);
        const nodes = [titol(T.pas1.titol), p(T.pas1.enunciat), graella, joc, M.caixa, accions];
        pinta();
        return nodes;
    }

    /** 2 · Predicció, mil partides de cada duel, i la pregunta. */
    function pas2(X) {
        const E = X.E,
            M = missatges(),
            cos = el('div', {}),
            accions = el('div', {});
        const barra = (d, k) => el('td', { class: `d${d}` }, el('b', {}, d), ' ' + nombre(k));
        const taula = () =>
            el(
                'table',
                { class: 'duels' },
                D.DUELS.map(([a, b], i) => el('tr', { class: 'duel' }, el('th', { scope: 'row' }, T.pas2.duel(a, b)), barra(a, E.mil[i]), barra(b, D.PARTIDES - E.mil[i])))
            );
        function fes() {
            cos.replaceChildren(
                p(T.pas2.enunciat),
                boto(T.pas2.boto, () => {
                    E.mil = D.DUELS.map(d => D.moltes(D.PARTIDES, ...d, atzar));
                    X.guarda();
                    mostra();
                })
            );
        }
        function mostra() {
            const q = E.fets[1]
                ? []
                : pregunta(T.pas2.ara, T.pas2.opcions, T.pas2.errors, 3, M, () => {
                      M.di('be', T.pas2.be);
                      X.fet(2);
                      X.continua(2, accions);
                  });
            cos.replaceChildren(taula(), ...q);
        }
        if (E.mil) mostra();
        else if (E.predit !== null) fes();
        else
            cos.append(
                ...pregunta(T.pas2.pregunta, T.pas2.opcions, [], null, M, i => {
                    E.predit = i;
                    X.guarda();
                    fes();
                })
            );
        if (E.fets[1]) {
            M.di('be', T.pas2.be);
            X.continua(2, accions, true);
        }
        return [titol(T.pas2.titol), el('div', { class: 'tres-daus' }, NOMS.map(d => dau(d))), cos, M.caixa, accions];
    }

    /** 3 · Les nou caselles de cada duel. */
    function pas3(X) {
        const M = missatges(),
            enunciat = el('div', {}),
            lloc = el('div', {}),
            accions = el('div', {});
        let k = 0;
        function ronda() {
            const [a, b] = D.DUELS[k],
                tria = new Set();
            const casella = (x, y) =>
                el(
                    'button',
                    {
                        'type': 'button',
                        'data-c': `${x},${y}`,
                        'aria-pressed': 'false',
                        'aria-label': T.pas3.casella(a, x, b, y),
                        'onclick': ev => {
                            const t = ev.currentTarget,
                                c = t.dataset.c;
                            if (lloc.classList.contains('fet')) return;
                            if (tria.has(c)) tria.delete(c);
                            else tria.add(c);
                            t.setAttribute('aria-pressed', String(tria.has(c)));
                            t.textContent = tria.has(c) ? a : '';
                            M.di();
                        },
                    },
                    ''
                );
            lloc.classList.remove('fet');
            enunciat.replaceChildren(p(T.pas3.enunciat(a, b)));
            lloc.replaceChildren(
                el(
                    'table',
                    { class: `casos nou t${a}` },
                    el('tr', {}, el('td', {}), D.DAUS[b].map(y => el('th', { scope: 'col', class: 'd' + b }, el('small', {}, b), ' ' + y))),
                    D.DAUS[a].map(x => el('tr', {}, el('th', { scope: 'row', class: 'd' + a }, el('small', {}, a), ' ' + x), D.DAUS[b].map(y => el('td', {}, casella(x, y)))))
                )
            );
            accions.replaceChildren(
                boto(Textos.comprova, () => {
                    const r = D.caselles(a, b, [...tria]);
                    if (!r.ok) return M.di('mal', r.tipus === 'sobra' ? T.pas3.sobra(...r.casella, b) : T.pas3.falten(r.quants));
                    lloc.classList.add('fet');
                    k++;
                    accions.replaceChildren();
                    if (k === D.DUELS.length) {
                        M.di('be', T.pas3.totsBe);
                        X.fet(3);
                        return X.continua(3, accions);
                    }
                    M.di('be', T.pas3.be(a));
                    const seguent = boto(Textos.continua, () => {
                        M.di();
                        ronda();
                    });
                    accions.append(seguent);
                    focus(seguent);
                })
            );
        }
        ronda();
        return [titol(T.pas3.titol), enunciat, lloc, M.caixa, accions];
    }

    /** 4 · Convé triar després. */
    function pas4(X) {
        const M = missatges(),
            cos = el('div', {}),
            accions = el('div', {});
        function amic() {
            const seu = atzar.tria(NOMS);
            cos.replaceChildren(
                p(T.pas4.tria(seu)),
                el(
                    'div',
                    { class: 'tres-daus' },
                    NOMS.map(d =>
                        dau(d, meu => {
                            marca(cos, meu);
                            if (D.QUI_GUANYA[seu] !== meu) return M.di('mal', T.pas4.mal(meu, seu));
                            M.di('be', T.pas4.molt(meu, seu));
                            X.fet(4);
                            accions.replaceChildren(boto(Textos.acaba, () => window.navega('')));
                        })
                    )
                )
            );
        }
        cos.append(
            ...pregunta(T.pas4.pregunta, T.pas4.opcions, T.pas4.errors, 1, M, () => {
                M.di('be', T.pas4.be);
                const b = boto(Textos.continua, () => {
                    accions.replaceChildren();
                    M.di();
                    amic();
                });
                accions.replaceChildren(b);
                focus(b);
            })
        );
        return [titol(T.pas4.titol), cos, M.caixa, accions];
    }

    window.Experiments.intransitius = window.Marc.experiment({ clau: 'atzar:v1:intransitius', nom: Textos.experiments.intransitius[0], passos: T.passos, valida: D.valida, nou: D.nou, pantalles: [pas1, pas2, pas3, pas4] });
})();
