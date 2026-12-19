'use strict';
/* Muestra de la tienda con dinero real. NO cobra ni pide datos: los botones están apagados.
   Para venderla de verdad hace falta un servicio de pagos y un servidor que confirme cada compra. */
const PREMIUM = [ // precios de ejemplo, para cambiar aquí
  { c1: '#ffc42e', c2: '#ff9a12', name: 'Canasta de flores', note: '2.500 flores', price: 'US$ 0,99' },
  { c1: '#ff9a12', c2: '#d81b55', name: 'Carreta de flores', note: '8.000 flores y 5 cartas', price: 'US$ 2,99' },
  { c1: '#ffffff', c2: '#d81b55', name: 'Saca de correo', note: '20 cartas para revivir', price: 'US$ 1,99' },
  { c1: '#7ff0e6', c2: '#12899a', name: 'Paquete de surfista', note: '10 tablas de un uso y 3.000 flores', price: 'US$ 2,49' },
  { c1: '#b98cff', c2: '#ffd24a', name: 'Pase de cartero real', note: 'Un ajolote exclusivo y el doble de flores para siempre', price: 'US$ 4,99' }
];
const premiumList = row => `<li class="navi"><div><b>Próximamente</b><small>Esto es una muestra: todavía no se puede comprar, no se cobra nada y los precios son de ejemplo. Todo lo demás del juego se consigue jugando.</small></div></li>` + PREMIUM.map(p => row(p.c1, p.c2, p.name, p.note, `<small><b>${p.price}</b></small>`, 'data-pronto', true, 0, 'Pronto')).join('');
