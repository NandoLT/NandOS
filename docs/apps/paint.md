# Paint: edición raster y archivos PNG

## Lienzo e historial

[PaintWindow](../../apps/web/src/modules/applications/ui/PaintWindow.tsx)
edita en Canvas 2D. El zoom cambia la presentación; las herramientas trabajan
en coordenadas de la imagen. El [código raster](../../apps/web/src/modules/applications/domain/paint-raster.ts)
interpola los trazos entre posiciones del puntero y rellena regiones contiguas
comparando sus píxeles. La [selección](../../apps/web/src/modules/applications/domain/paint-selection.ts)
puede llevar una máscara rectangular o libre. El texto se convierte en
píxeles al aplicarlo.

Las operaciones confirmadas guardan instantáneas `ImageData` con su revisión.
Deshacer y rehacer intercambian esas instantáneas; la pila de deshacer se
recorta a 20 entradas y 24 MiB. La comparación con la revisión guardada,
junto con los trazados y textos pendientes, permite avisar al cerrar con
cambios. El historial y el portapapeles de Paint son de sesión.

## Del lienzo al Explorador

El [adaptador de almacenamiento](../../apps/web/src/modules/applications/infrastructure/paint-storage.ts)
codifica PNG y guarda los binarios en IndexedDB. El
[estado del escritorio](../../apps/web/src/modules/shell/application/shell.store.ts)
conserva en `localStorage` los metadatos del archivo virtual y el identificador
del binario. Al actualizar, escribe el nuevo binario antes de cambiar la
referencia y solo después retira el anterior. El adaptador comprueba la firma
y las dimensiones de los PNG; admite hasta 1024 × 1024 píxeles y 5 MiB.

Guardar crea o actualiza un archivo del Explorador. Descargar produce un PNG
fuera del escritorio virtual. Las herramientas operan sobre una sola imagen
raster: el PNG reabierto no conserva capas, texto editable ni el historial.

## Qué comprueban las pruebas

- [Raster](../../apps/web/src/modules/applications/domain/paint-raster.test.ts):
  continuidad de trazos y límites del relleno.
- [Selecciones](../../apps/web/src/modules/applications/domain/paint-selection.test.ts)
  y [trazados](../../apps/web/src/modules/applications/domain/paint-path.test.ts):
  contornos libres, colocación y construcción de curvas y polígonos.
