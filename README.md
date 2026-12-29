# El último antibiótico

Clase de 50 minutos sobre infecciones del tracto urinario para 4.º de Medicina. Abrid `el-ultimo-antibiotico.html` en Chrome o Edge: funciona sin conexión.

- **P** abre la ventana del ponente, con notas y reloj. **H** muestra todos los mandos.
- **L** cambia la luz: aula normal, proyector flojo o sala a oscuras. Se recuerda para la próxima vez.
- **1 a 4**, o clic en la opción, marca lo que ha votado la clase. La barra «Vuestra zona» y el final cambian con esos votos. Si no se marca nada, la clase funciona como antes. **Mayús + R** borra votos y reloj: hacedlo antes de empezar.
- **E** añade las 21 pantallas opcionales. **M** activa el sonido.
- **A** quita o pone el movimiento. **Q** pasa al modo ligero.

El guion está en `src/escenas.js`. Tras cambiarlo, ejecutad `python3 build.py`. La revisión está en `REVISION.md`.

Casos simulados. Las imágenes de pacientes están generadas con inteligencia artificial.

## Dos aspectos, un solo guion

- `el-ultimo-antibiotico.html`: sala de cine, fondo oscuro.
- `el-ultimo-antibiotico-claro.html`: laboratorio, fondo blanco. Mismo contenido, notas, mandos y tiempos.

`python3 build.py` genera los dos. El contenido se edita una sola vez en `src/escenas.js`; el aspecto claro está en `src/claro.css`.

Los esquemas animados (riñón obstruido, mucosa vaginal y reloj de la primera hora) están en `src/anim.js`. Avanzan con cada paso, funcionan sin WebGL y cada escena define sus estados en `an`. El clip de la célula de la vejiga es `src/refugio.webm`, un recorte de 4 segundos sin sonido; si el navegador no puede leerlo, queda el esquema dibujado.

Las votaciones llevan cuatro opciones de una línea (unos 40 caracteres como máximo) y de longitud parecida, para que la correcta no se adivine por ser la más larga.

Las fotos de ambiente de la versión clara (pasillo, sala, mesilla, frascos, blísteres y tira) están en `src/fotos-claro/` y sustituyen a las de `src/fotos/` solo en ese archivo. Son imágenes generadas con IA; el grupo de siete frascos es un montaje a partir del frasco único.

## Clase B: «¿Tratar o no tratar?»

`tratar-o-no-tratar.html` (cine) y `tratar-o-no-tratar-claro.html` (fondo blanco). Clase independiente con el mismo motor y los mismos mandos. Guion en `src/escenas-b.js`; revisión en `REVISION-B.md`. `python3 build.py` genera las dos clases.

Los votos y el reloj se guardan aparte de los de la otra clase. En vez de la barra de resistencias, al final sale el balance: aciertos, veces que la clase se pasó y veces que se quedó corta.

Comparte fotos y parte de los datos con «El último antibiótico»: no dar las dos al mismo grupo.
