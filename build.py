#!/usr/bin/env python3
"""Une src/ en un único HTML por clase y aspecto, que funciona sin conexión: python3 build.py"""
import base64, json, pathlib
R = pathlib.Path(__file__).parent; S = R / 'src'
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
lee = lambda n: (S / n).read_text(encoding='utf-8')
fotos = json.loads(lee('fotos.json')); img = {}; jpg = lambda p: 'data:image/jpeg;base64,' + b64(p)
for p in sorted((S / 'fotos').glob('*.jpg')):
    k = p.stem; img[k] = {'s': 'data:image/jpeg;base64,' + b64(p), **fotos.get(k, {})}
    d = S / 'prof' / p.name
    if d.exists(): img[k]['p'] = 'data:image/jpeg;base64,' + b64(d)
css = lee('estilos.css').replace('archivo.woff2', 'data:font/woff2;base64,' + b64(S / 'archivo.woff2'))
# dos aspectos con el mismo guion: sala de cine y laboratorio en blanco
# la versión clara cambia las fotos de ambiente por las de src/fotos-claro
CENTRO = {'pasillo': {'cl': .5}, 'mesilla': {'cl': .56, 'zm': 1.05}, 'tira': {'cl': .67, 'zm': 1.3}, 'sala': {'cl': .62, 'zm': 1.4}}
claras = {p.stem: {'s': jpg(p), 'p': jpg(S / 'prof-claro' / p.name), **CENTRO.get(p.stem, {'cl': 1})} for p in sorted((S / 'fotos-claro').glob('*.jpg'))}
# dos clases con el mismo motor: archivo, guion, título y prefijo con el que el navegador guarda votos y reloj
CLASES = (('el-ultimo-antibiotico', 'escenas.js', 'El último antibiótico', 'ua'), ('tratar-o-no-tratar', 'escenas-b.js', '¿Tratar o no tratar?', 'ub'))
for nombre, guion, titulo, pre in CLASES:
    esc = lee(guion); usa = lambda k: f"'{k}'" in esc or f"MI('{k[2:]}'" in esc or f"set: '{k[2:]}'" in esc or k in ('escudo', 'pasillo')
    fot = {k: v for k, v in img.items() if usa(k)}; cla = {k: v for k, v in claras.items() if k in fot}
    esc = esc.replace('%ECO%', jpg(S / 'eco.jpg')).replace('%CLIP%', 'data:video/webm;base64,' + b64(S / 'refugio.webm'))
    h = lee('pagina.html').replace('<title>El último antibiótico', '<title>' + titulo)
    for m, v in {'/*ESTILOS*/': css, '/*IMAGENES*/': json.dumps(fot), '/*MOTOR*/': lee('motor.js'), '/*ESCENAS*/': lee('anim.js') + esc, '/*APP*/': lee('app.js').replace("'ua-", f"'{pre}-")}.items():
        h = h.replace(m, v.replace('</script', '<\\/script') if m != '/*ESTILOS*/' else v)
    c = h.replace(json.dumps(fot), json.dumps({**fot, **cla}), 1).replace('<html lang="es">', '<html lang="es" class="claro">', 1).replace('</style>', lee('claro.css') + '</style>', 1)
    for n, t in ((nombre + '.html', h), (nombre + '-claro.html', c)):
        (R / n).write_text(t, encoding='utf-8'); print(n, round(len(t) / 1e6, 2), 'MB', len(fot), 'imágenes')
