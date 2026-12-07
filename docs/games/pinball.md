# Pinball — estado técnico y aceptación

Prototipo jugable inspirado en Space Cadet, con partida clásica de tres bolas,
puntuación y modo de ensayo libre. El acabado del tablero sigue pendiente.

- Entrada: Start > Programas > Accesorios > Juegos > Pinball.
- Escena: Three.js + React Three Fiber; física Rapier con paso fijo de 120 Hz y
  bola con CCD. El motor se carga al abrir la aplicación.
- Reglas y adaptación: [domain/pinball](../../apps/web/src/modules/applications/domain/pinball.ts)
  e [infrastructure/pinball-engine](../../apps/web/src/modules/applications/infrastructure/pinball-engine.ts).
- Lanzador: muelle, carga/liberación, órbita superior y compuerta para limitar
  el retorno. Los dos objetivos son recorrer la órbita y completar ambos bancos
  de dianas.
- Controles: teclado y zonas directas sobre flippers/muelle; instrucciones en Ayuda.
  El footer visible se retiró para aprovechar la altura del tablero.
- Diseño inspirado en referencias Space Cadet; arte y geometría procedimentales.

## Comprobación de empaquetado

La partición por tamaño de Three.js creó chunks circulares y `Color` sin inicializar.
La corrección agrupa matemáticas, núcleo, shaders y renderizador sin ese ciclo.
Al cambiar dependencias o Vite: compilar, servir con preview, abrir el juego, cargar
y soltar la bola, comprobar contador y consola. Tests de motor y build no bastan
para esta incidencia. No elevar el umbral de avisos para hacer pasar una entrega.

## Trazado actual

La partida clásica adopta la referencia simplificada del propietario:
órbita única, cuatro bumpers,
dos bancos laterales, slingshots y carriles IN/OUT, sin saucer ni rampa interior.
El [plan de la iteración](../plans/pinball-partida-clasica.md) recoge sus
objetivos, pruebas y punto de continuación.
Al cerrar el tablero, completar esta ficha con la geometría, los controles y
las comprobaciones de la versión definitiva.
