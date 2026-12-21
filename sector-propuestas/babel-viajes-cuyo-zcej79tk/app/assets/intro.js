// Presentación del CRM de Babel: WebGL (malla y distorsión líquida), partículas, recorrido con scroll y más.
import * as fx from './fx.js';
import { iconos } from './iconos.js';
import { MODULOS } from './modulos.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ---------- módulos (tarjetas con tilt 3D) ----------
$('.grilla').innerHTML = MODULOS.filter(m => m.rol.includes('a')).map((m, i) => `<a href="admin.html#/${m.id}" class="mod glass entrar${i === 4 || i === 6 || i === 10 ? ' gborde' : ''}" data-tilt="12" data-reveal data-cursor="abrir">
  ${i === 4 || i === 6 || i === 10 ? '<i class="gb"></i>' : ''}<span class="mi"><i data-i="${m.ico}"></i></span><b>${m.nombre}</b><small>${m.desc}</small><i data-i="ir" class="ir"></i></a>`).join('');
iconos();
fx.base();
const S = fx.scrollSuave(null, { factor: .085 });

// ---------- WebGL ----------
const NOISE = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;
function programa(canvas, frag) {
  const g = canvas.getContext('webgl', { premultipliedAlpha: false, antialias: false });
  if (!g) return null;
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.warn(g.getShaderInfoLog(o)); return o; };
  const p = g.createProgram();
  g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  g.attachShader(p, sh(g.FRAGMENT_SHADER, 'precision highp float;' + NOISE + frag));
  g.linkProgram(p); g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
  const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  const U = {}; const u = n => U[n] ??= g.getUniformLocation(p, n);
  const tam = (esc = 1) => { const r = canvas.getBoundingClientRect(), d = Math.min(1.5, devicePixelRatio) * esc; canvas.width = r.width * d; canvas.height = r.height * d; g.viewport(0, 0, canvas.width, canvas.height); };
  return { g, u, tam, dibujar() { g.drawArrays(g.TRIANGLE_STRIP, 0, 4); } };
}

// malla de color de la portada (reacciona al mouse)
const malla = programa($('.gl-malla'), `uniform vec2 r;uniform float t;uniform vec2 m;
void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv;p.x*=r.x/r.y;float t2=t*.05;
vec2 q=vec2(n(p*1.4+t2),n(p*1.4-t2+4.));float a=n(p*1.1+q*1.7+t2*2.);float b=n(p*1.7-q+vec2(t2,-t2)+9.);
vec3 col=mix(vec3(.957,.965,.988),vec3(.86,.89,.98),smoothstep(.2,.8,a));
col=mix(col,vec3(.72,.78,1.),smoothstep(.55,.95,b)*.7);
col=mix(col,vec3(1.,.85,.91),smoothstep(.62,1.,n(p*1.3+q*2.-t2))*.65);
float d=distance(uv,vec2(m.x,1.-m.y));col=mix(col,vec3(.8,.85,1.),smoothstep(.5,0.,d)*.45);
col=mix(col,vec3(.97,.975,.99),smoothstep(.35,1.,1.-uv.x)*.35);
gl_FragColor=vec4(col,1.);}`);

// foto con distorsión líquida y aberración de color
const liq = programa($('.gl-liquido'), `uniform sampler2D tx;uniform vec2 r;uniform vec2 ir;uniform float t;uniform vec2 m;uniform float f;
void main(){vec2 uv=gl_FragCoord.xy/r;uv.y=1.-uv.y;float ra=r.x/r.y,ia=ir.x/ir.y;
vec2 s=ra>ia?vec2(1.,ia/ra):vec2(ra/ia,1.);vec2 c=(uv-.5)*s*.94+.5;
float d=distance(uv*vec2(ra,1.),m*vec2(ra,1.));float w=smoothstep(.38,0.,d)*f;
vec2 dis=vec2(n(uv*3.5+t*.25)-.5,n(uv*3.5-t*.25+7.)-.5);
vec2 off=dis*(.014+w*.07)+normalize(uv-m+.0001)*w*.035*sin(d*28.-t*5.);
vec3 col=vec3(texture2D(tx,c+off*1.15).r,texture2D(tx,c+off).g,texture2D(tx,c+off*.85).b);
col=mix(col,col*vec3(.92,.95,1.08),.3);gl_FragColor=vec4(col,1.);}`);

