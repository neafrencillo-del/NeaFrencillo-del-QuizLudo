const { spawnSync } = require('child_process');
const os = require('os');
const path = require('path');

const envPath = path.resolve(__dirname, '../../src/config/env.js');

test('DATABASE_URL removes the DB_* requirement and scopes test mode to a _test database', () => {
  const source = `const env = require(${JSON.stringify(envPath)}); console.log(JSON.stringify({ name: env.db.name, ssl: env.db.ssl }));`;
  const result = spawnSync(process.execPath, ['-e', source], {
    cwd: os.tmpdir(),
    encoding: 'utf8',
    env: {
      PATH: process.env.PATH,
      SystemRoot: process.env.SystemRoot,
      NODE_ENV: 'test',
      DATABASE_URL: 'postgres://test-user:test-password@localhost:5432/quiz_ludo',
      DB_SSL: 'true',
      HUB_API_KEY: 'test-hub-key',
      JWT_SECRET: 'test-jwt-secret',
      CORS_ORIGINS: 'http://localhost:5173',
    },
  });

  expect(result.status).toBe(0);
  expect(JSON.parse(result.stdout.trim())).toEqual({ name: 'quiz_ludo_test', ssl: true });
});
