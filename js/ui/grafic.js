/**
 * ============================================================================
 * PROJECTE: atzar (Step Quiz, vanilla JS)
 * FITXER: js/ui/grafic.js
 * ROL: Els dibuixos de l'experiment dels dos daus: el gràfic de barres de les 11
 *      sumes, el dibuixador de la predicció i la cara d'un dau.
 *   barres({ dades, linia, max })  dades i linia, en percentatges; linia es dibuixa
 *                                  com un contorn esglaonat (la predicció o la teoria)
 *   dibuixador(valors, quan)       11 columnes de 0 a 10: es dibuixen passant-hi el
 *                                  dit, o amb el teclat (fletxes amunt i avall)
 *   dau(n)
 * ARQUITECTURA: SVG de 330 d'ample; colors a css/web.css.
 * DEPENDÈNCIES: js/ui/comu.js, js/ui/textos.js, js/motor/daus.js
 * ============================================================================
 */
(function () {
    'use strict';
    const { svg } = window.Comu;
    const D = window.Daus,
        T = { columna: window.Textos.daus.pas1.columna, cares: window.Textos.daus.cares };
    const W = 330,
        H = 190,
        BASE = 164,
        ALT = 150,
        C = W / 11;
    const etiquetes = () => D.SUMES.map((s, i) => svg('text', { 'x': (i + 0.5) * C, 'y': H - 6, 'text-anchor': 'middle', 'class': 'num' }, String(s)));
    const contorn = alts => 'M0 ' + BASE + alts.map((a, i) => `L${i * C} ${BASE - a}H${(i + 1) * C}`).join('') + `L${W} ${BASE}`;

    function barres({ dades, linia, max }) {
        const k = ALT / (max || 20),
            alt = p => Math.min(ALT, Math.max(0, p * k));
        const text = D.SUMES.map((s, i) => `${s}: ${dades[i].toFixed(1).replace('.', ',')} %`).join(', ');
        return svg(
            'svg',
            { 'class': 'grafic', 'viewBox': `0 0 ${W} ${H}`, 'role': 'img', 'aria-label': text },
            [5, 10, 15].map(p => [svg('line', { class: 'guia', x1: 0, x2: W, y1: BASE - p * k, y2: BASE - p * k }), svg('text', { class: 'guia-num', x: 2, y: BASE - p * k - 3 }, p + ' %')]),
            dades.map((p, i) => svg('rect', { class: 'barra', x: i * C + 3, y: BASE - alt(p), width: C - 6, height: alt(p) })),
            linia ? svg('path', { class: 'contorn', d: contorn(linia.map(alt)) }) : null,
            svg('line', { class: 'eix', x1: 0, x2: W, y1: BASE, y2: BASE }),
            etiquetes()
        );
    }

    function dibuixador(valors, quan) {
        const u = ALT / 10;
        const nodes = valors.map((v, i) => {
            const b = svg('rect', { class: 'barra prediccio', x: i * C + 3, width: C - 6 });
            const g = svg('g', { 'class': 'columna', 'role': 'slider', 'tabindex': 0, 'aria-label': T.columna(D.SUMES[i]), 'aria-valuemin': 0, 'aria-valuemax': 10 }, svg('rect', { class: 'zona', x: i * C, y: 0, width: C, height: H }), b);
            return { g, b };
        });
        const node = svg(
            'svg',
            { class: 'grafic dibuixa', viewBox: `0 0 ${W} ${H}` },
            Array.from({ length: 10 }, (_, k) => svg('line', { class: 'guia', x1: 0, x2: W, y1: BASE - (k + 1) * u, y2: BASE - (k + 1) * u })),
            nodes.map(x => x.g),
            svg('line', { class: 'eix', x1: 0, x2: W, y1: BASE, y2: BASE }),
            etiquetes()
        );
        function pinta() {
            nodes.forEach(({ g, b }, i) => {
                b.setAttribute('y', BASE - valors[i] * u);
                b.setAttribute('height', valors[i] * u);
                g.setAttribute('aria-valuenow', valors[i]);
            });
        }
        const posa = (i, v) => {
            valors[i] = Math.max(0, Math.min(10, v));
            pinta();
            quan();
        };
        let actiu = false;
        const punt = e => {
            const r = node.getBoundingClientRect(),
                x = ((e.clientX - r.left) * W) / r.width,
                y = ((e.clientY - r.top) * H) / r.height,
                i = Math.floor(x / C);
            if (i >= 0 && i < 11) posa(i, Math.round((BASE - y) / u));
        };
        node.addEventListener('pointerdown', e => {
            e.preventDefault();
            actiu = true;
            punt(e);
        });
        node.addEventListener('pointermove', e => actiu && punt(e));
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => node.addEventListener(t, () => (actiu = false)));
        nodes.forEach(({ g }, i) =>
            g.addEventListener('keydown', e => {
                const d = { ArrowUp: 1, ArrowDown: -1 }[e.key];
                if (d) {
                    e.preventDefault();
                    posa(i, valors[i] + d);
                } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    const y = nodes[i + (e.key === 'ArrowRight' ? 1 : -1)];
                    if (y) y.g.focus();
                }
            })
        );
        pinta();
        return node;
    }

    const PUNTS = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [0, 2], [2, 0], [2, 2]], 5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]], 6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]] };
    const dau = (n, classe) =>
        svg(
            'svg',
            { 'class': 'dau ' + (classe || ''), 'viewBox': '0 0 40 40', 'width': 44, 'height': 44, 'role': 'img', 'aria-label': T.cares[n] },
            svg('rect', { class: 'cara', x: 2, y: 2, width: 36, height: 36, rx: 7 }),
            PUNTS[n].map(([a, b]) => svg('circle', { class: 'pic', cx: 11 + 9 * a, cy: 11 + 9 * b, r: 3.6 }))
        );
    window.Grafic = { barres, dibuixador, dau };
})();
