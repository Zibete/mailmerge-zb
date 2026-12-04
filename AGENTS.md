# Contrato de ingeniería — Mail Merge

Fuente principal de las reglas de ingeniería del proyecto, para cualquier agente o persona que lo modifique.

## Estado del proyecto

- **V2 simplificada (2026-12-03):** panel lateral único, columnas fijas `Email Address`, `Resultado`, `Fecha` y `Detalle`, marcadores del borrador, Validar como único paso de configuración y diagnóstico de solo lectura, confirmación por token. El plan `plans/2026-12-03_simplify-operator-workflow.md` prevalece sobre los aspectos reemplazados de V1, V2 y Eclipse Console.
- **Interfaz Eclipse Console (2026-11-14)**: `plans/2026-11-14_eclipse-console-ui.md` es el plan de diseño de la interfaz de la sidebar (D-49 a D-60), actualizado por las decisiones D-61 a D-63 (identidad pública y textos compactos) y reemplaza en lo visual la sección "Detalle del código > Sidebar" del plan V2. La regresión automatizada sigue en `LOCAL_VERIFIED`; el responsable reportó una primera prueba real en Sheets el 2026-11-15, y el responsable aprobó la interfaz visual y reportó envíos reales. Siguen pendientes los escenarios no documentados de AC-64 y de los ítems 22 a 26 de `docs/OPERATIONS.md`.
- **Pendiente en Google (`PENDING LIVE VALIDATION`)**: el responsable informó `clasp push` y envíos reales el 2026-11-15, pero no se documentaron resultados suficientes para cerrar todos los controles de `docs/OPERATIONS.md`. No declarar `LIVE_VERIFIED` integral sin esa evidencia. La simplificación del 2026-12-03 requiere una nueva aceptación en Google.
- No repetir los planes ejecutados. El trabajo posterior es mantenimiento, auditoría, correcciones y registro de los resultados del piloto. El código se distribuye bajo licencia MIT (`LICENSE`); la verificación en Google continúa pendiente.
- Para el resultado actual de los tests, ejecutar la suite; `docs/ACCEPTANCE_STATUS.md` registra la evidencia del cierre de la V2.

## Idioma

Trabajo, documentación y comunicación en **español**: análisis, planes, documentación nueva o editada, interfaz, mensajes de error, comentarios del código y descripciones de commits. Se conservan sin traducir los identificadores técnicos (código, APIs, archivos, scopes, comandos, tipos de Conventional Commits) y los **literales de compatibilidad**: encabezados `Email Address`, `File Attachments`, `Fecha`, `Resultado`, `Detalle` y los heredados `Mail Merge Status` y `Scheduled Date`, que bloquean el envío hasta su resolución manual; estados `SKIP`, `Email Sent`, `ENVIANDO`, `REVISAR`; prefijo de prueba `[PRUEBA]` (reemplazan a `SENDING`, `REVIEW` y `[TEST]` de los insumos iniciales). Cambiar un literal requiere una modificación de contrato aprobada. Los documentos de investigación iniciales pueden quedar en inglés y no se traducen salvo pedido expreso.

## Objetivo, alcance y fuentes

- Mantener un mail merge **pequeño** sobre Google Sheets, borradores de Gmail, Drive y Apps Script V8: configurar campaña, validar, enviar una prueba, confirmar envíos pendientes y ver los resultados en las columnas `Resultado` y `Detalle` de la pestaña de la campaña.
- Sin servidores, aplicación web, bases de datos externas, CRM, tracking, automatización de marketing, programación de campañas, respuestas automáticas, rediseños de interfaz fuera de la especificación, reintentos automáticos de envíos dudosos, dependencias ni capas de arquitectura sin necesidad verificada.
- Fuentes vigentes: `docs/PRODUCT.md` (producto), `plans/2026-12-03_simplify-operator-workflow.md` (simplificación vigente), `plans/2026-11-09_mail-merge-v2.md` (diseño salvo lo reemplazado), `plans/2026-11-14_eclipse-console-ui.md` (diseño vigente de la interfaz de la sidebar), `plans/2026-11-08_mail-merge-v1.md` (diseño V1, vigente salvo lo que la V2 reemplaza), `docs/DECISIONS.md` (decisiones), `docs/OPERATIONS.md` (operación), `docs/ACCEPTANCE_STATUS.md` (verificación).
- Insumos históricos, que no prevalecen sobre decisiones posteriores: `docs/REQUIREMENTS_DRAFT.md`, `docs/ACCEPTANCE.md` y `docs/ENGINEERING_PLAYBOOK.md`. `docs/REFERENCE_AUDIT.md` es investigación, no código para copiar. El prompt de arranque V1 se retiró por obsoleto; no volver a ejecutar instrucciones de bootstrap.

