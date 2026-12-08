# Source-code audit — references for implementation

Observations distinguish **verified source behavior**, **provider-documented add-on behavior** and **recommended design**. The code is reference material, not vetted production code. Public URLs are provided for read-only research.

## 1. Google Workspace (primary reference)
Repo: https://github.com/googleworkspace/apps-script-samples
Relevant code: https://github.com/googleworkspace/apps-script-samples/blob/main/solutions/automations/mail-merge/Code.js
Official tutorial: https://developers.google.com/apps-script/samples/automations/mail-merge

**Verified in source:** Sheets custom menu; Gmail draft as template; `{{Column}}` substitution; HTML and plain body; inline images; shared attachments; `GmailApp.sendEmail`; status output to Sheet. The sample is Apache-2.0 licensed.

**Weaknesses to address:**
- `getGmailTemplateFromDrafts_(subject_line)` searches drafts by subject and uses the first match; subject collisions are ambiguous.
- It collects statuses in `out` and writes them after the send loop: a crash between Gmail and `setValues` risks repeat sends.
- It lacks strict preflight, attachment-per-row handling, explicit excluded/hidden row semantics, independent status claims, and concurrency control.
- A filter does not restrict which rows the sample emails; it iterates displayed values regardless of visibility.
- The JSON-stringify token replacement is compact but should be verified with escaped quotes, ampersands, control chars and HTML-special data.

**Decision:** adapt the *concept* of its Gmail draft/HTML/inline-image pipeline; implement independent row checks, state persistence and strict attachments.

## 2. chezca-v/mailmergevida (UI + attachments reference)
Repo: https://github.com/chezca-v/mailmergevida
Reviewed: `Code.gs`, `Sidebar.html`, `README.md`. README states MIT; the inspected three-file tree did not expose a standalone license file.

**Verified in source:** sidebar with compose/send/schedule/template/help; Google Sheet header detection; two placeholder syntaxes; Drive link lookup; row-specific attachments; test email; aliases; send log; quota display; schedules via triggers.

**Risks found by code inspection:**
1. `getFileFromDriveUrl` catches errors and returns `null`; send code silently omits missing attachments and may send incomplete messages.
2. `getAs(file.getMimeType())` is not a general correct conversion for Google-native files; differentiate blobs and export-to-PDF.
3. `sendTestEmail` does not attach the files selected for normal send; test is not representative.
4. No cross-call lock in `sendEmails`, so concurrent calls may duplicate sends.
5. Quota UI sets `limit: 500` even when Gmail quota differs; don't present a fabricated account limit.
6. Scheduled send uses the **active sheet** and loops over stored schedules; not a stable campaign identity; trigger cleanup is coarse.
7. `ensureStatusColumn` is sometimes called without the chosen `headerRow`; header/index mapping is brittle.
8. Sidebar inserts sheet/template/error values via `innerHTML` without consistent escaping (including editable row preview).
9. Recipient detection based on matching `mail` is overbroad; file-column detection samples only the first row.
10. Regex is assembled from unsanitized column names; metacharacters can change behavior.
11. README recommends making Drive files accessible to anyone with the link. Do **not** adopt this security shortcut.
12. No test suite was visible in the inspected tree.

**Decision:** borrow small UI/preview concepts only. Never use this send engine or scheduling unchanged.

## 3. bpbraun/mail_merge_google_sheet (defensive reference)
Repo: https://github.com/bpbraun/mail_merge_google_sheet
Reviewed: `Code.gs`, `Tests.gs`, `README.md`, `docs/HOW_TO_USE.md`, `appsscript.json`. MIT license.

**Verified in source:** generates Gmail **drafts, not sends**; rich text templates from a Sheets cell; existing Gmail signature; `LockService.getDocumentLock`; early timeout; per-row status and `SpreadsheetApp.flush`; header sanitization; HTML escaping and tests of deterministic helpers; explicit OAuth scopes.

**Useful patterns:** lock before processing; short time budget; safe string handling; tests isolated from Gmail; operator instructions and permissions explanation. Its test suite exercises actual Apps Script `RichTextValue` for formatting, but that portion is not directly runnable in Node without a stub or Google runtime.

**Do not copy blindly:** draft-only semantics don't fulfill automatic authorized send; the update-after-create window still exists; it only supports a name token and no row-specific attachments; the hard-coded throttle and scopes are not universal defaults.

