# Campus Hub — contexto del proyecto

## Avance académico real: implementación parcial

El modo real incorpora una vista de inscripciones, historial de calificaciones y horarios del estudiante usando identidad de sesión, y consultas docentes de grupos/inscritos, calificaciones y asistencia por fecha. El backend incorpora sesión fechada y asistencia por inscripción con reglas de propiedad y RBAC. La lista docente muestra IDs porque aún falta un contrato autorizado que entregue nombres; la administración académica real todavía no está conectada. Los otros módulos demo siguen identificados como tales. Las pruebas automatizadas usan repositorios simulados; no se han probado MongoDB, gateway, Neo4j ni Azure para estas operaciones.

## Fase 3: identidad y perfil académico real

Con `VITE_DATA_MODE=real` y `VITE_API_URL` configurada, el acceso visual usa `login`, la identidad de `AuthPayload`, los permisos de coordinador de `misPermisos`, y `logout`; la sesión permanece solo en memoria y expira según el token. El perfil del estudiante consulta `perfilAcademico` con el ID de la sesión y `carreras` para mostrar el nombre. Se muestran carga, perfil inexistente y error. Las demás secciones continúan como demostración, identificadas como tales; el registro real aún no se conecta. En modo demo se conserva el acceso existente. No se ha probado contra el gateway real ni en navegador; las pruebas usan respuestas simuladas. Ver `INTEGRATION_ARCHITECTURE.md`.

## Fase 3: infraestructura inicial de integración

Se agregó una base independiente en `src/services/` para transporte GraphQL, errores, repositorio de autenticación, sesión real en memoria, adaptación de usuario, normalización de roles/permisos y selección explícita demo/real. `VITE_DATA_MODE` admite `demo` (predeterminado) o `real`; `VITE_API_URL` es necesaria al crear la integración real. Los permisos de coordinador se consultan con `misPermisos`, sin inferirlos del rol. No se implementó refresh. La sesión se invalida al vencer o ante rechazo de autenticación; el backend valida la firma y la sesión.

Esta infraestructura aún no está conectada a componentes: seleccionar modo real no sustituye el login ni los datos demo, y no se conectó Académico. `api.js` conserva la interfaz legada y delega el transporte; sigue usando su lectura anterior de `localStorage`, independiente de la nueva sesión en memoria. Ver `INTEGRATION_ARCHITECTURE.md` para archivos, configuración, pruebas y límites. Ejecutar `node --test src/services/integration.test.js`; las pruebas simulan el backend y no sustituyen pruebas con gateway real.

Memoria técnica de referencia. Actualizar este documento cuando se comprueben contratos, cambien decisiones o avance la implementación. Estado revisado el 7 de diciembre de 2026 a partir del frontend y de las decisiones compartidas en el proyecto.

## 1. Producto y visión

Campus Hub es un portal universitario centrado en el estudiante y su comunidad. Reúne información académica, noticias, eventos, equipos, servicios y vida universitaria. La tienda y el deporte son partes del portal; no definen todo el producto. La experiencia autenticada debe adaptarse a los permisos reales de cada usuario.

## 2. Identidad y diseño

- Base de fase 2: identidad universitaria, contemporánea y tecnológica; azul profundo `#142D50` como principal, rojo `#B52B3A` como acento, blanco y fondo gris claro `#F2F5F9`. Los colores de texto, bordes y estados se definen como variables semánticas en `src/App.css`; los alias anteriores se conservan para facilitar la migración gradual.
- Tipografía Inter con alternativas locales de sistema, títulos de peso alto y jerarquía fluida. Escala de espaciado de 4, 8, 12, 16, 24, 32 y 48 px; radios pequeños, medios, grandes y tipo píldora; sombras discretas para superficies y elevación.
- Marca Campus Hub a la izquierda; Inicio es siempre el primer elemento de navegación. La barra pasa a dos filas en pantallas reducidas y permite desplazamiento horizontal en los enlaces; no hay barra lateral permanente. El estado activo combina color y señal visual, y la navegación pública expone `aria-current`.
- Botones primarios, secundarios, acceso y perfil; filtros, formularios, tarjetas, paneles y encabezados comparten tokens y estados hover, active, disabled y focus visible. Las transiciones son breves y respetan `prefers-reduced-motion`. Los filtros públicos comunican selección mediante `aria-pressed`.
- Fotografías universitarias e iconografía coherente forman parte de la dirección visual posterior; todavía no hay selección definitiva ni biblioteca de iconos aprobada. Mantener alternativas textuales y contraste al incorporarlas. Los marcadores actuales no son recursos finales.
- Próximas tareas: revisar visualmente en escritorio y móvil, validar contrastes y estados con contenido real y aplicar progresivamente el sistema a páginas y paneles sin alterar sus funciones. No presentar la base actual como rediseño final.

## 3. Tecnologías y estructura

Aplicación React con Vite y Bootstrap; CSS propio en `src/App.css` e `index.css`. `src/main.jsx` inicia la aplicación. `App.jsx` mantiene sección y sesión en estado React; no hay enrutador ni URLs por pantalla.

- `src/components/Navbar.jsx`, `Footer.jsx`, `Login.jsx` y `Register.jsx`: estructura y acceso.
- `MainContent.jsx`, `PublicPages.jsx` y `PublicComponents.jsx`: vistas públicas y piezas compartidas.
- `AuthenticatedArea.jsx`, `RoleWorkspace.jsx` y `RoleOperations.jsx`: vistas autenticadas, navegación y operaciones locales de demostración. `src/data/roleOperationsDemo.js` contiene los datos iniciales estructurados.
- `src/data/publicContent.js`, `authenticatedContent.js`, `workspacesDemo.js` y `authDemo.js`: datos, roles y permisos locales.
- `src/services/api.js`: cliente GraphQL genérico opcional mediante `VITE_API_URL`; lee un token de `localStorage`. No está conectado al flujo de sesión demostrativo. `ProductoForm.jsx` y `Sidebar.jsx` son componentes conservados que no participan en el flujo actual; no prueban que exista un contrato de tienda o noticias.
- Scripts disponibles: `npm run dev`, `npm run build`, `npm run lint` y `npm run preview`.

## 4. Portal público actual

La barra ofrece Inicio, Noticias, Deportes, Tienda y Eventos; sin sesión muestra Iniciar sesión y Registrarse, y con sesión Mi perfil y Cerrar sesión.

