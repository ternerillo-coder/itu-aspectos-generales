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

## Viaje al riñón de Teresa (prueba en 3D)

`viaje-teresa.html`: un plano secuencia de 12 paradas por dentro de la vía urinaria, de la vejiga a la piedra, la pelvis renal, la sangre y el doble J. Unos dos minutos. Código en `src/viaje.js`, `src/viaje.css` y `src/viaje.html`; `src/viaje-motor.js` es three.js r170 (licencia MIT) recortado. Lo genera también `python3 build.py`.

Mandos: avanzar y volver como en las clases, P notas, F pantalla completa, A quitar el movimiento, B negro, H ayuda. `?baja` reduce la resolución y `?calma` cambia los vuelos por cortes. Sin gráficos 3D queda el texto. Es un esquema: ni la escala ni los colores son reales.

## La noche de Teresa (prueba en novela gráfica)

`comic-teresa.html`: el mismo tramo de Teresa contado en una página de cómic que se dibuja delante de la clase. 16 paradas (13 si se vota la opción correcta), unos cuatro minutos con la votación. Blanco y negro; el rojo se reserva para la infección. Al votar (teclas 1 a 4) se dibuja la consecuencia de lo elegido, luego se borra y se dibuja la correcta.

- Mandos: `→`, espacio o clic avanzar (si está dibujando, lo termina), `←` volver, `P` notas, `F` pantalla completa, `A` movimiento, `B` negro, `H` ayuda. `?calma` lo abre sin movimiento y `#n` en la parada n.
- Código en `src/comic.js`, `src/comic.css` y `src/comic.html`. Los dibujos de `src/comic/` salen de las fotos de la clase (hechas con IA) y de esquemas propios, pasados a tinta con `src/comic/hacer/obra.py`. Cada archivo guarda tres capas: tinta, orden de dibujo y zona roja.
- Letras Bangers y Patrick Hand (licencia SIL OFL 1.1).

## La guardia y el juicio de Teresa (dos pruebas más)

El mismo caso contado de dos maneras, para comparar. Código en `src/casos/` (`comun.*` es compartido) y lo genera `python3 build.py`.

- `guardia-teresa.html`: puesto de urgencias en directo. El reloj corre (1 minuto cada 8 segundos) y la clase decide con las teclas 1 a 9. `→` deja pasar el tiempo, `←` deshace, `M` oculta el menú, `S` quita el sonido, `R` empieza de nuevo y `B` para el reloj. La evolución de Teresa es un modelo inventado para la clase: no predice nada en un paciente real. Mejor ruta: 4, 5, 7, 9.
- `juicio-teresa.html`: la clase es el jurado. Vota (1 a 4), abre cuatro de seis pruebas (1 a 6) y vuelve a votar. `→` subraya la pista y cierra la prueba.
- En las dos: `P` notas, `F` pantalla completa, `A` movimiento, `H` ayuda, `?calma` sin movimiento. Letra Special Elite (licencia Apache 2.0).

## Tres clases completas: guardia, jurado y combinada

Mismo banco de casos (`src/noche/banco.js`) y tres formas de darlo. Se generan con `python3 build.py`.

| Archivo | Qué hace la clase | Previsto |
|---|---|---|
| `clase-guardia.html` | Atiende una noche entera; Teresa llega a las 3:12 y el reloj corre | 47-48 min |
| `clase-juicio.html` | Juzga cuatro casos: vota, elige pruebas y vuelve a votar | 44 min |
| `clase-combinada.html` | Juzga dos casos, hace la guardia y acaba juzgando su propia acta | 44 min |

Los tiempos son estimados, no ensayados. `src/noche/motor.js` pinta y navega, `sim.js` es el paciente en directo, y cada clase es una lista de pantallas en su `.js`.
Teclas: → avanza, ← vuelve o deshace, números votan/preguntan/abren, P notas con reloj, L aula con luz, M oculta menús, B negro y pausa, R repite la simulación, Mayús+R borra votos y reloj, H ayuda.
La evolución de los pacientes simulados y sus tiempos son inventados.

La guardia lleva además una capa visual (`src/noche/cine.js` y `cine.css`), que las otras dos no cargan: fotos con profundidad y respiración (WebGL), títulos y reloj animados, gráficos en lienzo (65 mujeres, 100 infecciones, tomas, mortalidad, vías urinarias) y la curva de la simulación con las decisiones del grupo.
- `A` o `?calma` quitan el movimiento. Si el ordenador va lento, baja sola la calidad de las fotos y, al final, las deja quietas. Sin WebGL se ven fijas.
- Las siete fotos de `src/noche/fotos/` están hechas con IA en Figma; su mapa de profundidad (`src/noche/prof/`), con MiDaS.
