/* El último antibiótico: motor de la presentación.
   Cada pantalla es una función de (escena, paso): avanzar, volver y saltar llegan siempre al mismo estado. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const url = location.search + location.hash;
const PIDE = matchMedia('(prefers-reduced-motion:reduce)').matches;
const CALMA = /calma/.test(url) || (() => { try { return localStorage.getItem('ua-calma') === '1'; } catch { return false; } })();
if (CALMA) document.documentElement.classList.add('calma');
const BAJA = /baja/.test(url), FIJA = /fija/.test(url);
const { ESC, BARRA, ANTIB, CORTOS } = window.GUION, IMG = window.IMG;
const stage = $('#stage'), ui = $('#ui'), hud = $('#hud'), sub = $('#sub'), cv = $('#cv'), cv2 = $('#cv2'), velo = $('#velo');
const suave = (d, k) => 1 - Math.exp(-d * k);
/* luz de la imagen: [gamma, suelo]. 0 sala a oscuras, 1 aula normal, 2 proyector flojo. Tecla L */
const CLARO = document.documentElement.classList.contains('claro'), LUZ = CLARO ? [[1.15, .02], [1.4, .05], [1.75, .09]] : [[1, 0], [1.3, .1], [1.65, .17]]; let nivelLuz = (() => { try { const v = localStorage.getItem('ua-luz'); return v === null ? 1 : Math.min(2, Math.max(0, +v || 0)); } catch { return 1; } })();
function ponLuz() { document.documentElement.dataset.luz = nivelLuz; if (rend) for (const u of [foto.u, post.u]) u.br.value.set(...(CLARO && u === post.u ? [[1, 0], [1.1, 0], [1.3, .03]] : LUZ)[nivelLuz]); }
const guarda = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };
const lee = k => { try { return localStorage.getItem(k); } catch { return null; } };

/* ---------- fotografía con profundidad ---------- */
const FRAG = `precision highp float;varying vec2 v;
uniform vec2 br;uniform float vi,des;uniform sampler2D a,b,da,db;uniform vec4 ca,cb;uniform vec4 ga,gb;uniform vec3 fa,fb;
uniform float t,rw,dk,lado,red,fade,mz,sp,fl,mov,tipo,dir;uniform vec2 der;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
vec3 desenf(sampler2D i,vec2 u,float bl){if(bl<.012)return texture2D(i,u,-.6).rgb;vec3 s=vec3(0.);float w=0.;
 for(int k=0;k<20;k++){float f=float(k),r=sqrt((f+.5)/20.)*bl*.03,an=f*2.39996;vec3 c=textureLod(i,u+vec2(cos(an),sin(an)*1.7778)*r,bl*3.6).rgb;float q=1.+3.*dot(c,c);s+=c*q;w+=q;}return s/w;}
/* c: centro x,y, zoom y espejo; g: brillo, saturación, gris; f: desenfoque, cambio de foco, plano enfocado */
vec3 foto(sampler2D i,sampler2D d,vec4 c,vec4 g,vec3 f,vec2 s){
 vec2 o=(s-.5)/c.z;o.x*=c.w;vec2 q=c.xy+o;float z=0.;
 for(int k=0;k<2;k++){z=texture2D(d,vec2(q.x,1.-q.y)).r;q=c.xy+o-(z-.4)*(der+o*min(.12,.09*(c.z-1.)));}
 q=clamp(q,.001,.999);vec2 u=vec2(q.x,1.-q.y);vec3 r;
 if(rw>0.){float e=rw*.012;r=vec3(texture2D(i,u+vec2(e,0)).r,texture2D(i,u).g,texture2D(i,u-vec2(e,0)).b);}
 else r=desenf(i,u,max(f.x,f.y*abs(z-f.z)));
 vec3 H=vec3(0.),A=vec3(0.);
 for(int k=0;k<6;k++){float an=float(k)*1.0472+.4;H+=textureLod(i,u+vec2(cos(an),sin(an)*1.7778)*.022,4.6).rgb;A+=textureLod(i,u+vec2((float(k)-2.5)*.055,0.),5.).rgb;}
 r+=(1.-g.w)*(max(H/6.-.3,0.)*vec3(.5,.3,.2)+max(A/6.-.42,0.)*vec3(.10,.17,.24));
 r*=g.x;float l=dot(r,vec3(.3,.59,.11));r=mix(vec3(l),r,g.y);r=mix(r,vec3(l)*vec3(.92,1.,1.03),g.z);
 return r;}
/* muestra ligera para los cambios de plano */
vec3 rap(sampler2D i,sampler2D d,vec4 c,vec4 g,vec2 s,float lod){vec2 o=(s-.5)/c.z;o.x*=c.w;vec2 q=c.xy+o;float z=texture2D(d,vec2(q.x,1.-q.y)).r;q-=(z-.4)*(der+o*min(.12,.09*(c.z-1.)));
 q=clamp(q,.001,.999);vec3 r=textureLod(i,vec2(q.x,1.-q.y),lod).rgb*g.x;float l=dot(r,vec3(.3,.59,.11));return mix(vec3(l),r,g.y);}
float ruido(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float sua(float x){return x*x*x*(x*(x*6.-15.)+10.);}
vec3 cambio(vec2 s){float p=mz,e=sua(p),k=4.*p*(1.-p),gz=h(s*vec2(1600.,900.)+t)-.5;vec3 c=vec3(0.);
 if(tipo<1.5){ /* 1 barrido: la cámara gira de un plano al siguiente */
  for(int n=0;n<9;n++){float X=(dir>0.?s.x:1.-s.x)+e+(float(n)-4.+gz)*.022*k;vec2 q=vec2(X<1.?X:X-1.,s.y);if(dir<0.)q.x=1.-q.x;c+=X<1.?rap(b,db,cb,gb,q,k*3.2):rap(a,da,ca,ga,q,k*3.2);}
  return mix(c/9.,foto(a,da,ca,ga,fa,s),smoothstep(.86,1.,p));}
 if(tipo<2.5){ /* 2 empuje: atraviesa la imagen */
  float w=smoothstep(.34,.62,p);vec2 o=s-vec2(.62,.45);for(int n=0;n<9;n++){float j=1.-((float(n)+.5+gz)/9.)*.20*k;c+=mix(rap(b,db,cb,gb,vec2(.62,.45)+o*j/(1.+.9*e),k*2.),rap(a,da,ca,ga,vec2(.62,.45)+o*j*(1.+.35*(1.-e)),k*2.),w);}
  return mix(c/9.*(1.+.35*k),foto(a,da,ca,ga,fa,s),smoothstep(.86,1.,p));}
 vec3 A=foto(a,da,ca,ga,vec3(tipo>4.5&&tipo<5.5?(1.-smoothstep(.35,1.,p)):fa.x,fa.yz),s),B=foto(b,db,cb,gb,vec3(tipo>4.5&&tipo<5.5?smoothstep(0.,.55,p):fb.x,fb.yz),s);
 if(tipo<3.5){ /* 3 colonias: la imagen nueva crece como un cultivo */
  vec2 q=s*vec2(16.,9.)*.42;float m=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=floor(q)+vec2(x,y);vec2 o=g+.5+.42*vec2(h(g)-.5,h(g+7.)-.5)*2.;m=min(m,length(q-o)+h(g+3.)*.55);}
  m+=(ruido(s*vec2(60.,34.))-.5)*.16+(ruido(s*vec2(190.,107.))-.5)*.07;float f=e*1.75-m;float w=smoothstep(0.,.05,f);
  return mix(B*(1.-.35*k),A,w)+vec3(1.,.66,.30)*(smoothstep(.10,.0,abs(f-.02))*.75+smoothstep(.0,.35,f)*(1.-smoothstep(.0,.5,f))*.25)*smoothstep(0.,.12,p)*(1.-smoothstep(.8,1.,p));}
 if(tipo<4.5){ /* 4 fuga de luz */
  float x=dir>0.?s.x:1.-s.x,f=-.45+1.9*e,j=x-f+.10*sin(s.y*4.+t);float w=smoothstep(.10,-.10,j);
  return mix(B,A,w)+vec3(1.,.62,.27)*exp(-j*j*16.)*.75*k+vec3(1.,.9,.7)*exp(-j*j*90.)*.45*k;}
 if(tipo<5.5)return mix(B,A,smoothstep(.36,.64,p))*(1.+.25*k); /* 5 el foco se pierde y vuelve */
 /* 6 corte eléctrico */
 float f=floor(t*30.),y=floor(s.y*mix(9.,26.,h(vec2(f,3.))));float z=h(vec2(y,f)),on=step(z,p*1.25-.05);vec2 u=vec2(s.x+(h(vec2(f,y))-.5)*.13*k*step(.45,z),s.y);
 vec3 N=vec3(rap(a,da,ca,ga,u+vec2(.012*k,0.),0.).r,rap(a,da,ca,ga,u,0.).g,rap(a,da,ca,ga,u-vec2(.012*k,0.),0.).b);
 return mix(mix(B,N,on),A,smoothstep(.8,1.,p))*(1.+.6*k*step(.8,h(vec2(f,1.))));}
float mota(vec2 s,float e,float k){vec2 p=s*vec2(16.,9.)*e+vec2(t*.05*k,-t*.03*k+sin(t*.2+e)*.2);vec2 c=floor(p);float n=h(c+e);
 vec2 q=fract(p)-.5-.32*vec2(sin(t*.3+n*40.),cos(t*.23+n*70.));return step(.72,n)*smoothstep(.055,.0,length(q))*(.4+.6*sin(t*.7+n*90.));}
void main(){vec2 s=v;s.y=1.-s.y;s.x+=des*(1.-sp);
 if(rw>0.){float b=step(.86,h(vec2(floor(s.y*38.),floor(t*22.))));s.x+=rw*(b*(h(vec2(floor(t*22.),floor(s.y*38.)))-.5)*.16+sin(s.y*60.+t*50.)*.002);s.y=mix(s.y,fract(s.y+t*.9),step(.75,rw)*step(.8,h(vec2(floor(t*9.),1.))));}
 vec3 c;float reg=0.;
 if(sp>0.){float x=1.-sp*.5;
  vec2 sa=vec2(s.x+.5*sp*.5,s.y),sb=vec2(s.x-.25,s.y);
  if(s.x<x)c=foto(a,da,ca,ga,fa,sa)*mix(vec3(1.),vec3(1.25,.62,.55),sp);else c=foto(b,db,cb,gb,fb,sb)*mix(vec3(1.05,1.02,.92),vec3(1.),gb.w);
  c+=vec3(1.,.93,.8)*sp*(.9*smoothstep(.0016,0.,abs(s.x-x))+.10*smoothstep(.05,0.,abs(s.x-x)));
 }else{if(mz<1.&&tipo>.5)c=cambio(s);else c=foto(a,da,ca,ga,fa,s);
  if(mz<1.&&tipo<.5){vec3 p=foto(b,db,cb,gb,fb,s);float l=dot(c,vec3(.33));float m=smoothstep(0.,1.,clamp(mz*1.7-(1.-clamp(l*1.6,0.,1.))*.7,0.,1.));c=mix(p,c,m);}}
 float l=dot(c,vec3(.3,.59,.11)),bl=mix(gb.w,ga.w,mz);
 c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.35);c+=vec3(-.012,.004,.010)*(1.-smoothstep(0.,.45,l));c*=mix(vec3(1.),vec3(1.05,1.,.93),smoothstep(.35,.9,l)*(1.-bl));
 c+=mov*vec3(1.,.86,.66)*(mota(s,1.,1.)*.10+mota(s+.37,1.9,1.6)*.06)*(.25+smoothstep(.04,.5,l));
 float x=lado>0.?1.-s.x:s.x;c*=fl;c*=1.-dk*(1.-smoothstep(.34,.80,x))*.9*(1.-sp);c*=1.-.35*vi*smoothstep(.55,1.,s.y);
 vec2 w=s-.5;c*=1.-smoothstep(.15,.95,dot(w,w)*2.)*.6*vi;c=mix(c,c*vec3(1.5,.62,.55),red*(1.-sp*bl*step(1.-sp*.5,s.x)));
 float gr=h(floor(s*vec2(1100.,619.))+floor(t*24.*mov)*vec2(7.3,3.1))-.5;c+=gr*(.05*(1.-.6*l)+.12*rw);c+=rw*.06*step(.5,fract(s.y*220.));
 c=pow(max(c,0.),vec3(1./br.x));c=br.y*vec3(.65,1.,.95)+c*(1.-br.y);gl_FragColor=vec4(c*fade,1.);}`;

