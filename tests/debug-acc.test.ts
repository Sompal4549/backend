import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app, createTestAdmin } from './helpers';

describe('Debug accounts', () => {
  let adminToken: string;
  beforeAll(async () => {
    const sa = await createTestAdmin('dbg-acc@ensis.in');
    adminToken = sa.token;
  });
  it('GET /api/v1/crm/accounts', async () => {
    const res = await request(app).get('/api/v1/crm/accounts').set('Authorization', `Bearer ${adminToken}`);
    console.log('STATUS:', res.status, 'BODY:', JSON.stringify(res.body).slice(0, 200));
    expect(true).toBe(true);
  });
  it('POST /api/v1/crm/accounts/receipts', async () => {
    const res = await request(app)
      .post('/api/v1/crm/accounts/receipts')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ voucher: 'R1', date: '2026-01-01', client: 'C', amount: 100, mode: 'NEFT', reference: 'R1' });
    console.log('STATUS:', res.status, 'BODY:', JSON.stringify(res.body).slice(0, 300));
    expect(true).toBe(true);
  });
});
