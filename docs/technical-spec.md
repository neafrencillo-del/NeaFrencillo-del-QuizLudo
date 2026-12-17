# Technical specification: Quiz Ludo API

Version 1.0.0, SE1 final build. Developer: Nea Frencillo
([neafrencillo-del](https://github.com/neafrencillo-del)), BSCS 3-1.
Group: Group 10.

## 1. Purpose and scope

Quiz Ludo is an educational multiplayer game for one to four students. A host
prepares a question set and opens a game; players join with an account and
answer timed questions. The Library Game Hub reads finished-game results for
its shared game catalog.

SE1 delivers the Node.js/Express API, PostgreSQL schema, account and role
checks, host-managed question sets, game sessions, timed answer scoring,
leaderboards, and the Hub results contract. The SE2 frontend will provide the
player and host screens. Board movement, dice actions, and automatic bots are
not exposed by this API yet.

## 2. Architecture

![Architecture](diagrams/architecture.png)

A request enters Express through proxy handling, Helmet, CORS, JSON parsing, and
request logging. Static cover files are served from `/uploads`. API requests
then pass through the `/api/v1` router. The Hub and documentation routes are
mounted before optional bearer-token lookup; protected routes apply role and
input validation before controllers call services. Services enforce game rules
and coordinate repositories, which use Sequelize models to access PostgreSQL.
Errors flow to the final error handler and use the shared JSON error format.

| Layer | Folder | Responsibility | Never |
|---|---|---|---|
| Routes | `src/routes` | Map HTTP paths and methods to middleware and controllers. | Decide game rules or issue SQL. |
| Validators | `src/validators` | Validate and normalize request fields. | Read or change persistent data. |
| Controllers | `src/controllers` | Translate HTTP input into service calls and format responses. | Own business rules or build SQL. |
| Services | `src/services` | Enforce ownership, session transitions, scoring, and result rules. | Read HTTP headers directly or write SQL. |
| Repositories | `src/repositories` | Query and persist data through Sequelize. | Decide what a user is authorized to do. |
| Models | `src/models` | Map tables and relationships for Sequelize. | Replace migrations as the source of schema changes. |

## 3. Data

The PostgreSQL schema has seven tables: `users`, `hosts`, `question_sets`,
`questions`, `sessions`, `session_players`, and `answers`. Ordered answer
choices are stored as JSON text in `questions.choices_json`; there is no
separate choices table. See the [data dictionary](data-dictionary.md) for every
column's database type, nullability, default, constraints, and purpose.

![Entity relationship diagram](diagrams/erd.png)

The database enforces unique school IDs and emails, one host profile per user,
unique session codes, unique nicknames and accounts within a session, and at
most one answer per player per question per session. Named CHECK constraints
bound token positions and boolean-like fields. Foreign keys preserve
relationships: deleting a question set cascades to its questions, while
sessions, account seats, and owned question sets restrict deletion where that
would erase game history. Answer rows cascade with their session, question, or
player seat. The API maps selected constraint names to stable client-facing
errors in `src/errors/constraint-map.js`.

## 4. Security

| Concern | Decision |
|---|---|
| Passwords | `bcryptjs` hashes account passwords; plaintext passwords are not stored or returned. |
| Login and tokens | Login issues an HS256 JWT. `current-user` verifies it, reloads the account and current role from the database, and protected routes require `Authorization: Bearer <token>`. |
| Roles | New registrations are always `PLAYER`. Admin-only role changes grant `HOST` or `ADMIN`; host ownership is checked before modifying question sets or sessions. |
| Input | `express-validator` validates request bodies and query parameters; allow-listed sorting prevents user values becoming SQL identifiers. |
| Trust boundary | The server selects the current question, measures answer time, checks the stored answer key, calculates score, and rejects duplicate or out-of-order answers. Clients do not submit a score or correctness result. |
| Browsers (CORS) | `CORS_ORIGINS` allows configured frontend origins only. The API URL is not the frontend origin unless the browser app is served from that same origin. |
| The Hub | `/results` requires `X-Hub-Key`; comparison is timing-safe. Results are not public and may be filtered by a valid `since` timestamp. |

## 5. Quality

The Jest suite covers unit and HTTP behavior; run it with `npm test` and inspect
line coverage with `npm run test:coverage`. The final SE1 run recorded
9 suites and 30 tests; line coverage was 67.41%. The Postman collection has 95
requests, including 28 GETs, with 135 scripted `pm.test` checks. The Question
bank folder previously passed 22 requests and 27 assertions with no failures;
the complete collection was not re-run while preparing this portfolio.
`npm run check` is the project-wide milestone check.

## 6. Deployment

Render starts the service with `npm run start:render`, which applies pending
migrations, creates the initial administrator if needed, and starts Express.
The live API is
[`https://quiz-ludo-neafrencillo.onrender.com/api/v1`](https://quiz-ludo-neafrencillo.onrender.com/api/v1);
the interactive API docs are at
[`/api/v1/docs/`](https://quiz-ludo-neafrencillo.onrender.com/api/v1/docs/).
The hosting dashboard supplies database, JWT, Hub, CORS, and initial-admin
environment values. The free web service can sleep while idle, its local
filesystem is not persistent, and the free database has a limited lifetime.
Uploaded covers therefore need durable external storage before relying on them
in production.

## 7. Decisions and their reasons

| Decision | Reason | Alternative not taken |
|---|---|---|
| Store each question's ordered choices in `choices_json`. | The API creates and returns a question with its choices as one unit, and the current game reads them in order. | A separate choices table with extra joins and migrations. |
| Calculate correctness and points on the server. | Clients must not be trusted to reveal answer keys or award their own points. | Accepting a client-supplied score or `is_correct` value. |
| Use bearer JWTs and reload the account for each authenticated request. | Role changes and deleted accounts take effect without waiting for a token to expire. | Trusting a role embedded in a long-lived token without checking the account. |
| Keep both user accounts and host profiles. | `users` handles authentication and roles; `hosts` retains the host profile referenced by sessions and older question-set relationships. | Removing the host relationship while sessions and question sets still reference it. |
| Restrict deletion of records referenced by game history. | Finished sessions, seats, and answers must remain attributable to their owners. | Cascading account or session-history deletion. |
| Keep the API REST-based for SE1. | The contract is testable with HTTP and integrates with the Library Game Hub. | Adding WebSockets before the frontend and realtime requirements are defined. |