class Foto {
  constructor() {
    const { Nt, dt, Tn, Gn, ii, de, C } = M, V4 = () => ({ x: .5, y: .5, z: 1.05, w: 1, set(...q) { [this.x, this.y, this.z, this.w] = q; } });
    this.cache = new Map();
    const u = this.u = { t: 0, rw: 0, dk: 1, lado: -1, red: 0, fade: 1, mz: 1, sp: 0, vi: CLARO ? 0 : 1, des: 0, fl: 1, mov: CALMA ? 0 : 1, tipo: 0, dir: 1 };
    for (const k in u) u[k] = { value: u[k] };
    for (const k of ['a', 'b', 'da', 'db']) u[k] = { value: null };
    for (const k of ['ca', 'cb', 'ga', 'gb']) u[k] = { value: [0, 0, 1, 1] };
    for (const k of ['fa', 'fb']) u[k] = { value: new C(0, 0, 0) };
    u.der = { value: new de() }; u.br = { value: new de(...LUZ[nivelLuz]) };
    this.escena = new ii(); this.cam = new Gn();
    const m = new dt(new Tn(2, 2), new Nt({ uniforms: u, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FRAG, depthTest: false, depthWrite: false }));
    m.material.toneMapped = false; m.frustumCulled = false; this.escena.add(m);
    this.act = null; this.ant = null; this.dkT = 1; this.redT = 0; this.spT = 0;
  }
  tex(k) {
    if (this.cache.has(k)) { const t = this.cache.get(k); this.cache.delete(k); this.cache.set(k, t); return t; }
    const una = (img, mip) => { const t = new M.Ct(img); if (mip) { t.minFilter = M.Kt; t.generateMipmaps = true; } else { t.minFilter = 1006; t.generateMipmaps = false; } t.needsUpdate = true; return t; };
    const t = { i: una(IMG[k].img, 1), d: una(IMG[k].dep, 0) };
    this.cache.set(k, t);
    if (this.cache.size > 9) for (const [q, w] of this.cache) if (q !== this.act?.k && q !== this.ant?.k && q !== k) { w.i.dispose(); w.d.dispose(); this.cache.delete(q); break; }
    return t;
  }
  capa(k, o) {
    const g = IMG[k].g || [1, 1];
    const cl = IMG[k].cl, enc = p => centra(k, p, o.der);
    return { k, cl, c: enc(o.de || o.a), a: enc(o.a || o.de), v: (o.v ?? .12) * 1.7, w: o.flip ? -1 : 1, g: [g[0] * (cl ? 1.03 : CLARO ? Math.max(.95, o.luz ?? 1) * ({ pasillo: 1.7, frasco1: 1.45, petri: 1.35, mesilla: 1.5, andres: 1.35, manuel: 1.25 }[k] || 1.08) : o.luz ?? 1), g[1], o.gris || 0, cl ? 1 : 0], bl: o.blur || 0, blT: o.blur || 0, rk: o.rack && !CALMA ? 1 : 0, fz: 0 };
  }
  /* tr: tipo de cambio de plano; 0 = sin animación */
  muestra(k, o = {}, tr = 'funde') {
    const N = { funde: [0, 1], barrido: [1, .8], empuje: [2, .85], colonia: [3, 1.7], luz: [4, 1.25], foco: [5, 1.3], corte: [6, .5] }, [tipo, seg] = N[tr] || [0, 1];
    this.ant = this.act && { ...this.act, c: [...this.act.c], a: [...this.act.a] }; this.act = this.capa(k, o);
    const ya = !this.ant || !tr || CALMA; this.u.mz.value = ya ? 1 : 0; this.vel = 1 / seg; this.u.tipo.value = tipo; this.u.dir.value = o.der ? -1 : 1;
    this.dkT = CLARO ? 0 : o.osc ?? 1; this.redT = o.rojo || 0; this.u.lado.value = o.der ? 1 : -1; this.spT = 0; this.u.sp.value = 0;
    if (ya) { this.u.dk.value = this.dkT; this.u.red.value = this.redT; }
  }
  /* cada avance empuja un poco la cámara */
  late() { if (!this.act || CALMA) return; const c = this.act; c.a[2] *= 1.035; c.v = Math.max(c.v, .5); }
  parte(on, k, o, ya) { if (on && !this.spT) { this.ant = this.capa(k, o); this.u.mz.value = 1; } this.spT = on ? 1 : 0; if (ya || CALMA) this.u.sp.value = this.spT; }
  corte(c) { if (!this.act || !c) return; this.muestra(this.act.k, { de: [c[0], c[1], c[2] * .94], a: [c[0], c[1], c[2] * 1.06], v: .2 }, 'empuje'); return; this.act.c = [...c]; this.act.a = [c[0], c[1], c[2] * 1.06]; this.act.v = .25; }
  update(d, t) {
    const u = this.u, q = CALMA; u.t.value = t % 100;
    u.red.value += (this.redT * (q ? .8 : .6 + .4 * Math.sin(t * 3.6)) - u.red.value) * Math.min(1, d * 4);
    u.dk.value += (this.dkT - u.dk.value) * suave(d, 2.2); u.mz.value = Math.min(1, u.mz.value + d * this.vel); u.sp.value += (this.spT - u.sp.value) * suave(d, 2.6); if (u.sp.value < .003) u.sp.value = 0;
    const p = this.act.k === 'pasillo' && !q ? Math.max(0, Math.sin(t * .9) * Math.sin(t * 2.3) - .72) * (this.act.cl ? .5 : 1.6) : 0; u.fl.value += (1 - p - u.fl.value) * Math.min(1, d * 14);
    u.des.value += ((this.desT || 0) - u.des.value) * suave(d, 5); u.der.value.set(q ? 0 : .013 * Math.sin(t * .42), q ? 0 : .006 * Math.cos(t * .33));
    const pon = (c, S) => {
      const s = q ? 1 : suave(d, c.v * 1.6); for (let i = 0; i < 3; i++) c.c[i] += (c.a[i] - c.c[i]) * s;
      c.bl += (c.blT - c.bl) * suave(d, 2.6); c.rk += (0 - c.rk) * suave(d, 1.3); if (c.rk < .02) c.rk = 0;
      if (!q) c.a[2] += .0035 * d; const o = q ? 0 : .0042 / c.c[2], z = Math.max(1.035, c.c[2] + (q ? 0 : .006 * Math.sin(t * .16))), m = .5 / z + .004;
      const mx = this.spT ? .25 / z + .004 : m, x = Math.min(1 - mx, Math.max(mx, c.c[0] + o * (Math.sin(t * .53) + .6 * Math.sin(t * .91 + 1)))), y = Math.min(1 - m, Math.max(m, c.c[1] + o * (Math.cos(t * .47) + .5 * Math.sin(t * 1.13))));
      const T = this.tex(c.k); u[S].value = T.i; u['d' + S].value = T.d; u['c' + S].value = [x, y, z, c.w]; u['g' + S].value = c.g; u['f' + S].value.set(c.bl, c.rk, c.fz);
    };
    pon(this.act, 'a'); pon(this.ant || this.act, 'b');
  }
}

