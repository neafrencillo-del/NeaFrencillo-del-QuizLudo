# [Quiz-Ludo] API

[![CS 313 check](https://github.com/neafrencillo-del/NeaFrencillo-del-QuizLudo/actions/workflows/check.yml/badge.svg)](https://github.com/neafrencillo-del/NeaFrencillo-del-QuizLudo/actions/workflows/check.yml)

Live API: https://quiz-ludo-neafrencillo.onrender.com/api/v1
API docs: https://quiz-ludo-neafrencillo.onrender.com/api/v1/docs/

Backend API for **[Quiz-Ludo]**, a tournament game for the SorSU Bulan Campus library.
CS 313 Software Engineering 1, A.Y. 2026-2027.

- Developer: [Nea_Frencillo] ([neafrencillo-del]), BSCS [3-1]
- Group and game concept: [Group-10]

This is my own build of my group's game concept. Every commit in this repository was made by me, with Git, on my own computer or in my own Codespace.

## Game concept

Quiz Ludo is an educational multiplayer game for 1–4 students. Each player has
two tokens; fast, correct quiz answers earn points and the opportunity to roll
and race around the Ludo board. Captures send an opponent's token back to base,
and the first player to bring both tokens home wins. The concept also includes
categories, a countdown timer, a leaderboard, and bots for unfilled seats.

This API milestone implements host-managed questions, timed question flow,
server-calculated quiz scores, and game leaderboards. Board movement and bot
behavior remain outside these gameplay endpoints.

**Tagline:** Think Fast, Answer Right, Roll the Dice, and Race to Victory!

## SE1 portfolio

- [Technical specification](docs/technical-spec.md)
- [Data dictionary](docs/data-dictionary.md) (generate with `npm run docs:dictionary`)
- [API reference](docs/api-reference.md) (generate with `npm run docs:api`)
- [User guide](docs/user-guide.md)
- [SE2 handoff](docs/se2-handoff.md)
- [Changelog](CHANGELOG.md)
- [System diagrams](docs/diagrams/)

## Tech stack

| Layer | Tool |
|---|---|
| Runtime | Node.js 22 LTS or newer |
| Web framework | Express 5 |
| Database | PostgreSQL 16 or newer |
| ORM and migrations | Sequelize 6 with sequelize-cli |

## Setup

```
git clone [repository-url]
cd [folder-name]
npm install
```

Copy `.env.example` to `.env`, then put your own PostgreSQL password in `DB_PASSWORD`.

```
npm run db:create     (first time only)
npm run db:migrate
npm run db:seed
npm run db:check
npm run dev
```

## Environment variables

| Key | Example | Purpose |
|---|---|---|
| NODE_ENV | development | Which config block to use |
| PORT | 3001 | Port the API listens on (the library assigns the final port at deployment) |
| DB_HOST | 127.0.0.1 | PostgreSQL host |
| DB_PORT | 5432 | PostgreSQL port |
| DB_NAME | your_game_slug | Database name: your game slug, with underscores |
| DB_USER | postgres | Database user |
| DB_PASSWORD | (your own) | Database password. Never commit this. |
| HUB_API_KEY | dev-hub-key | Key the Library Game Hub sends to read results. The library gives the real one at deployment. |
| JWT_SECRET | 64 random hex characters | Signs bearer tokens. Keep the real value in `.env` only. |
| JWT_EXPIRES_IN | 1h | Login-token lifetime |
| CORS_ORIGINS | http://localhost:5173 | Allowed browser origins |

## Endpoints (Hub Contract v1.3)

Base URL: `http://localhost:3001/api/v1`

| Method | Path | Who may call it | Purpose | Success |
|---|---|---|---|---|
| GET | /health | Anyone | Is the API up and can it reach the database? | 200 (503 when the database is down) |
| GET | /game-info | Anyone | Slug, name, group, developer, description, player limits, version | 200 |
| GET | /results | Library Game Hub with `X-Hub-Key` | Finished games, every player, and the top 3. Optional `?since=` | 200 (401 without the key) |
| POST | /auth/register | Public | Create a PLAYER account | 201 |
| POST | /auth/login | Public | Exchange school ID and password for a JWT | 200 |
| GET | /auth/me | Any authenticated account | Read the account in the bearer token | 200 |
| GET | /users | ADMIN | List accounts without password hashes | 200 |
| PATCH | /users/:id/role | ADMIN | Change another account's role | 200 (409 for self-change) |
| GET | /question-sets | HOST or ADMIN | List your sets (admins see all); supports `page`, `limit`, `sort`, `order`, and `q` | 200 |
| POST | /question-sets | HOST or ADMIN | Create a question set | 201 |
| GET | /question-sets/:id | Owning HOST or ADMIN | Read a set; `?include=questions` loads its questions | 200 |
| PATCH | /question-sets/:id | Owning HOST or ADMIN | Update a set until a game uses it | 200 (409 when frozen) |
| DELETE | /question-sets/:id | Owning HOST or ADMIN | Delete an unused set | 204 (409 when frozen) |
| GET | /question-sets/:id/questions | Owning HOST or ADMIN | List questions with pagination and optional `q` search | 200 |
| POST | /question-sets/:id/questions | Owning HOST or ADMIN | Add a question and its choices atomically | 201 |
| PATCH | /question-sets/:id/questions/:questionId | Owning HOST or ADMIN | Update an unused question | 200 (409 when frozen) |
| DELETE | /question-sets/:id/questions/:questionId | Owning HOST or ADMIN | Delete an unused question | 204 (409 when frozen) |
| PUT | /question-sets/:id/cover | Owning HOST or ADMIN | Upload a PNG/JPEG cover (max 1 MB) | 200 |
| POST | /sessions | Owning HOST or ADMIN | Create a lobby for a question set | 201 |
| GET | /sessions/:code | Anyone with the six-digit code | Read a session | 200 |
| PATCH | /sessions/:code | Session's HOST or ADMIN | Start/close a session or advance to the next question | 200 (409 for invalid progression) |
| POST | /sessions/:code/players | Any authenticated account | Join or rejoin by account | 201 / 200 |
| GET | /sessions/:code/players | Anyone with the six-digit code | List player nicknames and scores | 200 |
| GET | /sessions/:code/question | Anyone with the six-digit code | Read the current question and choices (never the answer key) | 200 |
| POST | /sessions/:code/answers | A seated authenticated player | Submit `question_id` and `choice_id` | 201 (400/403/409 on invalid requests) |
| GET | /sessions/:code/leaderboard | Anyone with the six-digit code | Read ranked scores and completion status; optional `?limit=` | 200 |

Register and log in to receive a bearer token. Protected endpoints require
`Authorization: Bearer <token>`; question-set endpoints require a `HOST` or
`ADMIN` account. The ERD has no public visibility field, so hosts only see their
own sets and admins can see all sets.

List responses use `{ "data": [...], "meta": { "page", "limit", "total", "pages" } }`.
Question creation accepts `choices` as objects containing `text` and `is_correct`;
the API requires exactly one correct option and derives its stored index. Questions
and their choices are created in one transaction. Once a game references a question
set, its content and metadata are frozen. Uploaded covers are served from `/uploads`.

## What "completed" means in my game

A player completed a game when they submitted an answer to every question in
that session's question set, whether those answers were right or wrong.

The server starts a 20-second timer for each question unless the question has a
custom `time_limit_sec`. A correct answer earns
`round(1000 × (1 − elapsed_ms / (2 × time_limit_ms)))`; a wrong or late answer
earns zero. The server measures elapsed time and determines correctness. A
`choice_id` is the zero-based position of a choice in the question's ordered
`choices_json` array. Each player may answer a question only once. Equal scores
share competition ranks (1, 2, 2, 4).

The host advances with `PATCH /sessions/:code` and
`{ "current_position": 2 }`; only the immediately following position is allowed.
The session begins at position 1 when changed to `RUNNING`. Attempting to skip
or advance beyond the last question returns 409.

## Tables

- `hosts`
- `users`
- `question_sets`
- `questions`
- `sessions`
- `session_players`
- `answers`

## Demo seed data

`npm run db:seed` inserts fictional rows for every table, including player
accounts, two hosts, a demo administrator (`2099-0007`), and a closed game
with three players who answered every question and one player who left early.
All seeded accounts use the demo password `QuizLudoDemo2026!`; player and host
accounts use school IDs `20990001` through `20990006`. The demo school IDs use
the `2099` prefix.

Session codes are generated by the API. A session can move from `LOBBY` to
`RUNNING` or `CLOSED`, and from `RUNNING` to `CLOSED`; closed games cannot
reopen. A player account can occupy only one seat per session. Rejoining returns
the existing seat and score. The leaderboard and Hub results both consider a
player complete after they have answered every question, regardless of
correctness.

Import `postman/Quiz-Ludo-API-Week-11.postman_collection.json` into Postman for
login, accounts, the question bank, and sessions. Run the "Log in (run this
folder first)" folder before the other folders; it saves bearer tokens for the
demo accounts. The final question-set DELETE switches `setId` back to the
persistent demo set.

The cover-upload requests use files in `postman/fixtures`. Postman resolves
those relative paths from its configured working directory, which defaults to
`Postman/files` and is separate from this repository. Set Postman's working
directory to the repository root, or select the fixture from this repository
in the file picker. Keep the collection path relative rather than saving a
machine-specific absolute path.

## Database scripts

| Command | What it does |
|---|---|
| npm run db:migrate | Runs migrations that have not run yet |
| npm run db:migrate:status | Lists every migration as up or down |
| npm run db:seed | Loads the seed data |
| npm run db:check | Counts the rows in every table |
| npm run db:reset | Empties the database, rebuilds every table and reloads the seed data |
| npm run check | Runs the same automatic check that GitHub runs after every push |

## Automated tests

Run `npm test` for the Jest unit and HTTP tests, or `npm run test:coverage` to
include line coverage. Tests use a separate PostgreSQL database named
`<DB_NAME>_test`; when `DATABASE_URL` is used, `_test` is appended to its
database name too. The test setup refuses to wipe a database whose name does
not end in `_test`.

## Deployment

`npm run start:render` applies pending migrations, creates the initial admin
account if it does not exist, and starts the API. Configure `DATABASE_URL`,
`JWT_SECRET`, `HUB_API_KEY`, `CORS_ORIGINS`, `ADMIN_SCHOOL_ID`, and
`ADMIN_PASSWORD` in the hosting dashboard. Set `DB_SSL=true` when the database
provider requires TLS. Only the configured CORS origins receive browser access;
the Hub key still protects `/results` independently of CORS.

The deployed service is available at
[`https://quiz-ludo-neafrencillo.onrender.com/api/v1`](https://quiz-ludo-neafrencillo.onrender.com/api/v1),
with interactive documentation at
[`/api/v1/docs/`](https://quiz-ludo-neafrencillo.onrender.com/api/v1/docs/).
The live database starts without demo seed rows. Sign in through Swagger UI as
the configured admin, register a host and two player accounts, then promote the
host with `PATCH /users/{id}/role`. The host can create a question set and its
questions, then create a session; have both players join, start the game,
answer each question, and close it. Read finished games from `/results` using
the live Hub key. Render's free service may sleep when idle, its local
filesystem is not persistent, and the free database has a limited lifetime.

For Postman, import `postman/Quiz-Ludo-Render.postman_environment.json` and
select the **Render** environment. Set `hubKey` to the live Hub key in Postman
without saving it into the collection or repository. The collection's demo
login folder is for the seeded local database; for live API access, sign in
through Swagger UI with the configured admin credentials.