let mx = .5, my = .5, lmx = .5, lmy = .5, fuerza = 0, fMeta = 0;
addEventListener('pointermove', e => { mx = e.clientX / innerWidth; my = e.clientY / innerHeight; }, { passive: true });
const foto = $('.hero-foto');
let fx_x = .5, fx_y = .5;
foto.addEventListener('pointermove', e => { const r = foto.getBoundingClientRect(); fx_x = (e.clientX - r.left) / r.width; fx_y = (e.clientY - r.top) / r.height; fMeta = 1; });
foto.addEventListener('pointerleave', () => fMeta = 0);
if (liq) {
  const img = new Image(); img.src = 'img/buzios.jpg';
  img.onload = () => {
    const { g } = liq, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t);
    [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T].forEach(k => g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE));
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
    try { g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img); foto.classList.add('gl-ok'); liq.ir = [img.width, img.height]; } catch (e) { console.warn('Sin textura (abrir por http)'); }
  };
}
const tams = () => { malla && malla.tam(.6); liq && liq.tam(1); };
tams(); addEventListener('resize', tams);

// ---------- partículas de la portada (constelación) ----------
fx.particulas($('.hero-part'), { cantidad: 80, color: 'rgba(35,64,200,.45)', enlazar: 120, repeler: 110, tam: 1.8 });

// ---------- titular: letras que entran y reaccionan al cursor ----------
const h1 = fx.partir($('.k1'));
setTimeout(() => h1.classList.add('ver'), 250);
const letras = $$('.ch', h1);
addEventListener('pointermove', e => {
  if (scrollY > innerHeight) return;
  letras.forEach(l => {
    const r = l.getBoundingClientRect(), d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
    const k = fx.clamp(1 - d / 160);
    l.style.translate = `0 ${-k * 16}px`; l.style.scale = 1 + k * .12; l.style.color = k > .25 ? `color-mix(in srgb, var(--mg) ${k * 100}%, currentColor)` : '';
  });
}, { passive: true });
$$('.k2, .k3').forEach(fx.partir);

// etiquetas que se desordenan y se arman al aparecer
const ioScr = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fx.scramble(e.target, e.target.dataset.txt, 900); ioScr.unobserve(e.target); } }), { threshold: .6 });
$$('[data-scr]').forEach(el => { el.dataset.txt = el.textContent; ioScr.observe(el); });
fx.aparecer();
fx.magnetico(); fx.tilt();

// ---------- marquee ----------
fx.marquee($('.m1'), { vel: 70, dir: 1, scroll: S });
fx.marquee($('.m2'), { vel: 50, dir: -1, scroll: S });

