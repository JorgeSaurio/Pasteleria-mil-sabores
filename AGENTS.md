# AGENTS.md — Bitácora de contexto y solicitudes

> Archivo de contexto persistente para agentes. Léelo **antes** de actuar.
> Su fin: evitar reenviar prompts largos que disparan el filtro de moderación del proveedor
> (`kostra:moderated` / `ModelArts.81011: Input text may contain sensitive information`).

## Objetivo recurrente
Realizar una **auditoría de seguridad** (frontend + backend) de Pastelería Mil Sabores, reportando
hallazgos por severidad, con evidencia (archivo:línea) y recomendaciones.

## Repositorios involucrados

| Repo | Ruta local | Stack |
|---|---|---|
| Frontend | `C:\Users\jorge\Desktop\Pasteleria-mil-sabores` | React 18 + TypeScript + Vite 6 + Bootstrap 5 + react-router-dom 6. Tests con Vitest + Testing Library + MSW |
| Backend | `C:\Users\jorge\Desktop\pasteleria-backend` | Java 21 + Spring Boot + Spring Security + JPA + JJWT + springdoc. Dos microservicios: `usuarios` (8082) y `productos` (8081). H2 (dev) / MySQL 8.4 (Docker) / Oracle (perfil) |

## Arquitectura resumida
- **Frontend**: SPA Vite. `src/` con `components/`, `pages/`, `routes/`, `services/` (contratos, http, local, mapeadores), `context/`, `hooks/`, `types/`. Servicios HTTP hacia los microservicios + implementación `local` (localStorage) heredada. Carpeta `legacy/` presente (código antiguo).
- **Backend**: dos microservicios independientes, cada uno con su propia base de datos.
  - `usuarios`: login JWT, refresh token (cookie HttpOnly `ms_refresh`, rotación + detección de robo), registro, perfil `/usuarios/me`, mantenedor.
  - `productos`: catálogo, categorías, cupones y boletas (checkout). Stock con bloqueo pesimista.
- Relación USUARIO→BOLETA es opcional y cruza servicios vía `Boleta.runCliente` (clave lógica, sin FK física).
- Seguridad: JWT HS256 (15 min) con `sub`=RUN, `rol`, `email`, `nombre`, `mayor50`; secreto `JWT_SECRET` compartido. BCrypt. Bloqueo tras 5 intentos. CORS con lista blanca (`CORS_ORIGENES`). Roles: ADMINISTRADOR, VENDEDOR (solo lectura), CLIENTE.
- Reglas de negocio: descuento por edad RF-02 (50% mayores de 50), cupón `FELICES50` (10%), no acumulables (se aplica el mayor).

## Endpoints backend (`/api/v1`)
- Auth: `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`.
- Usuarios: `POST /usuarios/registro` (público, rol CLIENTE), `GET|PUT /usuarios/me`, `GET|POST /usuarios` (ADMIN), `GET|PUT|DELETE /usuarios/{run}` (ADMIN).
- Productos: `GET /productos`, `/{id}`, `/por-ids`, `/ofertas` (público), `GET /productos/criticos` (ADMIN), `POST|PUT|DELETE /productos[/{id}]` (ADMIN).
- Categorías: `GET /categorias[/{id}]` (público), `POST|PUT|DELETE` (ADMIN).
- Cupones: `GET /cupones/{codigo}` (público).
- Boletas: `POST /boletas` (invitado o con JWT), `GET /boletas?...` (ADMIN, VENDEDOR), `GET /boletas/{codigo}`.

## Cuentas de prueba
| Rol | Correo | Contraseña | Nota |
|---|---|---|---|
| Administrador | jorgesoto@gmail.com | admin1 | Acceso total |
| Vendedor | vendedor@duoc.cl | vende1 | Solo lectura |
| Cliente | cliente@gmail.com | cliente1 | Tienda |
| Cliente 50+ | rosa@gmail.com | rosa50 | 50% dcto (RF-02) |

## Puntos candidatos de auditoría (registrar/actualizar al revisar)
- [ ] Fuga de secretos: `.env`, `JWT_SECRET`, credenciales en `docker-compose.yml` / `.env.example`.
- [ ] Validación de JWT: firma, expiración, algoritmo, verificación en ambos servicios.
- [ ] Manejo de refresh token: rotación, detección de reutilización, flags de cookie (Secure, SameSite, HttpOnly, Path).
- [ ] Control de acceso por rol: SecurityConfig vs. rutas reales; IDOR en `/boletas/{codigo}`, `/usuarios/{run}`.
- [ ] Validación de entrada (Bean Validation / validación front) e inyección (JPA, SQL nativo).
- [ ] CORS, CSRF, headers de seguridad.
- [ ] Rate limiting / fuerza bruta (bloqueo login).
- [ ] Lógica de negocio en servidor vs. cliente (precio, descuento, RUN los decide el servidor).
- [ ] Frontend: secretos expuestos, manejo de tokens en memoria/localStorage, XSS (`dangerouslySetInnerHTML`), dependencias desactualizadas.
- [ ] Dependencias con CVEs conocidas (package.json / pom.xml).