## 4. labnol/code (small supporting example)
Repo: https://github.com/labnol/code (default branch `google` at inspection)
File: https://github.com/labnol/code/blob/google/google-apps-script/rich-text/code.js

**Verified in source:** turns Sheets `RichTextValue.getRuns()` into HTML with style and link tags, then sends a demonstration message. It is not an open-source copy of the paid add-on. The repo is MIT licensed.

**Risk:** generated HTML interpolates text/link values without complete escaping, so do not reuse directly with imported sheet data.

## 5. Paid add-on: documented compatibility, not source access
Provider: https://digitalinspiration.com/docs/mail-merge
- Attachments: https://digitalinspiration.com/docs/mail-merge/attachments
- Skip rows: https://digitalinspiration.com/docs/mail-merge/skip-rows-for-merge
- Gmail drafts: https://digitalinspiration.com/docs/mail-merge/gmail-draft

**Provider-documented:** `File Attachments` supports multiple Drive links separated by commas; common draft attachment plus a row-specific file; native Google Docs/Sheets/Slides may be exported as PDFs; `SKIP` and `Email Sent` are not re-sent; hidden/filtered rows are excluded. The provider's functionality does not authorize copying any proprietary code or assets.

## 6. Authoritative platform documentation
- Apps Script mail merge: https://developers.google.com/apps-script/samples/automations/mail-merge
- Quotas / execution time / attachment size: https://developers.google.com/apps-script/guides/services/quotas
- `LockService`: https://developers.google.com/apps-script/reference/lock
- `GmailApp`: https://developers.google.com/apps-script/reference/gmail/gmail-app
- `MailApp` remaining recipient quota: https://developers.google.com/apps-script/reference/mail/mail-app
- `DriveApp.File`: https://developers.google.com/apps-script/reference/drive/file
- `clasp` — local development, **separate from local-only deployment restriction**: https://developers.google.com/apps-script/guides/clasp

Quotas and supported API features may change; consult current official documentation before live validation. The local tests must use configurable thresholds rather than assume a specific organization's quota.

## 7. License and provenance rule
References are for technical understanding. Prefer fresh implementation. If the agent reuses third-party source, it must preserve license notices, record what was reused, confirm license compatibility, and avoid unlicensed redistribution of proprietary add-on code.


## 8. Auditoría de permisos OAuth — 2026-12-08

La revisión se realizó contra el manifest y los servicios usados por el código actual. No se modificó ningún permiso.

### Manifest actual

`src/appsscript.json` declara:

- `spreadsheets.currentonly`: acceso a la hoja vinculada.
- `script.container.ui`: menú y panel lateral.
- `mail.google.com/`: requerido por `GmailApp`; permite leer, redactar, enviar y borrar permanentemente mensajes de Gmail.
- `drive.readonly`: lectura y descarga de archivos de Drive.
- `script.send_mail`: necesario para consultar la cuota restante mediante `MailApp.getRemainingDailyQuota()`.
- `userinfo.email`: necesario para obtener la identidad mediante `Session.getEffectiveUser().getEmail()`.

### Gmail: reducción posible, no directa

El servicio integrado `GmailApp` requiere `mail.google.com/`. No es válido reemplazar ese scope en el manifest sin reemplazar también el servicio.

Para las operaciones que hoy realiza el producto, la alternativa de menor privilegio identificada mediante Gmail API es:

- `gmail.readonly`: permite listar y leer borradores, recuperar adjuntos y consultar los alias `sendAs`.
- `gmail.send`: permite enviar los mensajes generados.

Esta combinación elimina la capacidad de borrar mensajes y evita conceder permisos de modificación general del buzón. Sin embargo, `gmail.readonly` sigue siendo un scope restringido y permite leer el buzón completo; `gmail.send` es sensible.

`gmail.compose` no alcanza por sí solo para el flujo actual: el endpoint de recuperación de adjuntos de Gmail exige `gmail.readonly`, `gmail.modify` o `mail.google.com/`. La migración requiere sustituir `GmailApp` por Gmail API y validar el parseo MIME, cuerpos HTML y texto, imágenes inline, adjuntos, alias/remitente y resultados ambiguos de envío.

### Drive: alternativa de menor privilegio con selección explícita

`DriveApp.getFileById()` forma parte del flujo actual y el producto admite enlaces de Drive escritos directamente en las celdas. El scope `drive.readonly` permite leer y descargar todos los archivos accesibles para la cuenta.

