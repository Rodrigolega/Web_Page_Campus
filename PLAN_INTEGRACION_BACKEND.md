# Campus Hub — mapa de integración frontend/backend

Fecha: 8 de diciembre de 2026. Este plan es una revisión estática de los dos repositorios; no demuestra que los servicios estén desplegados o que las operaciones funcionen con datos reales. No se iniciaron servicios ni se probaron contratos de extremo a extremo.

## Conclusiones y criterio

El gateway federado ofrece una base para identidad, parte de Académico, equipos, eventos, espacios y auditoría. El producto web contiene flujos más amplios que esos contratos: asistencia por sesión, gestión completa de becas, torneos y partidos, favoritos, editorial y tienda requieren trabajo adicional. Se conservarán las pantallas, navegación, estilos y experiencia actuales; la capa de integración deberá adaptar los contratos y señalar explícitamente las capacidades aún no conectadas. Nunca se deben presentar resultados demo como confirmaciones de operaciones reales.

La auditoría previa del backend es una referencia histórica, no el contrato vigente: el código actual incluye planes académicos, permisos específicos de coordinador y `registrarAcceso` para QR. No se verificó el estado real del despliegue ni de Neo4j.

**Compatibilidad**: completa = las operaciones existentes cubren la capacidad concreta indicada, sujeta a pruebas de integración; parcial = cubren solo parte del flujo o existe una diferencia de datos/permisos; inexistente = no se encontró contrato que implemente la capacidad. Un campo que no devuelve el backend no se completa silenciosamente con datos de ejemplo.

## A. Mapa del frontend

`App.jsx` conserva navegación y sesión en estado React; `main.jsx` monta el proveedor compartido. No hay enrutador de pantallas. `Navbar`, `MainContent`, `PublicPages`, `Opportunities`, `Sports`, `Shop` y `Editorial` componen Inicio, Noticias, Deportes, Tienda y Eventos. `AuthenticatedArea` y `RoleWorkspace` conservan las vistas de rol. `DemoContext.jsx` mantiene en memoria eventos y asistentes, estudiantes, grupos, calificaciones y asistencia, equipos, torneos, partidos, favoritos, horas, noticias, usuarios y pedidos; distintas pantallas leen y modifican esa misma fuente. `publicContent.js`, `academicDemo.js`, `sportsDemo.js`, `sportsAdmin.js`, `editorialDemo.js`, `shopDemo.js`, `usersDemo.js`, `workspacesDemo.js` y `roleOperationsDemo.js` aportan datos y reglas demo. El cliente `src/services/api.js` usa `VITE_API_URL` y lee `token` de `localStorage`, pero no participa en el login demo ni normaliza errores GraphQL.

| Pantalla o rol | Datos consumidos y lecturas necesarias | Escrituras y componentes demo |
| --- | --- | --- |
| Público: Inicio, Noticias, Deportes, Eventos, Tienda | Noticias publicadas, eventos, equipos, torneos, partidos, resultados, productos y variantes; búsquedas, filtros y detalle. | Inscripción y pedido requieren identidad; `PublicPages`, `Sports`, `Shop`, `Opportunities` y `DemoContext`. |
| Acceso y registro | Identidad, rol y sesión; formularios en `Login` y `Register`. | Login, registro y cierre; el acceso actual selecciona identidad demo. |
| ESTUDIANTE | Perfil, carrera, materias, horario, calificaciones, faltas/asistencia, eventos propios, horas, favoritos, equipos y pedidos. | Inscribirse/cancelar, seguir equipos y crear pedidos; `SharedStudent`, `Sports`, `Orders`, `AuthenticatedArea`. |
| PROFESOR | Grupos, materias, alumnos, horario, calificaciones y asistencia. | Registrar/editar notas y asistencia, proponer noticias; `AcademicOverview`, `RoleOperations`, `Editorial`. |
| ENTRENADOR | Equipos asignados, inscritos, plantillas, prácticas, asistencia, competiciones y resultados. | Editar plantilla demo, asistencia y reportar marcador; `SportsAdmin`, `Sports`, `RoleOperations`. |
| COORDINADOR | Eventos, asistentes, inscripciones, torneos, calendario y reportes. | Gestionar eventos y estados, organizar torneos/partidos y aprobar resultados; `RoleOperations`, `SportsAdmin`, `Sports`. |
| BECARIO | Beneficiarios, actividades, inscripciones, asistencia, horas e historial. | Confirmar asistencia y registrar, validar o rechazar horas; `SharedScholarships` en `SharedStudent`. Es el responsable de becas, no el beneficiario. |
| ADMIN | Usuarios y roles, asignaciones, equipos, espacios, eventos, auditoría, módulos, pedidos y editorial. | Administración de los datos disponibles, estados de pedidos y publicación; `AcademicAssignments`, `SportsAdmin`, `RoleOperations`, `Orders`, `Editorial`; algunas listas son genéricas y locales. |

