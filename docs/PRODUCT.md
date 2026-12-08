# Definición del producto

> Este documento es la definición funcional vigente del producto. Las decisiones técnicas se registran en `docs/DECISIONS.md` y la evidencia de aceptación en `docs/ACCEPTANCE_STATUS.md`.

## Propósito

Mail Merge ZB es una herramienta independiente de combinación de correspondencia para Google Sheets, Gmail y Google Drive. Permite preparar y enviar mensajes personalizados desde una pestaña de Sheets, utilizando un borrador de Gmail como plantilla y archivos de Drive como adjuntos.

Se distribuye como un proyecto de Google Apps Script vinculado a la hoja de cada usuario. Cada persona instala y autoriza su propia copia desde su cuenta Google; no depende de un backend ni de una cuenta central del mantenedor. La compatibilidad con cuentas Gmail personales y con Google Workspace debe verificarse por separado. Su alcance es deliberadamente pequeño: resolver el flujo de mail merge con controles claros, trazabilidad por fila y comportamiento seguro ante errores.

## Flujo principal

1. El operador selecciona una pestaña, un borrador de Gmail, un remitente autorizado y un `Responder a` opcional.
2. La herramienta valida la estructura, los marcadores, los destinatarios y los adjuntos.
3. El operador revisa la lista de filas elegibles, excluidas e inválidas.
4. Puede enviar una prueba a la cuenta que ejecuta la operación.
5. Para el envío real, revisa todos los destinatarios, reconoce las limitaciones de los filtros y confirma explícitamente.
6. El resultado se registra por fila en la misma pestaña.

## Contrato de la hoja

La fila 1 debe contener:

- `Correo electrónico`: una dirección por fila.
- `Resultado`: estado gestionado y criterio de elegibilidad.
- `Fecha`: fecha y hora del intento.
- `Detalle`: resumen del resultado.
- `Archivos adjuntos`: opcional; enlaces de Drive separados por comas.

Las demás columnas son datos disponibles para los marcadores `{{Encabezado}}`. El nombre de la pestaña identifica la campaña. Una columna libre llamada `Campaña` no es administrada por el producto.

Solo se reconocen los encabezados actuales. No hay alias ni migración automática de hojas anteriores. La elegibilidad depende de que la fila esté visible y `Resultado` esté vacío; los demás encabezados no sustituyen ese criterio.

## Plantillas y adjuntos

- El asunto, el texto plano y el HTML del borrador pueden contener marcadores.
- Los marcadores deben corresponder a encabezados existentes y sus valores deben estar completos.
- Los valores se escapan al insertarse en el HTML y el asunto se sanea contra saltos de línea.
- Se conservan adjuntos comunes e imágenes inline del borrador.
- Los enlaces por fila deben tener formatos admitidos de Drive y la cuenta ejecutora debe poder leer los archivos.
- Documentos, hojas y presentaciones de Google se exportan a PDF.
- Un adjunto solicitado que no pueda leerse, convertirse o incluirse bloquea la fila.

## Seguridad del envío

- La validación previa no envía ni escribe en la hoja.
- La confirmación utiliza un token de un solo uso, asociado a la cuenta y con vencimiento.
- La ejecución toma un lock, consume la confirmación y vuelve a validar configuración, plantilla, filas y adjuntos.
- Antes de llamar a Gmail, registra `ENVIANDO`; solo registra `Email Sent` cuando Gmail acepta el mensaje.
- Una excepción de Gmail o una inconsistencia posterior requiere conciliación manual.
- No hay reintentos automáticos de resultados ambiguos.
- Los textos escritos en Sheets se neutralizan para evitar fórmulas no deseadas.
- El progreso en caché no almacena destinatarios y redacta direcciones en los detalles.

## Límites deliberados

El producto no ofrece programación de campañas, triggers de envío, tracking de aperturas o clics, respuestas automáticas, CRM, backend, base de datos externa ni permisos públicos de Drive. No pretende reemplazar un sistema de marketing.

## Privacidad y permisos

El repositorio, los ejemplos y las pruebas deben permanecer genéricos. Solo se admiten datos sintéticos; las direcciones de ejemplo deben usar dominios `.test`. No se incorporan datos personales reales, identificadores privados de Google, credenciales, dominios corporativos ni reglas de negocio particulares.

El manifest solicita estos scopes:

| Scope | Uso |
|---|---|
| spreadsheets.currentonly | Leer y actualizar la hoja vinculada. |
| script.container.ui | Agregar el menú y abrir el panel lateral. |
| mail.google.com | Leer borradores y alias, y enviar mensajes con GmailApp. Es un scope restringido que concede acceso amplio al buzón, no solo a los borradores seleccionados. |
| drive.readonly | Leer y exportar adjuntos referenciados por el operador. El scope es restringido y permite leer todos los archivos de Drive accesibles para la cuenta. |
| script.send_mail | Consultar la cuota de envío mediante MailApp. |
| userinfo.email | Identificar la cuenta ejecutora y vincular la confirmación a esa cuenta. |

Gmail y Drive implican permisos amplios y restringidos. El proyecto no afirma haber reducido esos scopes al mínimo posible: su sustitución requiere evaluar APIs alternativas y validar el comportamiento real. Cada usuario debe revisar y autorizar los scopes antes de instalar el script. No se modifican permisos de archivos de Drive.

La instalación por cuenta propia no garantiza que Google omita la advertencia de aplicación no verificada. La documentación de Apps Script contempla ese flujo cuando el publicador usa una cuenta Gmail y el usuario también es Gmail; el flujo no verificado está sujeto a un límite de usuarios. El proyecto no incluye un cliente OAuth central verificado. Para eliminar la advertencia en una distribución pública, el cliente debe pasar la verificación de Google y cumplir sus requisitos de dominio, proyecto de Google Cloud, página de inicio y política de privacidad.

## Fuera de alcance

- Servicios web, servidores o bases de datos externas.
- Campañas programadas o envíos automáticos.
- Seguimiento de aperturas, clics o rebotes.
- CRM, segmentación o automatización comercial.
- Generación de documentos personalizados fuera del flujo de adjuntos.
- Reintentos automáticos de envíos dudosos.