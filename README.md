# TurnoExtraAngular 🎲

Proyecto académico desarrollado para la asignatura **Desarrollo Full Stack II (DSY2202)** de Duoc UC.

**Estudiante:** Daniel Alarcón\
**Evaluación:** Final Transversal — integración de las tres experiencias\
**Semana:** 9\
**Framework:** Angular 22

## Descripción

**TurnoExtra** es una tienda ficticia de juegos de mesa que permite explorar categorías, consultar el detalle de cada juego y registrarse, iniciar sesión, editar su perfil y realizar compras simuladas. El administrador puede crear, editar y eliminar juegos, gestionar stock y restaurar los datos de ejemplo.

El proyecto nació en la Experiencia 1 con HTML5, CSS3, Bootstrap y JavaScript. Durante la Experiencia 2 se migró a Angular, organizando la interfaz mediante componentes reutilizables, modelos TypeScript y navegación con Angular Router.

La entrega de Semana 7 incorpora consumo HTTP mediante servicios Angular: estadísticas desde un JSON local, una agenda de eventos desde un JSON remoto en GitHub Pages y conversión informativa de CLP a USD con la API de indicadores.cl. Incluye estados de carga, errores recuperables, validación de respuestas y pruebas HTTP. Se conservan los formularios reactivos, las cuentas y roles, el carrito, el pago simulado y el diseño responsive de las semanas anteriores.

**Estado actual:** Semana 9 — preparación de la Evaluación Final Transversal sobre TurnoExtra completo. Se conserva la aplicación de Semana 8 con CRUD, compra simulada, restauración y Docker Compose. El último resultado funcional registrado es de 137 pruebas aprobadas el 8 de diciembre de 2026; esta actualización documental no representa una nueva ejecución de pruebas.

La Semana 8 incorpora un backend educativo JSON Server 0.17.4, operaciones CRUD persistentes y ejecución local con Docker Compose. Consulta [la guía de entrega de Semana 9](ENTREGA_SEMANA_9.md) para iniciar el proyecto y preparar los enlaces del AVA.

La entrega final incluye [LIBRERIAS.txt](LIBRERIAS.txt), con versiones y funciones de las dependencias, y la carpeta `documentation/` generada por Compodoc. Esta carpeta se incluye en el ZIP aunque continúe excluida de Git. Los apartados de semanas anteriores se mantienen como antecedentes.

## Tecnologías y herramientas

- Angular 22 y Angular Router.
- TypeScript 6, HTML5 y CSS3.
- Bootstrap 5.3.
- Reactive Forms, Signals, HttpClient y RxJS.
- JSON local, JSON remoto y API REST externa de indicadores.cl.
- JSDoc y Compodoc 2.0.0 para documentación técnica.
- Jasmine, Karma y utilidades de pruebas de Angular.
- Node.js 24 y npm.
- JSON Server 0.17.4, Docker Compose y NGINX.
- Git, GitHub, GitHub Actions y GitHub Pages.
- Trello para organizar actividades y Visual Studio Code para desarrollo.

## Funcionalidades implementadas

### Navegación

Angular Router permite cambiar de página sin recargar la aplicación completa.

| Ruta | Contenido |
| --- | --- |
| `/` | Inicio y acceso a categorías |
| `/estrategia` | Juegos de estrategia |
| `/familiares` | Juegos familiares |
| `/creatividad` | Juegos de creatividad |
| `/fiesta` | Juegos de fiesta |
| `/juegos/:id` | Detalle dinámico y conversión informativa CLP → USD |
| `/eventos` | Agenda pública de actividades ficticias desde JSON remoto |
| `/registro` | Registro de cuentas cliente |
| `/login` | Inicio de sesión |
| `/recuperar` | Recuperación local simulada |
| `/perfil` | Edición de perfil; requiere sesión |
| `/carrito` | Productos, cantidades y total |
| `/pago` | Compra simulada; requiere sesión |
| `/admin` | CRUD de juegos, restauración de ejemplos y estadísticas ficticias; exclusivo de administradores |
| `/sin-acceso` | Mensaje de acceso restringido |

Por ejemplo, `/juegos/wingspan` y `/juegos/kurruf` utilizan el mismo componente y muestran información distinta según el identificador de la URL. Un identificador de juego desconocido muestra **«Juego no encontrado»** con un enlace al inicio. Las demás rutas desconocidas redirigen al inicio.

### Catálogo y detalle de juegos

El catálogo inicial contiene **12 juegos distribuidos en cuatro categorías**. La fuente operativa es `data/db.json`, administrada por JSON Server. Los metadatos de categorías permanecen en `data/categorias.ts`; `data/juegos.ts` conserva la referencia inicial para pruebas y selección de portadas, pero ya no alimenta el catálogo del cliente.

Las tarjetas muestran nombre, descripción, portada, precio en pesos chilenos, ofertas cuando corresponden y disponibilidad. Cada tarjeta incluye un enlace **«Ver detalles»** y un botón para agregar el juego al carrito de demostración.

La página de detalle presenta:

- Portada y descripción del juego.
- Categoría y enlaces de navegación.
- Precio actual, precio anterior y porcentaje de descuento cuando existe una oferta.
- Disponibilidad y botón desactivado si no hay stock.
- Contador del carrito y último juego agregado.
- Consulta opcional de referencia en USD, con fecha y fuente; la compra se mantiene en CLP.
- Enlace para volver a la categoría correspondiente.

El componente observa los parámetros de la ruta y utiliza una señal para actualizar la vista al cambiar de juego, incluso cuando Angular reutiliza la misma instancia.

### Componentes reutilizables

| Componente | Responsabilidad |
| --- | --- |
| `Header` | Encabezado, navegación y menú móvil |
| `Footer` | Pie de página |
| `Inicio` | Presentación y categorías generadas desde los datos |
| `Categoria` | Catálogo dinámico para las cuatro categorías |
| `TarjetaJuego` | Presentación de un juego y emisión del evento de agregar al carrito |
| `PrecioJuego` | Formato de precios y cálculo de descuentos compartidos por tarjeta y detalle |
| `DetalleJuego` | Una página reutilizable para todos los juegos |
| `Registro` | Formulario reactivo y mensajes de validación |
| `PanelEstadisticas` | Resumen administrativo desde JSON local |
| `Eventos` | Agenda pública desde JSON remoto |
| `ConversionDivisa` | Referencia en USD mediante API externa, con carga y reintento |

### Comunicación y estado compartido

- `@Input()` transmite los datos del juego a `TarjetaJuego` y `PrecioJuego`.
- `@Output()` y `EventEmitter` permiten que la tarjeta notifique al catálogo cuándo se agrega un juego.
- El servicio `CarritoDemo`, proporcionado en la raíz de la aplicación, mantiene mediante Signals las líneas, cantidades, total y último juego agregado.