## B. Backend y contratos observados

El gateway de `Proyecto/gateway/src/index.js` compone Seguridad, Académico, Deportes, Mapa y Auditoría mediante Apollo Federation. GraphQL es la opción común para la web; existen adaptadores REST concretos para clientes móviles, que ejecutan operaciones GraphQL por el mismo servidor. No se debe inferir que todas las operaciones tengan una ruta REST.

| Servicio | Entidades y operaciones implementadas en esquema y resolvers | Persistencia y comunicación |
| --- | --- | --- |
| Seguridad | `Usuario`, `Rol`, `Coordinador`, `Permiso`; `registrarUsuario`, `login`, `logout`, `verUsuario`, `allUsuarios`, `roles`, `cambiarRolUsuario`, `crearRol`, `coordinadores`, `misPermisos`, `cambiarPermisosCoordinador`, `estudiantes`, `profesores`, `entrenadores`, `menuUsuario`, `validarAccesoRuta`. | MongoDB; Redis sesiones; Neo4j roles/rutas/permisos; RabbitMQ. |
| Académico | `Carrera`, `Materia`, `Periodo`, `PlanAcademico`, `PerfilAcademico`, `AsignacionMateria`, `Inscripcion`, `Calificacion`, `Falta`, `Examen`, horas y `SesionHorario`. Queries y mutations detalladas en la matriz; planes y periodos tienen operaciones de administración. | MongoDB y Redis para horarios; consulta a Seguridad para identidad/permisos; RabbitMQ. |
| Deportes | `Equipo`, `Practica`, `InscripcionEquipo`, `Evento`, `RegistroEvento`, `TicketQR`, `AccesoEvento`; consultas y mutations de equipo, eventos, inscripción, QR y acceso. | MongoDB; consulta a Seguridad y Académico; RabbitMQ. No se encontraron entidades de torneo/partido/resultado/favorito. |
| Mapa | `Espacio`, coordenadas; `espacio`, `espacios`, `crearEspacio`, `activarEspacio`, `desactivarEspacio`. | MongoDB, Redis y RabbitMQ. |
| Auditoría | `LogTransmision`; `buscarLogsAuditoria(limite, tipoEvento, fecha)`. | RabbitMQ y ScyllaDB. |

El login devuelve `AuthPayload { token, usuario }`; el JWT contiene identidad, rol y `jti`, y la sesión Redis tiene duración configurada en código de una hora. El gateway verifica token y sesión, y consulta Neo4j para mutations; cada servicio comprueba adicionalmente rol, propiedad y permisos en sus resolvers/casos de uso. Queries no pasan por el control central de mutations. El registro público crea `ESTUDIANTE`; `ADMIN` puede registrar otro rol. `COORDINADOR` existe y necesita el permiso `ACADEMICO` o `DEPORTES` para las operaciones correspondientes; `misPermisos` proporciona esos permisos. `BECARIO` registra horas becarias para estudiantes; no es el beneficiario. Las reglas de gestión de eventos permiten varios roles y no son equivalentes a los permisos de gestión deportiva.

Comunicación y configuración observadas: el gateway usa `JWT_SECRET`, `REDIS_URL`, `NEO4J_URI`, `NEO4J_USER`, `NEO4J_PASSWORD`, `RABBITMQ_URL`, `PORT_GATEWAY`, `TRUST_PROXY`, `NODE_ENV` y las URL `SEGURIDAD_URL`, `ACADEMICO_URL`, `DEPORTES_URL`, `MAPA_URL`, `AUDITORIA_URL`. Los servicios emplean según corresponda `INFRASTRUCTURE_MODE`, `MONGODB_URI`, `REDIS_URL`, `RABBITMQ_URL`, `JWT_SECRET`, `SCYLLADB_CONTACT_POINTS`, `SCYLLADB_PORT`, `PORT_*`, `HORARIO_TTL_SECONDS`, `REDIS_CACHE_TTL_SECONDS` y URL internas. Son nombres observados, no una afirmación de que todos sean obligatorios en todos los modos. El Compose local declara MongoDB, Redis Stack, Neo4j, ScyllaDB y RabbitMQ con volúmenes; verificar requisitos y valores por ambiente sin publicar secretos.

