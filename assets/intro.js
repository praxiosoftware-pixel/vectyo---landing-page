/* Vectyo · entrada de la portada (ver intro.css). Espera a que se llene el logo y a que la flecha 3D
   esté lista (hasta 4,5 s) y se va. Un toque o Escape la saltean. */
(function () {
  var raiz = document.documentElement, intro = document.querySelector("[data-intro]");
  if (!intro) return;
  if (!raiz.classList.contains("intro-on")) { intro.remove(); return; }
  raiz.classList.add("intro-js");
  try { sessionStorage.setItem("vectyo-intro", "1"); } catch (e) {}
  var desde = Date.now(), ido = false;
  function salir() {
    if (ido) return;
    ido = true; intro.classList.add("sale");
    setTimeout(function () { intro.remove(); raiz.classList.remove("intro-on", "intro-js"); }, 800);
  }
  (function mirar() {
    var t = Date.now() - desde, lista = !document.querySelector("[data-flecha]:not(.is-viva)");
    if (ido) return;
    if (t > 4500 || (t > 2400 && (lista || !window.WebGLRenderingContext))) return salir();
    setTimeout(mirar, 120);
  })();
  intro.addEventListener("click", salir);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") salir(); });
})();
