# Contribuir

Gracias por considerar una contribución a Mail Merge ZB. El proyecto prioriza cambios pequeños, verificables y compatibles con el alcance definido en docs/PRODUCT.md.

## Antes de proponer un cambio

- Leé AGENTS.md, docs/PRODUCT.md y la guía operativa.
- Explicá el problema genérico que resuelve el cambio y por qué corresponde al alcance del producto.
- Para defectos, agregá primero una prueba que reproduzca el comportamiento incorrecto.
- Mantené la lógica determinista separada de los adaptadores de Google.
- No agregues dependencias, servicios externos ni capas de arquitectura sin una necesidad demostrada.

## Privacidad obligatoria

- Usá exclusivamente datos sintéticos.
- Todas las direcciones de correo de ejemplos y pruebas deben usar dominios .test.
- No incluyas nombres, direcciones, dominios, identificadores, capturas, logs, credenciales ni archivos de empleadores, clientes u otras organizaciones.
- No incluyas IDs reales de hojas, scripts, carpetas o archivos de Google.
- No traslades reglas de negocio ni procedimientos particulares de una organización.

## Verificación

Requiere Node.js 20 o superior. Desde la raíz del repositorio:

~~~bash
node --test
~~~

Las pruebas deben ser offline, deterministas y no deben enviar correos ni acceder a cuentas reales de Google.

## Cambios sensibles

Cualquier cambio en scopes OAuth, permisos, destinatarios, confirmación, máquina de estados, persistencia, adjuntos o tratamiento de datos necesita una justificación y una revisión de seguridad explícitas.

## Pull requests

Incluí el problema, la solución, los archivos afectados, las pruebas ejecutadas y las limitaciones conocidas. No afirmes que una integración está verificada en Google si solo se ejecutaron pruebas offline.