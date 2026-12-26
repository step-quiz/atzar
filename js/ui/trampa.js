/**
 * ============================================================================
 * PROJECTE: atzar (Step Quiz, vanilla JS)
 * FITXER: js/ui/trampa.js
 * ROL: L'experiment «Qui fa trampa?», pas a pas. Desa atzar:v1:trampa.
 * ARQUITECTURA: El web acusa mirant només les ratxes (js/motor/trampa.js); després
 *      diu si s'ha equivocat, perquè sap quina sèrie es va escriure al pas 1.
 * DEPENDÈNCIES: js/ui/marc.js, js/ui/atzar-web.js, js/motor/trampa.js
 * ============================================================================
 */
(function () {
    'use strict';
    const { el, svg } = window.Comu;
    const { nombre, p, titol, boto, taulell, missatges, camp, pregunta } = window.Marc;
    const { Trampa: D, Textos, atzar } = window;
    const T = Textos.trampa;
    const COSTAT = { C: T.cara, X: T.creu };

    /** Una sèrie, en files de deu. marca: { llarg, on }, la ratxa que es ressalta. */
    function serie(s, nom, marca) {
        return el(
            'div',
            { 'class': 'serie', 'role': 'img', 'aria-label': T.serie(nom, s) },
            Array.from({ length: D.N }, (_, i) => el('span', { class: `${s[i] === 'C' ? 'cara' : s[i] ? 'creu' : 'buida'}${marca && i >= marca.on && i < marca.on + marca.llarg ? ' ratxa' : ''}` }, s[i] || ''))
        );
    }
    /** Els dos botons grossos i la sèrie que es va omplint. quan(s): cada vegada que canvia. */
    function omple(X, clau, nom, quan, web) {
        const lloc = el('div', {}),
            compte = el('p', { 'class': 'petit', 'aria-live': 'polite' });
        function pinta() {
            const s = X.E[clau],
                ple = s.length === D.N;
            lloc.replaceChildren(serie(s, nom));
            compte.textContent = ple ? '' : T.falten(D.N - s.length);
            tecles.hidden = ple;
            desfes.hidden = ple || !s.length;
            if (web) web.hidden = ple;
            quan(ple);
        }
        const posa = c => {
            if (X.E[clau].length >= D.N) return;
            X.E[clau] += c;
            X.guarda();
            pinta();
        };
        const tecles = el(
            'div',
            { class: 'dos moneda' },
            ['C', 'X'].map(c => el('button', { type: 'button', class: 'boto ' + (c === 'C' ? 'cara' : 'creu'), onclick: () => posa(c) }, COSTAT[c]))
        );
        const desfes = el(
            'button',
            {
                type: 'button',
                class: 'boto-text',
                onclick: () => {
                    X.E[clau] = X.E[clau].slice(0, -1);
                    X.guarda();
                    pinta();
                },
            },
            T.esborra
        );
        return { nodes: [lloc, compte, tecles, desfes], pinta, posa };
    }

    /** 1 · La sèrie inventada. */
    function pas1(X) {
        const M = missatges(),
            accions = el('div', {});
        const o = omple(X, 'inventada', T.passos[0], ple => {
            if (!ple) return;
            M.di('be', T.pas1.ple);
            X.fet(1);
            X.continua(1, accions);
        });
        const nodes = [titol(T.pas1.titol), p(T.pas1.enunciat), o.nodes, M.caixa, accions];
        o.pinta();
        return nodes;
    }

    /** 2 · Predicció de la ratxa i, després, les tirades de debò. */
    function pas2(X) {
        const M = missatges(),
            cos = el('div', {}),
            accions = el('div', {});
        function tira() {
            const web = el('button', { type: 'button', class: 'boto-text', onclick: () => o.posa(D.tira(Math.min(10, D.N - X.E.real.length), atzar)) }, T.pas2.web);
            const o = omple(
                X,
                'real',
                T.passos[1],
                ple => {
                    if (!ple) return;
                    M.di('be', T.pas1.ple);
                    X.fet(2);
                    X.continua(2, accions);
                },
                web
            );
            cos.replaceChildren(p(T.pas2.enunciat), ...o.nodes, web);
            o.pinta();
        }
        if (X.E.predit !== null) tira();
        else
            cos.append(
                p(T.pas2.ratxa),
                camp(
                    T.pas2.pregunta,
                    T.pas2.unitat,
                    v => {
                        const r = D.comprovaPrediccio(v);
                        if (!r.ok) {
                            M.di('info', T.pas2.fora);
                            return false;
                        }
                        X.E.predit = r.valor;
                        X.E.ordre = atzar.enter(0, 1);
                        X.guarda();
                        M.di();
                        tira();
                        return true;
                    },
                    Textos.jaesta
                )
            );
        return [titol(T.pas2.titol), cos, M.caixa, accions];
    }

    /** 3 · L'alumne busca la ratxa de cada sèrie, i el web acusa. */
    function pas3(X) {
        const E = X.E,
            M = missatges(),
            S = E.ordre ? [E.real, E.inventada] : [E.inventada, E.real],
            llocs = S.map(() => el('div', { class: 'una-serie' })),
            sota = el('div', {}),
            veredicte = el('div', {}),
            accions = el('div', {});
        const pinta = (i, marca) => llocs[i].replaceChildren(el('h3', {}, T.pas3.nom(i + 1)), serie(S[i], T.pas3.nom(i + 1), marca));
        S.forEach((s, i) => pinta(i));
        function demana(i) {
            if (i === 2) return acusa();
            const bo = D.ratxa(S[i]);
            sota.replaceChildren(
                camp(T.pas3.pregunta(i + 1), T.pas2.unitat, v => {
                    const r = D.comprovaPrediccio(v);
                    if (!r.ok || r.valor !== bo.llarg) {
                        M.di('mal', T.pas3.errors[!r.ok ? 'buit' : r.valor < bo.llarg ? 'curta' : 'llarga']);
                        return false;
                    }
                    M.di();
                    pinta(i, bo);
                    demana(i + 1);
                    return true;
                })
            );
        }
        function acusa(sense) {
            const r = D.acusa(...S);
            sota.replaceChildren();
            veredicte.replaceChildren(p(r.quina === null ? T.pas3.acusa.igual : T.pas3.acusa[r.per](r.quina + 1)));
            if (r.quina !== null) M.di(r.quina === E.ordre ? 'be' : 'info', r.quina === E.ordre ? T.pas3.encert : T.pas3.error);
            X.fet(3);
            X.continua(3, accions, sense);
        }
        if (E.fets[2]) {
            S.forEach((s, i) => pinta(i, D.ratxa(s)));
            acusa(true);
        } else demana(0);
        return [titol(T.pas3.titol), p(T.pas3.enunciat), llocs, sota, veredicte, M.caixa, accions];
    }

    /** Les mil ratxes: de ≤ 3 a ≥ 12, amb el percentatge a sobre de cada barra. */
    function barres(v) {
        const MIN = 3,
            MAX = 12,
            W = 330,
            H = 190,
            BASE = 156,
            ALT = 130,
            C = W / (MAX - MIN + 1),
            total = v.reduce((a, b) => a + b, 0),
            G = Array(MAX - MIN + 1).fill(0),
            cap = k => Math.min(MAX, Math.max(MIN, k)) - MIN;
        v.forEach((x, k) => (G[cap(k)] += x));
        const mes = Math.max(...G),
            nom = i => (i === 0 ? '≤ ' + MIN : i === MAX - MIN ? '≥ ' + MAX : String(i + MIN)),
            pc = x => nombre((100 * x) / total, 0);
        return svg(
            'svg',
            { 'class': 'grafic', 'viewBox': `0 0 ${W} ${H}`, 'role': 'img', 'aria-label': `${T.pas4.grafic}. ${G.map((x, i) => `${nom(i)}: ${pc(x)}`).join('; ')}` },
            G.map((x, i) => {
                const h = (ALT * x) / mes;
                return [
                    svg('rect', { class: 'barra', x: i * C + 3, y: BASE - h, width: C - 6, height: h }),
                    svg('text', { 'class': 'valor', 'x': (i + 0.5) * C, 'y': BASE - h - 5, 'text-anchor': 'middle' }, pc(x)),
                    svg('text', { 'class': 'num petita', 'x': (i + 0.5) * C, 'y': BASE + 17, 'text-anchor': 'middle' }, nom(i)),
                ];
            }),
            svg('line', { class: 'eix', x1: 0, x2: W, y1: BASE, y2: BASE }),
            svg('text', { 'class': 'guia-num', 'x': W / 2, 'y': H - 2, 'text-anchor': 'middle' }, T.pas4.eix)
        );
    }

    /** 4 · Mil persones de debò. */
    function pas4(X) {
        const E = X.E,
            M = missatges(),
            cos = el('div', {}),
            accions = el('div', {});
        function mostra() {
            const [a, b] = [D.ratxa(E.real).llarg, D.ratxa(E.inventada).llarg];
            cos.replaceChildren(
                el('p', { class: 'petit' }, T.pas4.grafic),
                taulell(barres(E.mil)),
                p(`${T.pas4.teves(a, b)} ${T.pas4.predit(E.predit)}`),
                ...(E.fets[3]
                    ? []
                    : [
                          camp(T.pas4.pregunta, T.pas4.unitat, v => {
                              const r = D.comprovaCinc(v, E.mil);
                              if (!r.ok) {
                                  M.di('mal', T.pas4.errors[r.tipus]);
                                  return false;
                              }
                              be();
                              X.fet(4);
                              X.continua(4, accions);
                              return true;
                          }),
                      ])
            );
        }
        const be = () => M.di('be', T.pas4.be(Math.round((100 * E.mil.slice(5).reduce((a, b) => a + b, 0)) / D.SERIES)));
        if (E.mil) mostra();
        else
            cos.append(
                boto(T.pas4.boto, () => {
                    E.mil = D.moltes(D.SERIES, atzar);
                    X.guarda();
                    mostra();
                })
            );
        if (E.fets[3]) {
            be();
            X.continua(4, accions, true);
        }
        return [titol(T.pas4.titol), p(T.pas4.enunciat), cos, M.caixa, accions];
    }

    /** 5 · La moneda no es recorda de res. */
    function pas5(X) {
        const M = missatges(),
            accions = el('div', {});
        return [
            titol(T.pas5.titol),
            p(T.pas5.enunciat),
            el('div', { 'class': 'serie curta', 'aria-hidden': 'true' }, ['C', 'C', 'C', 'C', '?'].map(c => el('span', { class: c === 'C' ? 'cara' : 'buida' }, c))),
            pregunta(T.pas5.pregunta, T.pas5.opcions, T.pas5.errors, 2, M, () => {
                M.di('be', T.pas5.be);
                X.fet(5);
                accions.replaceChildren(boto(Textos.acaba, () => window.navega('')));
            }),
            M.caixa,
            accions,
        ];
    }

    window.Experiments.trampa = window.Marc.experiment({ clau: 'atzar:v1:trampa', nom: Textos.experiments.trampa[0], passos: T.passos, valida: D.valida, nou: D.nou, pantalles: [pas1, pas2, pas3, pas4, pas5] });
})();
