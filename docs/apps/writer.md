# Writer: edición visual y documentos virtuales

## Del editor al formato guardado

[WriterWindow](../../apps/web/src/modules/applications/ui/WriterWindow.tsx)
abre el contenido como Markdown en TipTap y serializa de nuevo a Markdown
con `getMarkdown()` al editar. La barra de herramientas actúa sobre el editor
visual; el usuario no tiene que escribir sintaxis Markdown. La extensión
de imágenes muestra un marcador con texto alternativo en vez de cargar
la imagen remota en el editor.

El [borrador en memoria](../../apps/web/src/modules/applications/domain/writer.ts)
distingue el documento de origen, la carpeta y el texto actual. Comparar el
Markdown actual con el guardado detecta los cambios sin guardar, así que
volver al mismo contenido también elimina la marca de edición pendiente.

## Guardado e integración

El [estado del escritorio](../../apps/web/src/modules/shell/application/shell.store.ts)
guarda los nodos de archivo en `localStorage`. El documento contiene un
identificador, su carpeta, un nombre con extensión `.doc` y el Markdown.
`.doc` es una asociación del Explorador virtual; el contenido no usa el
formato binario de Microsoft Word.

El guardado comprueba que la carpeta admite escritura, que el nombre no
colisiona y que el documento respeta el límite de tamaño. Guardar sobre un
documento existente conserva su identificador; Guardar como crea otro.
El [shell](../../apps/web/src/modules/shell/ui/NandoOsShell.tsx) conecta
el Explorador con Writer y pide confirmación antes de cerrar o sustituir
un borrador con cambios.

## Qué comprueban las pruebas

- [Estado del escritorio](../../apps/web/src/modules/shell/application/shell.store.test.ts):
  guardar y actualizar un documento, detectar nombres duplicados y conservar
  el contenido al exportar e importar carpetas virtuales.
- [Recorridos del escritorio](../../apps/web/src/modules/shell/ui/NandoOsShell.test.tsx):
  guardar en una subcarpeta, reabrir el formato desde el Explorador y mostrar
  el aviso de cambios sin guardar al cerrar desde el Administrador de tareas.
