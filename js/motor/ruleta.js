/**
 * ============================================================================
 * PROJECTE: atzar (Step Quiz, vanilla JS)
 * FITXER: js/motor/ruleta.js
 * ROL: L'experiment de la ruleta: apostar 1 € al vermell. 37 números, 18 de vermells,
 *      18 de negres i el zero.
 *   color(n)                'vermell' | 'negre' | 'zero'
 *   final(n, atzar)         quants diners queden després de n apostes
 * ARQUITECTURA: Pur, sense DOM. L'atzar entra de fora (js/motor/atzar.js).
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Ruleta = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const VERMELLS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
    const NUMEROS = 37,
        INICI = 200,
        POQUES = 20,
        MIL = 1000,
        GENT = 30;
    const color = n => (n === 0 ? 'zero' : VERMELLS.includes(n) ? 'vermell' : 'negre');
    const tira = atzar => atzar.enter(0, NUMEROS - 1);
    const guany = n => (color(n) === 'vermell' ? 1 : -1);
    const diners = v => v.reduce((s, n) => s + guany(n), INICI);
    function final(n, atzar) {
        let d = INICI;
        for (let i = 0; i < n; i++) d += guany(tira(atzar));
        return d;
    }
    const mitjana = v => v.reduce((a, b) => a + b, 0) / v.length;
    const guanyen = v => v.filter(d => d > INICI).length;
    /** Trenta persones. Si no guanya ningú, o en guanyen 12 o més (1 vegada de cada 100), en juguen 30
     *  d'altres: la pregunta del pas 3 («algú guanya, però la majoria perd») no tindria resposta. */
    function colla(atzar) {
        for (;;) {
            const v = Array.from({ length: GENT }, () => final(MIL, atzar)),
                k = guanyen(v);
            if (k >= 1 && k < 12) return v;
        }
    }
    /** El que es perd de mitjana en n apostes: 1 € de cada 37. */
    const perdua = n => n / NUMEROS;

    const nombre = t => {
        const m = /^\s*(\d{1,3}(?:\.\d{3})+|\d{1,5})(?:[.,](\d{1,2}))?\s*€?\s*$/.exec(String(t));
        return m ? Number(m[1].replace(/\./g, '') + '.' + (m[2] || '0')) : NaN;
    };
    function comprovaPrediccio(t) {
        const x = nombre(t);
        return x >= 0 && x <= INICI + MIL ? { ok: true, valor: Math.round(x) } : { ok: false };
    }
    const comprovaCasos = (a, b) => ({ ok: nombre(a) === VERMELLS.length && nombre(b) === NUMEROS - VERMELLS.length, primer: nombre(a) === VERMELLS.length });
    const comprovaMil = t => ({ ok: Math.abs(nombre(t) - perdua(MIL)) <= 1.1 });

    // ── Estat desat ─────────────────────────────────────────────────────────
    const nou = () => ({ versio: 1, pas: 1, fets: [false, false, false, false, false], predit: null, vint: [], mil: null });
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
        if (Number.isInteger(o.predit) && o.predit >= 0 && o.predit <= INICI + MIL) b.predit = o.predit;
        if (Array.isArray(o.vint) && o.vint.length <= POQUES && o.vint.every(n => Number.isInteger(n) && n >= 0 && n < NUMEROS)) b.vint = o.vint;
        if (Array.isArray(o.mil) && o.mil.length === GENT && o.mil.every(d => Number.isInteger(d) && Math.abs(d - INICI) <= MIL)) b.mil = o.mil;
        return passos(o, b, [b.predit !== null, b.vint.length === POQUES, b.mil !== null, true, true]);
    }
    return { VERMELLS, NUMEROS, INICI, POQUES, MIL, GENT, color, tira, guany, diners, final, colla, mitjana, guanyen, perdua, nombre, comprovaPrediccio, comprovaCasos, comprovaMil, nou, valida };
});
