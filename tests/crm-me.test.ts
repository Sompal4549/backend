import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app, createTestAdmin } from './helpers';

describe('CRM Me (profile, password, sessions)', () => {
  let token: string;
  let userId: string;

  beforeAll(async () => {
    const sa = await createTestAdmin('crm-me-test@ensis.in');
    token = sa.token;
    userId = sa.user._id.toString();
  });

  it('GET /crm/me returns the account profile and sessions', async () => {
    const res = await request(app).get('/api/v1/crm/me').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.profile).toBeDefined();
    expect(res.body.profile.email).toBe('crm-me-test@ensis.in');
    expect(res.body.profile.designation).toBe('Super Admin');
    expect(Array.isArray(res.body.sessions)).toBe(true);
    expect(res.body.sessions.length).toBeGreaterThan(0);
    expect(res.body.sessions[0].current).toBe(true);
  });

  it('PUT /crm/me/profile updates name and mobile', async () => {
    const res = await request(app)
      .put('/api/v1/crm/me/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Updated CRM Name', mobile: '9810001111' });

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(userId);

    const me = await request(app).get('/api/v1/crm/me').set('Authorization', `Bearer ${token}`);
    expect(me.body.profile.name).toBe('Updated CRM Name');
    expect(me.body.profile.mobile).toBe('9810001111');
  });

  it('POST /crm/me/password rejects an incorrect current password', async () => {
    const res = await request(app)
      .post('/api/v1/crm/me/password')
      .set('Authorization', `Bearer ${token}`)
      .send({ current: 'NotThePassword', next: 'NewPass@123456' });

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(false);
    expect(res.body.message).toMatch(/incorrect/i);
  });

  it('POST /crm/me/password changes the password when current is correct', async () => {
    const res = await request(app)
      .post('/api/v1/crm/me/password')
      .set('Authorization', `Bearer ${token}`)
      .send({ current: 'Admin@123456', next: 'NewPass@123456' });

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });

  it('POST /crm/me/sessions/end ends active sessions', async () => {
    const res = await request(app)
      .post('/api/v1/crm/me/sessions/end')
      .set('Authorization', `Bearer ${token}`)
      .send({});

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.ended).toBeGreaterThanOrEqual(1);
  });
});
