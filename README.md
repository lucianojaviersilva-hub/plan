# Planificación SILMAD

App de planificación de producción e instalaciones. Dos partes:

| Parte | Dónde corre | Archivo publicado | Fuente |
|---|---|---|---|
| Página | GitHub Pages (este repo, rama `main`) | `index.html` | `src/pagina/` |
| Servidor | Google Apps Script ("Planificación SILMAD - app"), datos en la planilla de Google | `dist/Codigo.gs` → se pega en `Código.gs` | `src/servidor/` |

**No editar `index.html` ni `dist/` a mano**: se generan con `python3 build.py`.

## Estructura

```
src/pagina/plantilla.html   HTML (diálogos, barra) con {{ESTILOS}} y {{SCRIPT}}
src/pagina/estilos.css      estilos
src/pagina/js/              el script, en partes que se concatenan en orden:
  00-base                   estado, fechas, permisos, filtros, chips del calendario
  10-pedidos-datos          vínculo tarea↔pedido, avance de módulos, selector en la tarea
  20-avisos                 "¿avisar del cambio?" y ventana de avisos al abrir
  25-pedidos-ficha          ficha del pedido (alta, edición, PDF, eliminar)
  30-pdf-lectura            lectura del PDF (Lista de Muebles y PROCESOS DEL PEDIDO) con pdf.js
  35-pedidos-vista          vista Pedidos
  40-modulos                módulos por tarea y vista Módulos (Excel/PDF)
  50-calendario             vistas Día, Producción 5 días, Instalaciones, Por persona
  60-editor-tarea           formulario de tarea (incluye armado masivo)
  70-configuracion          Configuración (clientes, sectores, calendario, usuarios)
  75-navegacion             flechas, vistas, filtros
  80-exportar, 82-vista-previa, 85-impresion-pdf   Exportar / imprimir
  90-datos-arranque         conexión con el servidor, clave, refresco
src/servidor/               00-base, 10-tareas, 20-pedidos (Drive), 30-avisos, 40-api
tests/                      pruebas con datos ficticios (tests/fixtures)
tools/                      plantilla del instalador (botones para copiar al portapapeles)
```

El script de la página va dentro de una sola función `(function(){ ... })();`: el archivo `00-base.js` la abre y `90-datos-arranque.js` la cierra, por eso las partes no se pueden ejecutar sueltas.

## Cambiar algo

1. Editar en `src/`.
2. `npm test` (arma y prueba: servidor, interfaz y un recorrido completo con Playwright).
3. Commit y push: GitHub Pages publica la página en ~1 minuto.
4. Si cambió `src/servidor/`: pegar `dist/Codigo.gs` en Apps Script, guardar e **Implementar → Gestionar implementaciones → Editar → Versión nueva**. Si el cambio agrega permisos de Google (por ejemplo Drive), hay que autorizar una vez ejecutando `autorizar` desde el editor.

Un cambio por funcionalidad, con su prueba.

## Datos

- Planilla de Google con las hojas Tareas, Pedidos, Avisos, Clientes, Sectores, Config, Feriados, Cierres y Usuarios.
- Los PDF de los pedidos se buscan en Drive en `CNC › <cliente> › <OC>` (la carpeta base se puede cambiar con la clave `carpeta_pedidos` en Config).
- Este repositorio es público: no subir datos reales (nombres, PDFs de clientes, claves). Las pruebas usan `tests/fixtures`.
