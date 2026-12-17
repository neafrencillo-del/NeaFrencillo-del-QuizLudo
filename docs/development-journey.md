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

## M3 · Gameplay

## M4 · Automated tests and server preparation

## M5 · API documentation and deployment

## M6 · The SE1 portfolio and the release

## M7 · The Test Report