/* ---------- sonido sintetizado, apagado de inicio ---------- */
const Son = {
  on: false, ac: null, lat: 0,
  activa() {
    this.on = !this.on;
    if (this.on && !this.ac) {
      const ac = this.ac = new (window.AudioContext || window.webkitAudioContext)(), g = this.g = ac.createGain(); g.gain.value = 0; g.connect(ac.destination);
      const z = this.zum = ac.createGain(); z.gain.value = .5; z.connect(g);
      for (const [f, a] of [[55, .10], [82.4, .05], [110.3, .03]]) { const o = ac.createOscillator(), k = ac.createGain(); o.frequency.value = f; k.gain.value = a; o.connect(k).connect(z); o.start(); }
      const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), D = b.getChannelData(0); for (let i = 0; i < D.length; i++) D[i] = Math.random() * 2 - 1;
      this.ruido = b; n.buffer = b; n.loop = true; const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 220; const k = ac.createGain(); k.gain.value = .12; n.connect(fl).connect(k).connect(z); n.start();
    }
    if (this.ac) { this.ac.resume(); this.g.gain.setTargetAtTime(this.on ? .8 : 0, this.ac.currentTime, .2); }
    aviso(this.on ? 'Sonido activado' : 'Sonido apagado');
  },
  nota(f, d, a, tipo = 'sine', f2) { if (!this.on) return; const t = this.ac.currentTime, o = this.ac.createOscillator(), g = this.ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(this.g); o.start(t); o.stop(t + d + .05); },
  soplo(d, f0, f1, a) { if (!this.on) return; const t = this.ac.currentTime, n = this.ac.createBufferSource(), fl = this.ac.createBiquadFilter(), g = this.ac.createGain(); n.buffer = this.ruido; n.loop = true; fl.type = 'bandpass'; fl.Q.value = 1.2; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(.0008, t); g.gain.exponentialRampToValueAtTime(a, t + d * .85); g.gain.linearRampToValueAtTime(0, t + d); n.connect(fl).connect(g).connect(this.g); n.start(t); n.stop(t + d + .05); },
  golpe() { this.nota(74, .5, .5, 'sine', 38); }, bip() { this.nota(880, .11, .05); }, bien() { this.nota(523, .9, .07); setTimeout(() => this.nota(784, 1.1, .06), 130); }, mal() { this.nota(140, .8, .16, 'triangle', 82); },
  pulso(ppm) { clearInterval(this.lat); if (ppm && !CALMA) this.lat = setInterval(() => this.bip(), 60000 / ppm); },
  callar(s) { if (this.on) this.g.gain.setTargetAtTime(s ? 0 : .8, this.ac.currentTime, .05); }
};

