/**
 * ============================================================================
 * PROJECTE: atzar (Step Quiz, vanilla JS)
 * FITXER: js/motor/intransitius.js
 * ROL: L'experiment dels daus que es guanyen en cercle: A guanya a B, B guanya a C
 *      i C guanya a A, sempre en 5 de les 9 caselles.
 *   guanya(a, b)            en quantes caselles de 9 guanya el dau a
 *   QUI_GUANYA[d]           el dau que guanya a d: el que tria el web
 * ARQUITECTURA: Pur, sense DOM. L'atzar entra de fora (js/motor/atzar.js).
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Intransitius = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    // Cada nombre surt a dues cares del dau: és com tirar-ne un de tres cares
    const DAUS = { A: [2, 4, 9], B: [1, 6, 8], C: [3, 5, 7] };
    const QUI_GUANYA = { A: 'C', B: 'A', C: 'B' };
    const DUELS = [['A', 'B'], ['B', 'C'], ['C', 'A']];
    const PARTIDES = 1000,
        MINIM = 20;

    const guanya = (a, b) => DAUS[a].reduce((s, x) => s + DAUS[b].filter(y => x > y).length, 0);
    const partida = (a, b, atzar) => [atzar.tria(DAUS[a]), atzar.tria(DAUS[b])];
    function moltes(n, a, b, atzar) {
        let k = 0;
        for (let i = 0; i < n; i++) {
            const [x, y] = partida(a, b, atzar);
            if (x > y) k++;
        }
        return k;
    }
    /** Caselles tocades ('4,1') on guanya el primer dau. */
    function caselles(a, b, tria) {
        const mal = tria.map(c => c.split(',').map(Number)).find(([x, y]) => x < y);
        if (mal) return { ok: false, tipus: 'sobra', casella: mal };
        const n = guanya(a, b);
        return tria.length < n ? { ok: false, tipus: 'falten', quants: tria.length } : { ok: true, quants: n };
    }

    // ── Estat desat ─────────────────────────────────────────────────────────
    const nou = () => ({ versio: 1, pas: 1, fets: [false, false, false, false], tria: null, marcador: [0, 0], predit: null, mil: null });
    /** Els passos fets, per ordre: un pas només compta si hi són els d'abans i el que n'ha de quedar. */
    function passos(o, b, queda) {
        const fet = Array.isArray(o.fets) ? o.fets.map(x => x === true) : [];
        for (let i = 0; i < b.fets.length && fet[i] && queda[i]; i++) b.fets[i] = true;
        const fins = Math.min(b.fets.filter(Boolean).length + 1, b.fets.length);
        b.pas = Number.isInteger(o.pas) && o.pas >= 1 ? Math.min(o.pas, fins) : 1;
        return b;
    }
    function valida(o) {
        const b = nou();
        if (!o || o.versio !== 1) return b;
        if (DAUS[o.tria] && Object.keys(DAUS).includes(o.tria)) b.tria = o.tria;
        if (b.tria && Array.isArray(o.marcador) && o.marcador.length === 2 && o.marcador.every(x => Number.isInteger(x) && x >= 0 && x < 1e5)) b.marcador = o.marcador;
        if ([0, 1, 2, 3].includes(o.predit)) b.predit = o.predit;
        if (Array.isArray(o.mil) && o.mil.length === 3 && o.mil.every(x => Number.isInteger(x) && x >= 0 && x <= PARTIDES)) b.mil = o.mil;
        return passos(o, b, [b.marcador[0] + b.marcador[1] >= MINIM, b.predit !== null && b.mil !== null, true, true]);
    }
    return { DAUS, QUI_GUANYA, DUELS, PARTIDES, MINIM, guanya, partida, moltes, caselles, nou, valida };
});
