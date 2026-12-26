/**
 * ============================================================================
 * PROJECTE: atzar (Step Quiz, vanilla JS)
 * FITXER: tests/altres.test.js
 * ROL: La moneda («Qui fa trampa?»), els daus en cercle, la ruleta i el test mèdic: la
 *      teoria comptada a part, el simulador (amb prova estadística), els veredictes i
 *      l'estat desat. La suma de dos daus és a tests/motor.test.js.
 * ÚS: node tests/altres.test.js
 * ============================================================================
 */
'use strict';
const { suite, ok, eq, finish } = require('./harness');
const A = require('../js/motor/atzar.js');
const Tr = require('../js/motor/trampa.js');
const In = require('../js/motor/intransitius.js');
const Ru = require('../js/motor/ruleta.js');
const Te = require('../js/motor/test.js');
const suma = v => v.reduce((a, b) => a + b, 0);
/** x encerts de n amb probabilitat p: a menys de quatre desviacions? */
const prop = (x, n, p) => Math.abs(x - n * p) < 4 * Math.sqrt(n * p * (1 - p));
const igual = (M, o) => JSON.stringify(M.valida(JSON.parse(JSON.stringify(o)))) === JSON.stringify(o);
const brossa = [null, {}, { versio: 2 }, { versio: 1, fets: 'x', pas: 77 }, { versio: 1, fets: [true, true, true, true, true], pas: 5 }, { versio: 1, inventada: 7, real: [], mil: [1], vint: 'a', predit: 'b', marcador: [-1, 2], tria: 'constructor', compte: 9 }];

suite('Qui fa trampa? · ratxes');
{
    const L = s => Tr.ratxa(s).llarg;
    eq('CCXXXC', JSON.stringify(Tr.ratxa('CCXXXC')), '{"llarg":3,"on":2}');
    ok('buida, una i totes iguals', L('') === 0 && L('C') === 1 && L('C'.repeat(50)) === 50);
    eq('si n’hi ha dues d’iguals, la primera', Tr.ratxa('XCCXXC').on, 1);
    eq('canvis de CCXXXC', Tr.canvis('CCXXXC'), 2);
    // comptant-les totes: amb 12 tirades, el recompte directe i la fórmula han de coincidir
    const c = (n, m) => {
        const v = [1];
        for (let i = 1; i <= n; i++) v[i] = suma(Array.from({ length: Math.min(m, i) }, (_, j) => v[i - 1 - j]));
        return 2 * v[n];
    };
    let q = 0;
    for (let x = 0; x < 4096; x++) if (L(x.toString(2).padStart(12, '0').replace(/0/g, 'C').replace(/1/g, 'X')) <= 3) q++;
    eq('12 tirades sense cap ratxa de 4', q, c(12, 3));
    eq('una de 5 o més en 50', (100 * Tr.probabilitat(5)).toFixed(1), '82.1');
    eq('una de 6 o més', (100 * Tr.probabilitat(6)).toFixed(1), '54.4');
    eq('sempre n’hi ha una d’1', Tr.probabilitat(1), 1);
    const v = Tr.moltes(20000, A.crea(8));
    eq('el simulador en fa les que toca', suma(v), 20000);
    ok('i surten com diu la teoria', [5, 6, 7, 8, 9].every(r => prop(suma(v.slice(r)), 20000, Tr.probabilitat(r))));
    ok('la moneda no està trucada', prop(Tr.cares(Tr.tira(40000, A.crea(3))), 40000, 0.5));
}

suite('Qui fa trampa? · l’acusació i les preguntes');
{
    const a = 'CX'.repeat(25),
        b = 'CCCCCX'.repeat(8) + 'CC';
    eq('acusa la de ratxes curtes', JSON.stringify(Tr.acusa(a, b)), '{"quina":0,"per":"ratxa"}');
    eq('i a l’inrevés', Tr.acusa(b, a).quina, 1);
    eq('si empaten, la que canvia més', JSON.stringify(Tr.acusa('CCXXCCXX', 'CCXCXCXC')), '{"quina":1,"per":"canvis"}');
    eq('si són iguals, ningú', Tr.acusa(a, a).quina, null);
    // qui inventa canvia de costat 6 vegades de cada 10: s'ha d'encertar molt més que tirant una moneda
    const At = A.crea(21),
        inventa = () => {
            let s = 'C';
            while (s.length < 50) s += (At.real() < 0.62) === (s[s.length - 1] === 'C') ? 'X' : 'C';
            return s;
        };
    const be = suma(Array.from({ length: 2000 }, () => (Tr.acusa(inventa(), Tr.tira(50, At)).quina === 0 ? 1 : 0)));
    ok(`encerta la inventada (${(be / 20).toFixed(0)} de cada 100)`, be > 1450);
    ok('prediccions', Tr.comprovaPrediccio(' 6 ').valor === 6 && ['0', '51', '', 'sis', '3,5', '-2'].every(t => !Tr.comprovaPrediccio(t).ok));
    const v = Tr.moltes(1000, A.crea(5)),
        p5 = Math.round(suma(v.slice(5)) / 10);
    ok('de cada 100, quantes: la bona, amb marge', Tr.comprovaCinc(String(p5), v).ok && Tr.comprovaCinc(`${p5 + 4} %`, v).ok);
    eq('només la barra del 5', Tr.comprovaCinc(String(Math.round(v[5] / 10)), v).tipus, 'una');
    ok('mal i buit', Tr.comprovaCinc('50', v).tipus === 'mal' && Tr.comprovaCinc('', v).tipus === 'buit');
}

