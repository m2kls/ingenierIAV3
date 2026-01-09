# EngiTutor AI

Web pública tipo chat para ingeniería/física/matemáticas con UI minimalista, asignaturas por sidebar, respuestas estructuradas y soporte LaTeX.

## Ejecutar (local)
1) `npm install`
2) `cp .env.example .env`
3) `npm run db:push`
4) `npm run dev`

## Variables de entorno
- `LLM_PROVIDER` = `demo` | `openai` (por defecto demo)
- `OPENAI_API_KEY` (si `LLM_PROVIDER=openai`)
- `DATABASE_URL` (por defecto sqlite local)

## Deploy
Compatible con Vercel / Render / Railway (SQLite local para MVP; para producción real se recomienda Postgres).


## Modelo recomendado
Por defecto el ejemplo usa `gpt-5-chat-latest` (GPT‑5 para Chat) vía Responses API.
