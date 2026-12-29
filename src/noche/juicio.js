/* El jurado: cuatro casos con final malo y tres que aún se pueden evitar. */
CLASE.empieza([
  { t: 'frase', juz: 1, f: 'pasillo', h: 'Cuatro pacientes.\nCuatro finales malos.', z: 130, p: 'Hoy sois el jurado.', q: 'Infecciones del tracto urinario. 4.º de Medicina.', s: 25, ia: 1, n: 'Abre esta ventana antes de empezar: el reloj arranca con el primer avance. Mayús + R borra los votos de la vez anterior.' },
  { t: 'ley', juz: 1, h: 'Las reglas del jurado.', r: [['<b>Votáis</b> antes de ver nada', ''], ['<b>Elegís</b> qué pruebas se abren. No todas', ''], ['<b>Volvéis a votar.</b> Cambiar de opinión no resta', '']], cola: 'Se juzgan decisiones, no personas.', s: 30, n: 'Insiste en la última frase: es una sesión de seguridad del paciente, no una caza de culpables.' },
  ...B.jRos, J(B.pts), J(B.exc), J(B.amp), ...B.jJul, J(B.noc), J(B.lau1), J(B.lau2), J(B.linea1), J(B.cult), J(B.loc), ...B.jCar, J(B.prev), J(B.raz), J(B.car2), J(B.ger), ...B.jTer, B.lin, B.borJ, B.tubo, J(B.piel),
  { t: 'frase', juz: 1, f: 'sala', h: 'Tres casos más.', p: 'Estos todavía no han salido mal.', s: 15, n: 'Cambio de papel: ya no juzgan lo que pasó, deciden lo que va a pasar.' }, J(B.carl), J(B.ines), J(B.andr), J(B.des), J(B.cinco),
  { t: 'frase', juz: 1, h: cambios(['jr', 'jj', 'jc', 'jt']), p: 'Eso es lo que hace una prueba buena: cambiar lo que ibais a hacer.', z: 110, s: 30, n: 'Pregunta: ¿qué prueba os hizo cambiar? Y al revés: ¿cuál abristeis sin que sirviera de nada?' }, J(B.reglas), B.adios, B.fuentes
], 'noche-juicio');
