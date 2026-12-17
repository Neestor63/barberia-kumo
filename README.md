# Barbería Kumo

Web de demostración para una barbería **ficticia**, hecha con HTML, CSS y JavaScript sin dependencias.

**[Ver la web](https://neestor63.github.io/barberia-kumo/)**

![Portada de Barbería Kumo](docs/portada.png)

## Qué hace

- Indica si está abierta ahora mismo, siempre con la hora de Canarias.
- Calcula las horas libres según el servicio, el día y el horario partido.
- Se adapta al móvil y respeta la preferencia de movimiento reducido.

La reserva es simulada y no envía datos.

## Desarrollo

```bash
python -m http.server 5500   # abrir http://localhost:5500
npm test                     # pruebas de la lógica del horario
```

La lógica está en `js/horario.js`, separada de la interfaz (`js/app.js`) para poder probarla.
