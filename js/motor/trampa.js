/**
 * ============================================================================
 * PROJECTE: atzar (Step Quiz, vanilla JS)
 * FITXER: js/motor/trampa.js
 * ROL: L'experiment «Qui fa trampa?»: 50 tirades inventades i 50 de debò. El web
 *      acusa la que té la ratxa més llarga més curta.
 *   Una sèrie és un text de «C» (cara) i «X» (creu).
 *   ratxa(s)  { llarg, on }: la ratxa més llarga i on comença
 *   canvis(s)               quants cops canvia de costat
 *   acusa(a, b)             { quina: 0 | 1 | null, per: 'ratxa' | 'canvis' | 'igual' }
 *   probabilitat(r)         exacta: que la ratxa més llarga de 50 sigui de r o més
 * ARQUITECTURA: Pur, sense DOM. L'atzar entra de fora (js/motor/atzar.js).
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Trampa = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const N = 50,
        SERIES = 1000;
    const neta = s => typeof s === 'string' && /^[CX]{0,50}$/.test(s);
    function ratxa(s) {
        let llarg = 0,
            on = 0,
            ara = 0;
        for (let i = 0; i < s.length; i++) {
            ara = i && s[i] === s[i - 1] ? ara + 1 : 1;
            if (ara > llarg) {
                llarg = ara;
                on = i - ara + 1;
            }
        }
        return { llarg, on };
    }
    const canvis = s => [...s].filter((c, i) => i && c !== s[i - 1]).length;
    const cares = s => [...s].filter(c => c === 'C').length;
    const tira = (n, atzar) => Array.from({ length: n }, () => (atzar.real() < 0.5 ? 'C' : 'X')).join('');
    /** La gent evita les ratxes llargues i canvia massa sovint. Si no hi ha diferència, no acusa ningú. */
    function acusa(a, b) {
        const [p, q] = [ratxa(a).llarg, ratxa(b).llarg];
        if (p !== q) return { quina: p < q ? 0 : 1, per: 'ratxa' };
        const [r, s] = [canvis(a), canvis(b)];
        if (r !== s) return { quina: r > s ? 0 : 1, per: 'canvis' };
        return { quina: null, per: 'igual' };
    }
    /** De k sèries de debò: quantes tenen la ratxa més llarga de 0, 1, 2… */
    function moltes(k, atzar) {
        const v = Array(N + 1).fill(0);
        for (let i = 0; i < k; i++) v[ratxa(tira(N, atzar)).llarg]++;
        return v;
    }
    /** 2·c(n) de les 2^n sèries tenen totes les ratxes de m o menys; c(n) = c(n−1) + … + c(n−m). */
    function probabilitat(r) {
        const m = r - 1,
            c = [1];
        for (let n = 1; n <= N; n++) {
            c[n] = 0;
            for (let j = 1; j <= m && j <= n; j++) c[n] += c[n - j];
        }
        return 1 - (2 * c[N]) / 2 ** N;
    }

    const enter = t => (/^\s*\d{1,3}\s*%?\s*$/.test(String(t)) ? parseInt(t, 10) : NaN);
    function comprovaPrediccio(t) {
        const x = enter(t);
        return x >= 1 && x <= N ? { ok: true, valor: x } : { ok: false };
    }
    /** De cada 100, quantes en tenen una de 5 o més: es llegeix del gràfic, amb marge. */
    function comprovaCinc(t, v) {
        const x = enter(t),
            total = v.reduce((a, b) => a + b, 0),
            p = k => (100 * k) / total,
            bo = p(v.slice(5).reduce((a, b) => a + b, 0));
        if (Number.isNaN(x)) return { ok: false, tipus: 'buit' };
        if (Math.abs(x - bo) <= 6) return { ok: true, valor: Math.round(bo) };
        return { ok: false, tipus: Math.abs(x - p(v[5])) <= 2 ? 'una' : 'mal' };
    }

    // ── Estat desat ─────────────────────────────────────────────────────────
    const nou = () => ({ versio: 1, pas: 1, fets: [false, false, false, false, false], inventada: '', predit: null, real: '', ordre: 0, mil: null });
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
        if (neta(o.inventada)) b.inventada = o.inventada;
        if (neta(o.real)) b.real = o.real;
        if (Number.isInteger(o.predit) && o.predit >= 1 && o.predit <= N) b.predit = o.predit;
        if (o.ordre === 1) b.ordre = 1;
        if (Array.isArray(o.mil) && o.mil.length === N + 1 && o.mil.every(x => Number.isInteger(x) && x >= 0) && o.mil.reduce((a, x) => a + x, 0) === SERIES) b.mil = o.mil;
        return passos(o, b, [b.inventada.length === N, b.real.length === N && b.predit !== null, true, b.mil !== null, true]);
    }
    return { N, SERIES, ratxa, canvis, cares, tira, acusa, moltes, probabilitat, comprovaPrediccio, comprovaCinc, nou, valida };
});
