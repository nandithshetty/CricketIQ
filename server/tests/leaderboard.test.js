import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { initDb } from '../src/config/db.js';

describe('Leaderboard API', () => {
  before(async () => {
    await initDb();
  });

  it('GET /api/leaderboards returns top run scorers across all formats in descending order', async () => {
    const res = await request(app).get('/api/leaderboards?stat=runs&format=ALL&limit=5');

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body));
    assert.equal(res.body.length, 5);
    assert.equal(res.body[0].name, 'Sachin Tendulkar');
    assert.equal(res.body[0].runs, 34357);

    for (let i = 1; i < res.body.length; i++) {
      assert.ok(res.body[i - 1].runs >= res.body[i].runs);
    }
  });

  it('GET /api/leaderboards?stat=average&format=ALL uses weighted batting average across formats', async () => {
    const res = await request(app).get('/api/leaderboards?stat=average&format=ALL&limit=10');

    assert.equal(res.status, 200);
    const sachin = res.body.find((p) => p.name === 'Sachin Tendulkar');
    assert.ok(sachin, 'Expected Sachin Tendulkar in top 10 weighted batting averages');
    // Combined runs (34357) / total dismissals across Test+ODI+T20 = 48.52 (unweighted would be 36.20)
    assert.equal(sachin.average, 48.52);
  });

  it('GET /api/leaderboards?stat=strike_rate&format=ALL uses balls-weighted strike rate', async () => {
    const res = await request(app).get('/api/leaderboards?stat=strike_rate&format=ALL&limit=5');

    assert.equal(res.status, 200);
    const sehwag = res.body.find((p) => p.name === 'Virender Sehwag');
    assert.ok(sehwag, 'Expected Virender Sehwag in top 5 weighted strike rates');
    // Weighted SR across Test+ODI+T20 = 92.55 (unweighted would be 110.65)
    assert.equal(sehwag.strike_rate, 92.55);
  });

  it('GET /api/leaderboards?stat=economy&format=ALL enforces minimum 20 wickets qualification', async () => {
    const res = await request(app).get('/api/leaderboards?stat=economy&format=ALL&limit=10');

    assert.equal(res.status, 200);
    assert.ok(res.body.length > 0);
    for (const row of res.body) {
      assert.ok(row.wickets >= 20, `Expected >= 20 wickets, got ${row.wickets} for ${row.name}`);
      assert.ok(row.economy > 0);
    }
  });

  it('GET /api/leaderboards?stat=runs&format=Test filters strictly to Test format', async () => {
    const res = await request(app).get('/api/leaderboards?stat=runs&format=Test&limit=5');

    assert.equal(res.status, 200);
    assert.equal(res.body.length, 5);
    for (const row of res.body) {
      assert.equal(row.format, 'Test');
    }
    assert.equal(res.body[0].name, 'Sachin Tendulkar');
    assert.equal(res.body[0].runs, 15921);
  });
});
