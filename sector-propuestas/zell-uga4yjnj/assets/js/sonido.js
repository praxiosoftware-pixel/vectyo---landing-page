/* Música del inicio: "wake up" de Zell.
   Es la vista previa oficial de Apple Music (unos 30 segundos): la canción no está guardada en el sitio.
   Al cargar intenta sonar sola (algunos navegadores lo permiten si ya conocen el sitio);
   si no la dejan, arranca con el primer gesto: el título WOWSTAR, Entrar o cualquier clic, toque o tecla.
   También vuelve a intentarlo al regresar al inicio con "atrás". Suena en bucle.
   Botón "sonido" en la barra de arriba para cortarla y volver a ponerla. */
(() => {
  const VOL = .85;
  const song = new Audio('https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/4a/aa/c0/4aaac033-54f4-9a26-8f30-b08dc099628b/mzaf_12507251083194426131.plus.aac.p.m4a');
  song.preload = 'auto';
  song.loop = true;
  song.volume = 0;

  // Solo se calla si la persona la corta en esta visita: cada vez que entra al inicio vuelve a sonar.
  let want = true;
  let byVideo = false, byHidden = false, raf = 0;

  // Sube o baja el volumen de a poco (en iPhone el volumen es fijo y solo corta o suena).
  function fade(to, ms, done) {
    cancelAnimationFrame(raf);
    const from = song.volume, t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / ms);
      song.volume = from + (to - from) * k;
      if (k < 1) raf = requestAnimationFrame(step);
      else if (done) done();
    };
    raf = requestAnimationFrame(step);
  }

  function play() {
    if (song.volume < .3) song.volume = .3;
    const p = song.play();
    if (p) p.then(() => fade(VOL, 400)).catch(() => {});
    else fade(VOL, 400);
  }
  function stop() { fade(0, 350, () => song.pause()); }

  // El primer gesto que el navegador acepte pone la canción. Música, Spotify y "ver video" no la disparan.
  function first(e) {
    if (!want || byVideo || !song.paused) return;
    if (e.type === 'keydown' && (e.key === 'Escape' || e.key === 'Tab')) return;
    if (e.target.closest?.('.snd, a[href]:not([href^="#"]), [data-yt]')) return;
    play();
  }
  ['pointerdown', 'pointerup', 'mousedown', 'touchend', 'click', 'keydown'].forEach(t => document.addEventListener(t, first, true));

  // Intento sin gesto apenas carga; si el navegador lo bloquea, queda esperando el primer toque.
  play();

  // Al volver con "atrás" el navegador restaura la página con el audio frenado: se vuelve a intentar.
  addEventListener('pageshow', e => {
    if (e.persisted && want) play();
  });

  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'snd';
    btn.innerHTML = '<i></i><i></i><i></i><i></i><span>sonido</span>';
    document.getElementById('menuBtn')?.before(btn);

    const render = () => {
      const on = !song.paused;
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', on);
      btn.setAttribute('aria-label', on ? 'Silenciar wake up de Zell' : 'Escuchar wake up de Zell');
    };
    song.addEventListener('play', render);
    song.addEventListener('pause', render);
    song.addEventListener('ended', render);
    render();

    btn.addEventListener('click', () => {
      if (song.paused) {
        want = true;
        play();
      } else {
        want = false;
        stop();
      }
    });

    // Con el video de higher abierto se calla, y vuelve al cerrarlo.
    document.addEventListener('click', e => {
      if (e.target.closest('[data-yt]') && !song.paused) { byVideo = true; stop(); }
    });
    new MutationObserver(() => {
      if (byVideo && !document.documentElement.classList.contains('locked')) {
        byVideo = false;
        if (want) play();
      }
    }).observe(document.documentElement, {attributes: true, attributeFilter: ['class']});
  });

  // Se pausa al cambiar de pestaña y sigue al volver.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !song.paused) { byHidden = true; song.pause(); }
    else if (!document.hidden && byHidden) { byHidden = false; if (want && !byVideo) play(); }
  });
})();
