// HTTP tests of the Week 15 documentation endpoints.
const { app, request } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

test('GET /openapi.json is an OpenAPI 3 document with the package version', async () => {
  const res = await request(app).get('/api/v1/openapi.json');
  expect(res.status).toBe(200);
  expect(res.body.openapi).toMatch(/^3\./);
  expect(res.body.info.title).toBe('Quiz Ludo API');
  expect(res.body.info.version).toBe(require('../../package.json').version);
  expect(JSON.stringify(res.body)).not.toMatch(/CHANGE_ME/);
});

test('every documented operation has a summary and at least one response', async () => {
  const { body } = await request(app).get('/api/v1/openapi.json');
  const operations = Object.entries(body.paths).flatMap(([url, item]) => Object.entries(item)
    .filter(([verb]) => ['get', 'post', 'put', 'patch', 'delete'].includes(verb))
    .map(([verb, op]) => ({ name: `${verb.toUpperCase()} ${url}`, op })));
  expect(operations.length).toBeGreaterThanOrEqual(15);
  operations.forEach(({ name, op }) => {
    expect({ name, summary: Boolean(op.summary) }).toEqual({ name, summary: true });
    expect(Object.keys(op.responses || {}).length).toBeGreaterThan(0);
    ['200', '201'].forEach((status) => {
      if (op.responses[status]) expect(op.responses[status].content).toBeDefined();
    });
  });
});

test('the OpenAPI paths include the implemented API routes', async () => {
  const { body } = await request(app).get('/api/v1/openapi.json');
  const required = [
    ['get', '/health'],
    ['get', '/game-info'],
    ['get', '/results'],
    ['post', '/auth/register'],
    ['post', '/auth/login'],
    ['get', '/auth/me'],
    ['get', '/users'],
    ['patch', '/users/{id}/role'],
    ['get', '/question-sets'],
    ['post', '/question-sets'],
    ['get', '/question-sets/{id}'],
    ['patch', '/question-sets/{id}'],
    ['delete', '/question-sets/{id}'],
    ['get', '/question-sets/{id}/questions'],
    ['post', '/question-sets/{id}/questions'],
    ['patch', '/question-sets/{id}/questions/{questionId}'],
    ['delete', '/question-sets/{id}/questions/{questionId}'],
    ['put', '/question-sets/{id}/cover'],
    ['post', '/sessions'],
    ['get', '/sessions/{code}'],
    ['patch', '/sessions/{code}'],
    ['post', '/sessions/{code}/players'],
    ['get', '/sessions/{code}/players'],
    ['get', '/sessions/{code}/question'],
    ['post', '/sessions/{code}/answers'],
    ['get', '/sessions/{code}/leaderboard'],
    ['get', '/openapi.json'],
    ['get', '/docs/'],
    ['get', '/uploads/covers/{filename}'],
  ];

  required.forEach(([method, path]) => {
    expect(body.paths[path]).toHaveProperty(method);
    expect(body.paths[path][method].summary).toBeTruthy();
  });
});

test('GET /docs/ shows Swagger UI', async () => {
  const res = await request(app).get('/api/v1/docs/');
  expect(res.status).toBe(200);
  expect(res.text).toMatch(/Quiz Ludo API docs/i);
});