- **Inicio:** bienvenida, oportunidades filtrables, noticias, eventos, partidos y resultados demostrativos; la sesión estudiantil prioriza inscripciones y deporte cuando tiene favoritos. Los accesos rápidos siguen siendo informativos, no enlaces a servicios conectados.
- **Noticias:** listado de noticias publicadas y avisos vigentes de eventos, búsqueda, categorías y detalle. El gestor editorial y las vistas públicas comparten las noticias en memoria.
- **Deportes:** equipos con búsqueda y detalle, torneos y participantes, partidos programados, resultados publicados y filtros por equipo y disciplina; estudiantes pueden seleccionar favoritos. Todo el contenido deportivo es demostrativo.
- **Eventos:** categoría, fecha y detalle; el estudiante demo puede inscribirse o cancelar en memoria cuando el evento está publicado.
- **Tienda:** catálogo y detalle con categorías, variantes y cantidades; resumen y pedidos demostrativos compartidos en memoria. El estudiante consulta sus pedidos y administración cambia su estado. No hay pagos ni inventario real.

Los contenidos, nombres, horarios, fechas y precios son ejemplos, no información institucional verificada.

## 5. Roles y alcance previsto

Los permisos y opciones locales están centralizados en `authDemo.js`. Son controles de presentación, no autorización de seguridad.

| Rol | Funcionalidad prevista |
| --- | --- |
| ESTUDIANTE | Perfil, carrera, semestre, materias, horario, calificaciones e historial; credencial QR, eventos e inscripciones, pedidos y horas becarias por semestre con total. |
| PROFESOR | Grupos, materias, alumnos por grupo, consulta y registro de calificaciones, asistencia, faltas, horarios y detalles. |
| ENTRENADOR | Equipos, plantilla y fichas de deportistas, prácticas, asistencia, eventos y competencias. |
| COORDINADOR | Crear, consultar y editar eventos, gestionar inscripciones, asistentes y seguimiento de actividades. |
| BECARIO | Responsable de administrar becas, no el estudiante beneficiario: beneficiarios, registro y administración de horas por semestre, historial y seguimiento. |
| ADMIN | Usuarios y roles, equipos, espacios, eventos, auditoría, permisos y configuración de módulos. |

Estos son objetivos de interfaz sujetos a los permisos y operaciones que se confirmen en el backend; no implican que todos estén implementados.

## 6. Demostración frente a funcionalidad real

La navegación, filtros, detalles y cambios visuales funcionan con datos locales. El registro no crea cuentas; el acceso de demostración permite seleccionar una identidad activa y toma su rol de la lista compartida administrada por el rol admin. Los cambios de rol se reflejan al cerrar sesión y volver a entrar, mientras la página permanezca abierta. Esta selección no autentica al usuario y se reinicia al recargar. El backend será la autoridad de identidad y permisos.

La credencial QR es una representación visual, no un código verificable. Las inscripciones, calificaciones, pedidos, horas, usuarios y permisos mostrados no son registros oficiales. No se debe presentar ningún mensaje como confirmación de una operación real.

## 7. Autenticación y seguridad: fase 3

La selección libre de roles existe exclusivamente para probar la interfaz y debe mantenerse aislada de la autenticación real. En la fase 3, la identidad y los roles/permisos deben proceder del backend autenticado; nunca de un selector del usuario ni de datos del cliente. El backend debe verificar la autorización de cada operación; ocultar controles no protege datos. Verificar contratos de sesión, expiración, cierre, almacenamiento y errores antes de integrar. No enviar tokens demostrativos como credenciales reales.

## 8. Backend conocido y límites de evidencia

Según la información proporcionada para el proyecto, el backend dispone de autenticación, académico, deportes, eventos, QR, mapa, auditoría y RBAC. Su código, esquema, despliegue y documentación no están presentes en este repositorio frontend revisado: la existencia, límites y operaciones concretas de cada módulo no se han verificado aquí. No se conocen los nombres, límites, comunicación o contratos de microservicios; no se debe suponer que cada módulo sea un microservicio independiente. Noticias y tienda requieren comprobar su persistencia o desarrollarla. El cliente GraphQL genérico del frontend no demuestra que una operación específica exista.

## 9. Matriz frontend–backend

**Confirmado** significa observable en el código frontend; **por verificar** indica información del backend comunicada pero no comprobada en este repositorio.

| Funcionalidad | Frontend confirmado | Backend / integración |
| --- | --- | --- |
| Sesión, registro y RBAC | Formularios y selección de rol demo; permisos visuales | Autenticación y RBAC reportados; contratos y conexión por verificar; integración pendiente |
| Académico, profesor y estudiante | Datos demo; calificaciones y asistencia editables por grupo en memoria | Módulo académico reportado; operaciones, datos y autorización por verificar |
| Equipos, deportistas y prácticas | Consulta pública, plantilla, ficha y asistencia demo local | Deportes reportado; contratos y acciones por verificar |
| Eventos e inscripciones | Agenda pública demo; formularios de evento y estados de inscripción locales | Eventos reportado; operaciones y persistencia concretas por verificar |
| QR y mapa | Credencial ilustrativa; acceso rápido de mapa informativo | QR y mapa reportados; contratos y conexión pendientes |
| Becas y horas | Selección de estudiantes, registro e historial compartidos en memoria | Soporte de becas y persistencia por verificar; no asumir que existen |
| Noticias | Borradores, propuestas, aprobación y publicación demo; listado y destacadas compartidos | Persistencia, operaciones editoriales, permisos y API por verificar o desarrollar |
| Tienda y pedidos | Catálogo, resumen, creación de pedidos y estados compartidos en memoria; sin pago | Persistencia, inventario, pedidos y contratos por verificar o desarrollar; pagos no implementados |
| Administración y auditoría | Usuarios, roles y módulos editables localmente; auditoría sólo ilustrativa | Auditoría y RBAC reportados; operaciones administrativas por verificar |

## 10. Fases

1. **Fase 1 — estructura y funcionalidad frontend:** portal público y experiencias por rol con datos demostrativos; en curso, con paneles aún incompletos.
2. **Fase 2 — identidad y experiencia:** definición visual detallada e imágenes finales, e incorporación gradual del alcance deportivo descrito abajo con datos demostrativos.
3. **Fase 3 — integración:** autenticación y permisos reales e integración gradual con contratos backend verificados. Los detalles de secuenciación siguen sujetos a validación.

## 11. Rúbrica académica

