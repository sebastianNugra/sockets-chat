# Funcionamiento y pruebas del proyecto

Chat en tiempo real: backend con API REST y Socket.IO, y un cliente web en React.
El enunciado de la práctica está en [README.md](README.md).

## Tecnologías

| Parte | Herramientas |
| --- | --- |
| Backend | Bun, Express 5, Socket.IO 4, Prisma 7, Zod, JWT, bcrypt |
| Base de datos | PostgreSQL 17 (Docker) |
| Frontend (`chat-frontend/`) | React 19, Vite, Tailwind CSS 4 |

## Requisitos

- [Bun](https://bun.sh)
- Docker Desktop **abierto**
- Puertos libres: `3000` (API), `5173` (web) y `5433` (PostgreSQL)

## Instalación

### 1. Backend (en la raíz del proyecto)

```bash
bun install
cp .env.example .env
```

El archivo `.env` no se sube al repositorio, cada persona crea el suyo.
Genera una clave propia y pégala en `JWT_SECRET`:

```bash
bun -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

| Variable | Para qué sirve |
| --- | --- |
| `PORT` | Puerto de la API (3000) |
| `DATABASE_URL` | Conexión a PostgreSQL; el valor de ejemplo coincide con `compose.yaml` |
| `JWT_SECRET` | Firma de los tokens, mínimo 32 caracteres |
| `CLIENT_ORIGIN` | Dirección del frontend permitida por CORS |

La contraseña de PostgreSQL que aparece en `compose.yaml` es solo para desarrollo local.

Levanta la base de datos, crea las tablas e inicia el servidor:

```bash
docker compose up -d
bun run db:migrate
bun run db:generate
bun run dev
```

Comprobación: http://localhost:3000/api/health debe responder
`{"status":"ok","database":"connected"}`.

### 2. Frontend (en otra terminal)

```bash
cd chat-frontend
bun install
cp .env.example .env.local
bun --bun run dev --host localhost --port 5173 --strictPort
```

Abre http://localhost:5173.

## Cómo probarlo en el navegador

1. Abre http://localhost:5173 en una ventana normal y crea una cuenta (por ejemplo, Ana).
2. Abre una ventana privada y crea otra cuenta (por ejemplo, Luis).
3. Con Ana, escribe "Luis" en **Buscar por nombre o correo** y selecciónalo.
4. Envía un mensaje. La conversación se crea al enviar el primero.
5. En la ventana de Luis el mensaje aparece sin recargar. Responde.
6. Recarga una ventana y abre el chat: el historial se conserva.

También puedes probar:

- El botón de luna/sol cambia entre tema claro y oscuro.
- El botón para mostrar u ocultar la contraseña.
- Detén el backend (`Ctrl+C`): cambia el indicador de conexión. Al iniciarlo, se reconecta.
- La sección **Llamadas** es solo visual; todavía no está implementada.

## Cómo probarlo sin interfaz (cliente de terminal)

Con el backend en ejecución, en PowerShell:

```powershell
$api = "http://localhost:3000/api"
function Registrar($nombre, $correo) {
  Invoke-RestMethod "$api/auth/register" -Method Post -ContentType "application/json" `
    -Body (@{ name = $nombre; email = $correo; password = "clave-de-prueba" } | ConvertTo-Json)
}
$ana = Registrar "Ana" "ana@example.com"
$luis = Registrar "Luis" "luis@example.com"

$conv = Invoke-RestMethod "$api/conversations" -Method Post -ContentType "application/json" `
  -Headers @{ Authorization = "Bearer $($ana.token)" } `
  -Body (@{ memberIds = @($luis.user.id) } | ConvertTo-Json)

"bun run test:chat $($ana.token) $($conv.conversation.id)"
"bun run test:chat $($luis.token) $($conv.conversation.id)"
```

Ejecuta cada uno de los dos comandos impresos en una terminal distinta y escribe:
lo que envía una aparece en la otra. Si los correos ya existen, usa otros.

## API REST

Todas las rutas, salvo registro, login y health, requieren `Authorization: Bearer TOKEN`.

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/health` | Estado del servidor y la base de datos |
| POST | `/api/auth/register` | `{ name, email, password }` (contraseña de 8 caracteres o más) |
| POST | `/api/auth/login` | `{ email, password }` |
| GET | `/api/users` | Lista de usuarios; `?q=texto` busca por nombre o correo |
| POST | `/api/conversations` | `{ memberIds, title? }` |
| GET | `/api/conversations` | Mis conversaciones, con su último mensaje |
| GET | `/api/conversations/:id/messages` | Historial; `?limit=30&before=ID` pagina |
| POST | `/api/conversations/:id/messages` | `{ content }` |

## Socket.IO

- Conexión: `io("http://localhost:3000", { auth: { token } })`
- Enviar: `message:send` con `{ conversationId, content }`; responde `{ ok, message }` o `{ ok: false, error }`
- Recibir: `message:new`, solo para los participantes de la conversación

## Estructura

```text
src/             Backend: routes, controllers, services, middlewares, sockets
prisma/          Esquema y migraciones
scripts/         Cliente de terminal para pruebas
chat-frontend/   Cliente web
```

## Problemas comunes

| Síntoma | Solución |
| --- | --- |
| `failed to connect to the docker API` | Abre Docker Desktop y espera a que inicie |
| `Configuración de entorno inválida` | Falta el archivo `.env` o alguna variable |
| Error de CORS en el navegador | Abre exactamente `http://localhost:5173` (no `127.0.0.1`) |
| Error al importar el cliente de Prisma | Ejecuta `bun run db:generate` |
