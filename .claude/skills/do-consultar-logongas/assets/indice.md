# Índice de los apuntes de logongas

Dirección de una página: `https://logongas.es/doku.php?id=` + la raíz de su tabla + la página. Una sección se enlaza con `#` y su título en minúsculas, sin acentos ni signos y con `_` en lugar de espacios, como `#tokens_de_sistema`.

La portada de cada módulo lista sus páginas: es la raíz + `start`.

## Índice

| Apartado | Dudas de |
|---|---|
| Diseño de interfaces (diw) | CSS, Sass, BEM, tokens, layouts, Angular y diálogos |
| Proyecto y despliegue (daw-proyecto) | Flujo de trabajo con issues, tests, arrancar y desplegar |
| Aplicaciones del proyecto | Enunciado de la fábrica y de las demás aplicaciones |
| Despliegue de aplicaciones web (daw) | Git, Docker, GitHub, servidores y HTTP |
| Curso de programación con IA (sdd) | Skills, agentes, wiki, planes y configuración |
| Otros módulos | Fechas de entrega y Sistemas Informáticos |

## Diseño de interfaces (diw)

Raíz: `clase:daw:diw:`

| Página | Mirar cuando la duda es de | Secciones | Comprobado |
|---|---|---|---|
| `diseno-web-introduccion` | Cómo centrar, alinear o espaciar, qué ancho máximo, jerarquía visual, contraste, qué letra o formato de imagen usar | Normas de diseño; Errores típicos de diseño; Contraste de colores; Experiencia de usuario; Tipografías | 2026-12-23 |
| `diseno-web-sistema-diseno` | Qué color, sombra, tamaño o tipo de botón usar; colores semánticos (principal, peligroso) y niveles de sombra | Limitar las opciones; Colores; Sombras; Tamaños; Botones | 2026-12-23 |
| `css-basico` | box-sizing, display inline o block, ocultar un elemento, reset, variables CSS | Modelo de caja; display; Reset CSS; Variables CSS | 2026-12-23 |
| `css-flex-grid` | Colocar cosas con flexbox o grid, gap, fr, minmax, áreas, empujar algo a la derecha | Flexbox; Grid | 2026-12-23 |
| `css-responsivo` | Adaptar al ancho de pantalla, rem o vw, clamp, media queries, breakpoints, tablas con scroll | Unidades; Cálculos en CSS; Tablas; CSS Media Queries; Breakpoints; Menu responsivo | 2026-12-23 |
| `css-animaciones` | transform, transition, @keyframes, animar al pasar el ratón | Transformaciones; Transiciones; Animaciones | 2026-12-23 |
| `css-drag-drop` | Arrastrar y soltar con HTML5, dataTransfer | API; dataTransfer | 2026-12-23 |
| `sass` | Variables, listas, mapas, @for, @each, mixins, funciones de color, @use y @forward | Variables; Listas; Mapas; Selector Padre; Funciones; Mixins; Condicional @if; @use; @forward | 2026-12-23 |
| `angular-material` | Instalar Angular Material, idioma y moneda, botones, iconos, tablas, error de budgets al hacer el build | Establecer el idioma y moneda; Usar Angular Material; Tablas; Límites de tamaño (budgets) | 2026-12-23 |
| `angular-material-tokens` | Cambiar el aspecto de Material, --mat-sys-*, overrides, temas | Design Tokens; System Tokens; Temas | 2026-12-23 |
| `angular-creacion-componentes` | Hacer un componente propio, input(), output(), signal(), ng-content, pipes de fecha y moneda | Personalizar el componente: input(); Limitando los valores; Eventos: output(); Datos que cambian: signal(); Filtros (pipes) | 2026-12-23 |
| `angular-atributos-componentes` | Componente sobre una etiqueta que ya existe (button[boton]), propiedad host, ViewEncapsulation | Etiqueta Host; La propiedad host; ViewEncapsulation | 2026-12-23 |
| `angular-dialogos` | Ventanas modales con MatDialog, pasar datos, servicio que abre el diálogo, confirmar con sí o no | Crear un diálogo nuevo; El marco: mlt-dialogo; Ejemplo: Confirmar | 2026-12-23 |
| `angular-estructura-carpetas` | Dónde va un componente, un servicio, un diálogo o una ruta; qué carpeta importa de cuál; rutas con loadChildren | Árbol; styles/; api/; core/; shared/; features/; Arquitectura | 2026-12-23 |
| `sistema-diseno-bem` | Cómo nombrar una clase, bloque, elemento o modificador; prefijos c-, l- y g--; errores al nombrar | BEM; Bloques y Elementos; Modificadores; Mejorando BEM con SASS; Los peligros de BEM | 2026-12-23 |
| `sistema-diseno-tokens` | Tokens de sistema y de diseño, estado privado, función, importancia y tamaño de un botón, dónde va una variable | Números mágicos; Tokens de sistema; Tokens de diseño; Añadiendo la función y la importancia; Añadiendo el tamaño; Mejorando los tokens con SASS | 2026-12-23 |
| `sistema-diseno-globales` | Clases g-- de padding, margen o letra, !important, generarlas con @each, versiones por pantalla | Utility Clases; Mejorando los globales con SASS; Globales responsivos | 2026-12-23 |
| `sistema-diseno-layout` | l-flex, l-columns, áreas, qué no puede llevar un layout | Bloque de layout con flex; Bloques de layout con grid; Reglas de Layout; Mejorando el layout con SASS | 2026-12-23 |
| `sistema-diseno-estructura-carpetas` | Carpetas de styles/, de s01_utilities a s06_global, _index.scss, dónde va un fichero SCSS | Proyecto sin Angular; Proyecto con Angular | 2026-12-23 |