/* ---------- estado ---------- */
let foto, micro, post, rend = null, plano = 'foto', i = 0, n = 0, ultimo = 0, extra = lee('ua-extra') === '1', luz = false;
let T = [], ops = 1, opsT = 1, pend = null, res = 1, lento = 0, cuadros = 0, vivo = null;
const luego = (ms, f) => T.push(setTimeout(f, ms));
const limpia = () => { T.forEach(clearTimeout); T = []; clearInterval(vivo); vivo = null; };
const visible = e => e && (extra || !e.x);
const pasos = e => e.voto ? (e.g ? (e.debate ? 3 : 2) : 1) : e.preg ? e.preg.filter(q => q[2]).length + 1 : typeof e.n === 'function' ? e.n(zona()) : e.n || 1;
const salta = (de, d) => { let k = de + d; while (ESC[k] && !visible(ESC[k])) k += d; return ESC[k] ? k : -1; };
const previsto = k => { let s = 0; for (let j = 0; j < k; j++) if (visible(ESC[j])) s += ESC[j].s; return s; };
const mmss = s => (s < 0 ? '-' : '') + Math.floor(Math.abs(s) / 60) + ':' + String(Math.floor(Math.abs(s) % 60)).padStart(2, '0');
let ini = +lee('ua-ini') || 0; if (Date.now() - ini > 3 * 36e5) { ini = 0; guarda('ua-votos', null); }
/* lo que vota la clase: una letra por votación. La zona es función de los votos ya resueltos, así que volver atrás la deja igual */
let votos = {}; try { votos = JSON.parse(lee('ua-votos')) || {}; } catch {}
function zona(hasta = ESC.length) {
  const v = BARRA[0].slice(), causa = []; let hay = false;
  for (let j = 0; j < hasta; j++) { const e = ESC[j], d = e.ef && votos[e.id]; if (!d || !visible(e)) continue; hay = true; (e.ef[d] || []).forEach((s, k) => { const a = v[k]; v[k] = Math.min(k === 7 ? 2 : 3, a + s); if (a < 3 && v[k] >= 3) causa[k] = e.de; }); }
  return { v, causa, hay, quedan: v.filter(s => s < 3).length };
}
/* constantes de partida del debate: sistólica, diastólica, frecuencia, lactato y caída de la sistólica */
const VIV = e => Array.isArray(e.vivo) ? e.vivo : [104, 62, 118, 2.8, 28];
const tituloZona = (a, b) => { const p = CORTOS.filter((_, k) => a.v[k] < 3 && b.v[k] >= 3); return 'Vuestra zona: ' + (p.length > 1 ? `perdéis ${p.length} antibióticos` : p.length ? 'perdéis ' + p[0].toLowerCase() : a.v.some((s, k) => b.v[k] > s) ? 'suben las resistencias' : 'sin cambios'); };
const porVotar = e => e.voto && e.id && (!e.g || n < pasos(e) - 1);
function vota(l) { const e = ESC[i]; if (!porVotar(e) || !e.o[l]) return false; votos[e.id] = l; guarda('ua-votos', JSON.stringify(votos)); marcaVoto(); notas(); return true; }
function marcaVoto() {
  const e = ESC[i], l = votos[e.id], ver = !!e.g && n === pasos(e) - 1; $$('.opt', ui).forEach(o => o.classList.toggle('clase', o.dataset.l === l)); if (ver || !l) return; const a = e.antes && votos[e.antes];
  if (!(e.debate && n === 1)) $('.hands span', ui).textContent = a ? `Al empezar, ${a}. Ahora, ${l}.` : `Habéis votado ${l}`;
}
const real = () => ini ? (Date.now() - ini) / 1000 : 0;

/* ---------- fondo ---------- */
function pintaFondo(b, tr) {
  if (b.m) { if (micro) { micro.set(b.m, b.o || {}); micro.view(b.v[0], b.v[1], [b.v[0][0] + 4, b.v[0][1] + 10, b.v[0][2] + 14]); micro.nivel = b.nivel || 0; } plano = 'micro'; }
  else { foto && foto.muestra(b.k, b, plano === 'micro' ? 0 : tr); plano = 'foto'; }
  stage.classList.toggle('mic', plano === 'micro'); stage.classList.toggle('mder', plano === 'micro' && !!b.der);
}
/* cl: foto clara; si es menor de 1, punto de la foto que va al centro de la ventana */
function centra(k, p, der) { const I = IMG[k] || {}, q = [...(p || [.5, .5, 1.05])]; if (I.cl < 1) { q[2] = Math.min(q[2], I.zm || 9); q[0] = I.cl + (der ? .22 : -.22) / q[2]; } return q; }
function fondo2d(b, b2) {
  const x = cv2.getContext('2d'); x.clearRect(0, 0, 1600, 900);
  const una = (b, x0, w) => { const k = b.m ? 'm_' + b.m : b.k, im = (IMG[k] || IMG.escudo).img, cl = (IMG[k] || {}).cl, c = b.m ? [.5, .5, 1.03] : centra(k, b.a || b.de, b.der), z = Math.max(1.02, c[2]), W = 1600 * z, H = 900 * z, cx = b.flip ? 1 - c[0] : c[0]; x.save(); x.beginPath(); x.rect(x0, 0, w, 900); x.clip(); x.filter = `brightness(${b.blur ? .45 : cl ? 1 : .85})${b.blur ? ' blur(14px)' : ''}`; const X = cl < 1 ? x0 + w / 2 - cx * W : Math.min(x0, Math.max(x0 + w - W, x0 + w / 2 - cx * W)), Y = Math.min(0, Math.max(900 - H, 450 - c[1] * H)); if (b.flip) { x.translate(2 * X + W, 0); x.scale(-1, 1); } x.drawImage(im, X, Y, W, H); x.restore(); };
  if (b2) { una(b, 0, 800); una(b2, 800, 800); } else una(b, 0, 1600);
  const g = x.createLinearGradient(b.der ? 1600 : 0, 0, b.der ? 0 : 1600, 0), o = b2 ? .3 : b.m ? .85 : .92 * (b.osc ?? 1); g.addColorStop(0, `rgba(5,8,7,${o})`); g.addColorStop(.4, `rgba(5,8,7,${o * .85})`); g.addColorStop(.8, 'rgba(5,8,7,0)'); if (!CLARO) { x.fillStyle = g; x.fillRect(0, 0, 1600, 900); }
}
/* versión clara: la foto vive en un visor que ocupa el hueco que deja el texto; el microscopio, toda la pantalla */
let hueco = null, marco, guia;
if (CLARO) {
  marco = document.createElement('div'); marco.id = 'marco'; guia = document.createElement('div'); guia.id = 'guia'; stage.append(marco, guia);
  const B = []; ESC.forEach(e => { if (!e.x) { const u = B[B.length - 1]; u && u.b === e.b ? u.s += e.s : B.push({ b: e.b, s: e.s }); } }); guia.innerHTML = B.map(q => `<i style="--p:${q.s}"></i>`).join(''); guia.B = B;
}
function mide() {
  ui.classList.add('medir'); const S = stage.getBoundingClientRect(), k = S.width / 1600; let a = 1600, z = 0;
  const caja = q => { if (q.width < 2 || q.height < 2) return; a = Math.min(a, (q.left - S.left) / k); z = Math.max(z, (q.right - S.left) / k); };
  const w = document.createTreeWalker(ui, 4), r = document.createRange(); while (w.nextNode()) if (w.currentNode.textContent.trim()) { r.selectNodeContents(w.currentNode); [...r.getClientRects()].forEach(caja); }
  $$('img,.anim,.tracto,.pend,.cien,.jars,.opt,.q,.ecg,.abg,.rng>div,.vac>div,.two .st,.lad .st,table', ui).forEach(e => caja(e.getBoundingClientRect())); ui.classList.remove('medir'); if (ESC[i].rebob) z = Math.max(z, 1110); hueco = [a, z];
}
function encuadra() {
  if (!CLARO || !hueco) return; const e = ESC[i], b = bgAct || e.bg, der = !!e.bg.der, y1 = stage.classList.contains('lleno') ? 856 : 706; let x0 = der ? 44 : hueco[1] + 56, x1 = der ? hueco[0] - 56 : 1556, y0 = 44;
  const todo = !!(b.m && rend), no = !todo && !e.parte && x1 - x0 < 240; if (e.parte) [x0, x1] = [44, 1556];
  if (todo) [x0, y0, x1] = [0, 0, 1600]; else if (no) x0 = der ? 44 : 1555, x1 = x0 + 1; const Y = todo ? 900 : y1, c = todo || no ? 0 : 44;
  $('#visor').style.clipPath = `polygon(${x0}px ${y0}px,${x1 - c}px ${y0}px,${x1}px ${y0 + c}px,${x1}px ${Y}px,${x0 + c}px ${Y}px,${x0}px ${Y - c}px)`;
  marco.classList.toggle('no', todo || no); $('#visor').classList.toggle('no', no); Object.assign(marco.style, { left: x0 + 'px', top: y0 + 'px', width: x1 - x0 + 'px', height: Y - y0 + 'px' });
  sub.style.setProperty('--an', (todo || no || e.parte ? 760 : Math.min(760, Math.max(430, x1 - x0 - (der ? 40 : -50)))) + 'px');
  const m = (x0 + x1) / 3200, d = (der ? .28 : .72) - m; if (foto) foto.desT = todo || no || e.parte ? 0 : Math.max(-x0 / 1600, Math.min(1 - x1 / 1600, d));
  let q = previsto(i) + e.s * (n + 1) / pasos(e); $$('i', guia).forEach((g, k) => { const v = Math.max(0, Math.min(1, q / guia.B[k].s)); q -= guia.B[k].s; g.style.setProperty('--v', v * 100 + '%'); });
}
let bgAct = null;
/* elige el cambio de plano según lo que cuenta la pantalla */
function plan(b, e) {
  if (b.tr) return b.tr; if (e.bg2 && b === e.bg2[1]) return 'empuje'; if (e.portada) return 'colonia'; if (e.idea) return 'foco'; if (e.rebob) return 'corte';
  if (e.voto || e.preg) return 'barrido'; return ['amanecer', 'sobre', 'blister', 'escudo', 'petri'].includes(b.k) ? 'luz' : 'empuje';
}
/* congela el último fotograma encima y lo retira con una animación: sirve para entrar y salir del microscopio y para el modo fijo */
function tapa(de, clase) { if (CALMA) return; const x = velo.getContext('2d'); x.clearRect(0, 0, 1600, 900); x.drawImage(de, 0, 0, 1600, 900); velo.className = ''; void velo.offsetWidth; velo.className = clase; }
velo.addEventListener('animationend', () => { velo.className = ''; });
let trP = 'funde';
function fondo(b, ya) {
  bgAct = b; const tr = ya ? 0 : plan(b, ESC[i]);
  if (!rend) { if (tr) tapa(cv2, b.m ? 'inmersion' : plano === 'micro' ? 'emersion' : tr); plano = b.m ? 'micro' : 'foto'; fondo2d(b); cv2.className = ''; void cv2.offsetWidth; cv2.className = 'deriva'; stage.classList.toggle('mic', false); return; }
  if (ya) { pend = null; opsT = 1; velo.className = ''; return pintaFondo(b, 0); }
  const micr = b.m || plano === 'micro'; pend = b; trP = tr; opsT = !micr && tr === 'negro' ? 0 : 1;
  if (b.m || plano === 'micro') Son.soplo(.8, b.m ? 300 : 1600, b.m ? 1800 : 260, .16); else if (tr === 'barrido' || tr === 'empuje') Son.soplo(.6, 500, 2200, .10);
}
function aFijo(motivo) { if (!rend) return; console.warn('Modo fijo:', motivo); rend = null; foto = micro = null; cv.style.display = 'none'; cv2.style.display = 'block'; const e = ESC[i]; fondo2d(e.bg, e.parte && n >= e.parte[0] ? { k: e.parte[1], ...e.parte[2] } : null); encuadra(); aviso('Modo ligero'); }

