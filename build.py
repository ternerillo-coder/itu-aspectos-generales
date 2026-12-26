#!/usr/bin/env python3
"""Une src/ en un único HTML que funciona sin conexión: python3 build.py"""
import base64, json, pathlib
R = pathlib.Path(__file__).parent; S = R / 'src'
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
lee = lambda n: (S / n).read_text(encoding='utf-8')
fotos = json.loads(lee('fotos.json')); img = {}
for p in sorted((S / 'fotos').glob('*.jpg')):
    k = p.stem; img[k] = {'s': 'data:image/jpeg;base64,' + b64(p), **fotos.get(k, {})}
    d = S / 'prof' / p.name
    if d.exists(): img[k]['p'] = 'data:image/jpeg;base64,' + b64(d)
css = lee('estilos.css').replace('archivo.woff2', 'data:font/woff2;base64,' + b64(S / 'archivo.woff2'))
h = lee('pagina.html')
for m, v in {'/*ESTILOS*/': css, '/*IMAGENES*/': json.dumps(img), '/*MOTOR*/': lee('motor.js'), '/*ESCENAS*/': lee('escenas.js').replace('%ECO%', 'data:image/jpeg;base64,' + b64(S / 'eco.jpg')), '/*APP*/': lee('app.js')}.items():
    h = h.replace(m, v.replace('</script', '<\\/script') if m != '/*ESTILOS*/' else v)
# dos aspectos con el mismo guion: sala de cine y laboratorio en blanco
c = h.replace('<html lang="es">', '<html lang="es" class="claro">', 1).replace('</style>', lee('claro.css') + '</style>', 1)
for n, t in (('el-ultimo-antibiotico.html', h), ('el-ultimo-antibiotico-claro.html', c)):
    (R / n).write_text(t, encoding='utf-8'); print(n, round(len(t) / 1e6, 2), 'MB')