## C. Matriz de compatibilidad

| Funcionalidad / rol | Lectura y escritura necesarias | Operación real y servicio | Compatibilidad | Adaptación frontend | Desarrollo backend y riesgos/dependencias |
| --- | --- | --- | --- | --- | --- |
| Acceso, registro, cierre: todos | Autenticar, obtener identidad, cerrar. | Seguridad: `login`, `registrarUsuario`, `logout`, `verUsuario`. | Completa para operación básica | Sustituir selector por sesión real, adaptar nombres/roles y manejar expiración. | Sin refresh expuesto en esquema; validar 401, revocación, Redis y UX. |
| Roles y permisos: ADMIN | Consultar usuarios/roles y cambiar rol/permisos. | Seguridad: `allUsuarios`, `roles`, `cambiarRolUsuario`, `coordinadores`, `cambiarPermisosCoordinador`, `misPermisos`. | Parcial | Mostrar permisos reales y estados de error; preservar presentación. | No hay editor genérico de permisos de todos los roles ni configuración de módulos. Cambiar rol propio está prohibido. |
| Perfil y carrera: ESTUDIANTE | Leer usuario, carrera, semestre; ADMIN asigna carrera. | Seguridad: `verUsuario`; Académico: `perfilAcademico`, `asignarCarrera`, `carrerasDeAlumnos`. | Parcial | Componer usuario/perfil/carrera por ID; respetar ausencia de perfil. | `asignarCarrera` es ADMIN o coordinador con `ACADEMICO`; verificar datos y no asumir edición propia. |
| Materias y horario: ESTUDIANTE | Consultar materias inscritas y horario por periodo. | Académico: `periodos`, `asignaciones`, `inscripciones`, `miHorario`, `horarioAlumno`. | Parcial | Unir por IDs y traducir horario semanal al formato visual. | Confirmar equivalencia entre plan, asignación, inscripción y horario con datos reales. |
| Grupos y alumnos: PROFESOR | Listar asignaciones propias y alumnos por grupo. | Académico: `asignaciones`, `inscripciones(alumnoId)`. | Parcial | Usar asignaciones del actor; no inventar lista de alumnos. | Falta consulta pública de inscritos por asignación/grupo; un profesor consulta inscripciones de alumno conocido solo en sus asignaciones. |
| Calificaciones y faltas: ESTUDIANTE/PROFESOR | Consultar por alumno/grupo; registrar y editar. | Académico: `calificaciones`, `registrarCalificacion`, `faltas`, `registrarFalta`. | Parcial | Resolver primero `inscripcionId`; expresar carga/errores. | No se encontró edición/sustitución de notas o faltas ni listado grupal; profesor debe ser dueño de asignación. |
| Asistencia académica: ESTUDIANTE/PROFESOR | Leer y actualizar asistencia por alumno y sesión fechada. | Académico: `Falta` y `registrarFalta` cubren solo faltas. | Parcial | Conservar UI y separar datos aún no conectados. | Crear contrato de sesión fechada y asistencia, unicidad e historial. `SesionHorario` es bloque semanal, no sesión impartida. |
| Catálogos y planes: COORDINADOR/ADMIN | Leer/crear carreras, materias, periodos y planes; gestionar materias del plan. | Académico: `carreras`, `materias`, `periodos`, `planesAcademicos`, `planAcademico`, `crearCarrera`, `crearMateria`, `crearPeriodo`, `actualizarPeriodo`, `eliminarPeriodo`, `crearPlanAcademico`, `actualizarPlanAcademico`, `eliminarPlanAcademico`, `agregarMateriaAPlan`, `actualizarMateriaDePlan`, `quitarMateriaDePlan`, `actualizarLimiteMaterias`. | Parcial | Adaptar listas y formularios sin alterar diseño. | ADMIN o coordinador con `ACADEMICO`; validar diferencias entre plan y grupos de la UI. |
| Asignar profesor a grupo: ADMIN | Consultar grupos y profesores y cambiar asignación. | Académico: `crearAsignacionMateria`, `actualizarMateriaDePlan`; Seguridad: `profesores`. | Parcial | Distinguir asignación y materia de plan; no equiparar IDs. | No se encontró mutation general de edición de `AsignacionMateria`; definir equivalencia funcional antes de cambiar profesor. |
| Equipos públicos | Listar, filtrar y ver detalle sin sesión. | Deportes: `allEquipos`, `verEquipo`. | Parcial | Adaptar `deporte`, `categoria`, `fotoUrl`, `entrenadorId`; mantener pantalla y filtros. | Lecturas exigen sesión; acordar contrato público. Faltan campos demo como descripción, publicación, temporada y múltiples entrenadores. |
| Equipos: ADMIN/COORDINADOR | Crear/editar equipos, cupos y entrenadores. | Deportes: `registrarEquipo`, `actualizarEquipo`, `eliminarEquipo`, `actualizarCupo`, `asignarEntrenador`, `quitarEntrenador`; Seguridad: `entrenadores`. | Parcial | Transformar categorías/campos y conservar controles. | Coordinador necesita `DEPORTES`; el modelo admite un entrenador asignado, no arreglo; reconciliar discrepancia con permisos demo. |
| Inscripción deportiva: ESTUDIANTE | Alta, baja y estado propio. | Deportes: `inscribirseEnEquipo`, `darseDeBajaDeEquipo`, campo `estoyInscrito`. | Completa para alta/baja propias | Mapear formulario y refrescar equipo/cupo. | Solo rol directo ESTUDIANTE para alta; validar matrícula mediante Seguridad y carrera por nombre mediante Académico. |
| Plantilla y práctica: ENTRENADOR | Consultar jugadores, fichas, prácticas y asistencia; gestionar equipos asignados. | Deportes: `inscritosDeEquipo`, `registrarPractica`, campo `Equipo.practicas`. | Parcial | Adaptar inscritos y prácticas sin atribuir campos inexistentes. | Falta ficha/posición, edición de plantilla y asistencia deportiva; se debe verificar o implementar propiedad de equipo al registrar práctica. |
| Torneos, partidos, resultados y favoritos: público/ESTUDIANTE/ENTRENADOR/COORDINADOR | Consultar y filtrar, favoritos propios, programar, reportar y aprobar. | Ninguna operación encontrada. | Inexistente | Preservar experiencia demo aislada y etiquetada hasta disponer de contratos. | Modelar torneos, participantes, partidos, resultado/reportes y favoritos; acordar permisos y publicación con backend. |
| Eventos: público/COORDINADOR/ADMIN | Listar, crear, editar, publicar/cancelar y gestionar inscripción. | Deportes: `eventos`, `evento`, `capacidadDeEvento`, `crearEvento`, `registrarAsistente`, `registrosDeEvento`. | Parcial | Adaptar título, sede, categoría, fecha y capacidad; conservar las pantallas. | Lectura exige sesión; no hay edición general ni cancelación. Lista de asistentes solo creador o ADMIN; no coincide necesariamente con coordinador general. |
| Mis eventos y asistencia: ESTUDIANTE/BECARIO | Inscribirse/cancelar, consultar propios y confirmar asistencia para horas. | Deportes: `registrarAsistente`, `crearQR`, `registrarAcceso`. | Parcial | Distinguir ticket y estado de inscripción; no marcar asistencia sin confirmación real. | `registrarAsistente` guarda nombre/correo y `usuarioId` nulo; faltan consulta propia y cancelación. Escaneo existe para creador gestor o ADMIN. |
| Credencial QR: ESTUDIANTE | Credencial personal verificable. | Deportes: `crearQR`, `registrarAcceso` para evento. | Parcial | No representar pase de evento como credencial general. | Acordar contrato institucional de credencial y seguridad; los QR actuales dependen de evento. |
| Becas y horas: BECARIO/ESTUDIANTE | Beneficiarios, asistencia, registrar, validar/rechazar, historial y total. | Académico: `registrarHorasBecarias`. | Parcial | Conservar flujo demo explícitamente identificado hasta completar contratos. | El registro acepta alumno, periodo, horas y concepto; faltan consultas, beneficiarios, responsable/actividad y estados de validación. Solo BECARIO o ADMIN registran. |
| Espacios: ADMIN | Consultar, crear, editar y activar/desactivar. | Mapa: `espacio`, `espacios`, `crearEspacio`, `activarEspacio`, `desactivarEspacio`. | Parcial | Mapear tipo, edificio, piso y coordenadas. | Falta edición general; referencias `ubicacionId` entre servicios requieren verificación. |
| Auditoría: ADMIN | Consultar actividad y filtros. | Auditoría: `buscarLogsAuditoria`. | Parcial | Adaptar fecha/tipo/límite y detalle; no afirmar cobertura completa. | Fallos de ScyllaDB pueden devolver lista vacía; acordar señal de indisponibilidad. |
| Noticias y editorial | Listar, proponer, aprobar, publicar y gestionar imágenes. | Ninguna operación encontrada. | Inexistente | Conservar demostración identificada y sus pantallas. | Diseñar entidades, publicación, medios, persistencia y autorización. |
| Tienda y pedidos | Catálogo, variantes, pedido y seguimiento. | Ninguna operación encontrada. | Inexistente | Mantener experiencia demo separada de transacciones reales. | Diseñar catálogo, pedido, estados y precios; inventario/pagos son decisiones adicionales. |

