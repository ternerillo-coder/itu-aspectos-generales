/* Esquemas animados en lienzo 2D. Funcionan también sin WebGL.
   Cada escena declara an: [tipo, [estado del paso 0, del paso 1, …], estado de partida]; los valores van de 0 a 1.
   Todo se calcula a partir del tiempo, sin memoria: retroceder un paso deja la imagen correcta. */
window.Anim = (() => {
const TAU = Math.PI * 2, W = 680, H = 860;
const claro = document.documentElement.classList.contains('claro');
const C = claro
  ? { tinta: '#081a30', suave: '#44566a', tejido: '#f3d3cb', borde: '#b9705f', orina: '#f0bf4c', pus: '#c98a1e', piedra: '#6f6250', vena: '#8fb4e6', venaB: '#3f6fb5', arteria: '#e79a90', bact: '#c8260c', bactB: '#fff', farm: '#007a69', lacto: '#00917c', celula: '#f6d9d2', nucleo: '#d59a8c', gluc: '#e0a020', estro: '#7a3fd0', guia: 'rgba(8,40,80,.18)', caja: 'rgba(255,255,255,.92)', rojo: '#d42a10', aros: ['#0050e6', '#007a69', '#c07a00', '#d42a10'] }
  : { tinta: '#f3eee3', suave: '#bcc5c0', tejido: '#5a2c27', borde: '#d08a78', orina: '#e0a63e', pus: '#b9801f', piedra: '#efe3c4', vena: '#2c4c80', venaB: '#7fa4e0', arteria: '#8d332b', bact: '#ff5a3a', bactB: '#2a0a04', farm: '#58d3bd', lacto: '#58d3bd', celula: '#6b3a34', nucleo: '#a8685c', gluc: '#f2b45a', estro: '#c3a0ff', guia: 'rgba(243,238,227,.2)', caja: 'rgba(9,16,16,.88)', rojo: '#ff6446', aros: ['#8fb8ff', '#58d3bd', '#f2b45a', '#ff6446'] };
const az = (k, s = 1) => { const x = Math.sin(k * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const mz = (a, b, p) => a + (b - a) * p, lim = p => Math.max(0, Math.min(1, p)), sua = p => { p = lim(p); return p * p * (3 - 2 * p); };
/* punto y ángulo en un trazado de puntos suavizado */
function traza(P) {
  const L = []; for (let k = 0; k < P.length - 1; k++) { const a = P[Math.max(0, k - 1)], b = P[k], c = P[k + 1], d = P[Math.min(P.length - 1, k + 2)]; for (let j = 0; j < 14; j++) { const t = j / 14, u = t * t, v = u * t, f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * v); L.push([f(0), f(1)]); } }
  L.push(P[P.length - 1]); const S = [0]; for (let k = 1; k < L.length; k++) S.push(S[k - 1] + Math.hypot(L[k][0] - L[k - 1][0], L[k][1] - L[k - 1][1]));
  const T = S[S.length - 1]; return { L, T, en(p) { const d = lim(p) * T; let k = 1; while (k < S.length - 1 && S[k] < d) k++; const q = (d - S[k - 1]) / (S[k] - S[k - 1] || 1), a = L[k - 1], b = L[k]; return [mz(a[0], b[0], q), mz(a[1], b[1], q), Math.atan2(b[1] - a[1], b[0] - a[0])]; } };
}
const linea = (x, R, w, c, p = 1) => { const n = Math.max(1, Math.round((R.L.length - 1) * p)); x.beginPath(); x.moveTo(...R.L[0]); for (let k = 1; k <= n; k++) x.lineTo(...R.L[k]); x.lineWidth = w; x.strokeStyle = c; x.lineCap = x.lineJoin = 'round'; x.stroke(); };
const bola = (x, a, b, r, c) => { x.beginPath(); x.arc(a, b, Math.max(0, r), 0, TAU); x.fillStyle = c; x.fill(); };
function bacilo(x, a, b, g, l, r, c, op = 1, filo) { if (op < .02) return; x.save(); x.globalAlpha *= op; x.translate(a, b); x.rotate(g); x.lineCap = 'round'; if (filo) { x.beginPath(); x.moveTo(-l, 0); x.lineTo(l, 0); x.lineWidth = r * 2 + 4; x.strokeStyle = filo; x.stroke(); } x.beginPath(); x.moveTo(-l, 0); x.lineTo(l, 0); x.lineWidth = r * 2; x.strokeStyle = c; x.stroke(); x.restore(); }
function rotulo(x, t, a, b, o = {}) { const op = o.op ?? 1; if (op < .02) return; x.save(); x.globalAlpha = op; x.font = `${o.p || 640} ${o.s || 28}px Archivo,"Segoe UI",Arial,sans-serif`; x.textBaseline = 'middle'; x.textAlign = o.al || 'left'; const w = x.measureText(t).width, h = (o.s || 28) * 1.42, x0 = o.al === 'center' ? a - w / 2 : o.al === 'right' ? a - w : a; if (!o.libre) { x.fillStyle = C.caja; x.fillRect(x0 - 10, b - h / 2, w + 20, h); } x.fillStyle = o.c || C.tinta; x.fillText(t, a, b + 2); x.restore(); }
function guia(x, a, b, c, d, op) { if (op < .02) return; x.save(); x.globalAlpha = op; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.lineWidth = 2.5; x.strokeStyle = C.tinta; x.stroke(); bola(x, c, d, 5, C.tinta); x.restore(); }

/* ---------- riñón obstruido: dil dilatación, pre presión, san paso a sangre, abx antibiótico, jj catéter, lim limpieza ---------- */
const CAL = [[[318, 330], [262, 262], [212, 196]], [[318, 330], [240, 322], [168, 318]], [[318, 330], [262, 402], [214, 462]]].map(traza);
const URE = traza([[330, 338], [392, 372], [418, 440], [420, 520]]), UR2 = traza([[420, 520], [416, 620], [404, 700], [372, 776]]);
const SAL = [traza([[212, 190], [260, 150], [340, 176], [430, 208], [520, 200], [578, 130], [584, -30]]), traza([[170, 312], [214, 236], [330, 200], [440, 212], [530, 200], [580, 120], [586, -30]]), traza([[300, 300], [350, 236], [430, 212], [520, 204], [574, 140], [580, -30]])];
const ART = [traza([[700, 262], [560, 266], [410, 246], [352, 196], [290, 118], [170, 116], [104, 220]]), traza([[700, 262], [560, 266], [390, 268], [250, 256], [134, 372]]), traza([[700, 262], [560, 266], [410, 280], [330, 430], [262, 520]])];
const JJ = traza([[276, 318], [262, 350], [292, 372], [324, 350], [322, 322], [356, 344], [396, 376], [418, 440], [424, 520], [416, 620], [404, 700], [384, 762], [350, 792], [330, 774], [346, 752], [374, 764]]);
function rinon(x, s, t) {
  const { dil, pre, san, abx, jj, piedra } = s, late = 1 + .05 * pre * Math.sin(t * 5.2);
  /* vena cava, vena renal y arteria */
  linea(x, ART[0], 20, C.arteria); linea(x, ART[1], 15, C.arteria); linea(x, ART[2], 15, C.arteria);
  linea(x, traza([[300, 196], [400, 214], [500, 206], [570, 186]]), 42, C.venaB);
  x.fillStyle = C.vena; x.fillRect(548, -10, 74, 890); x.strokeStyle = C.venaB; x.lineWidth = 3; x.beginPath(); x.moveTo(548, -10); x.lineTo(548, 890); x.moveTo(622, -10); x.lineTo(622, 890); x.stroke();
  linea(x, traza([[296, 196], [400, 214], [500, 206], [580, 184]]), 36, C.vena);
  /* riñón */
  const e = 1 + .05 * dil; x.save(); x.translate(230, 325); x.scale(e, e); x.translate(-230, -325); x.beginPath(); x.moveTo(250, 70); x.bezierCurveTo(110, 60, 50, 200, 56, 330); x.bezierCurveTo(62, 480, 130, 600, 250, 584); x.bezierCurveTo(346, 570, 366, 474, 330, 416); x.bezierCurveTo(300, 368, 300, 290, 334, 240); x.bezierCurveTo(372, 176, 344, 78, 250, 70); x.closePath(); x.fillStyle = C.tejido; x.globalAlpha = .93; x.fill(); x.globalAlpha = 1; x.lineWidth = 6; x.strokeStyle = C.borde; x.stroke(); x.restore();
  SAL.forEach(R => { x.save(); x.globalAlpha = .5; x.beginPath(); x.rect(0, 0, 372, H); x.clip(); linea(x, R, 9, C.venaB); x.restore(); }); ART.forEach(R => { x.save(); x.globalAlpha = .55; x.beginPath(); x.rect(0, 0, 372, H); x.clip(); linea(x, R, 8, C.arteria); x.restore(); });
  /* antibiótico: llega por la arteria al tejido y no entra en la orina encerrada */
  if (abx > .02) for (let k = 0; k < 42; k++) { const R = ART[k % 3], p = (t * .16 + az(k, 9)) % 1, q = R.en(p); if (q[0] > 540 && q[0] < 630) continue; /* la arteria renal derecha pasa por detrás de la cava */ x.globalAlpha = lim(abx * 42 - k) * lim((1 - p) * 6); x.save(); x.translate(q[0] + (az(k, 2) - .5) * 14, q[1] + (az(k, 6) - .5) * 14); x.rotate(.78); x.fillStyle = C.caja; x.fillRect(-8, -8, 16, 16); x.fillStyle = C.farm; x.fillRect(-6, -6, 12, 12); x.restore(); x.globalAlpha = 1; }
  /* cálices, pelvis, uréter y vejiga: la orina */
  const w = mz(24, 74, dil) * late, col = pre > .4 ? C.pus : C.orina, tubo = (dw, c) => { CAL.forEach(R => { linea(x, R, w * .8 + dw, c); const q = R.L[R.L.length - 1]; bola(x, q[0], q[1], mz(20, 46, dil) * late + dw / 2, c); }); bola(x, 316, 332, mz(30, 68, dil) * late + dw / 2, c); linea(x, URE, mz(18, 40, dil) + dw, c); };
  linea(x, UR2, 20, C.borde); bola(x, 340, 800, 96, C.borde); tubo(7, C.borde);
  linea(x, UR2, 14, claro ? '#fbf1e4' : '#3a2620'); bola(x, 340, 800, 91, claro ? '#fbf1e4' : '#3a2620'); x.save(); x.beginPath(); x.arc(340, 800, 91, 0, TAU); x.clip(); x.fillStyle = C.orina; const lleno = mz(812, 772, Math.max(1 - piedra, jj)); x.beginPath(); x.moveTo(240, 900); for (let q = 240; q <= 440; q += 10) x.lineTo(q, lleno + Math.sin(q * .06 + t * 2) * 3); x.lineTo(440, 900); x.fill(); x.restore();
  tubo(0, C.orina); if (pre > .02) { x.globalAlpha = lim(pre); tubo(0, C.pus); x.globalAlpha = 1; }
  /* presión: flechas que empujan hacia fuera */
  if (pre > .3) for (let k = 0; k < 3; k++) { const R = CAL[k], q = R.en(1), g = [-2.25, Math.PI, 2.3][k], d = 46 + 12 * Math.sin(t * 4 + k), op = lim((pre - .3) * 2) * (1 - jj); x.save(); x.globalAlpha = op; x.translate(q[0] + Math.cos(g) * d, q[1] + Math.sin(g) * d); x.rotate(g); x.beginPath(); x.moveTo(26, 0); x.lineTo(0, -17); x.lineTo(0, 17); x.closePath(); x.fillStyle = C.rojo; x.fill(); x.restore(); }
  /* bacterias en la orina */
  const nb = 34, vivasN = mz(12, nb, pre) * (1 - .75 * s.lim);
  for (let k = 0; k < nb; k++) { const op = lim(vivasN - k); if (!op) continue; const R = k % 4 === 3 ? URE : CAL[k % 4], p = lim(.06 + .9 * az(k) + .05 * Math.sin(t * .7 + k)), q = R.en(k % 4 === 3 ? p * .8 : p), j = w * .3; bacilo(x, q[0] + Math.sin(t * .9 + k * 2.1) * j * az(k, 3), q[1] + Math.cos(t * .8 + k * 1.7) * j * az(k, 4), t * .5 * (az(k, 5) - .5) + k, 8, 4.5, C.bact, op, C.bactB); }
  /* flujo por el uréter, antes de la piedra o después del catéter */
  const fl = Math.max(1 - piedra, jj > .85 ? (jj - .85) / .15 : 0); if (fl > .02) for (let k = 0; k < 12; k++) { const p = (t * .34 + k / 12) % 1, q = p < .4 ? URE.en(p / .4) : UR2.en((p - .4) / .6); jj > .5 && k % 2 ? bacilo(x, q[0], q[1], q[2], 8, 4, C.bact, fl * (1 - s.lim * .5), C.bactB) : (x.globalAlpha = fl, bola(x, q[0], q[1], 5.5, claro ? '#a86a00' : '#ffe2a0'), x.globalAlpha = 1); }
  /* bacterias que pasan a la sangre */
  if (san > .02) for (let k = 0; k < 24; k++) { const R = SAL[k % 3], p = (t * .13 + az(k, 7)) % 1, q = R.en(p), muere = abx * sua((p - .42) * 6); bacilo(x, q[0] + (az(k, 8) - .5) * 26 * lim(p * 3), q[1], q[2] + .3, 9, 5, muere > .5 ? C.suave : C.bact, lim(san * 24 - k) * lim(p * 12) * (1 - .8 * muere), C.bactB); }
  /* catéter y piedra */
  if (jj > .01) { linea(x, JJ, 15, claro ? '#fff' : '#06201b', jj); linea(x, JJ, 9, C.farm, jj); }
  if (piedra > .01) { const y = mz(400, 500, sua(piedra)), a = 420 + 12 * jj; x.save(); x.globalAlpha = lim(piedra * 3); x.translate(a, y); x.beginPath(); [[-23, -8], [-12, -24], [8, -26], [22, -12], [24, 10], [9, 24], [-13, 22], [-25, 8]].forEach((q, k) => x[k ? 'lineTo' : 'moveTo'](...q)); x.closePath(); x.fillStyle = C.piedra; x.fill(); x.lineWidth = 3; x.strokeStyle = claro ? '#fff' : '#3a2f1c'; x.stroke(); x.restore(); }
  /* rótulos y manómetro */
  rotulo(x, 'piedra', 456, 500, { op: piedra * (1 - lim(jj * 2)) }); rotulo(x, 'doble J', 392, 660, { al: 'right', op: lim((jj - .6) * 3), c: C.farm }); rotulo(x, 'sangre', 585, 640, { al: 'center', op: 1 }); rotulo(x, 'vejiga', 340, 838, { al: 'center', s: 26 });
  rotulo(x, 'antibiótico', 540, 306, { op: abx * (1 - lim(jj * 3)), al: 'right', c: C.farm });
  x.fillStyle = C.guia; x.fillRect(16, 120, 26, 400); const h = 400 * mz(.14, 1, pre) * (pre > .4 ? late : 1); x.fillStyle = pre > .55 ? C.rojo : C.farm; x.fillRect(16, 520 - Math.min(400, h), 26, Math.min(400, h)); x.save(); x.translate(30, 624); x.rotate(-Math.PI / 2); rotulo(x, 'presión', 0, 0, { al: 'center', libre: 1 }); x.restore();
}

/* ---------- mucosa vaginal: est estrógeno, lac lactobacilos, col colonización, ic refugio intracelular ---------- */
function mucosa(x, s, t) {
  const { est, lac, col, ic } = s, suelo = 770, capas = mz(2, 5, est), alto = 66;
  /* epitelio */
  for (let f = 4; f >= 0; f--) { const v = lim(capas - f); if (v < .02) continue; for (let k = -1; k < 7; k++) { const a = k * 104 + (f % 2) * 52 + 26, b = suelo - f * alto * mz(.8, 1, est) + (1 - v) * 40, r = 14; x.save(); x.globalAlpha = v; x.beginPath(); x.roundRect(a - 50, b - 30, 100, 60, r); x.fillStyle = C.celula; x.fill(); x.lineWidth = 3; x.strokeStyle = C.borde; x.stroke(); x.beginPath(); x.ellipse(a - 14, b, 14, 10, 0, 0, TAU); x.fillStyle = C.nucleo; x.fill(); for (let g = 0; g < 4; g++) { x.globalAlpha = v * lim(est * 4 - g); bola(x, a + 10 + (g % 2) * 20, b - 11 + (g >> 1) * 22, 6, C.gluc); } x.restore(); } }
  const sup = suelo - (capas - 1) * alto * mz(.8, 1, est) - 32;
  /* lactobacilos: una alfombra que cierra el paso */
  for (let k = 0; k < 34; k++) { const op = lim(lac * 34 - (k * 7) % 34); if (!op) continue; const a = 20 + (k % 12) * 58 + (k / 12 | 0) * 22, b = sup - 14 - (k / 12 | 0) * 26 + Math.sin(t * 1.1 + k) * 3 - (1 - op) * 60; bacilo(x, a, b, .16 * Math.sin(k * 3 + t * .4), 20, 7, C.lacto, op, claro ? '#fff' : '#06201b'); }
  /* E. coli: rebotan contra el escudo o se pegan */
  for (let k = 0; k < 22; k++) {
    const pega = lim(col * 22 - k), v = .10 + .05 * az(k, 2), p = (t * v + az(k)) % 1, x0 = 700 - 70 * az(k, 3), dx = -60 - 520 * az(k, 4), tope = sup - (lac > .3 ? 118 : 30), alt = 120 + 90 * az(k, 6);
    const viv = k < 8 ? 1 : pega; if (viv < .02) continue; const reb = p < .5 ? sua(p * 2) : sua((1 - p) * 2), lx = x0 + dx * p * 1.1, ly = mz(alt, tope, reb);
    const px = 24 + (k * 101) % 640, py = sup - 13 - (k % 3) * 9; bacilo(x, mz(lx, px, sua(pega)), mz(ly, py, sua(pega)), mz(t * 1.2 + k, .3 * Math.sin(k), sua(pega)), 13, 7.5, C.bact, viv, C.bactB);
  }
  /* gotas de estrógeno */
  if (est > .05) for (let k = 0; k < 9; k++) { const p = (t * .12 + k / 9) % 1; x.globalAlpha = est * lim((1 - p) * 5); const a = 60 + ((k * 211) % 570), b = 840 - p * (840 - sup - 20); bola(x, a, b, 8, C.estro); x.globalAlpha = 1; }
  /* recuadro: célula de la vejiga con bacterias dentro */
  if (ic > .02) { x.save(); x.globalAlpha = lim(ic * 1.5); const e = mz(.7, 1, sua(ic)); x.translate(452, 270); x.scale(e, e); x.beginPath(); x.roundRect(-196, -150, 392, 300, 60); x.fillStyle = C.celula; x.fill(); x.lineWidth = 6; x.strokeStyle = C.borde; x.stroke(); x.beginPath(); x.ellipse(-104, 22, 48, 38, 0, 0, TAU); x.fillStyle = C.nucleo; x.fill(); for (let k = 0; k < 16; k++) bacilo(x, 58 + Math.cos(k * 2.4) * 25 * Math.sqrt(k + .4), 12 + Math.sin(k * 2.4) * 22 * Math.sqrt(k + .4), k + Math.sin(t + k) * .2, 11, 6.5, C.bact, lim(ic * 20 - k), C.bactB); x.restore(); rotulo(x, 'célula de la vejiga', 452, 154, { al: 'center', op: ic }); }
  /* pH */
  const ph = mz(5.5, 3.8, lac), f = lim((ph - 3.5) / 2.5), g = x.createLinearGradient(20, 0, 320, 0); g.addColorStop(0, C.lacto); g.addColorStop(.5, C.gluc); g.addColorStop(1, C.rojo); x.fillStyle = g; x.fillRect(20, 62, 300, 20); x.beginPath(); x.moveTo(20 + 300 * f, 88); x.lineTo(8 + 300 * f, 112); x.lineTo(32 + 300 * f, 112); x.closePath(); x.fillStyle = C.tinta; x.fill(); rotulo(x, 'pH ' + (s.num > .5 ? ph.toFixed(1).replace('.', ',') : 'ácido'), 20, 34, { libre: 1, s: 32, p: 700 });
  rotulo(x, 'lactobacilos', 24, sup - 112, { op: lim(lac * 2 - 1), c: C.lacto }); rotulo(x, 'E. coli', 654, sup - 262, { al: 'right', op: lim(1 - col * 2), c: claro ? C.bact : '#ff8a68' }); rotulo(x, 'E. coli', 24, sup - 62, { op: lim(col * 2 - 1), c: claro ? C.bact : '#ff8a68' });
  rotulo(x, 'estrógeno', 654, 838, { op: est, al: 'right', c: C.estro, s: 26 });
}

/* ---------- la primera hora: un reloj con cuatro tareas que se solapan ---------- */
const ARO = [[0, 1], [.07, .27], [.2, .42], [.3, .55]];
function reloj(x, s, t) {
  const cx = 340, cy = 430, a0 = -Math.PI / 2; bola(x, cx, cy, 306, claro ? 'rgba(255,255,255,.85)' : 'rgba(9,16,16,.72)'); x.beginPath(); x.arc(cx, cy, 306, 0, TAU); x.lineWidth = 4; x.strokeStyle = C.guia; x.stroke();
  for (let k = 0; k < 60; k++) { const g = a0 + k / 60 * TAU, r = k % 5 ? 296 : 286; x.beginPath(); x.moveTo(cx + Math.cos(g) * r, cy + Math.sin(g) * r); x.lineTo(cx + Math.cos(g) * 303, cy + Math.sin(g) * 303); x.lineWidth = k % 5 ? 2 : 5; x.strokeStyle = C.suave; x.stroke(); }
  ARO.forEach((q, k) => { const r = 258 - k * 46, v = sua(s['a' + k]); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.lineWidth = 34; x.strokeStyle = C.guia; x.globalAlpha = .5; x.stroke(); x.globalAlpha = 1; if (v < .01) return; const fin = k ? q[1] : mz(.12, 1, sua(s.t)), A = a0 + q[0] * TAU, B = A + (fin - q[0]) * TAU * v; x.beginPath(); x.arc(cx, cy, r, A, B); x.lineCap = 'butt'; x.strokeStyle = C.aros[k]; x.stroke(); const n = [cx + Math.cos(A) * r, cy + Math.sin(A) * r]; bola(x, n[0], n[1], 23, claro ? '#fff' : '#0b1412'); bola(x, n[0], n[1], 19, C.aros[k]); rotulo(x, String(k + 1), n[0], n[1], { al: 'center', libre: 1, s: 26, p: 760, c: claro ? '#fff' : '#0b1412' }); });
  const g = a0 + s.t * TAU; x.beginPath(); x.moveTo(cx - Math.cos(g) * 26, cy - Math.sin(g) * 26); x.lineTo(cx + Math.cos(g) * 282, cy + Math.sin(g) * 282); x.lineWidth = 7; x.lineCap = 'round'; x.strokeStyle = C.tinta; x.stroke(); bola(x, cx, cy, 13, C.tinta);
  rotulo(x, '60 min', cx, 88, { al: 'center', s: 34, p: 720, c: s.t > .97 ? C.rojo : C.tinta }); rotulo(x, 'Esquema: tareas solapadas, sin escala de tiempo', cx, 792, { al: 'center', s: 26, p: 500, c: C.suave, libre: 1 });
}

const TIPO = { rinon, mucosa, reloj }; let act = null;
function pinta(t) { const { cv, x, tipo, s } = act; x.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); x.clearRect(0, 0, W, H); TIPO[tipo](x, s, t); }
function bucle(ahora) {
  if (!act || !act.cv.isConnected) { act = null; return; } requestAnimationFrame(bucle); if (ahora - act.prev < 14) return;
  const d = Math.min(.1, (ahora - act.prev) / 1000); act.prev = ahora; const a = act;
  for (const k in a.meta) { const v = a.meta[k] - a.s[k], paso = d / (k === 'jj' ? 2.4 : k === 't' ? 2.2 : 1.7); a.s[k] = Math.abs(v) <= paso ? a.meta[k] : a.s[k] + Math.sign(v) * paso; }
  pinta(ahora / 1000);
}
/* cv lienzo · an definición de la escena · n paso · mov animar el cambio · quieto dibujar un solo fotograma */
function paso(cv, an, n, mov, quieto) {
  const [tipo, E, de] = an, meta = { ...E[Math.min(n, E.length - 1)] }, nuevo = !act || act.cv !== cv;
  if (nuevo) act = { cv, x: cv.getContext('2d'), tipo, s: { ...(mov && de ? de : meta) }, prev: performance.now() }; act.meta = meta; if (!mov) act.s = { ...meta };
  if (quieto) return pinta(3); pinta(act.prev / 1000); if (nuevo) requestAnimationFrame(bucle);
}
const lienzo = txt => `<canvas class="anim" width="1020" height="1290" role="img" aria-label="${txt}"></canvas>`;
return { paso, lienzo };
})();
