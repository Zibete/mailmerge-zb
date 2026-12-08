# Decisiones técnicas vigentes

Este documento resume el contrato de diseño actual. Los identificadores D-xx se conservan en comentarios y documentación operativa para facilitar la trazabilidad. Si una implementación cambia, actualizar el contrato y sus pruebas en el mismo cambio.

## Producto y datos

| ID | Decisión |
|---|---|
| D-02 | Los encabezados se encuentran en la primera fila de la pestaña. |
| D-06 | El envío de prueba siempre se dirige a la cuenta que ejecuta; el operador no puede elegir otro destinatario. |
| D-08 | La configuración se guarda en propiedades del usuario y no se comparte entre operadores. |
| D-09 | Los adjuntos por fila aceptan únicamente los formatos de enlace de Drive documentados en OPERATIONS.md. No se aceptan IDs sueltos ni hosts alternativos. |
| D-11 | Los límites operativos se centralizan en src/Config.js y no se duplican en la lógica. |
| D-13 | Email Sent significa que Gmail aceptó el mensaje; no acredita entrega, lectura ni ausencia de rebote. |
| D-15 | Antes de enviar se vuelven a validar la plantilla, los encabezados, el remitente y las filas confirmadas. Cualquier cambio relevante cancela la operación. |
| D-20 | Fecha se escribe como valor de fecha; su representación visible depende del formato y la zona horaria de la hoja. |
| D-19 | Una fila pendiente inválida bloquea la preparación del envío real completo. El operador debe corregirla o marcarla SKIP. |
| D-21 | El cuerpo renderizado se valida contra el límite centralizado antes de enviar. |
| D-23 | Los adjuntos comunes y por fila se validan antes de preparar la confirmación. Un adjunto esperado nunca se omite silenciosamente. |
| D-25 | La interfaz se concentra en un único menú de Sheets y un panel lateral. |
| D-32 | La pestaña heredada Registro Mail Merge, si existe, no se escribe, borra ni ofrece como pestaña de campaña. |

## Seguridad y consistencia

| ID | Decisión |
|---|---|
| D-24 | El manifest solicita permisos amplios para Gmail y lectura de Drive. Deben explicarse y autorizarse explícitamente; no se presume que sean mínimos. Reducirlos requiere evaluar APIs alternativas y validar el runtime real. |
| D-26 | La confirmación usa un token aleatorio de un solo uso con vencimiento. |
| D-27 | El snapshot guarda huellas de plantilla y filas, no valores de destinatarios, marcadores, enlaces ni contenido de la plantilla. |
| D-28 | El token se verifica y consume bajo el lock antes de escribir o enviar. Una confirmación inválida o no consumible no envía nada. |
| D-29 | El progreso se almacena en caché de usuario, sin destinatarios y con direcciones redactadas. |
| D-30 | El presupuesto de ejecución se mide desde el inicio de la llamada que envía. |
| D-35 | Las columnas gestionadas no pueden utilizarse como marcadores de plantilla. |
| D-40 | La prueba admite una sola fila elegible y válida, usa el mismo motor de envío y deja un resultado visible que debe revisarse antes de enviar al destinatario real. |
| D-37 | El estado ENVIANDO se escribe antes de llamar a Gmail. Email Sent se escribe solo después de la aceptación de Gmail. |
| D-38 | Los textos escritos en Sheets se neutralizan contra fórmulas y Detalle se mantiene en una sola línea con longitud acotada. |
| D-41 | Una confirmación admite hasta 500 filas válidas y respeta el límite de tamaño de CacheService. |
| D-42 | La validación y la confirmación muestran la lista completa de destinatarios elegibles dentro del límite admitido. |
| D-43 | La configuración usada al ejecutar debe coincidir con la que se confirmó: pestaña, borrador, remitente y Responder a. |
| D-44 | Las funciones servidor-cliente intercambian JSON plano y saneado. La interfaz inserta datos mediante textContent, no HTML dinámico. |
| D-45 | No hay reintentos automáticos de operaciones ambiguas. La recuperación requiere conciliación manual. |
| D-46 | El progreso en caché no contiene destinatarios; los detalles redactan direcciones antes de recortarse. |
| D-47 | Si el envío reemplazará valores existentes de Fecha o Detalle, el operador debe consentirlo explícitamente. |
| D-48 | La ejecución compara los metadatos de Fecha y Detalle con el snapshot; si cambiaron después de confirmar, no los sobrescribe. |
| D-72 | No reducir scopes mediante cambios aislados del manifest. GmailApp requiere `mail.google.com`; mantener borradores, adjuntos y alias mediante Gmail API requiere `gmail.readonly` más `gmail.send`. Sustituir `drive.readonly` por `drive.file` requiere Drive API, Google Picker y autorización explícita por archivo. Conservar el manifest actual hasta completar pruebas de concepto y aceptación real en Google. |

## Interfaz

| ID | Decisión |
|---|---|
| D-49 | La interfaz se presenta como Mail Merge ZB — Envío desde Google Sheets. |
| D-51 | El panel utiliza tema oscuro y controles con contraste y foco visibles. |
| D-52 | El menú de Sheets, el título del panel y el archivo Sidebar conservan sus identificadores; la marca visible del panel es Mail Merge ZB. |
| D-54 | Los iconos son SVG estáticos y decorativos, sin dependencias externas. |
| D-57 | El panel organiza Configuración, Validación, Prueba y Envío en un acordeón accesible. |
| D-58 | La ayuda contextual se muestra según el estado real, sin duplicar métricas. |
| D-59 | La vista previa local utiliza un servidor falso y datos sintéticos; no sustituye la validación en HtmlService. |
| D-60 | Los mensajes dinámicos mantienen regiones accesibles y anuncios de estado. |
| D-61 | El subtítulo visible es Envío desde Google Sheets; el acordeón permite cerrar el paso abierto. |
| D-62 | Los conteos de validación se presentan en tarjetas y no se repiten en textos redundantes. |
| D-63 | La confirmación muestra todos los destinatarios y adjuntos incluidos en la operación. |
| D-66 | Los contadores se agrupan para mantener legibilidad en el ancho del panel. |
| D-67 | La vista previa rechaza confirmaciones simuladas cuando el servidor real las rechazaría. |
| D-68 | Solo se reconocen los encabezados actuales: Correo electrónico, Resultado, Fecha y Detalle obligatorios; Archivos adjuntos opcional. No hay alias ni migración automática. |
| D-69 | El preflight lee primero los encabezados y detiene la evaluación antes de consultar servicios que no aportan si falta un requisito estructural. |
| D-70 | Los estados se muestran en español sin modificar los literales persistidos. |

## Publicación y privacidad

| ID | Decisión |
|---|---|
| D-64 | El código se distribuye bajo licencia MIT, conservando LICENSE y atribuciones de terceros. |
| D-71 | El repositorio, la documentación, los fixtures y las capturas usan datos sintéticos. Las direcciones de correo utilizan dominios .test. No se publican datos personales reales, identificadores privados de Google, credenciales, dominios corporativos ni procesos particulares de terceros. |