## D. Estrategia propuesta

La estructura siguiente es una **propuesta de organización**, no archivos ya existentes ni contratos nuevos:

```text
src/services/
  transport/       # fetch, sesión y normalización HTTP/GraphQL
  operations/      # documentos GraphQL comprobados por dominio
  adapters/        # respuesta y entrada <-> modelos de vista
  repositories/    # interfaz por dominio; implementaciones real y demo
```

1. Mantener componentes y estilos. Introducir repositorios por dominio y un proveedor de datos con una fuente explícita por módulo; conservar `DemoProvider` y sus funciones para modo demostración, sin mezclar identificadores ni resultados demo con datos reales. En modo real, una operación ausente o fallida muestra estado no disponible/error; jamás hace fallback silencioso a éxito demo. Las funcionalidades aún no implementadas siguen disponibles en una experiencia demo identificada, sin simular escritura real.
2. El transporte central recibe URL de `VITE_API_URL`, adjunta `Bearer` solo para sesión real y trata red, HTTP y `errors` de GraphQL —incluso HTTP 200 y respuestas con datos parciales— como resultados diferenciados. Mapear `UNAUTHENTICATED`, `FORBIDDEN`, errores de validación, conflicto y servicio indisponible sin filtrar detalles internos; mantener datos de formulario ante error.
3. Construir un estado de sesión real a partir de `login.usuario` y token. Normalizar roles mayúsculos del backend frente a identificadores minúsculos de UI; obtener permisos de coordinador con `misPermisos` y no atribuir permisos a partir de navegación. Manejar expiración, logout e invalidación de datos sensibles. No existe refresh en el esquema observado; definir duración y política de almacenamiento antes de implementar, considerando los riesgos de `localStorage` actual.
4. Crear adaptadores puros y probados: `Usuario`/`PerfilAcademico`, asignación/inscripción/calificación, equipo/inscrito, evento/registro/ticket, espacio y log. Conservar IDs como cadenas opacas: `usuarioId`, `alumnoId` y `profesorId` académicos usan ObjectId, Deportes usa cadenas y los eventos tienen ID de cliente separado de `_id`. Validar faltantes y no unir por nombres. Mapear fechas y zona horaria explícitamente; `Periodo` y eventos no comparten necesariamente formato.
5. Configurar dirección del gateway por ambiente mediante la variable existente `VITE_API_URL`; evitar secretos en variables `VITE_` porque llegan al navegador. Mantener URLs internas y credenciales solo en backend. Verificar CORS y selección de origen al probar realmente.

