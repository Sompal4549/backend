import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app, createTestAdmin } from './helpers';

describe('CRM Auth (login, OTP, user session)', () => {
  let adminToken: string;
  let adminId: string;
  let adminEmail: string;

  beforeAll(async () => {
    const sa = await createTestAdmin('crm-auth-test@ensis.in');
    adminToken = sa.token;
    adminId = sa.user._id.toString();
    adminEmail = sa.user.email;
  });

  it('POST /crm/auth/login returns a token for valid credentials', async () => {
    const res = await request(app)
      .post('/api/v1/crm/auth/login')
      .send({ email: adminEmail, password: 'Admin@123456' });

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.id).toBeTruthy();
    expect(res.body.user.email).toBe(adminEmail);
  });

  it('POST /crm/auth/login rejects a wrong password', async () => {
    const res = await request(app)
      .post('/api/v1/crm/auth/login')
      .send({ email: adminEmail, password: 'WrongPass@1' });

    expect(res.status).toBe(401);
    expect(res.body.ok).toBe(false);
    expect(res.body.error).toMatch(/invalid/i);
  });

  it('POST /crm/auth/login requires email and password', async () => {
    const res = await request(app).post('/api/v1/crm/auth/login').send({});

    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
  });

  it('POST /crm/auth/verify-otp requires challengeId and code', async () => {
    const res = await request(app).post('/api/v1/crm/auth/verify-otp').send({});

    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
  });

  it('POST /crm/auth/resend-otp returns 204', async () => {
    const res = await request(app).post('/api/v1/crm/auth/resend-otp').send({});
    expect(res.status).toBe(204);
  });

  it('GET /crm/auth/users/:userId re-hydrates the signed-in user', async () => {
    const res = await request(app)
      .get(`/api/v1/crm/auth/users/${adminId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(adminId);
    expect(res.body.email).toBe(adminEmail);
  });
});