## Registro de solicitudes
| Fecha | Solicitud / contexto |
|---|---|
| 2026-12-20 | Auditoría de seguridad al frontend (`Pasteleria-mil-sabores`) y al backend (`\desktop\pasteleria-backend`). Un intento previo del agente fue **bloqueado por moderación del proveedor** (`ModelArts.81011`). Se crea este archivo para persistir contexto y evitar reenviar prompts largos. |
| 2026-12-20 | Ejecutada la auditoría de seguridad (revisión de código, sin ejecución). Veredictos publicados como **issues** en cada repo, etiqueta `security`. Se decide dejar `AGENTS.md` **versionado** (fuera de `.gitignore`). |

## Registro de avances

### 2026-12-20 — Auditoría inicial completada
Método: revisión estática de código de ambos repos (sin ejecución de código de producción).
Alcance: seguridad de autenticación/sesión, control de acceso, secretos, validación, CORS/CSRF, cabeceras, dependencias.
Resultado: 10 hallazgos → 6 en backend, 4 en frontend. Todos publicados como issues.

**Issues backend** (`github.com/JorgeSaurio/pasteleria-backend`):
- #6 [Alta] Secreto JWT embebido por defecto en el repositorio.
- #8 [Alta] Cuentas de demostración con credenciales conocidas activas por defecto.
- #5 [Media] Bloqueo de cuenta por correo permite DoS y no se comparte entre réplicas.
- #7 [Media] Token de acceso JWT no revocable en logout/cambio de contraseña.
- #9 [Media] Cookie de renovación sin atributo Secure por defecto.
- #10 [Baja] Cabeceras de seguridad incompletas y Swagger/H2 expuestos por configuración.

**Issues frontend** (`github.com/JorgeSaurio/Pasteleria-mil-sabores`):
- #22 [Baja] Política de contraseñas débil (4-10 caracteres).
- #23 [Baja] Cabeceras de seguridad solo aplicadas en vite preview.
- #24 [Info] Revisar dependencias con CVEs (npm audit / OSV).
- #25 [Info] Código legado en carpeta legacy/ sin mantener.

**Controles verificados como correctos (sin issue):**
- JWT: firma HS256 verificada localmente, emisor validado, expiración validada, mínimo 32 bytes de clave.
- Refresh token: 256 bits aleatorios, en BD solo hash SHA-256, rotación en cada uso y detección de reutilización con revocación masiva. Cookie HttpOnly + SameSite=Strict + Path acotado.
- Contraseñas con BCrypt; login con mensaje genérico y comparación contra hash ficticio (no revela si el correo existe).
- Control de acceso por rol en `SecurityConfig` de ambos servicios; el front solo oculta opciones.
- Precio/descuento/RUN decididos en el servidor (el cliente no puede alterar montos ni atribuirse compras); stock con bloqueo pesimista.
- Autorización de boletas (dueño o personal; invitado por UUID) y de `/usuarios/**` (ADMIN).
- CORS con lista blanca (sin `*`). Sin `dangerouslySetInnerHTML`/`innerHTML` en el front.
- Secretos por variables de entorno; `.env` no versionado (verificado en el historial de ambos repos).
- Validación de entrada con Bean Validation en backend y validaciones en front.

