# SE2 handoff: building the Quiz Ludo frontend

## Connection

| Item | Value |
|---|---|
| Base URL (production) | `https://quiz-ludo-neafrencillo.onrender.com/api/v1` |
| API docs | `https://quiz-ludo-neafrencillo.onrender.com/api/v1/docs/` |
| OpenAPI document | `https://quiz-ludo-neafrencillo.onrender.com/api/v1/openapi.json` |
| Base URL (local) | `http://localhost:3001/api/v1` |
| Contract | Hub Contract v1.3 and the OpenAPI 3 document at `src/docs/openapi.yaml` |
| CORS | Set `CORS_ORIGINS` to the exact browser origin serving the frontend. The backend URL is not the frontend origin. Local Vite uses `http://localhost:5173`. |
| Login | `POST /auth/login`, then send `Authorization: Bearer <token>` on protected calls. Treat the token as a credential; keep it in memory or an appropriately protected session store. On `401 INVALID_TOKEN`, clear it and return to login. |
| First request | Render's free web service may sleep while idle. Show a loading state during the first request and use `GET /health` to distinguish a cold start from an API/database failure. |

Set development CORS locally in `.env`; configure the production frontend origin in Render's environment settings. Do not put Hub keys, JWT secrets, or admin passwords in frontend code. The Hub key is for the Library Game Hub, not for browser clients.

## Screens and the endpoints they use

| Screen | Endpoints |
|---|---|
| Create account and sign in | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Host question bank | `GET /question-sets`, `POST /question-sets`, nested question list/create/update/delete, `PUT /question-sets/{id}/cover` |
| Host lobby | `POST /sessions`, `GET /sessions/{code}`, `GET /sessions/{code}/players`, `POST /sessions/{code}/players` |
| Player question round | `GET /sessions/{code}/question`, `POST /sessions/{code}/answers`; display server-calculated scores |
| Host controls | `PATCH /sessions/{code}` to start, advance one question, or close |
| Results | `GET /sessions/{code}/leaderboard`; Hub-only `GET /results` is not a frontend endpoint |

Use the OpenAPI document for request schemas, response shapes, and status
codes. Question choices are returned in order; the API does not expose the
correct answer in the question-read response.

## Known limits and the SE2 backlog

1. Add server endpoints and tests for dice rolls, legal token movement, captures,
   and winning both tokens home. The current API stores some board state but
   does not expose these actions.
2. Add realtime delivery (for example, WebSockets or server-sent events) after
   the frontend's room-update needs are agreed. The current interface is REST.
3. Implement and test computer-controlled players; the current join flow is
   account-based and does not fill seats with bots.
4. Move uploaded covers from the Render instance's ephemeral filesystem to
   durable object storage before relying on them across deploys or restarts.
