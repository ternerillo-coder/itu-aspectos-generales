/* Lo que comparten «La guardia» y «El juicio»: escala, teclas, notas del profesor y ayuda. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], Q = new URLSearchParams(location.search);
const calma = () => document.body.classList.contains('calma'); let pv = null, ta;
document.body.classList.toggle('calma', Q.has('calma') || matchMedia('(prefers-reduced-motion: reduce)').matches);
const aviso = t => { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(ta); ta = setTimeout(() => a.classList.remove('on'), 2200); };
function notas(lin) { if (!pv || pv.closed) return; const d = pv.document; d.body.innerHTML = ''; for (const [t, s] of lin) { const e = d.createElement('p'); e.textContent = t; e.style.cssText = s || 'font-size:27px;line-height:1.45'; d.body.append(e); } }
const talla = () => { $('#esc').style.transform = `scale(${Math.min(innerWidth / 1600, innerHeight / 900)})`; }; addEventListener('resize', talla); talla();
let rt; addEventListener('mousemove', () => { document.body.classList.remove('sinraton'); clearTimeout(rt); rt = setTimeout(() => document.body.classList.add('sinraton'), 2000); });
function mandos({ sig, ant, num, letra, ini, notas: nn }) {
  const abre = () => { pv = window.open('', 'notas-caso', 'width=900,height=700'); if (!pv) return aviso('El navegador ha bloqueado la ventana de notas'); pv.document.title = 'Notas'; pv.document.body.style.cssText = 'background:#111;color:#f3eee3;font-family:sans-serif;padding:24px;white-space:pre-line'; nn(); };
  addEventListener('keydown', ev => { const k = ev.key; if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (['ArrowRight', 'PageDown', ' ', 'Enter', 'ArrowDown'].includes(k)) { ev.preventDefault(); if (!ev.repeat) sig(); } else if (['ArrowLeft', 'PageUp', 'ArrowUp', 'Backspace'].includes(k)) { ev.preventDefault(); if (!ev.repeat) ant(); } else if (k === 'Home') ini(); else if (/^[1-9]$/.test(k)) { if (!ev.repeat) num(+k); }
    else switch (k.toLowerCase()) { case 'p': abre(); break; case 'f': document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); break; case 'a': document.body.classList.toggle('calma'); aviso(calma() ? 'Sin movimiento' : 'Con movimiento'); break; case 'b': document.body.classList.toggle('apaga'); break; case 'h': $('#ayuda').classList.toggle('on'); break; default: letra?.(k.toLowerCase(), ev); } });
  $('#esc').addEventListener('click', sig);
}
const DATO = (rojo, claro) => `<div class="dt e2 e"><i style="width:320px;background:${claro}"></i><b>8,8 %</b>si se drena</div><div class="dt e3 e"><i style="width:698px;background:${rojo}"></i><b style="color:${rojo}">19,2 %</b>si no se drena</div>`;