let t0 = performance.now(), prev = t0;
function bucle(ahora) {
  requestAnimationFrame(bucle);
  if (!rend || document.hidden || ahora - prev < 14) return;
  const ms = ahora - prev; prev = ahora; const d = Math.min(.1, ms / 1000), dl = Math.min(.6, ms / 1000), t = (ahora - t0) / 1000;
  ops += (opsT - ops) * suave(dl, opsT ? 4 : 11);
  if (pend && opsT && !pend.m && plano === 'foto') { pintaFondo(pend, trP); pend = null; }
  else if (pend && !opsT && ops < .06) { pintaFondo(pend, 0); pend = null; opsT = 1; }
  else if (pend && opsT) { const m = pend.m, mm = plano === 'micro' && m; plano === 'micro' ? post.render(rend, micro, t) : (foto.u.fade.value = 1, rend.render(foto.escena, foto.cam)); tapa(cv, mm ? 'empuje' : m ? 'inmersion' : 'emersion'); pintaFondo(pend, 0); pend = null; }
  if (plano === 'micro') {
    cv.style.opacity = ops; micro.update(d, t);
    const nv = micro.nivel || 0, f = micro.scene.fog.color, R = CLARO ? [[.50, .60, .66], [.64, .54, .52], [.70, .48, .44]][nv > 1 ? 2 : nv] : [[.071, .11, .035], [.16, .05, .03], [.24, .035, .028]][nv > 1 ? 2 : nv] || [.02, .02, .02];
    if (nv) { f.r += (R[0] - f.r) * suave(d, 1.2); f.g += (R[1] - f.g) * suave(d, 1.2); f.b += (R[2] - f.b) * suave(d, 1.2); } else f.copy(micro.fog0);
    micro.scene.background.copy(nv ? f : micro.bg0); post.render(rend, micro, t);
  } else { cv.style.opacity = 1; foto.u.fade.value = ops; foto.update(dl, t); rend.render(foto.escena, foto.cam); }
  if (++cuadros > 40 && !FIJA) { lento += ((ms > 70 ? 1 : 0) - lento) * .02; if (lento > .8) { lento = 0; cuadros = 0; if (res > .4) talla(res - .2); else aFijo('equipo lento'); } }
}
const talla = r => { res = r; if (rend) { rend.setPixelRatio(r); post.talla(1600 * r, 900 * r); } };

/* ---------- piezas ---------- */
$('#cells').innerHTML = CORTOS.map(a => `<div class="c"><span>${a}</span><div class="tubo"><u></u></div><s>S</s></div>`).join('');
let barAnt = null;
function barra(v, mal, titulo, mov) {
  hud.classList.toggle('mal', !!mal); $('#hud .hl b').textContent = titulo || (mal ? 'Si lo hacemos mal' : 'Si lo hacemos bien');
  $$('#cells .c').forEach((c, k) => { const s = Math.min(3, v[k]), sube = barAnt && s > barAnt[k]; $('u', c).style.width = [4, 34, 66, 100][s] + '%'; c.classList.toggle('R', s >= 3); $('s', c).textContent = s >= 3 ? 'R' : 'S'; c.classList.toggle('up', !!(mov && sube)); if (mov && sube) luego(3500, () => c.classList.remove('up')); });
  if (mov && mal) { Son.golpe(); tiembla(); } barAnt = v.slice();
}
function habla(txt, seg) { sub.innerHTML = `<span>${('«' + txt + '»').split(' ').map((p, k) => `<i style="animation-delay:${CALMA ? 0 : k * .1}s">${p}</i>`).join(' ')}</span>`; sub.classList.add('on'); }
function aviso(m) { const a = $('#aviso'); a.textContent = m; a.classList.add('on'); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove('on'), 2200); }

