/**
 * ============================================================================
 * PROJECTE: atzar (Step Quiz, vanilla JS)
 * FITXER: tests/motor.test.js
 * ROL: La suma de dos daus: la teoria, el simulador (també amb la prova khi
 *      quadrat, perquè un dau trucat es notaria), el veredicte de cada pregunta i
 *      l'estat desat.
 * ÚS: node tests/motor.test.js
 * ============================================================================
 */
'use strict';
const { suite, ok, eq, finish } = require('./harness');
const D = require('../js/motor/daus.js');
const Atzar = require('../js/motor/atzar.js');

suite('Teoria');
eq('casos de cada suma', D.CASOS.join(), '1,2,3,4,5,6,5,4,3,2,1');
eq('36 en total', D.suma(D.CASOS), 36);
eq('percentatges: sumen 100', Math.round(D.suma(D.percentatges(D.CASOS)) * 1e9) / 1e9, 100);
eq('sense dades, zeros', D.suma(D.percentatges(D.zeros())), 0);

suite('Simulador');
{
    eq('la mateixa llavor, el mateix resultat', D.tira(500, Atzar.crea('a')).join(), D.tira(500, Atzar.crea('a')).join());
    eq('fa les tirades que li demanen', D.suma(D.tira(1234, Atzar.crea(3))), 1234);
    // khi quadrat amb 10 graus de llibertat: 29,59 només es passa 1 cop de cada 1.000
    const khi = v => v.reduce((s, x, i) => s + (x - (D.suma(v) * D.CASOS[i]) / 36) ** 2 / ((D.suma(v) * D.CASOS[i]) / 36), 0);
    const K = Array.from({ length: 200 }, (_, k) => khi(D.tira(3600, Atzar.crea(k + 1))));
    const alts = K.filter(x => x > 18.31).length; // 5 %
    ok('200 vegades 3.600 tirades: khi quadrat com toca', K.every(x => x < 35) && alts <= 22, `màxim ${Math.max(...K).toFixed(1)}, ${alts} per sobre del 5 %`);
    ok('la mitjana del khi quadrat és a prop de 10', Math.abs(K.reduce((a, b) => a + b) / 200 - 10) < 1);
    const cares = Array(6).fill(0),
        A = Atzar.crea(77);
    for (let i = 0; i < 60000; i++) D.tirada(A).forEach(x => cares[x - 1]++);
    ok('cada cara surt una de cada sis', cares.every(x => Math.abs(x / 20000 - 1) < 0.03), cares.join());
    // el que l'alumne ha de veure al pas 3: al final es mou menys que al principi
    let menys = 0;
    for (let k = 0; k < 100; k++) {
        const B = Atzar.crea(k + 500),
            p = D.tira(100, B),
            t = D.mes(p, D.tira(9900, B));
        if (D.desviacio(t) < D.desviacio(p)) menys++;
    }
    ok('amb 10.000 tirades s’acosta més a la teoria que amb 100', menys >= 99, `${menys} de 100`);
}

suite('Preguntes');
{
    const de = s => [1, 2, 3, 4, 5, 6].flatMap(a => [1, 2, 3, 4, 5, 6].filter(b => a + b === s).map(b => `${a},${b}`));
    ok('totes les del 7', D.caselles(7, de(7)).ok && D.caselles(7, de(7)).quants === 6);
    eq('en falten', JSON.stringify(D.caselles(7, de(7).slice(1))), '{"ok":false,"tipus":"falten","quants":5}');
    eq('en sobra una', D.caselles(7, [...de(7), '1,1']).casella, '1,1');
    ok('el recompte bo', D.recompteCasos(D.CASOS).ok);
    eq('el recompte dolent: diu quina', D.recompteCasos([1, 2, 3, 4, 5, 5, 5, 4, 3, 2, 1]).suma, 7);
    eq('un de buit', D.recompteCasos([1, NaN, 3, 4, 5, 6, 5, 4, 3, 2, 1]).suma, 3);
}

suite('Estat');
{
    const E = D.nou();
    eq('es comença pel pas 1', D.valida(null).pas, 1);
    E.prediccio = [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1];
    E.classe = [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 1];
    E.web = D.tira(D.TOTAL - 26, Atzar.crea(1));
    E.fets = [true, true, true, false, false];
    E.pas = 4;
    eq('es desa i es llegeix igual', JSON.stringify(D.valida(JSON.parse(JSON.stringify(E)))), JSON.stringify(E));
    const poc = Object.assign({}, E, { classe: D.zeros() });
    eq('sense tirades de debò no es pot ser al pas 4', D.valida(poc).pas, 2);
    eq('dades estranyes', JSON.stringify(D.valida({ versio: 1, prediccio: 'x', classe: [1, -2], web: null, fets: [1, 1], pas: 9 })), JSON.stringify(D.nou()));
}
finish("LABORATORI D'ATZAR");