suite('Els daus en cercle');
{
    ok('A guanya a B, B a C i C a A: 5 de 9', In.DUELS.every(([a, b]) => In.guanya(a, b) === 5 && In.guanya(b, a) === 4));
    ok('nou nombres diferents: mai no empaten', new Set(Object.values(In.DAUS).flat()).size === 9);
    ok('els tres sumen 15: cap no és més alt', Object.values(In.DAUS).every(v => suma(v) === 15));
    ok('el web agafa sempre el que guanya', Object.keys(In.DAUS).every(d => In.guanya(In.QUI_GUANYA[d], d) === 5));
    const At = A.crea(12);
    ok('el simulador: 5 de cada 9', In.DUELS.every(([a, b]) => prop(In.moltes(9000, a, b, At), 9000, 5 / 9)));
    // amb 1.000 partides l'alumne ha de veure el cercle: passa gairebé sempre?
    let clars = 0;
    for (let k = 0; k < 500; k++) if (In.DUELS.every(([a, b]) => In.moltes(1000, a, b, At) > 500)) clars++;
    ok(`amb 1.000 partides es veu el cercle (${clars} de 500)`, clars >= 496);
    const totes = ([a, b]) => In.DAUS[a].flatMap(x => In.DAUS[b].filter(y => x > y).map(y => `${x},${y}`));
    ok('les caselles bones', In.DUELS.every(d => In.caselles(...d, totes(d)).ok));
    eq('en falta una', JSON.stringify(In.caselles('A', 'B', totes(['A', 'B']).slice(1))), '{"ok":false,"tipus":"falten","quants":4}');
    eq('en sobra una', JSON.stringify(In.caselles('A', 'B', ['2,1', '2,6']).casella), '[2,6]');
}

suite('La ruleta');
{
    eq('18 vermells', Ru.VERMELLS.length, 18);
    const de = c => Array.from({ length: 37 }, (_, n) => n).filter(n => Ru.color(n) === c).length;
    ok('18 vermells, 18 negres i el zero', de('vermell') === 18 && de('negre') === 18 && de('zero') === 1);
    // els vermells de debò: fins al 10 i del 19 al 28, senars; els altres, parells
    ok('són els vermells d’una ruleta de debò', Ru.VERMELLS.every(n => (n <= 10 || (n >= 19 && n <= 28) ? n % 2 === 1 : n % 2 === 0)));
    const At = A.crea(4),
        v = Array(37).fill(0);
    for (let i = 0; i < 74000; i++) v[Ru.tira(At)]++;
    const khi = suma(v.map(x => (x - 2000) ** 2 / 2000));
    ok(`cada número surt igual (khi quadrat ${khi.toFixed(1)}, 36 graus)`, khi < 68);
    const F = Array.from({ length: 4000 }, () => Ru.final(1000, At));
    ok('es perd 1/37 de mitjana', Math.abs(Ru.INICI - Ru.mitjana(F) - 1000 / 37) < 2, Ru.mitjana(F).toFixed(1));
    ok('ningú no arriba a zero', Math.min(...F) > 0, String(Math.min(...F)));
    const C = Array.from({ length: 400 }, () => Ru.colla(At));
    ok('en cada colla algú guanya i la majoria perd', C.every(c => c.length === 30 && Ru.guanyen(c) >= 1 && Ru.guanyen(c) < 12));
    eq('diners de 7, 8, 0, 9', Ru.diners([7, 8, 0, 9]), 200);
    ok('nombres', Ru.nombre('1.150 €') === 1150 && Ru.nombre('27,03') === 27.03 && Number.isNaN(Ru.nombre('res')) && Ru.nombre('27.5') === 27.5);
    ok('prediccions', Ru.comprovaPrediccio('0').ok && Ru.comprovaPrediccio('1.200').ok && !Ru.comprovaPrediccio('1.201').ok && !Ru.comprovaPrediccio('').ok);
    ok('1.000 : 37', ['27', '27,03', '28', '26'].every(t => Ru.comprovaMil(t).ok) && ['37', '1', '270', ''].every(t => !Ru.comprovaMil(t).ok));
}

