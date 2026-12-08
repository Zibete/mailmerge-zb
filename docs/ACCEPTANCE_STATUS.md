# Verificación y aceptación

## Registro de revisión — 2026-12-08

### GitHub y CI

- PR #2 (`actions/checkout` 7.0.1) y PR #3 (`actions/setup-node` 7.2.0) integrados individualmente mediante Squash.
- Commit de `main`: `dca54600103ab41d8754681ad4ae51252b8f34c6`.
- Los checks requeridos Node.js 20 y Node.js 22 terminaron correctamente en ese commit.
- El ruleset `protect-main` figura como `active`; exige Pull Request y ambos checks.
- Esta evidencia corresponde a CI offline. No acredita integración real con Google.

### Permisos OAuth

- Se revisaron el manifest, los servicios usados y los scopes de los endpoints oficiales de Gmail y Drive.
- No se modificó `src/appsscript.json` ni la lista aprobada por los tests.
- La reducción de Gmail requiere migrar `GmailApp` a Gmail API; la de Drive requiere Drive API y Google Picker. El detalle y los riesgos están en `docs/REFERENCE_AUDIT.md` y `docs/PRODUCT.md`.
- La advertencia de aplicación no verificada no se comprobó mediante un nuevo consentimiento real en esta revisión.

### Aceptación en Google

- El responsable confirma que ejecutó las pruebas de instalación/actualización y funcionamiento mediante `clasp` tanto en una cuenta corporativa como en una cuenta personal. Resultado informado: **OK** en ambos entornos.
- Esta revisión no repitió esas pruebas ni inspeccionó sus logs o deployments; el resultado se registra como aceptación manual reportada por el responsable.
- La aceptación corresponde al código y a los scopes actuales. No valida las pruebas de concepto pendientes para Gmail API (`gmail.readonly` + `gmail.send`) ni Drive API/Google Picker (`drive.file`).
- La advertencia y el estado exacto de verificación del consentimiento OAuth no se comprobaron de forma independiente en esta revisión.
- Las pruebas adicionales de distribución a terceros deben seguir utilizando cuentas y datos sintéticos. Los envíos de aceptación deben dirigirse exclusivamente a la cuenta de prueba autorizada.

### Seguridad del repositorio

El responsable confirma que ya modificó la configuración de **Private vulnerability reporting** en GitHub. La integración disponible no permitió consultar el valor efectivo de la opción; por lo tanto, este registro acredita el cambio informado, no una verificación independiente de su estado final. La política `SECURITY.md` conserva el procedimiento alternativo de contacto privado.

## Verificación automatizada

Ejecutá la suite offline desde la raíz del repositorio:

```bash
node --test
```

No requiere instalar dependencias. La CI ejecuta el mismo comando en las versiones de Node.js declaradas en `.github/workflows/tests.yml`.

Las pruebas cubren lógica determinista, adaptadores simulados, el flujo de confirmación y envío, la seguridad por fila, la interfaz mediante un DOM falso y la vista previa local. Utilizan datos sintéticos bajo dominios `.test`.

Una suite offline aprobada demuestra el comportamiento de los módulos bajo esos escenarios simulados. No demuestra que las APIs de Google se comporten igual en una cuenta real.

## Verificación en Google

La integración real debe aceptarse por separado, en una hoja y una cuenta de prueba, con datos y archivos sintéticos. No se debe utilizar información de empleadores, clientes u otras organizaciones.

Antes de considerar una instalación apta para terceros, verificar y registrar:

- La creación del script vinculado y la carga del menú.
- Ejecutar la aceptación desde una cuenta Gmail personal de consumidor, con una hoja propia y datos sintéticos; verificar que la identidad ejecutora, los borradores, alias, adjuntos y envío de prueba corresponden a esa cuenta.
- Si se declara compatibilidad con Google Workspace, repetir la aceptación en un dominio de prueba y registrar las restricciones que pueda aplicar su administrador.
- La apertura y el funcionamiento del panel en el iframe de Apps Script.
- La pantalla de consentimiento y los scopes solicitados.
- Registrar si la cuenta Gmail personal muestra la advertencia de aplicación no verificada; comprobar el flujo de autorización y no prometer que desaparece por instalar una copia propia.
- La lectura de borradores, alias y remitente.
- La validación de encabezados, marcadores y destinatarios.
- La lectura de adjuntos, la exportación a PDF y el control de tamaños.
- El envío de prueba exclusivamente a una cuenta de prueba autorizada.
- La confirmación explícita y la revalidación antes del envío real.
- El comportamiento con filas ocultas, filtros normales y vistas de filtro.
- La concurrencia, los errores de Gmail, las interrupciones y la conciliación de `ENVIANDO` y `REVISAR`.
- La accesibilidad por teclado y lector de pantalla, el foco y el ancho mínimo del panel.

No registrar direcciones, nombres, IDs de hojas o scripts, URLs privadas, contenido de mensajes ni capturas de cuentas reales en este repositorio.

## Interpretación de resultados

- **Verificado offline:** pruebas ejecutadas con Node.js y adaptadores simulados.
- **Verificado en Google:** comprobación real documentada en un entorno de prueba autorizado.
- **Pendiente:** escenario que todavía no cuenta con evidencia suficiente.

No declarar aceptación integral en Google a partir de la CI o de una vista previa local.