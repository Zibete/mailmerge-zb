# Contrato de ingeniería — Mail Merge ZB

Este archivo establece las reglas técnicas y de seguridad para cualquier persona o agente que modifique el repositorio. Es la fuente operativa principal.

## Producto y fuentes vigentes

Mail Merge ZB es un script de Google Apps Script vinculado a una hoja de Google Sheets. Utiliza borradores de Gmail como plantillas y archivos de Google Drive como adjuntos.

- Producto y límites: docs/PRODUCT.md.
- Operación, encabezados y flujo de uso: docs/OPERATIONS.md.
- Decisiones técnicas vigentes: docs/DECISIONS.md.
- Alcance y límites de verificación: docs/ACCEPTANCE_STATUS.md.
- Prácticas generales de ingeniería: docs/ENGINEERING_PLAYBOOK.md.
- Investigación de referencias externas: docs/REFERENCE_AUDIT.md.

Si hay contradicciones, el código del HEAD actual, este contrato y la documentación vigente prevalecen sobre cualquier material histórico o comentario antiguo.

## Idioma y convenciones

Trabajo, documentación nueva o editada, interfaz, errores y commits en español. Se conservan los identificadores técnicos, APIs, scopes, comandos, tipos de Conventional Commits y literales persistidos:

- Encabezados: Correo electrónico, Archivos adjuntos, Fecha, Resultado y Detalle.
- Estados: SKIP, Email Sent, ENVIANDO y REVISAR.
- Prefijo de asunto de prueba: [PRUEBA].

Los encabezados históricos no son alias ni se migran automáticamente. La interfaz puede traducir los estados para mostrarlos, pero no debe alterar los valores persistidos.

## Alcance

Mantener un mail merge pequeño sobre Sheets, Gmail, Drive y Apps Script V8. No incorporar CRM, tracking, marketing automation, campañas programadas, respuestas automáticas, backend, bases de datos externas, servicios web ni dependencias sin una necesidad genérica demostrada y una decisión explícita.

## Privacidad obligatoria

El producto es independiente y el repositorio es público. Utilizar exclusivamente datos sintéticos.

- Todas las direcciones de ejemplo deben usar dominios .test.
- No incorporar datos personales reales, nombres de personas o empresas, dominios corporativos, IDs de hojas, scripts, carpetas o archivos de Google, URLs privadas, credenciales, tokens, cookies, exportaciones, logs ni capturas de sistemas reales.
- No incorporar reglas de negocio, circuitos de aprobación, plantillas, estados ni procedimientos particulares de empleadores, clientes u organizaciones.
- No considerar que un dato compartido para analizar un problema queda autorizado para incorporarse al repositorio.
- Revisar el árbol completo y el historial pertinente antes de publicar. La prueba tests/publication-safety.test.js complementa, pero no reemplaza, la revisión humana.

Si un requerimiento no puede separarse de un contexto corporativo privado, excluirlo.

## Seguridad del envío

- No enviar sin selección de pestaña, validación, revisión por fila y confirmación explícita del operador.
- Un destinatario inválido, remitente no autorizado, marcador sin resolver o vacío, fila modificada o adjunto inaccesible o inválido bloquea ese envío. Nunca omitir en silencio un adjunto esperado.
- Solo las filas visibles con Resultado vacío son elegibles. Respetar SKIP y cualquier otro Resultado no vacío.
- Las filas ocultas por el usuario o por filtros normales se excluyen. Las vistas de filtro no restringen destinatarios; la interfaz debe advertirlo y exigir reconocimiento.
- La confirmación utiliza un token de un solo uso, asociado a la cuenta y con vencimiento.
- Después de confirmar: tomar el lock, consumir el token, releer y revalidar cada fila, marcar ENVIANDO antes de llamar a Gmail y escribir Email Sent solo si Gmail aceptó el mensaje.
- ENVIANDO y REVISAR requieren conciliación manual. Nunca reintentar automáticamente resultados ambiguos. Email Sent no garantiza entrega.
- Escapar valores HTML, sanear cabeceras, validar enlaces y adjuntos, neutralizar fórmulas en las escrituras y minimizar datos registrados.
- No modificar permisos de Drive.
- Justificar cada scope OAuth y revisar los permisos amplios de Gmail y Drive antes de proponer cambios.

## UX y accesibilidad

- Mostrar solo información útil para el estado actual; nunca presentar datos no evaluados como cero.
- Ante bloqueos, explicar qué corregir, dónde y cómo continuar.
- Mantener requisitos esenciales visibles y ayuda contextual accesible con teclado y clic.
- Usar foco visible, etiquetas claras y estados que no dependan solo del color.
- Mantener el panel usable a 300 px, con listas secundarias contraídas inicialmente y acordeón accesible.
- Los estados se presentan en español sin alterar sus literales persistidos.

## Flujo de cambios

1. Consultar HEAD, rama y estado de Git. Leer este contrato y los archivos afectados antes de modificar.
2. Definir el comportamiento esperado, invariantes, efectos secundarios y criterios de aceptación.
3. Para defectos, reproducir primero con una prueba que falle.
4. Aplicar el cambio mínimo necesario. No debilitar garantías existentes ni modificar tests solo para obtener una suite verde.
5. Los cambios en scopes, permisos, envío, elegibilidad, estados, persistencia o adjuntos requieren una revisión de seguridad explícita y evidencia suficiente.
6. Actualizar únicamente la documentación afectada y registrar decisiones de alcance en docs/DECISIONS.md.
7. Revisar el diff completo, los archivos modificados, los riesgos de regresión y los resultados reales de CI.

## Verificación

- Node.js 20 o superior.
- Suite offline: node --test.
- Sintaxis: node --check sobre cada archivo JavaScript modificado.
- Higiene: git diff --check y git status --short.
- CI: verificar los checks del commit exacto en revisión.

Las pruebas offline utilizan mocks y datos sintéticos; no acreditan el comportamiento real de Apps Script, Sheets, Gmail o Drive. Informar por separado lo verificado localmente, lo verificado en Google y lo pendiente o no probado.

## Git y autorización

- Trabajar en ramas de cambio y utilizar pull requests para integrar en main.
- No hacer push, publicar, crear releases, mergear ni reescribir historial sin autorización explícita para la acción y el repositorio de destino.
- No utilizar force push salvo una autorización específica y un procedimiento de recuperación aprobado.
- No ejecutar clasp login, push, deploy o run, OAuth, envíos de correo ni cambios en Drive sin autorización explícita nueva que delimite cuenta, hoja, destinatarios y acciones permitidas.
- No editar archivos fuera del repositorio ni subir datos privados a servicios externos.

## Commits

Usar Conventional Commits con descripción en español: tipo(alcance): descripción. Tipos habituales: feat, fix, test, refactor, docs y chore.

Un comportamiento o corrección por commit. Revisar el diff antes de commitear. No usar git add -A, git add ., --no-verify ni comandos destructivos para resolver conflictos.