function construye(e) {
  if (e.voto) {
    const L = Object.keys(e.o);
    return `<div class="col vote ${e.debate ? 'deb' : ''}"><h2>${e.voto}</h2><div class="opts${L.length > 3 ? ' c4' : ''}">${L.map((l, k) => { const w = e.w ? e.w[k] : '', c = l === e.g ? 'bien' : w[0] === '~' ? 'casi' : 'mal'; return `<div class="opt ${c}" data-l="${l}" style="--d:${c === 'bien' ? .7 : .12 * k}s;--k:${k}"><b>${l}</b><span>${e.o[l]}${w ? `<small>${w.replace('~', '')}</small>` : ''}</span><em>${{ bien: '✓', casi: '~', mal: '✕' }[c]}</em></div>`; }).join('')}</div>
    <div class="hands"><span></span><i></i></div>${e.vivo ? `<div class="vit live"><div class="bad"><b id="lv0">${VIV(e).slice(0, 2).join('/')}</b>mmHg ↓</div><div class="bad"><b id="lv1">${VIV(e)[2]}</b>lpm ↑</div><div class="bad"><b id="lv2">${String(VIV(e)[3]).replace('.', ',')}</b>lactato, mmol/l ↑</div></div>` : ''}</div>`;
  }
  if (e.preg) return `<div class="ask"><h2>¿Qué le preguntaríais?</h2><p class="sm">Decidlo en voz alta. Tres respuestas lo deciden.</p>${e.preg.map(q => `<div class="q" style="--k:${e.preg.indexOf(q)}"><span>${q[0]}</span>${q[2] ? `<small>${q[2]}</small>` : ''}</div>`).join('')}</div>`;
  return typeof e.html === 'function' ? e.html(zona()) : e.html;
}
/* trocea los titulares: letras en los nombres, palabras en el resto */
function trocea(h, letras) {
  let k = 0; const anda = nodo => { for (const c of [...nodo.childNodes]) { if (c.nodeType === 1) { if (c.tagName !== 'BR') anda(c); continue; } if (c.nodeType !== 3) continue; const f = document.createDocumentFragment();
    c.textContent.split(/( +)/).forEach(w => { if (!w) return; if (/^ +$/.test(w)) return f.append(' '); const p = document.createElement('span'); p.className = 'pal'; (letras ? [...w] : [w]).forEach(q => { const s = document.createElement('span'); s.textContent = q; s.style.setProperty('--i', k++); p.append(s); }); f.append(p); }); c.replaceWith(f); } };
  h.classList.add(letras ? 'let' : 'pals'); anda(h);
}
/* los números corren desde un valor de partida (data-cu) hasta el que está escrito */
let cuentas = [];
const cierraCuentas = () => { cuentas.forEach(c => { cancelAnimationFrame(c.r); c.el.textContent = c.fin; }); cuentas = []; };
function cuenta(el, ms = 1100, espera = 250) {
  if (CALMA) return; const fin = el.textContent, N = /\d+(?:,\d+)?/g, de = el.dataset.cu.match(N).map(x => +x.replace(',', '.')), c = { el, fin }, t0 = performance.now() + espera; el.textContent = el.dataset.cu; cuentas.push(c);
  const f = () => { const p = Math.min(1, Math.max(0, (performance.now() - t0) / ms)), s = 1 - Math.pow(1 - p, 3); let k = 0; el.textContent = p >= 1 ? fin : fin.replace(N, m => { const a = +m.replace(',', '.'), v = de[k] + (a - de[k]) * s; k++; return v.toFixed((m.split(',')[1] || '').length).replace('.', ','); }); if (p < 1) c.r = requestAnimationFrame(f); }; f();
}
/* el mes gira hasta el del paciente */
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
function giraMes(w) { const z = MESES.indexOf(w.textContent); if (z < 0 || CALMA) return; for (let k = 5; k >= 0; k--) { const m = MESES[(z - k + 12) % 12]; luego((5 - k) * 110, () => { w.textContent = m; }); } }
stage.addEventListener('animationend', ev => { if (ev.target === stage) stage.classList.remove('temblor'); });
const tiembla = () => { if (CALMA) return; stage.classList.remove('temblor'); void stage.offsetWidth; stage.classList.add('temblor'); };
function vivas() {
  const a = performance.now(), V = VIV(ESC[i]); clearInterval(vivo);
  vivo = setInterval(() => { const s = Math.min(1, (performance.now() - a) / 80000), q = $('#lv0'); if (!q) return clearInterval(vivo); q.textContent = Math.round(V[0] - V[4] * s) + '/' + Math.round(V[1] - V[4] * .57 * s); $('#lv1').textContent = Math.round(V[2] + 18 * s); $('#lv2').textContent = (V[3] + 2.2 * s).toFixed(1).replace('.', ','); }, 900);
}
function antibiograma(sel, serie, mov) { $$(sel + ' .abg i', ui).forEach((c, k) => { const f = () => { c.className = serie[k] ? 'R' : 'S'; c.textContent = serie[k] ? 'R' : 'S'; }; if (mov && !CALMA) luego(300 + k * 330, () => { f(); serie[k] ? (Son.golpe(), tiembla()) : Son.bien(); }); else f(); }); }