**No cubierto / pendiente:**
- Análisis de CVEs de dependencias (issue #24).
- Comportamiento de despliegue real (proxy, TLS, cabeceras del servidor) no verificable solo por código.

### 2026-12-20 — Reparación de severidad Alta (backend)
Rama `fix/auditoria-seguridad-alta` → PR #11 (`pasteleria-backend`). Tests: usuarios 19/19, productos 21/21.
- **#6 (Alta) resuelto:** `app.jwt.secreto=${JWT_SECRET}` sin valor por defecto; el arranque falla si falta. Requiere definir `JWT_SECRET` en el entorno y **rotar** el secreto previo si el repo fue público.
- **#8 (Alta) resuelto:** `cargar-datos-iniciales=false` por defecto (var `CARGAR_DATOS_INICIALES`); no se siembran credenciales conocidas en entornos reales. Para demos locales: `CARGAR_DATOS_INICIALES=true`.
- Los tests fijan secreto (36 bytes Base64 no nulo) y datos demo con `@TestPropertySource` (solo pruebas), sin depender de defaults de producción.
- Docs actualizados: `README.md`, `.env.example`, `docker-compose.yml` (vars `JWT_SECRET`, `CARGAR_DATOS_INICIALES`).
- Nota: `mvnw clean` falla offline (falta `plexus-utils` en el repo local); para limpiar, borrar `target/test-classes/application.properties` a mano. `mvn -o test` funciona.

**Pendiente de reparar (siguientes):** backend #7 (Media), #10 (Baja); frontend #22, #23 (Baja), #24, #25 (Info).

### 2026-12-20 — Reparación de severidad Media (backend, parte 1)
Rama `fix/auditoria-seguridad-media` → PR #12 (`pasteleria-backend`). Tests: usuarios 20/20.
- **#5 (Media) resuelto (DoS del bloqueo):** el freno por fuerza bruta (5 fallos → 5 min) ahora **solo aplica a intentos fallidos**; la contraseña correcta del dueño siempre entra y limpia el contador, así que un tercero no puede bloquear la cuenta conociendo el correo. Sigue en memoria: para varias réplicas falta caché compartida (Redis) y límite por IP (endurecimiento pendiente).
- **#9 (Media) resuelto (cookie `Secure`):** `app.cookie.segura` pasa a `true` por defecto (`COOKIE_SEGURA`). En local sobre HTTP se pone `COOKIE_SEGURA=false`. Docs en `.env.example` y README.
- Nuevo test: dueño con contraseña correcta entra tras fallos previos; 429 devuelve `Retry-After`.

**#7 (Media, JWT no revocable) — no se repara ahora:** requiere lista de revocación (por `jti`) en BD o caché compartida, rompiendo el diseño stateless actual. Se deja como mejora de arquitectura documentada; mitigación actual: el token de acceso dura 15 min y el refresh sí es revocable con detección de reuso.

### 2026-12-20 — Reparación de severidad Baja (backend)
Rama `fix/auditoria-seguridad-baja` → PR #13 (`pasteleria-backend`). Tests: usuarios 19/19, productos 23/23.
- **#10 (Baja) resuelto (cabeceras + Swagger/H2):** se agregan `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Strict-Transport-Security` y `Content-Security-Policy` en ambos servicios.
- Swagger/OpenAPI y consola H2 **cerrados por defecto** con `DOCS_HABILITADO=false`: esas rutas solo se marcan públicas con `DOCS_HABILITADO=true`; además `springdoc.api-docs.enabled`/`springdoc.swagger-ui.enabled` se apagan en la fuente. En local: `DOCS_HABILITADO=true` (+ `H2_CONSOLE=true` para la consola).
- Pruebas nuevas en productos: cabeceras presentes; `/v3/api-docs` y `/swagger-ui` exigen auth por defecto.
- Docs: `README.md`, `.env.example`, `docker-compose.yml` (var `DOCS_HABILITADO`).

**Backend pendiente:** solo #7 (Media, decisión de arquitectura). **Frontend pendiente:** #22, #23 (Baja), #24, #25 (Info).

### 2026-12-20 — Reparación de severidad Baja/Info (frontend)
Rama `fix/auditoria-seguridad-frontend` → PR (`Pasteleria-mil-sabores`). Tests: 70/70; `tsc --noEmit` y `eslint` OK.
- **#22 (Baja, contraseñas):** `validarPassword` exige **mínimo 12** (hasta 128) caracteres y **combinar letras y números**; texto de ayuda del formulario actualizado. Nuevas pruebas en `src/utils/validaciones.test.ts`.
- **#23 (Baja, cabeceras):** las cabeceras (CSP, `nosniff`, `Referrer-Policy`, `X-Frame-Options`) ahora también en `server.headers` (dev), además de `preview`. Plantillas de producción en `deploy/nginx.conf` y `deploy/netlify/_headers`.
- **#24 (Info, CVEs):** `npm audit fix` (sin breaking) corrigió `cross-spawn` (crítica) y `ws` (alta) → de 15 a 13 vulns. Informe y decisiones en `docs/seguridad-dependencias.md`. Pendiente planificado: `react-router` v7 (breaking) y tooling (eslint/vitest).
- **#25 (Info, legacy):** `legacy/` documentado como referencia no mantenida en `legacy/README.md` (acción no destructiva; se puede eliminar tras confirmación).
- **Nota:** #22 también toca el backend (`UsuarioRequestDTO` `@Size(min=4,max=10)`) — su fix queda en el repo backend, no en este PR.

**Backend pendiente:** #7 (Media, arquitectura) y endurecer política de contraseñas de #22 en `UsuarioRequestDTO`.

### 2026-12-20 — Política de contraseñas en backend (mitad de #22)
Rama `fix/politica-contrasenas` → PR #14 (`pasteleria-backend`). Tests: usuarios 21/21.
- `UsuarioRequestDTO.password`: de `@Size(4,10)` a `@Pattern` que exige **12–128** caracteres combinando **letras y números** (vacío permitido en edición = sin cambio). Mensaje y README actualizados.
- Prueba nueva: registro con contraseña débil devuelve `errores.password` (400). El seeding demo no usa el DTO.
- Con esto, front (#26) y backend quedan alineados en la política. El issue #22 (repo front) lo cierra el PR #26; este PR es la mitad backend.

**Estado auditoría:** backend #6,#8 (PR #11), #5,#9 (PR #12), #10 (PR #13), #22-parcial (PR #14) — mergeados/abiertos. Backend #7 abierto (arquitectura). Frontend #22–#25 (PR #26).

### 2026-12-21 — Fusiones pendientes + tercera pasada de auditoría
**1) Fusiones (a pedido del usuario):** se mergearon a `main` los PRs que quedaban abiertos.
- Backend `pasteleria-backend`: #24 (#17), #25 (#18), #26 (#19), #27 (#20), #29 (#21) → mergeados directos.
  #28 (#22, cabeceras+tamaño) **tenía conflicto** con #23 (filtro de tasa) en `productos/SecurityConfig.java`
  y `productos/application.properties`. Se resolvió a mano: se unen `FiltroTasaPublica` **y** `FiltroTamanoRequest`
  (ambos como parámetros del `filterChain` y ambos `addFilterBefore`), y se conservan **ambas** propiedades
  (`app.rate.publico.max-por-minuto` + `app.http.max-request-bytes`). Verificado: productos 28/28, usuarios 25/25. PR #28 mergeado.
- Frontend `Pasteleria-mil-sabores`: PR #28 (#27, open-redirect) → mergeado. Tests 73/73.
- Resultado: **0 PRs e issues abiertos** al cierre de las fusiones; `main` verde en ambos repos.

**2) Tercera pasada de auditoría (endurecimiento de lo recién fusionado):** revisión del código nuevo de los filtros.
Nuevos hallazgos (publicados como issues en `pasteleria-backend`, label `security`) y corregidos en **PR #32**
(`fix/ip-forwarded-confiable`), tests productos **33/33**, usuarios **30/30**:
- **#30 (Media) — freno por IP evadible falsificando `X-Forwarded-For`.** `FiltroTasaPublica` (productos) y
  `AuthController` (usuarios) leían la IP del primer salto de `X-Forwarded-For` sin validar el origen y sin
  `forward-headers-strategy`. Un cliente directo podía rotar la cabecera para sortear rate-limit y credential-spraying.
  **Fix:** helper `IpCliente` en ambos servicios; solo usa la cabecera si `remoteAddr` está en la lista blanca
  `app.proxy.confiar` (`PROXY_CONFIAR`, vacía por defecto = cabecera ignorada). Pruebas `IpClienteTest` + caso de spoofing.