## Proyecto y despliegue (daw-proyecto)

Raíz: `clase:daw:daw-proyecto:`

| Página | Mirar cuando la duda es de | Secciones | Comprobado |
|---|---|---|---|
| `tema01` | Ingeniería de arneses, ciclo de vida de un cambio, gramática de los comandos /do-…, herramientas | Un día de trabajo en el proyecto; El ciclo de vida de un cambio; La gramática de los comandos; Ejemplos de Skills | 2026-12-23 |
| `tema02` | Solo la lista de conceptos de IA. Se explican en `cursos:sdd:` | Ejercicios | 2026-12-23 |
| `tema03` | Issues, ramas y worktrees, conflictos, mensajes de commit, qué hace issue-finish, git prohibido | Issues; La skill /do-git-flow y una sección por comando | 2026-12-23 |
| `tema04` | Arrancar y desplegar en local, puertos del .env, parar procesos en Windows, borrar la base de datos | El script devops-desktop.sh; Los tres servidores; Segundo plano y log; Puertos | 2026-12-23 |
| `tema05` | Cuándo hacer spec o plan, cómo programar un CRUD con la IA, steering, Context7, Playwright y DBHub | Dos caminos; Specification; Implementation; El primer CRUD; El steering: las dos arquitecturas | 2026-12-23 |
| `tema06` | Qué tests hacer (unit, arch, api, e2e), crearlos y repararlos, reglas de calidad del código, revisión | La skill /do-test; Las reglas de calidad: k-calidad-codigo; La revisión: /do-code review | 2026-12-23 |
| `tema07` | Desplegar en producción, nginx, Dockerfile, error 502, volumen de datos, desplegar por SSH | El script devops-cloud.sh; Los tres servidores en contenedores; El repositorio de despliegue; Lanzar el despliegue | 2026-12-23 |
| `tema08` | Resumen del flujo por issue, tabla de comandos, lista de comprobación de la 2ª evaluación | El flujo, en pasos; Los comandos de tests, sin skill; Listo para la 2ª evaluación | 2026-12-23 |

