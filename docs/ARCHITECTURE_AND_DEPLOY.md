# GreenAir AI — Arquitectura, Seguridad y Despliegue (GitHub + Render)

## 1. Arquitectura General

GreenAir AI separa estrictamente la interfaz de usuario (React + Vite + Tailwind CSS) del servidor Express/Node.js para proteger credenciales privadas, validar permisos de escritura y consumir APIs externas de forma segura:

- **Frontend (`src/`)**:
  - Catálogo administrable con búsqueda, filtrado combinado/independiente por actividad y accesibilidad (`Senderos accesibles`), y CRUD completo con confirmación explícita.
  - Mapa interactivo con Google Maps (`@vis.gl/react-google-maps` + `AdvancedMarker`) sincronizado bidireccionalmente con la lista, el panel de detalles y la telemetría ambiental.
  - Panel de Calidad del Aire conectado al backend `/api/air-quality` (sin datos simulados).
  - Asistente inteligente con Gemini conectado al backend `/api/assistant` con contexto en vivo del catálogo y la medición actual de calidad del aire.
- **Backend (`server.ts` + `server/`)**:
  - Sirve el API REST bajo `/api/*` y los archivos estáticos en producción.
  - **Capa de Repositorio (`server/repositories/spacesRepository.ts`)**: se conecta a Supabase (`@supabase/supabase-js`) usando `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` en el servidor. Si aún no se configuraron las variables de Supabase, utiliza almacenamiento local persistido (`server/data/spaces.local.json`) con la misma semilla inicial para pruebas inmediatas.
  - **Control de Escritura (`server/lib/auth.ts`)**: las consultas (`GET`) son públicas, mientras que las mutaciones (`POST`, `PUT`, `DELETE` sobre `/api/spaces`) exigen un token `Authorization: Bearer` emitido por el servidor tras validar `ADMIN_ACCESS_KEY` (o la contraseña administrativa reclamada en el primer arranque y almacenada con hash `scrypt`).
  - **Servicio Ambiental (`server/services/airQualityService.ts`)**: consulta en vivo la API real de **Open-Meteo Air Quality** (y opcionalmente **WAQI/AQICN** si `WAQI_API_TOKEN` está definido), validando cobertura real y devolviendo errores explícitos ante fallos o coordenadas sin datos.
  - **Servicio Gemini (`server/services/geminiService.ts`)**: utiliza `@google/genai` exclusivamente en el servidor con `GEMINI_API_KEY`.

---

## 2. Configuración de Supabase

1. Crea un proyecto nuevo en [Supabase](https://supabase.com).
2. Abre **SQL Editor** y ejecuta primero el contenido de `supabase/schema.sql`.
3. Luego ejecuta `supabase/seed.sql` para cargar los 6 parques iniciales de Asunción y alrededores.
4. En **Project Settings → API**, copia:
   - `Project URL` → `SUPABASE_URL`
   - `service_role` secret key → `SUPABASE_SERVICE_ROLE_KEY` (nunca expongas esta clave en el frontend ni con prefijo `VITE_`).

---

## 3. Variables de Entorno

Copia `.env.example` a `.env` para desarrollo local y configura las variables en tu plataforma de despliegue:

| Variable | Uso | Dónde vive |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Clave de API de Google Gemini | Solo servidor |
| `GEMINI_MODEL` | Modelo compatible (ej. `gemini-2.5-flash` o `gemini-4-hydrogen`) | Solo servidor |
| `VITE_GOOGLE_MAPS_API_KEY` | Clave pública restringida por HTTP referrer para Google Maps JS | Cliente / Build |
| `SUPABASE_URL` | URL de tu proyecto Supabase | Solo servidor |
| `SUPABASE_SERVICE_ROLE_KEY` | Clave service_role para escrituras autorizadas desde Express | Solo servidor |
| `ADMIN_ACCESS_KEY` | Clave maestra de administrador para CRUD (`POST`/`PUT`/`DELETE`) | Solo servidor |
| `WAQI_API_TOKEN` | Token opcional de AQICN/WAQI (si falta, usa Open-Meteo real) | Solo servidor |

---

## 4. Subir el Proyecto a GitHub

```bash
git init
git add .
git commit -m "feat: GreenAir AI full-stack app with Supabase, Google Maps, Open-Meteo & Gemini"
git branch -M main
git remote add origin https://github.com/<tu-usuario>/greenair-ai.git
git push -u origin main
```

Asegúrate de que `.env` y `server/data/*.json` permanezcan en `.gitignore` para no subir secretos ni datos locales.

---

## 5. Despliegue en Render

1. Inicia sesión en [Render](https://render.com) y selecciona **New + → Web Service**.
2. Conecta tu repositorio de GitHub `greenair-ai`.
3. Configura los parámetros del servicio:
   - **Runtime**: `Node` (Node 22+)
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
4. En la sección **Environment Variables**, añade:
   - `NODE_ENV` = `production`
   - `GEMINI_API_KEY` = tu clave de Gemini
   - `GEMINI_MODEL` = `gemini-2.5-flash`
   - `VITE_GOOGLE_MAPS_API_KEY` = tu clave de Google Maps JS (restringida al dominio `*.onrender.com`)
   - `SUPABASE_URL` = URL de tu proyecto Supabase
   - `SUPABASE_SERVICE_ROLE_KEY` = clave `service_role` de Supabase
   - `ADMIN_ACCESS_KEY` = contraseña segura para administración CRUD
5. Haz clic en **Deploy Web Service**. Render ejecutará `vite build` y arrancará `node server.ts` sirviendo el frontend y los endpoints `/api/*` en el puerto asignado por `PORT`.