## Límite local y autorización (obligatorio)

- **Git local por defecto**: ramas y commits locales. Sin crear remotos, push, PR, publicaciones ni releases hasta recibir autorización explícita del responsable para esa acción y el repositorio de destino.
- **Sin cuentas ni recursos reales de Google** por defecto: nada de `clasp login`/`push`/`deploy`/`run`, OAuth, envíos de correo (ni de prueba), cambios en Drive u otras acciones externas sin una **autorización explícita nueva** que delimite cuenta, hoja, destinatarios y acciones permitidas.
- Lectura de documentación pública permitida. No subir archivos del proyecto, datos reales ni secretos a terceros, ni modificar recursos externos.
- No editar archivos fuera del proyecto.
- Tests solo con datos ficticios y adaptadores simulados. Sin credenciales, tokens, IDs privados de scripts ni datos de clientes en el repositorio o en los registros.

## Invariantes de seguridad del código

- No enviar sin selección de pestaña, validación, revisión por fila y confirmación explícita del operador.
- Un destinatario inválido, remitente no autorizado, marcador sin resolver o vacío, fila modificada o adjunto inaccesible o inválido **bloquea** ese envío. Nunca omitir en silencio un adjunto esperado.
- Respetar filas ocultas o filtradas, `SKIP` y cualquier `Resultado` no vacío: solo las filas con `Resultado` vacío entran al envío y a la prueba.
- La confirmación queda fuera del lock. Después de confirmar: tomar el lock, releer y revalidar cada fila, marcar `ENVIANDO` antes de llamar a Gmail y escribir `Email Sent` solo si Gmail aceptó el envío.
- `ENVIANDO` y `REVISAR` requieren conciliación manual; una interrupción o error nunca habilita un reenvío automático. `Email Sent` no garantiza entrega.
- Escapar valores en HTML, sanear cabeceras, validar enlaces, identidad y tamaño de adjuntos, neutralizar fórmulas en lo que el script escribe en la hoja y minimizar datos registrados y scopes OAuth. No modificar permisos de Drive.
- Mantener la lógica determinista separada de los adaptadores de Google; los tests corren sin red ni credenciales.

## Flujo de cambios (`spec-driven-dev`)

1. Antes de modificar: leer este contrato, `git status --short`, el código afectado y la documentación pertinente.
2. Clasificar el cambio. Las correcciones acotadas, los tests faltantes, los textos y la documentación van por `small-change`. Los cambios al flujo de envío, la elegibilidad, la máquina de estados, los adjuntos, los scopes o el manifest requieren un plan único en `plans/YYYY-MM-DD_<slug>.md` (`write-plan` / `implement-plan`), sin especificaciones paralelas. Seguir las instrucciones de la skill instalada; no inventar comandos.
3. Defectos: reproducir primero con un test que falle, aplicar el cambio mínimo y correr la suite. No modificar tests solo para que pasen.
4. Registrar en `docs/DECISIONS.md` las decisiones de alcance o de límite. Actualizar solo la documentación afectada (sobre todo `docs/OPERATIONS.md` y `docs/ACCEPTANCE_STATUS.md`).
5. Avanzar con autonomía dentro del alcance y del límite local. Escalar solo lo que cambie el comportamiento prometido, el contrato de seguridad o el acceso externo.

## Verificación

Node.js 20 o superior (portable si hace falta), sin dependencias ni `npm install`; los comandos están en `README.md` ("Verificación local").

- Tests offline: `node --test` (archivos `*.test.js`). Los títulos de los tests conservan los IDs `R-xx`, `AC-xx` y `D-xx` para la trazabilidad con el plan y `docs/ACCEPTANCE_STATUS.md`.
- Sintaxis: `node --check` sobre cada `.js` modificado.
- Higiene: `git diff --check`, `git status --short` y `git remote -v` (vacío).

Al cerrar un cambio, informar archivos y commits, resultados reales de los comandos, criterios cubiertos, riesgos y lo que queda separado en **comprobado localmente**, **pendiente en Google** y **no probado**.

## Commits

- Conventional Commits con descripción en español: `tipo(alcance): descripción`. Tipos: `feat`, `fix`, `test`, `refactor`, `docs`, `chore`. Un comportamiento o corrección por commit; cuerpo opcional con el porqué.
- Stage por nombre de archivo (nunca `git add -A` ni `git add .`); revisar `git diff --cached`; nunca `--no-verify`.
- Preservar el trabajo sin commitear: sin `reset`, `clean`, `checkout` destructivos ni operaciones forzadas.
