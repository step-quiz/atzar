/**
 * ============================================================================
 * PROJECTE: atzar (Step Quiz, vanilla JS)
 * FITXER: js/ui/daus.js
 * ROL: L'experiment «La suma de dos daus», pas a pas. Desa atzar:v1:daus.
 * ARQUITECTURA: El gràfic només canvia quan l'alumne prem un botó. Les tirades del web
 *      continuen les de debò: si canvien les de debò, les del web tornen a començar.
 * DEPENDÈNCIES: js/ui/marc.js, js/ui/grafic.js, js/ui/atzar-web.js, js/motor/daus.js
 * ============================================================================
 */
(function () {
    'use strict';
    const { el, anuncia } = window.Comu;
    const { nombre, titol, boto, taulell, focus, missatges, pregunta } = window.Marc;
    const { Daus: D, Grafic, Textos, atzar } = window;
    const T = Textos.daus;
    const botoText = (text, quan) => el('button', { type: 'button', class: 'boto-text', onclick: quan }, text);
    const llegenda = (noms, linia) => el('p', { class: 'llegenda' }, el('span', { class: 'mostra' }), noms[0], el('span', { class: 'mostra ratlla ' + linia }), noms[1]);
    const dos = c => c.split(',').reduce((x, y) => Number(x) + Number(y));

    /** 1 · La predicció es dibuixa. */
    function pas1(X) {
        const M = missatges(),
            v = X.E.prediccio;
        return [
            titol(T.pas1.titol),
            el('p', {}, T.pas1.enunciat),
            taulell(Grafic.dibuixador(v, () => M.di())),
            M.caixa,
            boto(Textos.jaesta, () => {
                if (!D.suma(v)) return M.di('info', T.pas1.buida);
                X.fet(1);
                X.pas(2);
            }),
        ];
    }

    /** 2 · Tirades de debò. */
    function pas2(X) {
        const M = missatges(),
            E = X.E,
            v = E.classe,
            fetes = [],
            camps = [],
            total = el('p', { class: 'total' }),
            daus = el('div', { 'class': 'daus', 'aria-live': 'polite' });
        const compta = () => (total.textContent = T.pas2.total(nombre(D.suma(v))));
        const canvia = () => {
            compta();
            E.web = D.zeros();
            E.fets[1] = E.fets[2] = E.fets[3] = E.fets[4] = false;
            X.guarda();
            M.di();
        };
        const posa = i => {
            v[i]++;
            camps[i].value = v[i];
            fetes.push(i);
            desfes.hidden = false;
            canvia();
        };
        const graella = el(
            'div',
            { class: 'sumes' },
            D.SUMES.map((s, i) => {
                camps[i] = el('input', {
                    'class': 'camp',
                    'type': 'text',
                    'inputmode': 'numeric',
                    'maxlength': 4,
                    'autocomplete': 'off',
                    'value': v[i] || '',
                    'aria-label': T.pas2.quantes(s),
                    'oninput': ev => {
                        const x = ev.target.value.replace(/\D/g, '');
                        ev.target.value = x;
                        v[i] = Number(x);
                        canvia();
                    },
                });
                return el('div', { class: 'suma' }, el('button', { 'type': 'button', 'aria-label': T.pas2.suma(s), 'onclick': () => posa(i) }, String(s)), camps[i]);
            })
        );
        const desfes = botoText(T.pas2.desfes, () => {
            const i = fetes.pop();
            if (i !== undefined && v[i] > 0) {
                v[i]--;
                camps[i].value = v[i] || '';
                canvia();
            }
            desfes.hidden = !fetes.length;
            daus.replaceChildren();
        });
        desfes.hidden = true;
        const web = botoText(T.pas2.web, () => {
            const [a, b] = D.tirada(atzar);
            daus.replaceChildren(Grafic.dau(a, 'blau'), Grafic.dau(b, 'taronja'), el('span', {}, T.pas2.surt(a, b)));
            posa(a + b - 2);
        });
        compta();
        return [
            titol(T.pas2.titol),
            el('p', {}, T.pas2.enunciat),
            graella,
            total,
            daus,
            M.caixa,
            boto(Textos.continua, () => {
                const t = D.suma(v);
                if (t < D.MINIM) return M.di('info', T.pas2.pocs(D.MINIM - t));
                X.fet(2);
                X.pas(3);
            }),
            el('div', { class: 'separats' }, web, desfes),
        ];
    }

    /** 3 · Fins a 10.000. */
    function pas3(X) {
        const M = missatges(),
            E = X.E,
            grafic = el('div', { class: 'taulell' }),
            compte = el('p', { class: 'total' }),
            sota = el('div', {}),
            accions = el('div', {});
        const n = () => D.suma(E.classe) + D.suma(E.web);
        function pinta() {
            const g = Grafic.barres({ dades: D.percentatges(D.mes(E.classe, E.web)), linia: D.percentatges(E.prediccio), max: 24 });
            g.classList.add('amb-prediccio');
            grafic.replaceChildren(g);
            compte.textContent = T.pas3.tirades(nombre(n()));
            [...botons.children].forEach(b => (b.disabled = Number(b.dataset.n) > D.TOTAL - n() && Number(b.dataset.n) !== D.TOTAL));
            if (n() >= D.TOTAL) acaba();
        }
        const botons = el(
            'div',
            { class: 'mes' },
            [10, 100, 1000, D.TOTAL].map(k =>
                el(
                    'button',
                    {
                        'type': 'button',
                        'class': 'boto segon',
                        'data-n': k,
                        'onclick': () => {
                            E.web = D.mes(E.web, D.tira(Math.min(k, D.TOTAL - n()), atzar));
                            X.guarda();
                            pinta();
                            anuncia(compte.textContent);
                        },
                    },
                    k === D.TOTAL ? T.pas3.fins(nombre(k)) : `+ ${nombre(k)}`
                )
            )
        );
        function acaba() {
            botons.hidden = true;
            sota.replaceChildren(
                ...pregunta(T.pas3.pregunta, T.pas3.opcions, T.pas3.errors, 1, M, () => {
                    M.di('be', T.pas3.be);
                    X.fet(3);
                    X.continua(3, accions);
                })
            );
        }
        const treu = botoText(T.pas3.treu, () => {
            E.web = D.zeros();
            E.fets[2] = E.fets[3] = E.fets[4] = false;
            X.pas(3);
        });
        pinta();
        return [titol(T.pas3.titol), el('p', {}, T.pas3.enunciat), compte, grafic, llegenda(T.pas3.llegenda, 'pred'), botons, sota, M.caixa, accions, treu];
    }

    /** 4 · La taula de 36 caselles: es toquen les del 7 i les del 4, i es compten les altres. */
    function pas4(X) {
        const M = missatges(),
            accions = el('div', {}),
            enunciat = el('p', {}),
            sota = el('div', {}),
            ordre = [7, 4],
            sis = [1, 2, 3, 4, 5, 6];
        let k = 0,
            tria = new Set();
        const casella = (a, b) =>
            el(
                'button',
                {
                    'type': 'button',
                    'data-c': `${a},${b}`,
                    'aria-pressed': 'false',
                    'aria-label': T.pas4.casella(a, b),
                    'onclick': ev => {
                        if (k >= ordre.length) return;
                        const c = ev.currentTarget.dataset.c;
                        if (tria.has(c)) tria.delete(c);
                        else tria.add(c);
                        ev.currentTarget.setAttribute('aria-pressed', String(tria.has(c)));
                        M.di();
                    },
                },
                ''
            );
        const taula = el(
            'table',
            { class: 'casos' },
            el('tr', {}, el('td', {}, '+'), sis.map(b => el('th', { scope: 'col', class: 'taronja' }, String(b)))),
            sis.map(a => el('tr', {}, el('th', { scope: 'row', class: 'blau' }, String(a)), sis.map(b => el('td', {}, casella(a, b)))))
        );
        const passa = (text, quan) => {
            const b = boto(text, quan);
            accions.replaceChildren(b);
            return b;
        };
        function ronda() {
            tria = new Set();
            taula.querySelectorAll('button').forEach(b => {
                b.setAttribute('aria-pressed', 'false');
                b.textContent = '';
            });
            enunciat.textContent = T.pas4.enunciat(ordre[k]);
            passa(Textos.comprova, () => {
                const s = ordre[k],
                    r = D.caselles(s, [...tria]);
                if (!r.ok) return M.di('mal', r.tipus === 'sobra' ? T.pas4.sobra(dos(r.casella), s) : T.pas4.falten(r.quants));
                M.di('be', T.pas4.be(s, r.quants));
                focus(
                    passa(Textos.continua, () => {
                        k++;
                        M.di();
                        if (k < ordre.length) ronda();
                        else compta();
                    })
                );
            });
        }
        function compta() {
            enunciat.textContent = T.pas4.tots;
            taula.classList.add('plena');
            taula.querySelectorAll('button').forEach(b => {
                b.setAttribute('aria-pressed', 'false');
                b.textContent = dos(b.dataset.c);
            });
            const camps = D.SUMES.map((s, i) => el('input', { 'class': 'camp', 'type': 'text', 'inputmode': 'numeric', 'maxlength': 2, 'autocomplete': 'off', 'aria-label': T.pas4.casos(s), 'value': ordre.includes(s) ? D.CASOS[i] : '' }));
            sota.replaceChildren(el('div', { class: 'sumes' }, D.SUMES.map((s, i) => el('label', { class: 'suma' }, el('span', {}, String(s)), camps[i]))));
            passa(Textos.comprova, () => {
                const r = D.recompteCasos(camps.map(c => (c.value.trim() === '' ? NaN : Number(c.value))));
                camps.forEach((c, i) => c.classList.toggle('mal', D.SUMES[i] === r.suma));
                if (!r.ok) {
                    focus(camps[r.suma - 2]);
                    return M.di('mal', T.pas4.mal(r.suma));
                }
                M.di('be', T.pas4.totsBe);
                X.fet(4);
                accions.replaceChildren();
                X.continua(4, accions);
            });
        }
        ronda();
        return [titol(T.pas4.titol), enunciat, taula, sota, M.caixa, accions];
    }

    /** 5 · La taula i les tirades, l'una sobre l'altra. */
    function pas5(X) {
        const M = missatges(),
            E = X.E,
            accions = el('div', {}),
            ha = el('p', { 'class': 'total', 'aria-live': 'polite' }),
            g = Grafic.barres({ dades: D.percentatges(D.mes(E.classe, E.web)), linia: D.percentatges(D.CASOS), max: 24 });
        g.classList.add('amb-teoria');
        return [
            titol(T.pas5.titol),
            el('p', {}, T.pas5.enunciat),
            taulell(g),
            llegenda(T.pas5.llegenda, 'teo'),
            pregunta(T.pas5.pregunta, T.pas5.opcions, T.pas5.errors, 1, M, () => {
                M.di('be', T.pas5.be);
                X.fet(5);
                accions.replaceChildren(boto(Textos.acaba, () => window.navega('')));
            }),
            M.caixa,
            boto(T.pas5.prova, () => (ha.textContent = T.pas5.ha(D.tira(36, atzar)[5])), 'segon'),
            ha,
            accions,
        ];
    }

    window.Experiments.daus = window.Marc.experiment({ clau: 'atzar:v1:daus', nom: Textos.experiments.daus[0], passos: T.passos, valida: D.valida, nou: D.nou, pantalles: [pas1, pas2, pas3, pas4, pas5] });
})();
