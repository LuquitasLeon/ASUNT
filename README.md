# Web de ASUNT

Sitio público, panel de administración y API de la Acción Social de la Universidad Nacional de Tucumán.

| Carpeta | Qué contiene |
|---|---|
| `apps/web` | Sitio y panel `/admin`. Next.js, React, Tailwind, GSAP |
| `apps/api` | API y base de datos. NestJS, TypeORM, PostgreSQL |
| `packages/contracts` | Tipos, bloques y definición de recursos que usan los dos |

## Empezar

Hace falta Node 22 o superior. PostgreSQL viene incluido para desarrollo.

```bash
npm install
npm run setup   # claves, base de datos, contenido inicial y noticias del sitio anterior
npm run dev     # sitio en http://localhost:3000 · panel en /admin · API en :4000/docs
```

`setup` crea `apps/api/.env` con claves al azar. Ahí están el usuario y la contraseña iniciales del panel (`ADMIN_EMAIL` y `ADMIN_PASSWORD`). La base de desarrollo se guarda fuera del proyecto, en `%LOCALAPPDATA%\asunt-web`.

## Comandos

| Comando | Para qué |
|---|---|
| `npm run build` | Compila todo. La API tiene que estar en marcha para generar las páginas |
| `npm run typecheck` | Revisa los tipos |
| `npm test` | Pruebas de la API, con un PostgreSQL temporal |
| `npm run e2e` | Pruebas en el navegador. Requiere el sitio en marcha y, la primera vez, `npx playwright install chromium` |
| `npm run import -w @asunt/api` | Vuelve a traer las noticias de asunt.org.ar |
| `npm run db:make-migration -w @asunt/api -- Nombre` | Crea una migración a partir de los cambios en las entidades |

## Cómo ampliarlo

**Un recurso nuevo** (por ejemplo, convenios):

1. Definí sus campos en `packages/contracts/src/resources.ts`. Con eso ya tiene validación, listado y formulario en el panel.
2. Creá la entidad extendiendo `BaseEntity` o `PublishableEntity`, y el servicio extendiendo `CrudService` o `PublishableService`.
3. Registrá el controlador con `createCrudController('convenios', ConveniosService)`.
4. Generá la migración y agregala a `database/migrations/index.ts`.

**Un bloque de contenido nuevo:** agregalo a `BLOCK_DEFINITIONS` en `packages/contracts/src/blocks.ts` y su componente en `apps/web/src/components/blocks`.

**Una animación nueva:** usá los componentes y hooks de `apps/web/src/components/motion`. Respetan el botón de pausa y la preferencia de movimiento reducido del sistema.

**Otro almacenamiento o correo:** implementá `StorageProvider` o `MailProvider`. El resto del código no cambia.

En páginas sobre temas sensibles, elegí el tono "Sobrio" en el panel: la página aparece sin animaciones de entrada.

## Diseño

Títulos con serifa y un color profundo por sección. Está pensado para personas mayores: texto grande, botones amplios con ícono y palabra, y poco recorrido.

- Los colores, las tipografías y los tamaños de título están en `apps/web/src/app/globals.css`.
- Cada sección define dos colores en `.sec-*`: `--c`, profundo y con texto blanco encima, y `--t`, suave, para fondos. Los componentes usan esas variables, así que un color se cambia en un solo lugar. El rojo queda reservado para emergencias.
- Los ocho accesos del inicio están en `apps/web/src/components/home/quick-access.tsx`. Una prueba controla que entren en la primera pantalla y que el inicio no se alargue.
- En el celular, `mobile-bar.tsx` deja fijos Inicio, Buscar, Emergencias y Menú.
- La portada del inicio se edita en el panel, en **Portada**. Cada diapositiva tiene un tipo:
  - **Foto:** con datos destacados.
  - **Teléfono con la app:** muestra la credencial y los botones de la app.
  - **Horarios de hoy en vivo:** muestra qué especialidades atienden y qué lugares están abiertos.
  - **Última noticia:** toma sola la más reciente con foto.
  - **Folletos de beneficios:** muestra los folletos de la página de beneficios.
- Las fotos actuales de la portada son provisorias, de Unsplash. Los créditos están en `apps/web/public/portada/CREDITOS.md`.
- La portada pasa sola cada 8 segundos, también con el mouse encima. Entre las dos flechas hay un botón de pausa y reanudar. También se detiene con «Pausar animaciones» del pie (se guarda en `asunt-movimiento`; el botón del medio puede reanudar solo la portada), mientras el foco del teclado está en un control o con la pestaña oculta. Si el sistema pide menos movimiento, sigue pasando pero sin animar la entrada.
- `Rule` dibuja los filetes, `SplitTitle` el título de cada página, `Reveal` la entrada de listas y `HourChart` los cuadros horarios.
- "Hoy atienden", en el inicio, se calcula con los horarios de especialistas cargados en el panel. No contempla feriados.

## Publicar

Hace falta un servidor con Node 22 o superior, PostgreSQL y un proxy con HTTPS (Nginx, Caddy o el de Plesk) que apunte solo al puerto 3000. La API escucha en `127.0.0.1:4000` y no debe quedar expuesta.

1. Copiá `apps/api/.env.example` como `apps/api/.env` y completá:
   - `DATABASE_URL` con la base real y `DEV_DATABASE=false`
   - `COOKIE_SECURE=true`
   - `JWT_SECRET` y `REVALIDATE_SECRET`, largos y al azar
   - `STORAGE_DIR`, una carpeta persistente fuera del código
   - `ADMIN_EMAIL` y `ADMIN_PASSWORD`
   - `SMTP_URL`, `MAIL_FROM` y `CONTACT_TO`, para recibir los mensajes por correo
2. Creá `apps/web/.env.local` con `API_URL=http://127.0.0.1:4000`, `SITE_URL=https://www.asunt.org.ar` y el mismo `REVALIDATE_SECRET`.
3. Instalá y cargá los datos:

   ```bash
   npm ci
   npm run build -w @asunt/contracts
   npm run db:migrate -w @asunt/api
   npm run db:seed -w @asunt/api
   npm run import -w @asunt/api   # antes de apagar el sitio anterior
   ```

4. Iniciá la API desde `apps/api` con `NODE_ENV=production node --env-file=.env dist/main.js`.
5. Con la API en marcha, compilá e iniciá la web: `npm run build -w @asunt/web` y `npm run start -w @asunt/web`.
6. Dejá los dos procesos bajo un administrador, como systemd o PM2.
7. Entrá al panel, creá un usuario por persona y cambiá la contraseña inicial.

En cada actualización repetí `npm ci`, la compilación y `db:migrate`, y reiniciá los dos procesos. Hacé copias de seguridad diarias de la base y de `STORAGE_DIR`.

Las direcciones del sitio anterior redirigen a las nuevas. Se administran en el panel, en "Redirecciones".
