# Mail Merge ZB

Herramienta open source de combinación de correspondencia para Google Sheets y Gmail. Envía mensajes personalizados desde una hoja mediante Google Apps Script, usando borradores de Gmail como plantillas y archivos de Google Drive como adjuntos.

El objetivo es ofrecer una alternativa pequeña, transparente y mantenible a los complementos comerciales de mail merge, sin convertirse en una plataforma de marketing.

## Funcionalidad

- Seleccionar una pestaña de Google Sheets y un borrador específico de Gmail.
- Personalizar asunto y cuerpo con marcadores `{{Encabezado}}`.
- Conservar el HTML, las imágenes inline y los adjuntos comunes del borrador.
- Adjuntar archivos de Drive por fila; exportar documentos, hojas y presentaciones de Google a PDF.
- Validar encabezados, marcadores, remitente, destinatarios y adjuntos antes de enviar.
- Enviar una prueba a la cuenta que ejecuta la operación.
- Revisar destinatarios y adjuntos, confirmar explícitamente el envío y ver el resultado por fila.

## Preparar la hoja

La fila 1 debe incluir estos encabezados exactos:

| Encabezado | Uso |
|---|---|
| `Correo electrónico` | Obligatorio. Una dirección por fila. |
| `Resultado` | Obligatorio. Estado gestionado; solo el valor vacío es elegible. |
| `Fecha` | Obligatorio. Fecha y hora de inicio del intento. |
| `Detalle` | Obligatorio. Resultado resumido o indicación de conciliación. |
| `Archivos adjuntos` | Opcional. Enlaces de Drive separados por comas. |

Las demás columnas pueden utilizarse como marcadores del borrador. La pestaña identifica la campaña; una columna llamada `Campaña`, si existe, es un dato libre y no la administra la herramienta.

Los encabezados históricos no son alias ni se migran automáticamente. En particular, `Scheduled Date` no se reconoce ni bloquea una fila: la elegibilidad depende de la visibilidad y de que `Resultado` esté vacío. Antes de reutilizar una hoja histórica, adaptá manualmente los encabezados y conciliá los estados anteriores.

### Estados de `Resultado`

| Valor | Significado |
|---|---|
| Vacío | Pendiente y sujeto a validación. |
| `SKIP` | Excluida manualmente. |
| `Email Sent` | Gmail aceptó el mensaje; no acredita entrega. |
| `ENVIANDO` | Resultado incierto; requiere conciliación manual. |
| `REVISAR` | Requiere revisión manual antes de cualquier reintento. |

La prueba también deja `Email Sent` en la fila seleccionada, aunque el mensaje se redirige a la cuenta del operador. Para enviar luego al destinatario real, revisá el resultado y borrá manualmente `Resultado`.

## Flujo de uso

1. Prepará la hoja y el borrador de Gmail.
2. Abrí `Mail Merge → Abrir Mail Merge`.
3. Seleccioná pestaña, borrador, remitente y `Responder a` opcional.
4. Ejecutá **Validar** y revisá todas las filas y los adjuntos.
5. Si corresponde, enviá una prueba a tu propia cuenta.
6. Revisá la confirmación completa y aceptá explícitamente el envío real.

Las filas ocultas por el usuario o por filtros normales se excluyen. Las vistas de filtro no restringen los destinatarios: antes de enviar, revisá la lista completa y reconocé esa limitación en el panel.

## Límites y seguridad

- Hasta 500 filas válidas por confirmación. No es un límite de filas escaneadas: el preflight recorre el rango usado y consulta la visibilidad de cada fila.
- En hojas grandes, dividí los datos en pestañas más pequeñas; los filtros no evitan el recorrido de visibilidad.
- Hasta 20 MB de adjuntos por mensaje.
- Corte de ejecución a los 4,5 minutos; las filas restantes quedan pendientes.
- No hay reintentos automáticos ante resultados ambiguos.
- No se modifican permisos de Drive.
- No hay servidores, bases de datos externas, tracking ni dependencias de terceros.

El manifest solicita scopes con alcance amplio. Antes de autorizar, tené en cuenta:

- `https://mail.google.com/` permite acceso amplio al buzón, no solo al borrador seleccionado; la herramienta lo utiliza para leer borradores y alias y enviar mensajes.
- `https://www.googleapis.com/auth/drive.readonly` permite leer todos los archivos de Drive accesibles para la cuenta, aunque la herramienta solo abre los archivos que el operador referencia como adjuntos.
- `https://www.googleapis.com/auth/spreadsheets.currentonly` limita el acceso de Sheets a la hoja vinculada.

Google clasifica `mail.google.com` y `drive.readonly` como scopes restringidos. Cada persona crea y autoriza su propia copia, por lo que no se utiliza un cliente OAuth central del mantenedor; **esto no garantiza que desaparezca la advertencia de aplicación no verificada**. La documentación de Apps Script indica que una cuenta Gmail que publica un proyecto puede activar el flujo no verificado para usuarios Gmail, incluso cuando el publicador también usa Gmail. Google aplica además un límite de usuarios a ese flujo.

