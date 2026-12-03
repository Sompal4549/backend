import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app, createTestAdmin } from './helpers';

describe('CRM Marketing (overview, campaigns, templates)', () => {
  let adminToken: string;

  beforeAll(async () => {
    const sa = await createTestAdmin('crm-marketing-test@ensis.in');
    adminToken = sa.token;
  });

  it('GET /crm/marketing/overview returns kpis and campaigns', async () => {
    const res = await request(app)
      .get('/api/v1/crm/marketing/overview')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.kpis).toBeDefined();
    expect(typeof res.body.data.kpis.leadsGenerated).toBe('number');
    expect(Array.isArray(res.body.data.campaigns)).toBe(true);
    expect(res.body.data.campaigns.length).toBeGreaterThan(0);
    expect(Array.isArray(res.body.data.needsResponse)).toBe(true);
  });

  it('GET /crm/marketing/campaigns/new returns a draft', async () => {
    const res = await request(app)
      .get('/api/v1/crm/marketing/campaigns/new')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBeTruthy();
    expect(Array.isArray(res.body.data.channels)).toBe(true);
  });

  it('GET /crm/marketing/campaigns/:code returns the campaign with code', async () => {
    const res = await request(app)
      .get('/api/v1/crm/marketing/campaigns/CMP-777')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.code).toBe('CMP-777');
  });

  it('POST /crm/marketing/campaigns/save persists a campaign', async () => {
    const res = await request(app)
      .post('/api/v1/crm/marketing/campaigns/save')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Steam chamber follow-up', channel: 'WhatsApp', status: 'Draft' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data._id).toBeTruthy();
    expect(res.body.data.name).toBe('Steam chamber follow-up');
    expect(res.body.data.code).toBeTruthy();
  });

  it('POST /crm/marketing/campaigns/audience-check reports eligible leads', async () => {
    const res = await request(app)
      .post('/api/v1/crm/marketing/campaigns/audience-check')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ channel: 'Email' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(typeof res.body.data.reviewed).toBe('number');
    expect(typeof res.body.data.eligible).toBe('number');
    expect(typeof res.body.data.suppressed).toBe('number');
    expect(res.body.data.channel).toBe('email');
  });

  it('GET /crm/marketing/templates/new returns a draft template', async () => {
    const res = await request(app)
      .get('/api/v1/crm/marketing/templates/new')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBeTruthy();
    expect(res.body.data.subject).toBeTruthy();
    expect(Array.isArray(res.body.data.variables)).toBe(true);
  });

  it('GET /crm/marketing/templates/:id returns the template with id', async () => {
    const res = await request(app)
      .get('/api/v1/crm/marketing/templates/TPL-42')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe('TPL-42');
  });

  it('POST /crm/marketing/templates/save persists a template', async () => {
    const res = await request(app)
      .post('/api/v1/crm/marketing/templates/save')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        id: 'TPL-WA-TEST',
        name: 'WA Followup',
        channel: 'WhatsApp',
        status: 'Active',
        body: 'Hello {{client_name}}, following up on your enquiry.',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe('TPL-WA-TEST');
    expect(res.body.data.channel).toBe('WhatsApp');
  });

  it('POST /crm/marketing/templates/send-whatsapp validates required fields', async () => {
    const res = await request(app)
      .post('/api/v1/crm/marketing/templates/send-whatsapp')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /crm/marketing/templates/send-whatsapp returns 404 for unknown template', async () => {
    const res = await request(app)
      .post('/api/v1/crm/marketing/templates/send-whatsapp')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ templateId: 'NO-SUCH-TEMPLATE', mobile: '9999999999' });

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
