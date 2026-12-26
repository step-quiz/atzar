#!/usr/bin/env python3
"""
PROJECTE: atzar (Step Quiz, vanilla JS)
FITXER: tests/navegador/prova.py
ROL: Fa els cinc experiments de cap a cap en un navegador de debò, amb la CSP de
     _headers, equivocant-se a cada pas.
     No és a tests/run-all.js: necessita Playwright i Chrome.

ÚS (des de l'arrel del repositori):
    python3 tests/navegador/prova.py [carpeta per a les captures]
"""
import functools
import http.server
import pathlib
import sys
import threading

from playwright.sync_api import sync_playwright

ARREL = pathlib.Path(__file__).resolve().parent.parent.parent
CSP = next(l.split(':', 1)[1].strip() for l in (ARREL / '_headers').read_text().split('\n') if 'Content-Security-Policy' in l)
FOTOS = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None


class Servidor(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Content-Security-Policy', CSP)
        super().end_headers()

    def log_message(self, *a):
        pass


def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Servidor, directory=str(ARREL)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{srv.server_port}/index.html'
    errors = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 360, 'height': 740}, has_touch=True)
        ctx.add_init_script("window['clau' + 'de'] = Object.freeze({ visor: true })")
        g = ctx.new_page()
        g.set_default_timeout(5000)
        g.on('pageerror', lambda e: errors.append(f'excepció: {e}'))
        g.on('console', lambda m: errors.append(f'consola: {m.text}') if m.type == 'error' and 'favicon' not in m.text else None)

        def foto(nom):
            ample = g.evaluate('document.documentElement.scrollWidth')
            if ample > 360:
                errors.append(f'{nom}: cal desplaçar-se de costat ({ample} px)')
            if FOTOS:
                FOTOS.mkdir(parents=True, exist_ok=True)
                g.screenshot(path=str(FOTOS / f'{nom}.png'), full_page=True)

        def clica(text):
            g.get_by_role('button', name=text, exact=True).last.click()

        def espera(text, nom):
            if text not in g.inner_text('#cos').replace('\u00a0', ' '):
                errors.append(f'{nom}: no surt «{text}»; es veu: {g.inner_text("#cos")[:300]!r}')

        g.goto(url)
        foto('portada')
        g.locator('.targa').first.click()
        # ── La suma de dos daus ──
        clica('És la meva predicció')
        espera('Passa el dit', 'pas 1 buit')
        r = g.locator('.dibuixa').bounding_box()
        alts = [.3, .3, .4, .5, .5, .6, .6, .7, .7, .6, .4]
        g.mouse.move(r['x'] + r['width'] / 22, r['y'] + r['height'] * (.86 - .78 * alts[0]))
        g.mouse.down()
        for i, a in enumerate(alts):
            g.mouse.move(r['x'] + r['width'] * (i + .5) / 11, r['y'] + r['height'] * (.86 - .78 * a), steps=4)
        g.mouse.up()
        g.locator('.columna').nth(3).focus()
        g.keyboard.press('ArrowUp')
        foto('pas1')
        clica('És la meva predicció')
        # 2
        clica('Continua')
        espera('En falten 20', 'pas 2 buit')
        for s in (7, 6, 8, 7, 5):
            clica(f'Ha sortit {s}')
        clica('Treu l’última')
        g.locator('.suma .camp').nth(8).fill('6')
        for _ in range(12):
            clica('No tinc daus: tira’ls tu')
        foto('pas2')
        clica('Continua')
        # 3
        espera('22 tirades', 'pas 3')
        clica('+ 100')
        foto('pas3-100')
        clica('+ 1.000')
        clica('fins a 10.000')
        espera('10.000 tirades', 'pas 3')
        g.locator('.opcio').nth(0).click()
        g.locator('.opcio').nth(1).click()
        foto('pas3')
        clica('Continua')
        # 4
        def toca(s):
            for a in range(1, 7):
                if 1 <= s - a <= 6:
                    g.locator(f'[data-c="{a},{s - a}"]').click()
        g.locator('[data-c="1,1"]').click()
        clica('Comprova')
        espera('suma 2, no 7', 'pas 4 sobra')
        g.locator('[data-c="1,1"]').click()
        clica('Comprova')
        toca(7)
        foto('pas4')
        clica('Comprova')
        espera('6 de les 36', 'pas 4')
        clica('Continua')
        toca(4)
        clica('Comprova')
        clica('Continua')
        clica('Comprova')
        espera('Torna a comptar', 'pas 4 recompte')
        for i, c in enumerate([1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]):
            g.locator('.sumes .camp').nth(i).fill(str(c))
        foto('pas4-tots')
        clica('Comprova')
        espera('fan 36', 'pas 4 recompte')
        clica('Continua')
        # 5
        g.locator('.opcio').nth(0).click()
        clica('Tira’ls 36 vegades')
        g.locator('.opcio').nth(1).click()
        foto('pas5')
        espera('Exacte', 'pas 5')
        clica('Torna als experiments')
        espera('Fet ✓', 'portada')
        g.reload()
        espera('Fet ✓', 'desat')

        def camp(valor, boto='Comprova'):
            g.locator('.camp').last.fill(str(valor))
            clica(boto)

        def opcio(k):
            g.locator('.opcio').nth(k).click()

        def ratxa(s):
            m = r = 0
            for i, c in enumerate(s):
                r = r + 1 if i and c == s[i - 1] else 1
                m = max(m, r)
            return m

        # ── Qui fa trampa? ──
        g.locator('.targa').nth(1).click()
        inventada = 'CXXCXCCXCXCXXCCXCXXCXCXCCXCXXCXCCXCXXCXCXCCXCXXCXC'
        assert len(inventada) == 50
        for i, c in enumerate(inventada):
            g.locator('.moneda .boto').nth(0 if c == 'C' else 1).click()
            if i == 20:
                clica('Esborra l’última')
                espera('En falten 30', 'trampa 1')
                g.locator('.moneda .boto').nth(0 if c == 'C' else 1).click()
                foto('trampa1')
        espera('Ja en tens 50', 'trampa 1')
        clica('Continua')
        camp('', 'És la meva predicció')
        espera('de l’1 al 50', 'trampa 2 buit')
        foto('trampa2-predic')
        camp('4', 'És la meva predicció')
        g.locator('.moneda .boto').nth(0).click()
        for _ in range(5):
            clica('No tinc cap moneda: tira-la tu 10 vegades')
        foto('trampa2')
        clica('Continua')
        S = [''.join(x) for x in g.evaluate("[...document.querySelectorAll('.serie')].map(s => [...s.children].map(c => c.textContent))")]
        if inventada not in S:
            errors.append(f'trampa 3: no hi ha la sèrie inventada {S}')
        camp(ratxa(S[0]) + 1)
        espera('No n’hi ha cap de tan llarga', 'trampa 3 llarga')
        foto('trampa3-mal')
        camp(ratxa(S[0]) - 1)
        espera('N’hi ha una de més llarga', 'trampa 3 curta')
        camp(ratxa(S[0]))
        camp(ratxa(S[1]))
        espera('Jo diria que la inventada és', 'trampa 3')
        if g.locator('.serie .ratxa').count() != ratxa(S[0]) + ratxa(S[1]):
            errors.append('trampa 3: no es ressalten bé les ratxes')
        foto('trampa3')
        clica('Continua')
        clica('Que tirin')
        v = [int(x) for x in g.evaluate("[...document.querySelectorAll('.valor')].map(t => t.textContent)")]
        camp(v[2])
        espera('ni més ni menys', 'trampa 4 una')
        foto('trampa4-mal')
        camp(sum(v[2:]))
        espera('ben normal', 'trampa 4')
        foto('trampa4')
        clica('Continua')
        opcio(0)
        espera('Com pot saber', 'trampa 5')
        opcio(2)
        foto('trampa5')
        clica('Torna als experiments')

        # ── Els daus en cercle ──
        g.locator('.targa').nth(2).click()
        foto('cercle1-buit')
        g.locator('.un-dau').nth(0).click()
        espera('Jo agafo el C', 'cercle 1')
        clica('Tira els dos daus')
        clica('Tira’ls 10 vegades')
        espera('Juga 9 partides més', 'cercle 1')
        g.locator('.un-dau').nth(1).click()
        espera('Jo agafo l’A', 'cercle 1')
        clica('Tira’ls 10 vegades')
        foto('cercle1')
        clica('Continua')
        foto('cercle2-predic')
        opcio(0)
        clica('Fes les partides')
        opcio(0)
        espera('Mira el duel', 'cercle 2')
        opcio(3)
        foto('cercle2')
        clica('Continua')
        D = {'A': [2, 4, 9], 'B': [1, 6, 8], 'C': [3, 5, 7]}
        for k, (x, y) in enumerate(['AB', 'BC', 'CA']):
            clica('Comprova')
            espera('Encara no n’has tocat cap', 'cercle 3')
            if k == 0:
                g.locator('[data-c="2,6"]').click()
                clica('Comprova')
                espera('2 contra 6: aquí guanya el B', 'cercle 3')
                g.locator('[data-c="2,6"]').click()
            for m in D[x]:
                for n in D[y]:
                    if m > n:
                        g.locator(f'[data-c="{m},{n}"]').click()
            clica('Comprova')
            espera('5 de', 'cercle 3')
            foto(f'cercle3-{k}')
            clica('Continua')
        opcio(0)
        opcio(1)
        clica('Continua')
        for k in range(3):
            g.locator('.un-dau').nth(k).click()
        seu = g.inner_text('#cos').split('agafa ')[1].split('. Quin')[0][-1]
        g.locator('.un-dau').nth('ABC'.index({'A': 'C', 'B': 'A', 'C': 'B'}[seu])).click()
        espera('Molt bé', 'cercle 4')
        foto('cercle4')
        clica('Torna als experiments')

        # ── La ruleta ──
        g.locator('.targa').nth(3).click()
        camp('5000', 'És la meva predicció')
        espera('entre 0 € i 1.200 €', 'ruleta 1')
        foto('ruleta1')
        camp('200', 'És la meva predicció')
        for _ in range(20):
            clica('Aposta 1 €')
        foto('ruleta2')
        clica('Continua')
        clica('Que juguin')
        opcio(0)
        espera('Mira els punts de la dreta', 'ruleta 3')
        opcio(1)
        espera('Sí: de trenta', 'ruleta 3')
        foto('ruleta3')
        clica('Continua')
        camp('17')
        espera('Compta els vermells', 'ruleta 4')
        camp('18')
        camp('18')
        espera('I si surt el zero', 'ruleta 4')
        foto('ruleta4-mal')
        camp('19')
        foto('ruleta4')
        clica('Continua')
        camp('37')
        espera('Quantes vegades hi ha 37', 'ruleta 5')
        camp('27')
        opcio(0)
        opcio(2)
        foto('ruleta5')
        clica('Torna als experiments')

        # ── El test mèdic ──
        g.locator('.targa').nth(4).click()
        foto('test1')
        camp('90', 'És la meva predicció')
        foto('test2-buit')
        camp('100')
        espera('Quantes de cada 1.000', 'test 2')
        camp('10')
        camp('10')
        camp('9')
        camp('9')
        espera('I de 990', 'test 2')
        foto('test2-mig')
        camp('89')
        espera('Ja els tens tots', 'test 2')
        n = {c: g.locator('.pers.' + c).count() for c in ('vp', 'fn', 'fp', 'vn')}
        if n != {'vp': 9, 'fn': 1, 'fp': 89, 'vn': 901}:
            errors.append(f'test 2: punts {n}')
        foto('test2')
        clica('Continua')
        camp('89')
        camp('98')
        camp('90')
        espera('Quants malalts hi ha', 'test 3')
        foto('test3-mal')
        camp('9,2')
        espera('Tu havies dit 90', 'test 3')
        foto('test3')
        clica('Continua')
        clica('100 malalts')
        foto('test4-100')
        clica('500 malalts')
        opcio(0)
        opcio(1)
        foto('test4')
        clica('Continua')
        camp('9')
        espera('En quants malalts de cada 10', 'test 5')
        foto('test5-mal')
        camp('8')
        camp('8,01')
        camp('80')
        camp('50')
        espera('Per això', 'test 5')
        foto('test5')
        clica('Torna als experiments')
        foto('portada-feta')
        if g.locator('.targa small', has_text='Fet').count() != 5:
            errors.append('portada: no surten els cinc fets')
        # cada pas ja fet es pot tornar a mirar
        for k, passos in enumerate([5, 5, 4, 5, 5]):
            g.locator('.targa').nth(k).click()
            for j in range(passos):
                g.locator('.passos button').nth(j).click()
                foto(f'torna-{k + 1}-{j + 1}')
            g.locator('#torna').click()
        # un altre alumne: tornar a començar, que abans pregunta
        g.locator('.targa').nth(1).click()
        clica('Torna a començar')
        foto('reinicia')
        clica('No, deixa-ho')
        espera('Tires una moneda', 'no reinicia')
        clica('Torna a començar')
        clica('Esborra-ho')
        espera('En falten 50', 'reinicia')
        if g.get_by_role('button', name='Torna a començar').count():
            errors.append('reinicia: encara no hi ha res per esborrar')
        b.close()
    srv.shutdown()
    print('cinc experiments de cap a cap;', 'cap error' if not errors else f'{len(errors)} errors')
    for e in errors[:20]:
        print('  ✗', e)
    sys.exit(1 if errors else 0)


if __name__ == '__main__':
    main()
