import { armar, $, $$, tarjeta, publicadas, conectarSalidas, alCambiarSalidas, aparecer, src, esc, G_SVG, D } from './web.js';

// ---------- intro: globo que gira con su órbita, la palabra que se limpia, "Cuyo" y todo sube (≈2,9 s)
const intro = $('#intro');
if (document.documentElement.classList.contains('con-intro')) {
  const ch = $('.chispas', intro);
  ch.innerHTML = Array.from({ length: 34 }, (_, i) => `<i style="--i:${i};--a:${i * (360 / 34) + Math.random() * 8}deg;--r:${120 + Math.random() * 260}px"></i>`).join('');
  let ido = false;
  const salir = () => { if (ido) return; ido = true; sessionStorage.setItem('babel-intro', 1); intro.classList.add('sube');
    setTimeout(() => document.documentElement.classList.remove('con-intro'), 250); setTimeout(() => intro.remove(), 820); };
  setTimeout(salir, 2100);
  intro.addEventListener('click', salir);
} else intro.remove();

armar('index', { oscura: true });
conectarSalidas();

// ---------- héroe: fotos que se cruzan despacio
const HERO = [['hero-playa', 'Costa de Brasil'], ['buzios', 'Búzios'], ['turquia', 'Capadocia, Turquía'], ['hero-familia', 'En familia'], ['europa', 'París'], ['peru', 'Machu Picchu']];
$('#fotos').innerHTML = HERO.map(([f, n], i) => `<img src="../img/fotos/${f}.webp" alt="${esc(n)}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>`).join('');
$('#puntos').innerHTML = HERO.map(() => '<i></i>').join('');
let h = -1;
const fotos = $$('#fotos img'), pts = $$('#puntos i');
function siguiente() {
  h = (h + 1) % HERO.length;
  fotos.forEach((f, i) => f.classList.toggle('on', i === h));
  pts.forEach((p, i) => { p.classList.remove('on'); if (i === h) { void p.offsetWidth; p.classList.add('on'); } });
  const l = $('#lugar'); l.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.22,1,.36,1)' }); l.textContent = HERO[h][1];
}
siguiente(); setInterval(siguiente, 6000);

$('#buscar').addEventListener('submit', e => { e.preventDefault(); const q = e.target.q.value.trim(); location.href = 'salidas.html' + (q ? '#q=' + encodeURIComponent(q) : ''); });

// ---------- lo que viene de la vidriera del panel
function pintar() {
  const pub = publicadas(), dest = [...pub.filter(s => s.destacada), ...pub.filter(s => !s.destacada)];
  $('#sugeridos').innerHTML = dest.slice(0, 5).map(s => `<a href="salidas.html#${s.id}" data-destino="${s.id}">${esc(s.nombre)}</a>`).join('');
  $('#carril').innerHTML = dest.slice(0, 8).map(tarjeta).join('');
  const nombres = pub.map(s => s.nombre);
  $('#cinta').innerHTML = [0, 1].map(() => nombres.map((n, i) => i % 3 === 1 ? `<span><em>${esc(n)}</em></span>` : `<span>${esc(n)}</span>`).join('')).join('');
  const fl = pub.filter(s => /img\/ig-/.test(s.flyer || '')).map(s => `<a class="flyer" href="salidas.html#${s.id}" data-destino="${s.id}"><img src="${src(s.flyer)}" alt="Flyer de ${esc(s.nombre)}" loading="lazy"></a>`);
  $('#flyers').innerHTML = fl.join('') + fl.join('');
}
pintar(); alCambiarSalidas(pintar);

$$('[data-mover]').forEach(b => b.addEventListener('click', () => { const c = $('#carril'); c.scrollBy({ left: +b.dataset.mover * c.firstElementChild.offsetWidth * 1.05, behavior: 'smooth' }); }));
$('#g-cta').innerHTML = G_SVG + 'Crear mi cuenta con Google';

// si llegan con un destino en la dirección (por ejemplo desde Instagram), se abre la ficha
const id = location.hash.slice(1);
if (id && D.salidas().some(s => s.id === id)) import('./web.js').then(m => m.abrirFicha(D.salidas().find(s => s.id === id)));
aparecer(document);