El proyecto se orienta a Programación para Internet I. La conversación sólo ha concretado el uso de React, Vite, Bootstrap, componentes separados y reutilizables, props, estado, `map` y claves estables, formularios, navegación y diseño responsivo. La rúbrica oficial y sus criterios, ponderaciones y entregables no se han proporcionado: verificarlos antes de afirmar cumplimiento completo o añadir requisitos específicos.

## 12. Reglas de trabajo y Git

- No ejecutar operaciones Git sin una autorización posterior explícita; en particular, no hacer commits, push, reset, checkout ni cambiar ramas.
- No modificar backend, instalar dependencias, borrar archivos ni realizar reestructuraciones innecesarias sin autorización.
- Mantener React + Vite + Bootstrap y preservar las funcionalidades existentes. Identificar los datos demo y no inventar endpoints ni persistencia.
- Verificar los cambios en proporción a su alcance y actualizar este contexto cuando se modifiquen decisiones o estado. No adelantar el rediseño visual de fase 2 sin indicación.

## 13. Estado y pendientes

**Implementado:** navegación pública por estado, contenido y filtros descritos arriba, login y registro demo, cierre de sesión y permisos de presentación por rol. El estudiante ve perfil, materias, calificaciones, QR visual, eventos, pedidos y horas de ejemplo. El responsable de becas consulta beneficiarios y detalle.

**Ampliación demostrativa:** el estado compartido en memoria conecta usuarios, asignaciones, eventos, inscripciones, calificaciones, asistencias, horas y equipos entre vistas. Los módulos administrativos genéricos conservan estado local independiente. Los datos son ficticios y se reinician al recargar.

**Parcial:** los apartados restantes de grupos, materias, espacios, eventos administrativos y auditoría conservan listados o edición genérica. Las plantillas y asistencias deportivas funcionan en memoria, sin persistencia ni autorización de servidor. Los permisos de interfaz no protegen el estado frente a manipulación del cliente. Las fechas y horarios académicos son demostrativos.

**Pendiente:** validar en navegador los flujos de becas, deportes y los seis roles; ampliar los apartados todavía genéricos; validar permisos y contratos reales; integrar backend y fuentes institucionales; determinar persistencia de noticias y tienda; completar la fase visual y contrastar la rúbrica oficial.

## Alcance deportivo de fase 2

Deportes es una parte relevante de la experiencia universitaria, integrada en un portal centrado en el estudiante. Alcance acordado:

- **Página de Deportes:** catálogo y detalle de equipos, búsqueda y filtros por disciplina; calendario de próximos partidos y resultados de partidos finalizados, con filtros por equipo y disciplina.
- **Favoritos:** cada estudiante podrá marcar o retirar equipos favoritos y consultarlos en su experiencia autenticada junto con sus próximos partidos y últimos resultados. Los favoritos de un estudiante serán independientes de los de otros.
- **Inicio:** sección con próximos partidos destacados y resultados recientes; si hay una sesión de estudiante, también encuentros de sus favoritos. Para visitantes, selección general y enlace a la sección completa de Deportes.
- **Reglas:** no habrá marcadores en vivo ni apuestas. Distinguir claramente partidos programados y finalizados; los marcadores y demás datos de ejemplo deben identificarse como demostrativos, sin atribuirles carácter real.

### Estado actual y reutilización

La opción pública se llama **Deportes**. `TeamsPage` conserva la búsqueda, filtros y detalle de equipos y añade navegación a partidos, resultados y favoritos de estudiantes. `Sports.jsx` comparte la presentación de encuentros y `sportsDemo.js` define datos y operaciones demo. `DemoContext.jsx` mantiene equipos, partidos, resultados y favoritos en memoria; los equipos se inicializan desde el catálogo único de `publicContent.js`. Inicio incluye partidos y resultados, con selección por favoritos para el estudiante demo.

Se reutilizan los IDs y la fuente compartida de equipos y estudiantes. La página de Inicio necesitará conocer la sesión para personalizarse. Los partidos deportivos y los eventos generales se mantienen separados hasta verificar si el backend define alguna relación; no se asume que sean la misma entidad.

### Entidades conceptuales propuestas

Estas entidades son un modelo de frontend demostrativo, no contratos del backend:

| Entidad | Atributos conceptuales y relaciones |
| --- | --- |
| Equipo | `id`, nombre, disciplina, categoría, rama, temporada, descripción, logo opcional, estado, publicación y `entrenadorIds`; catálogo único compartido por plantillas, torneos, partidos y favoritos. |
| Partido | `id`, `localId`, `visitanteId`, fecha/hora con offset, lugar, disciplina y estado `programado`, `finalizado` o `cancelado`. Ambos participantes referencian equipos del catálogo. No se admiten rivales externos en los ejemplos actuales. |
| Resultado | `partidoId`, marcador local y visitante y fecha de registro. Sólo los partidos finalizados pueden registrar o mostrar resultado; el marcador ausente se muestra como pendiente. |
| Favorito | ID determinista y relación `estudianteId`–`equipoId`; como máximo una por pareja. Agregar o quitar afecta sólo al estudiante seleccionado. |

Los datos demostrativos deberán residir en una única fuente compartida en memoria, sobrevivir a cambios de rol sin recargar y reiniciarse al recargar, salvo autorización posterior para persistencia. Seleccionar favoritos requerirá perfil de estudiante demo; los visitantes podrán consultar la selección general. Considerar estados vacíos para ausencia de partidos, resultados o favoritos, además de claridad de fecha, zona horaria y estado.

### Integración deportiva frontend–backend

| Capacidad | Frontend actual | Backend / fase 3 |
| --- | --- | --- |
| Equipos y disciplinas | Catálogo, filtros y detalle demo; equipo compartido parcialmente con entrenador | Módulo deportes reportado; modelo, operaciones y permisos por verificar |
| Próximos partidos y resultados | Consulta y filtros demo; coordinación valida y publica resultados en memoria | Existencia de partidos, estados, marcadores y contratos por verificar; desarrollar lo que falte |
| Favoritos por estudiante | Alta, baja y consulta compartidas por estudiante demo en memoria | Existencia, persistencia, identidad y operaciones por verificar; desarrollar lo que falte |
| Destacados y personalización de Inicio | Partidos generales o asociados a favoritos; oportunidades priorizadas por participación y afinidad deportiva demo | Fuentes, reglas de selección y autorización por verificar; integración pendiente |

### Etapas propuestas

