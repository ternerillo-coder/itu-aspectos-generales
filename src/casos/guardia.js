/* La guardia en directo. El reloj corre (1 minuto cada 8 segundos) y Teresa evoluciona según lo que decide la clase.
   Todo se calcula a partir de (decisiones, minuto): deshacer es quitar la última decisión y volver a su minuto.
   La evolución es un modelo docente inventado para esta clase: no predice nada en un paciente real. */
(() => {
const INI = 192, hora = t => { const m = INI + Math.floor(t); return `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`; }, VEL = 8;
// decisiones: nombre, minutos que cuesta y minutos hasta el resultado
const A = { 1: ['Hablar con Teresa', 3, 3], 2: ['Explorarla', 3, 3], 3: ['Analítica y lactato', 3, 45], 4: ['Cultivos', 5, 5], 5: ['Antibiótico', 5, 5], 6: ['Sueros', 2, 2], 7: ['Ecografía', 10, 10], 8: ['TC', 6, 55], 9: ['Llamar a urología', 4, 4] };
let i = 0, t = 0, log = [], son = !Q.has('mudo'), ac = null, ant0 = 0, meta = null, ult = '';
$('#esc').insertAdjacentHTML('afterbegin', `
<section class="p" id="s0"><div class="x" id="busca"><div>BOX 4\nMujer 70 a.\nFiebre</div><u></u></div><h1 class="x e e3" style="left:0;width:1600px;top:590px;text-align:center">Son las 3:12.</h1><p class="x s e e4" style="left:0;width:1600px;top:730px;text-align:center">Esta noche la guardia es vuestra.</p></section>
<section class="p" id="s1"><img class="f" src="${FOTOS.mano}" alt=""><h1 class="x e" style="left:90px;top:250px;width:760px">«Tengo muchísimo frío.»</h1><p class="x s e e2" style="left:96px;top:640px">Teresa, 70 años. 39 °C.</p></section>
<section class="p" id="sim"><div class="x" id="reloj"></div><div class="x" id="pac"><b>Teresa, 70 años</b><br><span>Box 4 · Urgencias</span></div><div class="x" id="par"></div>
<div class="x" id="mon"><canvas width="1280" height="956"></canvas><div class="n" id="fc" style="top:16px;color:#4be37c"></div><div class="n" id="sp" style="top:132px;color:#4fd4ee"></div><div class="n" id="fr" style="top:248px;color:#f5d64c"></div><div class="n" id="ta" style="top:364px;right:26px;color:#ff7d6b"></div><div class="n" id="tp" style="top:364px;right:auto;left:26px;text-align:left"></div></div>
<div class="x" id="nov"></div><div class="x" id="men"></div><div class="x" id="que">¿Qué hacéis?</div></section>
<section class="p" id="s3"><img class="f" alt=""><h1 class="x e" style="left:90px;top:200px;width:1000px"></h1><p class="x s e e2" style="left:96px;top:520px;width:900px;white-space:pre-line"></p></section>
<section class="p" id="s4"><h1 class="x e" style="left:90px;top:80px;font-size:92px">Vuestra noche, en minutos.</h1><div class="x" id="filas" style="left:90px;top:250px;width:1420px"></div></section>
<section class="p" id="s5"><p class="x s e" style="left:90px;top:90px;font-size:56px;font-weight:700">Sepsis con piedra en el uréter. ¿Cuántos mueren?</p><div class="x" style="left:90px;top:270px">${DATO('#ff6446', '#58d3bd')}</div><p class="x q e e4" style="left:90px;top:690px">Borofsky y cols., J Urol 2013. Estudio retrospectivo de registro:<br>muestra una asociación, no demuestra la causa.</p></section>
<section class="p" id="s6"><h1 class="x e" style="left:90px;top:240px;width:1300px;font-size:150px">El antibiótico no abre tuberías.</h1><p class="x s e e2" style="left:96px;top:620px">Sepsis y riñón obstruido: antibiótico y drenaje, las dos cosas ya.</p></section>`);
$('#men').innerHTML = Object.entries(A).map(([k, a]) => `<button data-k="${k}"><b>${k}</b>${a[0]}</button>`).join(''); $('#men').addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button'); if (b) decide(+b.dataset.k); });
const P = $$('.p');
// ---------- paciente ----------
const de = k => log.find(d => d.k === k), hecho = (k, T = t) => { const d = de(k); return d && d.t + A[k][2] <= T ? d.t + A[k][2] : null; };
const imagen = T => { const a = [hecho(7, T), hecho(8, T)].filter(x => x !== null); return a.length ? Math.min(...a) : null; };
const urologo = () => log.find(d => d.k === 9 && imagen(d.t) !== null), drenaje = () => { const d = urologo(); return d ? d.t + 4 + 45 : null; };
function curso(T) { // gravedad minuto a minuto: 0 sana, 0,35 al llegar, 0,7 UCI
  let g = .35, fin = null; const ab = hecho(5, 1e9), dr = drenaje();
  for (let m = 0; m < T; m++) { const conAb = ab !== null && m >= ab + 30, dren = dr !== null && m >= dr; g += dren ? (ab !== null && m >= ab ? -.004 : .002) : conAb ? .0015 : .0035; if (g >= .7) { fin = m + 1; break; } }
  return { g: Math.max(.05, g), fin };
}
const TAB = [[0, 118, 70, 82, 16, 37, 97], [.35, 90, 55, 115, 24, 39, 94], [.7, 70, 38, 138, 34, 39.8, 88]];
function constantes(T) { const { g } = curso(T), a = g < .35 ? TAB[0] : TAB[1], b = g < .35 ? TAB[1] : TAB[2], u = Math.min(1, (g - a[0]) / .35), v = a.map((x, j) => x + (b[j] - x) * u), s = hecho(6, T); const su = s !== null && T > s + 10 ? 8 * Math.max(0, 1 - Math.max(0, T - s - 60) / 40) : 0; return { s: Math.round(v[1] + su), d: Math.round(v[2] + su * .5), fc: Math.round(v[3] - su * .5), fr: Math.round(v[4]), tp: v[5], sp: Math.round(v[6]), g }; }
function novedades(T) {
  const r = [{ t: 0, h: 'Al llegar', p: 'Tirita. Le duele el costado derecho.' }], ab = hecho(5, 1e9);
  for (const d of log) { const f = d.t + A[d.k][2]; let p, malo = 0, img, h = A[d.k][0];
    if (d.k === 1) p = '«Hace dos días tuve un cólico.\nSe me pasó solo.»'; if (d.k === 2) p = 'Salta al golpear el flanco derecho.\nManos frías, piel moteada.';
    if (d.k === 3) { p = 'Lactato 3,8 mmol/l.\nCreatinina 2,1 mg/dl.\nLeucocitos 19.000.'; malo = 1; } if (d.k === 4) { const tarde = ab !== null && de(5).t < d.t; p = tarde ? 'Sacados después del antibiótico.\nPueden salir negativos.' : 'Sangre y orina, sacadas\nantes del antibiótico.'; malo = tarde; }
    if (d.k === 5) p = 'Puesto. Tardará horas en notarse.'; if (d.k === 6) p = 'La tensión sube un poco.\n¿Cuánto durará?'; if (d.k === 7) { p = 'Riñón dilatado. Hay piedra.'; img = 1; malo = 1; } if (d.k === 8) { p = 'Piedra de 8 mm en el uréter\nderecho. Riñón dilatado.'; malo = 1; }
    if (d.k === 9) { if (imagen(d.t) !== null) p = '«Voy. En 45 minutos lo tiene drenado.»'; else { p = '«¿Está dilatado el riñón?\nMíralo y me llamas.»'; malo = 1; } h = 'Urología'; }
    r.push({ t: f, h, p, malo, img }); }
  const dr = drenaje(); if (dr !== null) r.push({ t: dr, h: 'Quirófano', p: ab !== null && ab <= dr ? 'Catéter puesto. Sale orina turbia\na presión.' : 'Drenada. Sale orina turbia.\n¿Y el antibiótico?', malo: ab === null || ab > dr, dr: 1 });
  if (ab === null || ab > 60) r.push({ t: 60, h: 'Enfermería', p: '«Lleva una hora aquí.\n¿No le ponemos antibiótico?»', malo: 1 });
  if (imagen(75) === null) r.push({ t: 75, h: 'Enfermería', p: '«No mejora. ¿Estamos seguros\nde que no hay nada más?»', malo: 1 });
  return r.map((x, j) => ({ ...x, j })).sort((a, b) => a.t - b.t || a.j - b.j);
}
function final(T) { const c = curso(T), dr = drenaje(), ab = hecho(5, 1e9); if (c.fin !== null && c.fin <= T) return { t: c.fin, bien: 0 }; if (dr !== null && ab !== null && Math.max(dr, ab) + 10 <= T) return { t: Math.max(dr, ab) + 10, bien: 1 }; return null; }
// ---------- pantalla ----------
function pintaSim() {
  const v = constantes(t), n = novedades(t), ya = n.filter(x => x.t <= t), u = ya[ya.length - 1], esp = n.filter(x => x.t > t && !['Enfermería'].includes(x.h));
  $('#reloj').textContent = hora(t); $('#fc').innerHTML = v.fc + '<small>latidos/min</small>'; $('#sp').innerHTML = v.sp + '<small>SatO₂ %</small>'; $('#fr').innerHTML = v.fr + '<small>resp./min</small>'; $('#ta').innerHTML = `${v.s}/${v.d}<small>mmHg</small>`; $('#tp').innerHTML = `${v.tp.toFixed(1).replace('.', ',')}<small>°C</small>`; $('#mon').classList.toggle('al', v.g > .5);
  const cl = u.t + u.h; if (cl + esp.length + ya.length !== ult) { $('#nov').innerHTML = `<div class="g${u.malo ? ' malo' : ''}${ult.split && !ult.startsWith(cl) ? ' nue' : ''}">${u.img ? `<img src="${FOTOS.eco}" alt="Ecografía simulada con IA: riñón derecho dilatado y piedra de 8 mm">` : ''}<h3>${hora(u.t)} · ${u.h}</h3><p>${u.p}</p></div><ul>${esp.slice(0, u.img ? 1 : 3).map(x => `<li class="esp">${x.h}: ${x.dr ? 'termina' : 'llega'} a las ${hora(x.t)}</li>`).join('')}${u.img ? '' : ya.slice(0, -1).reverse().slice(0, 5 - Math.min(3, esp.length)).map(x => `<li>${hora(x.t)} · ${x.h}: ${x.p.split('\n')[0]}</li>`).join('')}</ul>`; ult = cl + esp.length + ya.length; $$('#men button').forEach(b => b.classList.toggle('ya', !!de(+b.dataset.k) && (+b.dataset.k !== 9 || !!urologo()))); }
  $('#par').textContent = document.body.classList.contains('apaga') ? 'Reloj parado' : meta !== null ? 'Pasa el tiempo…' : '';
}
const vis = k => k < 2 ? P[k] : P[k];
function muestra(k) {
  i = Math.max(0, Math.min(6, k)); P.forEach((p, j) => p.classList.toggle('on', j === i)); $('#ia').classList.toggle('on', i !== 2);
  if (i === 2) { ult = ''; pintaSim(); } if (i >= 3) desenlace(); if (i === 0) zumba(); notasG(); try { history.replaceState(null, '', '#' + (i + 1)); } catch (e) {}
}
function desenlace() {
  const f = final(t) || { t, bien: 0, cor: 1 }, ab = hecho(5, 1e9), dr = drenaje(), im = imagen(1e9), s = $('#s3'), abre = dr !== null && dr <= f.t; const uci = f.bien ? 0 : 1;
  $('img', s).src = f.bien ? FOTOS.amanecer : FOTOS.pasillo; $('h1', s).textContent = f.bien ? 'Las 9:00. Teresa pide el desayuno.' : f.cor ? `Las ${hora(f.t)}. Cambio de guardia.` : `Las ${hora(f.t)}. Teresa sube a la UCI.`;
  $('p', s).textContent = f.bien ? '37,6 °C. Tensión 112/66.\nLa piedra se tratará otro día, sin infección.' : ab === null || ab > f.t ? (abre ? 'El riñón está abierto,\npero sigue sin antibiótico.' : 'Sin antibiótico\ny con el riñón cerrado.') : abre ? 'Con antibiótico y drenada.\nPero se tardó demasiado.' : 'Con el antibiótico puesto\ny el riñón todavía cerrado.';
  const fila = (b, tx, ob, max = 1e9) => `<div class="fila e ${b === null || b > f.t || b > max ? 'no' : ''}"><b>${b === null || b > f.t ? 'nunca' : Math.round(b) + ' min'}</b><span>${tx}</span><span>${ob}</span></div>`;
  $('#filas').innerHTML = fila(ab, 'hasta el antibiótico', 'Guía: antes de 1 hora', 60) + fila(im, 'hasta mirar el riñón', 'Es lo que desatasca la noche') + fila(dr, 'hasta abrir el riñón', 'Guía: urgente, sin minutos fijados');
}
// ---------- monitor y sonido ----------
const cv = $('#mon canvas'), g2 = cv.getContext('2d'), gau = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s)); let faL = 0, faR = 0, xb = 0; g2.fillStyle = '#000'; g2.fillRect(0, 0, 1280, 956);
const onda = [p => .12 * gau(p, .18, .025) - .14 * gau(p, .265, .009) + gau(p, .29, .011) - .25 * gau(p, .318, .011) + .26 * gau(p, .52, .045), p => gau(p, .4, .09) + .36 * gau(p, .64, .08)], ultY = [];
function barre(dt) { const v = constantes(t), n = Math.max(1, Math.round(dt * 330)); for (let q = 0; q < n; q++) { const d = dt / n, f0 = faL; faL = (faL + d * v.fc / 60) % 1; faR = (faR + d * v.fr / 60) % 1; if (f0 < .29 && faL >= .29) pita(v); xb = (xb + 1) % 1280; g2.fillStyle = '#000'; g2.fillRect(xb, 0, 26, 956); const am = .55 + .45 * Math.min(1, v.s / 100), y = [200 - 150 * onda[0](faL), 430 - 135 * am * onda[1](faL), 640 - 95 * Math.sin(Math.PI * 2 * faR) * .8]; ['#4be37c', '#4fd4ee', '#f5d64c'].forEach((c, j) => { g2.strokeStyle = c; g2.lineWidth = 4.5; g2.lineCap = 'round'; if (xb > 0) { g2.beginPath(); g2.moveTo(xb - 1, ultY[j] ?? y[j]); g2.lineTo(xb, y[j]); g2.stroke(); } ultY[j] = y[j]; }); } }
function nota(f, d, vol, tipo = 'sine', en = 0) { if (!ac || !son) return; const o = ac.createOscillator(), g = ac.createGain(), T = ac.currentTime + en; o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(vol, T); g.gain.exponentialRampToValueAtTime(.0001, T + d); o.connect(g).connect(ac.destination); o.start(T); o.stop(T + d); }
const pita = v => { if (i === 2 && !document.body.classList.contains('apaga')) nota(520 + (v.sp - 85) * 30, .09, .07); }, zumba = () => { for (let k = 0; k < 6; k++) nota(k % 2 ? 1150 : 920, .13, .05, 'square', .5 + k * .17); };
const despierta = () => { if (!ac) try { ac = new AudioContext(); if (i === 0) zumba(); } catch (e) {} ac?.resume?.(); };
let previo = performance.now(); function bucle(ah) {
  const dt = Math.min(.1, (ah - previo) / 1000); previo = ah;
  if (i === 2 && !document.body.classList.contains('apaga') && !document.hidden) { const m0 = Math.floor(t); if (meta !== null) { t = Math.min(meta, t + dt * Math.max(14, (meta - ant0) / 1.3)); if (t >= meta) meta = null; } else t += dt / VEL; const f = final(t); if (f) { t = f.t; meta = null; pintaSim(); muestra(3); } else { barre(dt); if (Math.floor(t) !== m0 || meta !== null || $('#par').textContent) pintaSim(); } }
  requestAnimationFrame(bucle); }