Antes de autorizar, revisá el código y los scopes. Continuá únicamente si confiás en la copia que instalaste y aceptás esos permisos. Eliminar la advertencia para una distribución pública requiere verificar el cliente OAuth y cumplir los requisitos de Google; este repositorio no incluye un cliente OAuth verificado. Consultá la [clasificación oficial de scopes](https://support.google.com/cloud/answer/13464325) y la [guía de verificación para Apps Script](https://developers.google.com/apps-script/guides/client-verification).

Revisá los permisos antes de autorizar el script. La autorización debe corresponder a la cuenta que ejecuta y a los recursos que esa cuenta puede consultar.

## Instalación

La herramienta se instala como **script vinculado a una hoja de cada usuario**. Cada persona crea y autoriza su propia copia desde la cuenta de Google con la que usará Gmail y Drive; no se necesita un proyecto central compartido. No es un complemento de Google Workspace Marketplace.

### Opción A: editor de Apps Script

1. Abrí la hoja de prueba y elegí **Extensiones → Apps Script**.
2. Creá un archivo de script por cada archivo `.js` de `src/`.
3. Creá un archivo HTML llamado `Sidebar` con el contenido de `src/Sidebar.html`.
4. Activá la visualización del manifiesto `appsscript.json` en la configuración del proyecto y copiá el contenido de `src/appsscript.json`.
5. Guardá y recargá la hoja.

### Opción B: clasp

Requiere Node.js 20 o superior, instalar `@google/clasp` y autorizar la cuenta que administrará el proyecto.

Antes de usar `clasp`, habilitá el acceso a Apps Script API desde [la configuración del panel de Apps Script](https://script.google.com/home/usersettings). Esto permite que las aplicaciones de terceros que autorices administren tus proyectos y despliegues de Apps Script. Habilitalo solo si elegís esta opción; la instalación manual desde el editor no lo requiere. Consultá la [documentación de Google sobre el acceso a la API](https://developers.google.com/apps-script/api/how-tos/enable).

Para crear un script vinculado a una hoja existente, ejecutá desde la raíz del repositorio:

```bash
npm install -g @google/clasp
clasp login
mkdir .clasp-bootstrap
clasp create-script --title "Mail Merge ZB" --parentId "<ID_DE_LA_HOJA>" --rootDir .clasp-bootstrap
```

El comando descarga archivos iniciales del proyecto remoto en `.clasp-bootstrap` y crea `.clasp.json` en la raíz. **No uses `--rootDir src` en este paso:** `clasp create-script` descarga el manifiesto remoto y puede sobrescribir `src/appsscript.json`.

Después de crear el proyecto:

1. Abrí `.clasp.json` y cambiá `"rootDir"` a `"src"`.
2. Eliminá la carpeta temporal `.clasp-bootstrap`.
3. Ejecutá `clasp push` desde la raíz del repositorio para subir los archivos de `src/`.

Si ya tenés un proyecto de Apps Script que querés reutilizar, podés usar `clasp clone-script <SCRIPT_ID> --rootDir .clasp-bootstrap` y seguir los mismos pasos de configuración. Hacelo solo si querés que el contenido de este repositorio reemplace el del proyecto remoto.

La sintaxis y los requisitos vigentes están en la [documentación oficial de clasp](https://developers.google.com/apps-script/guides/clasp) y en el [repositorio oficial de clasp](https://github.com/google/clasp).

Aviso de compatibilidad: el cliente OAuth predeterminado de `clasp` se deshabilitará el **1 de marzo de 2027**. Desde esa fecha, la opción CLI requerirá un proyecto de Google Cloud y un cliente OAuth propios; seguí la guía oficial [Bring your own project/credentials](https://github.com/google/clasp#bring-your-own-projectcredentials). La instalación manual desde el editor de Apps Script no depende de ese cliente.

Los archivos `.clasp.json` y `.clasprc.json` son locales y están ignorados por Git. No los publiques ni compartas credenciales.

## Verificación local

No se requieren dependencias de npm para ejecutar las pruebas:

```bash
node --test
```

Se requiere Node.js 20 o superior. Las pruebas utilizan datos sintéticos y adaptadores simulados; no acceden a Google ni envían correos. La CI ejecuta la misma suite en las versiones de Node declaradas en el workflow.

La suite offline no sustituye la aceptación en Apps Script, Sheets, Gmail y Drive. Consultá [`docs/ACCEPTANCE_STATUS.md`](docs/ACCEPTANCE_STATUS.md) y [`docs/OPERATIONS.md`](docs/OPERATIONS.md) antes de utilizar el producto con datos reales.

## Documentación

- [Definición vigente del producto](docs/PRODUCT.md).
- [Operación e instalación](docs/OPERATIONS.md).
- [Decisiones técnicas](docs/DECISIONS.md).
- [Estado de aceptación y pruebas pendientes](docs/ACCEPTANCE_STATUS.md).
- [Contribuir](CONTRIBUTING.md) y [reportar vulnerabilidades](SECURITY.md).

## Privacidad y contribuciones

Los ejemplos y fixtures del repositorio utilizan exclusivamente direcciones bajo dominios `.test`. No agregues direcciones reales, nombres de personas o empresas, identificadores privados de Google, credenciales, exportaciones ni procesos internos de terceros.

Consultá [`CONTRIBUTING.md`](CONTRIBUTING.md) para proponer cambios y [`SECURITY.md`](SECURITY.md) para informar vulnerabilidades.

## Licencia

MIT. Consultá [`LICENSE`](LICENSE).