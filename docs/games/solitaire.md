# Solitario: reparto, movimientos y deshacer

## Baraja y transiciones

El [dominio de Solitario](../../apps/web/src/modules/applications/domain/solitaire.ts)
representa las 52 cartas con identificadores de los que deriva el palo y el
valor. Un barajado Fisher–Yates genera el reparto; las pruebas también pueden
pasar un orden conocido. El estado separa las siete columnas, el mazo, el
descarte y las cuatro bases. Cada carta de una columna indica si está boca arriba.

La selección, el doble clic y el arrastre pasan por la misma validación:
secuencias descendentes alternando colores en columnas, solo reyes en
columnas vacías y una carta cada vez en las bases, en orden por palo desde
el as. La carta recién expuesta se voltea con una acción independiente.
El robo toma una o tres cartas según la opción activa; solo se puede jugar
la carta superior del descarte.

El reductor guarda hasta 200 instantáneas del tablero antes de las jugadas.
Deshacer restaura la distribución de cartas, pero no rebobina el reloj ni
devuelve las penalizaciones de tiempo o de deshacer ya aplicadas.
La victoria se alcanza al completar las cuatro bases.

## Ventana y ciclo de partida

[SolitaireWindow](../../apps/web/src/modules/applications/ui/SolitaireWindow.tsx)
gestiona la selección y la previsualización del arrastre. La partida y las
opciones viven en la ventana, sin persistencia tras cerrarla. Se puede
repetir el mismo reparto o iniciar otro. El reloj no avanza con la ventana
minimizada, la pestaña oculta o un diálogo abierto.

## Qué comprueban las pruebas

- [Reglas](../../apps/web/src/modules/applications/domain/solitaire.test.ts):
  conservación de las 52 cartas, reciclado, validez de movimientos, victoria y
  penalizaciones al deshacer.
- [Ventana](../../apps/web/src/modules/applications/ui/SolitaireWindow.test.tsx):
  Ctrl+Z, doble clic, arrastre táctil, pausa y confirmación de nuevo reparto.
