# Development journey: Quiz-Ludo API

Student: Nea Frencillo · Section: 3-1 · Group: Group-10

One entry per milestone, written the week you did it. Newest at the bottom.

## M1 · Accounts, passwords and tokens
- Dates worked: Dec 17–18, 2026 · 3 hours
- Goal: Build the account, password, token, and role-based access foundation.
- What I built: Added password hashing, registration and login APIs, JWT account loading, admin account/role routes, demo credentials, and bearer-token Postman flows on top of the Week 12–18 setup.
- Evidence: Local configuration and Jest unit checks passed. No pull request or commit was created, as requested.
- Problem I hit: The legacy demo-account header bypassed authentication, and seeded users had no password hashes.
- How I solved it: Added a nullable password-hash migration and idempotent demo-password seeder, then replaced identity headers with signed bearer tokens and fresh database role checks.
- Decision I made and why: New registrations always become PLAYERs; only an administrator may promote another account, preventing self-promotion.
- Changes to my design set: none
- What I would explain to a classmate: Authentication proves who logged in; authorization checks what that account may do. A JWT is signed, not encrypted, and passwords are stored as slow bcrypt hashes.

## M2 · The question bank
- Dates worked: Dec 18, 2026
- Goal: Build a searchable, paginated question bank with safe nested edits and cover uploads.
- What I built: Added pagination and allow-listed sorting/search, nested question and choice endpoints, set-freeze rules, and PNG/JPEG cover uploads.
- Evidence: Week 13 question-bank Postman requests and focused API checks passed, including publicly serving an uploaded cover when the fresh-database checker overrides the API base URL.
- Problem I hit: Existing questions store choices as JSON text and the correct choice as an index, rather than a separate choices table. The cover check also used the saved Postman base URL instead of the checker's runtime override.
- How I solved it: Accepted choice objects at the API boundary, validated exactly one correct choice, then stored the ordered text array and server-calculated index in the existing columns. Built the public cover URL from Postman's resolved `baseUrl` so it uses the active test server.
- Decision I made and why: A set becomes immutable once referenced by a game, so historical sessions keep the content they were created to use.
- Changes to my design set: added nullable `cover_url` to `question_sets`.
- What I would explain to a classmate: Sort columns must come from an allow-list, while search values stay bound parameters; database transactions keep nested changes all-or-nothing.

## M3 · Gameplay
- Dates worked: Dec 18, 2026
- Goal: Make question timing, answer validation, scoring, and rankings server-authoritative.
- What I built: Added a per-question timer, current-question and answer endpoints, atomic scoring, duplicate-answer protection, and a completed-aware leaderboard.
- Evidence: Scoring/rank Jest tests and the whole-game Postman flow pass.
- Problem I hit: This schema stores choices as an ordered JSON array, not as rows with separate choice IDs.
- How I solved it: Defined `choice_id` as the zero-based position in that array; clients submit only the question and choice IDs while the server measures time and calculates correctness and points.
- Decision I made and why: A correct answer earns `round(1000 × (1 − elapsed_ms / (2 × time_limit_ms)))`; wrong or late answers earn zero. Missing timers use a documented 20-second default.
- Changes to my endpoint table: Added `GET /sessions/:code/question`, `POST /sessions/:code/answers`, and `GET /sessions/:code/leaderboard`; extended `PATCH /sessions/:code` to advance only one position. No endpoints were dropped. Kept `current_question_index` in responses for compatibility and added `current_position`.
- What I would explain to a classmate: The answer score is calculated and incremented in the same transaction as the answer row; a unique constraint prevents duplicate answers, and equal scores use competition ranks such as 1, 2, 2, 4.

## M4 · Automated tests and server preparation
- Dates worked: Dec 18, 2026
- Goal: Add a test pyramid and prepare the API for a hosted PostgreSQL service.
- What I built: Added unit and HTTP tests, Jest coverage scripts, a dedicated `_test` database, CORS and Helmet middleware, proxy awareness, DATABASE_URL/SSL support, and an idempotent first-admin bootstrap for Render.
- Evidence: `npm test` passed 26 tests; `npm run test:coverage` passed with 66.02% line coverage. HTTP tests verify allowed and rejected origins and security headers; production-mode startup on the isolated test database returned healthy and accepted the bootstrapped admin login.
- Problem I hit: A broad test cleanup could erase development data if test configuration reused the regular database name.
- How I solved it: Test mode suffixes database names with `_test`, and the wipe helper refuses to run in test mode unless that suffix is present.
- Decision I made and why: Hosted connection strings are parsed into Sequelize settings so the same migration CLI and API configuration work with local DB_* settings or DATABASE_URL; TLS is enabled only when DB_SSL=true.
- Changes to my endpoint table: none; added middleware and test coverage without changing route contracts.
- What I would explain to a classmate: Unit tests mock repositories to test service rules quickly; Supertest exercises the actual middleware-to-database path against a separate test database. CORS controls browser access, not server-to-server protection like the Hub key.

## M5 · API documentation and deployment

## M6 · The SE1 portfolio and the release

## M7 · The Test Report
