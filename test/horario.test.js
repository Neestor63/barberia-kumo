import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ahoraEnCanarias, estado, horasLibres } from '../js/horario.js';

const LUNES = '2026-12-14';
const DOMINGO = '2026-12-20';
const antes = { iso: '2026-12-01', dia: 2, minuto: 0 };

test('abierto en horario de mañana', () => {
  assert.deepEqual(estado({ dia: 1, minuto: 660 }), { abierto: true, texto: 'Abierto, cierra a las 13:00' });
});
test('cerrado a mediodía avisa de la apertura de la tarde', () => {
  assert.equal(estado({ dia: 1, minuto: 800 }).texto, 'Cerrado, abre a las 16:00');
});
test('el sábado por la tarde salta el domingo', () => {
  assert.equal(estado({ dia: 6, minuto: 900 }).texto, 'Cerrado, abre el lunes a las 10:00');
});
test('el servicio tiene que caber antes del cierre', () => {
  const horas = horasLibres(LUNES, 120, antes);
  assert.ok(horas.includes(660));
  assert.ok(!horas.includes(690));
});
test('no hay horas en domingo ni en días pasados', () => {
  assert.deepEqual(horasLibres(DOMINGO, 30, antes), []);
  assert.deepEqual(horasLibres('2026-11-30', 30, antes), []);
});
test('hoy solo ofrece horas futuras', () => {
  assert.equal(horasLibres(LUNES, 30, { iso: LUNES, dia: 1, minuto: 1100 })[0], 1110);
});
test('usa la hora de Canarias en verano', () => {
  assert.equal(ahoraEnCanarias(new Date('2026-07-01T10:00:00Z')).minuto, 660);
});
