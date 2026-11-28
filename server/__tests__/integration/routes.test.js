import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import app from '../../src/index.js';

describe('API routes integration', () => {
  it('GET /api/health responds with 200 ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.timestamp).toBeDefined();
  });

  it('GET /api/geocode returns 400 when query is missing', async () => {
    const res = await request(app).get('/api/geocode');
    expect(res.status).toBe(400);
  });

  it('GET /api/aqi returns 400 when coordinates are invalid', async () => {
    const res = await request(app).get('/api/aqi?latitude=invalid&longitude=100');
    expect(res.status).toBe(400);
  });

  it('POST /api/plan returns 400 on invalid payload', async () => {
    const res = await request(app).post('/api/plan').send({ bad: 'data' });
    expect(res.status).toBe(400);
  });
});