suite('El test mèdic');
{
    ok('els quatre grups fan 1.000', Te.CASOS.every(n => { const g = Te.grups(n); return g.vp + g.fn + g.fp + g.vn === 1000 && g.vp + g.fn === n; }));
    eq('amb 10 malalts', JSON.stringify(Te.grups(10)), '{"malalts":10,"sans":990,"vp":9,"fn":1,"fp":89,"vn":901}');
    eq('9, 53 i 91 %', Te.CASOS.map(n => Math.round(Te.valor(n))).join(), '9,53,91');
    // la fórmula de Bayes, a part
    ok('com diu la fórmula de Bayes', Te.CASOS.every(n => Math.abs(Te.valor(n) / 100 - (0.9 * n) / (0.9 * n + 0.09 * (1000 - n))) < 0.002));
    eq('dos positius: 8 i 8', JSON.stringify(Te.segon()), '{"malalts":8,"sans":8}');
    ok('i la fórmula en diu un 50 %', Math.abs((0.01 * 0.81) / (0.01 * 0.81 + 0.99 * 0.0081) - 0.5) < 0.003);
    const be = { malalts: ['10'], vp: ['9'], fp: ['89', '89,1', '90'], positius: ['98', '99'], percentatge: ['9', '9,18', '9.2 %'], segonMalalts: ['8', '8,1'], segonSans: ['8', '8,01'], segonPercentatge: ['50', '50,3 %'] };
    Object.entries(be).forEach(([k, L]) => ok(`${k}: ${L.join(' · ')}`, L.every(t => Te.comprova(k, t).ok)));
    const mal = { malalts: ['100', '1'], vp: ['90', '1', '10'], fp: ['9', '99', '900'], positius: ['89', '9', '1000'], percentatge: ['90', '10', '98'], segonMalalts: ['9', '7'], segonSans: ['89', '9'], segonPercentatge: ['8', '80', '90'] };
    Object.entries(mal).forEach(([k, L]) => ok(`${k} no: ${L.join(' · ')}`, L.every(t => !Te.comprova(k, t).ok)));
    ok('buit', Te.comprova('fp', ' ').tipus === 'buit');
    ok('prediccions', Te.comprovaPrediccio('90 %').ok && Te.comprovaPrediccio('0').ok && !Te.comprovaPrediccio('101').ok);
}

suite('Estats desats');
{
    const At = A.crea(2),
        T5 = [true, true, true, true, true];
    ok('trampa: es desa i es llegeix igual', igual(Tr, { versio: 1, pas: 5, fets: T5, inventada: Tr.tira(50, At), predit: 4, real: Tr.tira(50, At), ordre: 1, mil: Tr.moltes(1000, At) }));
    ok('daus en cercle', igual(In, { versio: 1, pas: 4, fets: T5.slice(1), tria: 'B', marcador: [9, 11], predit: 3, mil: [550, 560, 540] }));
    ok('ruleta', igual(Ru, { versio: 1, pas: 5, fets: T5, predit: 200, vint: Array.from({ length: 20 }, () => Ru.tira(At)), mil: Ru.colla(At) }));
    ok('test', igual(Te, { versio: 1, pas: 5, fets: T5, predit: 90, compte: 2 }));
    [['trampa', Tr], ['daus en cercle', In], ['ruleta', Ru], ['test', Te]].forEach(([n, M]) =>
        ok(`${n}: amb dades estranyes es torna a començar`, brossa.every(o => { const e = M.valida(o); return e.pas === 1 && !e.fets.some(Boolean) && e.versio === 1; })));
    const mig = Tr.valida({ versio: 1, pas: 4, fets: T5, inventada: Tr.tira(50, At), predit: 4, real: 'CX' });
    ok('sense les tirades de debò no es passa del pas 2', mig.pas === 2 && mig.fets.join() === 'true,false,false,false,false');
    eq('la ruleta, amb 19 apostes, tampoc', Ru.valida({ versio: 1, pas: 3, fets: T5, predit: 0, vint: Array(19).fill(3) }).pas, 2);
}
finish('ELS ALTRES EXPERIMENTS');