- **#31 (Baja) — `LimitadorIntentos` sin cota de memoria.** Dos `ConcurrentHashMap` (por correo y por IP) crecían sin
  límite con claves rotativas (OOM). **Fix:** tope `MAX_ENTRADAS=10 000`, purga de expiradas y, si persiste, `clear()`.
  Prueba `losMapasNoCrecenSinLimite`.
- Cambios de config: propiedad `app.proxy.confiar` documentada en `application.properties` de ambos servicios y `.env.example`.

**3) Dependencias frontend:** `npm audit` sigue en 13 (1 alta: `react-router`). Se documentaron en
`docs/seguridad-dependencias.md` los advisories 2026 nuevos (ReDoS alta en `matchPath`, open-redirect con tab/backslash;
rango `<7.18.3`). Riesgo real bajo (sin SSR, sin navegación a URLs externas, `rutaInternaSegura` ya mitiga). PR front #29 (docs).

**Veredicto:** no se hallaron SQLi ni XSS explotables. Las correcciones de esta pasada son de endurecimiento
(evasión de frenos por IP y robustez de memoria), no de vulnerabilidades críticas. Backend CVEs de dependencias
Maven siguen sin analizar con herramienta dedicada (pendiente de proceso, no bloqueante).

**Pendiente/decisiones:** #7 (JWT no revocable) y #21 (migraciones) siguen documentados como decisión de arquitectura;
#24 (react-router v7) requiere migración planificada (breaking).

