/* Del jurado a la guardia: primero juzgan, luego deciden, y al final se juzga lo que decidieron. */
CLASE.empieza([
  { t: 'frase', juz: 1, f: 'pasillo', h: 'Hoy vais a juzgar\na dos equipos.', z: 130, p: 'Después os tocará a vosotros.', q: 'Infecciones del tracto urinario. 4.º de Medicina.', s: 25, ia: 1, n: 'Abre esta ventana antes de empezar: el reloj arranca con el primer avance. Mayús + R borra los votos de la vez anterior. No expliques todavía qué significa la segunda frase.' },
  ...B.jRos, J(B.pts), J(B.exc), ...B.jTer.map(p => p.pre === 'El caso de Teresa' ? { ...p, pre: 'Caso 2' } : p), B.lin, B.borJ, B.tubo,
  { t: 'ley', juz: 1, h: 'Dos formas de hacer daño.', r: [['A <b>Rosario</b> le sobró un antibiótico', 'Pasarse', 'a'], ['A <b>Teresa</b> le faltó una ecografía', 'Llegar tarde', 'm']], cola: 'Es fácil verlo desde el jurado.', s: 30, n: 'La bisagra de la clase. Pausa larga después de la última frase.' },
  { t: 'busca', b: 'TURNO\n20:00 - 8:00\nBuena suerte', h: 'Son las 20:00.', p: 'Ahora la guardia es vuestra.', s: 20, n: 'Ellos piden y deciden en voz alta, tú pulsas. No les digas que todo queda escrito en un acta.' },
  B.cLau, B.lau2, B.linea1, B.cult, B.loc, B.cJul, B.dis, B.son, B.ger, B.cCar, B.car, B.prev, B.busCar, B.sCar, B.piel, { ...B.ines, fila: ['5:45', 'Inés, 32', 'Embarazada, con escozor'] }, B.andr, B.ble,
  { t: 'busca', b: 'FIN DE TURNO\nPasen por\nla sala 2', h: 'Son las 8:00.', p: 'Os espera un jurado.', s: 15, n: 'Aquí cae la frase del principio.' },
  { t: 'acta', juz: 1, h: 'El acta', s: 100, n: 'Su propia guardia, escrita como una prueba. Primero, que la lean y digan ellos qué subrayarían. Con →, se subraya. Pregunta: ¿qué diría la defensa? ¿Y os creería el jurado?' },
  { t: 'balance', juz: 1, s: 40, h: 'Balance', n: 'Refleja lo más votado, no a cada alumno, y es una clasificación docente, no una escala validada.' },
  { t: 'frase', juz: 1, h: 'Quien juzga sabe el final. Quien decide, no.', p: 'Por eso hace falta una pregunta fija: ¿puede salir la orina?', z: 118, s: 25, n: 'Es el sesgo retrospectivo. Conecta con cómo se analizan los errores en un hospital: buscando qué falló en el sistema.' }, B.reglas, B.adios, B.fuentes
], 'noche-combinada');
