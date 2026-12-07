# Buscaminas: tablero, reglas y marcas

## Cómo se genera y se abre el tablero

El [dominio de Buscaminas](../../apps/web/src/modules/applications/domain/minesweeper.ts)
representa la cuadrícula como un vector de casillas. Cada casilla guarda si
contiene una mina, cuántas tiene alrededor, si está descubierta y su marca.
El estado de partida conserva la configuración y los tiempos de inicio y final.

Al empezar solo se prepara la cuadrícula. La primera jugada válida inicia el
reloj y coloca las minas mediante un barajado parcial de las posiciones
candidatas, excluyendo la primera casilla. Esto asegura el número pedido de
minas sin reintentos y protege la casilla pulsada, aunque sus vecinas pueden
tener minas. El generador de azar y el tiempo se pueden pasar a la función
de revelado para reproducir una partida en pruebas.

Una casilla sin minas alrededor abre sus vecinas con una pila de posiciones
pendientes, sin recursión. Las banderas protegen casillas incluso durante esta
expansión. Sobre una casilla numerada, la apertura conjunta solo procede si
el número de banderas coincide; si están mal colocadas, puede causar una derrota.
Se gana al revelar todas las casillas sin mina.

## Ventana y persistencia

[MinesweeperWindow](../../apps/web/src/modules/applications/ui/MinesweeperWindow.tsx)
traduce ratón, teclado y el modo de marcado táctil a las mismas operaciones
del dominio. La cuadrícula usa un único punto de tabulación y permite mover
el foco entre casillas. La partida está en memoria; el adaptador de
[marcas](../../apps/web/src/modules/applications/infrastructure/minesweeper-records.ts)
solo guarda en `localStorage` el mejor tiempo de cada dificultad predefinida.
El tablero personalizado no compite con esas marcas.

## Qué comprueban las pruebas

- [Reglas](../../apps/web/src/modules/applications/domain/minesweeper.test.ts):
  primera jugada, límites entre filas, expansión, banderas, victoria y derrota.
- [Ventana y marcas](../../apps/web/src/modules/applications/ui/MinesweeperWindow.test.tsx):
  teclado y foco, modo táctil, reinicio, dificultad y sustitución de un récord.
