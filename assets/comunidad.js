/* Vectyo · Comunidad (ver comunidad.css)
   1. intro()  → un punto de luz, la red, el chevron y la entrada a la web.
   2. hero()   → red de nodos con impulsos que sigue al mouse.
   3. relato() → escena de 5 actos atada al scroll:
        K0 rostro armado con mosaicos · K1 hilos hacia las disciplinas ·
        K2 los mosaicos se despegan y flotan · K3 se dispersan con glitch y aparece el collage ·
        K4 todo converge en el chevron.
      Usa las fotos comunidad-rostro, -collage, -fragmentos y -red si existen;
      si no, dibuja su reemplazo por código. */
(function () {
  var raiz = document.documentElement;
  raiz.classList.add("cm-js");
  var reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* celulares y tablets en vertical usan el diseño apilado (el mismo corte que comunidad.css) */
  var VERTICAL = window.matchMedia("(max-width: 759px), (orientation: portrait) and (max-width: 1100px)");

  var C = {
    tinta: "#1d1519", ciruela: "#542f3c", azul: "#0057b8", azul20: "#ccddf1",
    blanco: "#ffffff", suave: "#d6d0d3", meta: "#a99fa4", sup: "#251b20", sup2: "#2f2329"
  };
  var RGB = { ciruela: [84, 47, 60], azul: [0, 87, 184], azul20: [204, 221, 241] };
  var MONO = '"JetBrains Mono", ui-monospace, Consolas, monospace';
  var SANS = '"Inter", system-ui, sans-serif';
  var ISO = "M0 0 L40 0 L77 45 L40 90 L0 90 L37 45 Z M51.5 45 L22.72 80 L33.72 80 L62.5 45 L33.72 10 L22.72 10 Z M52 0 L76 0 L113 45 L76 90 L52 90 L89 45 Z";

  function lim(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function suave(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function salida(t) { return 1 - Math.pow(1 - t, 3); }
  function azar(a) { return a[Math.floor(Math.random() * a.length)]; }
  function hash(n) { var s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }
  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function mezcla(a, b, t) { return [Math.round(lerp(a[0], b[0], t)), Math.round(lerp(a[1], b[1], t)), Math.round(lerp(a[2], b[2], t))]; }

  /* Puntos dentro del chevron (en unidades del logo: 113 × 90), lo más cerca posible de n */
  function puntosChevron(n) {
    var c = document.createElement("canvas").getContext("2d");
    var trazo = new Path2D(ISO);
    function muestrear(paso) {
      var pts = [];
      for (var y = paso / 2; y < 90; y += paso)
        for (var x = paso / 2; x < 113; x += paso)
          if (c.isPointInPath(trazo, x, y, "evenodd")) pts.push({ x: x, y: y });
      return pts;
    }
    var paso = 4, pts = muestrear(paso);
    paso *= Math.sqrt(pts.length / n);
    pts = muestrear(paso);
    for (var g = 0; pts.length < n && g < 40; g++) { paso *= .98; pts = muestrear(paso); }
    while (pts.length > n) pts.splice(Math.floor(Math.random() * pts.length), 1);
    return { pts: pts, paso: paso };
  }

  function ajustarLienzo(cv, ctx, w, h, max) {
    var dpr = Math.min(window.devicePixelRatio || 1, max || 2);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* Dos haces diagonales (50,6°) de la marca, muy suaves */
  function haces(ctx, W, H, corrimiento, fuerza) {
    var ang = -50.6 * Math.PI / 180;
    [[RGB.ciruela, .55, -.18], [RGB.azul, .32, .22]].forEach(function (h, i) {
      ctx.save();
      ctx.translate(W * (.5 + h[2]) + corrimiento * (i ? -1 : 1), H * .5);
      ctx.rotate(ang);
      var ancho = Math.max(W, H) * (i ? .12 : .2);
      var g = ctx.createLinearGradient(0, -ancho, 0, ancho);
      g.addColorStop(0, rgba(h[0], 0));
      g.addColorStop(.5, rgba(h[0], h[1] * fuerza));
      g.addColorStop(1, rgba(h[0], 0));
      ctx.fillStyle = g;
      ctx.fillRect(-Math.max(W, H) * 1.5, -ancho, Math.max(W, H) * 3, ancho * 2);
      ctx.restore();
    });
  }

  /* =========================================================
     1. Intro
     ========================================================= */
  function intro() {
    var capa = document.querySelector("[data-cm-intro]");
    if (!capa) return;
    if (!raiz.classList.contains("cm-intro-on")) { capa.remove(); return; }

    var cv = capa.querySelector("canvas"), ctx = cv.getContext("2d");
    var W, H, esc, ox, oy, R, nodos = [], N;
    var T_RED = 600, D_RED = 1150, T_LOGO = 1850, D_LOGO = 1250, T_FIN = 3700;
    var FRASES = [[120, "una idea"], [T_RED + 250, "se conecta"], [T_LOGO + 250, "y se vuelve comunidad"]];

    function medir() {
      W = window.innerWidth; H = window.innerHeight;
      ajustarLienzo(cv, ctx, W, H);
      esc = Math.min(W * .4, H * .36 * 113 / 90) / 113;
      ox = W / 2 - 56.5 * esc; oy = H * .46 - 45 * esc;
      R = Math.min(W, H) * .4;
      if (!nodos.length) {
        N = W < 700 ? 90 : 130;
        var ch = puntosChevron(N).pts;
        N = ch.length;
        for (var i = 0; i < N; i++) {
          var a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random());
          nodos.push({
            ch: ch[i], ra: a, rr: r, d: i === 0 ? 0 : Math.random(),
            col: i === 0 ? RGB.azul20 : azar([RGB.azul20, RGB.azul20, [255, 255, 255], RGB.azul, [140, 90, 110]]),
            fase: Math.random() * 6.28, x: 0, y: 0
          });
        }
      }
    }

    function cuadro(t) {
      ctx.fillStyle = C.tinta; ctx.fillRect(0, 0, W, H);
      var logo = lim((t - T_LOGO) / D_LOGO);
      haces(ctx, W, H, (1 - logo) * 40, .5 + logo * .5);
      var cx = W / 2, cy = H * .46;

      // posiciones
      for (var i = 0; i < N; i++) {
        var n = nodos[i];
        var f = i === 0 ? 1 : salida(lim((t - T_RED - n.d * D_RED * .55) / (D_RED * .45)));
        var rx = cx + Math.cos(n.ra + t * .00012) * n.rr * R + Math.sin(t * .0013 + n.fase) * 6;
        var ry = cy + Math.sin(n.ra + t * .00012) * n.rr * R * .8 + Math.cos(t * .0011 + n.fase) * 6;
        var g = suave(lim((t - T_LOGO - n.d * 420) / (D_LOGO - 420)));
        var x = lerp(cx, rx, f), y = lerp(cy, ry, f);
        n.x = lerp(x, ox + n.ch.x * esc, g);
        n.y = lerp(y, oy + n.ch.y * esc, g);
        n.v = i === 0 ? 1 : f;
        n.g = g;
      }

      // enlaces
      var dist = lerp(R * .3, esc * 13, logo);
      ctx.lineWidth = 1;
      for (var a = 0; a < N; a++) {
        var na = nodos[a];
        if (na.v < .02) continue;
        for (var b = a + 1; b < N; b++) {
          var nb = nodos[b];
          if (nb.v < .02) continue;
          var dx = na.x - nb.x, dy = na.y - nb.y, d2 = dx * dx + dy * dy;
          if (d2 > dist * dist) continue;
          var al = (1 - Math.sqrt(d2) / dist) * .55 * Math.min(na.v, nb.v);
          ctx.strokeStyle = rgba(mezcla(RGB.azul20, [255, 255, 255], logo), al);
          ctx.beginPath(); ctx.moveTo(na.x, na.y); ctx.lineTo(nb.x, nb.y); ctx.stroke();
        }
      }

      // nodos
      for (var k = 0; k < N; k++) {
        var m = nodos[k];
        if (m.v < .02) continue;
        var col = mezcla(m.col, [255, 255, 255], m.g);
        var rad = (k === 0 ? 3.2 : 1.6) + m.g * .6;
        if (k === 0 && t < T_RED + 400) {
          var pulso = (Math.sin(t * .009) + 1) / 2;
          var gl = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 40 + pulso * 20);
          gl.addColorStop(0, "rgba(204,221,241,.55)"); gl.addColorStop(1, "rgba(204,221,241,0)");
          ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(m.x, m.y, 60, 0, 6.29); ctx.fill();
        }
        ctx.fillStyle = rgba(col, m.v);
        ctx.beginPath(); ctx.arc(m.x, m.y, rad, 0, 6.29); ctx.fill();
      }

      // frase tipeada
      var frase = "", t0 = 0;
      FRASES.forEach(function (p) { if (t >= p[0]) { frase = p[1]; t0 = p[0]; } });
      var letras = Math.min(frase.length, Math.floor((t - t0) / 38));
      var y0 = Math.min(H - 40, oy + 90 * esc + 56);
      ctx.font = "13px " + MONO;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(204,221,241,.85)";
      var cursor = Math.floor(t / 420) % 2 ? "" : "_";
      ctx.fillText(frase.slice(0, letras) + cursor, W / 2, y0);
    }

    var t0 = 0, adelanto = 0, saliendo = false, terminado = false;
    function bucle(ahora) {
      if (terminado) return;
      if (!t0) t0 = ahora;
      var t = ahora - t0 + adelanto;
      cuadro(t);
      if (!saliendo && t >= T_FIN) salir();
      requestAnimationFrame(bucle);
    }
    function salir() {
      saliendo = true;
      // la cámara entra por el hueco del chevron (punto 57,45 del logo)
      capa.style.setProperty("--ox", (ox + 57 * esc) + "px");
      capa.style.setProperty("--oy", (oy + 45 * esc) + "px");
      capa.style.setProperty("--zoom", Math.max(W, H) / (esc * 6));
      void capa.offsetWidth;
      capa.classList.add("is-zoom");
      raiz.classList.add("cm-revelar");
      document.removeEventListener("keydown", tecla);
      setTimeout(function () {
        terminado = true;
        capa.remove();
        raiz.classList.remove("cm-intro-on", "cm-revelar");
        window.dispatchEvent(new Event("resize"));
        window.dispatchEvent(new Event("cm-intro-fin"));
      }, 2200);
    }
    function saltar() {
      if (saliendo || !t0) return;
      var t = performance.now() - t0 + adelanto;
      if (t < T_LOGO + D_LOGO) adelanto += T_LOGO + D_LOGO - t;
    }
    function tecla(e) { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") { e.preventDefault(); saltar(); } }
    capa.addEventListener("pointerdown", saltar);
    document.addEventListener("keydown", tecla);
    window.addEventListener("resize", function () { if (!saliendo && !terminado) medir(); });
    try { sessionStorage.setItem("vectyo-comunidad", "1"); } catch (err) {}

    var arrancar = function () {
      if (arrancar.hecho) return;
      arrancar.hecho = true;
      medir(); cuadro(0);
      requestAnimationFrame(bucle);
    };
    if (document.fonts && document.fonts.load) {
      document.fonts.load("13px \"JetBrains Mono\"").then(arrancar, arrancar);
      setTimeout(arrancar, 600);
    } else arrancar();
  }

  /* =========================================================
     2. Hero: el muro cobra vida
        · si hay data-video, es un video (10 s de ida y 10 de vuelta, en loop) dibujado en el canvas
          con etalonaje en los colores de la marca, haces de luz diagonales, grano y un glitch breve;
          la cabeza se sigue cuadro a cuadro (data-cabeza-video) porque la cámara se acerca.
          Mientras carga, o si la persona pidió reducir animaciones, se ve la foto (data-foto).
        · la foto se mueve apenas con el mouse (paralaje) y "respira"
        · desde la cabeza salen hilos de luz hacia el muro; cuando llegan,
          la hoja se ilumina y por el hilo vuelve una señal
        · encima, una red de nodos que sigue al mouse
     ========================================================= */
  function hero() {
    var sec = document.querySelector("[data-cm-hero]");
    if (!sec) return;
    var cv = sec.querySelector(".cm-hero__red"), ctx = cv.getContext("2d");
    var foto = sec.getAttribute("data-foto"), im = null;
    var cab = (sec.getAttribute("data-cabeza") || ".706,.335").split(",").map(Number);
    var W, H, movil, nodos = [], impulsos = [], hilos = [], raton = { x: -999, y: -999, on: false, nx: 0, ny: 0 };
    var par = { x: 0, y: 0 }, visible = true, ultimo = 0, D = 150, mapa = null;
    var COLORES = [[255, 255, 255], RGB.azul20, [110, 160, 235], [200, 120, 160]];

    if (foto) {
      var carga = new Image();
      carga.onload = function () { if (!vid) { im = carga; W = 0; medir(); if (reducir) cuadro(0); } };
      carga.src = foto;
    }

    /* ---------- video del muro ---------- */
    var vid = null, v = null, CAB_V = null, DUR_IDA = 0;
    var fuenteVideo = sec.getAttribute("data-video");
    if (fuenteVideo && !reducir) {
      CAB_V = (sec.getAttribute("data-cabeza-video") || "").split(";").filter(Boolean).map(function (p) {
        var a = p.split(":"), b = a[1].split(",").map(Number);
        return [Number(a[0]), b[0], b[1]];
      });
      DUR_IDA = CAB_V.length ? CAB_V[CAB_V.length - 1][0] : 0;
      v = document.createElement("video");
      v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.preload = "auto";
      v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
      v.addEventListener("playing", function () { if (!vid) { vid = v; im = v; W = 0; medir(); } }, { once: true });
      v.src = fuenteVideo;
      var intento = v.play();
      if (intento && intento.catch) intento.catch(function () { /* sin autoplay: queda la foto */ });
    }
    /* dónde está la cabeza ahora (el archivo va de ida y vuelve: se espeja el tiempo) */
    function cabezaAhora() {
      if (!vid || !CAB_V || !CAB_V.length) return cab;
      var t = vid.currentTime, d = vid.duration || DUR_IDA * 2;
      var ida = d / 2;
      t = t <= ida ? t : d - t;
      t = t * DUR_IDA / ida;
      for (var i = 1; i < CAB_V.length; i++) {
        if (t <= CAB_V[i][0]) {
          var a = CAB_V[i - 1], b = CAB_V[i], k = suave(lim((t - a[0]) / (b[0] - a[0])));
          return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
        }
      }
      return [CAB_V[CAB_V.length - 1][1], CAB_V[CAB_V.length - 1][2]];
    }
    /* grano: 4 texturas de ruido que se van alternando */
    var granos = [];
    function grano(i) {
      if (!granos.length) for (var g = 0; g < 4; g++) {
        var c = document.createElement("canvas"); c.width = c.height = 160;
        var x = c.getContext("2d"), d = x.createImageData(160, 160);
        for (var k = 0; k < d.data.length; k += 4) { var n = 110 + Math.random() * 120; d.data[k] = d.data[k + 1] = d.data[k + 2] = n; d.data[k + 3] = 255; }
        x.putImageData(d, 0, 0); granos.push(ctx.createPattern(c, "repeat"));
      }
      return granos[i % 4];
    }
    var cuadroN = 0, glitchHasta = 0, proximoGlitch = 0;

    function medir() {
      var nw = sec.clientWidth, nh = sec.clientHeight;
      if (nw === W && nh === H && (mapa || !im)) return; // nada cambió (p. ej. la barra del navegador del celular)
      W = nw; H = nh; movil = VERTICAL.matches;
      ajustarLienzo(cv, ctx, W, H, 1.5);
      var n = Math.max(30, Math.min(110, Math.round(W * H / (im ? 22000 : 15000))));
      while (nodos.length < n) nodos.push(nuevo());
      nodos.length = n;
      D = movil ? 110 : 150;
      if (im) {
        var iw = im.videoWidth || im.naturalWidth, ih = im.videoHeight || im.naturalHeight, s = Math.max(W / iw, H / ih) * 1.07;
        var dw = iw * s, dh = ih * s;
        var x = (movil ? .6 : .7) * W - cab[0] * dw;
        x = Math.min(0, Math.max(W - dw, x));
        mapa = { x: x, y: (H - dh) / 2, w: dw, h: dh };
        if (!hilos.length || vid) { hilos.length = 0; for (var i = 0; i < (movil ? 14 : 24); i++) hilos.push(nuevoHilo(performance.now() - Math.random() * 6000)); }
      }
    }
    function nuevo() {
      var hub = Math.random() < .09;
      return {
        x: Math.random() * (W || 1200), y: Math.random() * (H || 800),
        vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25,
        hub: hub, r: hub ? 2.6 : 1.2 + Math.random() * .8,
        col: hub ? azar([RGB.azul, RGB.ciruela]) : RGB.azul20, fase: Math.random() * 6.28
      };
    }
    /* un hilo: de la cabeza a una hoja del muro (en coordenadas de la foto, de 0 a 1) */
    function nuevoHilo(t0) {
      var lado = Math.random();
      if (vid) {   /* con video: hojas del muro a los dos lados de la cabeza, donde está el muro en ese momento */
        var cv0 = cabezaAhora();
        var cerca = lim((.745 - cv0[0]) / (.745 - .552));     /* 0 al principio, 1 con la cámara cerca */
        var muroIzq = lerp(.42, .08, cerca);
        return {
          t0: t0, dur: 5200 + Math.random() * 3500,
          u: lado < .5 ? lerp(muroIzq, cv0[0] - .1, Math.random()) : lerp(cv0[0] + .1, .99, Math.random()),
          v: lerp(.03, .55, Math.random()),
          col: azar(COLORES), curva: (Math.random() - .5) * .25, ancho: .6 + Math.random() * .9
        };
      }
      return {
        t0: t0, dur: 5200 + Math.random() * 3500,
        u: lado < .5 ? lerp(.47, .66, Math.random()) : lerp(.76, .99, Math.random()),
        v: lerp(.03, .62, Math.random()),
        col: azar(COLORES), curva: (Math.random() - .5) * .25, ancho: .6 + Math.random() * .9
      };
    }
    function aPantalla(u, v) { return [mapa.x + u * mapa.w + par.x, mapa.y + v * mapa.h + par.y]; }

    function dibujarFoto(t) {
      var cabA = vid ? cabezaAhora() : cab;
      if (vid) {   /* la cámara del video se acerca: el encuadre sigue a la cabeza (en la compu casi no se nota) */
        var x = (movil ? .55 : .7) * W - cabA[0] * mapa.w;
        mapa.x = Math.min(0, Math.max(W - mapa.w, x));
      }
      var resp = 1 + Math.sin(t * .00025) * .008; // respira
      ctx.save();
      ctx.translate(W / 2, H / 2); ctx.scale(resp, resp); ctx.translate(-W / 2, -H / 2);
      if (vid) ctx.filter = "saturate(.72) contrast(1.12) brightness(.9)";
      ctx.drawImage(im, mapa.x + par.x, mapa.y + par.y, mapa.w, mapa.h);
      ctx.filter = "none";
      ctx.restore();
      if (vid) efectosVideo(t);

      var c = aPantalla(cabA[0], cabA[1]);
      ctx.globalCompositeOperation = "lighter";
      hilos.forEach(function (h, i) {
        var f = (t - h.t0) / h.dur;
        if (f >= 1) { hilos[i] = nuevoHilo(t); return; }
        var crece = salida(lim(f / .3)), apaga = 1 - lim((f - .78) / .22);
        var d = aPantalla(h.u, h.v);
        var c1x = c[0] + (d[0] - c[0]) * (.2 + h.curva), c1y = Math.min(c[1], d[1]) - mapa.h * .12;
        var c2x = d[0] - (d[0] - c[0]) * .25, c2y = d[1] - mapa.h * .04;
        ctx.lineWidth = h.ancho;
        ctx.strokeStyle = rgba(h.col, .55 * apaga);
        ctx.beginPath(); ctx.moveTo(c[0], c[1]);
        var pasos = 22, fin = Math.ceil(pasos * crece), px = c[0], py = c[1];
        for (var k = 1; k <= fin; k++) {
          var s = Math.min(k / pasos, crece), m = 1 - s;
          px = m * m * m * c[0] + 3 * m * m * s * c1x + 3 * m * s * s * c2x + s * s * s * d[0];
          py = m * m * m * c[1] + 3 * m * m * s * c1y + 3 * m * s * s * c2y + s * s * s * d[1];
          ctx.lineTo(px, py);
        }
        ctx.stroke();
        if (crece < 1) { ctx.fillStyle = rgba(h.col, .9); ctx.beginPath(); ctx.arc(px, py, 2.2, 0, 6.29); ctx.fill(); }
        if (crece >= 1) {
          var llega = lim((f - .3) / .12), brillo = (1 - lim((f - .42) / .5)) * apaga;
          var r = mapa.w * .028;
          var g = ctx.createRadialGradient(d[0], d[1], 0, d[0], d[1], r * 2.4);
          g.addColorStop(0, rgba(RGB.azul20, .5 * brillo * llega));
          g.addColorStop(1, rgba(RGB.azul20, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(d[0], d[1], r * 2.4, 0, 6.29); ctx.fill();
          var sf = ((t - h.t0) % 1400) / 1400, sm = 1 - sf;
          var sx = sm * sm * sm * d[0] + 3 * sm * sm * sf * c2x + 3 * sm * sf * sf * c1x + sf * sf * sf * c[0];
          var sy = sm * sm * sm * d[1] + 3 * sm * sm * sf * c2y + 3 * sm * sf * sf * c1y + sf * sf * sf * c[1];
          ctx.fillStyle = "rgba(255,255,255," + .85 * apaga + ")";
          ctx.beginPath(); ctx.arc(sx, sy, 1.8, 0, 6.29); ctx.fill();
        }
      });
      var pul = (Math.sin(t * .0026) + 1) / 2, rc = mapa.w * (.03 + pul * .012);
      var gc = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], rc * 2);
      gc.addColorStop(0, "rgba(204,221,241,.4)"); gc.addColorStop(.4, "rgba(0,87,184,.22)"); gc.addColorStop(1, "rgba(0,87,184,0)");
      ctx.fillStyle = gc; ctx.beginPath(); ctx.arc(c[0], c[1], rc * 2, 0, 6.29); ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    }

    /* efectos sobre el video: etalonaje ciruela/azul, haces de luz, glitch y grano */
    function efectosVideo(t) {
      cuadroN++;
      // etalonaje: sombras hacia ciruela abajo a la izquierda y azul arriba a la derecha
      ctx.globalCompositeOperation = "soft-light";
      var g = ctx.createLinearGradient(0, H, W, 0);
      g.addColorStop(0, "rgba(84,47,60,.85)"); g.addColorStop(.55, "rgba(60,40,70,.35)"); g.addColorStop(1, "rgba(0,87,184,.75)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // haces diagonales de la marca que se corren despacio
      ctx.globalCompositeOperation = "screen";
      haces(ctx, W, H, Math.sin(t * .00012) * W * .08, .55);
      // glitch: cada 5 a 8 s, 180 ms de franjas corridas con una línea de color
      if (t > proximoGlitch) { glitchHasta = t + 180; proximoGlitch = t + 5000 + Math.random() * 3000; }
      if (t < glitchHasta && mapa) {
        var iw = im.videoWidth, ih = im.videoHeight;
        for (var k = 0; k < 5; k++) {
          var fy = Math.random(), fh = .02 + Math.random() * .05, dx = (Math.random() - .5) * 60;
          var sy = fy * ih, sh = fh * ih, dy = mapa.y + fy * mapa.h, dh = fh * mapa.h;
          ctx.globalCompositeOperation = "source-over";
          ctx.drawImage(im, 0, sy, iw, sh, mapa.x + dx, dy, mapa.w, dh);
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = .35;
          ctx.fillStyle = k % 2 ? "rgb(0,87,184)" : "rgb(204,221,241)";
          ctx.fillRect(0, dy, W, Math.max(1, dh * .12));
          ctx.globalAlpha = 1;
        }
      }
      // grano de película
      ctx.globalCompositeOperation = "overlay";
      ctx.globalAlpha = .09;
      ctx.fillStyle = grano(cuadroN);
      ctx.save(); ctx.translate((cuadroN * 37) % 160, (cuadroN * 53) % 160); ctx.fillRect(-160, -160, W + 320, H + 320); ctx.restore();
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }

    function cuadro(t) {
      ctx.clearRect(0, 0, W, H);
      par.x += ((raton.on ? -raton.nx * 16 : 0) - par.x) * .05;
      par.y += ((raton.on ? -raton.ny * 10 : 0) - par.y) * .05;
      if (im && mapa) dibujarFoto(t);
      var i, j, a, b, op = im ? .65 : 1;
      for (i = 0; i < nodos.length; i++) {
        a = nodos[i];
        if (!reducir) {
          a.x += a.vx; a.y += a.vy;
          if (raton.on) {
            var mx = raton.x - a.x, my = raton.y - a.y, md = mx * mx + my * my;
            if (md < 220 * 220 && md > 400) { a.x += mx * .004; a.y += my * .004; }
          }
          if (a.x < -20) a.x = W + 20; if (a.x > W + 20) a.x = -20;
          if (a.y < -20) a.y = H + 20; if (a.y > H + 20) a.y = -20;
        }
      }
      ctx.lineWidth = 1;
      var enlaces = [];
      for (i = 0; i < nodos.length; i++) {
        a = nodos[i];
        for (j = i + 1; j < nodos.length; j++) {
          b = nodos[j];
          var dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 > D * D) continue;
          ctx.strokeStyle = "rgba(204,221,241," + (1 - Math.sqrt(d2) / D) * .28 * op + ")";
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          enlaces.push([a, b]);
        }
        if (raton.on) {
          var rx = a.x - raton.x, ry = a.y - raton.y, rd = Math.sqrt(rx * rx + ry * ry);
          if (rd < 200) {
            ctx.strokeStyle = "rgba(255,255,255," + (1 - rd / 200) * .5 + ")";
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(raton.x, raton.y); ctx.stroke();
          }
        }
      }
      if (!reducir && enlaces.length && t - ultimo > 140) {
        ultimo = t;
        var e = azar(enlaces);
        impulsos.push({ a: e[0], b: e[1], t: t });
        if (impulsos.length > 24) impulsos.shift();
      }
      impulsos.forEach(function (p) {
        var f = (t - p.t) / 700;
        if (f > 1) return;
        ctx.fillStyle = "rgba(255,255,255," + (1 - f) + ")";
        ctx.beginPath(); ctx.arc(lerp(p.a.x, p.b.x, f), lerp(p.a.y, p.b.y, f), 1.8, 0, 6.29); ctx.fill();
      });
      for (i = 0; i < nodos.length; i++) {
        a = nodos[i];
        if (a.hub) {
          var pul = (Math.sin(t * .002 + a.fase) + 1) / 2;
          ctx.fillStyle = rgba(a.col, (.35 + pul * .3) * op);
          ctx.beginPath(); ctx.arc(a.x, a.y, 7 + pul * 5, 0, 6.29); ctx.fill();
          ctx.strokeStyle = "rgba(204,221,241,.7)";
          ctx.beginPath(); ctx.arc(a.x, a.y, a.r + 1.5, 0, 6.29); ctx.stroke();
        }
        ctx.fillStyle = a.hub ? C.blanco : "rgba(204,221,241," + .8 * op + ")";
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.29); ctx.fill();
      }
    }
    function bucle(t) {
      if (!visible) return;
      cuadro(t);
      requestAnimationFrame(bucle);
    }
    sec.addEventListener("pointermove", function (e) {
      var r = sec.getBoundingClientRect();
      raton.x = e.clientX - r.left; raton.y = e.clientY - r.top; raton.on = e.pointerType === "mouse";
      raton.nx = raton.x / r.width - .5; raton.ny = raton.y / r.height - .5;
    });
    sec.addEventListener("pointerleave", function () { raton.on = false; });
    window.addEventListener("resize", medir);
    medir();
    if (reducir) { cuadro(0); return; }
    new IntersectionObserver(function (en) {
      var antes = visible;
      visible = en[0].isIntersecting;
      if (visible && !antes) requestAnimationFrame(bucle);
      // el video se pausa cuando no se ve (ahorra batería)
      if (v) { if (visible) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else v.pause(); }
    }).observe(sec);
    requestAnimationFrame(bucle);
  }

  /* =========================================================
     3. Relato: escena de 5 actos atada al scroll
     ========================================================= */
  function relato() {
    var sec = document.querySelector("[data-relato]");
    if (!sec) return;
    var actos = [].slice.call(sec.querySelectorAll(".cm-acto"));
    var marcas = [].slice.call(sec.querySelectorAll(".cm-relato__progreso span"));
    if (reducir) {
      sec.classList.add("cm-relato--quieto");
      return;
    }
    var escena = sec.querySelector(".cm-relato__escena");
    var cv = sec.querySelector(".cm-relato__lienzo"), ctx = cv.getContext("2d");

    /* fotos (si existen) */
    var img = {}, luces = [];
    ["rostro", "collage", "fragmentos", "textura", "bordes"].forEach(function (k) {
      var src = sec.getAttribute("data-" + k);
      if (!src) return;
      var im = new Image();
      im.decoding = "async";
      im.onload = function () {
        img[k] = im;
        if (k === "rostro") armar();
        if (k === "bordes") img.bordesT = tenir(im, C.azul20, .5);
        if (k === "collage") { img.collA = tenir(im, "#2a7bff", .5); img.collC = tenir(im, "#ff3a78", .5); }
      };
      im.src = src;
    });
    var srcLuces = sec.getAttribute("data-luces");
    if (srcLuces && window.fetch) fetch(srcLuces).then(function (r) { return r.json(); }).then(function (d) { luces = d; }, function () {});

    /* copia teñida de una foto (el negro queda negro): para los brillos y la separación de color */
    function tenir(im, color, escala) {
      var c = document.createElement("canvas");
      c.width = Math.round(im.naturalWidth * escala); c.height = Math.round(im.naturalHeight * escala);
      var g = c.getContext("2d");
      g.drawImage(im, 0, 0, c.width, c.height);
      g.globalCompositeOperation = "multiply";
      g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
      g.globalCompositeOperation = "destination-in"; // devuelve la transparencia original
      g.drawImage(im, 0, 0, c.width, c.height);
      return c;
    }
    function tam0(im) { return [im.naturalWidth || im.width, im.naturalHeight || im.height]; }
    /* recorte "cover" de una imagen para un rectángulo w × h */
    function recorte(im, w, h) {
      var d = tam0(im), ra = d[0] / d[1], rf = w / h, sw, sh, sx = 0, sy = 0;
      if (ra > rf) { sh = d[1]; sw = sh * rf; sx = (d[0] - sw) / 2; }
      else { sw = d[0]; sh = sw / rf; sy = (d[1] - sh) / 2; }
      return [sx, sy, sw, sh];
    }
    /* dibuja una foto ocupando el marco del rostro (ampliado por "esc") */
    function enMarco(im, alfa, esc, dx) {
      if (!im || alfa < .01) return;
      esc = esc || 1;
      var w = fw * esc, h = fh * esc, r = recorte(im, w, h);
      ctx.globalAlpha = alfa;
      ctx.drawImage(im, r[0], r[1], r[2], r[3], cx - w / 2 + (dx || 0), cy - h / 2, w, h);
      ctx.globalAlpha = 1;
    }
    /* brillo redondo pre-dibujado (para las luces de la fibra) */
    function chispa(col) {
      var c = document.createElement("canvas"); c.width = c.height = 64;
      var g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.18, rgba(col, .9)); gr.addColorStop(1, rgba(col, 0));
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      return c;
    }
    var CHISPA = { a: chispa([60, 130, 255]), c: chispa([230, 90, 140]) };
    /* líneas de barrido (pantalla vieja) */
    var barrido = (function () {
      var c = document.createElement("canvas"); c.width = 4; c.height = 4;
      var g = c.getContext("2d"); g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(0, 0, 4, 1.5);
      return ctx.createPattern(c, "repeat");
    })();

    /* ventanitas dibujadas por código (reemplazo de comunidad-fragmentos) */
    var frags = [];
    for (var q = 0; q < 18; q++) frags.push(fragmento(q));
    function fragmento(i) {
      var S = 120, c = document.createElement("canvas"); c.width = c.height = S;
      var g = c.getContext("2d"), k, y;
      g.fillStyle = i % 2 ? C.sup : C.sup2; g.fillRect(0, 0, S, S);
      switch (i % 9) {
        case 0: // código
          for (y = 18; y < 112; y += 10) {
            g.fillStyle = azar([C.azul20, C.meta, "#5b8fd1", C.suave, "#9a6a7c"]);
            g.fillRect(10 + Math.floor(Math.random() * 4) * 9, y, 16 + Math.random() * 62, 4);
          }
          break;
        case 1: { // degradé de marca
          var gr = g.createLinearGradient(0, S, S, 0);
          gr.addColorStop(0, C.ciruela); gr.addColorStop(1, C.azul);
          g.fillStyle = gr; g.fillRect(0, 0, S, S);
          break;
        }
        case 2: // diagonales a 50,6°
          g.strokeStyle = C.azul20; g.lineWidth = 5;
          for (k = -S; k < S * 2; k += 20) { g.beginPath(); g.moveTo(k, S); g.lineTo(k + 98, 0); g.stroke(); }
          break;
        case 3: // maqueta de app
          g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 2; g.strokeRect(32, 12, 56, 98);
          g.fillStyle = C.azul; g.fillRect(38, 22, 44, 30);
          g.fillStyle = "rgba(255,255,255,.45)"; g.fillRect(38, 60, 44, 5); g.fillRect(38, 70, 30, 5);
          g.fillStyle = C.azul20; g.fillRect(38, 88, 44, 12);
          break;
        case 4: // nodos
          var pts = [];
          for (k = 0; k < 9; k++) pts.push([14 + Math.random() * 92, 18 + Math.random() * 90]);
          g.strokeStyle = "rgba(204,221,241,.5)"; g.lineWidth = 1;
          pts.forEach(function (p, j) { var o = pts[(j + 3) % pts.length]; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(o[0], o[1]); g.stroke(); });
          pts.forEach(function (p) { g.fillStyle = C.blanco; g.beginPath(); g.arc(p[0], p[1], 3, 0, 6.29); g.fill(); });
          break;
        case 5: // onda de audio o video
          g.strokeStyle = C.azul20; g.lineWidth = 2; g.beginPath();
          for (k = 0; k <= S; k += 3) g.lineTo(k, 64 + Math.sin(k * .15) * 22 * Math.sin(k * .03));
          g.stroke();
          break;
        case 6: // ojo / lente
          for (k = 5; k > 0; k--) { g.fillStyle = k % 2 ? C.azul : C.sup; g.beginPath(); g.arc(60, 64, k * 10, 0, 6.29); g.fill(); }
          g.fillStyle = C.blanco; g.beginPath(); g.arc(66, 58, 4, 0, 6.29); g.fill();
          break;
        case 7: // glitch
          for (k = 0; k < 16; k++) {
            g.fillStyle = azar([C.ciruela, C.azul, C.azul20, C.tinta, "#7a4a5c"]);
            g.fillRect(Math.random() * 40, Math.random() * S, 40 + Math.random() * 80, 2 + Math.random() * 9);
          }
          break;
        default: // paleta
          [C.ciruela, C.azul, C.azul20, C.tinta].forEach(function (col, j) { g.fillStyle = col; g.fillRect(12 + j * 25, 22, 22, 84); });
      }
      g.fillStyle = "rgba(255,255,255,.14)"; g.fillRect(0, 0, S, 9); // barra de ventana
      return c;
    }

    var W, H, movil, COLS, FILAS, tam, fw, fh, fx, fy, cx, cy, P, tiles = [], nodos = [], ambiente = [], chevrones = {};
    var DISC = [["Programación", "Software a medida"], ["Ingeniería", "Automatizaciones"], ["Diseño", "Marcas"],
                ["Imagen con IA", "Imágenes"], ["Video", "Contenido"], ["Desarrollo web", "Webs"]];

    function crearTiles() {
      tiles = [];
      for (var r = 0; r < FILAS; r++)
        for (var c = 0; c < COLS; c++) {
          var i = tiles.length;
          tiles.push({
            c: c, r: r, i: i, d: Math.random(), r1: Math.random(), r2: Math.random(), r3: Math.random(), r4: Math.random(),
            frag: Math.floor(Math.random() * frags.length), celda: Math.floor(Math.random() * 42),
            etiqueta: i % 4 === 0 ? "idea_" + ("00" + i).slice(-3) : "", blanco: .82 + Math.random() * .18,
            ox: 0, oy: 0
          });
        }
      ambiente = [];
      for (var a = 0; a < 46; a++) ambiente.push({ x: Math.random(), y: Math.random(), vx: (Math.random() - .5) * .00012, vy: (Math.random() - .5) * .00012 });
    }

    /* calcula las 5 poses de cada mosaico según el tamaño de la pantalla */
    function armar() {
      if (!W) return;
      var esc, chW;
      if (movil) {
        fw = Math.min(W * .78, H * .46 * COLS / FILAS);
        cx = W / 2; cy = H * (W >= 600 ? .36 : .32); // en tablet baja un poco: hay más aire
      } else {
        fw = Math.min(W * .38, H * .84 * COLS / FILAS); // la foto trae aire arriba y abajo, así que el marco puede ser más alto
        cx = W * .66; cy = H * .5;
      }
      fh = fw * FILAS / COLS; tam = fw / COLS; fx = cx - fw / 2; fy = cy - fh / 2;
      P = { x: cx, y: fy + fh * .3 };

      // disciplinas en arco alrededor de la cabeza
      // en escritorio el arco no puede invadir la columna de texto ni el borde derecho
      var bordeTexto = actos[0] ? sec.querySelector(".cm-relato__actos").getBoundingClientRect().right : 0;
      var rx = movil ? W * .36 : Math.max(fw * .7, Math.min(fw * 1.2, W - cx - 120, cx - bordeTexto - 70));
      var ry = movil ? Math.min(fh * .62, cy - 125) : fh * .64;
      nodos = DISC.map(function (d, j) {
        var ang = (lerp(-168, -12, j / (DISC.length - 1))) * Math.PI / 180;
        var x = cx + Math.cos(ang) * rx, y = cy + Math.sin(ang) * ry + (movil ? 0 : fh * .06);
        return { txt: d, x1: x, y1: y, x3: cx + (x - cx) * 1.18, y3: cy + (y - cy) * 1.12, ang: ang, fase: j * 1.3 };
      });

      // chevron final
      chW = movil ? Math.min(W * .62, 400) : Math.min(W * .3, H * .5 * 113 / 90);
      esc = chW / 113;
      // los puntos del chevron se calculan una sola vez por cantidad de mosaicos (si no, cambia la forma en cada resize)
      var ch = chevrones[tiles.length] || (chevrones[tiles.length] = puntosChevron(tiles.length));
      var pts = ch.pts.slice().sort(function (a, b) { return a.x - b.x; });
      var chx = cx - 56.5 * esc, chy = cy - 45 * esc;
      var ladoCh = ch.paso * esc * .9;

      // recorte "cover" de la foto del rostro sobre el marco
      var R = img.rostro, sx0 = 0, sy0 = 0, sw = 1, sh = 1;
      if (R) {
        var ra = R.naturalWidth / R.naturalHeight, rf = fw / fh;
        if (ra > rf) { sh = R.naturalHeight; sw = sh * rf; sx0 = (R.naturalWidth - sw) / 2; }
        else { sw = R.naturalWidth; sh = sw / rf; sy0 = (R.naturalHeight - sh) / 2; }
      }

      // cuánto de cada celda ocupa la foto real (su transparencia): así los mosaicos vacíos no se despegan
      var llenas = null;
      if (R) {
        try {
          var mc = document.createElement("canvas"); mc.width = COLS; mc.height = FILAS;
          var mg = mc.getContext("2d");
          mg.drawImage(R, sx0, sy0, sw, sh, 0, 0, COLS, FILAS);
          llenas = mg.getImageData(0, 0, COLS, FILAS).data;
        } catch (err) { llenas = null; }
      }

      tiles.forEach(function (t) {
        var u = (t.c + .5) / COLS, v = (t.r + .5) / FILAS;
        var gx = fx + (t.c + .5) * tam, gy = fy + (t.r + .5) * tam;
        // silueta de cabeza y hombros
        var cab = Math.pow((u - .5) / .3, 2) + Math.pow((v - .36) / .27, 2) < 1 ||
                  (v > .6 && v < .78 && Math.abs(u - .5) < .12) ||
                  (v >= .74 && Math.abs(u - .5) < .14 + (v - .74) * 1.7);
        if (llenas) cab = llenas[(t.r * COLS + t.c) * 4 + 3] > 115;
        t.cab = cab;
        // color de la cabeza dibujada (cuando no hay foto)
        var luz = 1 - Math.min(1, Math.hypot(u - .5, v - .38) / .42);
        var base = mezcla(RGB.ciruela, RGB.azul, lim(u * .6 + (1 - v) * .4));
        t.colCab = rgba(mezcla(base, RGB.azul20, lim(luz * .45 + (t.r3 - .5) * .2 + (t.r4 < .06 ? .5 : 0))), 1);
        if (R) { t.sx = sx0 + t.c / COLS * sw; t.sy = sy0 + t.r / FILAS * sh; t.sw = sw / COLS; t.sh = sh / FILAS; }

        var aCara = R ? 1 : (cab ? 1 : 0);
        var fCara = R ? 0 : .14;
        // K2: nube alrededor de la cabeza
        var empuje = 1.25 + t.r1 * .5;
        var k2x = cx + (gx - cx) * empuje + (t.r2 - .5) * fw * .5;
        var k2y = cy + (gy - cy) * empuje * .9 + (t.r3 - .5) * fw * .4;
        // K3: dispersión por toda la escena (más hacia la derecha en escritorio)
        var k3x = movil ? lerp(-.05, 1.05, t.r2) * W : lerp(.06, 1.04, Math.pow(t.r2, .75)) * W;
        var k3y = movil ? lerp(-.02, .62, t.r3) * H : lerp(-.04, 1.04, t.r3) * H;
        t.k = [
          { x: gx, y: gy, s: 1, rot: 0, a: aCara, R: 1, F: fCara, W: 0, B: 0, fl: 0 },
          { x: gx, y: gy, s: 1, rot: 0, a: aCara, R: 1, F: fCara, W: 0, B: 0, fl: 1.5 },
          cab ? { x: k2x, y: k2y, s: .7 + t.r4 * .6, rot: (t.r1 - .5) * .26, a: 1, R: 1, F: fCara, W: 0, B: 1, fl: 6 }
              : { x: gx, y: gy, s: .6, rot: 0, a: 0, R: 1, F: 0, W: 0, B: 0, fl: 0 },
          { x: k3x, y: k3y, s: .55 + t.r4 * 1.25, rot: (t.r1 - .5) * .9, a: 1, R: 0, F: 1, W: 0, B: 1, fl: 14 },
          null
        ];
        t.k3x = k3x;
      });
      // K4: cada mosaico va a un punto del chevron (ordenados de izquierda a derecha)
      tiles.slice().sort(function (a, b) { return a.k3x - b.k3x; }).forEach(function (t, i) {
        var p = pts[i] || pts[pts.length - 1];
        t.k[4] = { x: chx + p.x * esc, y: chy + p.y * esc, s: ladoCh / tam, rot: 0, a: 1, R: 0, F: .2, W: 1, B: 0, fl: 0 };
      });
    }

    function medir() {
      var nw = escena.clientWidth, nh = escena.clientHeight;
      if (nw === W && nh === H && tiles.length) return; // nada cambió: no rearmar
      W = nw; H = nh;
      ajustarLienzo(cv, ctx, W, H, 1.5);
      var m = VERTICAL.matches;
      if (m !== movil || !tiles.length) {
        movil = m; COLS = movil ? 10 : 12; FILAS = movil ? 12 : 15;
        crearTiles();
      }
      armar();
    }

    /* valor global según el progreso (un número por acto) */
    function g5(arr, p) {
      var u = (p - .1) / .2;
      if (u <= 0) return arr[0];
      if (u >= 4) return arr[4];
      var k = Math.floor(u), f = suave(lim((u - k - .15) / .7));
      return lerp(arr[k], arr[k + 1], f);
    }
    var PROPS = ["x", "y", "s", "rot", "a", "R", "F", "W", "B", "fl"];
    function pose(t, p) {
      var u = (p - .1) / .2, k, f;
      if (u <= 0) { k = 0; f = 0; } else if (u >= 4) { k = 3; f = 1; } else { k = Math.min(3, Math.floor(u)); f = u - k; }
      f = suave(lim((f - .12 - t.d * .22) / .5));
      var A = t.k[k], B = t.k[k + 1], e = {};
      for (var i = 0; i < PROPS.length; i++) e[PROPS[i]] = lerp(A[PROPS[i]], B[PROPS[i]], f);
      return e;
    }

    function bezier(x0, y0, x1, y1, x2, y2, x3, y3, hasta) {
      ctx.beginPath(); ctx.moveTo(x0, y0);
      var pasos = 26, fin = Math.ceil(pasos * hasta);
      for (var i = 1; i <= fin; i++) {
        var t = Math.min(i / pasos, hasta), m = 1 - t;
        ctx.lineTo(m * m * m * x0 + 3 * m * m * t * x1 + 3 * m * t * t * x2 + t * t * t * x3,
                   m * m * m * y0 + 3 * m * m * t * y1 + 3 * m * t * t * y2 + t * t * t * y3);
      }
      ctx.stroke();
    }


    var pObj = 0, pS = 0, actual = -1, visible = false;

    function progreso() {
      var r = sec.getBoundingClientRect(), total = r.height - window.innerHeight;
      pObj = total > 0 ? lim(-r.top / total) : 0;
    }

    function cuadro(tm) {
      pS += (pObj - pS) * .09;
      if (Math.abs(pObj - pS) < .0004) pS = pObj;
      var p = pS;

      // textos
      var acto = Math.min(4, Math.floor(p * 5 + .0001));
      if (acto !== actual) {
        actual = acto;
        actos.forEach(function (a, i) {
          a.classList.toggle("is-activo", i === acto);
          a.classList.toggle("is-pasado", i < acto);
        });
        marcas.forEach(function (m, i) { m.classList.toggle("is-activo", i === acto); });
      }

      var hilos = g5([0, 1, 1, .55, 0], p);
      var crece = lim((p - .12) / .14);
      var hilosT = g5([0, 0, 1, .45, 0], p);
      var collage = g5([0, 0, .82, .9, 0], p);   // alineado con el rostro: aparece donde se despegan los mosaicos
      var glitch = g5([0, 0, .15, 1, 0], p);
      var etDisc = g5([0, 1, 1, 0, 0], p), etSal = g5([0, 0, 0, 1, 0], p);
      var idea = g5([1, 1, .55, .25, 0], p);
      var brillo = g5([0, 0, 0, 0, 1], p);
      var nodosV = g5([0, 1, 1, 1, 0], p);
      var k3 = g5([0, 0, 0, 1, 0], p);
      var bordesV = g5([.3, .95, .25, 0, 0], p);  // contornos azules del rostro
      var fibra = g5([.55, .8, 1, .7, .35], p);    // luces de la fibra óptica del fondo
      var junta = g5([0, 1.2, 1, 0, 0], p);         // la cara empieza entera y después se marca la grilla

      // fondo: la foto de fibra óptica, con sus luces que titilan
      ctx.fillStyle = C.tinta; ctx.fillRect(0, 0, W, H);
      var texY = -p * 80;
      if (img.textura) {
        var rt = recorte(img.textura, W, H + 80);
        ctx.globalAlpha = .34;
        ctx.drawImage(img.textura, rt[0], rt[1], rt[2], rt[3], 0, texY, W, H + 80);
        ctx.globalAlpha = 1;
        if (luces.length) {
          var dT = tam0(img.textura);
          ctx.globalCompositeOperation = "lighter";
          for (var li = 0; li < luces.length; li++) {
            var L0 = luces[li];
            var tw = Math.pow((Math.sin(tm * (.0011 + (li % 7) * .00023) + li * 2.39) + 1) / 2, 3);
            if (tw < .05) continue;
            var lx = (L0[0] * dT[0] - rt[0]) / rt[2] * W, ly = texY + (L0[1] * dT[1] - rt[1]) / rt[3] * (H + 80);
            var ls = (10 + (li % 5) * 5) * (.6 + tw * .8);
            ctx.globalAlpha = tw * .55 * fibra;
            ctx.drawImage(CHISPA[L0[2]], lx - ls / 2, ly - ls / 2, ls, ls);
          }
          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = "source-over";
        }
      }
      haces(ctx, W, H, (p - .5) * 160, .7);
      // red de fondo
      ctx.lineWidth = 1;
      ambiente.forEach(function (n) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > 1) n.vx *= -1;
        if (n.y < 0 || n.y > 1) n.vy *= -1;
      });
      for (var a = 0; a < ambiente.length; a++) {
        var na = ambiente[a], ax = na.x * W, ay = na.y * H;
        for (var b = a + 1; b < ambiente.length; b++) {
          var nb = ambiente[b], dx = ax - nb.x * W, dy = ay - nb.y * H, d = Math.sqrt(dx * dx + dy * dy);
          if (d < 160) { ctx.strokeStyle = "rgba(204,221,241," + (1 - d / 160) * .09 + ")"; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(nb.x * W, nb.y * H); ctx.stroke(); }
        }
        ctx.fillStyle = "rgba(204,221,241,.25)"; ctx.fillRect(ax - 1, ay - 1, 2, 2);
      }

      // la mente (collage) detrás de la cara: glitch por bandas y separación de color
      if (img.collage && collage > .01) {
        var ce = 1 + k3 * .22 + Math.sin(tm * .0007) * .006;
        var cw = fw * ce, chh = fh * ce, ccx = cx - cw / 2, ccy = cy - chh / 2;
        var src2 = recorte(img.collage, cw, chh);
        var bandas = 22, bh = chh / bandas, sbh = src2[3] / bandas, q = Math.floor(tm / 80);
        ctx.globalAlpha = collage;
        for (var bi = 0; bi < bandas; bi++) {
          var hr = hash(bi * 13.7 + q);
          var off = (hr - .5) * 2 * glitch * (hr > .72 ? 54 : 5);
          ctx.drawImage(img.collage, src2[0], src2[1] + bi * sbh, src2[2], sbh, ccx + off, ccy + bi * bh, cw, bh + 1);
        }
        if (img.collA && glitch > .05) {
          // separación de color: una copia azul y otra rosa corridas a los costados
          var sep = 4 + 14 * glitch + (hash(q) > .8 ? 18 * glitch : 0);
          var rA = recorte(img.collA, cw, chh);
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = collage * .5 * glitch;
          ctx.drawImage(img.collA, rA[0], rA[1], rA[2], rA[3], ccx - sep, ccy, cw, chh);
          ctx.drawImage(img.collC, rA[0], rA[1], rA[2], rA[3], ccx + sep, ccy + sep * .3, cw, chh);
          ctx.globalCompositeOperation = "source-over";
        }
        ctx.globalAlpha = 1;
      }

      // brillo del chevron final
      if (brillo > .01) {
        var gl = ctx.createRadialGradient(cx, cy, 0, cx, cy, fw * .95);
        gl.addColorStop(0, "rgba(0,87,184," + .45 * brillo + ")");
        gl.addColorStop(1, "rgba(0,87,184,0)");
        ctx.fillStyle = gl; ctx.fillRect(cx - fw, cy - fw, fw * 2, fw * 2);
      }

      // poses de los mosaicos
      var poses = tiles.map(function (t) { return pose(t, p); });

      // nodos de disciplinas
      var nd = nodos.map(function (n) {
        return { x: lerp(n.x1, n.x3, k3) + Math.sin(tm * .0009 + n.fase) * 4, y: lerp(n.y1, n.y3, k3) + Math.cos(tm * .0008 + n.fase) * 4, n: n };
      });

      // hilos pensamiento → disciplinas
      if (hilos > .01) {
        ctx.lineWidth = 1.2;
        nd.forEach(function (n, j) {
          ctx.strokeStyle = rgba(j % 3 === 0 ? [255, 255, 255] : j % 3 === 1 ? RGB.azul20 : [122, 170, 230], .55 * hilos);
          var my = Math.min(P.y, n.y) - fh * .12;
          bezier(P.x, P.y, P.x + (n.x - P.x) * .15, my, n.x - (n.x - P.x) * .2, n.y + fh * .05, n.x, n.y, crece);
          // impulso que viaja hacia afuera
          var f = ((tm * .00045 + j * .17) % 1) * crece, m = 1 - f;
          var ix = m * m * m * P.x + 3 * m * m * f * (P.x + (n.x - P.x) * .15) + 3 * m * f * f * (n.x - (n.x - P.x) * .2) + f * f * f * n.x;
          var iy = m * m * m * P.y + 3 * m * m * f * my + 3 * m * f * f * (n.y + fh * .05) + f * f * f * n.y;
          ctx.fillStyle = "rgba(255,255,255," + .9 * hilos + ")";
          ctx.beginPath(); ctx.arc(ix, iy, 2, 0, 6.29); ctx.fill();
        });
      }
      // hilos disciplinas → mosaicos
      if (hilosT > .01) {
        ctx.lineWidth = 1;
        tiles.forEach(function (t, i) {
          if (i % 3) return;
          var e = poses[i];
          if (e.a < .05) return;
          var n = nd[i % nd.length];
          ctx.strokeStyle = rgba(i % 2 ? RGB.azul20 : [176, 120, 144], .3 * hilosT * e.a);
          ctx.beginPath(); ctx.moveTo(n.x, n.y);
          ctx.quadraticCurveTo((n.x + e.x) / 2, Math.max(n.y, e.y) + 30, e.x + t.ox, e.y + t.oy);
          ctx.stroke();
        });
      }

      // mosaicos
      tiles.forEach(function (t, i) {
        var e = poses[i];
        if (e.a < .01) return;
        var sz = tam * e.s, h = sz / 2;
        var flot = e.fl * Math.sin(tm * .0011 * (.6 + t.r1) + t.r2 * 6.28);
        var gj = glitch > .2 && hash(i * 7.3 + Math.floor(tm / 90)) > .93 ? (hash(i + tm) - .5) * 30 * glitch : 0;
        ctx.save();
        ctx.translate(e.x + t.ox + gj, e.y + t.oy + flot);
        ctx.rotate(e.rot);
        if (e.B > .05) { ctx.globalAlpha = e.a * e.B * .4; ctx.fillStyle = "#000"; ctx.fillRect(-h + 4, -h + 5, sz, sz); }
        var lado = e.B < .5 ? sz - junta : sz; // juntas finas cuando la cara se vuelve mosaico
        var hh = lado / 2;
        if (e.R > .01) {
          ctx.globalAlpha = e.a * e.R;
          if (img.rostro && t.sw) ctx.drawImage(img.rostro, t.sx, t.sy, t.sw, t.sh, -hh, -hh, lado, lado);
          else { ctx.fillStyle = t.colCab; ctx.fillRect(-hh, -hh, lado, lado); }
        }
        if (e.F > .01) {
          ctx.globalAlpha = e.a * e.F;
          if (img.fragmentos) {
            // atlas de 7 × 6 piezas armado por comunidad_fotos.py
            var cwF = img.fragmentos.naturalWidth / 7, chF = img.fragmentos.naturalHeight / 6;
            ctx.drawImage(img.fragmentos, (t.celda % 7) * cwF, Math.floor(t.celda / 7) * chF, cwF, chF, -hh, -hh, lado, lado);
          } else ctx.drawImage(frags[t.frag], -hh, -hh, lado, lado);
        }
        if (e.W > .01) {
          // una franja de luz recorre el chevron en diagonal (50,6°, el ángulo de la marca)
          var proy = ((e.x - cx) * .635 - (e.y - cy) * .773) / fw;
          var barre = ((tm * .00032) % 1.9) - .95;
          var luz = Math.max(0, 1 - Math.abs(proy - barre) / .16);
          ctx.globalAlpha = e.a * e.W * Math.min(1, t.blanco * .8 + luz * .45);
          ctx.fillStyle = C.blanco; ctx.fillRect(-hh, -hh, lado, lado);
          if (luz > .05) {
            ctx.globalAlpha = e.a * e.W * luz * .35;
            ctx.fillStyle = C.azul20; ctx.fillRect(-hh - 3, -hh - 3, lado + 6, lado + 6);
          }
        }
        if (e.B > .05) {
          ctx.globalAlpha = e.a * e.B * .6; ctx.strokeStyle = C.blanco; ctx.lineWidth = 1;
          ctx.strokeRect(-h + .5, -h + .5, sz - 1, sz - 1);
          if (t.etiqueta && sz > 18) {
            ctx.globalAlpha = e.a * e.B * .75; ctx.fillStyle = C.blanco;
            ctx.font = "9px " + MONO; ctx.textAlign = "left"; ctx.textBaseline = "top";
            ctx.fillText(t.etiqueta, -h, h + 4);
          }
        }
        ctx.restore();
      });

      // contornos del rostro que brillan en azul, con un barrido de luz que baja
      if (img.bordesT && bordesV > .01) {
        ctx.globalCompositeOperation = "lighter";
        enMarco(img.bordesT, bordesV * .45);
        // la franja se arma con tiras finas cuya intensidad cae suave hacia los bordes (sin cortes rectos)
        var ciclo = (tm % 4600) / 4600, sy = fy - fh * .12 + ciclo * fh * 1.24, banda = fh * .09, tiras = 14;
        for (var ti = 0; ti < tiras; ti++) {
          var d0 = (ti / tiras) * 2 - 1, d1 = ((ti + 1) / tiras) * 2 - 1, dm = (d0 + d1) / 2;
          var peso = Math.exp(-dm * dm * 3.2);
          ctx.save();
          ctx.beginPath(); ctx.rect(fx - 40, sy + d0 * banda, fw + 80, (d1 - d0) * banda + .5); ctx.clip();
          enMarco(img.bordesT, bordesV * 1.6 * peso);
          ctx.restore();
        }
        var gl = ctx.createLinearGradient(fx, 0, fx + fw, 0);
        gl.addColorStop(0, "rgba(204,221,241,0)"); gl.addColorStop(.5, "rgba(204,221,241," + .3 * bordesV + ")"); gl.addColorStop(1, "rgba(204,221,241,0)");
        ctx.fillStyle = gl; ctx.fillRect(fx, sy, fw, 1);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
      }

      // líneas de barrido cuando todo se desarma
      if (glitch > .2) {
        ctx.globalAlpha = .35 * glitch; ctx.fillStyle = barrido; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
      }

      // barras de glitch sueltas
      if (glitch > .3) {
        var qq = Math.floor(tm / 70);
        for (var gb = 0; gb < 6; gb++) {
          var hb = hash(gb * 3.1 + qq);
          if (hb < .55) continue;
          ctx.globalAlpha = .5 * glitch;
          ctx.fillStyle = [C.azul, C.ciruela, C.azul20][gb % 3];
          ctx.fillRect(hash(gb + qq * 1.7) * W * .8, hash(gb * 9 + qq) * H, 40 + hb * 220, 2 + hash(gb * 5 + qq) * 5);
        }
        ctx.globalAlpha = 1;
      }

      // nodos y etiquetas
      if (nodosV > .01) {
        nd.forEach(function (n, j) {
          var pul = (Math.sin(tm * .003 + n.n.fase) + 1) / 2;
          ctx.globalAlpha = nodosV;
          ctx.fillStyle = rgba(j % 2 ? RGB.azul : RGB.ciruela, .5 + pul * .3);
          ctx.beginPath(); ctx.arc(n.x, n.y, 8 + pul * 5, 0, 6.29); ctx.fill();
          ctx.fillStyle = C.blanco; ctx.beginPath(); ctx.arc(n.x, n.y, 3.2, 0, 6.29); ctx.fill();
          ctx.font = "600 " + (movil ? 10.5 : 12) + "px " + SANS;
          if ("letterSpacing" in ctx) ctx.letterSpacing = ".08em";
          ctx.textBaseline = "middle";
          ctx.textAlign = "center";
          var ancho = ctx.measureText(n.n.txt[etSal > etDisc ? 1 : 0].toUpperCase()).width;
          var mitad = ancho / 2 + 10;
          var lx = Math.max(mitad, Math.min(W - mitad, n.x)), ly = n.y - 24;
          // en el celular los nodos de arriba quedan juntos: cada etiqueta va hacia afuera de su nodo si entra
          if (movil) {
            var izq = n.x < cx;
            if (izq && n.x - 14 - ancho > 6) { ctx.textAlign = "right"; lx = n.x - 14; ly = n.y - 12; }
            else if (!izq && n.x + 14 + ancho < W - 6) { ctx.textAlign = "left"; lx = n.x + 14; ly = n.y - 12; }
          }
          // sombra oscura: la etiqueta se lee aunque pase sobre el pelo o un mosaico claro
          ctx.shadowColor = "rgba(29,21,25,.95)"; ctx.shadowBlur = 8;
          if (etDisc > .01) { ctx.globalAlpha = etDisc * nodosV; ctx.fillStyle = C.azul20; ctx.fillText(n.n.txt[0].toUpperCase(), lx, ly); }
          if (etSal > .01) { ctx.globalAlpha = etSal * nodosV; ctx.fillStyle = C.blanco; ctx.fillText(n.n.txt[1].toUpperCase(), lx, ly); }
          ctx.shadowBlur = 0; ctx.shadowColor = "transparent";
          if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
        });
        ctx.globalAlpha = 1;
      }

      // el pensamiento
      if (idea > .01) {
        var pu = (Math.sin(tm * .004) + 1) / 2, rr = 26 + pu * 16;
        var gi = ctx.createRadialGradient(P.x, P.y, 0, P.x, P.y, rr * 2);
        gi.addColorStop(0, "rgba(204,221,241," + .75 * idea + ")");
        gi.addColorStop(.25, "rgba(0,87,184," + .4 * idea + ")");
        gi.addColorStop(1, "rgba(0,87,184,0)");
        ctx.fillStyle = gi; ctx.beginPath(); ctx.arc(P.x, P.y, rr * 2, 0, 6.29); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255," + idea + ")"; ctx.beginPath(); ctx.arc(P.x, P.y, 4, 0, 6.29); ctx.fill();
      }
    }

    function bucle(tm) {
      if (!visible) return;
      cuadro(tm);
      requestAnimationFrame(bucle);
    }

    window.addEventListener("scroll", progreso, { passive: true });
    window.addEventListener("resize", function () { medir(); progreso(); });

    medir(); progreso(); pS = pObj;
    new IntersectionObserver(function (en) {
      var antes = visible;
      visible = en[0].isIntersecting;
      if (visible && !antes) requestAnimationFrame(bucle);
    }, { rootMargin: "100px 0px" }).observe(sec);
  }

  /* =========================================================
     4. Recorrido automático: al entrar, la página baja sola hasta el final
        (así el relato se ve completo) y vuelve al inicio. Si la persona toca,
        hace scroll o usa el teclado, se corta ahí mismo y queda donde está.
        Una vez por sesión (como la intro); con ?recorrido se fuerza.
     ========================================================= */
  function recorrido() {
    var forzar = /[?&]recorrido(=|&|$)/.test(location.search);
    if (reducir && !forzar) return;
    try { if (!forzar && sessionStorage.getItem("vectyo-comunidad-recorrido")) return; } catch (err) {}
    var corriendo = false, cortado = false, raf = 0, aviso = null;

    function ponerY(y) { window.scrollTo({ top: y, left: 0, behavior: "instant" }); }
    /* ritmo parejo en el medio; arranca y frena suave en los extremos (r = parte de rampa) */
    function parejo(k, r) {
      var v = 1 / (1 - r);                       /* velocidad del tramo parejo */
      if (k < r) return v * k * k / (2 * r);
      if (k > 1 - r) { var q = 1 - k; return 1 - v * q * q / (2 * r); }
      return v * (k - r / 2);
    }
    function animar(desde, hasta, ms, fin, rampa) {
      var t0 = 0;
      function paso(ahora) {
        if (cortado) return;
        if (!t0) t0 = ahora;
        var k = lim((ahora - t0) / ms);
        ponerY(lerp(desde, hasta, rampa ? parejo(k, rampa) : suave(k)));
        if (k < 1) raf = requestAnimationFrame(paso); else fin();
      }
      raf = requestAnimationFrame(paso);
    }
    function cortar() {
      if (!corriendo || cortado) return;
      cortado = true; corriendo = false;
      cancelAnimationFrame(raf);
      terminar();
    }
    function terminar() {
      corriendo = false;
      raiz.classList.remove("cm-recorriendo");
      ["wheel", "touchstart", "pointerdown", "keydown"].forEach(function (ev) { window.removeEventListener(ev, cortar, true); });
      if (aviso) { aviso.classList.add("is-fuera"); setTimeout(function () { aviso && aviso.remove(); }, 600); }
    }
    function empezar() {
      if (corriendo || cortado) return;
      var fondo = (document.scrollingElement || document.documentElement).scrollHeight - window.innerHeight;
      if (fondo < 200) return;
      try { sessionStorage.setItem("vectyo-comunidad-recorrido", "1"); } catch (err) {}
      corriendo = true;
      raiz.classList.add("cm-recorriendo");   /* sin scroll suave de CSS mientras dura */
      ["wheel", "touchstart", "pointerdown", "keydown"].forEach(function (ev) { window.addEventListener(ev, cortar, { capture: true, passive: true }); });
      aviso = document.createElement("button");
      aviso.type = "button";
      aviso.className = "cm-recorrido";
      aviso.innerHTML = '<span></span><em class="cm-rec-l">Recorrido automático · tocá para explorar</em><em class="cm-rec-c">Tocá para explorar</em>';
      aviso.addEventListener("click", cortar);
      document.body.appendChild(aviso);
      var desde = window.scrollY;
      var bajar = Math.min(36000, Math.max(12000, (fondo - desde) / 0.3));   /* unos 300 px por segundo */
      animar(desde, fondo, bajar, function () {
        setTimeout(function () {
          if (cortado) return;
          animar(window.scrollY, 0, 2600, terminar);    /* vuelve arriba y deja explorar */
        }, 1400);
      }, .12);
    }
    if (raiz.classList.contains("cm-intro-on")) window.addEventListener("cm-intro-fin", function () { setTimeout(empezar, 900); }, { once: true });
    else if (document.readyState === "complete") setTimeout(empezar, 1400);
    else window.addEventListener("load", function () { setTimeout(empezar, 1400); }, { once: true });
  }

  function iniciar() { intro(); hero(); relato(); recorrido(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
