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
(R / 'el-ultimo-antibiotico.html').write_text(h, encoding='utf-8'); print(round(len(h) / 1e6, 2), 'MB')
