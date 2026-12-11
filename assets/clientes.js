/* Vectyo · mapa de Clientes (ver clientes.css)
   Mapa simple y liviano: globo del mundo en la paleta de la marca, solo con
   tierra, agua, fronteras y nombres. Muestra a qué distancia trabaja Vectyo,
   sin calles ni ubicaciones exactas (zoom máximo a nivel de región).
   - Datos: <script id="clientes-datos"> que arma armar.py desde _fuente/clientes.json.
     Los clientes con "ejemplo": true solo se muestran agregando ?demo a la dirección.
   - MapLibre GL 5.24.0 (gratis) + estilo oscuro de OpenFreeMap (gratis, uso comercial). */
(function () {
  var raiz = document.querySelector(".mapa");
  var contenedor = document.getElementById("mapa");
  var nodoDatos = document.getElementById("clientes-datos");
  if (!raiz || !contenedor || !nodoDatos) return;

  var LIB = "https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.0/dist/";
  var ESTILO_BASE = "https://tiles.openfreemap.org/styles/dark";
  /* Textos en cada idioma (la página en inglés está en en/, la de portugués en pt/) */
  var IDIOMA = (document.documentElement.lang || "es").slice(0, 2);
  var TX = {
    es: { webs: "Webs", ia: "Automatización", redes: "Redes", marca: "Marca", clientes: "Clientes", mundo: "Vectyo en el mundo",
          operando: "Operando en", entregado: "Proyecto entregado", enMarcha: "Servicio en marcha", logo: "Logo de ", cerrar: "Cerrar", creadoPor: "Creado por", verWeb: "Ver la web", vista: "Vista previa de la web de ",
          pausar: "Pausar el recorrido automático", reanudar: "Reanudar el recorrido automático",
          win: "Usá Ctrl + rueda para acercar el mapa", mac: "Usá ⌘ + rueda para acercar el mapa", movil: "Usá dos dedos para mover el mapa", paises: {} },
    en: { webs: "Websites", ia: "Automation", redes: "Social", marca: "Brand", clientes: "Clients", mundo: "Vectyo around the world",
          operando: "Working in", entregado: "Project delivered", enMarcha: "Service in progress", logo: "Logo of ", cerrar: "Close", creadoPor: "Created by", verWeb: "Visit website", vista: "Website preview of ",
          pausar: "Pause the automatic tour", reanudar: "Resume the automatic tour",
          win: "Use Ctrl + scroll to zoom the map", mac: "Use ⌘ + scroll to zoom the map", movil: "Use two fingers to move the map",
          paises: { "España": "Spain", "México": "Mexico", "Brasil": "Brazil", "Perú": "Peru", "Panamá": "Panama", "Estados Unidos": "United States" } },
    pt: { webs: "Sites", ia: "Automação", redes: "Redes", marca: "Marca", clientes: "Clientes", mundo: "Vectyo no mundo",
          operando: "Atuando em", entregado: "Projeto entregue", enMarcha: "Serviço em andamento", logo: "Logo de ", cerrar: "Fechar", creadoPor: "Criado por", verWeb: "Ver o site", vista: "Prévia do site de ",
          pausar: "Pausar o passeio automático", reanudar: "Retomar o passeio automático",
          win: "Use Ctrl + roda do mouse para aproximar o mapa", mac: "Use ⌘ + roda do mouse para aproximar o mapa", movil: "Use dois dedos para mover o mapa",
          paises: { "España": "Espanha", "México": "México", "Brasil": "Brasil", "Perú": "Peru", "Panamá": "Panamá", "Estados Unidos": "Estados Unidos" } }
  };
  var T = TX[IDIOMA] || TX.es;
  function pais(p) { return T.paises[p] || p; }
  var RAIZ_WEB = document.documentElement.getAttribute("data-raiz") || "";

  var SERVICIOS = {
    webs:  { nombre: T.webs,  color: "#3b82f6" },
    ia:    { nombre: T.ia,    color: "#ccddf1" },
    redes: { nombre: T.redes, color: "#c77d9a" },
    marca: { nombre: T.marca, color: "#ffffff" }
  };
  var CHEVRON = '<svg viewBox="0 0 113 90" aria-hidden="true"><path fill-rule="evenodd" d="M0 0 L40 0 L77 45 L40 90 L0 90 L37 45 Z M51.5 45 L22.72 80 L33.72 80 L62.5 45 L33.72 10 L22.72 10 Z M52 0 L76 0 L113 45 L76 90 L52 90 L89 45 Z"/></svg>';
  var ICONO_LUGAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';

  var movil = window.matchMedia("(max-width: 760px)").matches;
  var tactil = window.matchMedia("(pointer: coarse)").matches;
  /* En el celular y en pantallas táctiles el mapa es plano, como Google Maps: se mueve
     con un dedo, se acerca pellizcando y la ficha sale abajo. En la compu sigue el globo. */
  var PLANO = movil || tactil;
  var quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var demo = /[?&]demo(=|&|$)/.test(location.search);

  /* Número verde del banner de cada pin: si el cliente no tiene "monto", se inventa
     uno (siempre el mismo para ese nombre). Poner en false para mostrar solo los reales. */
  var MONTO_AL_AZAR = true;

  var ZOOM_MAX = 6.5;                  /* nivel región: no se ven calles */
  var ZOOM_CIUDAD = movil ? 4.6 : 5.2; /* al volar a una ciudad */
  var MUNDO = { center: [-62, -16], zoom: movil ? 1.1 : 2 };

  var datos = JSON.parse(nodoDatos.textContent);
  var clientes = [], ciudades = [];
  function prepararDatos(lista) {
    clientes = lista.filter(function (c) { return demo || !c.ejemplo; });
    /* una parada del recorrido por ciudad */
    ciudades = [];
    clientes.forEach(function (c) {
      var clave = c.ciudad + "|" + c.pais;
      if (!ciudades.some(function (x) { return x.clave === clave; })) ciudades.push({ clave: clave, ciudad: c.ciudad, pais: c.pais, lat: c.lat, lng: c.lng });
    });
  }
  /* Los pines reales se cargan desde el panel de Vectyo (Supabase, vista pública
     "mapa_publico": nombre, ciudad, país, ubicación, servicios, estado, link de la
     web y quién de Vectyo lo hizo, con la ruta de su foto de perfil).
     Si no responde, se usan los del archivo (clientes.json). */
  var SUPABASE = "https://rauekiejjkxgfoyicyhy.supabase.co";
  var PINES = {
    url: SUPABASE + "/rest/v1/mapa_publico?select=negocio,ciudad,pais,lat,lng,servicios,estado",
    extra: [",web,responsable,responsable_foto,imagen", ",web,responsable,responsable_foto"],   /* columnas del SQL 30 y del 29 */
    clave: "sb_publishable_8NV1VqnKM6fKALVgSIyCUw_2zN5BGgx"
  };
  function pedirPines(url) {
    return fetch(url, { headers: { apikey: PINES.clave }, referrerPolicy: "no-referrer" })
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); });
  }
  function pinesDelPanel() {
    var corte = new Promise(function (_, no) { setTimeout(function () { no(new Error("tiempo")); }, 4000); });
    /* si todavía no se corrió el SQL 29, se piden las columnas de antes */
    var pedido = pedirPines(PINES.url + PINES.extra[0])
      .catch(function () { return pedirPines(PINES.url + PINES.extra[1]); })
      .catch(function () { return pedirPines(PINES.url); });
    return Promise.race([pedido, corte]);
  }
  /* Foto de perfil del responsable: el depósito es privado, se pide un link temporal
     (Supabase solo lo da para las fotos de responsables de pines publicados). */
  var fotos = {};
  function fotoResponsable(ruta) {
    if (!ruta) return Promise.reject(new Error("sin foto"));
    if (!fotos[ruta]) {
      var camino = ruta.split("/").map(encodeURIComponent).join("/");
      fotos[ruta] = fetch(SUPABASE + "/storage/v1/object/sign/perfiles/" + camino, {
        method: "POST", headers: { apikey: PINES.clave, "Content-Type": "application/json" },
        body: JSON.stringify({ expiresIn: 3600 }), referrerPolicy: "no-referrer"
      }).then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
        .then(function (d) { var u = d.signedURL || d.signedUrl; if (!u) throw new Error("sin link"); return SUPABASE + "/storage/v1" + u; });
      fotos[ruta].catch(function () { delete fotos[ruta]; });
    }
    return fotos[ruta];
  }
  /* Captura de la landing del cliente (servicio gratis de capturas de WordPress).
     La primera vez devuelve una imagen de "generando": se reintenta unas veces. */
  var ANCHO_CAPTURA = 800, ALTO_CAPTURA = 500;
  function captura(url, intento) {
    return "https://s.wordpress.com/mshots/v1/" + encodeURIComponent(url) + "?w=" + ANCHO_CAPTURA + "&h=" + ALTO_CAPTURA + (intento ? "&r=" + intento : "");
  }
  /* imagen propia subida desde el panel (depósito público "mapa"); reemplaza a la captura */
  function imagenPropia(c) {
    var r = String(c.imagen || "");
    return /^[\w.\/-]+$/.test(r) && r.indexOf("..") < 0 ? SUPABASE + "/storage/v1/object/public/mapa/" + r : "";
  }
  function webSegura(u) { return /^https?:\/\/[^\s"'<>]+$/i.test(String(u || "")) ? u : ""; }

  var mapa = null, popup = null, activo = null;

  /* ---------- banner: logo y monto ---------- */
  function normalizar(t) {
    return String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }
  var LOGOS = Object.keys(datos.logos || {}).map(function (k) { return { clave: normalizar(k), archivo: datos.logos[k] }; })
    .sort(function (a, b) { return b.clave.length - a.clave.length; });  /* el nombre más largo gana */
  /* Banner de diseño de cada pin (sitio/_fuente/banners/, en assets/banners/): se busca igual que el logo */
  var BANNERS = Object.keys(datos.banners || {}).map(function (k) { return { clave: normalizar(k), archivo: datos.banners[k] }; })
    .sort(function (a, b) { return b.clave.length - a.clave.length; });
  function bannerDe(c) {
    var n = normalizar(c.negocio);
    var hit = BANNERS.filter(function (l) { return n === l.clave || n.indexOf(l.clave + " ") === 0; })[0];
    return hit ? RAIZ_WEB + "assets/banners/" + hit.archivo : "";
  }
  function logoDe(c) {
    if (c.logo) return c.logo;
    var n = normalizar(c.negocio);
    var hit = LOGOS.filter(function (l) { return n === l.clave || n.indexOf(l.clave + " ") === 0; })[0];
    return hit ? RAIZ_WEB + "assets/logos/" + hit.archivo : "";
  }
  function iniciales(nombre) {
    var p = String(nombre || "").replace(/^Ejemplo · /, "").split(/[\s·-]+/).filter(Boolean);
    return ((p[0] || "")[0] || "V").toUpperCase() + ((p[1] || "")[0] || "").toUpperCase();
  }
  function montoDe(c) {
    var m = Number(c.monto);
    if (!isFinite(m) || m <= 0) {
      if (!MONTO_AL_AZAR) return "";
      var h = 0, t = normalizar(c.negocio);
      for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0;
      m = (16 + (h % 175)) * 5000;   /* entre 80.000 y 950.000, de a 5.000 */
    }
    return "+" + Math.round(m).toLocaleString("es-AR") + "$";
  }
  /* Arriba de la ficha: la vista previa de la web del cliente (y es el botón para
     abrirla). Si no tiene web cargada, queda el logo o las iniciales. */
  function logoBanner(c) {
    var src = logoDe(c);
    var logo = src
      ? '<img class="ficha-mapa__logo" src="' + esc(src) + '" alt="' + esc(T.logo + c.negocio) + '" width="76" height="76" decoding="async">'
      : '<span class="ficha-mapa__logo ficha-mapa__logo--letras" aria-hidden="true">' + esc(iniciales(c.negocio)) + "</span>";
    return '<div class="ficha-mapa__banner">' + logo + "</div>";
  }
  /* Arriba de la ficha: la imagen propia (si se subió) o la captura de la web del
     cliente. Si hay web, toda la imagen es el botón para abrirla. Sin ninguna de
     las dos, queda el logo o las iniciales. */
  /* Imágenes posibles arriba de la ficha, en orden: la que se subió en el panel,
     el banner de diseño y la captura automática de la web. Si una no carga, va la siguiente. */
  function fuentesDe(c) {
    var web = webSegura(c.web), f = [];
    if (imagenPropia(c)) f.push({ src: imagenPropia(c) });
    if (bannerDe(c)) f.push({ src: bannerDe(c) });
    if (web) f.push({ src: captura(web, 0), captura: true });
    return f;
  }
  function banner(c) {
    var web = webSegura(c.web), fuentes = fuentesDe(c);
    if (!fuentes.length) return logoBanner(c);
    var dentro = '<img src="' + esc(fuentes[0].src) + '" alt="' + esc(T.vista + c.negocio) + '" width="' + ANCHO_CAPTURA + '" height="' + ALTO_CAPTURA + '" decoding="async">' +
      (web ? '<span class="ficha-mapa__ir">' + esc(T.verWeb) + ' <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg></span>' : "");
    return web
      ? '<a class="ficha-mapa__vista" href="' + esc(web) + '" target="_blank" rel="noopener noreferrer">' + dentro + "</a>"
      : '<div class="ficha-mapa__vista">' + dentro + "</div>";
  }
  function creadoPor(c) {
    if (!c.responsable) return "";
    return '<p class="ficha-mapa__autor"><span class="ficha-mapa__autor-foto" aria-hidden="true">' + esc(iniciales(c.responsable)) + "</span>" +
      "<span><small>" + esc(T.creadoPor) + "</small>" + esc(c.responsable) + "</span></p>";
  }

  /* ---------- utilidades ---------- */
  function esc(t) { var d = document.createElement("div"); d.textContent = t == null ? "" : t; return d.innerHTML; }
  function chips(c) {
    return '<div class="chips-servicio">' + c.servicios.map(function (s) {
      var sv = SERVICIOS[s] || { nombre: s, color: "#fff" };
      return '<span class="chip-servicio"><i style="--c:' + sv.color + '"></i>' + esc(sv.nombre) + "</span>";
    }).join("") + "</div>";
  }
  function distanciaKm(a, b) {
    var r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 12742 * Math.asin(Math.sqrt(h));
  }
  /* puntos sobre el arco más corto entre dos lugares (la línea del trayecto) */
  function arco(a, b) {
    var r = Math.PI / 180, p1 = [a.lat * r, a.lng * r], p2 = [b.lat * r, b.lng * r];
    var d = 2 * Math.asin(Math.sqrt(Math.pow(Math.sin((p2[0] - p1[0]) / 2), 2) + Math.cos(p1[0]) * Math.cos(p2[0]) * Math.pow(Math.sin((p2[1] - p1[1]) / 2), 2)));
    if (d === 0) return [[a.lng, a.lat], [b.lng, b.lat]];
    var puntos = [];
    for (var i = 0; i <= 64; i++) {
      var f = i / 64, A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
      var x = A * Math.cos(p1[0]) * Math.cos(p1[1]) + B * Math.cos(p2[0]) * Math.cos(p2[1]);
      var y = A * Math.cos(p1[0]) * Math.sin(p1[1]) + B * Math.cos(p2[0]) * Math.sin(p2[1]);
      var z = A * Math.sin(p1[0]) + B * Math.sin(p2[0]);
      puntos.push([Math.atan2(y, x) / r, Math.atan2(z, Math.sqrt(x * x + y * y)) / r]);
    }
    return puntos;
  }
  function cargarScript(src) {
    return new Promise(function (ok, mal) {
      var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = mal; document.head.appendChild(s);
    });
  }
  function cargarCss(href) {
    var l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; document.head.appendChild(l);
  }
  function hayWebGL() {
    try { var c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; }
  }

  /* ---------- título: dónde estamos operando ---------- */
  var lugar = raiz.querySelector(".mapa__lugar");
  var lugarEtiqueta = raiz.querySelector("[data-lugar-etiqueta]");
  var lugarNombre = raiz.querySelector("[data-lugar-nombre]");
  function ponerLugar(etiqueta, nombre) {
    if (lugarNombre.textContent === nombre) return;
    lugarEtiqueta.textContent = etiqueta;
    lugarNombre.textContent = nombre;
    lugar.classList.remove("is-cambiando"); void lugar.offsetWidth; lugar.classList.add("is-cambiando");
  }
  function actualizarLugar() {
    if (!mapa) return;
    if (mapa.getZoom() < 3.8 || !ciudades.length) return ponerLugar(T.clientes, T.mundo);
    var c = mapa.getCenter(), centro = { lat: c.lat, lng: c.lng }, mejor = null, dMejor = Infinity;
    ciudades.forEach(function (x) { var d = distanciaKm(centro, x); if (d < dMejor) { dMejor = d; mejor = x; } });
    if (mejor && dMejor < 400) ponerLugar(T.operando, mejor.ciudad + ", " + pais(mejor.pais));
    else ponerLugar(T.clientes, T.mundo);
  }

  /* ---------- estilo: solo tierra, agua, fronteras y nombres ---------- */
  var NOMBRE_ES = ["coalesce", ["get", "name:" + (TX[IDIOMA] ? IDIOMA : "es")], ["get", "name:latin"], ["get", "name"]];  /* nombres en el idioma de la página */
  function pintura(capa, props) { capa.paint = Object.assign({}, capa.paint || {}, props); }

  function armarEstilo(base) {
    var e = JSON.parse(JSON.stringify(base));
    e.projection = { type: PLANO ? "mercator" : "globe" };
    e.sky = {
      "sky-color": "#0b0709", "horizon-color": "#1b2740", "fog-color": "#0b0709",
      "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 1, 5, 1, 7, 0]
    };
    e.layers = e.layers.filter(function (l) {
      return /^(background|water|boundary_country|place_country|place_city|place_city_large)/.test(l.id);
    });
    e.layers.forEach(function (l) {
      var id = l.id;
      if (id === "background") pintura(l, { "background-color": "#1d1519" });
      else if (id === "water") pintura(l, { "fill-color": "#0d1626" });
      else if (/^boundary_country/.test(id)) pintura(l, { "line-color": "rgba(204,221,241,0.3)", "line-blur": 0.4 });
      if (l.type === "symbol" && l.layout && l.layout["text-field"]) {
        l.layout["text-field"] = NOMBRE_ES;
        pintura(l, { "text-color": "#c9c1c5", "text-halo-color": "#1d1519", "text-halo-width": 1.2 });
      }
    });
    /* línea del trayecto entre ciudades (se llena durante el recorrido) */
    e.sources.trayecto = { type: "geojson", data: { type: "FeatureCollection", features: [] } };
    e.layers.push({
      id: "trayecto", type: "line", source: "trayecto",
      layout: { "line-cap": "round" },
      paint: { "line-color": "#ccddf1", "line-width": 2, "line-opacity": 0.85, "line-dasharray": [1.5, 2] }
    });
    return e;
  }
  function trazar(desde, hasta) {
    if (!mapa || !mapa.getSource("trayecto")) return;
    var f = desde && hasta ? [{ type: "Feature", geometry: { type: "LineString", coordinates: arco(desde, hasta) } }] : [];
    mapa.getSource("trayecto").setData({ type: "FeatureCollection", features: f });
  }

  /* ---------- pines y ficha ---------- */
  function crearPin(c) {
    var el = document.createElement("button");
    el.type = "button";
    el.className = "pin-mapa";
    el.setAttribute("aria-label", c.negocio + ", " + c.ciudad);
    el.innerHTML = '<span class="pin-mapa__halo"></span><span class="pin-mapa__gota"></span>' + CHEVRON;
    el.addEventListener("click", function (e) { e.stopPropagation(); abrir(c, true); });
    c._el = el;
    new window.maplibregl.Marker({ element: el, anchor: "bottom" }).setLngLat([c.lng, c.lat]).addTo(mapa);
  }
  /* MapLibre dibuja igual los pines que quedan del otro lado del globo: se ocultan */
  function ocultarLejanos() {
    if (!mapa || PLANO) return;
    var c = mapa.getCenter(), centro = { lat: c.lat, lng: c.lng };
    clientes.forEach(function (x) {
      if (x._el) x._el.style.visibility = distanciaKm(centro, x) < 7000 ? "visible" : "hidden";
    });
  }
  function marcarPines() { clientes.forEach(function (c) { if (c._el) c._el.classList.toggle("is-activo", c === activo); }); }

  function ficha(c) {
    var n = document.createElement("div");
    var monto = montoDe(c);
    n.className = fuentesDe(c).length ? "ficha-mapa__cuerpo con-vista" : "ficha-mapa__cuerpo";
    n.innerHTML = banner(c) + chips(c) +
      "<h2>" + esc(c.negocio) + "</h2>" +
      '<p class="ficha-mapa__lugar">' + ICONO_LUGAR + esc(c.ciudad + ", " + pais(c.pais)) + "</p>" +
      (monto ? '<p class="ficha-mapa__monto">' + esc(monto) + "</p>" : "") +
      creadoPor(c) +
      '<button type="button" class="ficha-mapa__cerrar" aria-label="' + T.cerrar + '">×</button>';
    n.querySelector(".ficha-mapa__cerrar").addEventListener("click", cerrar);
    var vista = n.querySelector(".ficha-mapa__vista img");
    if (vista) {
      var fuentes = fuentesDe(c), cual = 0, intento = 0;
      vista.addEventListener("load", function () {
        /* la captura automática todavía es la imagen de "generando": se vuelve a pedir unas veces */
        if (fuentes[cual].captura && vista.naturalWidth && vista.naturalWidth !== ANCHO_CAPTURA && intento < 5) {
          intento++;
          setTimeout(function () { if (vista.isConnected) vista.src = captura(webSegura(c.web), intento); }, 2500);
          return;
        }
        vista.parentNode.classList.add("is-lista");
      });
      vista.addEventListener("error", function () {
        if (cual + 1 < fuentes.length) { cual++; vista.src = fuentes[cual].src; }
        else vista.parentNode.classList.add("is-sin-captura");
      });
    }
    var foto = n.querySelector(".ficha-mapa__autor-foto");
    if (foto && c.responsable_foto) fotoResponsable(c.responsable_foto).then(function (u) {
      var img = document.createElement("img");
      img.alt = ""; img.decoding = "async";
      img.onload = function () { foto.textContent = ""; foto.appendChild(img); };
      img.src = u;
    }, function () {});
    var siFallaLogo = function () {   /* si el archivo del logo no está, quedan las iniciales */
      var img = n.querySelector("img.ficha-mapa__logo");
      if (img) img.addEventListener("error", function () {
        var s = document.createElement("span");
        s.className = "ficha-mapa__logo ficha-mapa__logo--letras"; s.textContent = iniciales(c.negocio);
        img.replaceWith(s);
      });
    };
    siFallaLogo();
    return n;
  }
  /* Encuadra todos los pines (mapa plano) */
  function verTodos(duracion) {
    if (!mapa || !clientes.length) return;
    var lngs = clientes.map(function (c) { return c.lng; }), lats = clientes.map(function (c) { return c.lat; });
    var ancho = contenedor.clientWidth;
    mapa.fitBounds([[Math.min.apply(null, lngs), Math.min.apply(null, lats)], [Math.max.apply(null, lngs), Math.max.apply(null, lats)]],
      { padding: { top: 150, bottom: 110, left: Math.min(60, ancho * .12), right: Math.min(70, ancho * .15) }, maxZoom: ZOOM_CIUDAD, duration: quieto ? 0 : duracion });
  }
  /* En el mapa plano la ficha es una hoja abajo (como Google Maps); se cierra con la X,
     tocando el mapa o deslizándola hacia abajo. */
  var hoja = null;
  function abrirHoja(c) {
    if (!hoja) {
      hoja = document.createElement("div");
      hoja.className = "ficha-mapa mapa__hoja";
      hoja.setAttribute("role", "dialog");
      raiz.appendChild(hoja);
      var y0 = null, dy = 0;
      hoja.addEventListener("touchstart", function (e) { y0 = hoja.scrollTop <= 0 ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
      hoja.addEventListener("touchmove", function (e) {
        if (y0 == null) return;
        dy = Math.max(0, e.touches[0].clientY - y0);
        hoja.style.transform = dy ? "translateY(" + dy + "px)" : "";
      }, { passive: true });
      hoja.addEventListener("touchend", function () {
        if (y0 == null) return;
        hoja.style.transform = "";
        if (dy > 70) cerrar();
        y0 = null;
      });
    }
    var contenido = document.createElement("div");
    contenido.className = "maplibregl-popup-content";
    contenido.appendChild(ficha(c));
    hoja.replaceChildren(contenido);
    hoja.setAttribute("aria-label", c.negocio);
    hoja.scrollTop = 0;
    hoja.classList.remove("is-abierta"); void hoja.offsetWidth; hoja.classList.add("is-abierta");
  }
  function abrir(c, volar) {
    activo = c;
    if (popup) { popup.remove(); popup = null; }
    if (PLANO) abrirHoja(c);
    else popup = new window.maplibregl.Popup({ anchor: "top", offset: [0, 14], closeButton: false, closeOnClick: false, className: "ficha-mapa", maxWidth: "330px" })
      .setLngLat([c.lng, c.lat]).setDOMContent(ficha(c)).addTo(mapa);
    raiz.classList.add("is-ficha");
    marcarPines();
    if (volar) {
      detenerRecorrido(true);
      trazar(null, null);
      ponerLugar(T.operando, c.ciudad + ", " + pais(c.pais));
      /* con la hoja abierta, el pin queda en la parte de arriba que se ve */
      var arriba = 0;
      if (PLANO && hoja) {
        var alto = contenedor.clientHeight, techo = Math.min(160, alto * .22), piso = alto - hoja.offsetHeight - 10;
        arriba = Math.round((techo + Math.max(techo + 40, piso)) / 2 - alto / 2);
      }
      mapa.flyTo({ center: [c.lng, c.lat], zoom: Math.max(mapa.getZoom(), ZOOM_CIUDAD), offset: [0, arriba], duration: quieto ? 0 : (PLANO ? 900 : 2200), essential: true });
    }
  }
  function cerrar() {
    activo = null;
    if (popup) { popup.remove(); popup = null; }
    if (hoja) hoja.classList.remove("is-abierta");
    raiz.classList.remove("is-ficha");
    marcarPines();
    programarReanudar();
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && activo) cerrar(); });

  /* ---------- recorrido automático de ciudad en ciudad ---------- */
  var btnRecorrido = raiz.querySelector("[data-recorrido]");
  var recorridoOn = !quieto && ciudades.length > 1;
  var paso = -1, esperas = [], enRecorrido = false, turno = 0; /* turno: invalida pasos viejos al interrumpir */
  function limpiarEsperas() { esperas.forEach(clearTimeout); esperas = []; }
  function esperar(fn, ms) { esperas.push(setTimeout(fn, ms)); }
  function siguienteParada() {
    if (!recorridoOn || !mapa) return;
    var mio = ++turno;
    var anterior = paso >= 0 && paso < ciudades.length ? ciudades[paso] : null;
    paso = (paso + 1) % (ciudades.length + 1);
    enRecorrido = true;
    if (paso === ciudades.length) {               /* vuelta al mundo entre vueltas */
      trazar(null, null);
      ponerLugar(T.clientes, T.mundo);
      mapa.flyTo({ center: MUNDO.center, zoom: MUNDO.zoom, duration: 4500, essential: false });
      mapa.once("moveend", function () { if (mio !== turno) return; enRecorrido = false; esperar(siguienteParada, 4000); });
      return;
    }
    var c = ciudades[paso];
    trazar(anterior, c);                           /* la línea muestra cuánto se viaja */
    ponerLugar(T.operando, c.ciudad + ", " + pais(c.pais));
    mapa.flyTo({ center: [c.lng, c.lat], zoom: ZOOM_CIUDAD, duration: 4800, curve: 1.8, essential: false });
    mapa.once("moveend", function () { if (mio !== turno) return; enRecorrido = false; esperar(siguienteParada, 3200); });
  }
  function detenerRecorrido(temporal) {
    limpiarEsperas();
    turno++;
    var estabaVolando = enRecorrido;
    enRecorrido = false;
    if (mapa && estabaVolando) mapa.stop();
    if (!temporal) { recorridoOn = false; actualizarBotonRecorrido(); }
    else programarReanudar();
  }
  var reanudar = null;
  function programarReanudar() {
    clearTimeout(reanudar);
    if (btnRecorrido.getAttribute("aria-pressed") !== "true" || quieto || ciudades.length < 2) return;
    reanudar = setTimeout(function () { if (!activo) { recorridoOn = true; siguienteParada(); } }, 20000);
  }
  function actualizarBotonRecorrido() {
    btnRecorrido.setAttribute("aria-pressed", recorridoOn ? "true" : "false");
    btnRecorrido.setAttribute("aria-label", recorridoOn ? T.pausar : T.reanudar);
  }
  btnRecorrido.addEventListener("click", function () {
    if (btnRecorrido.getAttribute("aria-pressed") === "true") { clearTimeout(reanudar); detenerRecorrido(false); }
    else { recorridoOn = true; actualizarBotonRecorrido(); if (activo) cerrar(); siguienteParada(); }
  });
  if (ciudades.length < 2 || quieto) { recorridoOn = false; btnRecorrido.hidden = true; }
  actualizarBotonRecorrido();

  /* sin recorrido: el globo gira solo, despacio, mientras nadie lo toque */
  var girando = !quieto && !PLANO && ciudades.length < 2;
  function girar() {
    if (!girando || !mapa || mapa.getZoom() > 3) return;
    var c = mapa.getCenter();
    mapa.easeTo({ center: [c.lng - 12, c.lat], duration: 12000, easing: function (t) { return t; } });
  }

  /* ---------- controles ---------- */
  raiz.querySelectorAll("[data-zoom]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (!mapa) return;
      var z = Number(b.dataset.zoom);
      detenerRecorrido(true); girando = false;
      if (z === 0) { if (activo) cerrar(); trazar(null, null); if (PLANO) verTodos(900); else mapa.flyTo({ center: MUNDO.center, zoom: MUNDO.zoom, duration: quieto ? 0 : 2000 }); }
      else if (z > 0) mapa.zoomIn(); else mapa.zoomOut();
    });
  });

  /* ---------- lista debajo del mapa ---------- */
  function lista() {
    var seccion = document.querySelector("[data-mapa-lista]");
    var ul = document.querySelector("[data-lista-clientes]");
    if (!seccion || !ul || !clientes.length) return;
    ul.innerHTML = clientes.map(function (c, i) {
      return '<li tabindex="0" data-i="' + i + '"><strong>' + esc(c.negocio) + "</strong><span>" + esc(c.ciudad + ", " + pais(c.pais)) + "</span>" + chips(c) + "</li>";
    }).join("");
    ul.querySelectorAll("li").forEach(function (li) {
      var ir = function () { raiz.scrollIntoView({ behavior: quieto ? "auto" : "smooth" }); if (mapa) abrir(clientes[Number(li.dataset.i)], true); };
      li.addEventListener("click", ir);
      li.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ir(); } });
    });
    seccion.hidden = false;
  }

  /* ---------- arranque ---------- */
  function crearMapa(estilo) {
    var ml = window.maplibregl;
    mapa = new ml.Map({
      container: contenedor,
      style: estilo,
      center: MUNDO.center, zoom: MUNDO.zoom,
      minZoom: PLANO ? 1.5 : 0.6, maxZoom: ZOOM_MAX,
      pitchWithRotate: false, dragRotate: false, touchPitch: false,   /* mapa plano, sin girar ni inclinar */
      attributionControl: false,
      cooperativeGestures: false,   /* un dedo mueve el mapa; para bajar la página queda la franja de abajo y "Ver trabajos" */
      renderWorldCopies: PLANO,
      locale: {
        "CooperativeGesturesHandler.WindowsHelpText": T.win,
        "CooperativeGesturesHandler.MacHelpText": T.mac,
        "CooperativeGesturesHandler.MobileHelpText": T.movil
      }
    });
    mapa.touchZoomRotate.disableRotation();
    /* créditos del mapa: la licencia de OpenStreetMap/OpenFreeMap obliga a mostrarlos.
       Quedan plegados en un ⓘ discreto y se ven solo si alguien lo toca. */
    mapa.addControl(new ml.AttributionControl({ compact: true }), "bottom-left");
    var plegarCreditos = function () {
      var c = contenedor.querySelector(".maplibregl-ctrl-attrib");
      if (c) c.classList.remove("maplibregl-compact-show");
    };
    mapa.once("load", plegarCreditos);
    mapa.once("idle", plegarCreditos);

    mapa.on("load", function () {
      clientes.forEach(crearPin);
      ocultarLejanos();
      if (PLANO) verTodos(0);
      raiz.classList.add("is-listo");
      actualizarLugar();
      if (recorridoOn) esperar(siguienteParada, 2200);
      else if (girando) girar();
    });
    mapa.on("move", ocultarLejanos);
    mapa.on("moveend", function () {
      actualizarLugar();
      if (girando) girar();
    });
    /* si la persona toca el mapa, el recorrido espera */
    ["mousedown", "touchstart", "wheel"].forEach(function (ev) {
      contenedor.addEventListener(ev, function () {
        girando = false;
        if (enRecorrido || esperas.length) detenerRecorrido(true);
        else programarReanudar();
      }, { passive: true });
    });
    mapa.on("click", function () { if (activo) cerrar(); });
  }

  function arrancar() {
    if (!clientes.length) raiz.querySelector("[data-mapa-vacio]").hidden = false;
    lista();
    if (!hayWebGL()) { raiz.classList.add("is-sin-mapa"); return; }
    Promise.all([cargarScript(LIB + "maplibre-gl.js"), estiloBase])
      .then(function (r) { crearMapa(armarEstilo(r[1])); })
      .catch(function () { raiz.classList.add("is-sin-mapa"); });
  }

  /* El mapa y su estilo se piden mientras llegan los pines */
  var deArchivo = datos.clientes || [];
  if (hayWebGL()) cargarCss(LIB + "maplibre-gl.css");
  var estiloBase = hayWebGL() ? fetch(ESTILO_BASE).then(function (r) { return r.json(); }) : null;
  if (estiloBase) estiloBase.catch(function () {});
  pinesDelPanel()
    .then(function (filas) {
      var reales = (filas || []).filter(function (c) { return c && c.negocio && isFinite(c.lat) && isFinite(c.lng); })
        .map(function (c) {
          return { negocio: c.negocio, ciudad: c.ciudad, pais: c.pais || "", lat: c.lat, lng: c.lng, servicios: c.servicios || [], estado: c.estado || "en marcha",
                   web: c.web || "", responsable: c.responsable || "", responsable_foto: c.responsable_foto || "", imagen: c.imagen || "", ejemplo: false };
        });
      /* los de ejemplo del archivo siguen disponibles con ?demo */
      prepararDatos(reales.concat(deArchivo.filter(function (c) { return c.ejemplo; })));
    }, function () { prepararDatos(deArchivo); })
    .then(arrancar);
})();