1. Base de datos demo, catálogo de Deportes, favoritos, torneos, gestión de calendario y publicación de resultados: implementados en memoria.
2. Inicio ya presenta partidos, resultados y oportunidades demo; queda pendiente completar la administración de disciplinas y validar las reglas de negocio.
3. Pendiente: validar flujos visuales y cambios de rol en navegador y verificar contratos y permisos reales antes de conectar el backend en fase 3.

### Responsabilidades y límites actuales

- Estudiante demo: consulta partidos/resultados, agrega o quita sus favoritos y consulta encuentros asociados desde Deportes o su panel.
- Entrenador demo: selecciona una de dos identidades y consulta únicamente sus equipos asignados, plantillas, prácticas, torneos y partidos; puede reportar un marcador pendiente de revisión, sin publicarlo.
- Coordinador demo: administra torneos, participaciones y calendario y valida o publica resultados. Admin administra disciplinas y equipos, pero no publica resultados.
- Las capacidades deportivas se declaran en `authDemo.js` y se verifican en acciones demo de favoritos/resultados. El rol seleccionado es manipulable y no constituye seguridad real. El backend deberá comprobar identidad, asignaciones, autorizaciones, unicidad y persistencia.
- Las pruebas automatizadas de funciones deportivas comprueban favoritos, filtros, referencias y resultados. Queda pendiente validar visualmente el cambio de rol, la integración entre paneles y los estados responsive.

## Modelo de datos y relaciones entre módulos

`DemoContext.jsx` mantiene en memoria eventos con asistentes, calificaciones, sesiones, asistencias, equipos y horas becarias. `academicDemo.js` define estudiantes, materias y grupos con identificadores estables y funciones de actualización académica. No es una API ni una base de datos. El proveedor vive por encima de la sesión para permitir cambiar de rol sin perder los cambios.

- **Evento:** id, nombre, fecha, categoría, lugar, estado y descripción cuando está disponible. Coordinación crea y edita; público y estudiante consultan. Cada inscripción contiene evento (por pertenecer a su lista), estudiante, nombre y estado. El estudiante demo puede inscribirse o cancelar; coordinación consulta y cambia estado. Se conserva una inscripción por estudiante y evento al reinscribirse.
- **Estudiante:** `a1`, `a2` y `a3` identifican personas demo distintas. En inicio y registro se elige explícitamente qué perfil explorar; no se crean cuentas. Los listados de grupo, inscripciones, calificaciones, asistencia y horas usan el mismo identificador.
- **Grupo y calificación:** grupo con id, materiaId, profesorId y estudiantes; materia con id, nombre y horario. Hay tres identidades de profesor demo. Admin asigna un profesor activo a cada grupo; sus vistas sólo muestran los grupos asignados. Cada calificación relaciona estudiante, materia, grupo y profesor con un valor. El profesor consulta y edita notas en «Alumnos y calificaciones», sin registrar asistencia; el estudiante consulta su propio resultado. Cada grupo demo tiene una materia asignada.
- **Sesión y asistencia:** la sesión tiene id determinista, grupoId, materiaId, profesorId y fecha; la asistencia relaciona sesionId y estudianteId con un estado. En «Asistencia y horarios», el profesor consulta horario e historial por fecha y registra asistencia sin modificar calificaciones. Una nueva captura para el mismo par actualiza el registro existente. El estudiante consulta su historial por materia y fecha y totales derivados.
- **Horas becarias:** id, estudianteId, semestre, cantidad y responsableId. El responsable selecciona estudiante, registra y consulta; cada estudiante consulta sus propios registros y total calculado. Se permiten varias entradas del mismo semestre.
- **Equipo y jugador:** equipo con id, disciplina, entrenadores y plantilla; jugador con id, estudianteId, posición y estado activo o retirado. Administración gestiona equipos y plantilla; entrenadores asignados editan posiciones y registran asistencia de prácticas. Las fichas no se muestran en el portal público.

La aplicación presenta botones según el rol seleccionado, pero los setters del contexto no aplican autorización centralizada: son manipulables desde el cliente. El backend deberá validar identidad, permisos, asignaciones, unicidad y relaciones. La identidad/rol de fase 3 debe venir del backend.

| Integración | Estado frontend | Estado backend |
| --- | --- | --- |
| Eventos e inscripciones | Compartidos en memoria entre coordinador, portal y estudiante demo | Módulo de eventos reportado; contratos y persistencia por verificar |
| Calificaciones y asistencia | Compartidas por estudiante, materia, grupo, profesor y sesión demo | Académico reportado; entidades y operaciones por verificar |
| Horas becarias | Registros y total compartidos por estudiante demo seleccionado | Soporte de becas no comprobado; verificar o desarrollar |
| Equipos | Nombre y plantilla compartidos parcialmente | Deportes reportado; asignaciones y operaciones por verificar |
| Identidad y autorización | Selector de roles y perfiles demo; controles visuales | Autenticación y RBAC reportados; integración y validación pendientes |

Validación de esta iteración: compilación de producción y prueba de funciones académicas con dos fechas, actualización sin duplicados y sustitución de calificación. Queda pendiente recorrer en navegador los flujos entre roles, inscripciones y horas para dos estudiantes. La fase 3 deberá comprobar contratos, identidad, permisos, integridad transaccional, unicidad y persistencia en el backend; la selección libre demo no es autorización.

## Administración deportiva: modelo implementado

La fuente deportiva compartida vive en `DemoContext.jsx` y se modifica en memoria mediante `operarDeporte` en `sportsAdmin.js`. `authDemo.js` centraliza las capacidades demostrativas; no son seguridad real. El mismo catálogo contiene los equipos existentes y los nuevos, sin duplicar estudiantes ni equipos por panel. Los datos y resultados de ejemplo no son oficiales y se pierden al recargar.

**Entidades:** equipo (id, nombre, disciplina, categoría, rama, temporada, descripción, logo opcional, entrenadorIds, estado, publicación y jugadores); disciplina (nombre único); torneo (id, nombre, descripción, disciplina, temporada, inicio, fin, sede, estado, publicación y coordinadorId); participación (id estable, torneoId, equipoId, fechaInscripcion y estado); partido (id, torneoId opcional, localId, visitanteId, fechaHora, lugar, disciplina y estado); reporte (partidoId, marcador, entrenadorId y estado); resultado publicado (partidoId, marcador, fechaRegistro y estado); favorito (estudianteId y equipoId).

