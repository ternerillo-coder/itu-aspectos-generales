/* Viaje al riñón de Teresa: un único plano secuencia por dentro de la vía urinaria.
   El conducto es una función matemática (centro y radio según el avance s), así que paredes, bacterias, orina y cámara comparten la misma anatomía.
   s: 0-13 vejiga · 13-54 uréter (piedra en 40) · 55-72 pelvis renal · 100-170 vena.
   Esquema didáctico: ni la escala ni los colores son reales.
   Parámetros: ?calma (sin vuelos, con fundidos) · ?baja (menos resolución) · #n (empezar en la parada n) */
(() => {
const $ = q => document.querySelector(q), Q = location.search, PI = Math.PI;
let CALMA = /calma/.test(Q); const PIEDRA = 40, DES = 230;
/* ---------- paradas: s avance, y giro, d dilatación, t turbidez, p presión, b bacterias, bs bacterias en sangre, a antibiótico en sangre, ar antibiótico en el riñón, j catéter, f flujo, r inflamación, seg vuelo ---------- */
const Z = { s: 3, y: 0, d: 0, t: 0, p: 0, b: 1, bs: 0, a: 0, ar: 0, j: 0, f: .6, r: .1, ox: 0, oy: 0, seg: 5 };
const E = [
  { s: 3.2, l: 'Vejiga', h: 'Teresa, 70 años.', x: '39 °C y dolor en el costado derecho.\nVamos a subir a ver por qué.', n: 'Estamos dentro de la vejiga de Teresa. Ese agujero oscuro es el meato ureteral. Es un esquema: ni la escala ni los colores son reales.' },
  { s: 11.6, r: .2, l: 'Meato ureteral', h: 'Por aquí la orina solo debería bajar.', x: '', n: 'El uréter atraviesa la pared de la vejiga en oblicuo, y eso funciona como válvula. Preguntad: ¿qué necesita una bacteria para subir a contracorriente?', seg: 5 },
  { s: 25, r: .45, l: 'Uréter', h: 'Ellas suben.', x: 'Se agarran a la pared,\ny la orina no las arrastra.', n: 'Fimbrias que se pegan al urotelio. De la vejiga al riñón: de cistitis a pielonefritis. Es el mismo germen en otro sitio, y cambia todo.', seg: 6.5 },
  { s: 37.1, r: .6, f: .05, l: 'Uréter', h: 'No se puede pasar.', x: 'Una piedra de 8 mm.', n: 'Dejad un silencio. Si la cámara no pasa, la orina tampoco. ¿Qué habrá al otro lado?', seg: 5, golpe: 1 },
  { s: 47.5, r: .8, d: .75, t: .5, p: 62, b: 1, f: 0, l: 'Por encima de la piedra', h: 'Al otro lado, la orina no tiene salida.', x: '', n: 'El uréter está dilatado. La cámara ha atravesado la piedra; la orina no puede. Está turbia: orina, leucocitos y bacterias.', seg: 5.5 },
  { s: 57.6, r: 1, d: 1, t: .5, p: 100, f: 0, l: 'Pelvis renal', h: 'El riñón sigue filtrando.', x: 'Y la presión sube.', n: 'Hidronefrosis: es lo negro que se ve en la ecografía. Preguntad: ¿hacia dónde va a salir esto si no puede bajar?', seg: 6 },
  { s: 122, r: 1, d: 1, t: 0, p: 100, bs: 1, f: 1, v: 1, l: 'Sangre', h: 'Hacia la sangre.', x: 'Esto ya es una sepsis.', n: 'Con la presión alta, bacterias y toxinas pasan a las venas y los linfáticos del riñón. Hipotensión, taquicardia, taquipnea: el problema ya no es urinario, es de todo el cuerpo.', seg: 5 },
  { s: 131, r: 1, d: 1, t: 0, p: 100, bs: .12, a: 1, f: 1, l: 'Sangre', h: 'Llega el antibiótico.', x: 'En la sangre, trabaja.', n: 'En turquesa, el antibiótico. No puede esperar: en la sepsis va cuanto antes, sin aguardar al cultivo. Preguntad: ¿está ya resuelto?', seg: 6 },
  { s: 57.6, r: 1, d: 1, t: .5, p: 100, f: 0, ar: .16, l: 'Pelvis renal', h: 'Aquí casi no llega.', x: 'Y no ha salido nada.\n¿Qué le falta a Teresa?', n: 'Parad y que respondan. Un riñón obstruido filtra menos, así que el antibiótico llega mal a la orina retenida. Y aunque llegara, el pus seguiría a presión.', seg: 5 },
  { s: 65, y: PI, r: .7, d: .3, t: .22, p: 12, b: .3, ar: .7, j: 1, f: -1, oy: .6, l: 'Pelvis renal', h: 'Una salida.', x: 'Doble J o nefrostomía.\nLa primera que se pueda poner bien.', n: 'El doble J sube desde la vejiga, pasa junto a la piedra y se enrosca en la pelvis renal. La nefrostomía entra por la espalda. Eficacia similar (EAU, nivel 1b). Descomprimir con urgencia en la sepsis con obstrucción: recomendación fuerte. Cultivad la orina que salga.', seg: 9 },
  { s: 43.6, y: PI, r: .4, d: .2, t: .08, p: 8, b: .14, ar: .8, j: 1, f: -1, oy: .3, l: 'Por encima de la piedra', h: 'La piedra sigue ahí.', x: 'Y hoy no se toca.', n: 'Manipular la piedra con la infección activa puede empeorar la sepsis. Se quita cuando la infección se ha resuelto (EAU, fuerte).', seg: 7 },
  { s: 3.4, y: 2 * PI, r: .1, p: 5, b: .05, ar: .5, j: 1, f: -1, l: 'Vejiga', h: 'Antibiótico y\ndrenaje, a la vez.', x: 'La piedra, después.', n: 'Volvemos al principio, y ahora la orina sale. Pedid a alguien que cuente el viaje al revés: qué habría pasado sin drenaje.', seg: 9 }
].map(e => ({ ...Z, ...e }));
const enSangre = e => e.s > 90;

/* ---------- la misma anatomía, en JS y en la tarjeta gráfica ---------- */
const cx = s => 2.2 * Math.sin(.11 * s + .4) + .7 * Math.sin(.27 * s), cy = s => 1.3 * Math.sin(.083 * s + 1.2) + .35 * Math.sin(.21 * s + 1);
const ANAT = `
uniform float uT,uDil,uJ,uF;
vec2 centro(float s){return vec2(2.2*sin(.11*s+.4)+.7*sin(.27*s),1.3*sin(.083*s+1.2)+.35*sin(.21*s+1.));}
float smax(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
float gau(float x){return exp(-x*x);}
float radio(float s,float th){
  if(s>90.)return 3.1+.16*sin(th*3.+s*.5)+.1*sin(s*1.3);
  float arr=smoothstep(39.8,43.5,s),dil=uDil*arr;
  float u=mix(1.,2.15,dil);
  u+=(.13*cos(5.*th+s*.35)+.05*cos(9.*th-s*.6))*(1.-dil*.85);
  float on=mod(uT*1.6,34.);u-=.3*gau((s-48.+on)*.55)*(1.-arr)*(1.-smoothstep(38.,40.,s));
  u*=1.-.42*gau((s-13.6)*.75);
  u=mix(u,1.12+.3*uJ,gau((s-40.)*.9));
  float a=(s-6.4)/6.7,ve=8.*sqrt(max(0.,1.-a*a));
  float g=(s-64.)/(8.4),pe=(4.4+1.9*uDil)*sqrt(max(0.,1.-g*g));
  float cal=pow(max(0.,cos(1.5*(th-.55))),2.);cal*=cal*cal;
  pe+=cal*(2.2+1.3*uDil)*gau((s-69.2)*.75);
  float r=s<13.1?smax(ve,u*smoothstep(11.,13.,s),1.1)-.275*(1.-smoothstep(0.,6.,s)):u;
  if(s>55.6)r=smax(pe,u*(1.-smoothstep(56.,60.,s)),1.3)-.325*smoothstep(66.,72.4,s);
  return max(r,.02);}
vec3 lugar(float s,float th,float f){float r=radio(s,th)*f;return vec3(centro(s)+r*vec2(cos(th),sin(th)),-s);}
`;
const RUIDO = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
/* luz de endoscopio: nace en la cámara, cae con la distancia y se pierde en la orina turbia */
const LUZ = `
uniform float uTurb,uRojo,uPul,uSan;
vec3 niebla(vec3 c,float d){vec3 am=mix(vec3(.30,.155,.022),vec3(.34,.03,.02),uSan);float k=1.-exp(-d*(.02+.085*uTurb+.03*uSan));vec3 f=mix(vec3(.012,.003,.004),am*(.55+.25*uPul),clamp(uTurb*1.15+uSan*.5,0.,1.));return mix(c,f,k);}
vec4 fin(vec3 c,float a){c*=1.02;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return vec4(pow(clamp(c,0.,1.),vec3(.4545)),a);}
uniform float uCa;
float caida(float d){return 1.12/(1.+uCa*d*d);}
`;
const uni = {}; for (const k of ['uT', 'uDil', 'uJ', 'uF', 'uTurb', 'uRojo', 'uPul', 'uSan', 'uBac', 'uBacS', 'uAbx', 'uAbxR', 'uCut', 'uPx', 'uFl', 'uCa']) uni[k] = { value: 0 };
const mat = (vs, fs, o = {}) => new T3.ShaderMaterial({ uniforms: { ...uni, ...(o.u || {}) }, vertexShader: ANAT + vs, fragmentShader: 'precision highp float;' + RUIDO + LUZ + fs, ...(o.m || {}) });

/* ---------- escena ---------- */
let rend, cam, esc, textos = [], gl = true;
const azar = (() => { let x = 7; return () => (x = (x * 16807) % 2147483647) / 2147483647; })();
function pared(a, b, n, m) {
  const pos = [], ix = [], M = 112; for (let i = 0; i <= n; i++) for (let j = 0; j <= M; j++) pos.push(a + (b - a) * i / n, j / M * 2 * PI, 0);
  for (let i = 0; i < n; i++) for (let j = 0; j < M; j++) { const k = i * (M + 1) + j, l = k + M + 1; ix.push(k, l, k + 1, k + 1, l, l + 1); }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(ix);
  const me = new T3.Mesh(g, m); me.frustumCulled = false; esc.add(me); return me;
}
function monta() {
  rend = new T3.WebGLRenderer({ canvas: $('#cv'), antialias: true, powerPreference: 'high-performance' }); rend.toneMapping = T3.NoToneMapping; rend.outputColorSpace = T3.LinearSRGBColorSpace;
  esc = new T3.Scene(); cam = new T3.PerspectiveCamera(68, 16 / 9, .03, 140); cam.setViewOffset(1600, 900, -DES, 0, 1600, 900);
  /* pared húmeda, con pliegues y vasos */
  const tejido = mat(`
varying vec3 vP,vN,vV;varying float vS;
void main(){float s=position.x,t=position.y;float cq=pow(max(0.,cos(1.5*(t-.55))),2.);vS=s>56.&&s<90.?cq*cq*cq*gau((s-69.4)*.62):0.;vec3 p=lugar(s,t,1.);float e=.06;vec3 a=lugar(s+e,t,1.)-lugar(s-e,t,1.),b=lugar(s,t+.03,1.)-lugar(s,t-.03,1.);vec3 n=cross(a,b);vec3 h=vec3(centro(s),-s)-p;n=length(n)<1e-7?normalize(h):normalize(n);if(dot(n,h)<0.)n=-n;
vN=normalMatrix*n;vP=p;vec4 v=modelViewMatrix*vec4(p,1.);vV=v.xyz;gl_Position=projectionMatrix*v;}`, `
varying vec3 vP,vN,vV;varying float vS;uniform float uT;
float alt(vec3 p){float l=1.-smoothstep(2.,9.,length(vV));return ns(p*.8)*.35*(1.-l)+ns(p*2.3)*mix(.22,.55,l)+ns(p*5.7)*.27*l+ns(p*13.)*.1*l*l+.2*(1.-l);}
void main(){vec3 p=vP;float d=length(vV);vec3 V=-normalize(vV);
float e=.03+.004*d,h=alt(p),hx=alt(p+vec3(e,0,0)),hy=alt(p+vec3(0,e,0)),hz=alt(p+vec3(0,0,e));
vec3 g=vec3(hx-h,hy-h,hz-h)/e;vec3 N=normalize(normalize(vN)-(mat3(viewMatrix)*g)*.24);
vec3 L=normalize(V+vec3(.16,.22,0.)/max(1.,d));float nl=max(dot(N,L),0.),nv=max(dot(N,V),0.);
float gz=mix(1.,.42,smoothstep(3.,9.,d));vec3 w=p*.85*gz+1.1*vec3(ns(p*1.1),ns(p*1.1+7.),ns(p*1.1+13.));float r1=1.-abs(2.*ns(w*1.25)-1.),r2=1.-abs(2.*ns(w*3.1+4.)-1.);
float vaso=smoothstep(.90,.985,r1)*.85+smoothstep(.90,.98,r2)*.45;
vec3 sano=mix(vec3(.62,.20,.13),vec3(.86,.40,.27),h),inf=mix(vec3(.46,.05,.035),vec3(.74,.15,.09),h),c=mix(sano,inf,uRojo);
c=mix(c,vec3(.36,.02,.03),clamp(vaso*(.6+.35*uRojo+.2*uPul),0.,1.));c*=1.-.86*smoothstep(.12,.75,vS);c=mix(c,mix(vec3(.30,.012,.014),vec3(.50,.04,.03),h),uSan);
float fr=pow(1.-nv,3.);vec3 H=normalize(L+V);float sp=pow(max(dot(N,H),0.),70.)*.85+pow(max(dot(N,H),0.),14.)*.05;
float ca=caida(d);vec3 col=c*(nl*ca*1.25+.03)+vec3(.55,.07,.04)*fr*ca*.4+vec3(1.,.9,.82)*sp*ca*(.5+.5*h);
col-=vec3(1.,.9,.82)*sp*ca*(.5+.5*h)*(1.-clamp(uCa*14.,.12,1.));col=max(col,0.)*mix(1.,.62+.5*h,.6);gl_FragColor=fin(niebla(col,d),1.);}`, { m: { side: T3.DoubleSide } });
  const via = pared(-.3, 72.4, 960, tejido), vena = pared(96, 172, 260, tejido);
  /* sólidos con la misma luz */
  const SOL = `varying vec3 vN,vV,vO;varying float vK;
vec3 luzS(vec3 c,vec3 N,float br,float ri,vec3 rc){float d=length(vV);vec3 V=-normalize(vV),L=normalize(V+vec3(.16,.22,0.)/max(1.,d));float ca=caida(d),fr=pow(1.-max(dot(N,V),0.),2.5);return niebla(c*(max(dot(N,L),0.)*ca*1.2+.05)+rc*fr*ri*ca+vec3(1.,.95,.88)*pow(max(dot(N,normalize(L+V)),0.),br)*ca*.8,d);}`;
  /* piedra */
  const gp = new T3.IcosahedronGeometry(1, 24), a = gp.attributes.position, hs = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
  const pu = [...Array(46)].map(() => { const z = azar() * 2 - 1, t = azar() * 2 * PI, q = Math.sqrt(1 - z * z); return [q * Math.cos(t), q * Math.sin(t), z, .16 + azar() * .22, .55 + azar() * .45]; });
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), l = Math.hypot(x, y, z); let r = .84; for (const q of pu) { const c = Math.acos(Math.min(1, (x * q[0] + y * q[1] + z * q[2]) / l)); r = Math.max(r, .8 + q[3] * Math.max(0, 1 - (c / (.42 * q[4])) ** 1.6)); } r += .015 * Math.sin(x * 23) * Math.sin(y * 29) * Math.sin(z * 19); a.setXYZ(i, x / l * r, y / l * r, z / l * r * 1.2); }
  gp.computeVertexNormals();
  const piedra = new T3.Mesh(gp, mat(`varying vec3 vN,vV,vO;varying float vK;void main(){vO=position;vK=0.;vN=normalMatrix*normal;vec4 v=modelViewMatrix*vec4(position,1.);vV=v.xyz;gl_Position=projectionMatrix*v;}`, SOL + `uniform float uCut;
void main(){vec3 N=normalize(cross(dFdx(vV),dFdy(vV)));if(dot(N,vV)>0.)N=-N;N=normalize(mix(normalize(vN),N,.55)+.35*(vec3(ns(vO*21.),ns(vO*21.+5.),ns(vO*21.+9.))-.5));
float q=ns(vO*3.2)*.6+ns(vO*8.)*.4;if(q<uCut)discard;float n=ns(vO*4.);vec3 c=mix(vec3(.10,.038,.012),vec3(.60,.33,.10),n*n+.32*smoothstep(.95,1.12,length(vO)));
vec3 col=luzS(c,N,60.,.25,vec3(.8,.36,.08));float bo=(1.-smoothstep(uCut,uCut+.07,q))*step(.01,uCut);col+=vec3(1.,.45,.12)*bo*1.4;gl_FragColor=fin(col,1.);}`, { m: { side: T3.DoubleSide } }));
  esc.add(piedra);
  /* bacterias: bastón y tres flagelos, movidas en la tarjeta gráfica */
  const bac = (() => { const P = [], N = [], K = [], I = [], une = (g, k) => { const o = P.length / 3; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) K.push(k); I.push(...[...g.index.array].map(v => v + o)); };
    une(new T3.CapsuleGeometry(.36, 1.6, 5, 12), 0);
    for (let f = 0; f < 3; f++) { const t = f * 2.1, c = new T3.CatmullRomCurve3([...Array(9)].map((_, i) => new T3.Vector3(.16 * Math.cos(t) * (1 + i * .16), -1 - i * .34, .16 * Math.sin(t) * (1 + i * .16)))); une(new T3.TubeGeometry(c, 18, .035, 4), 1); } return { P, N, K, I }; })();
  const enjambre = (n, f, vs, fs, base, m) => { const g = new T3.InstancedBufferGeometry(), A = new Float32Array(n * 4); for (let i = 0; i < n; i++) A.set(f(i), i * 4); g.setIndex(base.I); g.setAttribute('position', new T3.BufferAttribute(new Float32Array(base.P), 3)); g.setAttribute('normal', new T3.BufferAttribute(new Float32Array(base.N), 3)); g.setAttribute('k', new T3.BufferAttribute(new Float32Array(base.K), 1)); g.setAttribute('d', new T3.InstancedBufferAttribute(A, 4)); g.instanceCount = n; const me = new T3.Mesh(g, mat(vs, fs, { m })); me.frustumCulled = false; esc.add(me); return me; };
  const GIRO = `attribute vec4 d;attribute float k;varying vec3 vN,vV,vO;varying float vK;uniform float uBac,uBacS,uFl;
mat3 giro(float a,float b){float c=cos(a),s=sin(a),e=cos(b),f=sin(b);return mat3(c,s,0.,-s,c,0.,0.,0.,1.)*mat3(1.,0.,0.,0.,e,f,0.,-f,e);}`;
  const VB = GIRO + `void main(){float z=fract(d.w*17.31),s=d.x,th=d.y,ro=d.z;bool san=s>90.;float vis;
if(san){s=98.+mod(d.x-98.+uFl*1.05,72.);vis=smoothstep(d.w-.06,d.w,uBacS*1.06-.03);}else{vis=smoothstep(d.w-.06,d.w,uBac*1.06-.03);if(s<39.){s=15.+mod(s-15.+uT*.12,23.6);}else{s+=.5*sin(uT*.35+z*40.);th+=.25*sin(uT*.27+z*60.);ro*=.94+.06*sin(uT*.6+z*30.);}}
vec3 q=position;if(k>.5){float l=-1.-q.y;q.x+=.2*sin(l*4.5-uT*9.+z*9.)*min(1.,l*1.4);q.z+=.2*cos(l*4.5-uT*9.+z*9.)*min(1.,l*1.4);}
mat3 G=giro(z*6.28+.4*sin(uT*.8+z*20.),z*37.+.5*sin(uT*.5+z*50.));float esc=(s<39.?.10:san?.13:.11)*(1.+.5*z)*vis;vec3 c0=lugar(s,th,ro);esc*=smoothstep(.7,1.9,distance(c0,cameraPosition)*(s>41.?1.:1.6));vec3 p=c0+G*q*esc;vK=k;vO=position;vN=normalMatrix*(G*normal);vec4 v=modelViewMatrix*vec4(p,1.);vV=v.xyz;gl_Position=projectionMatrix*v;}`;
  const FB = SOL + `void main(){vec3 c=vK>.5?vec3(.95,.62,.30):mix(vec3(.95,.44,.05),vec3(1.,.70,.18),ns(vO*3.));vec3 N=normalize(normalize(vN)+(vK<.5?.75:0.)*(vec3(ns(vO*15.),ns(vO*15.+5.),ns(vO*15.+9.))-.5));vec3 col=luzS(c*(.65+.5*ns(vO*9.)),N,16.,.55,vec3(1.,.5,.10));col+=c*.22*exp(-length(vV)*.10);gl_FragColor=fin(col,1.);}`;
  enjambre(300, i => [15 + azar() * 23.4, azar() * 2 * PI, .84 + azar() * .07, azar()], VB, FB, bac);
  enjambre(760, i => { const s = i < 230 ? 42 + azar() * 13 : 55 + azar() * 15; return [s, azar() * 2 * PI, .15 + .78 * Math.sqrt(azar()), azar()]; }, VB, FB, bac);
  enjambre(110, i => [98 + azar() * 72, azar() * 2 * PI, .25 + .65 * Math.sqrt(azar()), azar()], VB, FB, bac);
  /* hematíes */
  const gl_ = new T3.LatheGeometry([[0, -.13], [.35, -.17], [.7, -.27], [.92, -.2], [1, 0], [.92, .2], [.7, .27], [.35, .17], [0, .13]].map(q => new T3.Vector2(...q)), 22), hem = { P: [...gl_.attributes.position.array], N: [...gl_.attributes.normal.array], K: [...Array(gl_.attributes.position.count)].map(() => 0), I: [...gl_.index.array] };
  const hema = enjambre(520, i => [98 + azar() * 72, azar() * 2 * PI, .22 + .7 * Math.sqrt(azar()), azar()], GIRO + `void main(){float z=fract(d.w*17.31),s=98.+mod(d.x-98.+uFl*(1.+.25*z),72.);mat3 G=giro(z*6.28+uT*(.3+z*.5),z*37.+uT*.4);vec3 c0=lugar(s,d.y,d.z);vec3 p=c0+G*position*(.33+.06*z)*smoothstep(.8,2.4,distance(c0,cameraPosition));vK=0.;vO=position;vN=normalMatrix*(G*normal);vec4 v=modelViewMatrix*vec4(p,1.);vV=v.xyz;gl_Position=projectionMatrix*v;}`, SOL + `void main(){vec3 N=normalize(vN);if(dot(N,vV)>0.)N=-N;gl_FragColor=fin(luzS(vec3(.56,.018,.014),N,140.,.35,vec3(.9,.10,.04)),1.);}`, hem, { side: T3.DoubleSide });
  /* partículas: orina en suspensión, chorro en la vejiga y antibiótico */
  const puntos = (n, f, vs, col, m = {}) => { const A = new Float32Array(n * 3), D = new Float32Array(n); for (let i = 0; i < n; i++) { const q = f(i); A.set(q.slice(0, 3), i * 3); D[i] = azar(); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(A, 3)); g.setAttribute('z', new T3.BufferAttribute(D, 1)); const p = new T3.Points(g, mat(`attribute float z;varying float vA,vD;uniform float uPx,uFl,uTurb,uAbx,uAbxR,uBac;` + vs, `varying float vA,vD;uniform float uT;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float a=(1.-r)*(1.-r)*vA;${col}}`, { m: { transparent: true, depthWrite: false, blending: T3.AdditiveBlending, ...m } })); p.frustumCulled = false; esc.add(p); return p; };
  const PF = `vec4 v=modelViewMatrix*vec4(p,1.);vD=length(v.xyz);vA*=smoothstep(.25,1.2,vD);gl_Position=projectionMatrix*v;gl_PointSize=clamp(tam*uPx/max(.2,-v.z),1.,90.);}`;
  puntos(2200, i => [14 + azar() * 56, azar() * 2 * PI, Math.sqrt(azar()) * .9], `void main(){float s=position.x,arr=smoothstep(41.,42.,s);if(s<40.)s=14.+mod(s-14.-uT*.9,25.);else{s=41.2+mod(s-41.2+uFl*.35,28.8);}vec3 p=lugar(s,position.y+.2*sin(uT*.2+z*30.),position.z);float tam=s<40.?.02+.02*z:.035+.09*z*z;vA=s<40.?.3:.1+.55*uTurb;` + PF, `gl_FragColor=vec4(vec3(1.,.74,.34)*a*exp(-vD*.09),1.);`);
  puntos(900, i => [azar(), azar() * 2 * PI, Math.sqrt(azar())], `void main(){float q=fract(position.x+uT*.38);float s=13.4-q*11.;vec3 p=vec3(centro(s)+position.z*(.12+q*1.5)*vec2(cos(position.y),sin(position.y))-vec2(0.,q*q*1.9),-s);float tam=.05+.07*z;vA=smoothstep(.95,1.,uJ)*(1.-q)*.75;` + PF, `gl_FragColor=vec4(vec3(1.,.80,.40)*a,1.);`);
  puntos(1500, i => [98 + azar() * 72, azar() * 2 * PI, .1 + .85 * Math.sqrt(azar())], `void main(){float s=98.+mod(position.x-98.+uFl*1.15,72.);vec3 p=lugar(s,position.y,position.z);float tam=.16+.16*z;vA=uAbx*1.2*step(uTurb,.9);` + PF, `gl_FragColor=vec4((vec3(.18,.95,.80)+pow(1.-r,3.)*.6)*a*exp(-vD*.05),1.);`);
  puntos(900, i => [57 + azar() * 13, azar() * 2 * PI, Math.sqrt(azar()) * .96], `void main(){vec3 p=lugar(position.x+.3*sin(uT*.4+z*20.),position.y+uT*.02,position.z);float tam=.16+.14*z;vA=smoothstep(1.-uAbxR-.04,1.-uAbxR+.04,position.z)*.9;` + PF, `gl_FragColor=vec4((vec3(.18,.95,.80)+pow(1.-r,3.)*.6)*a*exp(-vD*.05),1.);`);
  /* catéter doble J: rizo en la vejiga, sube pegado a la pared y se enrosca en la pelvis renal */
  const pt = [], P = (s, x, y) => pt.push(new T3.Vector3(cx(s) + x, cy(s) + y, -s));
  for (let i = 0; i <= 16; i++) { const t = -PI * 1.45 + i / 16 * PI * 1.95; pt.push(new T3.Vector3(cx(10.4) + 1.3 * Math.cos(t) - .1, cy(10.4) - 1.75 + 1.3 * Math.sin(t) + .0, -10.2 - i * .06)); }
  pt.splice(0, 1); P(12.4, .5, -.55); P(13.6, .05, -.12);
  for (let s = 16; s <= 36; s += 2) P(s, 0, -.5); P(38.4, -.1, -.95); P(40, -.1, -1.2); P(41.6, -.1, -1.0); for (let s = 44; s <= 56; s += 2) P(s, 0, -.6);
  const c0 = [cx(59.5), cy(59.5) - .6]; for (let i = 0; i <= 18; i++) { const t = -PI / 2 + i / 18 * PI * 2.15; pt.push(new T3.Vector3(c0[0] + 1.45 * Math.cos(t) * .95, c0[1] + 1.45 + 1.45 * Math.sin(t), -59.3 - i * .07)); }
  const gj = new T3.TubeGeometry(new T3.CatmullRomCurve3(pt, false, 'centripetal'), 700, .17, 14), jj = new T3.Mesh(gj, mat(`varying vec3 vN,vV,vO;varying float vK;varying vec2 vU;void main(){vU=uv;vO=position;vK=0.;vN=normalMatrix*normal;vec4 v=modelViewMatrix*vec4(position,1.);vV=v.xyz;gl_Position=projectionMatrix*v;}`, SOL + `varying vec2 vU;uniform float uJ;
void main(){if(vU.x>uJ*1.002)discard;vec2 q=vec2(fract(vU.x*52.)-.5,fract(vU.y+floor(vU.x*52.)*.5)-.5);float ag=1.-smoothstep(.085,.115,length(q*vec2(1.,.62)));vec3 c=mix(vec3(.03,.44,.41),vec3(.004,.02,.02),ag);vec3 N=normalize(vN);vec3 col=luzS(c,N,60.,.8,vec3(.35,1.,.9));col+=vec3(.02,.13,.12)*(1.-ag)*exp(-length(vV)*.08);gl_FragColor=fin(col,1.);}`)); jj.frustumCulled = false; esc.add(jj);
  /* viñeta: va dentro de la escena para no apagar los rótulos */
  const vi = new T3.Mesh(new T3.PlaneGeometry(2, 2), new T3.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;void main(){float v=smoothstep(.62,1.5,length((u-vec2(.22,0.))*vec2(.95,1.05))),l=(1.-smoothstep(-1.,.12,u.x))*.62*(1.-.5*u.y*u.y);gl_FragColor=vec4(.012,.003,.005,1.-(1.-v)*(1.-l));}' })); vi.renderOrder = 9; vi.frustumCulled = false; esc.add(vi);
  /* rótulos: flotan dentro del conducto, delante de cada parada */
  E.forEach((e, i) => { const W = 1500, H = 900, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.textBaseline = 'alphabetic'; x.shadowColor = 'rgba(0,0,0,.85)'; x.shadowBlur = 26; if ('letterSpacing' in x) x.letterSpacing = '-4px'; x.font = '620 134px Archivo,"Segoe UI",Arial'; const parte = (t, w) => t.split('\n').flatMap(q => { const o = []; let l = ''; for (const p of q.split(' ')) { if (l && x.measureText(l + ' ' + p).width > w) { o.push(l); l = p; } else l = l ? l + ' ' + p : p; } o.push(l); return o; });
    const A = parte(e.h, W - 60); x.font = '500 62px Archivo,"Segoe UI",Arial'; if ('letterSpacing' in x) x.letterSpacing = '0px'; const B = e.x ? parte(e.x, W - 60) : [], al = A.length * 134 + (B.length ? 34 + B.length * 80 : 0); let y = (H - al) / 2 + 106; x.font = '620 134px Archivo,"Segoe UI",Arial'; if ('letterSpacing' in x) x.letterSpacing = '-4px'; x.fillStyle = '#fffaf0'; for (let k = 0; k < 2; k++) A.forEach((q, j) => x.fillText(q, 30, y + j * 134)); y += A.length * 134 + 10; x.font = '500 62px Archivo,"Segoe UI",Arial'; if ('letterSpacing' in x) x.letterSpacing = '0px'; x.fillStyle = '#f6e9d2'; for (let k = 0; k < 2; k++) B.forEach((q, j) => x.fillText(q, 30, y + j * 80));
    const t = new T3.CanvasTexture(c); t.minFilter = T3.LinearFilter; t.generateMipmaps = false; const u = { uTx: { value: t }, uA: { value: 0 } };
    const m = new T3.Mesh(new T3.PlaneGeometry(1, H / W), new T3.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D uTx;uniform float uA;void main(){vec4 c=texture2D(uTx,u);gl_FragColor=vec4(c.rgb,c.a*uA);}' })); m.renderOrder = 10; m.frustumCulled = false; m.userData = { u, desborda: al > H - 20 }; esc.add(m); textos.push(m); });
  E.forEach((e, i) => { pose(e, 0); const m = textos[i], D = 3, alto = 2 * D * Math.tan(cam.fov * PI / 360), an = alto * 16 / 9 * .47; m.scale.set(an, an, 1); m.position.set(-alto * 16 / 9 / 2 * .885 - alto * DES / 900 + an / 2, 0, -D).applyMatrix4(cam.matrixWorld); m.quaternion.copy(cam.quaternion); });
  return { via, vena, hema, piedra };
}
/* cámara: mira hacia donde sigue el conducto; el giro es sobre la vertical */
const mira = s => new T3.Vector3(cx(s + 3.2) - cx(s - .4), cy(s + 3.2) - cy(s - .4), -3.6).normalize();
function pose(q, t) {
  const r = q.y, f = mira(q.s), g = f.clone(); if (r) { const h = new T3.Vector3(cx(q.s - 3.2) - cx(q.s + .4), cy(q.s - 3.2) - cy(q.s + .4), 3.6).normalize(), k = Math.abs(Math.sin(r / 2)) ** 2; const c = Math.cos(r), s = Math.sin(r); const base = f.clone().multiplyScalar(1 - k).add(new T3.Vector3(-h.x, h.y, -h.z).multiplyScalar(k)); g.set(base.x * c + base.z * s, base.y, -base.x * s + base.z * c).normalize(); }
  const am = CALMA ? 0 : .035; cam.position.set(cx(q.s) + q.ox + am * Math.sin(t * .7) + (q.kx || 0), cy(q.s) + q.oy + am * Math.sin(t * .53 + 1) + (q.ky || 0), -q.s); cam.lookAt(cam.position.clone().add(g)); if (q.kr) cam.rotateZ(q.kr); cam.updateMatrixWorld();
}

/* ---------- estado: función pura de dos paradas y del tramo recorrido ---------- */
let i = 0, de = E[0], a = E[0], t0 = -1e9, dur = 1, fl = 0, ult = 0, obj, W, pv = null, corr = 0;
const mez = (x, y, k) => x + (y - x) * k, sua = k => k < 0 ? 0 : k > 1 ? 1 : k * k * k * (k * (k * 6 - 15) + 10);
function estado(ah) {
  const k = Math.min(1, Math.max(0, (ah - t0) / 1000 / dur)), e = sua(k), q = {}; for (const c of Object.keys(Z)) q[c] = mez(de[c], a[c], e); q.k = k; q.e = e; q.flash = 0;
  if (enSangre(de) !== enSangre(a)) { const m = e < .5, u = m ? e * 2 : (e - .5) * 2; q.s = m ? de.s + (enSangre(a) ? 7.5 : 5) * u * u : a.s - (enSangre(a) ? 12 : 5) * (1 - u) * (1 - u); q.y = m ? de.y : a.y; q.t = m ? de.t : a.t; q.flash = Math.max(0, 1 - Math.abs(e - .5) * 5); }
  if (de.y !== a.y) { const g = a.s < 13 ? sua((k - .6) / .4) : sua(k / .6); q.y = mez(de.y, a.y, g); if (a.s < 13) q.s = mez(de.s, a.s, sua(k / .85)); if (a.j && !de.j) q.j = Math.min(1, Math.max(0, (k - .3) / .55)); }
  if (a.j && !de.j) { const v = sua((k - .75) / .25); for (const c of ['d', 't', 'p', 'b', 'ar', 'r']) q[c] = mez(de[c], a[c], v); }
  /* de este lado de la piedra la orina está clara */
  if (q.s < 90) { const arr = Math.min(1, Math.max(0, (q.s - 39.6) / 2.2)); const pico = Math.max(de.s < 90 ? de.t : 0, a.s < 90 ? a.t : 0); q.tv = de.s < 40 || a.s < 40 ? pico * arr : q.t; if (de.s < 40 !== a.s < 40) q.d = Math.max(de.d, a.d) * (a.s < 13 ? 1 : 1); } else q.tv = 0;
  return q;
}
const ruta = $('#ruta'), RL = ruta.getTotalLength(); const mp = s => { if (s < 13) { const u = s / 13; return { x: 92 - 2 * u, y: 202 - 22 * u }; } return ruta.getPointAtLength(RL * Math.min(1, (s - 13) / 50)); };
{ const p = mp(PIEDRA); $('#pied').setAttribute('cx', p.x); $('#pied').setAttribute('cy', p.y); }
function pinta(ah) {
  const t = ah / 1000, dt = Math.min(.1, Math.max(0, t - ult)); ult = t; const q = estado(ah), v = (k, x) => uni[k].value = x; fl += dt * (enSangre({ s: q.s }) ? 5.2 : -6 * Math.max(0, -q.f)); const san = q.s > 90;
  const lat = q.p > 60 ? Math.pow(Math.max(0, Math.sin(t * (san ? 12 : 8) / 2)), 8) : 0;
  v('uT', t % 3600); v('uFl', fl); v('uDil', Math.min(1.08, q.d + lat * .03)); v('uJ', q.j); v('uTurb', q.tv); v('uRojo', q.r); v('uPul', lat); v('uSan', san ? 1 : 0); v('uCa', san ? .035 : q.s < 11.5 ? mez(.024, .07, sua((q.s - 7) / 4.5)) : mez(.07, .022, sua((q.s - 52) / 5))); v('uBac', q.b); v('uBacS', q.bs); v('uAbx', q.a); v('uAbxR', q.ar);
  const dp = Math.abs(q.s - PIEDRA); v('uCut', gl && q.k < 1 && (de.s < 40) !== (a.s < 40) ? Math.min(1, Math.max(0, 1.5 - dp / 2.2)) : 0);
  if (a.golpe && de.s < a.s && !CALMA) { const u = (ah - t0) / 1000 - dur * .82; if (u > 0 && u < 1.1) { const z = Math.exp(-u * 4.5) * .16; q.kx = z * Math.sin(u * 47); q.ky = z * Math.cos(u * 39); q.kr = z * .35 * Math.sin(u * 31); } if (q.k < 1) q.s += .55 * Math.sin(PI * Math.min(1, Math.max(0, (q.k - .62) / .38))); }
  if (san && !CALMA) q.kr = .015 * Math.sin(t * 1.1);
  obj.via.visible = !san; obj.vena.visible = obj.hema.visible = san; obj.piedra.visible = !san; obj.piedra.position.set(cx(PIEDRA) + .02, cy(PIEDRA) + .22 * Math.min(1, q.j * 1.6), -PIEDRA); obj.piedra.rotation.set(.3, .5, .2);
  pose(q, t); textos.forEach((m, j) => { const act = E[j] === a, vis = act ? sua((q.k - .55) / .4) : E[j] === de ? 1 - sua(q.k / .16) : 0; m.userData.u.uA.value = vis; m.visible = vis > .003; });
  rend.render(esc, cam); hud(q, san);
}
function hud(q, san) {
  const p = san ? { x: 46, y: 46 } : mp(q.s); $('#yo').setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`); $('#mapa').classList.toggle('jj', q.j > .6);
  $('#flash').style.opacity = (q.flash * .92).toFixed(3); const c = (q.k > .5 ? a : de).l; if ($('#lugar').textContent !== c) $('#lugar').textContent = c;
  const v = !!a.v && q.k > .7; $('#vit').classList.toggle('on', v); const pr = !v && !san && q.p > 3 && (q.s > 41 || q.j > .5); $('#pre').classList.toggle('on', pr); if (pr) { const n = q.p; $('#pre i').style.setProperty('--v', Math.max(4, n) + '%'); $('#pre i').style.setProperty('--c', n > 70 ? '#ff6446' : n > 35 ? '#f2b45a' : '#58d3bd'); $('#pre b').textContent = n > 70 ? 'muy alta' : n > 35 ? 'alta' : 'baja'; }
}
/* ---------- mandos ---------- */
const ahora = () => performance.now();
function ir(k, ya) {
  if (k < 0 || k >= E.length) return; const q = E[k]; if (gl && !ya && !CALMA) { de = k === i + 1 ? E[i] : E[k]; t0 = ahora(); dur = q.seg; if (de === q) t0 -= 1e6; } else { de = q; t0 = ahora() - 1e7; }
  const salto = de === q && k !== i; i = k; a = q; if (salto) { $('#negro').classList.add('on'); setTimeout(() => $('#negro').classList.remove('on'), 120); }
  $('#txt').innerHTML = `<b></b><span></span>`; $('#txt b').textContent = q.h; $('#txt span').textContent = q.x; if (!gl) hud({ ...q, k: 1, flash: 0 }, enSangre(q)); notas();
}
/* si se pulsa en pleno vuelo, termina el vuelo; el siguiente clic avanza */
const volando = () => gl && ahora() - t0 < dur * 1000 * .93; const avanza = () => volando() ? (t0 = ahora() - dur * 1000 * 1.001) : ir(i + 1);
function notas() { if (!pv || pv.closed) return; const d = pv.document; d.body.innerHTML = ''; const p = (t, s) => { const e = d.createElement('p'); e.textContent = t; e.style.cssText = s; d.body.append(e); }; p(`${i + 1}/${E.length} · ${a.l}`, 'color:#f2b45a;font-size:20px'); p(a.h, 'font-size:34px;font-weight:700'); p(a.n, 'font-size:27px;line-height:1.45'); p('Siguiente: ' + (E[i + 1] ? E[i + 1].h : 'fin'), 'color:#aaa;font-size:21px;margin-top:40px'); }
let av; const aviso = t => { $('#aviso').textContent = t; $('#aviso').classList.add('on'); clearTimeout(av); av = setTimeout(() => $('#aviso').classList.remove('on'), 4000); };
$('#ayuda').innerHTML = '<b>▶, espacio o clic</b> avanzar (en pleno vuelo, lo termina) · <b>◀</b> volver · <b>P</b> notas · <b>F</b> pantalla completa · <b>A</b> quitar o poner el movimiento · <b>B</b> negro · <b>H</b> ayuda';
function tecla(ev) { const k = ev.key; if (ev.ctrlKey || ev.metaKey || ev.altKey) return; if (['ArrowRight', 'PageDown', ' ', 'Enter', 'ArrowDown'].includes(k)) { ev.preventDefault(); if (!ev.repeat) avanza(); } else if (['ArrowLeft', 'PageUp', 'ArrowUp', 'Backspace'].includes(k)) { ev.preventDefault(); ir(i - 1); } else if (k === 'Home') ir(0); else switch (k.toLowerCase()) { case 'p': pv = window.open('', 'notas-viaje', 'width=900,height=700'); if (pv) { pv.document.title = 'Notas'; pv.document.body.style.cssText = 'background:#111;color:#eee;font-family:sans-serif;padding:24px'; pv.document.onkeydown = tecla; notas(); } break; case 'f': document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); break; case 'a': CALMA = !CALMA; aviso(CALMA ? 'Sin movimiento' : 'Con movimiento'); break; case 'b': case '.': $('#negro').classList.toggle('on'); break; case 'h': $('#ayuda').classList.toggle('on'); } }
addEventListener('keydown', tecla); $('#esc').addEventListener('click', avanza); let rt; addEventListener('mousemove', () => { document.body.classList.remove('sinraton'); clearTimeout(rt); rt = setTimeout(() => document.body.classList.add('sinraton'), 2000); });
/* ---------- tamaño y calidad: si el equipo va justo, baja la resolución antes que la fluidez ---------- */
let cal = /baja/.test(Q) ? .5 : 1, lento = 0, cu = 0, tp = 0;
function talla() { const k = Math.min(innerWidth / 1600, innerHeight / 900); $('#esc').style.transform = `scale(${k}) translate(-50%,-50%)`; if (gl && rend) { const h = Math.min(1080, 900 * k * (devicePixelRatio || 1)) * cal; rend.setPixelRatio(1); rend.setSize(Math.round(h * 16 / 9), Math.round(h), false); uni.uPx.value = h; } }
addEventListener('resize', talla);
function bucle(t) { if (!gl) return; const d = t - tp; tp = t; if (!window.__quieto) { cu++; if (cu > 20 && d < 400 && d > 30) lento++; if (cu >= 80) { if (lento > 40 && cal > .4) { cal *= .8; talla(); } cu = lento = 0; } pinta(ahora()); } requestAnimationFrame(bucle); }
function plano(m) { gl = false; document.body.classList.add('plano'); $('#cv').style.display = 'none'; aviso(m); ir(i, 1); }
(async () => {
  try { await Promise.all([document.fonts.load('620 134px Archivo'), document.fonts.load('500 62px Archivo')]); } catch {}
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) CALMA = true;
  const h = parseInt(location.hash.slice(1)); if (h > 0 && E[h]) i = h;
  try { if (/2d/.test(Q)) throw 0; obj = monta(); talla(); $('#cv').addEventListener('webglcontextlost', ev => { ev.preventDefault(); plano('Se ha perdido la gráfica: sigue solo con texto'); }); } catch (err) { if (err) console.warn(err); talla(); plano('Este equipo no puede mostrar el viaje en 3D: queda solo el texto'); }
  if (gl) ir(i, 1); talla(); window.__viaje = { E, ir, avanza, pinta, estado, textos, get i() { return i; }, get gl() { return gl; }, get cal() { return cal; }, vuelo(k, f) { ir(k, 1); if (k) { de = E[k - 1]; dur = a.seg; t0 = 1e6 - dur * 1000 * f; pinta(1e6); } else pinta(1e6); }, rend: () => rend };
  requestAnimationFrame(bucle); document.body.dataset.ready = 1;
})();
})();
