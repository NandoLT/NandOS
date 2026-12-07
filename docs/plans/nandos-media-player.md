# NandOS Media Player

## Objetivo y aceptación

Reproductor independiente en Start > Programas > Accesorios > Multimedia,
inspirado en el Windows Media Player clásico. Pantalla de vídeo con controles
nativos de reproducción, posición, volumen y pantalla completa según el
navegador. Abrir también archivos de audio, con una carátula de audio en lugar
de la imagen. Nandwinamp conserva su lista de reproducción y su diseño.

- Abrir un archivo local, sustituirlo y recuperarse de un formato que el
  navegador no pueda reproducir. No se suben archivos ni se persisten.
- Minimizar pausa. Restaurar conserva la posición sin reanudar automáticamente.
  Cerrar, quitar el archivo o salir de Invitado libera la pista.
- Comprobar un vídeo y un audio reales en la compilación servida, con teclado
  y móvil emulado. Mantener el marco y el foco compartidos del escritorio.

## Pasos y recuperación

Reutilizar la selección local y la limpieza de Nandwinamp, integrar una ventana
en el catálogo y comprobar ambas aplicaciones. Rama `feat/nandos-video-player`,
base `fdc0230`. Trabajo local, sin dependencias ni cambios de datos. Revertir
solo este cambio para retirar la aplicación.

## Evidencia local

- Chromium 158, compilación servida, escritorio 1280 × 757 y móvil
  emulado 390 × 700: WebM y WAV reales, apertura por menú, reproducción con
  teclado o toque, sustitución, recuperación tras un archivo dañado y cierre.
  Minimizar pausa y restaurar conserva la posición. Se comprobó el giro a
  844 × 390 con la pista conservada y el chat de nandBot sin tapar la ventana.
- La revisión independiente señaló el recorte al girar, el chat superpuesto
  y la pérdida de foco al abrir el archivo. Se ajusta el marco al área útil,
  se oculta temporalmente el chat en un área pequeña sin cerrar su sesión,
  y el foco llega a Reproducir cuando aparece el primer archivo.
- `pnpm build` y `pnpm test`: 307 pruebas superadas, incluidas las de
  Nandwinamp tras compartir la admisión y liberación de archivos locales.
  La única incidencia de consola fue la lectura del portfolio con el API
  local apagado. No se comprobó Safari en dispositivo real.

Pendiente: revisión visual del propietario. Los códecs dependen del navegador;
la aplicación no incluye los decodificadores de VLC.

## Publicación — 07/12/2026

El propietario autoriza publicar NandOS Media Player. Se recupera la última
versión verificada de la sesión anterior y se integra por PR sobre `main` sin
incorporar Pinball ni la revisión general del README. La entrega requiere
Verify monorepo y comprobar la reproducción desde el dominio público.
No requiere migraciones ni publica artículos de la wiki. Para retirar la
versión, revertir su commit mediante PR.

La revisión de publicación detectó que un chat maximizado a 650 × 475 podía
tapar por completo al reproductor. El chat se oculta también cuando el
reproductor activo ocupa toda el área útil, y reaparece al minimizarlo o cerrarlo.