El catálogo y el detalle comparten ese estado durante la navegación. El contador se reinicia al recargar la página: no se guarda en una base de datos ni en el almacenamiento del navegador. El pago simulado genera un comprobante, descuenta stock y vacía el carrito, sin cobros reales. Cerrar sesión también vacía el carrito.

### Formulario reactivo de registro

El formulario utiliza `ReactiveFormsModule`, `FormGroup`, `FormControl` y validadores de Angular y personalizados. Los campos se vinculan mediante `[formGroup]` y `formControlName`.

| Campo | Validación |
| --- | --- |
| Nombre completo | Obligatorio; no admite únicamente espacios |
| Nombre de usuario | Obligatorio; no admite únicamente espacios |
| Correo electrónico | Obligatorio y con formato válido |
| Contraseña | Entre 6 y 18 caracteres, al menos una mayúscula y un número |
| Confirmación de contraseña | Obligatoria y coincidente con la contraseña |
| Fecha de nacimiento | Fecha válida, no futura y edad mínima de 13 años |
| Dirección | Opcional |

Se muestran mensajes de error, indicadores visuales por campo y confirmación cuando los datos son válidos. El botón **«Limpiar formulario»** restablece los campos y los mensajes.

El registro crea cuentas cliente en este navegador, impide duplicar correo o nombre de usuario y limpia las contraseñas después del éxito.

### Cuentas y roles de demostración

| Rol | Correo | Contraseña inicial | Privilegios |
| --- | --- | --- | --- |
| Cliente | cliente@turnoextra.demo | Cliente123 | Editar su perfil y realizar compras simuladas |
| Administrador | admin@turnoextra.demo | Admin123 | Lo anterior, además del CRUD y restauración del catálogo en `/admin` |

Las cuentas iniciales se crean en el primer uso. Las nuevas cuentas siempre son clientes; el perfil no puede cambiar el rol. Los guards comprueban el acceso incluso mediante URL directa y el panel administrativo vuelve a comprobar el rol antes de modificar el catálogo. JSON Server no implementa autorización propia.

Usar únicamente datos ficticios. Las cuentas se guardan en `localStorage` bajo `turnoextra.cuentas.v1`; la sesión usa `sessionStorage` bajo `turnoextra.sesion.v1`. Las contraseñas se derivan con PBKDF2/SHA-256, sal aleatoria y 100.000 iteraciones, sin guardarlas como texto legible. Es una simulación frontend: almacenamiento y permisos son manipulables desde el navegador y no sustituyen la autenticación ni autorización de un servidor.

La recuperación muestra un código local válido por 10 minutos, de un solo uso y con máximo de cinco intentos incorrectos. No envía correo. Cambiar la contraseña de la cuenta activa cierra su sesión en esta instancia.

El inventario persiste en JSON Server. El carrito y el comprobante duran durante la navegación y se reinician al recargar. El pago no solicita datos bancarios ni integra una pasarela.

### Recorrido de cuentas y compra — Semana 6

1. Registrar una cuenta ficticia e iniciar sesión con ella.
2. Editar el perfil y comprobar errores por correo o usuario duplicado.
3. Abrir `/admin` como cliente y comprobar el acceso restringido.
4. Agregar juegos, cambiar cantidades y confirmar el pago simulado.
5. Cerrar sesión y entrar como administrador; cambiar stock y revisar disponibilidad.
6. Generar el código de recuperación, copiarlo y guardar una nueva contraseña válida; comprobar el acceso.

### Validación de formularios — Semana 6

Registro, login, recuperación, perfil, stock y pago usan Reactive Forms. Registro y recuperación comparten las cuatro reglas de contraseña: mínimo 6, máximo 18, mayúscula y número. La confirmación se valida a nivel del grupo. Nombre y usuario rechazan texto compuesto solo por espacios; dirección sigue siendo opcional.

Los errores aparecen junto al campo después de interactuar o intentar enviar, con `aria-invalid` y `aria-describedby`. Editar datos retira mensajes de éxito o error anteriores. Los formularios asíncronos bloquean sus campos durante el envío y evitan peticiones duplicadas. Limpiar registro y descartar cambios del perfil restablecen valores y estados; las claves se limpian después de un registro o recuperación exitosos.

### Directivas y vinculación de datos

La aplicación utiliza interpolación, vinculación de propiedades y eventos, `routerLink`, `routerLinkActive`, `*ngFor`, `*ngIf` y los bloques de control `@for` y `@if`.

El buscador del catálogo utiliza `[(ngModel)]` con `standalone: true` y `FormsModule`, fuera de los formularios reactivos. Filtra nombre y descripción dentro de la categoría actual, ignora tildes y mayúsculas, informa la cantidad de resultados y permite limpiar la búsqueda. Cambiar de categoría reinicia el término.

Se conservan `*ngFor` y `*ngIf` en `categoria.html` como ejemplos tradicionales compatibles con la versión instalada. El menú y las tarjetas usan `@for` y `@if`. La comunicación mediante `@Input`, `@Output` y el servicio de carrito se verifica también desde resultados filtrados.

El encabezado agrupa las cuatro categorías en un desplegable controlado por Angular. Funciona con clic, Tab y Escape, expone su estado mediante `aria-expanded`, devuelve el foco al botón al cerrar con Escape y cierra al seleccionar una ruta o hacer clic fuera. El menú móvil también se cierra al navegar. Bootstrap conserva el diseño responsive; no compite con Angular por el estado de apertura. Los enlaces internos usan fragmentos del Router y desplazamiento a anclas, conservando la ruta actual.

### Estilos y diseño responsive

Los estilos específicos se encuentran en el CSS de cada componente. `src/styles.css` conserva la fuente Nunito, la paleta de colores, los estilos base, los botones compartidos y las preferencias de movimiento reducido.

Las hojas `app/styles/page.css` y `card-reveal.css` se reutilizan mediante `styleUrls` y Angular las encapsula para cada componente. `cuenta.css` se comparte de forma encapsulada entre las pantallas nuevas. `legacy.css` conserva estilos históricos y no se carga en la aplicación.

Se mantiene Bootstrap para la cuadrícula y la navegación responsive. En Semana 5 se revisaron las pantallas existentes en anchos de 390, 768 y 1280 píxeles, y la página de detalle en móvil y escritorio. En Semana 7 se revisaron el panel administrativo y los eventos en escritorio y anchos de 390 y 768 píxeles, sin desbordamiento horizontal; la conversión se comprobó con datos reales desde el navegador.

## Avances de Semana 7

