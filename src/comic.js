/* La noche de Teresa: una página de cómic que se dibuja delante de la clase.
   Cada pantalla es una función de (parada, voto): avanzar, volver y saltar llegan siempre al mismo estado.
   Cada viñeta trae tres capas: la tinta, el instante en que la pluma llega a cada punto y la zona roja. */
(() => {
const $ = s => document.querySelector(s), Q = new URLSearchParams(location.search), PW = 2168, PH = 2696;
let quieto = Q.has('calma') || matchMedia('(prefers-reduced-motion: reduce)').matches, voto = 0, i = 0, pv = null, vuelo = null;
const OP = ['Meropenem ya. Drenar mañana\nsi no ha mejorado.', 'Antibiótico ya. Y drenar el riñón\nahora, sin esperar.', 'Antibiótico ya. Y romper hoy\nla piedra, que es la causa.', 'Drenar ya. Antibiótico después,\ncuando sepamos el germen.'], BIEN = 2;
const MAL = { 1: ['Pasan las horas.\nEl riñón sigue cerrado.', 'Un riñón obstruido apenas filtra:\nel antibiótico casi no llega.'], 3: ['Romper la piedra\nmueve la infección.', 'Con orina infectada a presión,\nmanipular empuja bacterias a la sangre.'], 4: ['El riñón se vacía.\nTeresa empeora.', 'La infección ya está en la sangre.\nAhí el drenaje no llega solo.'] };
// viñetas: dónde están, en qué parada nacen y en cuál se borran
const V = { guardia: [0, 0, 1560, 600, 'guardia'], reloj: [1584, 0, 584, 600, 'guardia', 'n'], frio: [0, 624, 1000, 600, 'frio'], mano: [1024, 624, 1144, 600, 'mano'], rinon: [0, 1248, 1000, 700, 'rinon'], piedra: [1024, 1248, 780, 700, 'piedra'], tu: [1828, 1248, 340, 700, 'voto', 'n'],
  hunde: [0, 1972, 1000, 724, 'mal1', '', 'borra'], sangre: [1024, 1972, 840, 724, 'mal2', '', 'borra'], atras: [1888, 1972, 280, 724, 'mal2', 'n', 'borra'], jota: [0, 1972, 1000, 724, 'jota'], alba: [1024, 1972, 840, 724, 'alba'], fin: [1888, 1972, 280, 724, 'alba', 'n'] };
const ROJO = { rinon: 'rojo', hunde: 'mal1', sangre: 'mal2', jota: 'jota' }, FILA4 = [-20, 1952, 2208, 764];
const E = [
  { id: 'portada', cam: [0, 0, PW, PH], aire: 26, dx: 390, sob: '<h1 style="left:90px;top:210px">La noche\nde Teresa</h1><p style="left:96px;top:560px">Una página en blanco.\nLa vais a terminar vosotros.</p>', n: 'La página está en blanco y se va a dibujar delante de ellos. Avisa de que a mitad de página les tocará decidir.' },
  { id: 'guardia', cam: [0, 0, PW, 600], n: 'Deja que se dibuje en silencio. No hace falta decir nada.' },
  { id: 'frio', cam: 'frio', n: 'Teresa, 70 años. Fiebre y escalofríos. Pregunta: ¿qué más le preguntaríais?' },
  { id: 'colico', cam: 'frio', n: 'El dato que casi nadie valora: el dolor del cólico se fue. Que ceda el dolor no significa que la piedra haya salido.' },
  { id: 'mano', cam: 'mano', n: 'Dales unos segundos para leer las cifras. Fiebre, hipotensión, taquicardia y taquipnea: esto es una sepsis hasta que se demuestre lo contrario. Hemocultivos, urocultivo, lactato, sueros y antibiótico sin demora.' },
  { id: 'rinon', cam: 'rinon', n: 'Corte esquemático del riñón. La piedra tapa el uréter. Todavía no hay rojo.' },
  { id: 'rojo', cam: 'rinon', n: 'El primer rojo de la página. El rojo es la infección, y solo la infección. La orina retenida se infecta a presión.' },
  { id: 'piedra', cam: 'piedra', n: 'La piedra vista desde arriba, encajada. Es un esquema. La pregunta que viene es qué hacer con ella.' },
  { id: 'voto', cam: 'tu', dx: 480, n: 'Votación a mano alzada. Pulsa 1, 2, 3 o 4 con la opción más votada y avanza: se dibuja lo que hayan elegido. Si eliges la 2, pasa directamente al drenaje. Para enseñar otra consecuencia, vuelve atrás y pulsa otro número.' },
  { id: 'mal1', cam: 'hunde', rama: 1, n: 'La consecuencia de lo que ha votado la mayoría. Pregunta: ¿qué ha fallado?' },
  { id: 'mal2', cam: [1024, 1972, 1144, 724], rama: 1, n: 'Bacterias en la sangre. Deja la viñeta unos segundos.' },
  { id: 'borra', cam: FILA4, rama: 1, sob: '<h1 class="cen" style="left:0;width:1600px;top:250px;color:#08080a">Aquí se puede borrar.</h1><h1 class="cen" style="left:0;width:1600px;top:440px;color:#08080a">En la guardia, no.</h1>', n: 'La tinta se borra. Pausa. Y ahora, la opción correcta.' },
  { id: 'jota', cam: 'jota', n: 'Doble J o nefrostomía: ninguna ha demostrado ser mejor que la otra; se elige según el paciente y lo que haya disponible. La guía europea (EAU) recomienda descompresión urgente en la sepsis con obstrucción, recomendación fuerte. El extremo en espiral es el del doble J en la pelvis renal.' },
  { id: 'dato', cam: 'jota', oculta: 1, sob: '<p style="left:100px;top:90px;font-size:58px">Sepsis con piedra en el uréter. ¿Cuántos mueren?</p><div class="dato" style="left:100px;top:260px"><i style="width:352px"></i><b>8,8 %</b>si se drena</div><div class="dato m" style="left:100px;top:420px"><i style="width:768px"></i><b class="r">19,2 %</b>si no se drena</div><p style="left:100px;top:620px;font-size:32px">Borofsky y cols., J Urol 2013. Estudio retrospectivo de registro:\nmuestra una asociación, no demuestra la causa.</p>', n: 'Borofsky y cols., J Urol 2013;189:946. Cohorte retrospectiva estadounidense: mortalidad 19,2 % sin drenaje y 8,8 % con drenaje. Es una asociación: los que no se drenaron podían ser distintos. No hay ensayo que lo compare, ni sería ético hacerlo.' },
  { id: 'alba', cam: [1024, 1972, 1144, 724], n: 'La piedra sigue ahí. Se trata cuando la infección esté resuelta, recomendación fuerte de la EAU.' },
  { id: 'pagina', cam: [0, 0, PW, PH], aire: 26, dx: -420, sob: '<h1 style="left:830px;top:200px;font-size:140px">El antibiótico\nno abre\ntuberías.</h1><p style="left:836px;top:640px">Sepsis y riñón obstruido:\nantibiótico y drenaje, las dos cosas ya.</p>', n: 'La página entera, la historia completa. Pide a alguien que la cuente en voz alta en veinte segundos, viñeta a viñeta.' },
];
const orden = id => E.findIndex(e => e.id === id), va = (e) => !e.rama || !!MAL[voto];
const globo = (x, y, w, h, tx, ty, txt, en, tam) => { const a = Math.atan2(ty - h / 2, tx - w / 2), p = d => [w / 2 + Math.cos(a + d) * w * .43, h / 2 + Math.sin(a + d) * h * .43], [ax, ay] = p(.24), [bx, by] = p(-.24), f = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2}" ry="${h / 2}"/><path d="M${ax} ${ay}Q${(ax + bx) / 2} ${(ay + by) / 2 + 10} ${tx} ${ty}Q${(ax + bx) / 2} ${(ay + by) / 2 - 10} ${bx} ${by}Z"/>`; return [en, `<div class="t g" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><svg><g fill="#08080a" stroke="#08080a" stroke-width="14" stroke-linejoin="round">${f}</g><g fill="#f4efe4">${f}</g></svg><p style="font-size:${tam || 58}px">${txt}</p></div>`]; };
const caja = (x, y, txt, en, est = '', cl = 'c') => [en, `<div class="t ${cl}" style="left:${x}px;top:${y}px;${est}">${txt}</div>`];
// rótulos: [parada en la que aparecen, HTML, parada en la que se van]
const T = [
  caja(1584, 70, 'Urgencias', 'guardia', 'width:584px;font-size:96px', 'b cen'), caja(1584, 190, '3:12', 'guardia', 'width:584px;font-size:270px', 'b cen'), caja(1584, 478, 'de la madrugada', 'guardia', 'width:584px;font-size:58px', 'cen'),
  caja(28, 652, 'Teresa, 70 años.', 'frio'), globo(60, 790, 480, 190, 560, 100, 'Tengo\nmuchísimo frío.', 'frio'), globo(40, 1010, 560, 190, 640, -30, 'Hace dos días tuve un\ncólico. Se me pasó.', 'colico', 54),
  caja(1064, 650, '39 °C', 'mano', 'font-size:190px', 'b'), caja(1070, 850, '<b>90/55</b>mmHg', 'mano', '', 'vit'), caja(1070, 965, '<b>115</b>latidos/min', 'mano', '', 'vit'), caja(1070, 1080, '<b>24</b>resp./min', 'mano', '', 'vit'),
  caja(660, 1290, 'No se\nle pasó.', 'rinon', 'font-size:60px'), caja(24, 1794, 'La orina no sale.\nY está infectada.', 'rojo', 'font-size:56px'),
  caja(1052, 1276, 'La piedra es el tapón.', 'piedra', 'font-size:56px'),
  caja(1828, 1370, '¿Y\ntú\nqué\nhaces?', 'voto', 'width:340px;font-size:116px', 'b cen'),
  caja(24, 2536, '', 'mal1', 'font-size:60px', 'c m1'), caja(1048, 2508, '', 'mal2', 'font-size:46px', 'c m2'), caja(1888, 2150, 'Vuelve\na la\nviñeta\nanterior', 'mal2', 'width:280px;font-size:74px', 'b cen'),
  caja(24, 1996, 'El catéter abre la salida.', 'jota', 'font-size:60px'), caja(24, 2540, 'Y el antibiótico,\ndesde el primer minuto.', 'jota', 'font-size:54px'),
  globo(1560, 2010, 290, 200, -75, 270, 'Ya no\ntengo frío.', 'alba', 54), caja(1048, 2600, 'Dos días después.', 'alba', 'font-size:50px'), caja(1888, 2080, 'La\npiedra,\notro\ndía.\nSin\nfiebre.', 'alba', 'width:280px;font-size:86px', 'b cen'),
].map(([en, h]) => { const d = document.createElement('div'); d.innerHTML = h; const el = d.firstChild; return { en, el, sale: /^mal/.test(en) ? 'borra' : null }; });
const nace = (en, sale, k) => { const a = orden(en); return a <= k && va(E[a]) && !(sale && orden(sale) <= k); };
for (const [k, [x, y, w, h, , cl]] of Object.entries(V)) { const d = document.createElement('div'); d.className = 'v vacia ' + (cl || ''); d.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; $('#pag').append(d); V[k].el = d; }
T.forEach(t => $('#pag').append(t.el));
// ---------- tinta ----------
const D = {}, PAPEL = [244, 239, 228], TINTA = [8, 8, 10], RJ = [214, 34, 28], paleta = new Uint32Array(512);
for (let r = 0; r < 2; r++) for (let k = 0; k < 256; k++) { const c = (r ? RJ : PAPEL).map((v, j) => Math.round(v + (TINTA[j] - v) * k / 255)); paleta[r * 256 + k] = (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0; }
async function carga(k) {
  const im = new Image(); im.src = DIBUJOS[k]; await im.decode(); const w = im.naturalWidth, H = im.naturalHeight / 3, c = document.createElement('canvas'); c.width = w; c.height = H * 3; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const p = g.getImageData(0, 0, w, H * 3).data, n = w * H, a = new Uint8Array(n * 3); for (let j = 0; j < n * 3; j++) a[j] = p[j * 4];
  const cv = document.createElement('canvas'); cv.width = w; cv.height = H; V[k].el.append(cv); const x = cv.getContext('2d'), id = x.createImageData(w, H); D[k] = { w, H, n, a, x, id, u: new Uint32Array(id.data.buffer), cv, p: -1, r: -1 }; pinta(k, 0, 0);
}
function pinta(k, p, r) {
  const d = D[k]; if (!d || (d.p === p && d.r === r)) return; d.p = p; d.r = r; d.cv.style.visibility = p > 0 ? 'visible' : 'hidden'; if (p <= 0) return;
  const { a, n, u, w, H } = d, ve = new Uint8Array(256), t = p * 263; for (let j = 0; j < 256; j++) ve[j] = p >= 1 ? 255 : Math.max(0, Math.min(255, (t - j) * 255));
  for (let y = 0, j = 0; y < H; y++) for (let x = 0; x < w; x++, j++) {
    const q = a[j], k0 = q ? q * ve[a[n + j]] / 255 | 0 : 0; let rj = 0;
    if (r > 0 && a[2 * n + j] > 127) rj = r >= 1 || y > H * (1.06 - 1.14 * r) + 16 * Math.sin(x * .021 + r * 9) + 8 * Math.sin(x * .053) ? 256 : 0;
    u[j] = paleta[rj + k0];
  }
  d.x.putImageData(d.id, 0, 0);
}
// ---------- estado y cámara ----------
const sua = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, mez = (a, b, t) => a + (b - a) * t;
function camara(e) { const r = typeof e.cam === 'string' ? V[e.cam] : e.cam, m = e.aire ?? 22, z = Math.min(1600 / (r[2] + 2 * m), 900 / (r[3] + 2 * m)); return { x: r[0] + r[2] / 2 - (e.dx || 0) / z, y: r[1] + r[3] / 2, z }; }
const coloca = c => { $('#pag').style.transform = `translate(${800 - c.x * c.z}px,${450 - c.y * c.z}px) scale(${c.z})`; vuelo_c = c; }; let vuelo_c = null;
function meta(k) { const p = {}; for (const v in D) p[v] = { p: nace(V[v][4], V[v][6], k) ? 1 : 0, r: ROJO[v] && nace(ROJO[v], null, k) ? 1 : 0 }; return p; }
function rotulos(k, pop) { for (const t of T) { const on = nace(t.en, t.sale, k); t.el.classList.toggle('pop', !!(on && pop && !quieto && !t.el.classList.contains('on'))); t.el.classList.toggle('on', on); } }
function marcos(k) { for (const v in V) { const on = nace(V[v][4], V[v][6], k); V[v].el.classList.toggle('vacia', !on); V[v].el.classList.toggle('on', on); V[v].el.style.zIndex = on ? 1 : 0; } }
function sobre(k, pop) {
  const e = E[k], s = $('#sob'); s.className = pop && !quieto ? 'pop' : ''; s.innerHTML = e.sob || '';
  if (e.id === 'voto') OP.forEach((t, j) => { const b = document.createElement('div'); b.className = 'op' + (voto === j + 1 ? ' si' : ''); b.style.top = 88 + j * 186 + 'px'; b.innerHTML = '<b></b><span style="white-space:pre-line"></span>'; b.firstChild.textContent = j + 1; b.lastChild.textContent = t; b.onclick = v => { v.stopPropagation(); vota(j + 1); }; s.append(b); });
  $('#cam').style.opacity = e.oculta ? .12 : 1; document.body.classList.toggle('elige', e.id === 'voto'); document.body.classList.toggle('mudo', !!e.oculta); document.body.classList.toggle('p0', k === 0 || k === E.length - 1);
}
function termina() { if (!vuelo) return; const f = vuelo; vuelo = null; cancelAnimationFrame(f.raf); document.body.classList.remove('vuela'); const m = meta(i); for (const v in m) pinta(v, m[v].p, m[v].r); coloca(camara(E[i])); rotulos(i, !f.rot); if (!f.sob) sobre(i, true); }
function ir(k, anima) {
  k = Math.max(0, Math.min(E.length - 1, k)); while (!va(E[k])) k += k > i ? 1 : -1; termina(); const de = i; i = k; const e = E[k], m = meta(k), M = MAL[voto]; if (M) { $('.m1').textContent = M[0]; $('.m2').textContent = M[1]; }
  history.replaceState(null, '', '#' + (k + 1)); notas(); clearInterval(ir.deriva);
  if (!anima || quieto || de === k) { for (const v in m) pinta(v, m[v].p, m[v].r); marcos(k); rotulos(k); sobre(k); coloca(camara(e)); return; }
  const c0 = vuelo_c, c1 = camara(e), lejos = Math.hypot(c1.x - c0.x, c1.y - c0.y) > 20 || Math.abs(c1.z - c0.z) > .02, tv = lejos ? 1150 : 0, pre = {}; let lar = 0;
  for (const v in m) { const d = D[v], o = { p0: d.p, r0: d.r, p1: m[v].p, r1: m[v].r }; if (o.p0 === o.p1 && o.r0 === o.r1) continue; o.ti = o.p1 > o.p0 ? (v === 'guardia' ? 3400 : 2600) : o.p1 < o.p0 ? 1300 : 0; pre[v] = o; lar = Math.max(lar, o.ti + (o.r0 !== o.r1 ? 1500 : 0)); }
  const ini = tv * .55, t0 = performance.now(), f = vuelo = { rot: 0, sob: 0 }, talrot = lar ? ini + Math.min(lar, 2600) * .8 : tv * .9; marcos(k); rotulos_salen(k); $('#sob').innerHTML = ''; $('#cam').style.opacity = 1; document.body.classList.remove('p0', 'elige', 'mudo'); if (lejos) document.body.classList.add('vuela');
  const alto = Math.min(.2, Math.hypot(c1.x - c0.x, c1.y - c0.y) / 9000);
  const paso = ah => { if (vuelo !== f) return; const t = ah - t0;
    if (lejos) { const u = Math.max(0, Math.min(1, t / tv)), q = sua(u); coloca({ x: mez(c0.x, c1.x, q), y: mez(c0.y, c1.y, q), z: Math.exp(mez(Math.log(c0.z), Math.log(c1.z), q)) * (1 - alto * Math.sin(Math.PI * q)) }); if (u >= 1) document.body.classList.remove('vuela'); }
    for (const v in pre) { const o = pre[v], s = Math.max(0, t - ini), a = o.ti ? Math.min(1, s / o.ti) : 1, b = o.r0 === o.r1 ? 1 : Math.max(0, Math.min(1, (s - o.ti * .85) / 1500)); pinta(v, mez(o.p0, o.p1, a), o.p1 < o.p0 ? o.r0 * (a < 1 ? 1 : 0) : mez(o.r0, o.r1, b)); }
    if (!f.rot && t > talrot) { f.rot = 1; rotulos(k, true); } if (!f.sob && t > Math.max(tv * .9, e.id === 'borra' ? 1500 : 0)) { f.sob = 1; sobre(k, true); }
    if (t > Math.max(tv, ini + lar, talrot) + 60) termina(); else f.raf = requestAnimationFrame(paso); };
  f.raf = requestAnimationFrame(paso);
}
function rotulos_salen(k) { for (const t of T) if (!nace(t.en, t.sale, k)) t.el.classList.remove('on', 'pop'); }
const avanza = () => { if (vuelo) return termina(); if (i < E.length - 1) ir(i + 1, true); };
function vota(n) { if (E[i].id !== 'voto') return; termina(); voto = voto === n ? 0 : n; document.querySelectorAll('.op').forEach((o, j) => o.classList.toggle('si', voto === j + 1)); notas(); }
// ---------- mandos ----------
let ta; const aviso = t => { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(ta); ta = setTimeout(() => a.classList.remove('on'), 1800); };
function notas() { if (!pv || pv.closed) return; const d = pv.document; d.body.innerHTML = ''; const p = (t, s) => { const e = d.createElement('p'); e.textContent = t; e.style.cssText = s; d.body.append(e); }; p(`${i + 1}/${E.length}`, 'color:#d6221c;font-size:22px'); p(E[i].n, 'font-size:30px;line-height:1.45'); if (E[i].id === 'voto') p(voto ? `Marcada: ${voto}` : 'Sin votar: al avanzar se dibuja la correcta (2).', 'font-size:24px;opacity:.8'); }
$('#ayuda').innerHTML = '<b>▶, espacio o clic</b> avanzar (si está dibujando, lo termina) · <b>◀</b> volver · <b>1 a 4</b> votar · <b>P</b> notas · <b>F</b> pantalla completa · <b>A</b> quitar o poner el movimiento · <b>B</b> negro · <b>H</b> ayuda';
addEventListener('keydown', ev => { const k = ev.key; if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
  if (['ArrowRight', 'PageDown', ' ', 'Enter', 'ArrowDown'].includes(k)) { ev.preventDefault(); if (!ev.repeat) avanza(); } else if (['ArrowLeft', 'PageUp', 'ArrowUp', 'Backspace'].includes(k)) { ev.preventDefault(); if (!ev.repeat) ir(i - 1); } else if (k === 'Home') ir(0); else if (k === 'End') ir(E.length - 1); else if ('1234'.includes(k)) vota(+k);
  else switch (k.toLowerCase()) { case 'p': pv = window.open('', 'notas-comic', 'width=900,height=600'); if (!pv) return aviso('El navegador ha bloqueado la ventana de notas'); pv.document.title = 'Notas'; pv.document.body.style.cssText = 'background:#111;color:#f4efe4;font-family:sans-serif;padding:24px'; notas(); break;
    case 'f': document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); break; case 'a': quieto = !quieto; document.body.classList.toggle('calma', quieto); if (quieto) termina(); aviso(quieto ? 'Sin movimiento' : 'Con movimiento'); break; case 'b': document.body.classList.toggle('apaga'); break; case 'h': $('#ayuda').classList.toggle('on'); } });
$('#esc').addEventListener('click', avanza); let rt; addEventListener('mousemove', () => { document.body.classList.remove('sinraton'); clearTimeout(rt); rt = setTimeout(() => document.body.classList.add('sinraton'), 2000); });
const talla = () => { $('#esc').style.transform = `scale(${Math.min(innerWidth / 1600, innerHeight / 900)})`; }; addEventListener('resize', talla); talla(); document.body.classList.toggle('calma', quieto);
(async () => { await document.fonts.load('20px Bangers'); await document.fonts.load('20px Patrick'); for (const k in DIBUJOS) await carga(k); if (Q.has('v')) voto = +Q.get('v') || 0; ir((+location.hash.slice(1) || 1) - 1); document.body.dataset.ready = 1; })();
window.__comic = { E, ir, vota, termina, get i() { return i; }, get voto() { return voto; }, get vuelo() { return !!vuelo; }, D, pinta };
})();
