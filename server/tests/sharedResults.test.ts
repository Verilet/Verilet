import express from 'express';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { rateLimit } from '../src/middleware/rateLimit.middleware.js';
import type { SharedResult } from '../src/schemas/sharedResult.schema.js';

/** Shared state for the model stand-in, created before the mock runs. */
const db = vi.hoisted(() => ({
  rows: new Map<string, Record<string, unknown>>(),
  fail: false,
  /** How many of the next `create` calls fail with a duplicate key. */
  duplicates: 0,
}));

/** Mongoose model stand-in that keeps shared results in memory. */
vi.mock('../src/models/sharedResult.model.js', () => ({
  SHARE_TTL_SECONDS: 90 * 24 * 60 * 60,
  SharedResultModel: {
    create: async (doc: Record<string, unknown>) => {
      if (db.fail) {
        throw new Error('database down');
      }
      if (db.duplicates > 0) {
        db.duplicates -= 1;
        throw Object.assign(new Error('E11000 duplicate key'), { code: 11000 });
      }
      db.rows.set(String(doc._id), { ...doc, sharedAt: new Date() });
      return doc;
    },
    findById: (id: string) => ({
      lean: async () => {
        if (db.fail) {
          throw new Error('database down');
        }
        return db.rows.get(id) ?? null;
      },
    }),
  },
}));

const { default: app } = await import('../src/app.js');

/** A valid shared result. */
const RESULT: SharedResult = {
  listingUrl: 'https://example.com/listing/42',
  rent: 1200,
  bedrooms: '2',
  location: 'Santa Cruz, CA',
  payment: 'gift-card',
  securityDeposit: null,
  applicationFee: 45,
  score: 82,
  checks: [{ id: 'payment', title: 'Payment method', detail: 'Gift card', status: 'FLAG' }],
  createdAt: '2026-11-20T18:30:00.000Z',
};

beforeEach(() => {
  db.rows.clear();
  db.fail = false;
  db.duplicates = 0;
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Shared Results API', () => {
  it('stores a shared result and gives back a 10-character ID', async () => {
    const res = await request(app).post('/api/shares').send(RESULT);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toMatch(/^[A-Za-z0-9]{10}$/);
    expect(db.rows.has(res.body.data.id)).toBe(true);
  });

  it('opens a stored result by its ID, exactly as it was shared', async () => {
    const created = await request(app).post('/api/shares').send(RESULT);

    const res = await request(app).get(`/api/shares/${created.body.data.id}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, data: RESULT });
  });

  it('gives different results different IDs', async () => {
    const ids = new Set<string>();
    for (let i = 0; i < 5; i += 1) {
      ids.add((await request(app).post('/api/shares').send(RESULT)).body.data.id);
    }

    expect(ids.size).toBe(5);
  });

  it('picks a new ID when the first one is already taken', async () => {
    db.duplicates = 2;

    const res = await request(app).post('/api/shares').send(RESULT);

    expect(res.status).toBe(201);
    expect(db.rows.size).toBe(1);
  });

  it.each([
    ['a personal detail', { ...RESULT, contactPhone: '831-555-0199' }],
    ['a javascript: listing link', { ...RESULT, listingUrl: 'javascript:alert(1)' }],
    ['a score of 150', { ...RESULT, score: 150 }],
    ['no checks', { ...RESULT, checks: [] }],
    [
      'a check detail over 1,000 characters',
      {
        ...RESULT,
        checks: [{ ...RESULT.checks[0], detail: 'x'.repeat(1001) }],
      },
    ],
    ['a check time that is not a timestamp', { ...RESULT, createdAt: 'yesterday' }],
  ])('rejects a result with %s and stores nothing', async (_name, body) => {
    const res = await request(app).post('/api/shares').send(body);

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ success: false, error: 'Validation failed' });
    expect(db.rows.size).toBe(0);
  });

  it.each([
    ['an unknown ID', 'AbCdEfGh12'],
    ['a malformed ID', 'not-an-id'],
    ['an ID that is too long', 'AbCdEfGh123'],
  ])('answers 404 for %s', async (_name, id) => {
    const res = await request(app).get(`/api/shares/${id}`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ success: false, error: "We couldn't find that shared result." });
  });

  it('answers 500 with the error envelope when the database fails', async () => {
    db.fail = true;

    const saved = await request(app).post('/api/shares').send(RESULT);
    const loaded = await request(app).get('/api/shares/AbCdEfGh12');

    expect(saved.status).toBe(500);
    expect(saved.body).toEqual({ success: false, error: "We couldn't share that result." });
    expect(loaded.status).toBe(500);
    expect(loaded.body).toEqual({ success: false, error: "We couldn't load that shared result." });
  });

  it('limits how many results one address can share', async () => {
    let status = 0;
    for (let i = 0; i < 31; i += 1) {
      status = (await request(app).post('/api/shares').send(RESULT)).status;
    }

    expect(status).toBe(429);
  });
});

describe('rateLimit middleware', () => {
  /**
   * A tiny app behind the rate limit, with a clock the test controls.
   *
   * @param clock The current time, changed by the test.
   * @returns The app.
   */
  function limitedApp(clock: { now: number }) {
    const limited = express();
    limited.use(
      rateLimit({ limit: 2, windowMs: 1000, message: 'Slow down', now: () => clock.now }),
    );
    limited.get('/', (_req, res) => res.json({ ok: true }));
    return limited;
  }

  it('answers 429 with the error envelope and Retry-After once the limit is passed', async () => {
    const clock = { now: 0 };
    const limited = limitedApp(clock);

    expect((await request(limited).get('/')).status).toBe(200);
    expect((await request(limited).get('/')).status).toBe(200);
    const blocked = await request(limited).get('/');

    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({ success: false, error: 'Slow down' });
    expect(blocked.headers['retry-after']).toBe('1');
  });

  it('lets requests through again once the window has passed', async () => {
    const clock = { now: 0 };
    const limited = limitedApp(clock);
    for (let i = 0; i < 3; i += 1) {
      await request(limited).get('/');
    }

    clock.now = 1001;

    expect((await request(limited).get('/')).status).toBe(200);
  });
});
