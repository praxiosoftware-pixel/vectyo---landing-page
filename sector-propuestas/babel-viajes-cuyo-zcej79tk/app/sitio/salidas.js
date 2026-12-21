import { armar, $, $$, tarjeta, publicadas, conectarSalidas, alCambiarSalidas, aparecer, despegar, abrirFicha, wa, D, esc, ico } from './web.js';
armar('salidas', { oscura: true });
conectarSalidas();
$('#wa-medida').href = wa('¡Hola! Quiero armar un viaje a medida 🙌');

// filtro por región con la marca que se desliza
const REG = ['Todas', 'Brasil', 'Caribe', 'Europa', 'Grupales'];
let reg = 'Todas';
const seg = $('#regiones');
seg.innerHTML = '<span class="marca"></span>' + REG.map(r => `<button data-r="${r}">${r}</button>`).join('');
function marcar() {
  const b = $(`[data-r="${reg}"]`, seg), m = $('.marca', seg);
  $$('button', seg).forEach(x => x.classList.toggle('on', x === b));
  m.style.left = b.offsetLeft + 'px'; m.style.width = b.offsetWidth + 'px';
}
seg.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; reg = b.dataset.r; marcar(); pintar(); });

const sinTilde = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function pintar() {
  const q = sinTilde($('#q').value.trim()), o = $('#orden').value;
  const l = publicadas().filter(s => (reg === 'Todas' || s.region === reg) && (!q || sinTilde(`${s.nombre} ${s.region} ${s.dias}`).includes(q)));
  const precio = s => s.precio ?? Infinity; // las "a consultar" van al final
  if (o === 'dest') l.sort((a, b) => (b.destacada ? 1 : 0) - (a.destacada ? 1 : 0));
  if (o === 'bar') l.sort((a, b) => precio(a) - precio(b));
  if (o === 'car') l.sort((a, b) => (b.precio ?? -1) - (a.precio ?? -1));
  $('#grilla').innerHTML = l.length ? l.map(tarjeta).join('') : `<div class="nada"><b>No encontramos «${esc($('#q').value.trim() || reg)}» en la vidriera.</b><p>Pero se lo podemos armar a medida: pasanos fechas y cuántos viajan.</p><a class="btn wa" href="${wa(`¡Hola! Busqué ${$('#q').value.trim() || reg} en la web y no lo encontré. ¿Me arman una cotización? 🙌`)}" target="_blank" rel="noopener">${ico('wa')}Pedir cotización por WhatsApp</a></div>`;
  anchas();
}
// tarjetas anchas: una cada 7, ajustadas para que todas las filas cierren completas (sin huecos)
function anchas() {
  const g = $('#grilla'), cs = $$('.sal', g), cols = getComputedStyle(g).gridTemplateColumns.split(' ').length;
  cs.forEach(c => c.classList.remove('ancha'));
  if (cols < 3 || !cs.length) return;
  const w = new Set(cs.map((_, i) => i).filter(i => i % 7 === 0));
  let falta = (cols - (cs.length + w.size) % cols) % cols;
  for (let i = cs.length - 1; falta > 0 && i > 0; i -= 3) if (!w.has(i) && !w.has(i - 1) && !w.has(i + 1)) { w.add(i); falta--; }
  while ((cs.length + w.size) % cols && w.size) w.delete([...w].pop());
  w.forEach(i => cs[i].classList.add('ancha'));
}
$('#q').addEventListener('input', pintar);
$('#orden').addEventListener('change', pintar);

// desde la dirección: #f=Brasil (región), #q=natal (búsqueda) o #buzios (abre la ficha)
const h = decodeURIComponent(location.hash.slice(1));
if (h.startsWith('f=') && REG.includes(h.slice(2))) reg = h.slice(2);
if (h.startsWith('q=')) $('#q').value = h.slice(2);
pintar();
requestAnimationFrame(marcar); document.fonts?.ready.then(marcar); addEventListener('resize', () => { marcar(); anchas(); });
alCambiarSalidas(pintar);
if (D.salidas().some(x => x.id === h && x.publicada)) setTimeout(() => despegar(h, $(`.sal[data-id="${h}"]`)), 350);
// página propia de una salida (salida-<id>.html): la ficha abre directo, sin despegue
const fija = document.body.dataset.salida, sf = fija && D.salidas().find(x => x.id === fija);
if (sf) abrirFicha(sf, true);
aparecer(document);

// celular: el filtro de regiones se desvanece a la derecha mientras haya más para deslizar
{ const r = $('#regiones'); const fin = () => r.classList.toggle('al-final', r.scrollLeft + r.clientWidth >= r.scrollWidth - 4); r.addEventListener('scroll', fin, { passive: true }); addEventListener('resize', fin); fin(); }