**Integridad:** no se permiten dos participaciones activas para la misma pareja torneo/equipo; se valida disciplina y equipo activo al inscribir. El retiro se bloquea si hay partidos programados del equipo en el torneo. Un partido requiere equipos distintos de igual disciplina y, si pertenece a un torneo, ambos deben estar inscritos y el torneo no debe estar finalizado ni cancelado. La interfaz filtra los equipos inscritos después de seleccionar el torneo. Los amistosos no tienen torneo. Los marcadores son enteros no negativos. Reportes de entrenador no aparecen como resultados públicos; coordinación los aprueba y publica o los rechaza. Un reporte rechazado requiere reenvío; editar un partido invalida un reporte pendiente. Partidos programados o cancelados no muestran marcadores finales. Se bloquea cambiar la disciplina de un equipo con partidos o participaciones y la de un torneo con participaciones.

**Inscripción de equipos:** los torneos nuevos pueden estar en planificación; sólo admiten inscripciones cuando coordinación cambia su estado a «inscripciones abiertas». Al crear o editar un torneo, el formulario permite seleccionar equipos compatibles y muestra los inscritos, incluidos los inactivos ya inscritos para permitir su retiro. `operarDeporte` valida y aplica el torneo y los cambios de participación como una sola transición compartida. Las consultas `participantesTorneo` y `torneosEquipo` se reutilizan en las vistas públicas y de equipos; la programación de partidos consulta la misma relación. Ésta vive en memoria y se conserva al cambiar de rol, pero no al recargar.

**Flujo y responsabilidades:** admin crea/edita equipos y disciplinas y asigna entrenadores. Coordinación crea/edita torneos y su estado, inscribe/retira equipos, crea/reprograma/cancela partidos y publica resultados. Entrenador consulta sus equipos asignados y torneos y reporta resultados de sus partidos programados; no publica. El estudiante y los visitantes consultan torneos, participantes y partidos; el estudiante conserva favoritos propios. Los reportes y publicaciones se comparten entre vistas durante la sesión.

**Fase 3:** verificar en backend contratos de torneos, inscripciones, calendario, resultados y favoritos; implementar lo que falte. Deben aplicarse del lado del servidor autenticación, autorización por rol y asignación, validación de estados y disciplina, unicidad, concurrencia, auditoría y persistencia. No se ha comprobado que esas operaciones existan en los microservicios.

**Validación y límites:** las pruebas de funciones verifican creación, inscripción, duplicados, disciplina, partido de torneo y amistoso, aislamiento entre dos entrenadores, reporte, rechazo y publicación. La compilación se verifica por separado; los flujos visuales y el cambio de rol en navegador permanecen pendientes de validación manual porque el navegador integrado no estuvo disponible. Hay dos identidades de entrenador fijas de demostración, la gestión de disciplinas sólo agrega disciplinas, y los datos de ejemplo no tienen persistencia; comprobar las reglas de transición de estados y zonas horarias con el backend antes de integrarlo. Los apartados genéricos restantes de administración y académicos no constituyen gestión completa y requieren revisión independiente.

## Oportunidades y horas becarias — iteración de Fase 2

- Inicio obtiene actividades de `DemoContext` y avisos de la fuente existente de noticias; filtra por categoría y horas. El estudiante demo ve primero sus inscripciones y, si sigue equipos, actividades deportivas. No hay un modelo de intereses adicional ni recomendaciones reales.
- Coordinación puede registrar descripción, requisitos, horas ofrecidas y condiciones en un evento, y marcar asistencia de inscritos. La inscripción sólo cambia participación y nunca acredita horas por sí misma.
- Un registro de horas contiene estudianteId, eventoId, semestre, cantidad, responsableId y estado pendiente o validada. Becario registra la solicitud para una participación activa y sólo valida si coordinación marcó asistencia; se rechazan duplicados por estudiante y evento y cantidades superiores a las ofrecidas. Cancelar la participación limpia la asistencia marcada. El estudiante ve historial, pendiente, total validado y acumulados por semestre. Los dos registros históricos de ejemplo están vinculados a eventos históricos demostrativos.
- `opportunitiesDemo.js` contiene transformaciones puras para inscripción, registro y validación. Los cambios son en memoria y se pierden al recargar. Los permisos de frontend siguen siendo demostrativos y manipulables; la identidad, la asistencia, la elegibilidad y las validaciones deben verificarse en el backend.
- En deportes se rechaza programar el mismo cruce en el mismo torneo y fecha, incluso con local/visitante invertidos. Un partido programado requiere un reporte pendiente para publicar su resultado; coordinación lo aprueba o rechaza.
- La navegación y formularios tienen reglas CSS para tamaños pequeños y controles táctiles, sin app nativa. La futura app móvil debe consumir contratos y servicios autenticados comunes, no depender del estado React local ni copiar reglas de autorización del cliente.
- Las vistas «Mis grupos» y «Mis materias» del profesor consultan el catálogo académico compartido; los apartados administrativos genéricos siguen pendientes de mayor profundidad.

| Capacidad | Frontend demo | Backend / fase 3 |
| --- | --- | --- |
| Oportunidades y personalización | Eventos y avisos compartidos con filtros y priorización local | Consultas, intereses y reglas por verificar |
| Participación y horas | Inscripción, asistencia, registro pendiente y validación local | Persistencia, validación, autorización y auditoría por verificar o desarrollar |
| Torneos y resultados | Participación, programación y reporte/aprobación en memoria | Contratos, restricciones y estados por verificar |
| Web móvil / futura app | Reglas responsive CSS; verificación visual pendiente | Servicios reutilizables, identidad y contratos por definir |

Pruebas de esta iteración: funciones de inscripción y validación de horas, reglas y relaciones deportivas y compilación. No se ha verificado visualmente en navegador ni el cambio entre los seis roles o el responsive. La Fase 2 no debe considerarse cerrada hasta completar esas revisiones y los apartados todavía genéricos.

## Iteración de roles y ciclo de vida temporal