## Aplicaciones del proyecto

Raíz: `clase:daw:daw-proyecto:aplicaciones:`

| Página | Mirar cuando la duda es de | Secciones | Comprobado |
|---|---|---|---|
| `start` | Qué hace cada una de las 5 aplicaciones y cómo se comunican | El negocio; Comunicación entre aplicaciones | 2026-12-23 |
| `fabrica` | **Nuestra aplicación**: despiece, materiales y stock, planta, estados del pedido, compras, facturas, pantallas | Usuarios; Entidades de negocio; Ciclo de vida del pedido; Cliente; Trabajador; Pantallas; Integraciones; Planta de la fábrica | 2026-12-23 |
| `provincias-municipios` | Código INE, elegir provincia y municipio, qué lleva una dirección, su mantenimiento, carga con Flyway | Las tres tablas; Una dirección; Mantenimiento; Los datos: carga con Flyway | 2026-12-23 |
| `requisitos-no-funcionales` | Contenedores, tecnologías obligatorias, X-API-Key, validar en el backend, tests que deben pasar | Las piezas de cada aplicación; Requisitos | 2026-12-23 |
| `rabbitmq` | Leer y enviar mensajes, @RabbitListener, nombre de la cola, conversor JSON, RabbitMQ en local | La configuración; El conversor a JSON; Leer de una cola; Enviar a una cola | 2026-12-23 |
| `tienda` | Carrito, descuentos, pago en 1 o 2 plazos, facturas y albaranes de la Tienda | Ciclo de vida del pedido; Cliente; Trabajador; Integraciones | 2026-12-23 |
| `proveedores` | Stock y pedidos del Proveedor, pago y envío | Ciclo de vida del pedido; Cliente; Trabajador; Integraciones | 2026-12-23 |
| `transporte` | Precio y plazo de un envío, zonas, seguimiento | Ciclo de vida del pedido; Cliente; Trabajador; Integraciones | 2026-12-23 |
| `banco` | Cuentas, transferencias, retenciones, API key del Banco | Entidades de negocio; Cliente; Trabajador; Integraciones | 2026-12-23 |
| `visa` | Pagar con tarjeta: retener, cargar, abonar, motivos de denegación | Ciclo de vida del pago; Integraciones | 2026-12-23 |

## Despliegue de aplicaciones web (daw)

Raíz: `clase:daw:daw:`

| Página | Mirar cuando la duda es de | Secciones | Comprobado |
|---|---|---|---|
| `tema01` | Git básico: deshacer commits, stash, pull o fetch, .gitignore | Estados de un fichero; Borrado de commits; Deshacer commits; Stash | 2026-12-23 |
| `tema02` | Ramas, worktrees, merge --squash, rebase, conflictos | Worktrees; Merge; Usos de Merge; Conflictos; Recetas | 2026-12-23 |
| `tema03` | Imágenes y contenedores de Docker, run, exec, logs, volúmenes | Gestión de Imágenes; Gestión de Contenedores | 2026-12-23 |
| `tema04` | Escribir un Dockerfile, RUN o CMD, build en varias etapas | Estructura Básica del Dockerfile; Ejemplo: Ejecutar app java; Multiples imagenes | 2026-12-23 |
| `tema05` | compose.yaml, up, down, reconstruir imágenes, caché del build | Estructura Básica; Comandos Básicos de Docker Compose; Reconstruir las imágenes | 2026-12-23 |
| `tema06` | Redes entre contenedores, nginx-proxy, VIRTUAL_HOST, fichero hosts | Gestión de Redes; Proxy con Nginx; El fichero hosts | 2026-12-23 |
| `tema07` | GitHub Actions, secretos, runner propio, desplegar por SSH | Workflows; Runners | 2026-12-23 |
| `tema08` | gh: issues, etiquetas, tablero de Projects | Instalación; GitHub Projects | 2026-12-23 |
| `tema09` | SSH, SFTP, scp | Contenidos; Material | 2026-12-23 |
| `tema10` | Configurar Apache o nginx, servidores integrados | Servidores Web externos; Servidores web integrados | 2026-12-23 |
| `tema11` | Qué código de estado HTTP devolver, métodos, cabeceras, REST | Cabeceras HTTP; Estados HTTP; Métodos; REST | 2026-12-23 |
| `tema12` | JavaDoc, JSDoc, Swagger, diagramas UML | Contenidos; Material | 2026-12-23 |
| `tema13` | Qué es desplegar, IAAS, PAAS y SAAS, escalabilidad | Conceptos; Tareas de Automatización del despliegue | 2026-12-23 |