/* deja la pantalla exactamente en (i, n); adelante=1 anima lo que acaba de ocurrir */
function estado(adelante) {
  const e = ESC[i]; limpia(); cierraCuentas(); stage.classList.remove('temblor'); const fin = n === pasos(e) - 1;
  sub.classList.remove('on'); $$('.st', ui).forEach(s => s.classList.toggle('on', +s.dataset.n <= n)); $$('[data-de]', ui).forEach(s => s.classList.toggle('ya', +s.dataset.de <= n));
  stage.classList.toggle('solo', e.solo === n); ui.dataset.n = n;
  if (adelante) { $$('[data-cu]', ui).filter(x => { const s = x.closest('.st'); return s ? +s.dataset.n === n : (+(x.dataset.en || 0)) === n; }).forEach(x => cuenta(x)); if (n && rend && plano === 'foto' && !pend && !e.bg2) foto.late(); }
  if (e.voto) {
    const ver = !!e.g && fin, deb = !!e.debate && n === 1; $('.vote', ui).classList.toggle('ver', ver);
    const h = $('.hands', ui); h.classList.toggle('no', ver); $('span', h).textContent = deb ? 'Convenced a quien tenéis al lado. Un minuto.' : e.seg ? `${e.seg} segundos. Manos arriba` : 'Manos arriba'; h.classList.remove('corre'); void h.offsetWidth; h.style.setProperty('--seg', deb ? '60s' : (e.seg || 20) + 's'); if (!ver) h.classList.add('corre');
    if (deb) luego(60000, () => { $('span', h).textContent = 'Votad otra vez'; Son.bip(); });
    marcaVoto(); if (e.vivo && !ver) vivas(); if (ver && adelante) luego(700, () => Son.bien());
  }
  if (e.crono) { const h = $('.hands', ui), on = n === e.crono[0]; h.classList.toggle('no', !on); h.classList.remove('corre'); if (on) { $('span', h).textContent = e.crono[2]; void h.offsetWidth; h.style.setProperty('--seg', e.crono[1] + 's'); h.classList.add('corre'); luego(e.crono[1] * 1000, () => { $('span', h).textContent = 'Tiempo'; Son.bip(); }); } }
  if (e.preg) { const cl = e.preg.map((q, k) => q[2] ? k : -1).filter(k => k >= 0); $$('.q', ui).forEach((q, k) => { const p = cl.indexOf(k); q.classList.toggle('sel', p >= 0 && p === n - 1); q.classList.toggle('si', p >= 0 && p < n - 1); q.classList.toggle('done', n >= cl.length && p < 0); }); if (n) { habla(e.preg[cl[n - 1]][1]); if (adelante && rend && plano === 'foto' && !pend) foto.corte((IMG[e.bg.k].cortes || [])[n - 1]); } }
  if (e.di && e.di[n]) habla(e.di[n]);
  (e.abg || []).forEach(a => a[0] <= n && antibiograma(a[2] || '', a[1] === 'Z' ? zona().v.map(s => +(s >= 3)) : a[1], adelante && a[0] === n));
  /* barra de resistencias */
  const ant = ESC[salta(i, -1)], bar = !!(e.bar || e.mal || e.rebob || e.ef || (ant && ant.mal && !e.sinbar)); hud.classList.toggle('on', bar); stage.classList.toggle('lleno', !bar);
  if (e.mal) { const en = e.malEn ?? 1; n >= en ? barra(BARRA[e.mal], 1, '', adelante && n === en) : (barra(BARRA[0], 0)); }
  else if (e.ef) {
    const a = zona(i), b = zona(i + 1), peor = z => z.quedan < 7, sube = b.v.some((s, k) => s > a.v[k]), pon = mov => barra(b.v, sube || peor(b), votos[e.id] ? tituloZona(a, b) : b.hay ? 'Vuestra zona' : 'Resistencias en la zona', mov);
    if (!fin) barra(a.v, peor(a), 'Vuestra zona'); else if (adelante && !CALMA) { barra(a.v, peor(a), 'Vuestra zona'); luego(1700, () => pon(sube)); } else pon(false);
  } else if (e.bar) { const L = [].concat(e.bar), b = L[Math.min(n, L.length - 1)], z = zona(); b === 'Z' && z.hay ? barra(z.v, z.quedan < 7, 'Vuestra zona') : barra(BARRA[b] || BARRA[0], b > 0, i < ESC.findIndex(x => x.ef) ? 'Vuestra zona' : ''); }
  else if (bar && !e.rebob) { const z = zona(i); z.hay ? barra(z.v, z.quedan < 7, 'Vuestra zona') : barra(BARRA[0], 0); }
  if (e.mic) { const p = Object.keys(e.mic).map(Number).filter(k => k <= n).pop(); if (p !== undefined) { const f = e.mic[p], hz = () => micro && (f.set && micro.set(f.set, { keep: 1 }), f.v && micro.view(...f.v), f.dosis && micro.shot()); pend ? luego(120, hz) : hz(); if (!rend && f.set) fondo2d({ m: f.set, v: f.v }); } }
  if (e.parte) { const on = n >= e.parte[0], neg = $('.negro', ui); if (rend) { if (on && adelante && n === e.parte[0] && !CALMA) { Son.soplo(1, 200, 2400, .25); neg && neg.classList.add('on'); luego(900, () => Son.callar(1)); luego(1000, () => foto && foto.parte(1, e.parte[1], e.parte[2], 1)); luego(1900, () => { neg && neg.classList.remove('on'); Son.callar(0); Son.bien(); }); } else { neg && neg.classList.remove('on'); foto.parte(on, e.parte[1], e.parte[2], !adelante); } } else fondo2d(e.bg, on ? { k: e.parte[1], ...e.parte[2] } : null); }
  if (e.bg2) { const b = n >= e.bg2[0] ? e.bg2[1] : e.bg; if (b !== bgAct) fondo(b, !adelante); }
  if (e.rebob) rebobina(adelante);
  const vid = $('.clip video', ui); if (vid) { const on = n === 2; vid.parentNode.classList.toggle('on', on); vid.onloadedmetadata = null; const fin2 = () => { vid.currentTime = Math.max(0, vid.duration - .05); }; if (!on) vid.pause(); else if (adelante && !CALMA) { vid.currentTime = 0; vid.play().catch(() => {}); } else { vid.pause(); vid.readyState ? fin2() : (vid.onloadedmetadata = fin2); } }
  if (e.an) Anim.paso($('.anim', ui), e.an, n, adelante && !CALMA, CALMA); if (e.al) e.al(n, { ui, luego, CALMA });
  encuadra(); Son.pulso(e.ppm || 0); notas();
}
function entra(d = 1, alFinal = false) {
  const e = ESC[i]; n = alFinal ? pasos(e) - 1 : 0; ultimo = performance.now();
  if (foto) foto.u.rw.value = 0; stage.classList.toggle('cine', !!e.cine); ui.className = (e.bg.der ? 'der ' : '') + (e.cls || '') + (e.mal ? ' amenaza' : '') + (d > 0 && !alFinal ? '' : ' quieto'); stage.classList.toggle('medio', !!e.idea);
  ui.innerHTML = construye(e).replace(/(\d) (%|g|mg|h|mm|días|meses|años|horas|semanas|minutos)(?![\wáéíóú])/g, '$1\u00a0$2').replace(/(E\.|doble) (?=coli|J\b)/g, '$1\u00a0'); $$('h1', ui).forEach(h => trocea(h, 1)); $$('h2', ui).forEach(h => trocea(h, h.classList.contains('queda'))); fondo(e.bg, d <= 0); if (CLARO) mide(); void ui.offsetWidth; estado(d > 0 && !alFinal); if (d > 0 && e.cine) { const w = $('.cap .who', ui); w && giraMes(w); }
  try { history.replaceState(null, '', location.pathname + location.search + '#' + i); } catch {}
  const s = ESC[salta(i, 1)]; if (rend && foto && s && !s.bg.m) setTimeout(() => foto && rend && rend.initTexture && rend.initTexture(foto.tex(s.bg.k).i), 900);
}
function rebobina(mov) {
  const M_ = ['DIC', 'NOV', 'OCT', 'SEP', 'AGO', 'JUL', 'JUN', 'MAY', 'ABR', 'MAR', 'FEB', 'ENE'], mes = $('#mes'), b = BARRA[0], nom = 'Resistencias en la zona';
  const fin = () => { mes.textContent = 'ENE'; $('#back').textContent = 'Hace casi un año'; if (foto) foto.rwT = 0; barAnt = null; barra(b, 0, nom); };
  if (!mov || CALMA) { fin(); if (foto) foto.u.rw.value = 0; return; }
  if (foto) foto.u.rw.value = 1; Son.soplo(3.8, 2600, 260, .2);
  M_.forEach((m, k) => luego(300 + k * 300, () => { mes.textContent = m; }));
  let v = [3, 3, 3, 3, 3, 3, 3, 1]; barAnt = null; barra(v, 1, nom); [6, 5, 2, 1, 3, 4, 7].forEach((k, j) => luego(700 + j * 430, () => { v = v.slice(); v[k] = b[k]; barra(v, 0, nom); }));
  luego(4200, () => { fin(); let q = 1; const z = setInterval(() => { q -= .12; if (foto) foto.u.rw.value = Math.max(0, q); if (q <= 0) clearInterval(z); }, 40); });
}

/* ---------- mandos ---------- */
const REB = 320;
function avanza() {
  if ($('#help').classList.contains('on')) return ayuda(0); if (stage.classList.contains('apagado')) return apaga(0);
  const a = performance.now(), e = ESC[i]; if (a - ultimo < (n === 0 && e.voto ? 700 : REB)) return; ultimo = a;
  if (!ini) { ini = Date.now(); guarda('ua-ini', ini); }
  if (n < pasos(e) - 1) { n++; estado(true); } else { const k = salta(i, 1); if (k >= 0) { i = k; entra(1); } }
}
function vuelve() {
  if (stage.classList.contains('apagado')) return apaga(0); const a = performance.now(); if (a - ultimo < REB) return; ultimo = a;
  if (n > 0) { n--; const e = ESC[i]; if (e.mic) fondo(e.bg, 1); if (e.preg && !n) fondo(e.bg, 1); estado(false); } else { const k = salta(i, -1); if (k >= 0) { i = k; entra(-1, true); } }
}
const ir = k => { if (ESC[k]) { i = k; entra(0); } };
const apaga = f => { const on = stage.classList.toggle('apagado', f === 0 ? false : undefined); if (on) Son.pulso(0); else Son.pulso(ESC[i].ppm || 0); };
const ayuda = f => $('#help').classList.toggle('on', f === 0 ? false : undefined);
const pantalla = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {});
let num = '', numT;
$('#help').innerHTML = `<h2>Mandos</h2>${[['▶ del puntero, espacio', 'Avanzar'], ['◀ del puntero', 'Volver un paso, sin repetir animaciones'], ['P', 'Ventana del ponente: notas, siguiente pantalla y reloj'], ['T', 'Reloj en esta pantalla'], ['E', 'Modo ampliado: añade las pantallas opcionales'], ['S', 'Saltar al resumen de este bloque'], ['Número e Intro', 'Ir a esa pantalla'], ['B o punto', 'Pantalla en negro'], ['M', 'Sonido'], ['F o F5', 'Pantalla completa'], ['L', 'Luz de la imagen: aula, proyector flojo o sala a oscuras'], ['Q', 'Modo fijo, para equipos lentos'], ['A', 'Quitar o poner el movimiento'], ['1 a 4, o clic', 'En una votación, marcar lo que ha votado la clase'], ['Mayús + R', 'Empezar de nuevo: reloj y votos a cero'], ['H', 'Mostrar u ocultar esta ayuda']].map(([a, b]) => `<div><kbd>${a}</kbd><span>${b}</span></div>`).join('')}`;
function tecla(ev) {
  const k = ev.key; if (ev.ctrlKey || ev.metaKey || ev.altKey) return; const c = k.toLowerCase();
  if (k === 'F5' || c === 'f') { ev.preventDefault(); return pantalla(); } if (ev.repeat) return ev.preventDefault();
  if (!num && /^[1-4]$/.test(k) && vota('ABCD'[k - 1])) return ev.preventDefault();
  if (/^\d$/.test(k)) { num += k; clearTimeout(numT); numT = setTimeout(() => num = '', 2500); return aviso('Ir a la pantalla ' + num); }
  if (k === 'Enter' && num) { const q = +num; num = ''; ev.preventDefault(); return ESC[q - 1] ? ir(q - 1) : aviso('Esa pantalla no existe'); }
  if (['ArrowRight', 'PageDown', ' ', 'Enter', 'ArrowDown'].includes(k)) { ev.preventDefault(); return avanza(); }
  if (['ArrowLeft', 'PageUp', 'ArrowUp', 'Backspace'].includes(k)) { ev.preventDefault(); return vuelve(); }
  if (c === 'b' || c === '.') return apaga(); if (c === 'h' || c === '?') return ayuda(); if (k === 'Escape') { ayuda(0); return apaga(0); }
  if (c === 't') return $('#clock').classList.toggle('on'); if (c === 'm') return Son.activa(); if (c === 'p') return ponente();
  if (c === 'l') { nivelLuz = (nivelLuz + 1) % 3; guarda('ua-luz', String(nivelLuz)); ponLuz(); return aviso(['Luz: sala a oscuras', 'Luz: aula normal', 'Luz: proyector flojo'][nivelLuz]); }
  if (c === 'q') return aFijo('a petición');
  if (c === 'a') { guarda('ua-calma', CALMA ? null : '1'); return location.reload(); }
  if (c === 'e') { extra = !extra; guarda('ua-extra', extra ? '1' : null); aviso((extra ? 'Modo ampliado: ' : 'Modo de 50 minutos: ') + mmss(previsto(ESC.length)) + ' previstos'); return notas(); }
  if (c === 's') { const q = ESC.findIndex((s, j) => j > i && s.b === ESC[i].b && s.idea); return q > 0 ? ir(q) : aviso('Este bloque no tiene resumen'); }
  if (k === 'Home') return ir(0); if (k === 'End') return ir(ESC.length - 1);
  if (k === 'R') { ini = 0; guarda('ua-ini', null); votos = {}; guarda('ua-votos', null); barAnt = null; return ir(0); }
}
addEventListener('keydown', tecla); stage.addEventListener('click', ev => { const o = ev.target.closest && ev.target.closest('.opt'); if (o && ESC[i].id && votos[ESC[i].id] !== o.dataset.l && vota(o.dataset.l)) return; avanza(); });
let ratT; addEventListener('mousemove', () => { document.body.classList.remove('sinraton'); clearTimeout(ratT); ratT = setTimeout(() => document.body.classList.add('sinraton'), 2000); });

