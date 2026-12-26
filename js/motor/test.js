/**
 * ============================================================================
 * PROJECTE: atzar (Step Quiz, vanilla JS)
 * FITXER: js/motor/test.js
 * ROL: L'experiment del test mèdic, amb 1.000 persones i sense cap atzar: només es
 *      compta. El test encerta 9 de cada 10 malalts i dona positiu a 9 de cada 100 sans.
 *   grups(malalts)          { malalts, sans, vp, fn, fp, vn }: positius i negatius de cada banda
 *   valor(malalts)          de cada 100 positius, quants estan malalts
 * ARQUITECTURA: Pur, sense DOM.
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Test = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const MIL = 1000,
        ENCERTA = 0.9,
        FALSOS = 0.09,
        CASOS = [10, 100, 500]; // malalts de cada 1.000
    function grups(malalts) {
        const sans = MIL - malalts,
            vp = Math.round(ENCERTA * malalts),
            fp = Math.round(FALSOS * sans);
        return { malalts, sans, vp, fn: malalts - vp, fp, vn: sans - fp };
    }
    const valor = malalts => {
        const g = grups(malalts);
        return (100 * g.vp) / (g.vp + g.fp);
    };
    /** El segon test, als positius del primer. */
    function segon() {
        const g = grups(CASOS[0]);
        return { malalts: Math.round(ENCERTA * g.vp), sans: Math.round(FALSOS * g.fp) };
    }

    const nombre = t => {
        const m = /^\s*(\d{1,4})(?:[.,](\d{1,2}))?\s*%?\s*$/.exec(String(t));
        return m ? Number(m[1] + '.' + (m[2] || '0')) : NaN;
    };
    const prop = (t, bo, d) => {
        const x = nombre(t);
        return Number.isNaN(x) ? { ok: false, tipus: 'buit' } : { ok: Math.abs(x - bo) <= d + 1e-9, tipus: 'mal', valor: x };
    };
    const S = segon(),
        G = grups(CASOS[0]);
    /** Cada pregunta numèrica: la resposta i quant se'n pot allunyar. */
    const RESPOSTES = {
        malalts: [G.malalts, 0],
        vp: [G.vp, 0],
        fp: [FALSOS * G.sans, 1],
        positius: [G.vp + G.fp, 1],
        percentatge: [valor(CASOS[0]), 0.5],
        segonMalalts: [S.malalts, 0.15],
        segonSans: [S.sans, 0.1],
        segonPercentatge: [(100 * S.malalts) / (S.malalts + S.sans), 0.7],
    };
    const comprova = (quina, t) => prop(t, ...RESPOSTES[quina]);
    function comprovaPrediccio(t) {
        const x = nombre(t);
        return x >= 0 && x <= 100 ? { ok: true, valor: x } : { ok: false };
    }

    // ── Estat desat ─────────────────────────────────────────────────────────
    const nou = () => ({ versio: 1, pas: 1, fets: [false, false, false, false, false], predit: null, compte: 0 });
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
        if (typeof o.predit === 'number' && o.predit >= 0 && o.predit <= 100) b.predit = o.predit;
        if ([0, 1, 2].includes(o.compte)) b.compte = o.compte;
        return passos(o, b, [b.predit !== null, true, true, true, true]);
    }
    return { MIL, CASOS, grups, valor, segon, nombre, RESPOSTES, comprova, comprovaPrediccio, nou, valida };
});