- El acceso demo selecciona una identidad de `usuarios` compartidos; el rol se deriva del registro activo, no de un selector que sobrescriba el rol. Admin administra usuarios y puede asignar profesores activos a grupos desde «Asignaciones académicas». Los profesores consultan y registran calificaciones/asistencia únicamente en sus grupos; la validación sigue siendo de frontend, no seguridad real.
- «Mi perfil» de los roles no estudiantiles ya no presenta el panel de herramientas. Los apartados Mis grupos, Gestión de eventos y Administración conducen a sus respectivos espacios. Hay apartados heredados todavía genéricos y funciones administrativas que no están conectadas al backend.
- Coordinación crea/edita eventos con nombre, categoría, sede, inicio y fin civiles en `America/Chihuahua`. Se convierten a instantes ISO para comparar. Los eventos anteriores sin fin explícito usan las 23:59 de su fecha demostrativa como límite de compatibilidad; los nuevos requieren inicio y fin. Se impide duplicar nombre e inicio. El estado administrativo (`Borrador`, `Publicado`, `Finalizado`, `Cancelado`) permanece independiente del estado temporal calculado (`próximo`, `en curso`, `finalizado`).
- Inicio y Eventos muestran eventos publicados cuyo fin no ha pasado, ordenados por inicio; oportunidades y avisos derivados usan el mismo filtro. La lista del coordinador conserva el historial y muestra ambos estados. Las inscripciones e historiales no se eliminan al terminar. El reloj demo se actualiza cada 30 segundos mientras la app esté abierta.
- Partidos existentes recibieron un fin demo de dos horas; los nuevos solicitan inicio y fin con hora de Chihuahua. Un partido terminado temporalmente pero sin aprobación queda pendiente de resultado, no se publica automáticamente. Sólo se muestran marcadores con estado publicado de partidos finalizados. La gestión de resultados aprobados y reportes sigue siendo demostrativa.
- Verificación: pruebas de funciones para zona horaria, orden, estado temporal, conservación de inscripciones, roles, asignaciones, inscripción, becas y deporte; compilación de producción. Pendiente validar los flujos de interfaz completos y responsive en navegador, además de permisos y persistencia en backend. El selector de identidades demo no reemplaza la autenticación real.

## Integración deportiva y becaria: iteración actual

- `DemoContext` conserva un catálogo único de equipos. Administración crea o edita nombre, disciplina, categoría, rama, temporada, estado, publicación y cero o más entrenadores (`entrenadorIds`); los nombres duplicados se rechazan. Los equipos anteriores se conservan publicados y activos. Únicamente los equipos activos y publicados aparecen en el portal, sus favoritos y partidos públicos; si el partido pertenece a un torneo, éste también debe estar publicado. Coordinación usa los mismos identificadores para inscripciones y partidos, incluidos amistosos sin torneo.
- Cada miembro de plantilla se relaciona con `estudianteId`, equipo, posición y estado. Administración incorpora estudiantes existentes, retira sin borrar la ficha y puede reincorporarlos. Los registros anteriores se vinculan a estudiantes por nombre cuando hay coincidencia; la ficha demostrativa anterior de Valeria Cruz no tiene estudiante vinculado y no se presenta como identidad académica. El estudiante ve sus equipos activos y su historial deportivo, también tras un retiro. Cada entrenador consulta únicamente equipos asignados y puede actualizar la posición de sus deportistas.
- Las asistencias deportivas son independientes de las académicas: `equipoId`, `estudianteId`, `entrenadorId`, fecha, práctica y estado. La clave de equipo, estudiante, fecha y nombre normalizado de práctica sustituye el registro previo en lugar de duplicarlo. Son datos en memoria; las asignaciones y los controles del cliente no constituyen seguridad real.
- Coordinación puede publicar torneos de forma independiente de su estado administrativo. Los participantes proceden de relaciones existentes; los partidos de torneo requieren equipos inscritos. Entrenadores asignados reportan; coordinación rechaza o aprueba. Los marcadores oficiales proceden exclusivamente de resultados publicados. El responsable de becas puede confirmar la participación inscrita, registrar horas pendientes y validarlas; se conservan límites y unicidad por estudiante y actividad.

| Integración | Frontend demostrativo | Backend |
| --- | --- | --- |
| Equipos, entrenadores y plantillas | Alta, edición, publicación, asignación múltiple y retiro con historial en memoria | Microservicio deportivo reportado; contratos, plantillas, publicación y autorización por verificar |
| Prácticas y asistencia deportiva | Registro por práctica y consulta por estudiante en memoria | Persistencia, identidad, unicidad y permisos por verificar o desarrollar |
| Torneos, partidos y resultados | Publicación, inscripciones, calendario y revisión de reportes en memoria | Operaciones, estados y autorización por verificar |
| Eventos, participación y horas | Eventos publicados, inscripción, confirmación y validación de horas en memoria | Contratos de eventos por verificar; becas y horas por verificar o desarrollar |

No se conectó ni comprobó el backend. Pendiente validar visualmente los seis roles, navegación y responsividad, y comprobar en fase 3 los contratos, autenticación, autorización, concurrencia, auditoría y persistencia reales.

## Tienda y pedidos demostrativos

- `publicContent.js` conserva el catálogo único con identificadores, variantes y precio en centavos. `DemoContext.jsx` comparte catálogo y pedidos durante la sesión. El detalle de producto y el resumen usan navegación local; al volver al catálogo se conserva el filtro de categoría. El catálogo puede recibir una imagen local en `imagen`; mientras falte o no cargue se muestra un marcador visual. No se identificaron imágenes de productos locales disponibles en esta iteración.
- El estudiante autenticado agrega productos, variantes y cantidades, revisa el resumen y confirma un pedido local. Cada pedido conserva folio demo, estudianteId, fecha, líneas con productoId, variante, cantidad y precio unitario al confirmar, total en centavos y estado. Se validan identidad, productos, variantes, cantidades enteras entre 1 y 99, líneas duplicadas y folio. No hay pagos ni reserva o inventario real.
- El panel «Mis pedidos» muestra únicamente los del estudiante. «Administración > Pedidos» consulta todos y cambia el estado entre recibido, en preparación, listo para entregar y entregado; ambos paneles leen la misma fuente. Los permisos de demostración están centralizados en `authDemo.js` y no constituyen autorización real. Los pedidos se pierden al recargar y sus folios no son oficiales.
- Las pruebas de funciones cubren navegación de detalle, validación, relación de pedidos, aislamiento por estudiante y cambios de estado compartidos. No son pruebas visuales ni de interfaz en navegador. Pendiente validar el recorrido real en navegador y comprobar o desarrollar contratos de catálogo, pedidos, identidad, autorización, precios, inventario y persistencia en backend antes de integrar.

## Corrección de gestión deportiva y horas becarias