- [x] Preparar modelos TypeScript y archivos JSON propios.
- [x] Configurar HttpClient y servicios de consulta.
- [x] Incorporar estadísticas desde JSON local al panel administrativo.
- [x] Publicar y consultar la agenda de eventos desde JSON remoto.
- [x] Consultar una API externa de divisas con fecha y atribución de fuente.
- [x] Gestionar carga, errores, reintentos y respuestas inválidas.
- [x] Completar 100 pruebas y actualizar JSDoc, Compodoc y README.
- [x] Completar el cierre de Git, Trello y preparación de entrega (tarjeta 6).
- [x] Preparar JSON Server para Semana 8 (realizado como tarjeta 1 de Semana 8).
- [x] Integrar las operaciones CRUD desde Angular y Docker Compose durante Semana 8.

## Instalación y ejecución

### Requisitos

- Node.js 24, utilizado en desarrollo y en el workflow de despliegue.
- npm.
- Google Chrome instalado para ejecutar las pruebas con ChromeHeadless.

### Clonar e instalar dependencias

```bash
git clone https://github.com/Dizz7/TurnoExtraAngular.git
cd TurnoExtraAngular
npm ci
```

`npm ci` instala las dependencias según `package-lock.json`.

### Ejecutar en desarrollo

En una terminal:

```bash
npm run api
```

En otra terminal:

```bash
npm start
```

