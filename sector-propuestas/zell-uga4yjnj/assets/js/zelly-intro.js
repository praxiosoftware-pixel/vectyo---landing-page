/* Introducción de Zelly World: Zelly en vivo. Se carga solo cuando se muestra la entrada.
   La luz y la mirada siguen al cursor o al dedo. "Apagar la luz" lo pasa a la noche.
   Al entrar se corta la luz, quedan los ojos y los dientes en lo negro y aparece el sitio. */
import {zelly} from './zelly.js';

const gate = document.querySelector('.wow-intro'), cv = gate.querySelector('canvas'), llave = gate.querySelector('[data-luz]');
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mix = (a, b, k) => a + (b - a) * k, lim = x => Math.min(1, Math.max(0, x));
let noche = 0;
const luz = on => {
  noche = on;
  gate.classList.toggle('noche', !!on);
  llave.textContent = on ? 'Prender la luz' : 'Apagar la luz';
  const tema = document.querySelector('meta[name="theme-color"]');
  if (gate.isConnected) tema.content = on ? '#0c0203' : '#ffc400';
};
llave.addEventListener('click', () => luz(1 - noche));

try {
  const z = await zelly(cv, {base:'assets/img/zelly/', foco:[.335, .45]}), s = z.st, t0 = performance.now();
  let punto = null, sale = 0, listo;
  s.ap = quieto ? 1 : 0;
  const mover = e => {
    const r = cv.getBoundingClientRect();
    punto = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  };
  gate.addEventListener('pointermove', mover);
  gate.addEventListener('pointerdown', mover);

  if (!quieto) gate.salir = fin => { sale = performance.now(); listo = fin; luz(1); gate.classList.add('chau'); };

  const cuadro = ahora => {
    if (!gate.isConnected) return z.fin();
    requestAnimationFrame(cuadro);
    const d = (ahora - t0) / 1000, k = quieto ? 1 : .09;
    const p = punto || (quieto ? [.4, .35] : [.42 + Math.sin(d * .55) * .3, .42 + Math.cos(d * .8) * .2]);
    const a = z.apunta(...p);
    s.luz = [mix(s.luz[0], a.luz[0], k), mix(s.luz[1], a.luz[1], k)];
    s.mir = [mix(s.mir[0], a.mir[0], k * .8), mix(s.mir[1], a.mir[1], k * .8)];
    // el tubo titila antes de apagarse
    const titila = noche && s.no < .97 && !quieto && Math.random() < .25 ? .5 : 1;
    s.no = quieto ? noche : mix(s.no, noche * titila, sale ? .22 : .12);
    if (sale) {
      const e = (ahora - sale) / 1000;
      s.neg = lim((e - .3) / .4);
      s.ap = Math.min(s.ap, 1 - lim((e - .35) / .5));
      cv.style.opacity = 1 - lim((e - 1.25) / .3);
      if (e > 1.6 && listo) { listo(); listo = null; }
    } else if (d > .9) s.ap = Math.min(1, s.ap + .02);
    z.pinta(quieto ? 1 : d);
  };
  requestAnimationFrame(cuadro);
  gate.classList.add('viva');
} catch {
  gate.classList.add('foto');   // sin WebGL: la misma cara, fija
}