## Curso de programación con IA (sdd)

Raíz: `cursos:sdd:`. Sin secciones: solo se conoce su título, por la portada.

| Página | Mirar cuando la duda es de | Secciones | Comprobado |
|---|---|---|---|
| `09-skills-agentes-subagentes` | Elegir entre skill `k-`, agente `do-` y subagente, cómo se nombran, cuándo lanzar un subagente | Lo que hacemos nosotros: tres tipos; Subagente; Por qué los subagentes van dentro del agente | 2026-12-23 |
| `10-creando-skills` | Escribir o revisar un skill: carpetas, índice, frase de entrada, `$ARGUMENTS`, Outline, STOP y ERROR, checklist, formato de salida | Estructura de carpetas y ficheros; El índice; El SKILL.md de cada tipo; Argumentos de entrada; Formato de salida; Quick Guidelines | 2026-12-23 |
| `08-skills-agentes` | Campos del frontmatter de un skill | — | 2026-12-23 |
| `21-evaluacion-skills` | Probar un skill, carpeta `evals/` | — | 2026-12-23 |
| `02-conceptos-basicos` | Conceptos básicos de la IA | — | 2026-12-23 |
| `03-opencode` | OpenCode | — | 2026-12-23 |
| `04-claude-code` | Claude Code | — | 2026-12-23 |
| `05-herdr` | herdr | — | 2026-12-23 |
| `06-orca` | Orca | — | 2026-12-23 |
| `07-agents-md` | AGENTS.md y memoria del proyecto | — | 2026-12-23 |
| `11-mcp` | Servidores MCP | — | 2026-12-23 |
| `12-ingenieria` | Prompts, contexto, arneses, bucles y grafos | — | 2026-12-23 |
| `13-patrones-agenticos` | Patrones agénticos | — | 2026-12-23 |
| `14-test-e2e` | Tests e2e con Playwright | — | 2026-12-23 |
| `14-test-e2e-bombadil` | Tests e2e con Bombadil | — | 2026-12-23 |
| `15-formateadores` | Formateadores de código | — | 2026-12-23 |
| `15-test-arquitectura` | Tests de arquitectura | — | 2026-12-23 |
| `16-herramientas-deterministas` | Herramientas deterministas | — | 2026-12-23 |
| `19-spec-driven-development` | Spec-driven development | — | 2026-12-23 |
| `20-kiro` | Kiro | — | 2026-12-23 |
| `agents_plans` | Planes, carpeta `agents_plans/` | — | 2026-12-23 |
| `agents_wiki` | Wiki del proyecto, carpeta `agents_wiki/` | — | 2026-12-23 |
| `configuracion` | `agents.config.json` | — | 2026-12-23 |
| `just` | Recetas de just | — | 2026-12-23 |
| `presentacion` | Cómo se programa con IA | — | 2026-12-23 |
| `opinion` | Opinión: la factoría la crea uno mismo | — | 2026-12-23 |

## Otros módulos

Solo su portada, comprobada el 2026-12-23:

- `clase:daw:proyecto:start`: fechas de los sprints, entregas y presentaciones, y repositorios de los equipos.
- `clase:daw:si:start`: temario de Sistemas Informáticos.
