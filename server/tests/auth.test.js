import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { initDb, query } from '../src/config/db.js';

describe('Auth & Authorization API', () => {
  const testEmail = `test_auth_${Date.now()}@example.com`;
  const testPassword = 'TestPassword123!';
  let registeredToken = '';

  before(async () => {
    await initDb();
  });

  after(async () => {
    await query('DELETE FROM users WHERE email = ?', [testEmail]);
  });

  it('POST /api/auth/register returns 400 when email or password is missing', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: testEmail });
    assert.equal(res.status, 400);
    assert.match(res.body.error, /required/i);
  });

  it('POST /api/auth/register ignores role="admin" and forces role="viewer"', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: testEmail, password: testPassword, role: 'admin' });

    assert.equal(res.status, 201);
    assert.equal(res.body.user.email, testEmail);
    assert.equal(res.body.user.role, 'viewer');
    assert.ok(res.body.token);
    registeredToken = res.body.token;
  });

  it('POST /api/auth/register rejects duplicate email registration', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: testEmail, password: testPassword });

    assert.equal(res.status, 400);
    assert.match(res.body.error, /already exists/i);
  });

  it('POST /api/auth/login succeeds with valid credentials and fails with wrong password', async () => {
    const okRes = await request(app)
      .post('/api/auth/login')
      .send({ email: testEmail, password: testPassword });

    assert.equal(okRes.status, 200);
    assert.equal(okRes.body.user.role, 'viewer');
    assert.ok(okRes.body.token);

    const badRes = await request(app)
      .post('/api/auth/login')
      .send({ email: testEmail, password: 'WrongPassword!' });

    assert.equal(badRes.status, 401);
  });

  it('GET /api/admin/jobs blocks unauthenticated requests (401) and viewer tokens (403)', async () => {
    const unauthRes = await request(app).get('/api/admin/jobs');
    assert.equal(unauthRes.status, 401);

    const viewerRes = await request(app)
      .get('/api/admin/jobs')
      .set('Authorization', `Bearer ${registeredToken}`);
    assert.equal(viewerRes.status, 403);
  });
});