# viaje en 3D por dentro de la vía urinaria (tramo de Teresa)
v = lee('viaje.html').replace('/*ESTILOS*/', css[:css.index('}') + 1] + lee('viaje.css'))
for m, f in {'/*MOTOR*/': 'viaje-motor.js', '/*APP*/': 'viaje.js'}.items(): v = v.replace(m, lee(f).replace('</script', '<\\/script'))
(R / 'viaje-teresa.html').write_text(v, encoding='utf-8'); print('viaje-teresa.html', round(len(v) / 1e6, 2), 'MB')
# novela gráfica en tinta (tramo de Teresa)
webp = lambda p: 'data:image/webp;base64,' + b64(p); C = S / 'comic'; w = lee('comic.css')
for f in ('bangers.woff2', 'patrick.woff2'): w = w.replace(f, 'data:font/woff2;base64,' + b64(C / f))
w = lee('comic.html').replace('/*ESTILOS*/', w).replace('/*DIBUJOS*/', 'const DIBUJOS=' + json.dumps({p.stem: webp(p) for p in sorted(C.glob('*.webp'))})).replace('/*APP*/', lee('comic.js'))
(R / 'comic-teresa.html').write_text(w, encoding='utf-8'); print('comic-teresa.html', round(len(w) / 1e6, 2), 'MB')
# dos pruebas más con Teresa: la guardia en directo y el juicio
K = S / 'casos'; arch = css[:css.index('}') + 1]
for n, tit, fs in (('guardia', 'La guardia de Teresa', ('mano', 'amanecer', 'pasillo')), ('juicio', 'El juicio de Teresa', ('pasillo',))):
    e = arch + lee('casos/comun.css') + lee(f'casos/{n}.css').replace('elite.woff2', 'data:font/woff2;base64,' + b64(K / 'elite.woff2')).replace('patrick.woff2', 'data:font/woff2;base64,' + b64(C / 'patrick.woff2'))
    im = {**{k: jpg(S / 'fotos' / (k + '.jpg')) for k in fs}, 'eco': jpg(S / 'eco.jpg')}
    h = f'<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{tit}</title><style>{e}</style></head><body><div id="esc"><div id="ia">Caso ficticio · imágenes hechas con IA</div><div id="aviso" role="status"></div><div id="ayuda"></div><div id="negro"></div></div><script>const FOTOS={json.dumps(im)};{lee("casos/comun.js")}</script><script>{lee(f"casos/{n}.js")}</script></body></html>'
    (R / f'{n}-teresa.html').write_text(h, encoding='utf-8'); print(f'{n}-teresa.html', round(len(h) / 1e6, 2), 'MB')
# tres clases completas con el mismo banco de casos
N = S / 'noche'; ln = lambda n: lee('noche/' + n)
gc = lee('casos/guardia.css').split('#sim{')[0] + '#sim{' + lee('casos/guardia.css').split('#sim{')[1]
jc = '\n'.join(l for l in lee('casos/juicio.css').split('\n') if l.startswith(('.pap', '.on .pap', 'mark', '.pista')))
ec = arch + lee('casos/comun.css') + gc + jc + ln('noche.css').replace('elite.woff2', 'data:font/woff2;base64,' + b64(K / 'elite.woff2')).replace('patrick.woff2', 'data:font/woff2;base64,' + b64(C / 'patrick.woff2'))
for n, tit in (('guardia', 'Una noche de guardia'), ('juicio', 'El jurado'), ('combinada', 'Del jurado a la guardia')):
    js = ln(n + '.js'); cine = n == 'guardia'; dirs = [S / 'fotos'] + [N / 'fotos'] * cine
    todo = js + ln('banco.js') + ln('sim.js'); fs = {p.stem: p for d in dirs for p in sorted(d.glob('*.jpg')) if f"'{p.stem}'" in todo}
    im = {**{k: jpg(p) for k, p in fs.items()}, 'eco': jpg(S / 'eco.jpg')}
    pr = {k: jpg(p.parent.parent / 'prof' / p.name) for k, p in fs.items() if (p.parent.parent / 'prof' / p.name).exists()} if cine else {}
    if cine: # las fotos microscópicas no tienen mapa de profundidad: plano
        from io import BytesIO; from PIL import Image; g = BytesIO(); Image.new('L', (8, 8), 102).save(g, 'JPEG'); import base64
        for k in fs: pr.setdefault(k, 'data:image/jpeg;base64,' + base64.b64encode(g.getvalue()).decode())
    extra = f'<script>const PROF={json.dumps(pr)},CLIP="data:video/webm;base64,{b64(S / "refugio.webm")}";</script><script>{lee("anim.js")}</script><script>{ln("cine.js")}</script>' if cine else ''
    h = f'<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{tit}</title><style>{ec}{ln("cine.css") if cine else ""}</style></head><body><div id="esc"><div id="prog"></div><div id="ia">Casos inventados · imágenes hechas con IA</div><div id="aviso" role="status"></div><div id="ayuda"></div><div id="negro"></div></div><script>const FOTOS={json.dumps(im)};{lee("casos/comun.js")}</script><script>{ln("motor.js")}</script><script>{ln("sim.js")}</script>{extra}<script>{ln("banco.js")}{js}</script></body></html>'
    (R / f'clase-{n}.html').write_text(h, encoding='utf-8'); print(f'clase-{n}.html', round(len(h) / 1e6, 2), 'MB', len(fs), 'fotos')
