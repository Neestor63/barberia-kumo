import { DIAS, HORARIO, aHora, ahoraEnCanarias, estado, horasLibres } from './horario.js';

const SERVICIOS = [
  ['Corte (Fade)', 30], ['Corte + arreglo de barba', 45], ['Arreglo de barba', 15],
  ['Corte niño', 30], ['Mechas', 60], ['Decoloración', 120], ['Servicio VIP', 60],
];
const $ = (selector) => document.querySelector(selector);

function iniciarMenu() {
  const nav = $('#nav');
  const boton = $('#navToggle');
  const menu = $('#navMenu');
  const abrir = (abierto) => {
    menu.classList.toggle('is-open', abierto);
    boton.setAttribute('aria-expanded', String(abierto));
    boton.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
  };
  boton.addEventListener('click', () => abrir(!menu.classList.contains('is-open')));
  menu.addEventListener('click', ({ target }) => target.matches('a') && abrir(false));
  const alDesplazar = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
  window.addEventListener('scroll', alDesplazar, { passive: true });
  alDesplazar();
}

function pintarHorario() {
  const ahora = ahoraEnCanarias();
  const { abierto, texto } = estado(ahora);

  $('#hours tbody').replaceChildren(...[1, 2, 3, 4, 5, 6, 0].map((dia) => {
    const fila = document.createElement('tr');
    const nombre = document.createElement('th');
    const horas = document.createElement('td');
    nombre.textContent = DIAS[dia][0].toUpperCase() + DIAS[dia].slice(1);
    horas.textContent = HORARIO[dia].map((tramo) => tramo.map(aHora).join(' – ')).join(' · ') || 'Cerrado';
    fila.classList.toggle('is-today', dia === ahora.dia);
    fila.append(nombre, horas);
    return fila;
  }));

  for (const elemento of document.querySelectorAll('[data-estado], [data-estado-corto]')) {
    elemento.textContent = 'estado' in elemento.dataset ? texto : (abierto ? 'Abierto ahora' : 'Cerrado ahora');
    elemento.classList.toggle('is-open', abierto);
    elemento.classList.toggle('is-closed', !abierto);
  }
}

function iniciarReserva() {
  const formulario = $('#formReserva');
  const { servicio, dia } = formulario.elements;
  const horas = $('#horas');
  const resultado = $('#resultado');

  servicio.append(...SERVICIOS.map(([nombre]) => new Option(nombre)));
  dia.min = ahoraEnCanarias().iso;
  dia.value = dia.min;

  const pintarHoras = () => {
    const [, duracion] = SERVICIOS[servicio.selectedIndex];
    const libres = dia.value ? horasLibres(dia.value, duracion, ahoraEnCanarias()) : [];
    resultado.textContent = '';
    if (libres.length === 0) {
      horas.textContent = 'No quedan horas ese día. Prueba con otro.';
      return;
    }
    horas.replaceChildren(...libres.map((minuto) => {
      const etiqueta = document.createElement('label');
      const opcion = Object.assign(document.createElement('input'), { type: 'radio', name: 'hora', value: aHora(minuto), required: true });
      const texto = document.createElement('span');
      texto.textContent = aHora(minuto);
      etiqueta.append(opcion, texto);
      return etiqueta;
    }));
  };

  servicio.addEventListener('change', pintarHoras);
  dia.addEventListener('change', pintarHoras);
  document.querySelectorAll('[data-servicio]').forEach((enlace) => enlace.addEventListener('click', () => {
    servicio.value = enlace.dataset.servicio;
    pintarHoras();
  }));
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const hora = new FormData(formulario).get('hora');
    if (!hora) return;
    const fecha = new Date(`${dia.value}T12:00:00`).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
    resultado.textContent = `Reserva simulada: ${servicio.value}, ${fecha} a las ${hora}.`;
  });
  pintarHoras();
}

iniciarMenu();
pintarHorario();
setInterval(pintarHorario, 60_000);
iniciarReserva();