// ---------- recorrido: escena fija contada con el scroll ----------
const rec = $('.recorrido'), pasos = $$('.pasos li'), capas = $$('.capa'), blob = $('.blob path'), lleno = $('.rt-lleno'), avion = $('.avion'), rutaP = $('#rutaP');
const L = rutaP.getTotalLength(); lleno.style.strokeDasharray = L; lleno.style.strokeDashoffset = L;
// formas del blob para cada paso (mismos puntos: se pueden interpolar)
const FORMAS = [[1, .82, 1.06, .9, 1.1, .86, .98, .92], [.9, 1.12, .84, 1.08, .88, 1.14, .86, 1.04], [1.12, .9, 1.02, .82, 1.08, .94, 1.12, .84], [.86, 1.04, 1.14, .9, .84, 1.08, .92, 1.12], [1.04, 1.04, .9, 1.1, 1.04, .9, 1.1, .96]];
function blobPath(rad, t) {
  const n = rad.length, pts = rad.map((r, i) => { const a = i / n * Math.PI * 2 + t * .15, R = 215 * r * (1 + .03 * Math.sin(t * 1.3 + i)); return [300 + Math.cos(a) * R, 300 + Math.sin(a) * R]; });
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < n; i++) { const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`; }
  return d + 'Z';
}
let pasoAct = -1, anillo = $('.an');

// ---------- antes y ahora: tipografía cinética ----------
const ka = $('.k-a'), kb = $('.k-b'), antes = $('.antes');

// ---------- barra y progreso ----------
const barra = $('.barra'), prog = $('.progreso i');
let ultY = 0;

// ---------- cierre: partículas que forman un texto ----------
let puntosTxt = null;
function muestrear(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `900 ${Math.min(w / 5.2, 210)}px Montserrat`; x.fillText('Babel CRM', w / 2, h * .36);
  const d = x.getImageData(0, 0, w, h).data, pts = [], paso = Math.max(5, Math.round(w / 240));
  for (let y = 0; y < h; y += paso) for (let xx = 0; xx < w; xx += paso) if (d[(y * w + xx) * 4 + 3] > 128) pts.push({ x: xx, y });
  for (let i = pts.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [pts[i], pts[j]] = [pts[j], pts[i]]; }
  return pts;
}
let cierreP = null;
const ioC = new IntersectionObserver(es => {
  if (!es[0].isIntersecting || cierreP) return;
  document.fonts.ready.then(() => {
    cierreP = fx.particulas($('.cierre-part'), { cantidad: 1100, tam: 1.5, repeler: 70, color: p => p.i % 7 === 0 ? 'rgba(255,141,184,.95)' : 'rgba(205,218,255,.9)',
      destino: (i, n, w, h) => { puntosTxt ??= muestrear(Math.round(w), Math.round(h)); return puntosTxt[i % puntosTxt.length]; } });
  });
}, { threshold: .2 });
ioC.observe($('.cierre'));

// ---------- transición de página al CRM ----------
const telon = $('.telon');
document.addEventListener('click', e => {
  const a = e.target.closest('a.entrar'); if (!a) return;
  e.preventDefault();
  telon.style.setProperty('--tx', e.clientX + 'px'); telon.style.setProperty('--ty', e.clientY + 'px');
  telon.classList.add('cubre');
  sessionStorage.setItem('babel-telon', '1');
  setTimeout(() => location.href = a.getAttribute('href'), 820);
});
addEventListener('pageshow', () => telon.classList.remove('cubre'));
$$('[data-scroll]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = $(a.getAttribute('href')); S.ir(t.getBoundingClientRect().top + scrollY - 20); }));

// ---------- un solo loop para todo lo que depende del scroll y el tiempo ----------
const parallax = $$('[data-par]');
(function loop(tms) {
  const t = tms / 1000, y = scrollY, vh = innerHeight;
  lmx = fx.lerp(lmx, mx, .05); lmy = fx.lerp(lmy, my, .05);
  if (malla && y < vh) { const { g, u } = malla; g.uniform2f(u('r'), g.canvas.width, g.canvas.height); g.uniform1f(u('t'), t); g.uniform2f(u('m'), lmx, lmy); malla.dibujar(); }
  if (liq && liq.ir && y < vh) {
    fuerza = fx.lerp(fuerza, fMeta, .06);
    const { g, u } = liq; g.uniform2f(u('r'), g.canvas.width, g.canvas.height); g.uniform2f(u('ir'), liq.ir[0], liq.ir[1]); g.uniform1f(u('t'), t);
    g.uniform2f(u('m'), fx_x, fx_y); g.uniform1f(u('f'), fuerza); liq.dibujar();
  }
  // portada: la foto se va con parallax y el texto sube
  $('.hero-txt').style.transform = `translateY(${y * -.18}px)`; foto.style.transform = `translateY(${y * .12}px) rotate(${y * .006}deg)`;
  // barra
  const doc = document.documentElement.scrollHeight - vh;
  prog.style.transform = `scaleX(${y / doc})`;
  barra.classList.toggle('oculta', y > ultY + 2 && y > 300); if (y < ultY - 2) barra.classList.remove('oculta'); ultY = y;
  // recorrido
  const r = rec.getBoundingClientRect(), p = fx.clamp(-r.top / (r.height - vh));
  const f = p * 4, i0 = Math.min(3, Math.floor(f)), k = f - i0, ke = k * k * (3 - 2 * k);
  blob.setAttribute('d', blobPath(FORMAS[i0].map((v, j) => fx.lerp(v, FORMAS[i0 + 1][j], ke)), t));
  const paso = Math.min(4, Math.floor(p * 5 + .0001));
  if (paso !== pasoAct) { pasoAct = paso; pasos.forEach((l, i) => l.classList.toggle('on', i === paso)); capas.forEach((c, i) => c.classList.toggle('on', i === paso)); anillo.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(.34,1.56,.64,1)'; anillo.style.strokeDashoffset = paso >= 3 ? 314 * .5 : 314; }
  lleno.style.strokeDashoffset = L * (1 - p);
  const pt = rutaP.getPointAtLength(L * p), pt2 = rutaP.getPointAtLength(Math.min(L, L * p + 1));
  avion.setAttribute('transform', `translate(${pt.x} ${pt.y}) rotate(${Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI})`);
  // antes y ahora
  const ra = antes.getBoundingClientRect(), pa = (vh - ra.top) / (vh + ra.height), v = S.vel();
  ka.style.transform = `translateX(${-pa * 40}%) skewX(${fx.clamp(-v * .5, -15, 15)}deg)`; kb.style.transform = `translateX(${-60 + pa * 40}%) skewX(${fx.clamp(-v * .5, -15, 15)}deg)`;
  // parallax de las fotos
  parallax.forEach(im => { const rr = im.parentElement.getBoundingClientRect(); if (rr.bottom < 0 || rr.top > vh) return; im.style.translate = `0 ${(rr.top + rr.height / 2 - vh / 2) * +im.dataset.par}px`; });
  requestAnimationFrame(loop);
})(0);
