/**
 * ============================================================================
 * PROJECTE: atzar (Step Quiz, vanilla JS)
 * FITXER: js/motor/daus.js
 * ROL: L'experiment de la suma de dos daus: les 11 sumes (de 2 a 12), tirar-los
 *      moltes vegades, les freqüències, la taula de 36 casos i el veredicte de
 *      cada pregunta.
 * ARQUITECTURA: Pur, sense DOM. Els recomptes són arrays d'11 enters: la posició i
 *      és la suma i + 2. L'atzar ve de fora (js/motor/atzar.js, amb llavor).
 *   Estat: { versio: 1, pas, prediccio: [11], classe: [11], web: [11], fets: [5] }
 *      classe  el que han sortit amb els daus de veritat (o tirats un per un aquí)
 *      web     el que hi ha afegit el web, fins a TOTAL tirades entre tots dos
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Daus = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const SUMES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const TOTAL = 10000;
    const MINIM = 20; // tirades de debò abans de continuar
    const PASSOS = 5;
    const zeros = () => SUMES.map(() => 0);
    const suma = v => v.reduce((a, b) => a + b, 0);
    const mes = (u, v) => u.map((x, i) => x + v[i]);

    /** Els casos de cada suma, comptats a la taula: 1 2 3 4 5 6 5 4 3 2 1 */
    const CASOS = zeros();
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) CASOS[a + b - 2]++;

    const dau = atzar => atzar.enter(1, 6);
    const tirada = atzar => [dau(atzar), dau(atzar)];
    /** n tirades de cop: només el recompte. */
    function tira(n, atzar) {
        const r = zeros();
        for (let k = 0; k < n; k++) r[dau(atzar) + dau(atzar) - 2]++;
        return r;
    }
    /** Percentatges d'un recompte (o d'una predicció): sumen 100. Sense dades, tot zeros. */
    function percentatges(v) {
        const t = suma(v);
        return t ? v.map(x => (100 * x) / t) : zeros();
    }
    /** Quant s'allunya un recompte del que li tocaria: la barra que més, en punts. */
    const desviacio = v => {
        const p = percentatges(v),
            t = percentatges(CASOS);
        return Math.max(...p.map((x, i) => Math.abs(x - t[i])));
    };

    const nou = () => ({ versio: 1, pas: 1, prediccio: zeros(), classe: zeros(), web: zeros(), fets: Array(PASSOS).fill(false) });
    function valida(o) {
        const E = nou();
        if (!o || o.versio !== 1) return E;
        const recompte = (v, max) => (Array.isArray(v) && v.length === 11 && v.every(x => Number.isInteger(x) && x >= 0 && x <= max) ? v.slice() : zeros());
        E.prediccio = recompte(o.prediccio, 10);
        E.classe = recompte(o.classe, 9999);
        E.web = recompte(o.web, TOTAL);
        if (suma(E.classe) + suma(E.web) > TOTAL) E.web = zeros();
        if (Array.isArray(o.fets)) E.fets = E.fets.map((_, i) => o.fets[i] === true);
        // un pas només compta si el d'abans hi és i les seves dades també
        if (!suma(E.prediccio)) E.fets[0] = false;
        if (suma(E.classe) < MINIM) E.fets[1] = false;
        if (suma(E.classe) + suma(E.web) < TOTAL) E.fets[2] = false;
        for (let i = 1; i < PASSOS; i++) if (!E.fets[i - 1]) E.fets[i] = false;
        const p = E.fets.indexOf(false) + 1 || PASSOS;
        E.pas = Number.isInteger(o.pas) && o.pas >= 1 && o.pas <= p ? o.pas : p;
        return E;
    }

    /** Caselles tocades de la taula ('a,b'): són totes les que sumen s? */
    function caselles(s, tria) {
        const mal = tria.find(c => c.split(',').reduce((x, y) => Number(x) + Number(y)) !== s);
        if (mal) return { ok: false, tipus: 'sobra', casella: mal };
        if (tria.length < CASOS[s - 2]) return { ok: false, tipus: 'falten', quants: tria.length };
        return { ok: true, quants: tria.length };
    }
    /** Els casos de cada suma, escrits per l'alumne: la primera suma que no quadra, o ok. */
    function recompteCasos(v) {
        const i = v.findIndex((x, k) => x !== CASOS[k]);
        return i < 0 ? { ok: true } : { ok: false, suma: SUMES[i] };
    }

    return { SUMES, TOTAL, MINIM, PASSOS, CASOS, zeros, suma, mes, tirada, tira, percentatges, desviacio, nou, valida, caselles, recompteCasos };
});