- Coordinación crea torneos, inscribe equipos existentes y programa partidos de torneo o amistosos en el mismo estado compartido. Se valida el nombre y temporada únicos del torneo, fechas, equipos activos y distintos, disciplina, inscripciones y duplicados de partidos. La publicación del partido es independiente de su estado; la vista pública sólo muestra partidos publicados y no cancelados, con equipos activos y publicados y, si corresponde, torneo publicado. Los partidos iniciales quedan publicados por compatibilidad. El entrenador asignado reporta el resultado; coordinación lo aprueba o rechaza antes de publicarlo como oficial.
- Administración mantiene equipos, disciplinas y el catálogo demostrativo de categorías. Coordinación no crea equipos ni administra estos catálogos. Los cambios siguen en memoria y no son una operación real.
- El gestor becario consulta directamente las actividades compartidas con horas, muestra sus inscripciones y asistencia, y permite confirmar la asistencia. Sólo una participación con asistencia confirmada admite registrar horas pendientes. Se pueden validar o rechazar; los registros rechazados se conservan, no suman al acumulado y actualmente impiden un segundo registro de la misma participación. El historial se filtra por estudiante, actividad y semestre. Actividades sin horas, borradores y canceladas no aparecen como elegibles; se conserva el historial existente.
- Las pruebas automatizadas ejercitan creación y publicación de actividad, inscripción, asistencia, registro y validación; también las relaciones deportivas y publicación. Son pruebas de funciones, no sustituyen una comprobación visual del flujo entre roles. Sigue pendiente validar la interfaz en navegador y verificar los contratos, permisos y persistencia en backend.

## Gestor editorial y noticias compartidas

- `DemoContext.jsx` inicializa una colección de noticias desde los ejemplos existentes y la conserva en memoria al cambiar de rol. Cada noticia guarda identificador, título, resumen, contenido, categoría, autorId, autor y rol, fechas de creación y publicación, estado, imagen local opcional y marca de destacada. Los ejemplos iniciales se identifican como demostrativos y comienzan publicados.
- Administración crea borradores, edita, destaca, publica, despublica, archiva, aprueba o rechaza propuestas. Profesor, entrenador y coordinador envían propuestas con su identidad demo y consultan sus propuestas. Toda propuesta comienza pendiente; aprobarla la devuelve a borrador aprobado y sólo una publicación posterior la hace pública. Rechazadas y archivadas se conservan sin mostrarse públicamente. Los permisos y transiciones se comprueban en `authDemo.js` y `editorialDemo.js`, pero no constituyen seguridad de servidor.
- Noticias, Inicio y los avisos de «Oportunidades» consumen la misma colección filtrada por estado publicado; Inicio también requiere marca de destacada. Noticias conserva los avisos derivados de eventos vigentes como contenido de agenda independiente, no como noticias editoriales. Las imágenes utilizan rutas locales del sitio; sin imagen o ante un error de carga se muestra un marcador. No se cargan archivos ni se usan servicios externos.
- Las pruebas de funciones cubren creación, propuestas, aprobación, publicación, rechazo, edición, despublicación, archivado, visibilidad, destacadas y permisos. Pendiente validar los flujos en navegador y verificar o desarrollar en backend identidad, permisos, persistencia, almacenamiento de imágenes y contratos editoriales. Los datos de demostración se pierden al recargar.

## Fase 2: preparación de imágenes locales

En la tarea de preparación se reservó `frontend-web/public/images/` con las carpetas `campus/`, `events/`, `news/`, `sports/` y `shop/`, cada una con un `.gitkeep`. La tabla conserva las propuestas originales; el apartado de integración posterior describe los archivos efectivamente disponibles y utilizados.

| Uso previsto | Componente actual y estado | Ruta local propuesta |
| --- | --- | --- |
| Fotografía principal del edificio de La Salle Chihuahua | `HomePage` en `src/components/PublicPages.jsx`; el banner actual aún no consume imágenes. La fotografía debe acompañar el contenido sin desplazarlo. | `/images/campus/campus-principal.jpg` |
| Eventos deportivos, culturales, académicos y de voluntariado o comunidad | `EventCard` en `PublicPages.jsx` y `Opportunities` en `src/components/Opportunities.jsx`; aún no tienen selección de imagen por categoría. Reutilizar una imagen por categoría; los avisos informativos pueden seguir sin fotografía. | `/images/events/deportivo.jpg`, `/images/events/cultural.jpg`, `/images/events/academico.jpg`, `/images/events/comunidad.jpg` |
| Portada opcional por noticia | `NewsImage`, `NewsCard` y `NewsDetail` en `PublicPages.jsx`; ya aceptan `noticia.imagen` y muestran un marcador si falta o falla. `Editorial.jsx` admite rutas locales. | `/images/news/nombre-noticia.jpg` |
| Equipos y actividades deportivas | `TeamCard` y `TeamsPage` en `PublicPages.jsx`; el campo `logo` existe en los datos de equipos, pero esas vistas todavía no presentan fotografías. Las imágenes serán opcionales y podrán reutilizarse. | `/images/sports/nombre-equipo.jpg`, `/images/sports/actividad-deportiva.jpg` |
| Productos y detalle | `ProductImage` en `src/components/Shop.jsx` ya admite `producto.imagen` y un marcador ante ausencia o error; el catálogo conserva sus variantes y pedidos. Las propuestas de chamarra y gorra no implican que esos productos estén dados de alta. | `/images/shop/sudadera.jpg`, `/images/shop/chamarra.jpg`, `/images/shop/playera.jpg`, `/images/shop/gorra.jpg` |

Convención propuesta: nombres descriptivos en minúsculas, sin acentos ni espacios, con palabras separadas por guiones; servir los archivos locales desde `/images/<categoría>/<nombre>.<extensión>`. Mantener un espacio con proporción estable y alternativa accesible, usar `object-fit: cover` para fotografías y considerar `contain` para mockups de producto cuando convenga; verificar el recorte y la presentación en móvil, tablet y escritorio. La fotografía de equipos deportivos y las imágenes de productos sin catálogo correspondiente quedan pendientes.

## Integración visual de imágenes locales