## E. Etapas y pruebas sin Azure

| Orden | Entrega y dependencias | Local / Azure |
| --- | --- | --- |
| 0 | Confirmar contratos vigentes, infraestructura, fuentes de datos, semillas Neo4j e IDs; comparar la auditoría histórica con código. | Local con infraestructura aislada y datos de prueba; no requiere Azure. No se ha ejecutado. |
| 1 | Transporte, errores, login/registro/logout, permisos y pruebas de seis roles; conservar navegación. | Pruebas unitarias con transporte simulado y luego gateway local con MongoDB, Redis y Neo4j de prueba. |
| 2 | Catálogos y perfil, planes/horarios, calificaciones disponibles; verificar profesor y alumno. | Local con los subgrafos y dependencias indicadas por Compose; comprobar la composición real. |
| 3 | Equipos, inscripción, eventos, QR y espacios; resolver política de lectura pública y permisos por recurso. | Local con datos desechables y servicios completos; probar también errores y aislamiento entre usuarios. |
| 4 | Diseñar e implementar backend faltante: asistencia, becas, alumnos por grupo, torneos/partidos/favoritos y edición de eventos, con contratos y permisos acordados. | Desarrollo y pruebas locales; pruebas de concurrencia e integridad en entorno aislado. |
| 5 | Diseñar noticias, tienda y pedidos según prioridad del producto, preservando los flujos actuales. | Local; dependencias institucionales por definir. |
| 6 | Validación en entorno destino: configuración, dominio, TLS, CORS, secretos, servicios, monitoreo y pruebas con datos autorizados. | Solo requiere Azure si es el entorno destino elegido; ninguna etapa previa depende por principio de Azure. Costos y acceso deben acordarse antes de usarlo. |

