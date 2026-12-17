# Development journey: Quiz-Ludo API

Student: Nea Frencillo · Section: 3-1 · Group: Group-10

One entry per milestone, written the week you did it. Newest at the bottom.

## M1 · Accounts, passwords and tokens
- Dates worked: Dec 17, 2026 · Time spent: not tracked
- Goal: Prepare the project configuration and dependencies for account passwords and JWTs.
- What I built: Installed the Week 12–18 packages, configured JWT and bcrypt settings, added local JWT/CORS environment values, and ignored upload and coverage outputs.
- Evidence: Local configuration and Jest unit checks passed. No pull request or commit was created, as requested.
- Problem I hit: The auth kit's password and token helpers expected environment settings that the existing config did not expose.
- How I solved it: Added required JWT/CORS keys and exposed the JWT secret, expiry, bcrypt rounds, and parsed CORS origins from the environment config.
- Decision I made and why: Used the guide's one-hour token expiry and local Vite origin; kept the random signing secret only in the ignored `.env`.
- Changes to my design set: none
- What I would explain to a classmate: A JWT is signed so the API can detect tampering, but its contents are not encrypted; passwords should be stored as bcrypt hashes instead of plaintext.

## M2 · The question bank

## M3 · Gameplay

## M4 · Automated tests and server preparation

## M5 · API documentation and deployment

## M6 · The SE1 portfolio and the release

## M7 · The Test Report