La alternativa `drive.file` es no sensible y limita el acceso a archivos creados, abiertos o seleccionados explícitamente para la aplicación. Los endpoints de Drive API para obtener y exportar archivos admiten ese scope, pero no debe asumirse que pegar un enlace en una celda concede acceso al archivo.

Para mantener el contrato de adjuntos por fila, una opción es usar Drive API avanzada y Google Picker, con los IDs de la hoja preseleccionados para que el usuario autorice archivos concretos. Esta alternativa requiere:

- Reemplazar `DriveApp` por Drive API.
- Incorporar el paso de selección/autorización de archivos en la interfaz.
- Usar un proyecto estándar de Google Cloud, habilitar Drive API y configurar Picker.
- Probar archivos binarios, documentos nativos, exportación PDF, permisos revocados y archivos inaccesibles.

La selección de IDs preexistentes mediante Picker puede reducir fricción, pero no elimina la interacción ni los requisitos de configuración.

### Verificación OAuth y advertencia de aplicación no verificada

Los scopes actuales `mail.google.com` y `drive.readonly` están clasificados como restringidos. La alternativa Gmail propuesta conserva `gmail.readonly`, también restringido; por tanto, reducir el alcance no elimina por sí solo la necesidad de verificación para una aplicación pública.

Según la documentación vigente de Google:

- Una aplicación externa en estado `Testing` solo admite usuarios de prueba y tiene un límite de 100.
- Una aplicación externa publicada pero no verificada puede ser utilizada por usuarios de Google, pero muestra advertencias cuando solicita scopes sensibles o restringidos y tiene un límite de 100 usuarios.
- Una aplicación pública verificada deja de mostrar esa advertencia y no está sujeta a ese límite.
- Los proyectos de Apps Script cuyo propietario y usuarios pertenecen al mismo dominio o cliente de Google Workspace están exentos de verificación.
- Para solicitar verificación de Apps Script se necesita un proyecto estándar de Google Cloud, un dominio verificado, una página pública que describa la aplicación y su política de privacidad, la pantalla de consentimiento completa y la lista exacta de scopes.
- La evaluación de seguridad adicional para scopes restringidos aplica cuando los datos se almacenan o transmiten desde o a través de servidores de terceros. La ausencia de backend propio no debe presentarse como una exención automática sin revisar el flujo de datos y la clasificación aplicable.

El estado concreto del consentimiento y la advertencia debe comprobarse con cuentas de prueba Gmail y Google Workspace. Esta auditoría documental no constituye una prueba de autorización real.

### Decisión de esta revisión

Mantener el manifest y el flujo de producto sin cambios. No reducir scopes hasta completar pruebas de concepto separadas para Gmail API y Drive API/Picker, con pruebas offline y aceptación real en Apps Script. La reducción de permisos requiere una revisión de seguridad y una decisión explícita antes de integrarse.

### Fuentes oficiales

- [GmailApp](https://developers.google.com/apps-script/reference/gmail/gmail-app)
- [Gmail API: drafts.list](https://developers.google.com/workspace/gmail/api/reference/rest/v1/users/drafts/list)
- [Gmail API: drafts.get](https://developers.google.com/workspace/gmail/api/reference/rest/v1/users/drafts/get)
- [Gmail API: messages.attachments.get](https://developers.google.com/workspace/gmail/api/reference/rest/v1/users/messages/attachments/get)
- [Gmail API: messages.send](https://developers.google.com/workspace/gmail/api/reference/rest/v1/users/messages/send)
- [Gmail API: settings.sendAs.list](https://developers.google.com/workspace/gmail/api/reference/rest/v1/users/settings/sendAs/list)
- [Scopes de Gmail API](https://developers.google.com/workspace/gmail/api/auth/scopes)
- [Scopes de Drive API](https://developers.google.com/workspace/drive/api/guides/api-specific-auth)
- [Google Picker en Apps Script](https://developers.google.com/apps-script/guides/dialogs)
- [Preselección de archivos en Picker](https://workspaceupdates.googleblog.com/2024/11/new-file-picker-method-for-pre-selecting-google-drive-files.html)
- [Verificación OAuth de Apps Script](https://developers.google.com/apps-script/guides/client-verification)
- [Estados de publicación y verificación OAuth](https://developers.google.com/identity/protocols/oauth2/production-readiness/overview)
- [Verificación de scopes restringidos](https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification)
- [MailApp y cuota de envío](https://developers.google.com/apps-script/reference/mail/mail-app)
- [Session y userinfo.email](https://developers.google.com/apps-script/reference/base/session)