/* ---------- ventana del ponente ---------- */
let pv = null;
function ponente() {
  pv = window.open('', 'ua-ponente', 'width=980,height=760'); if (!pv) return aviso('El navegador ha bloqueado la ventana: permitid las emergentes');
  pv.document.open(); pv.document.write(`<!doctype html><html lang="es"><meta charset="utf-8"><title>Notas del ponente</title><style>body{margin:0;font:22px/1.45 Archivo,"Segoe UI",Arial,sans-serif;background:#0d1413;color:#f3eee3;padding:28px 34px}header{display:flex;gap:40px;align-items:baseline;font-variant-numeric:tabular-nums;border-bottom:1px solid #3a4743;padding-bottom:14px}header b{font-size:46px;font-weight:650}header span{color:#a9b3ad;font-size:19px}h1{font-size:32px;margin:22px 0 6px;color:#f2b45a}h2{font-size:20px;color:#a9b3ad;margin:26px 0 4px;font-weight:600}#cl{color:#58d3bd;font-weight:650}.tarde{color:#ff8a6f}#n p{margin:10px 0}</style><header><div><b id="r">0:00</b><br><span>real</span></div><div><b id="q">0:00</b><br><span>previsto</span></div><div><b id="d">0:00</b><br><span>desvío</span></div><div><b id="p"></b><br><span>pantalla y paso</span></div></header><h1 id="t"></h1><div id="cl"></div><div id="n"></div><h2>Después</h2><div id="s"></div></html>`); pv.document.close();
  pv.addEventListener('keydown', tecla); notas();
}
const texto = e => { if (!e) return 'Fin'; if (e.voto) return 'Votación: ' + e.voto; if (e.preg) return 'Interrogatorio'; const d = document.createElement('div'); d.innerHTML = typeof e.html === 'function' ? e.html(zona()) : e.html; return e.t || (($('h1,h2', d) || d).textContent).trim().slice(0, 110); };
function reloj() { const r = real(), q = previsto(i) + ESC[i].s * n / pasos(ESC[i]), d = r - q; $('#clock').textContent = `${mmss(r)}   previsto ${mmss(q)}`; if (pv && !pv.closed) { const g = x => pv.document.getElementById(x); if (!g('r')) return; g('r').textContent = mmss(r); g('q').textContent = mmss(q); g('d').textContent = (d > 0 ? '+' : '') + mmss(d); g('d').className = d > 90 ? 'tarde' : ''; } }
function notas() { reloj(); if (!pv || pv.closed) return; const e = ESC[i], g = x => pv.document.getElementById(x); if (!g('t')) return; g('t').textContent = e.b + '. ' + texto(e); g('p').textContent = `${i + 1}/${ESC.length} · ${n + 1}/${pasos(e)}`; g('cl').textContent = [e.g && 'Respuesta: ' + e.g, e.id && (votos[e.id] ? 'La clase: ' + votos[e.id] : 'Marcad el voto: 1 a 4')].filter(Boolean).join(' · '); g('n').innerHTML = `<p>${e.nota || ''}</p>`; g('s').textContent = (n < pasos(e) - 1 ? 'Quedan ' + (pasos(e) - 1 - n) + ' pasos aquí. Luego: ' : '') + texto(ESC[salta(i, 1)]); }
setInterval(reloj, 500);

/* ---------- arranque ---------- */
const ajusta = () => { const s = Math.min(innerWidth / 1600, innerHeight / 900); stage.style.transform = `scale(${s}) translate(-50%,-50%)`; };
addEventListener('resize', ajusta); ajusta();
const vela = () => navigator.wakeLock?.request('screen').catch(() => {}); document.addEventListener('visibilitychange', () => { if (!document.hidden) vela(); }); vela();
(async () => {
  const carga = async s => { const m = new Image(); m.src = s; await m.decode(); return m; };
  await Promise.all([...Object.values(IMG).map(async m => { m.img = await carga(m.s); if (m.p) m.dep = await carga(m.p); }), document.fonts.ready]);
  if (!/2d/.test(url)) try {
    rend = new M.gr({ canvas: cv, antialias: !BAJA, powerPreference: 'high-performance' }); rend.outputColorSpace = M.Ut; rend.toneMapping = M.cn; rend.setPixelRatio(1); rend.setSize(1600, 900, false);
    foto = new Foto(); micro = new M.Lr(BAJA); post = new M.Ur(rend, BAJA); post.talla(1600, 900); ponLuz(); micro.fog0 = micro.scene.fog.color.clone(); micro.bg0 = micro.scene.background.clone(); if (CLARO) { micro.scene.fog.density = .014; micro.fog0.setRGB(.50, .60, .68); micro.bg0.setRGB(.50, .60, .68); post.u.vi.value = 0; }
    micro.scene.updateMatrixWorld(); micro.update(.01, 0); post.render(rend, micro, 0);
    cv.addEventListener('webglcontextlost', ev => { ev.preventDefault(); aFijo('se ha perdido el contexto gráfico'); });
  } catch (err) { console.warn('Sin WebGL', err); rend = null; foto = micro = null; }
  if (!rend) { cv.style.display = 'none'; cv2.style.display = 'block'; ponLuz(); }
  const h = parseInt(location.hash.slice(1)); if (h > 0 && ESC[h]) i = h;
  window.__app = { zona, vota, votos: () => votos, S: ESC, ir, talla, pasos, visible, previsto, avanza, vuelve, aFijo, foto: () => foto, micro: () => micro, rend: () => rend, get i() { return i; }, get n() { return n; }, set extra(v) { extra = v; }, get extra() { return extra; } };
  entra(1); if (PIDE && !CALMA) aviso('Vuestro sistema pide menos movimiento: la tecla A lo quita'); requestAnimationFrame(bucle); document.body.dataset.ready = 1;
})();
})();
