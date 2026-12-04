# 2026-12-03 — Simplificar el flujo operativo

Plan aprobado por el responsable. Base: `24587b8`. Una sola rama y un PR draft; sin despliegue ni cuentas reales.

## Contrato nuevo
- Cada pestaña representa una campaña. El nombre manual y la columna gestionada Campaña se retiran; las celdas existentes no se modifican. Identificador de ejecución solo técnico si se usa.
- Fila 1: Email Address, Resultado, Fecha y Detalle obligatorios; File Attachments opcional. Los marcadores del asunto y los cuerpos de Gmail determinan columnas adicionales. Diagnóstico de presentes/faltantes al pulsar Validar; sin polling ni lectura automática al cambiar selecciones.
- Validar recibe el formulario, verifica selección/remitente y guarda preferencias por usuario; no escribe hoja, Gmail ni caché. Cambiar selección invalida validación y confirmaciones del panel. El servidor vuelve a validar antes de enviar.
- Eliminar planificación y aplicación de migraciones, no renombrar ni crear columnas. Bloquear Mail Merge Status y Scheduled Date para evitar reactivar filas históricas; resolución manual, conservar los estados, no vaciarlos.
- Eclipse Console permanece; eliminar controles, estados, mensajes, pruebas y ayudas exclusivas del flujo retirado. Mensajes concretos.

## Seguridad
Conservar exclusiones, bloqueo de envíos parciales por filas inválidas, lock, token de un uso, revisión de todos los destinatarios, consentimiento de sobrescritura de Fecha/Detalle, huellas y relecturas, claim ENVIANDO antes de Gmail, estados de conciliación, privacidad y scopes. No aceptar una confirmación del esquema anterior después del cambio. No alterar datos reales.

## Verificación
Suite Node 22, sintaxis, diff y CI. Probar diagnóstico con columnas y marcadores presentes/faltantes, bloqueo de encabezados antiguos incluso con Resultado nuevo, preservar Campaña existente, invalidación por cambios y fallas, y flujo de prueba/envío simulado. Actualizar decisiones y documentación operativa sin reescribir historia. Reportar reducción de código y separar verificación offline de la aceptación en Google pendiente.

## Ajuste de cierre tras revisión en Sheets
- Alinear el botón Validar y su estado con el formulario. Indicador indeterminado durante la petición, sin porcentajes simulados ni polling.
- Vincular cada revisión al formulario que el usuario validó: el servidor rechaza si las preferencias guardadas cambiaron; el panel descarta respuestas tardías tras cambios de configuración. Se mantienen las verificaciones al ejecutar.
- CI: 351 pruebas aprobadas en `2c19fe5`; aceptación visual de esta revisión pendiente.