Cada entrega debe incluir pruebas de adaptadores, errores HTTP/GraphQL y permisos; pruebas con gateway real para identidad y relaciones; y recorridos visuales de escritorio/móvil de las pantallas preservadas. Probar estados vacíos, expiración, rechazo y desconexión, así como cambio de rol sin mezclar fuentes. Las pruebas demo existentes no prueban persistencia o autorización del servidor.

## Riesgos y decisiones pendientes

- Resolver si equipos y eventos serán públicos sin sesión: actualmente ambos exigen actor en Deportes.
- Validar integridad de IDs y relaciones entre MongoDB de Seguridad, Académico y Deportes; no existe garantía de integridad referencial entre servicios. En eventos, el registro estático por nombre/correo puede no tener `usuarioId`.
- El gateway comprueba RBAC en Neo4j y cierra mutations desconocidas; las semillas JavaScript actuales incluyen eventos y QR, pero `init-rbac.cql` no refleja todas las operaciones. Verificar el grafo realmente aplicado.
- La autorización de coordinación consulta Seguridad para permisos y depende de su disponibilidad. El token contiene un rol; no confundir herencia del grafo con permisos de negocio adicionales.
- `registrarPractica` verifica rol de entrenador/administrador; no se observó comprobación de pertenencia al equipo en ese camino. Definir y verificar la regla antes de usarla desde la web.
- La consulta de auditoría devuelve vacío también ante indisponibilidad; contemplar corrección de contrato o señal observable antes de presentar ausencia de eventos como certeza.
- No se inspeccionaron datos reales, no se ejecutaron pruebas ni se verificaron composición federada, configuraciones efectivas o contratos desplegados. Las afirmaciones son sobre archivos revisados.

## Archivos consultados

Frontend: `PROJECT_CONTEXT.md`, `README.md`, `package.json`, `src/App.jsx`, `src/main.jsx`, `src/services/api.js`, `src/data/DemoContext.jsx`, `authDemo.js`, `academicDemo.js`, `workspacesDemo.js` y componentes `AuthenticatedArea.jsx`, `RoleWorkspace.jsx`, `AcademicAssignments.jsx`, además del inventario de componentes/datos.

Backend: `AUDITORIA_COMPATIBILIDAD_FRONTEND_BACKEND.md`, `Docker/docker-compose.yml`, `Proyecto/gateway/src/index.js`, `authentication.js`, `rbac-neo4j.js`, esquemas y resolvers de los cinco servicios, `academico-service/src/domain/authorization.js`, `academic-use-cases.js`, modelos/repositorios, `deportes-service/src/domain/authorization.js`, casos de eventos/acceso e inscripciones y modelos, `seguridad-service/src/domain/authorization.js`, semillas `neo4j-routes.js` y `neo4j-role-hierarchy.js`, `mapa-service` y `auditoria-service` (esquemas y resolvers), e inventario de pruebas y configuración. La evidencia corresponde al código local, no a un despliegue.
