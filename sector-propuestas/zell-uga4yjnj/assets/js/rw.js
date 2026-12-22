/* ZELL · realwowstar · navegación y escenas compartidas */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const points = '50,2 61.8,33.8 95.7,35.2 69,56.2 78.2,88.8 50,70 21.8,88.8 31,56.2 4.3,35.2 38.2,33.8';
  const star = mono => mono
    ? `<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="${points}" fill="currentColor"/></svg>`
    : '<img src="assets/img/chrome.webp" alt="">';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const RW = window.RW = { star, motion, scenes: {}, scene(name, fn) { this.scenes[name] = fn; } };
  const PAGES = [['index', 'inicio'], ['musica', 'música'], ['fechas', 'fechas'], ['zelly-world', 'zelly world'], ['tienda', 'tienda'], ['club', 'enterate primero'], ['contacto', 'contacto']];
  const here = (location.pathname.split('/').pop() || 'index.html').replace('.html', '') || 'index';
  const SOC = [['instagram', 'https://www.instagram.com/zellwow/', 'Instagram'], ['youtube', 'https://www.youtube.com/@zellwow', 'YouTube'], ['spotify', 'https://open.spotify.com/artist/0bslv0fksKPyIH3LQqHagi', 'Spotify'], ['applemusic', 'https://music.apple.com/ar/artist/zell/1566401986', 'Apple Music'], ['soundcloud', 'https://soundcloud.com/zellwow', 'SoundCloud'], ['x', 'https://twitter.com/zellwow', 'X']];
  RW.SOC = SOC;

  function shell() {
    document.body.insertAdjacentHTML('afterbegin', `
      <a class="skip" href="#main">saltar al contenido</a>
      <header class="nav">
        <a class="brand" href="index.html" aria-label="Zell, inicio">${star()}<b>ZELL</b></a>
        <nav aria-label="Principal">${PAGES.slice(1,7).map(([h,t]) => `<a href="${h}.html" ${h==='tienda'?'data-cartlink':''} ${h===here?'aria-current="page"':''}>${h==='club'?'club':t}</a>`).join('')}</nav>
        <button class="lab" id="menuBtn" aria-expanded="false" aria-controls="menu">menú <i></i></button>
      </header>
      <nav class="menu" id="menu" aria-label="Menú" inert>
        <button class="close lab" id="menuClose">cerrar ×</button>
        <ol>${PAGES.map(([h,t]) => `<li><a href="${h}.html"${h===here?' aria-current="page"':''}>${t}</a></li>`).join('')}</ol>
        <div class="mfoot"><span class="px mute">realwowstar · buenos aires</span><span class="row">${SOC.map(([k,u,n]) => `<a class="lab" href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</span></div>
      </nav>
      <div class="toast" role="status" aria-live="polite"></div>
      <div class="modal" role="dialog" aria-modal="true" aria-label="Video" inert><button class="x lab">cerrar ×</button><div class="box"></div></div>`);
    if (!document.body.hasAttribute('data-nofooter')) document.body.insertAdjacentHTML('beforeend', `
      <footer class="foot">
        <div><h2 class="d">real<br>wowstar</h2>
          <div class="soc">${SOC.map(([k, u, n]) => `<a href="${u}" target="_blank" rel="noopener" aria-label="${n}"><img src="assets/logos/${k}.svg" alt=""></a>`).join('')}</div></div>
        <div><p class="lab mute">sitio</p><ul>${PAGES.slice(0, 4).map(([h, t]) => `<li><a href="${h}.html">${t}</a></li>`).join('')}</ul></div>
        <div><p class="lab mute">más</p><ul>${PAGES.slice(4).map(([h, t]) => `<li><a href="${h}.html">${t}</a></li>`).join('')}</ul></div>
        <div class="seal"><p class="lab mute" style="margin:0">sello</p><img src="assets/logos/dale-play-records.png" alt="Dale Play Records"><span class="boom" aria-label="Boomerang">boom<br>erang</span></div>
        <div class="fine"><span>concepto de Vectyo · no es el sitio oficial</span><span>${here==='index' ? 'suena wake up, <a href="https://music.apple.com/ar/album/wake-up/6804033075?i=6804033378" target="_blank" rel="noopener">vista previa de Apple Music</a> · ' : ''}música, imágenes y logos de sus dueños</span></div>
      </footer>`);
    const btn = $('#menuBtn');
    btn.onclick = () => {
      btn.setAttribute('aria-expanded','true');
      RW.open($('#menu'), () => btn.setAttribute('aria-expanded','false'));
    };
    $('#menuClose').onclick = RW.close;
    $$('[data-star]').forEach(el => el.innerHTML = star(el.dataset.star === 'mono'));
    $$('.head').forEach(el => {
      el.insertAdjacentHTML('afterbegin', `<div class="edition lab"><span>realwowstar</span><span>${String(PAGES.findIndex(([h])=>h===here)+1).padStart(2,'0')} / ${String(PAGES.length).padStart(2,'0')}</span></div>`);
    });
  }

  // Una pila para volver a la ficha correcta al cerrar un video.
  const layers = [];
  function sync() {
    const top = layers.at(-1)?.el;
    document.documentElement.classList.toggle('locked', !!top);
    for (const child of document.body.children) {
      child.inert = child !== top && !child.matches('.toast,script') &&
        (!!top || child.matches('.modal,.sheet,.det,.menu,dialog'));
    }
  }
  RW.open = (el, onClose) => {
    layers.push({el, onClose, prev:document.activeElement});
    el.classList.add('open');
    sync();
    el.scrollTop = 0;
    $('button',el)?.focus({preventScroll:true});
  };
  RW.close = () => {
    const layer = layers.pop();
    if (!layer) return;
    layer.el.classList.remove('open');
    layer.onClose?.();
    sync();
    layer.prev.focus({preventScroll:true});
  };
  addEventListener('keydown', e => { if (e.key === 'Escape' && layers.length) RW.close(); });
  addEventListener('pageshow', e => { if (e.persisted) while(layers.length) RW.close(); });

  function wowIntro(gate) {
    if (gate.hidden) {
      gate.remove();
      return;
    }
    const title = $('.wow-title',gate);
    title.addEventListener('blur', () => title.removeAttribute('data-initial-focus'), {once:true});
    const enter = () => {
      const fin = () => { if (layers.at(-1)?.el === gate) RW.close(); };
      if (gate.hasAttribute('data-leaving')) return fin();   // segundo toque: entra ya
      gate.setAttribute('data-leaving', '');
      if (motion.matches || !gate.animate) return RW.close();
      if (gate.salir) return gate.salir(fin);   // Zelly corta la luz (zelly-intro.js)
      const exit = gate.animate([
        {clipPath:'inset(0 0 0 0)'},
        {clipPath:'inset(0 0 100% 0)'}
      ], {duration:480, easing:'cubic-bezier(.76,0,.24,1)', fill:'forwards'});
      exit.onfinish = fin;
    };
    $$('button:not([data-luz])',gate).forEach(button => button.onclick = enter);
    RW.open(gate, () => {
      window.scrollTo({top:0, behavior:'instant'});
      $('meta[name="theme-color"]').content = '#000000';
      gate.remove();
    });
  }

  // Marca que se navega dentro del sitio, para no repetir la entrada. No depende del referrer: en vectyo.com no se envía.
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href]');
    if (a && !a.target && a.origin === location.origin && !a.getAttribute('href').startsWith('#') && !e.ctrlKey && !e.metaKey && !e.shiftKey)
      try { sessionStorage.setItem('rw-nav', '1'); } catch {}
  });

  // Las páginas internas conservan la entrada breve.
  function intro() {
    const gate = $('.wow-intro');
    if (gate) return wowIntro(gate);
    let internal = false;
    try { internal = !!sessionStorage.getItem('rw-nav'); sessionStorage.removeItem('rw-nav'); } catch {}
    const nav = performance.getEntriesByType('navigation')[0];
    const reload = nav?.type === 'reload';
    if (!reload && (nav?.type === 'back_forward' || location.hash ||
        internal)) return;
    const overlay = document.createElement('div');
    overlay.className = 'intro';
    overlay.setAttribute('role','dialog');
    overlay.setAttribute('aria-modal','true');
    overlay.setAttribute('aria-label','Zell · realwowstar');
    const time = RW.baTime();
    const status = time.h < 7 ? 'zell sigue despierto' : time.h < 13 ? 'zell está durmiendo' : 'zell está despierto';
    overlay.innerHTML = `
      <div class="intro-art" aria-hidden="true">
        <div class="intro-star">${star()}</div>
        <img src="assets/img/sign.svg" alt="">
      </div>
      <div class="intro-caption">
        <span class="lab eyebrow">Buenos Aires, AR · ${time.str.slice(-5)}</span>
        <span class="px">${status}</span>
      </div>
      <button class="lab">saltar intro <span>↗</span></button>`;
    document.body.append(overlay);
    let timer;
    const finish = () => { if (layers.at(-1)?.el === overlay) RW.close(); };
    RW.open(overlay, () => {
      clearTimeout(timer);
      removeEventListener('wheel', finish);
      removeEventListener('touchmove', finish);
      overlay.remove();
    });
    overlay.onclick = finish;
    addEventListener('wheel',finish,{passive:true});
    addEventListener('touchmove',finish,{passive:true});
    timer = setTimeout(finish, motion.matches ? 650 : 1820);
  }

  let timer;
  RW.toast = (title, message) => {
    const el = $('.toast'), b = document.createElement('b');
    b.textContent = title;
    el.replaceChildren(b, message);
    el.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => el.classList.remove('show'), 3500);
  };
  function actions() {
    const modal = $('.modal'), box = $('.box',modal);
    $('.x',modal).onclick = RW.close;
    modal.onclick = e => { if(e.target===modal) RW.close(); };
    let count = 0;
    document.addEventListener('click', e => {
      const a = e.target.closest('[data-yt]'), item = e.target.closest('[data-add]');
      if (a) {
        e.preventDefault();
        box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1&rel=0" title="Video de Zell" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
        RW.open(modal, () => box.replaceChildren());
      }
      if (item) {
        const size = $('.sz [aria-pressed=true]')?.textContent.toUpperCase();
        $('[data-cartlink]').dataset.count = ' (' + (++count) + ')';
        RW.toast('al carrito · ' + count, item.dataset.add + (size?' · talle '+size:'') + '. Tienda de muestra, sin cobros.');
      }
    });
  }

  function reveal() {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if(e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
    }));
    $$('[data-in],.it,.cv,.ln,.ev,.inc>div,.steps li,.perks li').forEach((el,i) => {
      if(el.matches('.it,.cv')) el.style.setProperty('--stagger', (i%4)*45+'ms');
      io.observe(el);
    });
  }

  // Medir sólo al cambiar el layout. Un cuadro por scroll, sin leer geometría entre escrituras.
  function scenes() {
    const list = $$('[data-scene]').map(el => ({el,stage:$('.stage',el)}));
    const nav = $('.nav');
    let dirty = true, frame = 0, height, distance, lastTime = 0;
    // Suavizar únicamente la puesta en escena. La rueda, el teclado y el táctil quedan nativos.
    function run(now = performance.now()) {
      frame = 0;
      const y = scrollY;
      const dt = Math.min(34, Math.max(1, now-lastTime));
      const blend = 1 - Math.exp(-dt / 54);
      lastTime = now;
      if (dirty) {
        dirty = false;
        height = innerHeight;
        distance = Math.max(1,document.documentElement.scrollHeight-height);
        RW.measure?.();
        for (const item of list) {
          const r = item.el.getBoundingClientRect();
          item.top = y+r.top;
          item.bottom = y+r.bottom;
          item.span = Math.max(1,r.height-item.stage.offsetHeight);
          item.last = null;
        }
      }
      for(const item of list) {
        if(item.top > y+height+80 || item.bottom < y-80) continue;
        const target = Math.max(0,Math.min(1,(y-item.top)/item.span));
        if(item.last === target) continue;
        const delta = target-item.last;
        let p = target;
        if(!motion.matches && item.last!==null && Math.abs(delta)<.72 && Math.abs(delta)>.0015) {
          p = item.last + delta*blend;
          ask();
        }
        item.last = p;
        RW.scenes[item.el.dataset.scene]?.(item.el,p);
      }
      RW.track?.(y);
      nav.classList.toggle('solid',y>32);
      if(!motion.matches) nav.style.setProperty('--read',Math.min(1,Math.max(0,y/distance)));
    }
    function ask() { if(!frame) frame=requestAnimationFrame(run); }
    RW.refresh = () => {dirty=true; ask();};
    addEventListener('scroll',ask,{passive:true});
    addEventListener('resize',RW.refresh);
    addEventListener('pageshow',RW.refresh);
    motion.addEventListener('change',RW.refresh);
    const observer = new ResizeObserver(RW.refresh);
    observer.observe(document.body);
    list.forEach(({el}) => observer.observe(el));
    document.fonts.ready.then(RW.refresh);
    run();
  }

  // cuentakilómetros: <span class="odo" data-digits="4">
  RW.odo = (el, value) => {
    if (el._value === value) return;
    el._value = value;
    const s = String(value), mask = [...s].map(c => /\d/.test(c) ? 'd' : c).join('');
    if (el._mask !== mask) {
      el.innerHTML = [...s].map(c => /\d/.test(c)
        ? `<span class="dg"><span>${[0,1,2,3,4,5,6,7,8,9].map(n => `<i>${n}</i>`).join('')}</span></span>`
        : `<span class="dg"><span><i>${c}</i></span></span>`).join('');
      el._mask = mask;
    }
    const fs = parseFloat(getComputedStyle(el).fontSize);
    [...s].forEach((ch, i) => {
      if (!/\d/.test(ch)) return;
      const dg = el.children[i], col = dg.firstElementChild;
      col.style.transform = `translateY(${-ch * 10}%)`;
      // ancho justo de esa cifra, en em para que siga sirviendo si cambia el tamaño de la letra
      const w = col.children[+ch].getBoundingClientRect().width;
      if (w && fs) dg.style.width = (w / fs).toFixed(3) + 'em';
    });
    el.setAttribute('aria-label', s);
    // si la tipografía todavía no cargó, se vuelve a medir cuando llegue
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { el._value = null; RW.odo(el, value); });
  };

  // hora de Buenos Aires
  RW.baTime = () => {
    const d = new Date(), f = new Intl.DateTimeFormat('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', hour: '2-digit', minute: '2-digit', hour12: false, day: '2-digit', month: '2-digit', year: 'numeric' });
    const parts = Object.fromEntries(f.formatToParts(d).map(p => [p.type, p.value]));
    return { str: `${parts.day}/${parts.month}/${parts.year} ${parts.hour}:${parts.minute}`, h: +parts.hour };
  };
  document.addEventListener('DOMContentLoaded', () => {
    shell(); sync(); actions(); reveal(); scenes(); intro();
  });
})();
