# API reference: Quiz Ludo API 1.0.0

Generated from `src/docs/openapi.yaml` by `npm run docs:api`. Base URL: `/api/v1`. Try every endpoint in Swagger UI at `/api/v1/docs/`.

Every error answers `{ "error": { "code": "...", "message": "..." } }`. "Login" means the header `Authorization: Bearer <token>`.

## Hub Contract

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/health` | Is the API up, and can it reach the database? | nothing | 200, 503 |
| GET | `/game-info` | What the Hub shows about this game | nothing | 200 |
| GET | `/results` | Finished games, every player, and the podium (rule 7) | X-Hub-Key | 200, 400, 401 |

## Accounts

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/auth/register` | Create a PLAYER account | nothing | 201, 400, 409 |
| POST | `/auth/login` | School ID and password in, a token out | nothing | 200, 400, 401 |
| GET | `/auth/me` | The account of the token | login | 200, 401 |
| GET | `/users` | List public account details | login | 200, 401, 403 |
| PATCH | `/users/{id}/role` | Change an account role | login | 200, 400, 401, 403, 404, 409 |

## Question bank

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/question-sets` | List owned question sets with pagination, search, and safe sorting | login | 200, 400, 401, 403 |
| POST | `/question-sets` | Create a question set | login | 201, 400, 401, 403 |
| GET | `/question-sets/{id}` | Read a question set, optionally including its questions | login | 200, 400, 401, 403, 404 |
| PATCH | `/question-sets/{id}` | Update an unused question set | login | 200, 400, 401, 403, 404, 409 |
| DELETE | `/question-sets/{id}` | Delete an unused question set | login | 204, 401, 403, 404, 409 |
| GET | `/question-sets/{id}/questions` | List questions in an owned set | login | 200, 400, 401, 403, 404 |
| POST | `/question-sets/{id}/questions` | Add a question with exactly one correct choice | login | 201, 400, 401, 403, 404, 409 |
| PATCH | `/question-sets/{id}/questions/{questionId}` | Update a question and its choices | login | 200, 400, 401, 403, 404, 409 |
| DELETE | `/question-sets/{id}/questions/{questionId}` | Delete a question from an unused set | login | 204, 401, 403, 404, 409 |
| PUT | `/question-sets/{id}/cover` | Upload a PNG or JPEG question-set cover | login | 200, 400, 401, 403, 404, 409, 413 |
| GET | `/uploads/covers/{filename}` | Fetch a publicly served uploaded question-set cover | nothing | 200, 404 |

## Gameplay

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/sessions` | Create a lobby for a question set | login | 201, 400, 401, 403, 404, 409 |
| GET | `/sessions/{code}` | Read a session by its six-digit code | nothing | 200, 400, 404 |
| PATCH | `/sessions/{code}` | Start or close a game, or advance to the next question | login | 200, 400, 401, 403, 404, 409 |
| GET | `/sessions/{code}/players` | List player nicknames and scores in a session | nothing | 200, 400, 404 |
| POST | `/sessions/{code}/players` | Join or rejoin a session | login | 200, 201, 400, 401, 403, 404, 409 |
| GET | `/sessions/{code}/question` | Read the current question and choices without its answer key | nothing | 200, 400, 404, 409 |
| POST | `/sessions/{code}/answers` | Submit one answer for the current question | login | 201, 400, 401, 403, 404, 409 |
| GET | `/sessions/{code}/leaderboard` | Read ranked scores and completion status | nothing | 200, 400, 404 |

## Documentation

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/openapi.json` | Download the OpenAPI 3 specification | nothing | 200 |
| GET | `/docs/` | Open interactive Swagger UI documentation | nothing | 200 |