Abrir [http://localhost:4200/](http://localhost:4200/). Se necesitan ambos procesos para el catálogo y las compras. Alternativamente, con Docker Desktop iniciado, ejecutar `docker compose up --build -d --wait` y abrir http://localhost:8080; no iniciar simultáneamente la API de desarrollo.

### Compilar para producción

```bash
npm run build
```

Los archivos compilados se generan en `dist/turno-extra-angular/browser/`.

Para GitHub Pages:

```bash
npm run build -- --base-href /TurnoExtraAngular/
```

## Pruebas

La suite utiliza **Jasmine y Karma** e incluye **137 pruebas** (validación de Semana 8, tarjeta 6):

| Área | Pruebas |
| --- | ---: |
| Aplicación y estructura principal | 2 |
| Formulario de registro | 11 |
| Tarjeta de juego | 3 |
| Detalle y navegación entre juegos | 5 |
| Precios y descuentos | 2 |
| Carrito de demostración | 1 |
| Cuentas y permisos | 8 |
| Compra, inventario REST y envío de pago | 11 |
| Guards de rutas | 3 |
| Envío de recuperación | 1 |
| Reglas compartidas de cuenta | 9 |
| Retroalimentación de formularios | 6 |
| Menú desplegable | 4 |
| Búsqueda, comunicación y enlaces internos | 7 |
| Estadísticas desde JSON local | 9 |
| Agenda desde JSON remoto | 11 |
| Conversión mediante API externa | 11 |
| Servicio CRUD de juegos | 16 |
| Mantenedor administrativo REST y restauración | 14 |
| Detalle HTTP: carga, error, 404 y cancelación | 3 |
| **Total** | **137** |

Se comprueban, entre otros casos, las validaciones del registro, el acceso a los 12 juegos mediante sus rutas, la actualización al cambiar de identificador, los juegos inexistentes, los productos agotados y la conservación del contador al volver al catálogo.

Para ejecutar una vez sin modo observación:

```bash
npx ng test --watch=false --browsers=ChromeHeadless
```

Para trabajar en modo observación:

```bash
npm test
```

**Antecedente de Semana 6 — tarjeta 9 (24 de noviembre de 2026):** 69 de 69 pruebas aprobadas con Jasmine/Karma y Chrome integrado 158; compilación de producción exitosa. Ambos procesos terminaron con código de salida 0. Se supera el mínimo de cuatro pruebas solicitado.

En el entorno de revisión se utilizó `CI=true NG_BUILD_PARALLEL_TS=0` para evitar el fallo previo del compilador paralelo. Karma se ejecutó una sola vez con una configuración temporal fuera del repositorio y captura manual del navegador integrado, ya que el lanzamiento automático de ChromeHeadless no estaba disponible. Al cerrar el servidor apareció un aviso de desconexión después de `TOTAL: 69 SUCCESS`; no hubo pruebas fallidas. Los comandos anteriores permiten repetir las pruebas desde el terminal local con ChromeHeadless.

**Corrección posterior de la prueba de foco:** se reprodujo el fallo de Escape con un ancho de 800 px: la prueba intentaba enfocar un enlace dentro del menú móvil cerrado. Ahora abre el menú antes de enfocar y comprueba el foco inicial, el retorno al botón, el cierre del desplegable y que el menú principal permanezca abierto. La suite volvió a aprobar 69/69 pruebas en Chrome integrado a 800 y 1280 px. ChromeHeadless no pudo iniciarse desde el entorno de revisión; repetir el comando anterior en el terminal local para confirmar allí el resultado. El aviso de deprecación de Jasmine sobre carga como módulo ES es independiente de esta corrección y sigue pendiente de revisar.

El paquete inicial de producción resultó de **728,38 kB** (transferencia estimada: **140,55 kB**). Supera el umbral de advertencia de 500 kB y permanece por debajo del límite de error de 1 MB. No se modificaron los presupuestos. Esta ejecución confirma las pruebas existentes; no constituye una medición del porcentaje de cobertura de pruebas.

La compilación conserva una advertencia no bloqueante: el bundle inicial supera el presupuesto de 500 kB configurado en `angular.json`. No se aumentó ese presupuesto para ocultar la advertencia.

## Documentación técnica con Compodoc

Compodoc **2.0.0** se instala como dependencia de desarrollo mediante `npm ci`; no requiere una instalación global.

```bash
npm run docs:build
npm run docs:serve
```

El primer comando genera `documentation/`. El segundo vuelve a generar la documentación y la sirve en [http://127.0.0.1:8080/](http://127.0.0.1:8080/); detenerlo con Ctrl+C. Para regenerarla automáticamente mientras se edita el código, usar `npm run docs:watch`.

La configuración se encuentra en `.compodocrc.json`. `tsconfig.doc.json` incluye los archivos TypeScript de `src/` y excluye únicamente las pruebas `*.spec.ts` y sus utilidades en `src/app/testing/`. La carpeta generada se omite de Git y puede reconstruirse con los comandos anteriores.

Como antecedente de Semana 6, la primera generación reconoció 16 componentes, 3 servicios, 2 guards y 6 interfaces, además de funciones, variables y tipos. **La tarjeta 7 de Semana 6 incorporó comentarios JSDoc en componentes, servicios, modelos, guards, datos, configuración y validadores.** Los métodos documentan parámetros, resultados y errores cuando corresponde, incluidos los límites de la simulación local. La generación posterior informa 100 % en las 41 entidades del reporte de cobertura, sin ampliar las exclusiones. Este porcentaje mide presencia de comentarios en los elementos evaluados por Compodoc, no cobertura de pruebas ni corrección funcional. La revisión de la tarjeta 8 está completada: generación correcta, cobertura del 100 % y comprobación de navegación y presentación por muestreo.

Se fija `i18next` a `26.3.4` mediante un override limitado a Compodoc, para corregir la dependencia vulnerable incluida inicialmente ([aviso de seguridad](https://github.com/advisories/GHSA-6jcc-5g8w-32mx)). La instalación resultante informó cero vulnerabilidades en la revisión de esta tarjeta.

### Antecedente: revisión documental de Semana 6 — tarjeta 8

Revisión local realizada el 24 de noviembre de 2026:

- Generación correcta con `npm run docs:build`: 39 páginas HTML.
- Cobertura documental: 41 entidades documentadas, ninguna parcial ni sin documentar; 100 % en el reporte de Compodoc.
- Comprobación de 1.018 referencias locales a archivos y secciones, sin destinos ausentes en la generación revisada. No incluye verificar sitios externos.
- Revisión en navegador de cobertura, descripción y API de `Auth`, parámetros, resultados y errores; ficha, plantilla y estilos de `Registro`; índice de rutas con enlaces a sus componentes.
- Se conservan las exclusiones de pruebas y utilidades de pruebas. La carpeta `documentation/` se regenera localmente y permanece fuera de Git.

Para repetir la revisión, ejecutar `npm run docs:serve` y abrir `http://127.0.0.1:8080/`. Consultar **Documentation coverage**, **Injectables → Auth → API**, **Components → Registro** y **Routes**. Detener el servidor con Ctrl+C antes de iniciar otra instancia en el mismo puerto.

Esta revisión no sustituye las pruebas funcionales ni su cobertura. La suite de Jasmine/Karma y la compilación final se comprobaron en la tarjeta 9; sus resultados se detallan en la sección Pruebas.

## Estructura del proyecto

```text
TurnoExtraAngular/
├── .github/workflows/deploy.yml
├── public/
│   ├── assets/data/
│   │   ├── estadisticas.json
│   │   └── eventos.json
│   └── img/juegos/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── header/
│   │   │   ├── footer/
│   │   │   ├── panel-estadisticas/
│   │   │   ├── conversion-divisa/
│   │   │   ├── precio-juego/
│   │   │   └── tarjeta-juego/
│   │   ├── data/
│   │   │   ├── categorias.ts
│   │   │   ├── juegos.ts
│   │   │   └── rutas-json.ts
│   │   ├── guards/
│   │   │   └── acceso.ts
│   │   ├── models/
│   │   │   ├── categoria.ts
│   │   │   ├── juego.ts
│   │   │   ├── estadisticas.ts
│   │   │   ├── evento.ts
│   │   │   ├── divisa.ts
│   │   │   └── usuario.ts
│   │   ├── pages/
│   │   │   ├── inicio/
│   │   │   ├── eventos/
│   │   │   ├── categoria/
│   │   │   ├── detalle-juego/
│   │   │   ├── registro/
│   │   │   ├── login/
│   │   │   ├── recuperar/
│   │   │   ├── perfil/
│   │   │   ├── carrito/
│   │   │   ├── pago/
│   │   │   ├── admin/
│   │   │   └── sin-acceso/
│   │   ├── services/
│   │   │   ├── almacen.ts
│   │   │   ├── auth.ts
│   │   │   ├── catalogo.ts
│   │   │   ├── carrito-demo.ts
│   │   │   ├── estadisticas.ts
│   │   │   ├── eventos.ts
│   │   │   └── divisas.ts
│   │   ├── styles/
│   │   │   ├── page.css
│   │   │   ├── cuenta.css
│   │   │   ├── card-reveal.css
│   │   │   └── legacy.css
│   │   ├── testing/
│   │   ├── validators/
│   │   │   └── cuenta.ts
│   │   ├── app.ts
│   │   ├── app.html
│   │   ├── app.css
│   │   ├── app.spec.ts
│   │   ├── app.routes.ts
│   │   └── app.config.ts
│   ├── index.html
│   ├── main.ts
│   └── styles.css
├── .compodocrc.json
├── tsconfig.doc.json
├── angular.json
├── package.json
├── package-lock.json
└── README.md
```

Las pruebas de los componentes y páginas se ubican junto a su implementación en archivos `*.spec.ts`.

## Despliegue

El workflow `.github/workflows/deploy.yml` compila y publica en GitHub Pages cuando se realiza un push a `main`. También puede ejecutarse manualmente desde GitHub Actions.

Utiliza Node.js 24, instala dependencias con `npm ci`, compila con el `base-href` del repositorio y copia `index.html` como `404.html` para permitir la carga de las rutas de Angular en GitHub Pages. Después publica los archivos compilados.

El workflow actual **no ejecuta las pruebas automáticamente**; deben ejecutarse antes de publicar.

- **Repositorio:** [Dizz7/TurnoExtraAngular](https://github.com/Dizz7/TurnoExtraAngular)
- **Sitio del proyecto:** [TurnoExtra en GitHub Pages](https://dizz7.github.io/TurnoExtraAngular/)

**Límite de GitHub Pages en Semana 8:** publica únicamente la interfaz estática. No ejecuta JSON Server, Docker ni el proxy `/api`; por tanto, no permite demostrar allí el catálogo REST, el CRUD o la compra completa. La entrega funcional se ejecuta localmente con Docker Compose. Publicarla completa requeriría alojar el backend y configurar su dirección. No se ha verificado ni actualizado el sitio público durante esta preparación.

## Alcance y estado

**Semana 8 — CRUD persistente, Docker Compose y restauración implementados.**

La aplicación utiliza JSON Server como backend educativo para juegos; conserva cuentas y roles locales, estadísticas y eventos ficticios y conversión externa de divisas. No tiene autenticación de servidor, transacciones de compra, correo real ni pasarela de pago. El stock se persiste en `data/db.json`; el carrito dura durante la navegación. La revisión automatizada aprobó 137 pruebas y el usuario confirmó el funcionamiento para cerrar la tarjeta 6. Los apartados siguientes de semanas anteriores se conservan como antecedentes históricos.

La documentación y el paquete fuente se preparan en la tarjeta 7. El video, los enlaces finales de Git/Trello y el envío al AVA quedan a cargo del estudiante; generar el ZIP no realiza esos envíos.

Las tareas del proyecto se organizan mediante Trello y el control de versiones se realiza con Git y GitHub.

## Autor

**Daniel Alarcón**\
Duoc UC — Desarrollo Full Stack II (DSY2202)\
Evaluación Final Transversal — Semana 9\
2026

## Semana 7 — Consumo de JSON y APIs

Se conservan las funcionalidades anteriores y se incorporan tres fuentes HTTP: estadísticas locales, agenda remota y divisas externas.

| Fuente | Modelo | Uso actual |
| --- | --- | --- |
| `public/assets/data/estadisticas.json` | `Estadisticas`, `VentaCategoria` | Panel administrativo con resumen ficticio de noviembre de 2026 |
| `public/assets/data/eventos.json` | `AgendaEventos`, `Evento` | Agenda pública de actividades ficticias publicada en GitHub Pages |
| `https://indicadores.cl/api/v1/dolar.json` | `CotizacionDolar` | Conversión informativa CLP → USD |

Ambos archivos están identificados con `esDemostracion: true`. Las estadísticas no representan las compras ni las cuentas del navegador. Los importes se expresan en CLP y los totales de ingresos y unidades se calculan desde `ventasPorCategoria`. Los eventos usan identificadores únicos, fechas con zona horaria explícita e imágenes existentes; no son convocatorias reales.

`app.config.ts` configura explícitamente `provideHttpClient()`. `src/app/data/rutas-json.ts` define la ruta relativa de estadísticas (sin barra inicial, respetando el `<base href>`) y la URL absoluta de eventos:

- Desarrollo: estadísticas desde `http://localhost:4200/assets/data/estadisticas.json`; eventos desde GitHub Pages. La copia local de eventos es el archivo que se publica, no una alternativa automática.
- Publicación prevista: `https://dizz7.github.io/TurnoExtraAngular/assets/data/estadisticas.json` y `https://dizz7.github.io/TurnoExtraAngular/assets/data/eventos.json`.

El JSON de eventos ya está publicado y su URL se comprobó el 1 de diciembre de 2026. La tarjeta 3 conecta la agenda a esa URL absoluta. Los cambios posteriores de los archivos requieren un nuevo despliegue. Las imágenes de eventos se resuelven respecto a la aplicación. Los archivos de `public/` son públicos aunque la vista de estadísticas esté restringida por rol: contienen únicamente datos ficticios, nunca cuentas ni contraseñas.

Estos JSON estáticos se consultan mediante GET; modificar una copia en memoria no escribe en el archivo. JSON Server y la persistencia mediante operaciones HTTP corresponden a la preparación de Semana 8. La configuración sigue la [documentación de HttpClient de Angular](https://angular.dev/guide/http/setup).

### Semana 7 — Tarjeta 2: panel administrativo

La ruta `/admin` incluye `PanelEstadisticas`, que consulta `assets/data/estadisticas.json` mediante `EstadisticasService`, HttpClient y un Observable. Muestra ingresos simulados, unidades, pedidos, clientes y desglose por categoría. El resumen se identifica como ficticio y no se recalcula con las compras del navegador.

Incluye estados de carga, error con reintento y ausencia de estadísticas. El servicio rechaza respuestas con formato inválido y categorías desconocidas o duplicadas. El componente evita solicitudes simultáneas y cancela la suscripción al destruirse. Se conserva el formulario de stock y los guards existentes: una visita anónima redirige al login y un cliente no puede acceder a la vista administrativa. El archivo JSON sigue siendo público y solo contiene datos ficticios.

Verificación del 1 de diciembre de 2026: 74/74 pruebas Jasmine/Karma aprobadas en Chrome integrado (cinco nuevas para HTTP, carga, totales, vacío, reintento, formato y cancelación). Compilación de producción y generación de Compodoc correctas. Continúa la advertencia de tamaño: paquete inicial de 763,98 kB frente al aviso de 500 kB. Panel revisado en navegador de escritorio y anchos de 390 y 768 px, sin desbordamiento horizontal de la página; acceso administrador y rechazo de cliente comprobados.

Para verlo: ejecutar `npm start`, ingresar con `admin@turnoextra.demo` / `Admin123` (si no se modificó la cuenta demo) y abrir Administrar. El JSON actual produce ingresos simulados de 1.740.000 CLP, 70 unidades, 38 pedidos y 31 clientes.

### Semana 7 — Tarjeta 3: eventos y novedades remotos

La ruta pública `/eventos`, enlazada desde el menú, consulta mediante `EventosService` la URL absoluta `https://dizz7.github.io/TurnoExtraAngular/assets/data/eventos.json`. Se comprobó respuesta HTTP 200 con JSON válido y permiso CORS, y la aplicación local cargó las tres actividades desde esa fuente. El archivo publicado y el archivo local coincidían durante esta revisión.

La agenda incluye carga, ausencia de eventos, error recuperable y reintento. No sustituye una falla remota por una copia local. Valida campos, tipos de actividad, identificadores únicos, fechas con zona horaria y rutas de imágenes del catálogo. Las fechas se muestran en español con zona America/Santiago. La vista informa que todos los eventos son ficticios y no admite inscripciones reales. Las imágenes se sirven desde la aplicación y respetan su base href.

Verificación: 81/81 pruebas Jasmine/Karma aprobadas en Chrome integrado, incluidas siete nuevas pruebas HTTP, presentación, ruta pública, reintento, datos vacíos, formato y cancelación. Compilación de producción correcta con advertencia de paquete inicial de 769,17 kB. Revisión visual en escritorio y anchos de 390 y 768 px, sin desbordamiento horizontal de la página.

Después de cada despliegue, comprobar la pantalla en `https://dizz7.github.io/TurnoExtraAngular/eventos`. Para actualizar la agenda, editar `public/assets/data/eventos.json`, hacer commit y publicar; GitHub Pages puede mantener temporalmente la versión anterior en caché. No se modifica el JSON remoto mediante POST, PUT o DELETE.

### Semana 7 — Tarjeta 4: API externa de divisas

El detalle de cada juego incluye una conversión opcional de CLP a USD mediante
`https://indicadores.cl/api/v1/dolar.json`. [Documentación de la fuente](https://indicadores.cl/api/).
El proveedor ofrece CORS abierto y exige citar indicadores.cl con enlace a su documentación; la consulta no
requiere credenciales. No se envían datos del usuario ni del carrito.

- `DivisasService` consulta por HTTP y valida indicador, unidad, fecha de calendario válida
  y valor positivo. Utiliza el valor vigente publicado y limita la espera a 10 segundos.
- `ConversionDivisa` consulta bajo demanda y muestra `precio CLP / valor del dólar`,
  fecha y enlace a la fuente. La fecha identifica el día del indicador en UTC.
- Ofrece estados de carga, fallo y reintento. Al salir cancela la solicitud.
- La referencia no es una cotización en tiempo real, no incluye comisiones y nunca
  modifica los precios CLP del catálogo, carrito o pago simulado.
- No hay reemplazo silencioso con datos ficticios ni solicitudes automáticas por cada tarjeta.

Validación local: compilación correcta y 90 pruebas Jasmine/Karma exitosas (incluyen
9 casos de divisas con HTTP simulado). Continúan las advertencias preexistentes de
Jasmine/ESM y presupuesto inicial: 775,12 kB frente a 500 kB de advertencia.
En navegador se verificó el estado de error y que agregar al carrito sigue funcionando.

La fuente anterior (mindicador.cl) se sustituyó tras agotar el tiempo de espera en las
pruebas del desarrollador y del revisor. indicadores.cl respondió HTTP 200 con JSON
y `Access-Control-Allow-Origin: *` el 1 de diciembre de 2026.
Para verificar: `npm start`, abrir un juego y pulsar «Consultar referencia en USD».
La publicación y comprobación desde GitHub Pages se realizan después del commit y despliegue.

Consulta real verificada desde la aplicación local: Wingspan (54.990 CLP) mostró
US$53,13 con tasa 1.034,97 CLP/USD del 1 de diciembre de 2026 y enlace a la fuente.
Estos valores son evidencia de esa consulta, no constantes de la aplicación.

### Semana 7 — Tarjeta 5: pruebas y documentación

La suite incluye 100 casos: 69 anteriores y 31 dedicados a los tres consumos HTTP.
Las pruebas utilizan `HttpTestingController`: no dependen de Internet ni de cotizaciones
cambiantes y verifican que no queden solicitudes pendientes.

| Fuente | Evidencia automatizada |
| --- | --- |
| Estadísticas locales (9 casos) | GET, carga, totales, vacío, error HTTP y reintento, categorías desconocidas/repetidas, importes inválidos, pérdida de conexión, cancelación y solicitudes duplicadas |
| Eventos remotos (11 casos) | URL externa, presentación, ruta pública, vacío, reintento, campos inválidos, duplicados, imágenes permitidas, pérdida de conexión y cancelación |
| Divisas externas (11 casos) | Consulta bajo demanda, conversión y cambio de precio, fecha, formato inválido, reintento, espera máxima de 10 segundos, pérdida de conexión y cancelación |

Las recargas fallidas retiran los resultados anteriores para no mostrarlos como vigentes.
JSDoc documenta las fuentes, modelos, estados y cancelación; no se utiliza `@usageNotes`.
Compodoc se genera con la misma configuración y sin nuevas exclusiones.

Comandos de verificación:

```bash
npm test -- --watch=false --browsers=ChromeHeadless
npm run build
npm run docs:build
npm run docs:serve
```

La documentación se abre en http://127.0.0.1:8080. El conteo de pruebas no representa
un porcentaje de cobertura. Las verificaciones reales de red de las tarjetas 3 y 4
complementan los tests simulados; se debe comprobar el sitio publicado tras desplegar.

Resultado del 1 de diciembre de 2026: **100/100 pruebas aprobadas** en Chrome integrado
con Jasmine/Karma; pruebas, compilación y generación de documentación finalizaron
con código 0. Se mantiene el aviso de Jasmine/ESM y el presupuesto de advertencia
(775,12 kB iniciales frente a 500 kB); no se alteraron límites ni se ocultaron avisos.
Se revisaron 50 páginas de Compodoc y 1.299 referencias locales, sin archivos ni
anclas ausentes. Los componentes, servicios y modelo de divisas revisados de Semana 7
figuran con 100 % de documentación en Compodoc; esto mide comentarios, no cobertura funcional.


## Semana 8 — Tarjeta 1: catálogo persistente con JSON Server

Se utiliza **JSON Server 0.17.4**, fijado en `package.json` y `package-lock.json`,
siguiendo la versión de los ejemplos del profesor.
[Documentación de esta versión](https://github.com/typicode/json-server/tree/v0.17.4).

`data/db.json` contiene la colección `juegos`, con los 12 juegos iniciales y sus
identificadores de texto, categorías, precios CLP, imágenes y stock originales.
Las imágenes siguen en `public/img/juegos/`; sus rutas son relativas a Angular.
El archivo contiene solo datos ficticios del catálogo, sin cuentas ni credenciales.

### Iniciar la API local

Desde la raíz del proyecto:

```bash
npm ci
npm run api
```

La API escucha en `http://127.0.0.1:3000`; detener con Ctrl+C.
En otra terminal se puede iniciar Angular con `npm start`.
**Antecedente de tarjeta 1:** entonces Angular utilizaba el catálogo en memoria. En la versión actual, catálogo, detalle, administración y compra consultan JSON Server.

| Método | Endpoint | Operación |
| --- | --- | --- |
| GET | `/juegos` | Listar juegos |
| GET | `/juegos/wingspan` | Consultar por identificador |
| POST | `/juegos` | Crear un juego |
| PUT | `/juegos/:id` | Reemplazar los datos de un juego |
| PATCH | `/juegos/:id` | Modificar campos, por ejemplo stock |
| DELETE | `/juegos/:id` | Eliminar un juego |

Los cuerpos de POST, PUT y PATCH se envían como objetos JSON con
`Content-Type: application/json`. Se conservarán identificadores de texto únicos.
JSON Server guarda los cambios HTTP en `data/db.json`; reiniciar la API no los borra.
Este backend simulado no implementa autorización ni validaciones de negocio.

Consulta de ejemplo:

```bash
curl http://127.0.0.1:3000/juegos
curl http://127.0.0.1:3000/juegos/wingspan
```

`npm run api` no vigila ediciones manuales del archivo: si lo editas directamente,
reinicia la API. Opcionalmente, `npm run api:watch` recarga esas ediciones.
Si el modo watch informa `EMFILE`, usa `npm run api`; la persistencia de las
operaciones HTTP funciona igualmente. No es necesario instalar JSON Server globalmente.

Verificación del 8 de diciembre de 2026: GET del listado y por identificador,
POST, PUT, PATCH, persistencia después de detener/reiniciar la API y DELETE con
posterior respuesta 404. Se utilizó un juego temporal y al finalizar se comprobó
que solo quedaban los 12 juegos originales. No se modificaron sus precios ni stock.

La instalación informó avisos de seguridad en dependencias de las herramientas
Angular, Karma y Compodoc. Se registraron para revisión; no se ejecutó
`npm audit fix --force` ni se cambiaron versiones principales automáticamente.
Docker y la conexión CRUD desde Angular aún no forman parte de esta tarjeta.


## Semana 8 — Tarjeta 2: servicio CRUD Angular y proxy

`src/app/services/juegos-api.ts` implementa `JuegosApi` con HttpClient y Observables:
`listar`, `porId`, `crear`, `actualizar`, `actualizarStock` y `eliminar`.
`NuevoJuego` requiere un identificador de texto único (por ejemplo `nuevo-juego`);
`DatosJuego` contiene todos los campos editables y excluye el identificador.
PUT conserva el identificador de la ruta; PATCH envía únicamente `{ stock }`.

Las respuestas se validan antes de entregarlas al consumidor: campos obligatorios,
categoría conocida, precios CLP enteros no negativos, stock entero entre 0 y 9999,
identificadores válidos y únicos e imágenes relativas de `img/juegos/`.
Las consultas individuales y escrituras comprueban que el ID devuelto coincida.
Los errores HTTP (incluidos 404 y fallos de conexión) se propagan para que la vista
muestre el mensaje adecuado y permita reintentar. No se reintentan automáticamente
las escrituras ni se sustituye un fallo por datos estáticos.

La URL del servicio es `/api/juegos`. `angular.json` configura `proxy.conf.json`:
Angular reenvía `/api/**` a `http://127.0.0.1:3000`, quitando el prefijo `/api`.
Esto evita fijar la dirección del backend en cada componente. La configuración
NGINX equivalente está implementada en `docker/nginx.conf`; GitHub Pages no ejecuta este proxy.

Terminal 1:

```bash
npm run api
```

Terminal 2:

```bash
npm start
```

Con ambos procesos iniciados, comprobar:

```bash
curl http://localhost:4200/api/juegos
curl http://localhost:4200/api/juegos/wingspan
```

Reiniciar `npm start` si estaba abierto al cambiar la configuración del proxy.
La integración administrativa se completó en la tarjeta 3 y catálogo/carrito en la tarjeta 4.
El adaptador HTTP no sustituye las validaciones de formularios ni la autorización
que se comprobará en la interfaz. JSON Server sigue siendo un backend educativo.

Validación del 8 de diciembre de 2026: **116/116 pruebas Jasmine/Karma aprobadas**,
incluidas 16 del servicio CRUD (métodos, rutas, cuerpos, formato y errores).
También se comprobaron GET del listado y detalle contra JSON Server real a través
del proxy Angular, usando el puerto 4207 para no interferir con el desarrollo habitual.


## Semana 8 — Tarjeta 3: mantenedor administrativo REST

La ruta protegida `/admin` lista juegos de JSON Server y permite crearlos (POST),
editar todos sus campos (PUT) y eliminarlos (DELETE), conservando el panel de estadísticas.
El formulario valida identificador único con letras minúsculas, números y guiones;
nombre y descripción no vacíos; categoría conocida; precios CLP enteros entre 0 y
100000000; stock entero entre 0 y 9999. La portada se elige entre imágenes existentes.
El identificador no cambia al editar y los importes se envían como números JSON.

La eliminación exige confirmar el nombre del juego en pantalla. Las solicitudes
pendientes bloquean envíos duplicados. Las escrituras fallidas conservan el formulario
y los registros; solo una respuesta exitosa actualiza el listado y muestra confirmación.
Hay carga, catálogo vacío, error recuperable y botón para recargar. Los guards mantienen
el acceso exclusivo del administrador y las acciones vuelven a comprobar el rol.
Esta comprobación frontend no constituye autorización de un backend de producción.

Para revisar, ejecutar `npm run api` y `npm start` en terminales separadas, entrar con
la cuenta demo administradora y abrir Administrar. Los cambios se escriben en `data/db.json`.
**Actualización de tarjeta 4:** el catálogo y el carrito ya consultan la API y reflejan los cambios al cargar o actualizar sus vistas. El antiguo editor
administrativo de stock en memoria fue reemplazado por el mantenedor persistente.

Validación del 8 de diciembre de 2026: 126/126 pruebas Jasmine/Karma exitosas (10 nuevas
para el mantenedor), incluyendo validaciones, creación, edición, confirmación de
eliminación, permisos, duplicación de envíos, fallos y conversión numérica desde el DOM.
Se creó, editó y eliminó un registro temporal desde el navegador y se comprobó su
persistencia en db.json; al terminar, el archivo conserva los 12 juegos originales.
Compilación de producción y Compodoc generados correctamente. Continúa la advertencia
de tamaño del paquete inicial (793,05 kB frente al aviso de 500 kB).


## Semana 8 — Tarjeta 4: catálogo, detalle y compra con la API

`Catalogo` carga el listado desde JSON Server, expone carga y error y comparte una
consulta pendiente entre consumidores. Cada cambio de categoría vuelve a consultar;
el buscador, las tarjetas, los descuentos y las imágenes mantienen su funcionamiento.
Una fuente vacía se distingue de un fallo de conexión, sin datos estáticos de reemplazo.
`DetalleJuego` consulta por ID, cancela peticiones al cambiar de ruta o salir y distingue
404 de errores recuperables. La conversión de divisas sigue siendo informativa.

Al entrar al carrito o pulsar «Actualizar carrito» se consultan precios y disponibilidad.
Los juegos eliminados o agotados se retiran, las cantidades superiores al stock se reducen
y los precios se actualizan con aviso. Un fallo de red conserva las líneas anteriores.
El pago vuelve a consultar antes de escribir; si cambia un precio o cantidad, retira la
aceptación y pide revisar y confirmar nuevamente. No realiza cobros reales.

El stock se descuenta mediante PATCH secuenciales. Solo después de completar todas las
respuestas se genera el comprobante y se vacía el carrito. Un bloqueo compartido evita
pagos simultáneos durante la navegación. No hay reintento automático de escrituras.
Si falla una escritura, puede haber cambios parciales o una respuesta perdida: no se
emite comprobante y se bloquean nuevos pagos en esa instancia de la aplicación. El
administrador debe revisar el archivo y corregir el inventario antes de reiniciar la
sesión de demostración. Recargar la página elimina el bloqueo y el carrito en memoria.
JSON Server no ofrece transacciones, reservas ni control de concurrencia entre navegadores;
este flujo educativo no garantiza compras simultáneas como un backend de producción.

Para ejecutar la aplicación completa se necesitan `npm run api` y `npm start` en
terminales separadas. GitHub Pages solo sirve archivos estáticos y no puede ejecutar
JSON Server ni el proxy `/api`; la demostración CRUD se realiza localmente y después
con Docker Compose. No se mantiene una copia ficticia de respaldo para ocultar ese límite.

Verificación del 8 de diciembre de 2026: **133/133 pruebas exitosas**, incluidas carga
HTTP, búsqueda y navegación, reintentos, cancelación, precios modificados, juegos
eliminados, stock reducido y escrituras parcialmente fallidas. Se completó una compra
simulada desde el navegador con un juego temporal: stock persistido de 3 a 2, comprobante
visible y carrito vacío. El registro temporal se eliminó y los 12 juegos iniciales
quedaron intactos. La suite usa respuestas HTTP controladas; la compra anterior se probó
contra JSON Server real.


## Semana 8 — Tarjeta 5: Docker Compose local

Requiere Docker Desktop iniciado y Docker Compose. Desde la raíz del repositorio:

```bash
docker compose up --build -d --wait
docker compose ps
```

Abrir http://localhost:8080. No es necesario ejecutar `npm start` ni `npm run api`.
La primera construcción descarga las imágenes y dependencias, por lo que requiere Internet.
`Dockerfile` compila Angular con Node 24 y sirve el resultado con NGINX. El servicio
`api` instala JSON Server 0.17.4 con su propio lockfile en `docker/api/`.
NGINX reenvía `/api/` al servicio `api:3000`, eliminando el prefijo, y devuelve
`index.html` para las rutas del Router: se puede recargar `/juegos/wingspan` directamente.
La API no publica un puerto separado en el equipo. El sitio se publica solo en localhost.
Compose espera que la API esté saludable antes de iniciar el sitio.

Comandos útiles:

```bash
curl http://localhost:8080/api/juegos
docker compose logs --tail=50
docker compose down
docker compose up -d --wait
```

`./data` se monta como directorio en `/app/data`: las escrituras CRUD modifican
`data/db.json` del equipo y sobreviven a `down` y la recreación de contenedores.
No ejecutar simultáneamente `npm run api` sobre ese mismo archivo ni editarlo mientras
el contenedor está activo. Para reiniciar después de una edición manual, usar
`docker compose restart api web`. Antes de descartar cambios en Git, revisar el diff
de `data/db.json`, ya que contiene las operaciones realizadas durante la demostración.

El puerto 8080 también es el predeterminado de Compodoc. Detener uno de los servicios
o usar otro puerto para Docker (mantener la variable en los comandos posteriores):

```bash
TURNOEXTRA_PORT=8081 docker compose up -d --wait
```

En ese caso abrir http://localhost:8081. Las cuentas demo se inicializan por origen
del navegador: una sesión de `localhost:4200` no se comparte con `localhost:8080`.
JSON Server es un backend educativo sin autorización propia; los roles se controlan
en Angular. Las imágenes base usan las etiquetas Node 24 Alpine y NGINX stable Alpine;
los lockfiles fijan las dependencias npm. GitHub Pages sigue siendo alojamiento estático
sin ejecutar estos contenedores.

Verificación del 8 de diciembre de 2026: construcción de ambas imágenes y servicios
saludables; GET, POST, PUT, PATCH y DELETE a través de NGINX; persistencia del registro
editado al ejecutar `down` y `up`; eliminación temporal con respuesta 404 y catálogo
original de 12 juegos intacto. Se abrió y recargó `/juegos/wingspan` en el navegador
con datos de la API, sin errores de consola. La compilación dentro del contenedor
finalizó correctamente, manteniendo el aviso de tamaño inicial de 797,05 kB frente
al umbral de advertencia de 500 kB. En esta tarjeta no se modificó el código Angular
ni se repitió la suite: su último resultado sigue siendo 133/133 en la tarjeta 4.


### Restaurar datos de ejemplo

En `/admin`, el botón **Restaurar datos de ejemplo** solicita confirmación y recupera
los 12 juegos iniciales, incluidos los eliminados (por ejemplo, Pictionary). Restablece
todos sus campos originales, precios y stock de 10 unidades. Conserva los juegos
personalizados cuyos identificadores no pertenecen a los ejemplos. No cambia cuentas,
sesiones ni carrito; actualizar el carrito para consultar nuevamente precios y stock.

La operación consulta la API actual, crea los ejemplos ausentes con POST y reemplaza
los existentes con PUT. Bloquea los envíos mientras está pendiente y requiere rol
administrador en la interfaz. Esperar a que termine sin salir de la página. JSON Server
no ofrece transacciones: ante un fallo se avisa de posibles cambios parciales y se pide
recargar y revisar antes de reintentar. No es una recuperación automática ante fallos de red.

Verificado el 8 de diciembre de 2026: **137/137 pruebas Jasmine/Karma aprobadas**,
con cuatro casos nuevos de restauración. Compilación Docker correcta y restauración real
desde el panel administrativo comprobada: Pictionary recuperado y 12 juegos persistidos.


## Semana 8 — Cierre de revisión y preparación de entrega

La tarjeta 6 volvió a ejecutar la suite completa: **137/137 pruebas exitosas** con
Jasmine/Karma en Chrome integrado. Se verificaron catálogo, carrito, pago y panel
administrativo a 390, 768 y 1280 píxeles sin desbordamiento horizontal; menú móvil y
Escape con retorno de foco; acceso al pago mediante login y rechazo del cliente en
`/admin`. Una compra real contra JSON Server con un juego temporal generó comprobante,
vació el carrito y descontó stock de 3 a 2. El stock persistió después de recrear ambos
contenedores. El registro temporal se eliminó conservando el catálogo previo.

Durante la prueba de desconexión se ajustó NGINX a 5 segundos para establecer conexión
y 10 segundos entre operaciones de lectura/escritura, sin reintento del proxy. Su
configuración y la construcción Docker fueron validadas. La última comprobación visual
de desconexión/reintento se interrumpió; el usuario confirmó el funcionamiento general
para continuar. No se presenta esa comprobación interrumpida como evidencia completada.

La preparación de la tarjeta 7 incluye esta actualización, generación de Compodoc y
un ZIP de fuentes con datos, configuraciones Docker y lockfiles. Consultar
[ENTREGA_SEMANA_8.md](ENTREGA_SEMANA_8.md) para la ejecución y los pendientes de entrega.


## Semana 9 — Documentación de la Evaluación Final Transversal

Actualización del 10 de diciembre de 2026: inventario de todas las dependencias directas
en `LIBRERIAS.txt`, guía `ENTREGA_SEMANA_9.md` y generación actualizada de Compodoc.
Se mantiene la ejecución local con Docker de acuerdo con las aclaraciones docentes.

La entrega final debe incluir documentación HTML generada, además de su configuración,
el TXT de librerías, los archivos JSON y el código fuente. No reutilizar sin cambios
el ZIP de Semana 8, que excluía `documentation/`. Generar el ZIP final después de la
última revisión de código y datos. El video final debe recorrer la aplicación completa
y explicar el desarrollo y la ejecución de pruebas, además del consumo JSON.
