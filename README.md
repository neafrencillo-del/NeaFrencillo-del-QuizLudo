# [Quiz-Ludo] API

Backend API for **[Quiz-Ludo]**, a tournament game for the SorSU Bulan Campus library.
CS 313 Software Engineering 1, A.Y. 2026-2027.

- Developer: [Nea_Frencillo] ([neafrencillo-del]), BSCS [3-1]
- Group and game concept: [Group-10]

This is my own build of my group's game concept. Every commit in this repository was made by me, with Git, on my own computer or in my own Codespace.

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

## Endpoints (Hub Contract v1.2)

Base URL: `http://localhost:3001/api/v1`

| Method | Path | Purpose | Success |
|---|---|---|---|
| GET | /health | Is the API up and can it reach the database? | 200 (503 when the database is down) |
| GET | /game-info | Slug, name, group, developer, description, player limits, version | 200 |
| GET | /results | Finished games, every player, and the top 3. Needs the `X-Hub-Key` header. Optional `?since=` | 200 (401 without the key) |
| GET | /question-sets | List your sets (admins see all) | 200 |
| POST | /question-sets | Create a question set | 201 |
| GET | /question-sets/:id | Read a set you own | 200 |
| PATCH | /question-sets/:id | Update a set you own | 200 |
| DELETE | /question-sets/:id | Delete a set you own | 204 |

Question-set endpoints require a seeded `HOST` or `ADMIN` account via the
development-only `X-Demo-User` header. The ERD has no public visibility field,
so hosts only see their own sets; admins can see all sets.

## What "completed" means in my game

A player completed a game when they submitted an answer to every question in
that session's question set, whether those answers were right or wrong.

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
accounts and a closed game with three players who answered every question and
one player who left early. It also creates two host accounts; use
`X-Demo-User: 20990005` or `X-Demo-User: 20990006` for host requests. The demo
school IDs use the `2099` prefix.

Import `postman/Quiz-Ludo-API-Week-11.postman_collection.json` into Postman to
run the question-set CRUD and validation cases. Run the create request first;
it saves the created set ID for the later requests. The final DELETE test
switches `setId` to the persistent demo set so the read request still works
after a complete collection run.

## Database scripts

| Command | What it does |
|---|---|
| npm run db:migrate | Runs migrations that have not run yet |
| npm run db:migrate:status | Lists every migration as up or down |
| npm run db:seed | Loads the seed data |
| npm run db:check | Counts the rows in every table |
| npm run db:reset | Empties the database, rebuilds every table and reloads the seed data |
| npm run check | Runs the same automatic check that GitHub runs after every push |
