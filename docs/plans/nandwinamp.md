# Nandwinamp — reproductor de audio

## Objetivo y aceptación

Un reproductor de audio inspirado en Winamp dentro del escritorio W95:
Start > Programas > Accesorios > Multimedia > Nandwinamp. El usuario puede
seleccionar archivos de su dispositivo, recorrer una lista y controlar
reproducción, pausa, avance, volumen y repetición. Usar el decodificador del
navegador; mostrar un error recuperable si no admite un archivo.

La lista vive en memoria. Minimizar mantiene la música y cerrar o salir de
Invitado detiene la reproducción y libera sus recursos. Los archivos no se
suben ni se incorporan al Explorador. El reproductor de vídeo es otro trabajo.

## Pasos y recuperación

1. Reutilizar el acceso de Multimedia y el marco de ventanas.
2. Construir el reproductor y su lista sin dependencias externas.
3. Comprobar reproducción con audio real, teclado, móvil, errores y cierre.

Primera versión autorizada para probar en producción. La aplicación no cambia formatos persistidos, servicios ni
permisos. Para retirar esta iteración basta con revertir sus propios cambios.

## Resultado y continuación

- Se mantiene el identificador `media-player` del antiguo acceso de Multimedia,
  incluidos los IDs de los borradores iniciales de la wiki. Los artículos ya
  importados no se actualizan automáticamente.
- Ventana compacta inspirada en Winamp, selector múltiple, lista, reproducción
  y pausa, parada, anterior/siguiente, posición, volumen, silencio y repetición.
  Solo la pista activa ocupa una URL de objeto; se revoca al sustituirla,
  vaciar la lista o cerrar. Si el navegador no admite el volumen por pista,
  se indica que se ajuste en el dispositivo.
- Chromium 158, compilación servida, escritorio 1280 × 757 y móvil emulado
  390 × 700: dos WAV reproducidos en orden, pausa, avance al minimizar,
  recuperación de un WAV dañado y liberación al cerrar. En escritorio, también
  posición y volumen con teclado. La petición del portfolio informaba de que
  el API local no estaba levantado; no afectó al reproductor. No se probó
  Safari en un dispositivo real.
- La revisión independiente señaló el retorno de foco por el menú, el
  volumen de iOS y la maximización sin efecto en móvil. Se conserva el cierre
  del marco compartido, se detecta el volumen ajustable y se usa una ventana
  compacta sin maximización.
- `pnpm verify`: 322 pruebas superadas. Una pasada anterior falló en una prueba
  de controles de Pinball y pasó al repetirla aislada y con el monorepo;
  no se ha modificado Pinball en esta entrega.

Pendiente: revisión visual del propietario. El reproductor de vídeo queda
en el roadmap como una aplicación independiente.
