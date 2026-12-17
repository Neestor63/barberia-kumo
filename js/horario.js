// Lógica del horario, sin tocar el DOM para poder probarla.
// Cada tramo va en minutos desde medianoche: 600 = 10:00.

const PARTIDO = [[600, 780], [960, 1200]];

export const HORARIO = [[], PARTIDO, PARTIDO, PARTIDO, PARTIDO, PARTIDO, [[600, 840]]];
export const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

export const aHora = (minutos) =>
  `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`;

/** Día, fecha y minuto actuales en Canarias, sea cual sea la zona del visitante. */
export function ahoraEnCanarias(fecha = new Date()) {
  const partes = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Atlantic/Canary', hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
    }).formatToParts(fecha).map(({ type, value }) => [type, value]),
  );
  const iso = `${partes.year}-${partes.month}-${partes.day}`;
  return { iso, dia: diaDeLaSemana(iso), minuto: Number(partes.hour) * 60 + Number(partes.minute) };
}

export const diaDeLaSemana = (iso) => new Date(`${iso}T12:00:00Z`).getUTCDay();

export function estado({ dia, minuto }) {
  const tramo = HORARIO[dia].find(([abre, cierra]) => minuto >= abre && minuto < cierra);
  if (tramo) return { abierto: true, texto: `Abierto, cierra a las ${aHora(tramo[1])}` };

  const siguiente = HORARIO[dia].find(([abre]) => abre > minuto);
  if (siguiente) return { abierto: false, texto: `Cerrado, abre a las ${aHora(siguiente[0])}` };

  let dias = 1;
  while (HORARIO[(dia + dias) % 7].length === 0) dias += 1;
  const proximo = (dia + dias) % 7;
  const cuando = dias === 1 ? 'mañana' : `el ${DIAS[proximo]}`;
  return { abierto: false, texto: `Cerrado, abre ${cuando} a las ${aHora(HORARIO[proximo][0][0])}` };
}

/** Horas de inicio en las que el servicio cabe entero antes del cierre. */
export function horasLibres(iso, duracion, ahora) {
  if (iso < ahora.iso) return [];
  const horas = [];
  for (const [abre, cierra] of HORARIO[diaDeLaSemana(iso)]) {
    for (let minuto = abre; minuto + duracion <= cierra; minuto += 30) {
      if (iso > ahora.iso || minuto > ahora.minuto) horas.push(minuto);
    }
  }
  return horas;
}
