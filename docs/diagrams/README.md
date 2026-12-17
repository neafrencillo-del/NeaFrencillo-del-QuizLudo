These diagrams describe the Quiz Ludo API as implemented in the current SE1
build. Keep the filenames stable because the technical specification links to
them:

- `use-case.png` — players, hosts, administrators, and the Library Game Hub.
- `class.png` — Sequelize models and their associations.
- `sequence.png` — authenticated answer submission and server-side scoring.
- `activity.png` — the host-controlled timed-question lifecycle.
- `erd.png` — the seven PostgreSQL tables and their foreign-key relationships.
- `architecture.png` — Express middleware, route/layer flow, PostgreSQL, and
  uploaded covers.

Update the diagrams when migrations, routes, or domain behavior change.
