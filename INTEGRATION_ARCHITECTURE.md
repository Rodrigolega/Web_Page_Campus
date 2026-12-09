# Arquitectura inicial de integración

## Actualización: identidad y perfil

El modo real ya conecta el formulario de acceso, estado de sesión en memoria, cierre y perfil visual con los servicios preparados. `src/services/profileRepository.js` consulta `perfilAcademico` y `carreras` usando exclusivamente el ID de la sesión, verifica la respuesta y descarta una consulta si cambia la sesión. `src/components/RealProfile.jsx` presenta identidad, carrera y semestre, con carga, ausencia y errores. `App.jsx`, `Login.jsx` y `AuthenticatedArea.jsx` mantienen separados los modos; las secciones aún no conectadas se identifican como demostrativas. El registro real todavía no está conectado. La sesión expira al consultar su estado mediante un temporizador; la firma se verifica en servidor. Al recargar se pierde la sesión. Un logout sin respuesta limpia el estado local pero no confirma revocación en servidor.

Pruebas adicionales: `node --test src/services/integration.test.js src/services/profileIntegration.test.js`. Son simulaciones, incluido el rechazo de un perfil ajeno; falta probar contra gateway y recorrer visualmente la UI.

Esta base mantiene separado el login demo; la actualización anterior describe las conexiones realizadas. Los módulos académicos distintos del perfil permanecen sin conectar.

## Archivos y responsabilidades

| Archivo | Responsabilidad |
| --- | --- |
| `src/services/transport.js` | Transporte GraphQL inyectable; `data` en éxito y errores de red, HTTP, respuesta inválida o GraphQL, incluidos datos parciales con errores. Adjunta token cuando corresponde y avisa ante 401/`UNAUTHENTICATED`. |
| `src/services/errors.js` | Error de integración con código, estado y detalles, y detección de errores de autenticación. |
| `src/services/authRepository.js` | Repositorio de las operaciones reales existentes `login`, `logout` y `misPermisos`. |
| `src/services/session.js` | Sesión real en memoria, login/logout, expiración local, invalidación y control de respuestas antiguas. |
| `src/services/permissions.js` | Normalización de los seis roles conocidos y permisos `ACADEMICO`/`DEPORTES`, sin inferirlos del rol. |
| `src/services/adapters.js` | Adaptación inicial y validación del usuario de Seguridad para la UI. |
| `src/services/integration.js` | Selección explícita demo/real y composición de transporte, repositorio y sesión. |
| `src/services/api.js` | Interfaz anterior `queryGraphQL`, delegada al transporte central; conserva la forma `{ data }` para el componente legado. |
| `src/services/integration.test.js` | Pruebas unitarias con `node:test`, fetch simulado y reloj inyectado. |
| `PROJECT_CONTEXT.md` | Estado de esta etapa. |

## Configuración y uso futuro

`VITE_DATA_MODE` acepta `demo` o `real` y, si falta, la fábrica usa `demo`. En modo real `VITE_API_URL` debe contener la dirección pública del gateway; la fábrica falla si falta. No guardar secretos en variables `VITE_`: son visibles en el navegador. No se modificaron los archivos de configuración.

`App.jsx` instancia `integrationFromEnvironment()` y entrega la sesión y repositorio de perfil a sus consumidores. En modo demo la fábrica devuelve `session` y `execute` nulos y el proveedor demo existente sigue siendo la fuente; en modo real crea los repositorios y no hace fallback silencioso. Las otras secciones siguen demostrativas y se señalan expresamente. No hay proveedor React adicional.

La sesión solo se conserva en memoria y se pierde al recargar. El login usa `login`, adapta el usuario y consulta `misPermisos` únicamente si es coordinador. Si esa consulta falla, no establece una sesión parcial. La expiración se lee del campo `exp` del JWT para descartar tokens caducados; **esto no verifica la firma**: el gateway sigue siendo la autoridad. Un 401 o `UNAUTHENTICATED` en una petición autenticada invalida únicamente la sesión que utilizó ese token; el cierre limpia primero el estado local y después intenta `logout`. Un fallo de red durante logout no garantiza revocación en servidor. No hay refresh token. El cliente legado mantiene su lectura anterior de `localStorage` y no comparte la sesión nueva en memoria; debe retirarse o adaptarse cuando se conecte la UI.

Las operaciones concurrentes que responden con credenciales antiguas no invalidan una sesión posterior. El transporte rechaza errores GraphQL aunque exista `data` parcial; los detalles son técnicos y la UI debe traducirlos a mensajes apropiados. La expiración se comprueba al consultar la sesión o el token; `App.jsx` consulta periódicamente y escucha su invalidación.

## Pruebas y siguientes pasos

Ejecutar `node --test src/services/integration.test.js` y `npm run build`. No requieren servicios ni dependencias nuevas. Las pruebas simulan el servidor; falta comprobar los contratos contra el gateway local, sesiones revocadas, CORS, expiración mientras la UI está abierta y el ciclo completo de autenticación. La decodificación de `exp` no autentica el token, y la autorización siempre corresponde al backend.

Antes de conectar Académico: acordar cómo se monta la sesión real sin modificar la experiencia visual, elegir política de restauración tras recarga, validar el contrato real y errores de gateway, crear repositorios/adaptadores académicos por operación comprobada, probar IDs y relaciones con datos de prueba y resolver alumnos por grupo y asistencia. No mezclar el contexto demo con respuestas reales ni inventar datos ausentes.
