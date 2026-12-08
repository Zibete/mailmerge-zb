# Prácticas de ingeniería

Estas prácticas mantienen el producto pequeño, verificable y seguro. Complementan AGENTS.md; no reemplazan el contrato del producto ni las decisiones vigentes.

## Ciclo de cambios

1. **Inspeccionar antes de modificar.** Consultar el HEAD, el estado de Git, los contratos vigentes y las dependencias del cambio.
2. **Definir el comportamiento.** Precisar entradas, salidas, errores, efectos secundarios, invariantes y criterios de aceptación.
3. **Reproducir defectos.** Incorporar una prueba que demuestre el problema antes de aplicar la corrección.
4. **Cambiar lo mínimo necesario.** Preferir incrementos verticales pequeños y evitar refactorizaciones que no resuelvan un problema demostrado.
5. **Verificar.** Ejecutar pruebas deterministas, controles estáticos y revisión del diff completo.
6. **Documentar.** Actualizar solo los documentos afectados y separar lo comprobado localmente de lo que requiere validación en Google.

## Seguridad y privacidad

- Usar datos sintéticos y dominios de correo .test.
- No incluir información personal real, datos corporativos, identificadores privados, credenciales ni archivos de terceros.
- Revisar scopes, permisos y efectos externos en cada cambio sensible.
- No ampliar permisos de Drive ni introducir servicios externos para resolver problemas de conveniencia.
- No reintentar automáticamente operaciones cuyo resultado sea ambiguo.
- Registrar solo los datos mínimos necesarios para explicar el resultado.

## Diseño y mantenibilidad

- Mantener la lógica de negocio separada de los adaptadores de Google.
- Preferir APIs nativas y dependencias cero mientras cubran el requisito.
- Evitar duplicación, estado redundante, abstracciones prematuras y código sin referencias.
- Tratar los límites de Apps Script, cuotas y operaciones por fila como restricciones de diseño.
- Mantener los errores accionables y los resultados recuperables sin exponer datos sensibles.

## Evidencia

Un resultado se declara verificado solo cuando existe evidencia reproducible. Las pruebas con mocks no acreditan el comportamiento real de Apps Script, Sheets, Gmail o Drive. Toda limitación conocida debe quedar documentada sin presentarla como una garantía.