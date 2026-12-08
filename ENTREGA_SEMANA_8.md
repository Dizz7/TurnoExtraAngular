# Entrega — Semana 8 · TurnoExtraAngular

Daniel Alarcón · DSY2202 · Experiencia 3

## Ejecutar la aplicación completa

1. Extraer el ZIP y abrir una terminal en la carpeta `TurnoExtraAngular`.
2. Iniciar Docker Desktop.
3. Ejecutar:

```bash
docker compose up --build -d --wait
docker compose ps
```

Abrir http://localhost:8080. Ambos servicios deben estar saludables. La primera
construcción necesita Internet. Si el puerto está ocupado, usar
`TURNOEXTRA_PORT=8081 docker compose up --build -d --wait` y abrir localhost:8081.
Para detener: `docker compose down`. Los datos persisten en `data/db.json`.

No ejecutar `npm run api` simultáneamente con Docker sobre el mismo archivo.
Para desarrollar sin Docker, ejecutar `npm ci`, luego `npm run api` y `npm start`
en terminales distintas. Abrir http://localhost:4200.

## Cuentas y recorrido de revisión

| Rol | Correo | Contraseña inicial |
| --- | --- | --- |
| Cliente | cliente@turnoextra.demo | Cliente123 |
| Administrador | admin@turnoextra.demo | Admin123 |

Usar datos ficticios. Las cuentas son locales al navegador y sus contraseñas iniciales
pueden cambiar si se modifican desde la aplicación. JSON Server no autoriza por rol.

- Consultar categorías, buscar un juego y abrir su detalle.
- Entrar como administrador; crear un juego temporal, editarlo y eliminarlo con confirmación.
- Usar «Restaurar datos de ejemplo» para recuperar los doce juegos iniciales si se borraron:
  requiere confirmación, reinicia sus campos y stock a 10 y conserva otros identificadores.
- Entrar como cliente, agregar un juego y confirmar una compra simulada. Verificar comprobante,
  carrito vacío y descuento de stock. El cliente no puede entrar a `/admin`.
- Detener y volver a iniciar los contenedores: los cambios del catálogo permanecen.

## Pruebas y documentación técnica

Con Node.js 24, npm y Chrome instalados:

```bash
npm ci
npm test -- --watch=false --browsers=ChromeHeadless
npm run build
npm run docs:build
```

Último resultado observado: 137 pruebas aprobadas con Jasmine/Karma y Chrome integrado.
El aviso Jasmine/ESM se mantiene; no equivale a un test fallido. La compilación conserva
la advertencia del tamaño inicial sobre 500 kB. No se han ocultado esos avisos.

Compodoc se genera en `documentation/`. Para abrirlo con `npm run docs:serve`, detener
antes Docker, pues ambos usan 8080, o mantener Docker en 8081. Documentación:
http://127.0.0.1:8080. Los archivos generados no se incluyen en el ZIP; son reproducibles.

## Contenido del paquete

Código Angular y pruebas, recursos públicos, `data/db.json`, Dockerfile, compose.yaml,
configuración NGINX, servicio API, ambos package-lock.json, configuración Angular/TypeScript,
Compodoc, workflow y documentación del proyecto. Se excluyen `node_modules`, `.git`,
`.angular`, `dist`, `documentation`, cobertura, archivos del sistema y configuración local
del editor. No se requieren claves de servicios externos.

## Pendientes del estudiante antes de enviar

- Revisar los cambios y hacer commit/push. Repositorio: https://github.com/Dizz7/TurnoExtraAngular
- Actualizar Trello con evidencia y comprobar que el enlace tenga acceso para el profesor.
- Grabar y publicar el video en la plataforma indicada; comprobar el acceso al enlace.
- Adjuntar ZIP y enlaces de repositorio, Trello y video en el AVA según su formulario.
- Comprobar fecha, tamaño máximo y cualquier indicación final del profesor en el AVA.
- Si se cambia código o datos después de generar el ZIP, generar una nueva entrega.

GitHub Pages aloja únicamente la interfaz estática; no demuestra el CRUD completo de
Semana 8 porque no ejecuta JSON Server ni Docker. El recorrido funcional de esta entrega
se muestra con Docker local. No se ha realizado el envío al AVA ni publicado un video.
