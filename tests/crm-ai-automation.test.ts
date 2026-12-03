import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app, createTestAdmin } from './helpers';

describe('CRM AI Automation (conversations, knowledge, calling, flows, admin)', () => {
  let adminToken: string;

  beforeAll(async () => {
    const sa = await createTestAdmin('crm-ai-test@ensis.in');
    adminToken = sa.token;
  });

  const auth = () => ({ Authorization: `Bearer ${adminToken}` });

  it('GET /crm/conversations lists conversations', async () => {
    const res = await request(app).get('/api/v1/crm/conversations').set(auth());

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data[0].customerName).toBeTruthy();
  });

  it('GET /crm/conversations/:id returns detail with messages', async () => {
    const res = await request(app).get('/api/v1/crm/conversations/EN-1043').set(auth());

    expect(res.status).toBe(200);
    expect(res.body.data.summary.id).toBe('EN-1043');
    expect(Array.isArray(res.body.data.messages)).toBe(true);
    expect(res.body.data.customerContext).toBeDefined();
  });

  it('GET /crm/conversations/:id returns 404 for unknown conversation', async () => {
    const res = await request(app).get('/api/v1/crm/conversations/NOPE-999').set(auth());
    expect(res.status).toBe(404);
  });

  it('POST /crm/conversations/:id/reply validates content', async () => {
    const res = await request(app)
      .post('/api/v1/crm/conversations/EN-1043/reply')
      .set(auth())
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /crm/conversations/:id/reply saves a human reply', async () => {
    const res = await request(app)
      .post('/api/v1/crm/conversations/EN-1043/reply')
      .set(auth())
      .send({ content: 'Sharing the installation checklist now.' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.content).toBe('Sharing the installation checklist now.');
    expect(res.body.data.sender).toBe('user');
  });

  it('GET /crm/automation/knowledge lists sources', async () => {
    const res = await request(app).get('/api/v1/crm/automation/knowledge').set(auth());

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data.sources)).toBe(true);
    expect(res.body.data.sources.length).toBeGreaterThan(0);
  });

  it('GET /crm/automation/knowledge/:id returns one source, 404 otherwise', async () => {
    const ok = await request(app).get('/api/v1/crm/automation/knowledge/KB-018').set(auth());
    expect(ok.status).toBe(200);
    expect(ok.body.data.id).toBe('KB-018');

    const missing = await request(app).get('/api/v1/crm/automation/knowledge/KB-999').set(auth());
    expect(missing.status).toBe(404);
  });

  it('POST /crm/automation/knowledge/test runs answer tests', async () => {
    const res = await request(app).post('/api/v1/crm/automation/knowledge/test').set(auth()).send({});

    expect(res.status).toBe(200);
    expect(typeof res.body.data.passed).toBe('number');
    expect(typeof res.body.data.total).toBe('number');
  });

  it('GET /crm/ai-calling returns calls and campaigns', async () => {
    const res = await request(app).get('/api/v1/crm/ai-calling').set(auth());

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data.calls)).toBe(true);
    expect(res.body.data.calls.length).toBeGreaterThan(0);
    expect(Array.isArray(res.body.data.campaigns)).toBe(true);
  });

  it('POST /crm/ai-calling/callbacks schedules a callback', async () => {
    const res = await request(app)
      .post('/api/v1/crm/ai-calling/callbacks')
      .set(auth())
      .send({ customer: 'Wellness Retreat', leadRef: 'EN-1043', callbackDue: 'Today / 05:00 PM IST' });

    expect(res.status).toBe(201);
    expect(res.body.data.id).toMatch(/^CALL-/);
    expect(res.body.data.callbackDue).toBe('Today / 05:00 PM IST');
  });

  it('GET /crm/automation/flows lists flows', async () => {
    const res = await request(app).get('/api/v1/crm/automation/flows').set(auth());

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data.flows)).toBe(true);
    expect(res.body.data.flows.length).toBeGreaterThan(0);
  });

  it('PUT /crm/automation/flows/:id saves a flow draft', async () => {
    const res = await request(app)
      .put('/api/v1/crm/automation/flows/FLOW-1')
      .set(auth())
      .send({ owner: 'Ritu Sharma' });

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe('FLOW-1');
    expect(res.body.data.owner).toBe('Ritu Sharma');
  });

  it('GET /crm/automation/assignment-rules returns the rule set', async () => {
    const res = await request(app).get('/api/v1/crm/automation/assignment-rules').set(auth());

    expect(res.status).toBe(200);
    expect(res.body.data.productMatch).toBeTruthy();
    expect(res.body.data.routeBy).toBeTruthy();
  });

  it('GET /crm/automation/alerts lists alerts', async () => {
    const res = await request(app).get('/api/v1/crm/automation/alerts').set(auth());

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('GET /crm/appointments returns slots, hosts and appointments', async () => {
    const res = await request(app).get('/api/v1/crm/appointments').set(auth());

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data.availableSlots)).toBe(true);
    expect(Array.isArray(res.body.data.hosts)).toBe(true);
    expect(Array.isArray(res.body.data.appointments)).toBe(true);
    expect(res.body.data.appointments.length).toBeGreaterThan(0);
  });

  it('POST /crm/appointments holds a free slot', async () => {
    const res = await request(app)
      .post('/api/v1/crm/appointments')
      .set(auth())
      .send({
        action: 'hold',
        clientLead: 'Wellness Retreat / EN-1043',
        date: '27 Nov 2026',
        slot: '10:00-10:30 AM IST',
        assignedHost: 'Executive B',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.id).toMatch(/^APT-/);
    expect(res.body.data.status).toBe('Held');
  });

  it('GET /crm/administration/ai-agent returns agent config (super admin)', async () => {
    const res = await request(app).get('/api/v1/crm/administration/ai-agent').set(auth());

    expect(res.status).toBe(200);
    expect(res.body.data.agentName).toBeTruthy();
  });

  it('GET /crm/administration/ai-agent is 403 when simulated as staff', async () => {
    const res = await request(app)
      .get('/api/v1/crm/administration/ai-agent')
      .set({ ...auth(), 'x-crm-role': 'User' });

    expect(res.status).toBe(403);
  });

  it('POST /crm/administration/ai-agent/test runs a test session', async () => {
    const res = await request(app)
      .post('/api/v1/crm/administration/ai-agent/test')
      .set(auth())
      .send({});

    expect(res.status).toBe(200);
    expect(res.body.data.ranAt).toBeTruthy();
    expect(typeof res.body.data.scenarios).toBe('number');
    expect(typeof res.body.data.passed).toBe('number');
    expect(typeof res.body.data.needReview).toBe('number');
  });

  it('GET /crm/administration/usage-budget returns super admin usage', async () => {
    const res = await request(app).get('/api/v1/crm/administration/usage-budget').set(auth());

    expect(res.status).toBe(200);
    expect(res.body.data.role).toBe('superadmin');
    expect(typeof res.body.data.monthlyCap).toBe('number');
  });

  it('GET and PUT /crm/administration/usage-budget/limits round-trip the cap', async () => {
    const get = await request(app).get('/api/v1/crm/administration/usage-budget/limits').set(auth());
    expect(get.status).toBe(200);
    expect(typeof get.body.data.monthlyCap).toBe('number');

    const put = await request(app)
      .put('/api/v1/crm/administration/usage-budget/limits')
      .set(auth())
      .send({ monthlyCap: 15000 });
    expect(put.status).toBe(200);
    expect(put.body.data.monthlyCap).toBe(15000);
  });

  it('GET /crm/reports/automation-overview returns funnel and source rows', async () => {
    const res = await request(app).get('/api/v1/crm/reports/automation-overview').set(auth());

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data.funnelStages)).toBe(true);
    expect(Array.isArray(res.body.data.sourceRows)).toBe(true);
  });

  it('GET /crm/service/repeat-business returns renewals summary', async () => {
    const res = await request(app).get('/api/v1/crm/service/repeat-business').set(auth());

    expect(res.status).toBe(200);
    expect(typeof res.body.data.renewalsDue).toBe('number');
    expect(Array.isArray(res.body.data.amcItems)).toBe(true);
  });
});
