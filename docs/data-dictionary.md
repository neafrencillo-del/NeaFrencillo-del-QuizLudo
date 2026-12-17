# Data dictionary

Generated from the database by `npm run docs:dictionary` on 2026-12-18, then described by hand.

### `answers`

Table description: Stores each player's selected choice, result, and response time for a question in a session.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `id` | integer | no | auto number | PK | Unique identifier for this answer record. |
| `session_id` | integer | yes |  | FK REFERENCES sessions(id) ON DELETE CASCADE | Session in which the answer was submitted. |
| `question_id` | integer | yes |  | FK REFERENCES questions(id) ON DELETE CASCADE; UNIQUE (uq_answers_session_player_question) | Question being answered. |
| `session_player_id` | integer | yes |  | FK REFERENCES session_players(id) ON DELETE CASCADE; UNIQUE (uq_answers_session_player_question) | Session seat that submitted the answer. |
| `choice_index` | integer | yes |  |  | Zero-based position of the selected choice in the question's ordered choices. |
| `is_correct` | integer | yes |  | CHECK (ck_answers_is_correct) | Whether the selected choice matched the answer key, stored as 0 or 1. |
| `response_time_ms` | integer | yes |  |  | Elapsed time from question start to submission, in milliseconds. |
| `created_at` | timestamp with time zone | yes |  |  | Time when the answer record was created. |

### `hosts`

Table description: Stores host profiles linked to user accounts and referenced by question sets and sessions.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `id` | integer | no | auto number | PK | Unique identifier for the host profile. |
| `username` | text | yes |  | UNIQUE (uq_hosts_username) | Optional username retained from the original host-account schema. |
| `password_hash` | text | yes |  |  | Legacy host password hash; current API login uses `users.password_hash`. |
| `created_at` | timestamp with time zone | yes |  |  | Time when the host profile was created. |
| `user_id` | integer | yes |  | FK REFERENCES users(user_id) ON DELETE RESTRICT; UNIQUE (uq_hosts_user) | Linked user account; a user can have at most one host profile. |

### `question_sets`

Table description: Stores host-managed quiz content metadata and ownership.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `id` | integer | no | auto number | PK | Unique identifier for the question set. |
| `host_id` | integer | yes |  | FK REFERENCES hosts(id) ON DELETE SET NULL | Optional linked host profile retained for session relationships. |
| `title` | text | yes |  |  | Display title of the quiz set. |
| `category` | text | yes |  |  | Subject or topic category used to describe the set. |
| `description` | text | yes |  |  | Longer description of the set's quiz content. |
| `created_at` | timestamp with time zone | yes |  |  | Time when the set was created. |
| `owner_user_id` | integer | yes |  | FK REFERENCES users(user_id) ON DELETE RESTRICT | User account that owns and manages the set. |
| `cover_url` | text | yes |  |  | Public relative URL for the uploaded cover image, when present. |

### `questions`

Table description: Stores each prompt, its ordered choices, answer key, and optional timer for a question set.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `id` | integer | no | auto number | PK | Unique identifier for the question. |
| `question_set_id` | integer | yes |  | FK REFERENCES question_sets(id) ON DELETE CASCADE | Question set that contains this question. |
| `question_text` | text | yes |  |  | Prompt presented to players. |
| `choices_json` | text | yes |  |  | JSON-encoded array of answer choices in display order. |
| `correct_index` | integer | yes |  |  | Zero-based index of the correct choice in `choices_json`. |
| `time_limit_sec` | integer | yes |  |  | Optional response limit in seconds; gameplay uses 20 seconds when unset. |

### `session_players`

