# Chat frontend (React + Vite + Tailwind CSS 4)

Cliente web del chat en tiempo real. Requiere el backend en ejecución.

## Puesta en marcha

1. Backend (desde la raíz del repositorio):
   ```bash
   docker compose up -d
   bun run dev
   ```
2. Frontend (desde `chat-frontend/`):
   ```bash
   bun install
   cp .env.example .env.local
   bun --bun run dev --host localhost --port 5173 --strictPort
   ```
3. Abre http://localhost:5173 (debe coincidir con `CLIENT_ORIGIN` del backend).
   Usa una ventana normal y otra privada para dos usuarios.

## Compilar

```bash
bun --bun run build
```

## Notas

- `VITE_BACKEND_URL` es pública (la ve el navegador); nunca pongas secretos en variables `VITE_*`.
- La sesión se guarda en `sessionStorage`, por pestaña.
- La conversación nueva aparece en el otro usuario al pulsar **Actualizar lista**.
