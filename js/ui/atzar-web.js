/**
 * ============================================================================
 * PROJECTE: atzar (Step Quiz, vanilla JS)
 * FITXER: js/ui/atzar-web.js
 * ROL: L'atzar de tots els experiments, amb una llavor nova cada vegada que s'obre el web.
 * ARQUITECTURA: Global «atzar»: el mateix objecte que torna Atzar.crea(llavor).
 * DEPENDÈNCIES: js/motor/atzar.js
 * ============================================================================
 */
(function () {
    'use strict';
    const c = window.crypto;
    window.atzar = window.Atzar.crea(c && c.getRandomValues ? c.getRandomValues(new Uint32Array(1))[0] : Date.now() >>> 0);
})();