Table description: Stores each account's seat, score, and board-state fields within a game session.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `id` | integer | no | auto number | PK | Unique identifier for the player's session seat. |
| `session_id` | integer | yes |  | FK REFERENCES sessions(id) ON DELETE CASCADE; UNIQUE (uq_session_players_session_nickname); UNIQUE (uq_session_players_session_user) | Game session containing this seat. |
| `nickname` | text | yes |  | UNIQUE (uq_session_players_session_nickname) | Name displayed for the player in this session. |
| `color` | text | yes |  |  | Color label stored for board-game display. |
| `score` | integer | yes |  |  | Quiz points awarded by the server during the session. |
| `token_1_pos` | integer | yes |  | CHECK (ck_session_players_token_1_pos) | Stored board position of the player's first token. |
| `token_2_pos` | integer | yes |  | CHECK (ck_session_players_token_2_pos) | Stored board position of the player's second token. |
| `is_bot` | integer | yes |  | CHECK (ck_session_players_is_bot) | Whether this seat represents a bot, stored as 0 or 1. |
| `last_seen` | double precision | yes |  |  | Unix timestamp in seconds of the player's most recent join or rejoin. |
| `joined_at` | timestamp with time zone | yes |  |  | Time when the seat was first created. |
| `user_id` | integer | yes |  | FK REFERENCES users(user_id) ON DELETE RESTRICT; UNIQUE (uq_session_players_session_user) | Account occupying the seat; an account can occupy only one seat per session. |

### `sessions`

Table description: Stores each hosted game, its lifecycle, current quiz question, and board-game state.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `id` | integer | no | auto number | PK | Unique identifier for the game session. |
| `code` | text | yes |  | UNIQUE (uq_sessions_code) | Unique six-digit code players use to find the session. |
| `host_id` | integer | yes |  | FK REFERENCES hosts(id) ON DELETE RESTRICT | Host profile responsible for the session. |
| `question_set_id` | integer | yes |  | FK REFERENCES question_sets(id) ON DELETE RESTRICT | Question set used by this session. |
| `status` | text | yes |  |  | Session lifecycle state: `LOBBY`, `RUNNING`, or `CLOSED`. |
| `current_question_index` | integer | yes |  |  | One-based active question position; zero before the session starts. |
| `q_started_at` | double precision | yes |  |  | Unix timestamp in seconds recorded when the current question starts. |
| `round_winner` | integer | yes |  | FK REFERENCES session_players(id) ON DELETE SET NULL | Optional session-player seat recorded as the round winner. |
| `roll_pending` | integer | yes |  | CHECK (ck_sessions_roll_pending) | Whether a board-game roll is pending, stored as 0 or 1. |
| `roll_deadline` | double precision | yes |  |  | Optional Unix timestamp in seconds for a pending board-game action. |
| `last_event` | text | yes |  |  | Last board-game event stored for the session. |
| `last_die` | integer | yes |  |  | Last dice value stored for the session. |
| `winner_nickname` | text | yes |  |  | Nickname recorded for the session winner, when set. |
| `created_at` | timestamp with time zone | yes |  |  | Time when the session was created. |
| `started_at` | timestamp with time zone | yes |  |  | Time when the host started the session. |
| `ended_at` | timestamp with time zone | yes |  |  | Time when the session was closed. |
| `question_started_at` | timestamp with time zone | yes |  |  | Timestamp used to measure the current question's response time. |

### `users`

Table description: Stores the login identity, profile, role, and password hash for each account.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `user_id` | integer | no | auto number | PK | Unique identifier for the account. |
| `school_id` | character varying(20) | no |  | UNIQUE (uq_users_school_id) | School-issued identifier used during login. |
| `full_name` | text | yes |  |  | Account holder's display name. |
| `email` | character varying(254) | yes |  | UNIQUE (uq_users_email) | Account contact email address. |
| `role` | character varying(20) | no |  |  | Authorization role, such as `PLAYER`, `HOST`, or `ADMIN`. |
| `created_at` | timestamp with time zone | no | `now()` |  | Time when the account was created. |
| `password_hash` | character varying(60) | yes |  |  | `bcryptjs` hash used to verify login passwords; never the plaintext password. |

