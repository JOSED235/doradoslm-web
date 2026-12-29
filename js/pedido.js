const WHATSAPP = '573102255022';
const pesos = n => '$' + n.toLocaleString('es-CO');
const enlace = texto => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
const $ = id => document.getElementById(id);
const dialogo = $('pedido');

// Los precios se leen siempre del HTML; solo se guardan nombre y cantidad.
const precios = {};
document.querySelectorAll('button.agregar').forEach(b => {
  precios[b.dataset.pieza] = Number(b.parentElement.querySelector('data').value);
});
let pedido = {};
try {
  const guardado = JSON.parse(localStorage.getItem('pedido')) || {};
  for (const n in guardado) if (precios[n] && Number.isInteger(guardado[n]) && guardado[n] > 0) pedido[n] = guardado[n];
} catch { /* almacenamiento bloqueado o dañado: se empieza vacío */ }

function pintar() {
  const nombres = Object.keys(pedido);
  const total = nombres.reduce((s, n) => s + precios[n] * pedido[n], 0);
  $('cuenta').textContent = nombres.reduce((s, n) => s + pedido[n], 0);
  $('total').textContent = pesos(total);
  $('vacio').hidden = nombres.length > 0;
  $('resumen').hidden = nombres.length === 0;
  $('lineas').replaceChildren(...nombres.map(n => {
    const li = document.createElement('li');
    li.innerHTML = '<div><strong></strong><br><span></span></div><div class="cantidad"><button type="button">−</button><output></output><button type="button">+</button></div>';
    li.querySelector('strong').textContent = n;
    li.querySelector('span').textContent = pesos(precios[n] * pedido[n]);
    li.querySelector('output').textContent = pedido[n];
    li.querySelectorAll('button').forEach((b, i) => {
      b.ariaLabel = (i ? 'Agregar una unidad de ' : 'Quitar una unidad de ') + n;
      b.onclick = () => {
        cambiar(n, i ? 1 : -1);
        const fila = [...$('lineas').children].find(l => l.querySelector('strong').textContent === n);
        (fila ? fila.querySelectorAll('button')[i] : $('cerrar')).focus();
      };
    });
    return li;
  }));
  $('enviar').href = enlace(`Hola, quiero hacer este pedido:\n${nombres.map(n => `- ${pedido[n]} x ${n}: ${pesos(precios[n] * pedido[n])}`).join('\n')}\nTotal: ${pesos(total)}`);
}
function cambiar(nombre, delta) {
  pedido[nombre] = (pedido[nombre] || 0) + delta;
  if (pedido[nombre] < 1) delete pedido[nombre];
  try { localStorage.setItem('pedido', JSON.stringify(pedido)); } catch { /* sin almacenamiento */ }
  pintar();
}
document.querySelectorAll('button.agregar').forEach(b => {
  b.ariaLabel = `Agregar ${b.dataset.pieza} al pedido`;
  b.onclick = () => {
    cambiar(b.dataset.pieza, 1);
    b.textContent = 'Agregado';
    $('aviso').textContent = `${b.dataset.pieza} agregado al pedido`;
    clearTimeout(b.espera);
    b.espera = setTimeout(() => { b.textContent = 'Agregar'; }, 1600);
  };
});
document.querySelectorAll('[data-preguntar]').forEach(a => {
  a.href = enlace(`Hola, ¿qué precio tiene esta pieza? ${a.dataset.preguntar}`);
});
$('abrir').onclick = () => dialogo.showModal();
$('cerrar').onclick = () => dialogo.close();
dialogo.onclick = e => { if (e.target === dialogo) dialogo.close(); };
pintar();