requestAnimationFrame(bucle);
const salta = T => { ant0 = t; if (calma()) { t = T; meta = null; const f = final(t); if (f) { t = f.t; return muestra(3); } } else meta = T; pintaSim(); notasG(); };
// ---------- decisiones ----------
function decide(k) { despierta(); if (i !== 2) return; if (meta !== null) { t = meta; meta = null; const f = final(t); if (f) { t = f.t; return muestra(3); } } if (de(k) && (k !== 9 || urologo())) return aviso(`${A[k][0]}: ya está pedido`); log.push({ k, t }); ult = ''; salta(t + A[k][1]); }
function sig() { despierta(); if (i !== 2) return i < 6 && muestra(i + 1); if (meta !== null) { t = meta; meta = null; const f = final(t); if (f) { t = f.t; return muestra(3); } return pintaSim(); } const e = novedades(t).find(x => x.t > t + .01); salta(Math.min(e ? e.t : t + 15, t + 15)); }
function ant() { if (i === 3 || i === 2) { meta = null; if (log.length) { t = log.pop().t; muestra(2); aviso('Última decisión deshecha'); } else if (i === 3) { t = 0; muestra(2); } else { t = 0; muestra(1); } } else muestra(i - 1); }
function notasG() { const T = ['Deja sonar el busca. No digas nada más.', 'Una frase y silencio. Pregunta: ¿qué haríais en los próximos cinco minutos?', '', 'Pregunta: ¿qué cambiaríais? ← deshace la última decisión y R empieza de nuevo.', 'Antibiótico en la primera hora si hay shock o la sepsis es muy probable: Surviving Sepsis Campaign 2021, recomendación fuerte. Descompresión urgente en sepsis con obstrucción: EAU, recomendación fuerte; no fija un número de minutos. Doble J y nefrostomía son equivalentes.', 'Borofsky y cols., J Urol 2013;189:946. Cohorte retrospectiva: asociación, no causa. No hay ensayo que lo compare.', 'Cierra con la frase. Pide a alguien que la explique.'];
  notas([[`${i + 1}/7`, 'color:#f2b45a;font-size:22px'], [i === 2 ? 'La clase pide en voz alta y tú pulsas el número. El reloj corre solo: un minuto cada ocho segundos. → deja pasar el tiempo hasta la siguiente novedad. ← deshace. B para el reloj y deja la pantalla en negro. M oculta el menú para que no tengan pistas.\n\nMejor ruta: 4 cultivos, 5 antibiótico, 7 ecografía, 9 urología. Con 1 aparece la pista del cólico. El TC informa más, pero tarda 55 minutos: con una ecografía que muestra dilatación basta para drenar.\n\nPregunta clave si solo ponen antibiótico: ¿por qué no mejora?\n\nEl antibiótico lo eliges tú en voz alta: pregunta cuál y por qué (alergias, BLEE previas, mapa local). La evolución es un modelo inventado para la clase.' : T[i]]]); }
$('#ayuda').innerHTML = '<b>1 a 9</b> decisiones · <b>▶, espacio o clic</b> avanzar o dejar pasar el tiempo · <b>◀</b> deshacer o volver · <b>M</b> ocultar el menú · <b>R</b> empezar de nuevo · <b>S</b> sonido · <b>P</b> notas · <b>F</b> pantalla completa · <b>A</b> movimiento · <b>B</b> negro y reloj parado · <b>H</b> ayuda';
const reinicia = () => { t = 0; log = []; meta = null; muestra(2); };
mandos({ sig, ant, num: decide, ini: () => { reinicia(); muestra(0); }, notas: notasG, letra: k => { if (k === 'm') document.body.classList.toggle('dificil'); else if (k === 's') { son = !son; aviso(son ? 'Con sonido' : 'Sin sonido'); } else if (k === 'r') reinicia(); } });
muestra((+location.hash.slice(1) || 1) - 1); document.body.dataset.ready = 1;
window.__g = { get i() { return i; }, get t() { return t; }, set t(x) { t = x; }, get log() { return log; }, decide, salta, constantes, curso, final, muestra, reinicia, hora, novedades };
})();
