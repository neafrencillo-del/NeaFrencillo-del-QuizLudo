# User guide: Quiz Ludo API

Production base URL:
[`https://quiz-ludo-neafrencillo.onrender.com/api/v1`](https://quiz-ludo-neafrencillo.onrender.com/api/v1).
Interactive docs:
[`https://quiz-ludo-neafrencillo.onrender.com/api/v1/docs/`](https://quiz-ludo-neafrencillo.onrender.com/api/v1/docs/).
The local base URL is `http://localhost:3001/api/v1`.

## Players

1. Register with `POST /auth/register`, providing `school_id`, `full_name`,
   `email`, and `password`. Registration always creates a `PLAYER`.
2. Log in with `POST /auth/login`. Keep the returned token private and send it
   as `Authorization: Bearer <token>` on authenticated requests.
3. Join an open game with `POST /sessions/{code}/players` and a nickname. The
   six-digit code comes from the host. Joining again with the same account
   returns the existing seat; a different account cannot claim it.
4. Read the current prompt with `GET /sessions/{code}/question`. Submit
   `question_id` and the zero-based answer position as `choice_id` to
   `POST /sessions/{code}/answers`. The server starts a 20-second timer by
   default, or uses the question's `time_limit_sec`, and computes correctness
   and points. A player may answer each question once.
5. Check progress with `GET /sessions/{code}/leaderboard`. Players who answer
   every question are marked complete even if some answers are wrong; tied
   scores share competition ranks.

The current API implements the quiz and score flow. It does not yet expose dice
rolls, token movement, captures, or bot turns, even though the game concept
includes those board-game features.

## Hosts

1. Ask an administrator to assign your account the `HOST` role. Create a set
   with `POST /question-sets`, then add questions using
   `POST /question-sets/{id}/questions`. Each question needs at least two
   choices and exactly one correct choice. A PNG or JPEG cover can be uploaded
   with `PUT /question-sets/{id}/cover`.
2. Create a session with `POST /sessions` and the question-set ID. Share the
   returned six-digit `code` with players. New players can join while the game
   is in `LOBBY`.
3. Start with `PATCH /sessions/{code}` and `{ "status": "RUNNING" }`. The first
   question and its timer start then. Advance exactly one position at a time
   with `{ "current_position": 2 }`, then 3, and so on. Close the session with
   `{ "status": "CLOSED" }` when finished. A question set becomes read-only
   after a session uses it.

## Admins

On Render, the startup script creates the first administrator from
`ADMIN_SCHOOL_ID` and `ADMIN_PASSWORD` if no account exists yet. Keep those
values in the hosting dashboard, not in source control. An administrator can
list accounts with `GET /users` and change another account's role with
`PATCH /users/{id}/role`. The API does not allow an administrator to change
their own role.

## The Library Game Hub

Call `GET /results` with `X-Hub-Key` set to the configured `HUB_API_KEY`.
Results are never public. The optional `since` query parameter must be a valid
date-time; it returns only games that ended after that time. The response
includes the game slug, generation time, and finished games with their
players, completion state, ranks, and podium.

## When something goes wrong

Errors use the same shape: `{ "error": { "code": "...", "message": "..." } }`.
Common responses are `400 VALIDATION_FAILED` for invalid input, `401
AUTH_REQUIRED` or `INVALID_TOKEN` for missing or expired login, `401
HUB_KEY_REQUIRED` for the wrong Hub key, `403 FORBIDDEN` for a role or
ownership check, and `404` when a requested resource is absent. A `409`
indicates a conflict such as `NICKNAME_TAKEN`, `SEAT_ALREADY_TAKEN`,
`SESSION_NOT_JOINABLE`, `INVALID_STATUS_CHANGE`, `QUESTION_SET_IN_USE`, or
`ANSWER_ALREADY_SUBMITTED`. For Hub queries, an invalid `since` returns
`400 INVALID_SINCE`. Log in again after `INVALID_TOKEN`; do not retry an
unchanged invalid request.