- Inicio utiliza `/images/campus/campus-principal.jpg` con una capa azul para preservar la lectura y un color de respaldo. `EventImage.jsx` comparte las imágenes de eventos por categoría entre Inicio, Eventos y Oportunidades: `deportivo.jpg`, `cultural.jpg`, `academico.jpg` y `voluntariado.jpg`. Las categorías desconocidas o las imágenes que no cargan muestran un marcador discreto; los avisos informativos siguen sin imagen.
- Las noticias demostrativas de biblioteca y actividades culturales usan respectivamente `/images/news/biblioteca.jpg` y `/images/news/bailenoticia.jpg` como imágenes ilustrativas; las demás mantienen el marcador o la imagen local elegida en el gestor. No se han asociado imágenes a noticias que no correspondan con su contenido.
- La playera y la sudadera del catálogo utilizan `/images/shop/playera.jpg` y `/images/shop/sudadera.jpg`, con `object-fit: contain`. `chamarra.jpg` y `gorra.jpg` están disponibles, pero no hay productos correspondientes en el catálogo actual; no se crearon productos ni precios para asignarlas. Las imágenes restantes de noticias y la carpeta deportiva quedan disponibles para contenido futuro.
- Los archivos `events/academico.jpg` y `events/voluntariado.jpg` contienen datos WebP pese a su extensión `.jpg`; se conservaron sin modificar ni renombrar. Es necesario verificar su carga en los navegadores y servidores de destino. También queda pendiente revisar visualmente encuadres, contraste y adaptación de las imágenes en escritorio y móvil. Los recursos son locales y no alteran la lógica de eventos, noticias o pedidos.

## Imágenes locales añadidas posteriormente

- La noticia demostrativa de bienvenida usa `/images/news/bienvenida.jpg` como ilustración. Los productos existentes de termo y mochila usan `/images/shop/termo.jpg` y `/images/shop/mochila.jpg` en catálogo y detalle; se conservan sus datos y operaciones. Los componentes existentes mantienen su marcador si la carga falla.
- El archivo `news/bienvenida.jpg` contiene datos AVIF pese a su extensión `.jpg`; se conserva sin modificar. Queda pendiente comprobar su carga en navegadores y servidores de destino, así como revisar visualmente el encuadre y la correspondencia de las imágenes con el contenido.

## Noticias: biblioteca local y fecha editorial

- El gestor editorial conserva las operaciones compartidas de crear, editar, aprobar, publicar y despublicar; añade un campo obligatorio de fecha de noticia (`fechaNoticia`, día civil) independiente de las marcas de creación y publicación. Las noticias anteriores sin ese campo siguen mostrando su fecha de publicación y reciben esa fecha al editarse. La fecha elegida no programa la publicación.
- `src/data/editorialImages.js` enumera los archivos existentes de `public/images/news`, `campus`, `events` y `sports`; esta última carpeta está vacía. El selector permite elegir, cambiar o quitar una portada local y previsualizarla. Al añadir archivos al proyecto debe actualizarse el catálogo; no hay carga de archivos ni persistencia. Las rutas guardadas son locales, no rutas de la computadora ni enlaces externos.
- Las tarjetas y el detalle sin imagen o con imagen fallida no reservan un recuadro vacío. Las noticias siguen en el contexto compartido de memoria y los permisos editoriales no sustituyen la autorización del servidor. Las pruebas de funciones comprueban las rutas del catálogo, fecha, edición y publicación con o sin imagen; pendiente verificar la interfaz en navegador y resolver en fase 3 el almacenamiento y los contratos reales.

## Noticias destacadas y portadas opcionales

- Inicio y Noticias reutilizan `NewsCard` y `NewsDetail`: la portada disponible conserva un recorte 16:9; sin portada o si falla su carga se muestra una tarjeta editorial de texto con acento institucional, sin marco ni marcador vacío. Los detalles también omiten la imagen ausente. Las tarjetas distribuyen el contenido y el enlace dentro de la cuadrícula existente.
- El gestor mantiene el selector, la vista previa y la opción «Sin imagen» al crear o editar; cambiar o retirar una portada modifica el mismo registro compartido. Las pruebas comprueban creación y edición de portadas y renderizado HTML de tarjetas y detalles con y sin imagen. Queda pendiente verificar visualmente el resultado y la carga de imágenes en navegadores y pantallas móviles; los datos siguen siendo demostrativos y temporales.

## Participantes en la gestión de torneos

- Coordinación selecciona equipos de la disciplina al crear o editar un torneo. Las altas requieren «inscripciones abiertas» y equipo activo; se conservan las participaciones retiradas y se impide retirar un equipo con partidos programados. Un torneo finalizado o cancelado no admite cambios de participantes. El guardado valida todos los cambios antes de actualizar el estado compartido: si alguno falla, tampoco se guarda parcialmente el torneo.
- La sección de participaciones muestra inscritos y partidos relacionados. Al programar un partido de torneo, los selectores ofrecen sus equipos activos inscritos; un amistoso puede no tener torneo. Se admiten partidos de ida y vuelta con localías invertidas y fechas diferentes, sin crear automáticamente una vuelta. Se mantienen las validaciones de equipos distintos, fecha, horario y duplicados, además del reporte del entrenador y la aprobación del resultado por coordinación.
- Las pruebas automatizadas cubren el flujo y las relaciones en memoria, incluidas las operaciones rechazadas y el guardado atómico. Pendiente comprobar visualmente el formulario y sus estados en móvil y validar posteriormente contratos, permisos y persistencia en backend; no se ha conectado ningún servicio real.

## Integración de torneos y partidos

- El formulario de coordinación valida equipos, lugar y fechas y muestra el resultado junto a «Guardar partido»; conserva los valores cuando existe un error. El contexto deportivo guarda el encuentro y sus identificadores compartidos, tanto para torneos como para amistosos. La publicación del partido sigue siendo independiente de la del torneo.
- Las fechas de inicio y finalización de partidos de torneo deben quedar dentro del rango de fechas civiles del torneo en `America/Chihuahua`; también se impide editar el torneo para dejar partidos existentes fuera del rango. Los amistosos no se restringen por fechas de torneos. Se mantienen las validaciones de participantes, disciplina, equipos distintos, duplicados y el flujo de reporte y aprobación de resultados.
- Deportes consulta torneos publicados y vigentes del contexto y muestra sus datos y participantes; su detalle muestra partidos publicados. El detalle público de cada equipo y los paneles de entrenador y estudiante consultan sus partidos con los mismos identificadores. El estudiante y el público sólo ven partidos publicados, sujetos a las reglas de visibilidad existentes; el entrenador consulta los de sus equipos asignados.
- Las pruebas cubren operaciones, límites de fechas, visibilidad y renderizado HTML de un torneo y un encuentro. No se ha validado visualmente en navegador ni se ha conectado el backend. Los cambios son demostrativos en memoria; verificar contratos, persistencia y permisos reales en la integración posterior.
