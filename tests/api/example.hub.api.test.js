// HTTP tests with supertest: a real request goes through the whole app
// (middleware, validator, controller, service, repository) to the TEST database.
const { app, request, bearer } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

test('GET /health answers 200 with the database up', async () => {
  const res = await request(app).get('/api/v1/health');
  expect(res.status).toBe(200);
  expect(res.body.database).toBe('up');
  expect(res.headers['x-content-type-options']).toBe('nosniff');
  expect(res.headers['cross-origin-resource-policy']).toBe('cross-origin');
});

test('the app trusts exactly one proxy hop', () => {
  expect(app.get('trust proxy')).toBe(1);
});

test('an unknown address answers 404 in the error format', async () => {
  const res = await request(app).get('/api/v1/nowhere');
  expect(res.status).toBe(404);
  expect(res.body.error).toEqual({ code: expect.any(String), message: expect.any(String) });
});

test('invalid and unknown login credentials return the same error', async () => {
  const known = await request(app).post('/api/v1/auth/login')
    .send({ school_id: '20990001', password: 'wrong-password1' });
  const unknown = await request(app).post('/api/v1/auth/login')
    .send({ school_id: '21999999', password: 'wrong-password1' });

  expect(known.status).toBe(401);
  expect(unknown.status).toBe(401);
  expect(known.body.error.code).toBe('INVALID_CREDENTIALS');
  expect(unknown.body.error.code).toBe(known.body.error.code);
});

test('registration creates a player and login returns a usable token', async () => {
  const id = `2180-${String(Date.now() % 10000).padStart(4, '0')}`;
  const registered = await request(app).post('/api/v1/auth/register').send({
    school_id: id,
    full_name: 'Test Learner',
    email: `${id}@example.test`,
    password: 'uniquePass123',
  });
  expect(registered.status).toBe(201);
  expect(registered.body.user.role).toBe('PLAYER');
  expect(registered.body.user).not.toHaveProperty('password_hash');

  const login = await request(app).post('/api/v1/auth/login')
    .send({ school_id: id, password: 'uniquePass123' });
  expect(login.status).toBe(200);
  const profile = await request(app).get('/api/v1/auth/me')
    .set('Authorization', `Bearer ${login.body.token}`);
  expect(profile.status).toBe(200);
  expect(profile.body.user.school_id).toBe(id);
});

test('a question cannot have two correct choices', async () => {
  const host = await bearer('20990005');
  const sets = await request(app).get('/api/v1/question-sets').set('Authorization', host);
  const set = sets.body.data.find((item) => item.title === 'Demo General Knowledge');
  const response = await request(app).post(`/api/v1/question-sets/${set.id}/questions`)
    .set('Authorization', host)
    .send({
      question_text: 'Which choices are correct?',
      choices: [
        { text: 'First', is_correct: true },
        { text: 'Second', is_correct: true },
      ],
    });

  expect(response.status).toBe(400);
  expect(response.body.error.code).toBe('VALIDATION_FAILED');
});

test('a user without a seat cannot answer an active game', async () => {
  const host = await bearer('20990005');
  const otherHost = await bearer('20990006');
  const sets = await request(app).get('/api/v1/question-sets').set('Authorization', host);
  const set = sets.body.data.find((item) => item.title === 'Demo General Knowledge');
  const details = await request(app).get(`/api/v1/question-sets/${set.id}?include=questions`)
    .set('Authorization', host);
  const questionId = details.body.questions[0].id;
  const game = await request(app).post('/api/v1/sessions')
    .set('Authorization', host)
    .send({ question_set_id: set.id });
  expect(game.status).toBe(201);

  const started = await request(app).patch(`/api/v1/sessions/${game.body.code}`)
    .set('Authorization', host)
    .send({ status: 'RUNNING' });
  expect(started.status).toBe(200);

  const answer = await request(app).post(`/api/v1/sessions/${game.body.code}/answers`)
    .set('Authorization', otherHost)
    .send({ question_id: questionId, choice_id: 0 });
  expect(answer.status).toBe(403);
  expect(answer.body.error.code).toBe('FORBIDDEN');
});

test('a host cannot advance a question before starting the game', async () => {
  const host = await bearer('20990005');
  const sets = await request(app).get('/api/v1/question-sets').set('Authorization', host);
  const set = sets.body.data.find((item) => item.title === 'Demo General Knowledge');
  const game = await request(app).post('/api/v1/sessions')
    .set('Authorization', host)
    .send({ question_set_id: set.id });
  const response = await request(app).patch(`/api/v1/sessions/${game.body.code}`)
    .set('Authorization', host)
    .send({ current_position: 2 });

  expect(response.status).toBe(409);
  expect(response.body.error.code).toBe('GAME_NOT_RUNNING');
});

test('GET /results needs the Hub key', async () => {
  expect((await request(app).get('/api/v1/results')).status).toBe(401);
  const res = await request(app).get('/api/v1/results').set('X-Hub-Key', process.env.HUB_API_KEY);
  expect(res.status).toBe(200);
  expect(res.body.results[0].podium.length).toBeGreaterThanOrEqual(3);
});

describe('CORS', () => {
  const allowed = process.env.CORS_ORIGINS.split(',')[0].trim();
  test('a listed origin is allowed', async () => {
    const res = await request(app).options('/api/v1/health').set('Origin', allowed).set('Access-Control-Request-Method', 'GET');
    expect(res.headers['access-control-allow-origin']).toBe(allowed);
  });
  test('any other origin gets no permission', async () => {
    const res = await request(app).options('/api/v1/health').set('Origin', 'http://evil.test').set('Access-Control-Request-Method', 'GET');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});