**Cierre 2026-12-21 (fusionado):** backend **PR #32** (#30, #31) y front **PR #29** (docs dependencias) **mergeados** a `main`.
Verificación post-merge en `main`: productos **33/33**, usuarios **30/30**, front **73/73**; **0 issues y 0 PRs abiertos** en ambos repos.

### 2026-12-21 — Bug dev: pantalla blanca con `npm run dev` (regresión #23)
**Síntoma:** `npm run dev` arranca pero el navegador queda en blanco; consola: `@vitejs/plugin-react can't detect preamble`.
**Causa:** el endurecimiento de cabeceras (#23 / PR #26) aplicó la **CSP estricta también a `server` (dev)** en `vite.config.ts`.
En dev Vite inyecta el preamble de React Refresh como `<script>` inline y el CSS como `<style>` inline, y el HMR usa WebSocket; `script-src/style-src 'self'` y `connect-src 'self'` los bloquean → el preamble no se ejecuta → React no monta → `#root` vacío.
**Fix (PR front #30, mergeado):** se separan cabeceras de dev vs. preview/producción. `server` usa una CSP relajada solo en dev (`script-src/style-src 'self' 'unsafe-inline'`, `connect-src 'self' ws: wss:`); `preview` y `deploy/*` siguen **estrictas** (sin `unsafe-inline`). Verificado: dev status 200, `tsc` OK, `eslint` OK, `vitest` 73/73. `'unsafe-inline'` queda **solo en dev**.

**Segunda causa (mismo bug, navegador embebido):** aun con la CSP relajada, el dev server seguía enviando
`X-Frame-Options: DENY` y `frame-ancestors 'none'`. El **Simple Browser de VS Code** (y cualquier previsualización en
iframe) carga la página en un webview → esas cabeceras la dejan en blanco. **Fix:** en **dev** se omite `X-Frame-Options`
y se quita `frame-ancestors 'none'` de la CSP (commit `9b89171`, fast-forward a `main`); `preview`/`deploy/*` conservan
ambas protecciones. Verificado con Chrome headless: `#root` renderiza la app (navbar presente).

### 2026-12-21 — Estado de cierre y mejoras futuras (backlog abierto por decisión, no bloqueante)
**Estado actual:** ambos repos en `main` sincronizados; **0 issues y 0 PRs abiertos**. Suites verdes
(backend productos 33/33, usuarios 30/30; front 73/73; `tsc` y `eslint` OK). `npm run dev` funciona.

**Mejoras futuras / pendientes por decisión (ninguna urgente ni bloqueante):**
- **Front #24 — migración `react-router` v6 → v7.** Única vuln `high` de runtime (`npm audit` = 13; el resto es
  tooling de dev). Riesgo real bajo (SPA sin SSR, sin navegación a URLs externas; `rutaInternaSegura` ya mitiga
  open-redirect). Cambio **breaking** ⇒ planificar con la suite de pruebas, no al vuelo.
- **Backend #7 — JWT no revocable.** Decisión de arquitectura: sin denylist por `jti` (rompería el stateless).
  Mitigado con TTL corto (5 min) + refresh revocable. Solo se abordaría con caché compartida (Redis).
- **Backend #21 — migraciones de esquema.** `DDL_AUTO` configurable; en producción adoptar Flyway/Liquibase y
  `DDL_AUTO=validate`. Depende del despliegue.
- **Proceso — CVEs de dependencias del backend sin analizar con herramienta dedicada.** Falta OWASP
  Dependency-Check / `versions:display-dependency-updates` y CI. **Único punto de auditoría aún no cubierto.**
- **Recomendado para evitar deuda:** montar CI con `npm audit --omit=dev` (fallar en `high`+) + dependency-check
  Maven, y agendar la migración a v7.

**Nota de endurecimiento ya aplicado:** los frenos por IP (rate-limit y login) solo confían en `X-Forwarded-For`
si `app.proxy.confiar`/`PROXY_CONFIAR` incluye la IP del proxy (vacío por defecto = cabecera ignorada). Al desplegar
detrás de un reverse proxy hay que definir `PROXY_CONFIAR` para recuperar la IP real del cliente.

## Cómo continuar (para el agente)
1. Lee este archivo y el `README.md` de cada repo en vez de pedir que se reenvíe el contexto.
2. Revisa el código directamente con herramientas de búsqueda/lectura.
3. Registra hallazgos en una sección nueva "Hallazgos" (severidad, evidencia, recomendación).
4. Actualiza este archivo al terminar, no al pedir permiso para reescribirlo.
