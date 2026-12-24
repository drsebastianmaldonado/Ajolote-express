'use strict';
/* Versión para la tienda: aquí no hay menú de administrador ni vitrina con precios de ejemplo.
   Al armar la app se le agrega adelante el ajolote Comando, sacado de js/admin.js, para poder recibirlo de regalo. */
const Admin = { run: false, begin() {}, guard: () => false, before() {}, after() {}, open() {}, enter() {}, open_: false, draw() {}, msg() {} };
for (const q of ['[data-do=admin]', '[data-tab=premium]']) document.querySelectorAll(q).forEach(e => e.remove());
document.getElementById('admin').innerHTML = '<div class="card"><div id="ad-lista" hidden></div></div>'; // vacío: los regalos que llegan lo buscan
{ const L = Shop.list; Shop.list = function (t) { return L.call(this, t).filter(o => !o.d.admin || o.own); }; } // Comando solo se ve si te lo regalaron
{ const a = document.createElement('a'); a.href = 'https://drsebastianmaldonado.github.io/Ajolote-express/privacidad.html'; a.textContent = 'Política de privacidad'; a.className = 'chica'; a.style.cssText = 'display:block;text-align:center;margin-top:14px;color:inherit'; document.querySelector('#ayuda .card').append(a); }

/* Compartir usa la ventana de Android */
if (window.AppAndroid) navigator.share = async d => AppAndroid.compartir([d.text, d.url].filter(Boolean).join(': '));

/* Botón atrás: devuelve true si el juego ya hizo algo; en el menú devuelve false y la app se minimiza */
window.appAtras = () => {
  try {
    if (G.state === 'play') { if (Race.ranked) hint('En el competitivo no se puede pausar', 1); pause(); return true; }
    const v = document.body.dataset.view; if (v === 'menu') return false;
    if (v === 'pausa') { resume(); return true; }
    const x = [...document.querySelectorAll('.cerrar')].find(b => b.offsetParent); if (x) { x.click(); return true; }
    if (v === 'over') { DO.menu(); return true; }
    return true;
  } catch (e) { return false; }
};
